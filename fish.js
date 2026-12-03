// Browse every species; adding fish still requires a completed cycle.
const profileFor = (name) => fishProfiles.find((profile) => profile.name === name);
let tankName = '';
const fishUI = (id) => document.getElementById(id);

function fishQuantity() {
  const input = fishUI('fish-quantity');
  const value = Number(input.value);
  return input.validity.valid && Number.isInteger(value) && value >= 1 && value <= 20 ? value : null;
}

// These are explainable checks, not a total stocking-capacity calculation.
function assessFishCommunity(fish) {
  const warnings = [];
  const add = (level, text) => { if (!warnings.some((item) => item.text === text)) warnings.push({ level, text }); };
  const counts = new Map();
  fish.forEach((item) => counts.set(item.species, (counts.get(item.species) || 0) + 1));
  const present = [...counts.keys()].map(profileFor).filter(Boolean);
  present.forEach((profile) => {
    const count = counts.get(profile.name);
    if (selectedTank && profile.suggestedGallons && selectedTank.gallons < profile.suggestedGallons) {
      add('Needs more room', profile.name + ': your ' + selectedTank.label + ' is smaller than our ' + profile.suggestedGallons + '+ gallon starting recommendation. Review adult space before choosing this species.');
    }
    if (profile.group > 1 && count < profile.group) {
      add('Needs companions', profile.name + ': this would leave ' + count + ' of its own kind. Our starting group is ' + profile.group + '+; other species do not count toward that group.');
    }
    if (profile.name === 'Betta' && count > 1) add('High-risk pairing', 'These bettas are modeled as adult males. Two male bettas should not share a tank; choose one and remove the others.');
    if (['Dwarf gourami', 'Freshwater angelfish', 'Bristlenose pleco'].includes(profile.name) && count > 1) {
      add('Territory concern', profile.name + ': our starting setup uses one. Additional adults may compete for space; a larger volume alone does not settle that conflict.');
    }
    if (equipment.heater.installed && equipment.heater.on && (equipment.heater.targetF < profile.temp[0] || equipment.heater.targetF > profile.temp[1])) {
      add('Check heater setting', profile.name + ': the heater target is ' + equipment.heater.targetF + '°F, outside this profile’s ' + profile.temp.join('–') + '°F care range. This checks the setting, not measured water temperature.');
    }
    if (cycleState.filled && (environmentState.temperatureF < profile.temp[0] || environmentState.temperatureF > profile.temp[1])) {
      add('Check water temperature', profile.name + ': modeled water is ' + environmentState.temperatureF.toFixed(1) + '°F, outside this care profile’s ' + profile.temp.join('–') + '°F range. Changing the heater target does not instantly change the water.');
    }
    if (profile.name === 'Kuhli loach' && selectedSubstrate !== 'sand') add('Adjust the habitat', 'Kuhli loach: choose sand for this burrowing fish; your current substrate is ' + (selectedSubstrate || 'not selected') + '.');
    if (profile.name === 'Panda cory' && selectedSubstrate === 'rocks') add('Adjust the habitat', 'Panda cory: a rocky bottom is not the soft feeding surface in this profile. Choose sand or smooth fine gravel.');
    if (profile.name === 'Otocinclus') add('Food supply needs review', 'Otocinclus need established grazing food. A newly cycled tank is not automatically ready for them. This prototype does not yet measure algae, biofilm, or accepted supplemental food, so it cannot confirm readiness or a safe group size.');
  });
  if (counts.has('Neocaridina shrimp')) {
    add('Established habitat needed', 'Neocaridina shrimp need stable water and established grazing surfaces. Passing the cycle check alone does not confirm food supply or mineral balance; these are not simulated yet.');
    if (equipment.filter.installed && equipment.filter.type === 'hang-on-back') add('Protect the intake', 'Use a prefilter sponge to protect shrimp from the filter intake. Intake protection is not modeled yet.');
    if (present.some((profile) => profile.kind !== 'shrimp')) add('Baby shrimp at risk', 'Fish may eat baby shrimp. Dense cover helps, but a shrimp-only tank is the simplest choice for raising young.');
    ['Betta', 'Dwarf gourami', 'Freshwater angelfish'].forEach((name) => {
      if (counts.has(name)) add('Predation risk', name + ' may hunt Neocaridina shrimp, including adults. Shelter does not guarantee their safety.');
    });
  }
  if (counts.has('Chili rasbora') && counts.has('Freshwater angelfish')) add('Predation risk', 'Adult angelfish may eat tiny chili rasboras. Choose tankmates too large to be swallowed.');
  if (counts.has('Betta') && present.length > 1) add('Conditional community', 'A betta’s response to tankmates varies. A solo setup is simpler; community housing needs close observation and a way to separate fish.');
  const pairs = [
    ['Betta', 'Dwarf gourami', 'High-risk pairing', 'Betta + dwarf gourami: these territorial fish can treat each other as rivals. Choose a different centerpiece.'],
    ['Betta', 'Zebra danio', 'High-risk pairing', 'Betta + zebra danio: active danios may nip fins or outcompete a slower betta.'],
    ['Freshwater angelfish', 'Neon tetra', 'Predation risk', 'Adult angelfish may eat small neon tetras. A fish fitting in the tank does not mean it is a suitable tankmate.']
  ];
  pairs.forEach(([first, second, level, message]) => { if (counts.has(first) && counts.has(second)) add(level, message); });
  for (let i = 0; i < present.length; i++) {
    for (let k = i + 1; k < present.length; k++) {
      const a = present[i], b = present[k];
      if (Math.max(a.temp[0], b.temp[0]) > Math.min(a.temp[1], b.temp[1])) {
        add('Different temperature needs', a.name + ' (' + a.temp.join('–') + '°F) and ' + b.name + ' (' + b.temp.join('–') + '°F) have no shared temperature range in these care profiles.');
      }
      if (a.gh && b.gh && Math.max(a.gh[0], b.gh[0]) > Math.min(a.gh[1], b.gh[1])) {
        add('Different water needs', a.name + ' and ' + b.name + ' have non-overlapping hardness ranges in the selected care profiles. Check their mineral needs before mixing them; tank hardness is not simulated yet.');
      }
    }
  }
  if (present.length && !aquariumPlants.length && !aquariumDecorations.length) {
    add('Add shelter', 'This setup has no plants or decorations. Review the shelter and resting-place needs on each care card.');
  }
  return warnings;
}

