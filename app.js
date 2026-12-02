// Shared fish controls. Care cards and fish actions live in fish.js.
const addFishButton = document.querySelector("#add-fish-button");
const fishPicker = document.querySelector("#fish-picker");
const closeFishPicker = document.querySelector("#close-fish-picker");
const fishList = document.querySelector("#fish-list");
const fishSelection = document.querySelector("#fish-selection");
const confirmFishButton = document.querySelector("#confirm-fish-button");
const fishLayer = document.querySelector("#fish-layer");
const fishSpecies = fishProfiles.map((fish) => fish.name);
let selectedSpecies = null;
const aquariumFish = [];

const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startGameButton = document.querySelector("#start-game-button");
const aquariumTitle = document.querySelector("#aquarium-title");

// Allow us to move keyboard focus to the aquarium heading.
aquariumTitle.setAttribute("tabindex", "-1");

const tankSetupScreen = document.querySelector("#tank-setup-screen");
const tankSetupTitle = document.querySelector("#tank-setup-title");

// Start by choosing a tank size.
startGameButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  tankSetupScreen.hidden = false;
  tankSetupTitle.focus();
});

// Remember the chosen tank for this play session.
let selectedTank = null;

const tankOptions = document.querySelectorAll(".tank-option");

// A size is only committed after the player confirms it.
let pendingTank = null;
const tankConfirmation = document.querySelector("#tank-confirmation");
tankOptions.forEach((button) => {
  button.addEventListener("click", () => {
    pendingTank = {
      id: button.dataset.tank,
      gallons: Number.parseInt(button.dataset.tank, 10),
      label: button.textContent.trim()
    };
    document.querySelector("#tank-confirm-description").textContent =
      "Use this tank (" + pendingTank.label + ") and start decorating?";
    tankConfirmation.showModal();
  });
});
document.querySelector("#confirm-tank-size").addEventListener("click", () => {
  if (!pendingTank) return;
  selectedTank = pendingTank;
  applyTankDimensions();
  pendingTank = null;
  tankConfirmation.close();
  tankSetupScreen.hidden = true;
  gameScreen.hidden = false;
  addFishButton.hidden = true;
  aquariumTitle.textContent = "Build your aquarium — " + selectedTank.label;
  aquariumTitle.focus();
});
document.querySelector("#change-tank-size").addEventListener("click", () => {
  pendingTank = null;
  tankConfirmation.close();
});
tankConfirmation.addEventListener("cancel", () => { pendingTank = null; });

// A substrate must be selected before moving on to plants.
let selectedSubstrate = null;
const substrateLayer = document.querySelector(".aquarium-sand");
const substrateStatus = document.querySelector("#substrate-status");
const continueToPlants = document.querySelector("#continue-to-plants");

document.querySelectorAll('input[name="substrate"]').forEach((choice) => {
  choice.addEventListener("change", () => {
    selectedSubstrate = choice.value;
    substrateLayer.dataset.substrate = selectedSubstrate;
    substrateLayer.hidden = false;
    substrateStatus.textContent = "Selected: " + choice.value + ". Ready to continue.";
    continueToPlants.disabled = false;
  });
});

continueToPlants.addEventListener("click", () => {
  if (selectedSubstrate === null) return;
  document.querySelector("#substrate-step").hidden = true;
  document.querySelector("#plants-step").hidden = false;
  document.querySelector("#plants-title").focus();
});


// Each group has two choices. Shapes are temporary, not to scale.
const plantCatalog = [
  { id: "marsilea", name: "Marsilea", zone: "foreground", color: "#60cf62", shape: "round" },
  { id: "staurogyne", name: "Staurogyne repens", zone: "foreground", color: "#9add48", shape: "broad" },
  { id: "anubias", name: "Anubias nana", zone: "midground", color: "#27964c", shape: "round" },
  { id: "java-fern", name: "Java fern", zone: "midground", color: "#43ba55", shape: "narrow" },
  { id: "amazon-sword", name: "Amazon sword", zone: "background", color: "#218b45", shape: "broad" },
  { id: "vallisneria", name: "Vallisneria", zone: "background", color: "#5cbf38", shape: "narrow" }
];
const aquariumPlants = [];
const plantLayer = document.querySelector("#plant-layer");
const plantedList = document.querySelector("#planted-list");
const plantStatus = document.querySelector("#plant-status");
const plantCatalogElement = document.querySelector("#plant-catalog");

function updatePlantCount(message) {
  plantStatus.textContent = message + " Plants in tank: " + aquariumPlants.length + ".";
}

