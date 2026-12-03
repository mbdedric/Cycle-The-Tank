// Reuse existing controls so setup, validation, and saved games share one state.
const gameSection=gameScreen.querySelector('main > section');
const workspace=document.createElement('div');workspace.className='aquarium-workspace';
const categoryNav=document.createElement('nav');categoryNav.className='category-nav';categoryNav.setAttribute('aria-label','Aquarium categories');
const tankStage=document.createElement('div');tankStage.className='tank-stage';
const checksPanel=document.createElement('aside');checksPanel.className='tank-check-panel';checksPanel.innerHTML='<h2>Tank Check</h2><p id="quick-tank-status" role="status"></p>';
const bottomDock=document.createElement('div');bottomDock.className='bottom-dock';bottomDock.setAttribute('aria-label','Aquarium controls');
gameSection.prepend(workspace);workspace.append(categoryNav,tankStage,checksPanel,bottomDock);
tankStage.append(aquariumTitle,tankVisual);
const actionBar=document.createElement('div');actionBar.className='tank-action-bar';tankStage.append(actionBar);actionBar.append(motionToggle);
['substrate','plants','decor','equipment','cycle','care'].forEach(step=>bottomDock.append(document.getElementById(step+'-step')));
function uiButton(parent,label,action,src){const b=document.createElement('button');b.type='button';if(src){const i=document.createElement('img');i.src=src;i.alt='';b.append(i);}b.append(document.createTextNode(label));b.addEventListener('click',action);parent.append(b);return b;}
function revealControls(){gameSection.classList.remove('observing');observeButton.textContent='Observe';observeButton.setAttribute('aria-pressed','false');}
const navItems=[];
[['Tank','substrate','assets/scenery/sand-v1.png'],['Fish',null,animalArtwork['Fancy guppy'].src],['Plants','plants','assets/scenery/amazon-sword-v1.png'],['Decor','decor','assets/scenery/driftwood-v1.png'],['Equipment','equipment','assets/equipment/filter-v1.png']].forEach(([label,step,src])=>{
 const b=uiButton(categoryNav,label,()=>{revealControls();if(step)showSetupStep(step);else openFishPicker();},src);navItems.push({b,step});
});
const waterNav=uiButton(checksPanel,'Water & cycling',()=>{revealControls();showSetupStep('cycle');});
const careNav=uiButton(checksPanel,'Daily care',()=>{revealControls();showSetupStep('care');});
function makeInfoDialog(title){const d=document.createElement('dialog');d.className='info-dialog';const h=document.createElement('h2');h.textContent=title;h.id='info-'+title.toLowerCase().replaceAll(' ','-');d.setAttribute('aria-labelledby',h.id);d.append(h);uiButton(d,'Close',()=>d.close());document.body.append(d);return d;}
const communityDialog=makeInfoDialog('Your community');communityDialog.append(document.getElementById('fish-roster'),document.querySelector('.animal-scale-note'));
uiButton(checksPanel,'Your animals',()=>{refreshFishRoster();communityDialog.showModal();});
const saveDialog=makeInfoDialog('Save and game');saveDialog.append(saveBar);
const creditsLink=document.createElement('a');creditsLink.href='credits.html';creditsLink.textContent='Credits & references';saveDialog.append(creditsLink);
uiButton(checksPanel,'Save / menu',()=>{if(saveActive)saveProgress();saveDialog.showModal();});
const observeButton=uiButton(actionBar,'Observe',()=>{const observing=gameSection.classList.toggle('observing');observeButton.textContent=observing?'Show controls':'Observe';observeButton.setAttribute('aria-pressed',String(observing));});observeButton.setAttribute('aria-pressed','false');
// These duplicate entry points are replaced by the category rail, not removed from the logic.
document.getElementById('browse-fish').parentElement.classList.add('legacy-entry');addFishButton.classList.add('legacy-entry');
// Keep explanations available without making the working controls a long page.
['cycle','care'].forEach(step=>{const panel=document.getElementById(step+'-step');const intro=[...panel.children].filter(n=>n.tagName==='P'&&!n.id);if(intro.length){const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent=step==='cycle'?'How this stage works':'Care guide';details.append(summary,...intro);panel.append(details);}});
['filter','heater','light'].forEach(kind=>{const shape=document.getElementById(kind+'-shape');const img=document.createElement('img');img.src='assets/equipment/'+kind+'-v1.png';img.alt='';shape.append(img);const legend=document.querySelector('#'+kind+'-installed').closest('fieldset').querySelector('legend');const thumb=img.cloneNode();thumb.className='equipment-preview';legend.prepend(thumb);});
function syncWorkspace(){
 navItems.forEach(({b,step})=>{b.disabled=!!step&&step!=='substrate'&&selectedSubstrate===null;b.setAttribute('aria-pressed',String(!!step&&!document.getElementById(step+'-step').hidden));});
 careNav.disabled=!careState.started;waterNav.disabled=selectedSubstrate===null;
 const status=(selectedTank?selectedTank.label:'Choose a tank')+' · '+(careState.started?'Daily care':canAddFish()?'Ready for animals':cycleState.filled?'Preparing water':'Decorating');
 const title=(tankName ? tankName + ' — ' : careState.started?'My aquarium — ':'Build your aquarium — ')+(selectedTank?selectedTank.label:'');if(selectedTank&&aquariumTitle.textContent!==title)aquariumTitle.textContent=title;
 const target=document.getElementById('quick-tank-status');if(target.textContent!==status)target.textContent=status;
}
new MutationObserver(syncWorkspace).observe(bottomDock,{subtree:true,attributes:true,attributeFilter:['hidden']});
document.addEventListener('click',syncWorkspace);document.addEventListener('change',syncWorkspace);syncWorkspace();
// Put daily actions first; the full environmental report stays one click away.
const carePanel=document.getElementById('care-step');
const environmentReport=document.createElement('details');const environmentSummary=document.createElement('summary');environmentSummary.textContent='Temperature, lighting & animal needs';environmentReport.append(environmentSummary);
const environmentCards=document.getElementById('temperature-summary').closest('.water-cards');
const environmentExplanation=document.getElementById('environment-details').closest('details');
environmentReport.append(environmentCards,document.getElementById('temperature-species'),environmentExplanation,document.getElementById('care-animal-needs'));
carePanel.append(environmentReport);
// Keep the fixture outside the clipped water, with its feet resting on the rim.
const lampMount=document.createElement('div');lampMount.className='lamp-mount';lampMount.setAttribute('aria-hidden','true');
tankVisual.before(lampMount);lampMount.append(document.getElementById('light-shape'));
function syncEquipmentArtwork(){
 ['filter','heater','light'].forEach(kind=>{
  const item=equipment[kind];
  const file=kind==='filter'?(item.type==='sponge'?'sponge-filter':'hang-on-back'):kind+((item.on&&(kind!=='light'||item.brightness>0))?'':'-off');
  const src='assets/equipment/'+file+(['sponge-filter','heater','heater-off'].includes(file)?'-v2.png':'-v1.png');
  const shape=document.getElementById(kind+'-shape');
  const preview=document.getElementById(kind+'-installed').closest('fieldset').querySelector('.equipment-preview');
  [shape.querySelector('img'),preview].forEach(img=>{if(img.getAttribute('src')!==src)img.src=src;});
 });
 lampMount.hidden=!equipment.light.installed;
 syncSpongeLayout();syncHeaterLayout();
}
const equipmentArtObserver=new MutationObserver(syncEquipmentArtwork);
['filter','heater','light'].forEach(kind=>equipmentArtObserver.observe(document.getElementById(kind+'-shape'),{attributes:true,attributeFilter:['hidden','data-on','data-type','data-lit']}));
document.addEventListener('change',syncEquipmentArtwork);document.addEventListener('input',syncEquipmentArtwork);syncEquipmentArtwork();

