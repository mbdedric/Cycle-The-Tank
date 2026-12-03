// Visual movement is cosmetic, not a species-behavior or hunger simulation.
const tankVisual = document.querySelector('.aquarium');
const foodLayer = document.createElement('div');foodLayer.id='food-layer';foodLayer.setAttribute('aria-hidden','true');tankVisual.append(foodLayer);
const motionToggle=document.createElement('button');motionToggle.id='motion-toggle';motionToggle.type='button';tankVisual.after(motionToggle);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused=reducedMotion.matches;
function updateMotionControl(){motionToggle.textContent=motionPaused?'Resume aquarium motion':'Pause aquarium motion';motionToggle.setAttribute('aria-pressed',String(motionPaused));foodLayer.getAnimations({subtree:true}).forEach(a=>motionPaused?a.pause():a.play());}
motionToggle.addEventListener('click',()=>{motionPaused=!motionPaused;updateMotionControl();});
reducedMotion.addEventListener('change',()=>{motionPaused=reducedMotion.matches;updateMotionControl();});updateMotionControl();
// Preferred areas are soft biases, not lanes. Values are visual tuning, not care rules.
// Corydoras bottom/shoaling and danio activity references:
// https://www.aquariumcoop.com/blogs/aquarium/cory-catfish-care-guide
// https://www.aqueon.com/-/media/project/oneweb/aqueon/files/us/care-sheets/fish/aq_danio_cs_dec19_hq.pdf
const animalMotion=new WeakMap();
const swimProfiles={
 'Panda cory':{band:[79,96],speed:2.5,pause:.35,dart:.2,excursion:.08},
 'Kuhli loach':{band:[84,97],speed:2.1,pause:.42,dart:.14,excursion:.04},
 'Bristlenose pleco':{band:[80,96],speed:1.2,pause:.65,dart:.02,excursion:.03},
 'Otocinclus':{band:[35,92],speed:1.5,pause:.55,dart:.08},
 'Betta':{band:[14,76],speed:2,pause:.3,dart:.08},
 'Dwarf gourami':{band:[15,70],speed:2,pause:.25,dart:.07},
 'Freshwater angelfish':{band:[20,82],speed:1.8,pause:.15,dart:.02},
 'Zebra danio':{band:[10,72],speed:4.8,pause:.04,dart:.32},
 'Chili rasbora':{band:[18,78],speed:2.8,pause:.18,dart:.22},
 'Neon tetra':{band:[25,82],speed:3,pause:.12,dart:.20},
 'Harlequin rasbora':{band:[20,79],speed:3.2,pause:.12,dart:.18}
};
const swimDefault={band:[14,85],speed:2.8,pause:.16,dart:.14};
const motionClamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const motionRandom=(lo,hi)=>lo+Math.random()*(hi-lo);
function pickSwimTarget(fish,state,profile,bounds){
 const roll=Math.random();
 state.mode=roll<profile.pause?'rest':roll<profile.pause+profile.dart?'dart':'cruise';
 state.remaining=state.mode==='rest'?motionRandom(1,3.5):state.mode==='dart'?motionRandom(.45,1):motionRandom(3,7);
 const band=profile.excursion&&Math.random()<profile.excursion?[48,77]:profile.band;
 state.targetY=motionClamp(motionRandom(...band),bounds.top,bounds.bottom);
 // Let individuals reverse before reaching the glass, with targets in both axes.
 const range=state.mode==='dart'?motionRandom(8,20):motionRandom(18,45);
 const sign=Math.random()<.25?-state.direction:state.direction;
 state.targetX=motionClamp(fish.x+sign*range,bounds.left,bounds.right);
 if(Math.abs(state.targetX-fish.x)<4)state.targetX=motionClamp(fish.x-sign*range,bounds.left,bounds.right);
 state.speed=profile.speed*state.personality*(state.mode==='dart'?2.6:state.mode==='rest'?0:motionRandom(.7,1.25));
}

