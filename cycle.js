// Accelerated teaching model, not a predictor of a real aquarium's chemistry.
// Capacities are game tuning values; ammonia/nitrite/nitrate conversions conserve nitrogen.
const cycleState = {
  filled: false, conditioned: false, day: 0,
  ammonia: 0, nitrite: 0, nitrate: 0,
  ammoniaCapacity: 0.15, nitriteCapacity: 0.1,
  dose: null, proven: false, revision: 0, lastTest: null
};
const cycleEpsilon = 0.000001;
const cycleUI = (id) => document.getElementById(id);
const filterRunning = () => equipment.filter.installed && equipment.filter.on;
const cycleClear = () => cycleState.ammonia <= cycleEpsilon && cycleState.nitrite <= cycleEpsilon;
const testIsCurrent = () => cycleState.lastTest && cycleState.lastTest.revision === cycleState.revision;

function canAddFish() {
  return Boolean(cycleState.filled && cycleState.conditioned && filterRunning() &&
    cycleState.proven && cycleClear() && cycleState.nitrate <= 20 && testIsCurrent());
}

function logCycle(message) {
  cycleUI('cycle-feedback').textContent = message;
  const entry = document.createElement('li');
  entry.textContent = 'Day ' + cycleState.day + ': ' + message;
  cycleUI('cycle-log').prepend(entry);
  while (cycleUI('cycle-log').children.length > 20) cycleUI('cycle-log').lastElementChild.remove();
}

function cycleGuidance() {
  const s = cycleState;
  const guide = (step, title, advice, action, label) => ({ step, title, advice, action, label });
  if (!s.filled) return guide(1, 'First, fill your tank', 'Add water. Then we will treat it and get the filter ready.', 'fill-tank', 'Fill my tank');
  if (!s.conditioned) return guide(1, 'Make the tap water safe to use', 'Water conditioner removes chlorine and chloramine. It does not grow the bacteria or complete the cycle.', 'condition-water', 'Treat the water');
  if (!filterRunning()) return guide(1, 'Your filter needs to be running', 'Helpful bacteria need a working filter in this game. Install one and turn it on under Equipment, then return here.', 'equipment', 'Go to Equipment');
  if (aquariumFish.length || (typeof careState !== 'undefined' && careState.started)) return guide(4, 'Your aquarium is in daily care', 'Feed your animals, remove leftovers, and test the water as game days pass.', 'daily-care', 'Go to daily care');
  if (s.dose && s.dose.day === s.day && !s.proven) return guide(s.dose.kind === 'check' ? 3 : 2, s.dose.kind === 'check' ? 'The one-day check has started' : 'The bacteria now have food', 'You added ammonia as practice fish waste. Give the bacteria one game day to work, then test what is left.', 'next-day', 'Wait one game day');
  if (!testIsCurrent()) return guide(s.dose ? (s.dose.kind === 'check' ? 3 : 2) : 1, s.dose ? 'Find out what the bacteria processed' : 'Take a starting water test', s.dose ? 'Test the water now. We will explain the results and tell you whether to wait, retry the check, or add fish.' : 'This first test shows what is in your water before adding practice waste. Zero readings now do not mean the tank is cycled.', 'test-water', 'Test my water');
  if (canAddFish()) return guide(4, 'Cycle check passed!', 'Your tank processed the fresh dose in one game day: ammonia and nitrite are both zero, and nitrate is within the game goal. You can now choose fish.', 'add-fish-button', 'Choose fish');
  if (s.proven && s.nitrate > 20) return guide(3, 'One last water change', 'Your bacteria passed the speed check! Now lower the leftover nitrate by replacing half the water, then test again.', 'change-water', 'Replace half the water');
  if (!cycleClear()) return guide(2, s.dose && s.dose.kind === 'check' ? 'Not fast enough yet—and that is okay' : 'Your bacteria are still growing', 'There is still ammonia or nitrite to process. Do not add more ammonia yet. Wait another game day, then test again. The first dose can take several days.', 'next-day', 'Wait another game day');
  if (!s.dose) return guide(2, 'Clean water is only the starting point', 'No waste detected yet—cycle not started. Add a small ammonia dose as practice fish waste. It feeds the helpful bacteria so they can grow before real fish arrive.', 'dose-ammonia', 'Start growing bacteria');
  return guide(3, 'Now check whether the tank is fast enough', 'The previous waste is gone, but that may have taken several days. Add a fresh dose and check again after just ONE game day. Both ammonia and nitrite must be zero to pass.', 'dose-ammonia', 'Start the one-day check');
}

function formatReading(value) {
  if (value <= cycleEpsilon) return '0.00';
  if (value < 0.01) return '<0.01';
  return value.toFixed(2);
}

