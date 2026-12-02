// Deliberately simple game units; not real feeding quantities or schedules.
const careState = { started: false, leftovers: 0 };
const foodNames = { community: 'tiny community food', betta: 'betta food', sinking: 'sinking bottom-feeder food', grazer: 'grazer / shrimp food' };
function foodForAnimal(fish) {
  if (fish.species === 'Betta') return 'betta';
  if (['Panda cory', 'Kuhli loach'].includes(fish.species)) return 'sinking';
  if (['Neocaridina shrimp', 'Otocinclus', 'Bristlenose pleco'].includes(fish.species)) return 'grazer';
  return 'community';
}
function initAnimalCare(fish) {
  if (!fish.care) fish.care = { fed: false, missedDays: 0 };
  return fish.care;
}
function careMessage(message) { cycleUI('care-feedback').textContent = message; }
function enterDailyCare() {
  if (!cycleState.filled || !cycleState.conditioned || !cycleState.proven) return;
  careState.started = true;
  aquariumFish.forEach(initAnimalCare);
  showSetupStep('care');
}
function renderDailyCare() {
  if (typeof syncFoodVisuals === 'function') syncFoodVisuals();
  renderEnvironment();
  const active = careState.started;
  aquariumFish.forEach(initAnimalCare);
  const fed = aquariumFish.filter(fish => fish.care.fed).length;
  cycleUI('care-day').textContent = 'Game day ' + cycleState.day;
  cycleUI('care-hunger').textContent = aquariumFish.length ? fed + ' of ' + aquariumFish.length + ' animals fed today.' : 'No animals in the tank. Browse the catalog when the water is ready.';
  cycleUI('care-leftovers').textContent = careState.leftovers ? careState.leftovers + ' serving(s) waiting to be removed. They become waste next game day.' : 'No uneaten food.';
  const reading = cycleState.lastTest;
  cycleUI('care-water').textContent = !testIsCurrent() ? 'Test needed — readings are out of date.' : !reading ? 'Test water to check it.' : reading.ammonia > cycleEpsilon || reading.nitrite > cycleEpsilon ? 'Needs attention: ammonia or nitrite detected. Check the filter, remove leftovers, and replace some water with treated water. Test again.' : reading.nitrate > 20 ? 'Nitrate is above the game goal. Replace some water with treated water, then test again.' : 'Ammonia and nitrite: zero. Nitrate: within the game goal. This is not a complete habitat check.';
  if (!filterRunning()) cycleUI('care-water').textContent += ' Filter is off — turn it on under Equipment.';
  const list = cycleUI('care-animal-needs'); list.replaceChildren();
  [...new Set(aquariumFish.map(fish => fish.species))].forEach(species => {
    const group = aquariumFish.filter(fish => fish.species === species);
    const hungry = group.filter(fish => !fish.care.fed).length;
    const missed = Math.max(...group.map(fish => fish.care.missedDays));
    const item = document.createElement('li');
    item.textContent = species + ': ' + (hungry ? hungry + ' waiting for ' + foodNames[foodForAnimal(group[0])] : 'all fed today') + (missed ? '. Up to ' + missed + ' game day(s) without a matching meal.' : '.');
    list.append(item);
  });
  const food = cycleUI('care-food').value;
  const matches = aquariumFish.filter(fish => foodForAnimal(fish) === food);
  cycleUI('care-food-help').textContent = matches.length ? 'This food matches ' + matches.length + ' animal(s); ' + matches.filter(fish => !fish.care.fed).length + ' still need a meal today. Feeding again creates leftovers.' : 'No animals here use this food in the game. Choose another type.';
  cycleUI('care-feed').disabled = !active || !matches.length;
  cycleUI('care-clean').disabled = !active || careState.leftovers === 0;
  ['care-next', 'care-test', 'care-change'].forEach(id => cycleUI(id).disabled = !active);
}
cycleUI('care-food').addEventListener('change', renderDailyCare);
cycleUI('care-feed').addEventListener('click', () => {
  if (!careState.started || !cycleState.filled || !cycleState.conditioned) return;
  const amount = Number(cycleUI('care-portion').value);
  if (![1, 2].includes(amount)) return;
  const matches = aquariumFish.filter(fish => foodForAnimal(fish) === cycleUI('care-food').value);
  if (!matches.length) return;
  let eaten = 0;
  matches.forEach(fish => { const care = initAnimalCare(fish); if (!care.fed) { care.fed = true; care.missedDays = 0; eaten++; } });
  const extra = amount * matches.length - eaten;
  careState.leftovers += extra;
  if (typeof showFeedingVisuals === 'function') showFeedingVisuals(eaten);
  careMessage(eaten + ' animal(s) ate. ' + (extra ? extra + ' extra serving(s) became leftovers. Remove them before the next day.' : 'No extra food left from this feeding.') + ' Check whether other animals need a different food.');
  renderCycle();
});
cycleUI('care-clean').addEventListener('click', () => {
  if (!careState.started) return;
  careState.leftovers = 0;
  careMessage('Uneaten food removed. Dissolved waste stays in the water; use a water test to check it.');
  renderCycle();
});
cycleUI('care-next').addEventListener('click', () => {
  if (!careState.started || !cycleState.filled || !cycleState.conditioned) return;
  const leftover = careState.leftovers;
  // Tunable teaching values: all animals make waste; larger species contribute more.
  const weight = fish => ['Freshwater angelfish', 'Bristlenose pleco', 'Short-finned molly'].includes(fish.species) ? 3 : fish.species === 'Neocaridina shrimp' ? 0.25 : 1;
  const load = aquariumFish.reduce((sum, fish) => sum + weight(fish) * (initAnimalCare(fish).fed ? 1 : 0.5), 0);
  cycleState.ammonia += (load * 0.08 + leftover * 0.3) * 10 / selectedTank.gallons;
  careState.leftovers = 0;
  aquariumFish.forEach(fish => { const care = fish.care; if (!care.fed) care.missedDays++; care.fed = false; });
  advanceEnvironmentDay();
  cycleState.day++;
  cycleState.revision++;
  processTankWaste();
  careMessage('A game day passed. ' + (leftover ? leftover + ' leftover serving(s) broke down into waste. ' : '') + (filterRunning() ? 'The filter processed waste. ' : 'The filter is off, so waste was not processed. ') + 'Test the water and check today’s feeding needs.');
  renderCycle();
});
cycleUI('care-test').addEventListener('click', () => {
  if (!careState.started) return;
  cycleUI('test-water').click();
  careMessage('Water tested. Read the Water check card above for your next action.');
});
cycleUI('care-change').addEventListener('click', () => {
  if (!careState.started || !cycleState.filled || !cycleState.conditioned) return;
  ['ammonia', 'nitrite', 'nitrate'].forEach(name => cycleState[name] *= 0.5);
  cycleState.revision++;
  if (cycleState.dose) cycleState.dose.valid = false;
  careMessage('Replaced half the water with treated replacement water. Dissolved waste was halved; leftovers still need separate removal. Test again.');
  renderCycle();
});
cycleUI('care-browse').addEventListener('click', openFishPicker);
renderDailyCare();
