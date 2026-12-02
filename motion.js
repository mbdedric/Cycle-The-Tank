// Visual movement is cosmetic, not a species-behavior or hunger simulation.
const tankVisual = document.querySelector('.aquarium');
const foodLayer = document.createElement('div');foodLayer.id='food-layer';foodLayer.setAttribute('aria-hidden','true');tankVisual.append(foodLayer);
const motionToggle=document.createElement('button');motionToggle.id='motion-toggle';motionToggle.type='button';tankVisual.after(motionToggle);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused=reducedMotion.matches;
function updateMotionControl(){motionToggle.textContent=motionPaused?'Resume aquarium motion':'Pause aquarium motion';motionToggle.setAttribute('aria-pressed',String(motionPaused));foodLayer.getAnimations({subtree:true}).forEach(a=>motionPaused?a.pause():a.play());}
motionToggle.addEventListener('click',()=>{motionPaused=!motionPaused;updateMotionControl();});
reducedMotion.addEventListener('change',()=>{motionPaused=reducedMotion.matches;updateMotionControl();});updateMotionControl();
const animalMotion=new WeakMap();
function motionZone(fish){
 if(fish.species==='Neocaridina shrimp')return [88,95,1.3];
 if(['Panda cory','Kuhli loach','Bristlenose pleco'].includes(fish.species))return [73,88,2.2];
 if(fish.species==='Otocinclus')return [55,84,1.8];
 return [15,65,fish.species==='Betta'?2:3.5];
}
function advanceAquariumMotion(dt){
 const width=fishLayer.clientWidth,height=fishLayer.clientHeight;if(!width||!height)return;
 aquariumFish.forEach(fish=>{
  const [low,high,speed]=motionZone(fish);
  let state=animalMotion.get(fish);
  if(!state){state={direction:Math.random()<0.5?-1:1,vertical:Math.random()<0.5?-1:1,speed:speed*(0.75+Math.random()*0.5),phase:Math.random()*Math.PI*2,turnIn:2+Math.random()*5,targetY:low+Math.random()*(high-low)};animalMotion.set(fish,state);}
  // Include the label, remove button, and tail in the edge allowance.
  const margin=Math.min(49,(fish.element.offsetWidth/2+22)/width*100);
  const yMargin=Math.min(49,(fish.element.offsetHeight/2+8)/height*100);
  const top=Math.max(yMargin,Math.min(low,100-yMargin)),bottom=Math.max(top,Math.min(high,100-yMargin));
  fish.x=Math.max(margin,Math.min(100-margin,fish.x));fish.y=Math.max(top,Math.min(bottom,fish.y));
  if(!motionPaused&&!fish.element.matches(':hover, :focus-within')){
   state.phase+=dt*(0.5+state.speed*0.12);
   state.turnIn-=dt;
   if(state.turnIn<=0){state.targetY=top+Math.random()*(bottom-top);state.turnIn=4+Math.random()*6;}
   const verticalSpeed=Math.max(-state.speed*0.65,Math.min(state.speed*0.65,(state.targetY-fish.y)*0.35))+Math.sin(state.phase)*state.speed*0.18;
   fish.x+=state.direction*state.speed*dt;fish.y+=verticalSpeed*dt;
   if(fish.x<=margin||fish.x>=100-margin){state.direction*=-1;fish.x=Math.max(margin,Math.min(100-margin,fish.x));}
   if(fish.y<=top||fish.y>=bottom){state.vertical*=-1;fish.y=Math.max(top,Math.min(bottom,fish.y));}
  }
  fish.element.style.left=fish.x+'%';fish.element.style.top=fish.y+'%';fish.element.style.setProperty('--fish-facing',state.direction);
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