// Randomize within open gaps, keeping new plants away from existing centers.
function choosePlantPosition(items = aquariumPlants) {
  const occupied = items.map((plant) => plant.x).sort((a, b) => a - b);
  const gaps = [];
  let left = 6;
  occupied.forEach((x) => {
    if (x - 6 > left) gaps.push([left, Math.min(94, x - 6)]);
    left = Math.max(left, x + 6);
  });
  if (left < 94) gaps.push([left, 94]);
  const open = gaps.filter(([start, end]) => end > start);
  if (open.length) {
    const total = open.reduce((sum, [start, end]) => sum + end - start, 0);
    let pick = Math.random() * total;
    for (const [start, end] of open) {
      if (pick < end - start) return start + pick;
      pick -= end - start;
    }
  }
  // In a crowded tank, use the widest remaining gap instead of stacking centers.
  const points = [0, ...occupied, 100];
  let widest = [0, 0];
  for (let i = 1; i < points.length; i++) {
    if (points[i] - points[i - 1] > widest[1] - widest[0]) {
      widest = [points[i - 1], points[i]];
    }
  }
  return widest[0] + (widest[1] - widest[0]) * (0.3 + Math.random() * 0.4);
}

function enablePlantDragging(shape, instance, name, layer = plantLayer, helpId = "plant-drag-help") {
  // The center can reach either edge, leaving half the plant outside the tank.
  function moveTo(x) {
    instance.x = Math.max(0, Math.min(100, x));
    shape.style.left = instance.x + "%";
    shape.setAttribute("aria-valuenow", String(Math.round(instance.x)));
  }
  shape.tabIndex = 0;
  shape.setAttribute("role", "slider");
  shape.setAttribute("aria-label", name + " horizontal position");
  shape.setAttribute("aria-valuemin", "0");
  shape.setAttribute("aria-valuemax", "100");
  shape.setAttribute("aria-orientation", "horizontal");
  shape.setAttribute("aria-describedby", helpId);
  moveTo(instance.x);
  let drag = null;
  shape.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag) return;
    const bounds = layer.getBoundingClientRect();
    if (!bounds.width) return;
    drag = { id: event.pointerId, offset: (event.clientX - bounds.left) / bounds.width * 100 - instance.x };
    shape.setPointerCapture(event.pointerId);
    shape.classList.add("dragging");
    shape.focus({ preventScroll: true });
    event.preventDefault();
  });
  shape.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const bounds = layer.getBoundingClientRect();
    if (bounds.width) moveTo((event.clientX - bounds.left) / bounds.width * 100 - drag.offset);
  });
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    shape.classList.remove("dragging");
    if (shape.hasPointerCapture(event.pointerId)) shape.releasePointerCapture(event.pointerId);
  }
  shape.addEventListener("pointerup", finishDrag);
  shape.addEventListener("pointercancel", finishDrag);
  shape.addEventListener("lostpointercapture", finishDrag);
  shape.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 5 : 1;
    if (event.key === "ArrowLeft") moveTo(instance.x - step);
    else if (event.key === "ArrowRight") moveTo(instance.x + step);
    else if (event.key === "Home") moveTo(0);
    else if (event.key === "End") moveTo(100);
    else return;
    event.preventDefault();
  });
}

["foreground", "midground", "background"].forEach((zone) => {
  const group = document.createElement("div");
  group.className = "plant-group";
  const heading = document.createElement("h4");
  heading.textContent = zone[0].toUpperCase() + zone.slice(1);
  group.appendChild(heading);

  plantCatalog.filter((plant) => plant.zone === zone).forEach((plant) => {
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "Add " + plant.name;
    const thumbnail = document.createElement("img");
    thumbnail.src = "assets/scenery/" + plant.id + "-v1.png";
    thumbnail.alt = ""; thumbnail.className = "scenery-thumbnail";
    addButton.prepend(thumbnail);
    addButton.addEventListener("click", () => {
      if (selectedSubstrate === null) return;
      // Store each individual plant so duplicates can be removed separately.
      const instance = { species: plant.id, zone: plant.zone, x: choosePlantPosition() };
      aquariumPlants.push(instance);
      const shape = document.createElement("div");
      shape.className = "tank-plant " + plant.zone + " " + plant.shape;
      shape.style.left = instance.x + "%";
      shape.style.setProperty("--leaf-color", plant.color);
      const artwork = document.createElement("img");
      artwork.src = "assets/scenery/" + plant.id + "-v1.png";
      artwork.alt = "";
      artwork.draggable = false;
      artwork.className = "scenery-sprite";
      shape.appendChild(artwork);
      plantLayer.appendChild(shape);
      enablePlantDragging(shape, instance, plant.name);

      const row = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = plant.name + " — " + plant.zone;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + plant.name);
      remove.addEventListener("click", () => {
        aquariumPlants.splice(aquariumPlants.indexOf(instance), 1);
        shape.remove();
        row.remove();
        updatePlantCount("Removed " + plant.name + ".");
        addButton.focus();
      });
      row.append(label, remove);
      plantedList.appendChild(row);
      updatePlantCount("Added " + plant.name + ".");
    });
    group.appendChild(addButton);
  });
  plantCatalogElement.appendChild(group);
});


