// Representative adult display sizes, not growth or stocking calculations.
// Species sources: fish-data.js. Tank nominal front dimensions:
// https://www.petco.com/pet-education/fish/habitat-guides/aquarium-sizes-weights-and-dimensions
// Neon/panda source body lengths exclude tail; rendered totals allow modest tail length.
const tankFrontDimensions = {
  '5': {length:16, height:10}, '10': {length:20, height:12},
  '15': {length:24, height:12}, '20-long': {length:30, height:12},
  '55': {length:48, height:21}
};
const animalArtwork = {
  "Fancy guppy": {
    "src": "assets/fish/fancy-guppy-v1.png",
    "lengthIn": 2,
    "bounds": [
      1774,
      887,
      61,
      27,
      1624,
      849
    ],
    "heightIn": 1.046,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Platy": {
    "src": "assets/fish/platy-v1.png",
    "lengthIn": 2.5,
    "bounds": [
      1536,
      1024,
      82,
      87,
      1311,
      842
    ],
    "heightIn": 1.606,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Short-finned molly": {
    "src": "assets/fish/molly-v1.png",
    "lengthIn": 4,
    "bounds": [
      1774,
      887,
      51,
      104,
      1655,
      692
    ],
    "heightIn": 1.673,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Neon tetra": {
    "src": "assets/fish/neon-tetra-v1.png",
    "lengthIn": 1.5,
    "bounds": [
      2172,
      724,
      15,
      15,
      2128,
      696
    ],
    "heightIn": 0.491,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Zebra danio": {
    "src": "assets/fish/zebra-danio-v1.png",
    "lengthIn": 2,
    "bounds": [
      2172,
      724,
      108,
      103,
      1886,
      522
    ],
    "heightIn": 0.554,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Harlequin rasbora": {
    "src": "assets/fish/harlequin-rasbora-v1.png",
    "lengthIn": 2,
    "bounds": [
      1774,
      887,
      125,
      14,
      1484,
      865
    ],
    "heightIn": 1.166,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Panda cory": {
    "src": "assets/fish/panda-cory-v1.png",
    "lengthIn": 2.25,
    "bounds": [
      1774,
      887,
      89,
      52,
      1504,
      791
    ],
    "heightIn": 1.183,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Kuhli loach": {
    "src": "assets/fish/kuhli-loach-v1.png",
    "lengthIn": 4,
    "bounds": [
      2172,
      724,
      29,
      266,
      2118,
      198
    ],
    "heightIn": 0.374,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Betta": {
    "src": "assets/fish/betta-v1.png",
    "lengthIn": 2.8,
    "bounds": [
      1774,
      887,
      116,
      4,
      1542,
      876
    ],
    "heightIn": 1.591,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Dwarf gourami": {
    "src": "assets/fish/dwarf-gourami-v1.png",
    "lengthIn": 3,
    "bounds": [
      1536,
      1024,
      69,
      85,
      1396,
      886
    ],
    "heightIn": 1.904,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Freshwater angelfish": {
    "src": "assets/fish/angelfish-v1.png",
    "lengthIn": 6,
    "bounds": [
      1448,
      1086,
      362,
      8,
      703,
      1069
    ],
    "heightIn": 8,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Bristlenose pleco": {
    "src": "assets/fish/bristlenose-pleco-v1.png",
    "lengthIn": 5,
    "bounds": [
      2172,
      724,
      75,
      21,
      1979,
      694
    ],
    "heightIn": 1.753,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Otocinclus": {
    "src": "assets/fish/otocinclus-v1.png",
    "lengthIn": 1.75,
    "bounds": [
      2172,
      724,
      59,
      15,
      1980,
      685
    ],
    "heightIn": 0.605,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  },
  "Neocaridina shrimp": {
    "src": "assets/fish/neocaridina-shrimp-v1.png",
    "lengthIn": 1.5822784810126582,
    "bounds": [
      1774,
      887,
      73,
      124,
      1657,
      645
    ],
    "heightIn": 0.616,
    "sizeNote": "Approximate 1.25-inch body; antennae extend beyond this length."
  },
  "Chili rasbora": {
    "src": "assets/fish/chili-rasbora-v1.png",
    "lengthIn": 0.75,
    "bounds": [
      2172,
      724,
      105,
      106,
      1867,
      519
    ],
    "heightIn": 0.208,
    "sizeNote": "Approximate adult nose-to-tail display length; individuals and fin varieties vary."
  }
};
function applyTankDimensions() {
  const size = tankFrontDimensions[selectedTank?.id];
  if (!size) return;
  document.querySelector('.aquarium').style.setProperty('--tank-ratio', size.length / size.height);
  aquariumFish.forEach(fish => applyAnimalSize(fish.element, fish.species));
}
function applyAnimalSize(element, species) {
  const art = animalArtwork[species];
  const tank = tankFrontDimensions[selectedTank?.id];
  if (!art || !tank) return;
  element.style.width = (art.lengthIn / tank.length * 100) + '%';
  element.style.setProperty('--animal-ratio', art.lengthIn / art.heightIn);
}
function attachAnimalArtwork(body, element, species) {
  const art = animalArtwork[species];
  if (!art) return;
  element.classList.add('animal-art');
  applyAnimalSize(element, species);
  const image = document.createElement('img');
  image.src = art.src; image.alt = ''; image.draggable = false;
  // Remove transparent canvas padding in the layout without changing source pixels.
  const [w,h,x,y,bw,bh] = art.bounds;
  image.style.width = (w/bw*100)+'%'; image.style.height = (h/bh*100)+'%';
  image.style.left = (-x/bw*100)+'%'; image.style.top = (-y/bh*100)+'%';
  body.append(image);
  element.title = species + ' — ' + art.sizeNote;
}
