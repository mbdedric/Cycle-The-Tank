// One local save per browser/origin. Keep migrations explicit when changing this schema.
const SAVE_KEY = 'cycle-the-tank.save.v1';
let saveActive = false, restoringSave = false, savedGame = null, storedSaveExists = false, approvedDeveloper = false;
const saveStatus = document.createElement('p');
saveStatus.id = 'save-status'; saveStatus.setAttribute('role', 'status');
saveStatus.textContent = 'Progress saves in this browser. Use the same preview address to continue; clearing browser data removes the save.';
const saveBar = document.createElement('aside');
saveBar.style.cssText = 'padding:12px;margin:12px auto;max-width:1100px;background:#fff4d6;border-radius:12px;';
const newGameButton = document.createElement('button'); newGameButton.type = 'button'; newGameButton.id = 'new-game'; newGameButton.textContent = 'New Game'; newGameButton.hidden = true;
const continueButton = document.createElement('button'); continueButton.type = 'button'; continueButton.id = 'continue-game'; continueButton.textContent = 'Continue'; continueButton.hidden = true;
startGameButton.parentNode.insertBefore(continueButton, startGameButton);
saveBar.append(saveStatus, newGameButton);document.body.prepend(saveBar);
const resetDialog = document.createElement('dialog'); resetDialog.className = 'setup-confirmation';resetDialog.id = 'new-game-confirmation';resetDialog.setAttribute('aria-labelledby', 'new-game-title');
resetDialog.innerHTML = '<h2 id="new-game-title">Replace your current tank?</h2><p>This removes the saved tank in this browser. This cannot be undone.</p><button type="button" id="cancel-new-game" autofocus>Keep my tank</button> <button type="button" id="confirm-new-game">Replace tank</button>';
document.body.append(resetDialog);
let resetAction = null;
function askToReplace(action) { resetAction = action; resetDialog.showModal(); }
cycleUI('cancel-new-game').onclick = () => { resetAction = null; resetDialog.close(); };
resetDialog.addEventListener('cancel', () => { resetAction = null; });
cycleUI('confirm-new-game').onclick = () => {
  try { localStorage.removeItem(SAVE_KEY); }
  catch { saveStatus.textContent = 'Could not clear the saved tank. Nothing was reset; check browser storage access.'; resetDialog.close(); return; }
  saveActive = false; storedSaveExists = false; savedGame = null;
  const action = resetAction; resetAction = null; resetDialog.close();
  if (action === 'developer') { approvedDeveloper = true; document.getElementById('developer-skip')?.click(); }
  else location.reload();
};
function currentSave() {
  const stage = ['substrate','plants','decor','equipment','cycle','care'].find(name => !cycleUI(name+'-step').hidden) || 'substrate';
  return { version: 1, tankName, environment: {...environmentState}, tank: selectedTank, substrate: selectedSubstrate, stage,
    plants: aquariumPlants.map(({species,zone,x}) => ({species,zone,x})),
    decorations: aquariumDecorations.map(({kind,x}) => ({kind,x})),
    equipment: JSON.parse(JSON.stringify(equipment)), cycle: JSON.parse(JSON.stringify(cycleState)),
    care: {...careState}, animals: aquariumFish.map(f => ({species:f.species,name:f.name || '',x:f.x,y:f.y,care:{...initAnimalCare(f)}})),
    journal: [...cycleUI('cycle-log').children].map(item=>item.textContent),
    food: cycleUI('care-food').value, portion: cycleUI('care-portion').value };
}
function validateSave(s) {
  const num = (v,min=0,max=1e12) => typeof v === 'number' && Number.isFinite(v) && v>=min && v<=max;
  const validName = v => v === undefined || (typeof v === 'string' && v.length <= 40);
  if (!s || !validName(s.tankName) || !Array.isArray(s.animals) || !s.animals.every(f => f && validName(f.name))) return false;
  const bool = v => typeof v === 'boolean';
  const arr = v => Array.isArray(v) && v.length<=10000;
  if (!s || s.version!==1 || !['substrate','plants','decor','equipment','cycle','care'].includes(s.stage)) return false;
  if (s.tank!==null && (!s.tank || ![...tankOptions].some(b=>b.dataset.tank===s.tank.id && parseInt(b.dataset.tank,10)===s.tank.gallons))) return false;
  if (![null,'sand','rocks','gravel'].includes(s.substrate)) return false;
  if (!arr(s.plants)||!s.plants.every(p=>p&&plantCatalog.some(c=>c.id===p.species&&c.zone===p.zone)&&num(p.x,0,100))) return false;
  if (!arr(s.decorations)||!s.decorations.every(d=>d&&['rock','driftwood'].includes(d.kind)&&num(d.x,0,100))) return false;
  if (!arr(s.animals)||!s.animals.every(f=>f&&profileFor(f.species)&&num(f.x,0,100)&&num(f.y,0,100)&&f.care&&bool(f.care.fed)&&Number.isInteger(f.care.missedDays)&&num(f.care.missedDays))) return false;
  if (s.environment !== undefined) {
    const v=s.environment;
    if(!v||!num(v.temperatureF,32,110)||!Number.isInteger(v.lightHours)||!num(v.lightHours,0,24)||!(v.lastLightHours===null||num(v.lastLightHours,0,24)))return false;
  }
  const e=s.equipment,c=s.cycle;
  if (!e||!['filter','heater','light'].every(k=>e[k]&&bool(e[k].installed)&&bool(e[k].on)&&(!e[k].on||e[k].installed))) return false;
  if (!['sponge','hang-on-back'].includes(e.filter.type)||!num(e.heater.targetF,68,86)||!Object.hasOwn(lightColors,e.light.color)||!num(e.light.brightness,0,100)) return false;
  if (!c||!['filled','conditioned','proven'].every(k=>bool(c[k]))||!['day','revision','ammonia','nitrite','nitrate','ammoniaCapacity','nitriteCapacity'].every(k=>num(c[k]))) return false;
  if (c.dose!==null&&(!c.dose||!num(c.dose.day,0,c.day)||!bool(c.dose.valid)||!['grow','check'].includes(c.dose.kind))) return false;
  if(c.lastTest!==null&&(!c.lastTest||!['ammonia','nitrite','nitrate','day','revision'].every(k=>num(c.lastTest[k]))||!bool(c.lastTest.started)))return false;
  if(!s.care||!bool(s.care.started)||!num(s.care.leftovers)||!arr(s.journal)||!s.journal.every(v=>typeof v==='string'))return false;
  if(!Object.hasOwn(foodNames,s.food)||!['1','2'].includes(s.portion))return false;
  if (!s.tank && (s.substrate!==null||s.animals.length||s.plants.length||s.decorations.length||c.filled||s.care.started)) return false;
  if (s.substrate===null && (s.stage!=='substrate'||s.plants.length||s.decorations.length||c.filled)) return false;
  if ((c.conditioned&&!c.filled)||(s.care.started&&(!c.filled||!c.conditioned||!c.proven))||(s.animals.length&&!s.care.started)||(s.stage==='care'&&!s.care.started))return false;
  return true;
}
function saveProgress() {
  if (!saveActive || restoringSave) return;
  try {
    const state=currentSave();
    if(!validateSave(state))throw Error('Invalid state');
    localStorage.setItem(SAVE_KEY,JSON.stringify(state));
    savedGame=state;storedSaveExists=true;
    saveStatus.textContent='Saved in this browser · Game day '+cycleState.day+'. Continue using the same preview address. Clearing browser data removes this save.';
  }catch{saveStatus.textContent='Progress could not be saved. Keep this tab open; your previous saved tank has not been replaced.';}
}
function restoreProgress(s) {
  restoringSave=true;
  try {
    tankName = s.tankName || '';
    titleScreen.hidden=true;
    if(!s.tank){tankSetupScreen.hidden=false;tankSetupTitle.focus();}
    else {
      document.querySelector('[data-tank="'+s.tank.id+'"]').click();cycleUI('confirm-tank-size').click();
      if(s.substrate){document.querySelector('input[name="substrate"][value="'+s.substrate+'"]').click();}
      s.plants.forEach(p=>{
        const profile=plantCatalog.find(c=>c.id===p.species);
        [...plantCatalogElement.querySelectorAll('button')].find(b=>b.textContent==='Add '+profile.name).click();
        aquariumPlants.at(-1).x=p.x;plantLayer.lastElementChild.style.left=p.x+'%';plantLayer.lastElementChild.setAttribute('aria-valuenow',String(Math.round(p.x)));
      });
      s.decorations.forEach(d=>{document.querySelector('[data-add-decor="'+d.kind+'"]').click();aquariumDecorations.at(-1).x=d.x;decorLayer.lastElementChild.style.left=d.x+'%';decorLayer.lastElementChild.setAttribute('aria-valuenow',String(Math.round(d.x)));});
      ['filter','heater','light'].forEach(k=>{Object.assign(equipment[k],s.equipment[k]);cycleUI(k+'-installed').checked=equipment[k].installed;});
      cycleUI('filter-type').value=equipment.filter.type;cycleUI('heater-target').value=equipment.heater.targetF;cycleUI('light-color').value=equipment.light.color;cycleUI('light-brightness').value=equipment.light.brightness;
      renderEquipment();
      Object.assign(environmentState, s.environment || {temperatureF: s.cycle.filled && equipment.heater.installed && equipment.heater.on ? Math.max(72,equipment.heater.targetF) : 72, lightHours: 8, lastLightHours: null});
      cycleUI('light-hours').value=environmentState.lightHours;
      Object.assign(cycleState,s.cycle);Object.assign(careState,s.care);
      s.animals.forEach(f=>{addAquariumFish(f.species);const animal=aquariumFish.at(-1);Object.assign(animal,{name:f.name || '',x:f.x,y:f.y,care:{...f.care}});updateFishIdentity(animal);animal.element.style.left=f.x+'%';animal.element.style.top=f.y+'%';});
      cycleUI('cycle-log').replaceChildren();s.journal.forEach(text=>{const item=document.createElement('li');item.textContent=text;cycleUI('cycle-log').append(item);});
      cycleUI('care-food').value=s.food;cycleUI('care-portion').value=s.portion;
      showSetupStep(s.stage,true);
    }
    saveActive=true;newGameButton.hidden=false;
    saveStatus.textContent='Saved tank restored. Changes will save automatically in this browser.';
  }catch{saveActive=false;saveStatus.textContent='Could not restore this tank. The saved copy is unchanged. Refresh to try again.';}
  finally{restoringSave=false;}
}
try{
  const raw=localStorage.getItem(SAVE_KEY);storedSaveExists=raw!==null;
  if(raw!==null){const parsed=JSON.parse(raw);if(!validateSave(parsed))throw Error('Unsupported save');savedGame=parsed;continueButton.hidden=false;startGameButton.textContent='New Game';saveStatus.textContent='A saved tank is ready. Continue restores your setup and progress in this browser.';}
}catch{saveStatus.textContent='Saved progress could not be read. It has not been overwritten. New Game lets you confirm a fresh start.';startGameButton.textContent='New Game';}
continueButton.addEventListener('click',()=>{if(savedGame&&!saveActive)restoreProgress(savedGame);});
newGameButton.addEventListener('click',()=>askToReplace('new'));
// Capture before the original Start Game / developer handlers run.
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  const developerSkip = document.getElementById('developer-skip');
  if(button!==startGameButton&&button!==developerSkip)return;
  if(storedSaveExists&&!approvedDeveloper){event.preventDefault();event.stopImmediatePropagation();askToReplace(button===developerSkip?'developer':'new');return;}
  approvedDeveloper=false;saveActive=true;newGameButton.hidden=false;
},true);
['click','input','change','pointerup','pointercancel','keydown'].forEach(type=>document.addEventListener(type,()=>queueMicrotask(saveProgress)));
window.addEventListener('pagehide',saveProgress);