// Keep routine actions at the top of the tray; longer reports remain available below.
const feedingControls=document.createElement('div');feedingControls.className='feeding-controls';
const feedingTitle=document.createElement('h4');feedingTitle.textContent='Feed & maintain';feedingControls.append(feedingTitle);
const feedingSelectors=document.createElement('div');feedingSelectors.className='feeding-selectors';feedingControls.append(feedingSelectors);
['care-food','care-portion'].forEach(id=>{const field=document.createElement('div');const label=document.querySelector('label[for="'+id+'"]');field.append(label,document.getElementById(id));feedingSelectors.append(field);});
feedingControls.append(document.getElementById('care-food-help'),document.getElementById('care-feed').closest('.setup-navigation'),document.getElementById('care-feedback'));
document.getElementById('care-day').after(feedingControls);
const tankIcon=document.createElement('span');tankIcon.className='mini-tank-icon';tankIcon.setAttribute('aria-hidden','true');
navItems[0].b.querySelector('img').replaceWith(tankIcon);

// Anchor each illustrated plant at its crown/rhizome, not the lowest root pixel.
// The original images remain intact for the selection thumbnails.
const plantGrounding={
 'amazon-sword':{crown:.90,bed:15},
 'vallisneria':{crown:.925,bed:15},
 'java-fern':{crown:.88,bed:10},
 'anubias':{crown:.79,bed:10}
};
function groundPlantArtwork(){
 [...plantLayer.children].forEach((shape,index)=>{
  const setting=plantGrounding[aquariumPlants[index]?.species];
  const img=shape.querySelector('img');if(!setting||!img?.naturalWidth)return;
  const renderedHeight=Math.min(shape.clientHeight,shape.clientWidth*img.naturalHeight/img.naturalWidth);
  const rootDepth=renderedHeight*(1-setting.crown);
  shape.style.bottom='calc('+setting.bed+'% - '+rootDepth+'px)';
  img.style.clipPath='inset(0 0 '+rootDepth+'px 0)';
 });
}
function syncHobLayout(){
 const shape=document.getElementById('filter-shape');
 const hob=equipment.filter.type==='hang-on-back';
 if(hob){
  if(shape.parentElement!==tankStage)tankStage.append(shape);
  const img=shape.querySelector('img');
  const height=tankVisual.clientHeight*.65;
  shape.style.height=height+'px'; shape.style.width=(height*(img.naturalWidth||1)/(img.naturalHeight||1))+'px';
  shape.style.top=(tankVisual.offsetTop-height*.39)+'px';
  shape.style.left=(tankVisual.offsetLeft+tankVisual.clientWidth*.06)+'px';
 }else{
  if(shape.parentElement!==document.getElementById('equipment-layer'))document.getElementById('equipment-layer').append(shape);
  ['height','top','left'].forEach(prop=>shape.style.removeProperty(prop));
 }
}
function syncSpongeLayout(){
 const shape=document.getElementById('filter-shape'),img=shape.querySelector('img');
 if(equipment.filter.type==='sponge'&&img?.naturalWidth&&shape.clientHeight){shape.style.width=(shape.clientHeight*img.naturalWidth/img.naturalHeight)+'px';}
 else shape.style.removeProperty('width');
 syncHobLayout();
}
const groundingObserver=new ResizeObserver(()=>{groundPlantArtwork();syncSpongeLayout();syncHeaterLayout();});groundingObserver.observe(tankVisual);
new MutationObserver(groundPlantArtwork).observe(plantLayer,{childList:true});
plantLayer.addEventListener('load',groundPlantArtwork,true);
document.getElementById('filter-shape').addEventListener('load',syncSpongeLayout,true);
groundPlantArtwork();syncSpongeLayout();syncHeaterLayout();