// Move between setup steps without clearing any choices.
function showSetupStep(step, setupConfirmed = false) {
  const steps = ["substrate", "plants", "decor", "equipment", "cycle", "care"];
  if (!steps.includes(step) || (step !== "substrate" && selectedSubstrate === null)) return;
  if (step === "cycle" && !cycleState.filled && !setupConfirmed) {
    openSetupReview();
    return;
  }
  steps.forEach((name) => {
    document.querySelector("#" + name + "-step").hidden = name !== step;
  });
  const waterButton = document.querySelector('#equipment-step [data-setup-step="cycle"], #equipment-step [data-setup-step="care"]');
  const inCare = typeof careState !== 'undefined' && careState.started;
  waterButton.dataset.setupStep = inCare ? 'care' : 'cycle';
  waterButton.textContent = inCare ? 'Return to Daily Care' : cycleState.filled ? 'Return to Water & Cycling' : 'Review Setup & Add Water';
  document.querySelector("#" + step + "-title").focus();
  renderCycle();
}
document.querySelectorAll("[data-setup-step]").forEach((button) => {
  button.addEventListener("click", () => showSetupStep(button.dataset.setupStep));
});

const aquariumDecorations = [];
const decorLayer = document.querySelector("#decor-layer");
const decorList = document.querySelector("#decor-list");
const decorStatus = document.querySelector("#decor-status");
document.querySelectorAll("[data-add-decor]").forEach((button) => {
  button.addEventListener("click", () => {
    if (selectedSubstrate === null) return;
    const kind = button.dataset.addDecor;
    const name = kind === "rock" ? "Rock" : "Driftwood";
    const decoration = { kind, x: choosePlantPosition([...aquariumPlants, ...aquariumDecorations]) };
    aquariumDecorations.push(decoration);
    const shape = document.createElement("div");
    shape.className = "tank-decor " + kind;
    const body = document.createElement("img");
    body.className = "scenery-sprite";
    body.src = "assets/scenery/" + kind + "-v1.png";
    body.alt = ""; body.draggable = false;
    body.setAttribute("aria-hidden", "true");
    shape.appendChild(body);
    decorLayer.appendChild(shape);
    enablePlantDragging(shape, decoration, name, decorLayer, "decor-drag-help");
    const row = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + name);
    remove.addEventListener("click", () => {
      aquariumDecorations.splice(aquariumDecorations.indexOf(decoration), 1);
      shape.remove();
      row.remove();
      decorStatus.textContent = "Removed " + name + ". Decorations in tank: " + aquariumDecorations.length + ".";
      button.focus();
    });
    row.append(label, remove);
    decorList.appendChild(row);
    decorStatus.textContent = "Added " + name + ". Decorations in tank: " + aquariumDecorations.length + ".";
  });
});