function renderWarnings(list, warnings) {
  list.replaceChildren();
  warnings.forEach((warning) => {
    const item = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = warning.level + ': ';
    item.append(label, document.createTextNode(warning.text));
    list.appendChild(item);
  });
}

function showFishCare() {
  const profile = profileFor(selectedSpecies);
  fishUI('fish-care-card').hidden = !profile;
  if (!profile) return;
  fishUI('fish-care-title').textContent = profile.name + ' — at a glance';
  fishUI('fish-role').textContent = profile.role;
  const facts = fishUI('fish-facts');
  facts.replaceChildren();
  const space = profile.suggestedGallons ? profile.suggestedGallons + '+ gallons' + (profile.suggestedGallons === 20 ? ' (20 long in this game)' : '') : 'Mature planted tank; volume guidance under review';
  const rows = [['Adult size', profile.adultSize], ['Suggested setup', space], ['Company', profile.groupText], ['Temperature', profile.temp.join('–') + '°F'], ['Food', profile.food], ['Habitat', profile.habitat]];
  rows.forEach(([name, text]) => {
    const label = document.createElement('dt'); label.textContent = name;
    const value = document.createElement('dd'); value.textContent = text;
    facts.append(label, value);
  });
  fishUI('fish-care-notes').textContent = profile.note;
  fishUI('fish-more-details').open = false;
  const sources = fishUI('fish-sources'); sources.replaceChildren();
  profile.sources.forEach((url) => {
    const item = document.createElement('li');
    const link = document.createElement('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    const host = new URL(url).hostname;
    link.textContent = host.includes('aquariumcoop') ? 'Aquarium Co-Op care guide' : host.includes('seriouslyfish') ? 'Seriously Fish species profile' : host.includes('rspca') ? 'RSPCA care guidance' : host.includes('ornamentalfish') ? 'OATA care sheet' : 'Aqueon care guide';
    item.appendChild(link); sources.appendChild(item);
  });
}

function refreshFishPicker() {
  const profile = profileFor(selectedSpecies);
  let reason = 'Ready to add animals. Review their care needs and community warnings.';
  let action = '';
  if (!cycleState.proven || !cycleState.filled || !cycleState.conditioned) { reason = 'Finish water preparation and pass the cycle check before adding animals.'; action = 'Water & cycling'; }
  else if (!filterRunning()) { reason = 'Turn on your filter before adding more animals.'; action = 'Equipment'; }
  else if (!testIsCurrent()) { reason = 'Your water test is out of date. Test again after advancing a day or changing water. This is not a fish-count limit.'; action = 'Test water now'; }
  else if (!cycleClear() || cycleState.nitrate > 20) { reason = 'The latest water check needs attention: ammonia ' + cycleState.ammonia.toFixed(2) + ', nitrite ' + cycleState.nitrite.toFixed(2) + ', nitrate ' + cycleState.nitrate.toFixed(2) + '. Use Daily care to improve the water, then test again. Your completed cycle is still recorded.'; action = 'Daily care'; }
  fishUI('fish-cycle-note').textContent = reason;
  let resolve = fishUI('fish-water-action');
  if (!resolve) { resolve = document.createElement('button'); resolve.id = 'fish-water-action'; resolve.type = 'button'; fishUI('fish-cycle-note').after(resolve); }
  resolve.hidden = !action; resolve.textContent = action;
  resolve.onclick = () => {
    if (action === 'Test water now') { fishUI('test-water').click(); refreshFishPicker(); }
    else { fishPicker.close(); showSetupStep(action === 'Equipment' ? 'equipment' : action === 'Daily care' ? 'care' : 'cycle'); }
  };
  if (!profile) { confirmFishButton.disabled = true; return; }
  const count = aquariumFish.filter((item) => item.species === selectedSpecies).length;
  const quantity = fishQuantity();
  fishSelection.textContent = 'Selected: ' + profile.name + '. Already in your tank: ' + count + '.';
  const groupButton = fishUI('fish-group-quantity');
  groupButton.hidden = !(profile.group > 1 && count < profile.group);
  groupButton.textContent = 'Set quantity to ' + Math.max(1, (profile.group || 1) - count) + ' for the suggested group';
  fishUI('fish-quantity-error').textContent = quantity === null ? 'Enter a whole number from 1 to 20 per addition. This is not a safe stocking limit.' : '';
  const proposed = quantity === null ? aquariumFish : [...aquariumFish, ...Array.from({length: quantity}, () => ({species: selectedSpecies}))];
  const warnings = assessFishCommunity(proposed);
  renderWarnings(fishUI('fish-warnings'), warnings);
  fishUI('fish-check-status').dataset.hasWarnings = String(warnings.length > 0);
  fishUI('fish-check-status').textContent = quantity === null ? 'Choose a valid quantity to review this addition.' :
    'Adding ' + quantity + ' would give you ' + (count + quantity) + ' ' + profile.name + ' in this tank. ' +
    (warnings.length ? warnings.length + ' item(s) to review for the resulting community.' : 'No issues flagged by these limited checks; this is not a guarantee of suitable stocking.');
  confirmFishButton.disabled = quantity === null || !canAddFish();
  confirmFishButton.textContent = quantity === null ? 'Add to aquarium' : 'Add ' + quantity + (warnings.length ? ' with warnings' : ' to aquarium');
}

function refreshFishRoster() {
  const list = fishUI('fish-roster-list'); list.replaceChildren();
  fishUI('fish-roster').hidden = aquariumFish.length === 0;
  fishUI('fish-roster-status').textContent = aquariumFish.length + ' animals in your tank.';
  fishProfiles.forEach((profile) => {
    const matches = aquariumFish.filter((item) => item.species === profile.name);
    if (!matches.length) return;
    const row = document.createElement('li');
    const label = document.createElement('span'); label.textContent = matches.length + ' × ' + profile.name;
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove one';
    remove.setAttribute('aria-label', 'Remove one ' + profile.name);
    remove.addEventListener('click', () => removeAquariumFish(matches[matches.length - 1]));
    row.append(label, remove); list.appendChild(row);
  });
  aquariumFish.forEach((fish, index) => {
    const row = document.createElement('li'); row.className = 'animal-name-row';
    const label = document.createElement('label'); label.textContent = fish.species + ' ' + (index + 1);
    const input = document.createElement('input'); input.type = 'text'; input.maxLength = 40;
    input.placeholder = 'Give me a name'; input.value = fish.name || '';
    label.append(input); row.append(label); list.append(row);
    input.addEventListener('change', () => { fish.name = input.value.trim(); input.value = fish.name; updateFishIdentity(fish); });
  });
  const warnings = assessFishCommunity(aquariumFish);
  renderWarnings(fishUI('community-warnings'), warnings);
  if (!warnings.length) {
    const item = document.createElement('li'); item.textContent = 'No issues flagged by these limited checks.'; fishUI('community-warnings').appendChild(item);
  }
}

function refreshFishViews() { refreshFishPicker(); refreshFishRoster(); }

function removeAquariumFish(fish) {
  const index = aquariumFish.indexOf(fish);
  if (index === -1) return;
  aquariumFish.splice(index, 1);
  fish.element.remove();
  renderCycle();
  fishUI('browse-fish').focus();
}

function updateFishIdentity(fish) {
  const text = fish.name ? fish.name + ' — ' + fish.species : fish.species;
  fish.element.querySelector('.fish-name').textContent = text;
  fish.element.setAttribute('aria-label', text);
  fish.element.querySelector('.remove-fish').setAttribute('aria-label', 'Remove ' + text);
}
function addAquariumFish(species) {
  const shrimp = profileFor(species)?.kind === 'shrimp';
  const fish = { species, name: '', x: 12 + Math.random() * 76, y: shrimp ? 72 + Math.random() * 8 : 15 + Math.random() * 45 };
  const element = document.createElement('div'); element.className = 'tank-fish';
  if (shrimp) element.classList.add('tank-shrimp');
  element.style.left = fish.x + '%'; element.style.top = fish.y + '%';
  const body = document.createElement('div'); body.className = 'fish-body'; body.setAttribute('aria-hidden', 'true');
  attachAnimalArtwork(body, element, species);
  const label = document.createElement('span'); label.className = 'fish-name'; label.textContent = species;
  const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'remove-fish'; remove.textContent = '×'; remove.setAttribute('aria-label', 'Remove ' + species);
  remove.addEventListener('click', () => removeAquariumFish(fish));
  element.append(body, label, remove); fishLayer.appendChild(element);
  fish.element = element; element.tabIndex = 0; updateFishIdentity(fish); aquariumFish.push(fish);
}

fishProfiles.forEach((profile) => {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'fish-choice'; button.textContent = profile.name;
  const preview = document.createElement('img');
  preview.src = animalArtwork[profile.name].src; preview.alt = ''; preview.className = 'fish-preview';
  button.prepend(preview);
  button.setAttribute('aria-pressed', 'false'); button.setAttribute('aria-controls', 'fish-care-card');
  button.addEventListener('click', () => {
    selectedSpecies = profile.name;
    fishUI('fish-quantity').value = '1';
    fishList.querySelectorAll('button').forEach((choice) => choice.setAttribute('aria-pressed', String(choice === button)));
    showFishCare(); refreshFishPicker();
    if (window.matchMedia('(max-width: 650px)').matches) {
      fishUI('fish-care-title').focus({ preventScroll: true });
      fishUI('fish-care-card').scrollIntoView({ block: 'start' });
    }
  });
  fishList.appendChild(button);
});

function openFishPicker() { refreshFishViews(); fishPicker.showModal(); }
fishUI('browse-fish').addEventListener('click', openFishPicker);
addFishButton.addEventListener('click', () => { if (canAddFish()) openFishPicker(); });
closeFishPicker.addEventListener('click', () => fishPicker.close());
fishUI('fish-quantity').addEventListener('input', refreshFishPicker);
fishUI('fish-group-quantity').addEventListener('click', () => {
  const profile = profileFor(selectedSpecies); if (!profile || !profile.group) return;
  const count = aquariumFish.filter((item) => item.species === selectedSpecies).length;
  fishUI('fish-quantity').value = String(Math.max(1, profile.group - count));
  refreshFishPicker();
});
confirmFishButton.addEventListener('click', () => {
  const quantity = fishQuantity();
  if (!profileFor(selectedSpecies) || quantity === null || !canAddFish()) return;
  for (let i = 0; i < quantity; i++) addAquariumFish(selectedSpecies);
  fishPicker.close(); renderCycle();
  if (typeof enterDailyCare === 'function') enterDailyCare();
});
// Re-check against changes made to the setup, including heater target and substrate.
document.addEventListener('change', event => { if (!event.target.closest('.animal-name-row')) refreshFishViews(); });
document.addEventListener('input', (event) => { if (event.target.id === 'heater-target') refreshFishViews(); });
document.addEventListener('click', (event) => {
  if (event.target.closest('.plant-group button, #planted-list button, [data-add-decor], #decor-list button')) refreshFishViews();
});
refreshFishViews();
