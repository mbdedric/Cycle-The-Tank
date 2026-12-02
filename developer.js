// TEMPORARY: remove this script include before release.
// Update this destination when the next playable feature is added.
const developerDestination = {
  label: 'Temperature & light duration',
  open() {
    if (selectedTank.gallons >= 10) for (let i = 0; i < 8; i++) addAquariumFish('Chili rasbora');
    for (let i = 0; i < 3; i++) addAquariumFish('Neocaridina shrimp');
    document.getElementById('light-installed').click();
    enterDailyCare();
    careMessage('Developer test community added: ' + (selectedTank.gallons >= 10 ? 'eight chili rasboras and three shrimp.' : 'three shrimp.') + ' Try feeding and advancing a day. Shrimp habitat maturity is still a separate care warning.');
  }
};
const developerPanel = document.createElement('aside');
developerPanel.style.cssText = 'margin:24px auto;padding:16px;border:2px dashed #237b80;border-radius:12px;max-width:480px;background:#fff4d6;';
const developerHeading = document.createElement('h2');
developerHeading.textContent = 'Developer tools — temporary';
const developerNote = document.createElement('p');
developerNote.textContent = 'Jump into a prepared test tank. Normal Start Game still begins from scratch.';
const developerLabel = document.createElement('label');
developerLabel.htmlFor = 'developer-tank-size';
developerLabel.textContent = 'Test tank size: ';
const developerSize = document.createElement('select');
developerSize.id = 'developer-tank-size';
tankOptions.forEach(button => {
  const option = document.createElement('option');
  option.value = button.dataset.tank;
  option.textContent = button.textContent;
  developerSize.append(option);
});
developerSize.value = '10';
const developerSkip = document.createElement('button');
developerSkip.id = 'developer-skip';
developerSkip.type = 'button';
developerSkip.textContent = 'DEV: Skip to newest feature';
developerSkip.style.cssText = 'display:block;margin:16px auto;padding:12px;font:inherit;cursor:pointer;';
const developerStatus = document.createElement('p');
developerStatus.setAttribute('role', 'status');
developerStatus.textContent = 'Current destination: ' + developerDestination.label;
developerPanel.append(developerHeading, developerNote, developerLabel, developerSize, developerSkip, developerStatus);
titleScreen.append(developerPanel);

developerSkip.addEventListener('click', () => {
  developerSkip.disabled = true;
  try {
    // Exercise the regular setup and cycling actions instead of changing their rules.
    startGameButton.click();
    [...tankOptions].find(button => button.dataset.tank === developerSize.value).click();
    document.getElementById('confirm-tank-size').click();
    document.querySelector('input[name="substrate"][value="sand"]').click();
    continueToPlants.click();
    document.querySelector('#plant-catalog button').click();
    showSetupStep('equipment');
    document.getElementById('filter-installed').click();
    document.getElementById('heater-installed').click();
    const heaterTarget = document.getElementById('heater-target');
    heaterTarget.value = '76';
    heaterTarget.dispatchEvent(new Event('input', { bubbles: true }));
    showSetupStep('cycle', true);
    let actions = 0;
    while (!canAddFish() && actions++ < 100) document.getElementById('cycle-next-action').click();
    if (!canAddFish()) throw new Error('The test tank could not finish preparing. Continue using the water-stage guidance.');
    logCycle('Developer shortcut: setup and cycling actions were completed automatically for testing.');
    developerDestination.open();
  } catch (error) {
    // The game remains usable if a future stage changes the shortcut prerequisites.
    logCycle(error.message);
    aquariumTitle.focus();
  }
});