function renderCycle() {
  const s = cycleState;
  document.querySelector('.aquarium').dataset.filled = String(s.filled);
  cycleUI('cycle-day').textContent = 'Game day ' + s.day;
  cycleUI('water-state').textContent = !s.filled ? 'Tank empty' : s.conditioned ? 'Water treated' : 'Tap water — not treated';
  const guide = cycleGuidance();
  cycleUI('cycle-stage').textContent = guide.title;
  cycleUI('cycle-advice').textContent = guide.advice;
  const primary = cycleUI('cycle-next-action');
  primary.textContent = guide.label;
  primary.disabled = !guide.action;
  primary.dataset.action = guide.action || '';
  document.querySelectorAll('[data-cycle-step]').forEach((item) => {
    if (Number(item.dataset.cycleStep) === guide.step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  cycleUI('cycle-progress-state').textContent = typeof careState !== 'undefined' && careState.started ? 'Daily care — test water regularly' : !s.dose ? 'Cycle not started' : canAddFish() ? 'Cycle check passed' : s.proven ? 'Bacteria proven — finish the water check' : 'Cycle in progress — not ready for fish yet';
  cycleUI('one-day-check').hidden = guide.step !== 3 || s.proven;
  cycleUI('check-timing').textContent = s.dose && s.dose.kind === 'check' && s.dose.valid && !s.proven && guide.action !== 'dose-ammonia' && s.day <= s.dose.day + 1
    ? 'Fresh dose added on day ' + s.dose.day + '. Test on day ' + (s.dose.day + 1) + '. Current day: ' + s.day + '.'
    : 'The game guides you through each action below.';
  cycleUI('fill-tank').disabled = s.filled || selectedSubstrate === null;
  cycleUI('condition-water').disabled = !s.filled || s.conditioned;
  cycleUI('test-water').disabled = !s.filled;
  cycleUI('next-day').disabled = !s.filled || !s.conditioned || aquariumFish.length > 0;
  cycleUI('dose-ammonia').disabled = !s.filled || !s.conditioned || !filterRunning() ||
    !testIsCurrent() || !cycleClear() || aquariumFish.length > 0;
  cycleUI('change-water').disabled = !s.filled || !s.conditioned || aquariumFish.length > 0;
  addFishButton.hidden = cycleUI('cycle-step').hidden || !canAddFish();
  confirmFishButton.disabled = selectedSpecies === null || !canAddFish();
  if (typeof refreshFishViews === 'function') refreshFishViews();
  if (typeof renderDailyCare === 'function') {
    renderDailyCare();
    if (careState.started) ['next-day', 'dose-ammonia', 'change-water'].forEach(id => cycleUI(id).disabled = true);
  }
  cycleUI('water-results').hidden = !s.lastTest;
  if (!s.lastTest) return;
  const t = s.lastTest;
  cycleUI('test-age').textContent = 'Tested on game day ' + t.day + (testIsCurrent() ? ' — current readings.' : ' — water has changed; test again.');
  cycleUI('test-meaning').textContent = !testIsCurrent()
    ? 'These readings are from before your last action. Take a fresh test to see the current water.'
    : typeof careState !== 'undefined' && careState.started ? (!filterRunning() ? 'The filter is off. Turn it on under Equipment and follow the Daily care water check.' : t.ammonia > cycleEpsilon || t.nitrite > cycleEpsilon ? 'Ammonia or nitrite detected. Open Daily care for feeding, cleanup, and water-change actions.' : t.nitrate > 20 ? 'Nitrate is above the game goal. Replace some water in Daily care, then test again.' : 'Current test: ammonia and nitrite are zero; nitrate is within the game goal. Continue regular daily care.')
    : !t.started ? 'No waste detected yet—cycle not started. Fresh water has no practice waste to break down, so zero readings are not a pass.'
    : canAddFish() ? 'Passed: the tank handled a fresh dose in one game day.'
    : s.proven ? 'The bacteria passed. Follow the next action to finish preparing the water.'
    : cycleClear() ? 'Both are zero, but we still need to prove the tank can do this in ONE game day. Start the one-day check above.'
    : 'Waste is still being processed. Your bacteria need more time; keep following the next action above.';
  cycleUI('ammonia-verdict').textContent = t.ammonia <= cycleEpsilon ? '0 — none detected' : 'Still present — being processed';
  cycleUI('nitrite-verdict').textContent = t.nitrite <= cycleEpsilon ? '0 — none detected' : 'Still present — being processed';
  cycleUI('nitrate-verdict').textContent = t.nitrate <= cycleEpsilon ? '0 — none detected' : t.nitrate <= 20 ? 'Leftover waste — within the game goal' : 'Leftover waste — water change needed';
  const readings = cycleUI('water-numbers');
  readings.replaceChildren();
  ['ammonia', 'nitrite', 'nitrate'].forEach((name) => {
    const label = document.createElement('dt');
    label.textContent = name[0].toUpperCase() + name.slice(1);
    const value = document.createElement('dd');
    value.textContent = formatReading(t[name]) + ' ppm';
    readings.append(label, value);
  });
}

cycleUI('fill-tank').addEventListener('click', () => {
  if (cycleState.filled || selectedSubstrate === null) return;
  cycleState.filled = true;
  cycleState.revision++;
  logCycle('Tank filled with tap water. Add conditioner next.');
  renderCycle();
});

cycleUI('condition-water').addEventListener('click', () => {
  if (!cycleState.filled || cycleState.conditioned) return;
  cycleState.conditioned = true;
  cycleState.revision++;
  logCycle('Water treated. Keep your filter on and test the starting water.');
  renderCycle();
});

cycleUI('dose-ammonia').addEventListener('click', () => {
  if (!cycleState.filled || !cycleState.conditioned || !filterRunning() ||
      !testIsCurrent() || !cycleClear() || aquariumFish.length || (typeof careState !== 'undefined' && careState.started)) return;
  cycleState.ammonia = 2;
  cycleState.dose = { day: cycleState.day, valid: true, kind: cycleState.dose ? 'check' : 'grow' };
  cycleState.proven = false;
  cycleState.revision++;
  logCycle(cycleState.dose.kind === 'check' ? 'Final check started: wait one game day, then test for zero ammonia AND zero nitrite.' : 'Practice waste added. This feeds the bacteria. Wait a game day, then test.');
  renderCycle();
});

function processTankWaste() {
  const s = cycleState;
  if (!filterRunning()) return;
  // Only grow bacteria when their food is present. Waiting with clean water does not cycle a tank.
  if (s.ammonia > cycleEpsilon) {
    s.ammoniaCapacity = Math.min(2.5, s.ammoniaCapacity * 1.7 + 0.15);
    const processed = Math.min(s.ammonia, s.ammoniaCapacity);
    s.ammonia -= processed;
    s.nitrite += processed * 46 / 17;
  }
  if (s.nitrite > cycleEpsilon) {
    s.nitriteCapacity = Math.min(7, s.nitriteCapacity * 1.55 + 0.2);
    const processed = Math.min(s.nitrite, s.nitriteCapacity);
    s.nitrite -= processed;
    s.nitrate += processed * 62 / 46;
  }
  ['ammonia', 'nitrite'].forEach((name) => { if (s[name] <= cycleEpsilon) s[name] = 0; });
}

cycleUI('next-day').addEventListener('click', () => {
  const s = cycleState;
  if (!s.filled || !s.conditioned || aquariumFish.length || (typeof careState !== 'undefined' && careState.started)) return;
  advanceEnvironmentDay();
  s.day++;
  s.revision++;
  if (!filterRunning()) {
    if (s.dose) s.dose.valid = false;
    logCycle('A game day passed, but the filter is off. Turn it on to resume cycling.');
    renderCycle();
    return;
  }
  processTankWaste();
  logCycle('A game day passed. Test Water to check your progress.');
  renderCycle();
});

cycleUI('test-water').addEventListener('click', () => {
  const s = cycleState;
  if (!s.filled) return;
  s.lastTest = { day: s.day, revision: s.revision, ammonia: s.ammonia, nitrite: s.nitrite, nitrate: s.nitrate, started: Boolean(s.dose) };
  if (s.conditioned && filterRunning() && s.dose && s.dose.valid && s.day === s.dose.day + 1 && cycleClear()) {
    s.proven = true;
  }
  if (typeof careState !== 'undefined' && careState.started) {
    logCycle('Daily-care water test recorded. Review the daily-care water check.');
    renderCycle();
    return;
  }
  logCycle(canAddFish() ? 'You passed the one-day check! Choose your fish when ready.' : !s.dose ? 'Starting test: no waste detected yet. The cycle has not started.' : cycleGuidance().title + '. Follow the next action above.');
  renderCycle();
});

cycleUI('change-water').addEventListener('click', () => {
  const s = cycleState;
  if (!s.filled || !s.conditioned || aquariumFish.length || (typeof careState !== 'undefined' && careState.started)) return;
  ['ammonia', 'nitrite', 'nitrate'].forEach((name) => { s[name] *= 0.5; });
  // Dilution cannot count as processing the test dose. An already-proven filter stays established.
  if (s.dose) s.dose.valid = false;
  s.revision++;
  logCycle('Replaced half the water with treated water. Test again; the bacteria on surfaces stay in place.');
  renderCycle();
});

// A replacement filter must establish its own bacteria. A paused filter needs a fresh one-day check.
['filter-installed', 'filter-on', 'filter-type'].forEach((id) => {
  cycleUI(id).addEventListener('change', () => {
    cycleState.revision++;
    if (cycleState.dose) cycleState.dose.valid = false;
    if (!(typeof careState !== 'undefined' && careState.started)) cycleState.proven = false;
    if (id !== 'filter-on') {
      cycleState.ammoniaCapacity = 0.15;
      cycleState.nitriteCapacity = 0.1;
    }
    renderCycle();
  });
});
renderCycle();


// The main button always performs the recommended next action.
cycleUI('cycle-next-action').addEventListener('click', () => {
  const action = cycleGuidance().action;
  if (action === 'daily-care') showSetupStep('care');
  else if (action === 'equipment') showSetupStep('equipment');
  else if (action) cycleUI(action).click();
});