// Store equipment settings for this session; water simulation comes later.
const equipment = {
  filter: { installed: false, on: false, type: "sponge" },
  heater: { installed: false, on: false, targetF: 78 },
  light: { installed: false, on: false, color: "white", brightness: 75 }
};
const lightColors = {
  white: "#ffffff", warm: "#ffdc79", blue: "#548cff",
  pink: "#ff7ac8", purple: "#ae77ff"
};
function renderEquipment() {
  const descriptions = [];
  ["filter", "heater", "light"].forEach((kind) => {
    const item = equipment[kind];
    const power = document.querySelector("#" + kind + "-on");
    power.disabled = !item.installed;
    power.checked = item.on;
    const shape = document.querySelector("#" + kind + "-shape");
    shape.hidden = !item.installed;
    shape.dataset.on = String(item.on);
    const label = kind[0].toUpperCase() + kind.slice(1);
    descriptions.push(label + ": " + (!item.installed ? "not installed" : item.on ? "on" : "off"));
  });
  document.querySelector("#filter-type").disabled = !equipment.filter.installed;
  document.querySelector("#filter-shape").dataset.type = equipment.filter.type;
  document.querySelector("#heater-target").disabled = !equipment.heater.installed;
  document.querySelector("#heater-target-value").textContent = equipment.heater.targetF + "°F";
  const light = equipment.light;
  const strength = light.installed && light.on ? light.brightness / 100 : 0;
  const color = lightColors[light.color];
  document.querySelector("#light-color").disabled = !light.installed;
  document.querySelector("#light-brightness").disabled = !light.installed;
  document.querySelector("#light-brightness-value").textContent = light.brightness + "%";
  const tint = document.querySelector("#light-tint");
  tint.hidden = strength === 0;
  tint.style.backgroundColor = color;
  tint.style.opacity = String(strength * 0.38);
  const shade = document.querySelector("#light-shade");
  shade.hidden = !light.installed || strength === 1;
  shade.style.opacity = String(0.32 * (1 - strength));
  const lamp = document.querySelector("#light-shape");
  lamp.dataset.lit = String(strength > 0);
  lamp.style.setProperty("--light-color", color);
  lamp.style.setProperty("--glow-size", (strength * 28) + "px");
  document.querySelector("#equipment-status").textContent = descriptions.join(" · ");
}
["filter", "heater", "light"].forEach((kind) => {
  document.querySelector("#" + kind + "-installed").addEventListener("change", (event) => {
    equipment[kind].installed = event.target.checked;
    equipment[kind].on = event.target.checked;
    renderEquipment();
  });
  document.querySelector("#" + kind + "-on").addEventListener("change", (event) => {
    equipment[kind].on = equipment[kind].installed && event.target.checked;
    renderEquipment();
  });
});
document.querySelector("#filter-type").addEventListener("change", (event) => {
  equipment.filter.type = event.target.value;
  renderEquipment();
});
document.querySelector("#heater-target").addEventListener("input", (event) => {
  equipment.heater.targetF = Number(event.target.value);
  renderEquipment();
});
renderEquipment();


// Keep the chosen color and brightness when switching the lamp off and back on.
document.querySelector("#light-color").addEventListener("change", (event) => {
  equipment.light.color = event.target.value;
  renderEquipment();
});
document.querySelector("#light-brightness").addEventListener("input", (event) => {
  equipment.light.brightness = Number(event.target.value);
  renderEquipment();
});


// Rebuild the review every time so it always reflects the latest choices.
const setupConfirmation = document.querySelector("#setup-confirmation");
function openSetupReview() {
  const summary = document.querySelector("#setup-review");
  summary.replaceChildren();
  const plantCounts = plantCatalog.map((plant) => {
    const count = aquariumPlants.filter((item) => item.species === plant.id).length;
    return count ? count + " × " + plant.name : null;
  }).filter(Boolean);
  const decorationCounts = ["rock", "driftwood"].map((kind) => {
    const count = aquariumDecorations.filter((item) => item.kind === kind).length;
    return count ? count + " × " + (kind === "rock" ? "Rock" : "Driftwood") : null;
  }).filter(Boolean);
  const filter = equipment.filter;
  const heater = equipment.heater;
  const light = equipment.light;
  const power = (item) => item.on ? "on" : "off";
  const colorNames = { white: "White", warm: "Warm yellow", blue: "Blue", pink: "Pink", purple: "Purple" };
  const rows = [
    ["Tank", selectedTank.label],
    ["Substrate", { sand: "Sand", rocks: "Rocks", gravel: "Gravel" }[selectedSubstrate]],
    ["Plants", plantCounts.join(", ") || "None added"],
    ["Decorations", decorationCounts.join(", ") || "None added"],
    ["Filter", filter.installed ? (filter.type === "sponge" ? "Sponge" : "Hang-on-back") + " filter — " + power(filter) : "Not installed"],
    ["Heater", heater.installed ? "Target " + heater.targetF + "°F — " + power(heater) : "Not installed"],
    ["Light", light.installed ? colorNames[light.color] + ", " + light.brightness + "% brightness — " + power(light) : "Not installed"]
  ];
  rows.forEach(([name, value]) => {
    const label = document.createElement("dt");
    label.textContent = name;
    const detail = document.createElement("dd");
    detail.textContent = value;
    summary.append(label, detail);
  });
  setupConfirmation.showModal();
}
document.querySelector("#confirm-setup-water").addEventListener("click", () => {
  if (!selectedTank || selectedSubstrate === null || !setupConfirmation.open) return;
  setupConfirmation.close();
  showSetupStep("cycle", true);
  document.querySelector("#fill-tank").click();
});
document.querySelector("#keep-decorating").addEventListener("click", () => {
  setupConfirmation.close();
  showSetupStep("decor");
});