// Size the full heater canvas to its height, so the cord reaches the right edge
// without object-fit letterboxing at different tank aspect ratios.
function syncHeaterLayout(){
 const shape=document.getElementById('heater-shape'),img=shape.querySelector('img');
 if(img?.naturalWidth&&shape.clientHeight)shape.style.width=(shape.clientHeight*img.naturalWidth/img.naturalHeight)+'px';
}
document.getElementById('heater-shape').addEventListener('load',syncHeaterLayout,true);
syncHeaterLayout();

const tankNameLabel=document.createElement('label');tankNameLabel.textContent='Tank name';
const tankNameInput=document.createElement('input');tankNameInput.id='tank-name';tankNameInput.maxLength=40;tankNameInput.placeholder='My aquarium';
tankNameLabel.append(tankNameInput);saveDialog.prepend(tankNameLabel);
tankNameInput.addEventListener('change',()=>{tankName=tankNameInput.value.trim();syncWorkspace();});
saveDialog.addEventListener('toggle',()=>{tankNameInput.value=tankName;});
const renameTank=uiButton(actionBar,'Name tank',()=>{tankNameInput.value=tankName;saveDialog.showModal();tankNameInput.focus();});
const dayBadge=document.createElement('p');dayBadge.className='game-day-badge';dayBadge.setAttribute('aria-live','polite');checksPanel.prepend(dayBadge);
function syncDayBadge(){dayBadge.textContent='Day '+cycleState.day;}
new MutationObserver(syncDayBadge).observe(document.getElementById('care-day'),{childList:true,characterData:true,subtree:true});
document.addEventListener('click',()=>queueMicrotask(syncDayBadge));syncDayBadge();