// Shrimp travel over opaque artwork pixels, never through open water between props.
// Reading the image once keeps paths attached to actual leaves/wood/rocks. If pixels
// cannot be read (e.g. a restricted file preview), substrate crawling still works.
const surfaceMasks=new WeakMap();
function surfaceMask(img){
 if(surfaceMasks.has(img))return surfaceMasks.get(img);
 if(!img.complete||!img.naturalWidth)return null;
 try{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,48,48);
  const rgba=ctx.getImageData(0,0,48,48).data;
  const mask=Array.from({length:2304},(_,i)=>rgba[i*4+3]>180);
  surfaceMasks.set(img,mask);return mask;
 }catch{surfaceMasks.set(img,null);return null;}
}
function surfaceFrame(shape){
 const img=shape.querySelector('img');if(!img?.naturalWidth)return null;
 const box=shape.getBoundingClientRect(),water=fishLayer.getBoundingClientRect();
 const scale=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight);
 const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
 return {img,x:box.left-water.left+(box.width-w)/2,y:box.bottom-water.top-h,w,h};
}
function chooseShrimpSurface(fish,state,width,height){
 const props=[...plantLayer.children,...decorLayer.children].sort(()=>Math.random()-.5);
 for(const shape of props){
  const frame=surfaceFrame(shape);if(!frame)continue;
  const mask=surfaceMask(frame.img);if(!mask)continue;
  // A reachable base must meet the substrate; never jump onto a floating object.
  const floorRow=Math.min(47,Math.floor((height-frame.y)/frame.h*48));
  if(floorRow<0)continue;
  let start=-1;
  for(let row=floorRow;row>=Math.max(0,floorRow-3)&&start<0;row--){
   for(let col=3;col<45;col++){
    const x=frame.x+(col+.5)/48*frame.w,y=frame.y+(row+.5)/48*frame.h;
    if(mask[row*48+col]&&x>state.marginPx&&x<width-state.marginPx&&height-y<Math.max(6,frame.h*3/48)){start=row*48+col;break;}
   }
  }
  if(start<0)continue;
  const queue=[start],prev=new Map([[start,-1]]);
  for(let i=0;i<queue.length;i++){
   const at=queue[i],row=Math.floor(at/48),col=at%48;
   for(const [r,c] of [[row-1,col],[row+1,col],[row,col-1],[row,col+1]]){
    const n=r*48+c,x=frame.x+(c+.5)/48*frame.w;
    if(r<0||r>floorRow||c<0||c>47||!mask[n]||prev.has(n)||x<state.marginPx||x>width-state.marginPx)continue;
    prev.set(n,at);queue.push(n);
   }
  }
  const goals=queue.filter(n=>Math.floor(n/48)<Math.floor(start/48)-5);
  if(!goals.length)continue;
  let at=goals[Math.floor(Math.random()*goals.length)],path=[];
  while(at!==-1){path.push([(at%48+.5)/48,(Math.floor(at/48)+.5)/48]);at=prev.get(at);}
  path.reverse();
  state.surface={shape,path:[...path,...path.slice(0,-1).reverse()],index:0};
  state.floorTarget=motionClamp((frame.x+path[0][0]*frame.w)/width*100,state.left,state.right);
  return;
 }
 state.floorTarget=motionRandom(state.left,state.right);
}
function advanceShrimp(fish,state,dt,width,height,active){
 const halfH=fish.element.offsetHeight/2;
 const floor=100-halfH/height*100;
 if(!state.shrimp){state.shrimp=true;state.floorTarget=fish.x;state.rest=motionRandom(0,2);fish.y=floor;}
 if(state.surface&&!state.surface.shape.isConnected){state.surface=null;state.crawling=false;fish.y=floor;}
 if(!state.crawling)fish.y=floor;
 // Carry a crawling shrimp with a dragged/resized prop instead of swimming after it.
 if(state.crawling&&state.surface&&state.contact){
  const frame=surfaceFrame(state.surface.shape);
  if(frame){fish.x=(frame.x+state.contact[0]*frame.w)/width*100;fish.y=Math.min(floor,(frame.y+state.contact[1]*frame.h-halfH*.65)/height*100);}
 }
 if(fish.x<state.left||fish.x>state.right){
  state.surface=null;state.crawling=false;state.contact=null;
  fish.x=motionClamp(fish.x,state.left,state.right);fish.y=floor;
  state.floorTarget=fish.x;state.rest=motionRandom(1,3);
 }
 if(!active)return;
 state.rest-=dt;
 if(state.rest>0)return;
 if(state.surface&&!state.crawling){
  const frame=surfaceFrame(state.surface.shape);
  if(frame)state.floorTarget=motionClamp((frame.x+state.surface.path[0][0]*frame.w)/width*100,state.left,state.right);
 }
 let targetX=state.floorTarget,targetY=floor;
 if(state.crawling&&state.surface){
  const f=surfaceFrame(state.surface.shape),point=state.surface.path[state.surface.index];
  if(!f){state.surface=null;state.crawling=false;fish.y=floor;return;}
  targetX=(f.x+point[0]*f.w)/width*100;
  targetY=Math.min(floor,(f.y+point[1]*f.h-halfH*.65)/height*100);
 }
 if(targetX<state.left||targetX>state.right){
  state.surface=null;state.crawling=false;state.contact=null;
  fish.x=motionClamp(fish.x,state.left,state.right);fish.y=floor;
  state.floorTarget=fish.x;state.rest=motionRandom(1,3);return;
 }
 const dx=(targetX-fish.x)*width/100,dy=(targetY-fish.y)*height/100,distance=Math.hypot(dx,dy);
 const step=width*.009*state.personality*dt;
 if(distance<=step+.1){
  fish.x=targetX;fish.y=targetY;
  if(state.crawling){
   state.surface.index++;
   if(state.surface.index>=state.surface.path.length){state.surface=null;state.crawling=false;fish.y=floor;state.rest=motionRandom(1,4);}
  }else if(state.surface){state.crawling=true;state.contact=null;}
  else{state.rest=motionRandom(1,4);if(Math.random()<.65)chooseShrimpSurface(fish,state,width,height);else state.floorTarget=motionRandom(state.left,state.right);}
 }else{
  fish.x+=dx/distance*step/width*100;fish.y+=dy/distance*step/height*100;
  if(Math.abs(dx)>.2)state.direction=dx>0?1:-1;
 }
 if(state.crawling&&state.surface){
  const frame=surfaceFrame(state.surface.shape);
  if(frame)state.contact=[(fish.x/100*width-frame.x)/frame.w,(fish.y/100*height+halfH*.65-frame.y)/frame.h];
 }
 state.depth=5;state.tilt=0;
}
function advanceAquariumMotion(dt){
 const width=fishLayer.clientWidth,height=fishLayer.clientHeight;if(!width||!height)return;
 dt=motionClamp(dt,0,.1);
 aquariumFish.forEach(fish=>{
  const shrimp=fish.species==='Neocaridina shrimp',profile=swimProfiles[fish.species]||swimDefault;
  let state=animalMotion.get(fish);
  if(!state){state={direction:Math.random()<.5?-1:1,personality:motionRandom(.8,1.2),vx:0,vy:0,phase:motionRandom(0,Math.PI*2),depth:Math.random()<.5?0:4,depthIn:motionRandom(8,20),remaining:0,tilt:0};animalMotion.set(fish,state);}
  // Conservative rotated sprite extents keep fins inside the glass, even on small tanks.
  const fw=fish.element.offsetWidth,fh=fish.element.offsetHeight;
  const marginPx=(fw+fh*.3)/2+5,verticalPx=(fh+fw*.3)/2+5;
  const mx=Math.min(49,marginPx/width*100),my=Math.min(49,verticalPx/height*100);
  const bounds={left:mx,right:100-mx,top:my,bottom:100-my};
  state.left=bounds.left;state.right=bounds.right;state.marginPx=marginPx;
  fish.x=motionClamp(fish.x,bounds.left,bounds.right);
  const focused=fish.element.matches(':hover, :focus-within'),active=!motionPaused&&!focused;
  if(shrimp){advanceShrimp(fish,state,dt,width,height,active);}
  else{
   fish.y=motionClamp(fish.y,bounds.top,bounds.bottom);
   if(active){
    state.remaining-=dt;state.depthIn-=dt;state.phase+=dt*1.3;
    if(state.depthIn<=0){state.depth=state.depth===0?4:0;state.depthIn=motionRandom(8,20);}
    if(state.remaining<=0||Math.hypot(state.targetX-fish.x,(state.targetY-fish.y)*height/width)<2)pickSwimTarget(fish,state,profile,bounds);
    const dx=state.targetX-fish.x,dy=(state.targetY-fish.y)*height/width;
    const dist=Math.hypot(dx,dy)||1;
    const bend=Math.sin(state.phase)*.18;
    const desiredX=(dx/dist-dy/dist*bend)*state.speed;
    const desiredY=(dy/dist+dx/dist*bend)*state.speed;
    const ease=1-Math.exp(-dt*(state.mode==='dart'?5:2));
    state.vx+=(desiredX-state.vx)*ease;state.vy+=(desiredY-state.vy)*ease;
    fish.x=motionClamp(fish.x+state.vx*dt,bounds.left,bounds.right);
    fish.y=motionClamp(fish.y+state.vy*dt*width/height,bounds.top,bounds.bottom);
    if(Math.abs(state.vx)>.2)state.direction=state.vx>0?1:-1;
    const tilt=motionClamp(Math.atan2(state.vy,Math.abs(state.vx)+.2)*180/Math.PI,-16,16)*state.direction;
    state.tilt+=(tilt-state.tilt)*(1-Math.exp(-dt*4));
    if(fish.x===bounds.left||fish.x===bounds.right||fish.y===bounds.top||fish.y===bounds.bottom)state.remaining=0;
   }
  }
  fish.element.style.zIndex=focused?'10':String(shrimp?5:state.depth);
  fish.element.dataset.depth=shrimp?'surface':state.depth===0?'back':'front';
  fish.element.style.left=fish.x+'%';fish.element.style.top=fish.y+'%';
  fish.element.style.setProperty('--fish-facing',state.direction);
  fish.element.style.setProperty('--fish-tilt',state.tilt+'deg');
 });
}
let lastMotionTime=0;
function animationFrame(now){
 const dt=lastMotionTime?Math.min((now-lastMotionTime)/1000,0.05):0;lastMotionTime=now;
 if(!document.hidden&&!gameScreen.hidden)advanceAquariumMotion(dt);
 requestAnimationFrame(animationFrame);
}
requestAnimationFrame(animationFrame);
function makeFoodDot(index,meal=false){
 const dot=document.createElement('span');dot.className='food-dot'+(meal?' meal':'');
 dot.style.left=(10+((index*37)%80))+'%';dot.style.top=(meal?48:85+(index%3))+'%';foodLayer.append(dot);
 if(!motionPaused){
  const distance=tankVisual.clientHeight*(meal?0.46:0.83);
  const animation=dot.animate([{transform:'translateY(-'+distance+'px)'},{transform:'translateY(0)'}],{duration:meal?1600:2200,easing:'ease-in',fill:'none'});
  if(meal)animation.finished.then(()=>dot.remove()).catch(()=>dot.remove());
 }else if(meal){setTimeout(()=>dot.remove(),1200);}
 return dot;
}
function showFeedingVisuals(eaten){
 // Bounded particles keep repeated feeding responsive. Portion state remains in care.js.
 foodLayer.querySelectorAll('.meal').forEach(dot=>dot.remove());
 for(let i=0;i<Math.min(eaten,24);i++)makeFoodDot(i,true);
}
let visibleLeftovers=-1;
function syncFoodVisuals(){
 const count=Math.min(Math.ceil(careState.leftovers),40);
 if(count===visibleLeftovers)return;
 visibleLeftovers=count;
 foodLayer.querySelectorAll('.food-dot:not(.meal)').forEach(dot=>dot.remove());
 for(let i=0;i<count;i++)makeFoodDot(i);
}
syncFoodVisuals();
