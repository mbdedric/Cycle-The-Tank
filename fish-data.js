// Sourced care summaries; suggested setups are game guidance.
const fishProfiles = [
  {
    "name": "Fancy guppy",
    "role": "Colorful livebearer",
    "adultSize": "About 2 inches",
    "suggestedGallons": 20,
    "group": 3,
    "groupText": "Social; 3+ is our game starting suggestion",
    "temp": [
      68,
      82
    ],
    "gh": [
      8,
      18
    ],
    "food": "Small varied foods; avoid overfeeding.",
    "habitat": "Plant cover and gentle flow.",
    "note": "The 20-gallon setup and group of 3 are game suggestions, not universal care minimums. Mixed-sex groups breed; sex and reproduction are not simulated.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/guppy-care-guide",
      "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-guppies-and-mollies/"
    ]
  },
  {
    "name": "Platy",
    "role": "Colorful livebearer",
    "adultSize": "About 2–3 inches",
    "suggestedGallons": 20,
    "group": 3,
    "groupText": "Start with 3–6; not a tight schooling fish",
    "temp": [
      68,
      79
    ],
    "gh": [
      10,
      30
    ],
    "food": "Varied small foods, including plant matter.",
    "habitat": "Planted cover with open swimming space.",
    "note": "Our 20-gallon starting setup is conservative. Mixed-sex groups need more females and can breed; sex and reproduction are not simulated.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/platy-care-guide",
      "https://www.seriouslyfish.com/species/xiphophorus-maculatus"
    ]
  },
  {
    "name": "Short-finned molly",
    "role": "Larger livebearer",
    "adultSize": "About 3–5 inches; trade forms vary",
    "suggestedGallons": 30,
    "group": null,
    "groupText": "Social; plan companions and sex ratios",
    "temp": [
      70,
      82
    ],
    "gh": [
      15,
      30
    ],
    "food": "Varied foods with plenty of plant material.",
    "habitat": "Open swimming space and plant cover.",
    "note": "This is a short-finned domestic molly profile, not a sailfin or balloon molly. Our 30+ gallon recommendation means choosing 55 from this game’s tank menu. Sources differ on hardness; this profile uses the harder-water species guidance.",
    "sources": [
      "https://www.seriouslyfish.com/species/poecilia-sphenops",
      "https://www.aquariumcoop.com/blogs/aquarium/molly-fish-care"
    ]
  },
  {
    "name": "Neon tetra",
    "role": "Schooling fish",
    "adultSize": "About 1.2 inches body length",
    "suggestedGallons": 20,
    "group": 8,
    "groupText": "8+ neon tetras together",
    "temp": [
      70,
      77
    ],
    "gh": [
      1,
      12
    ],
    "food": "Tiny prepared foods and small frozen/live foods.",
    "habitat": "Shaded planted areas and open swimming room.",
    "note": "The 20-long setup and eight-fish school are conservative game recommendations. Other tetra species do not count toward this school.",
    "sources": [
      "https://www.seriouslyfish.com/species/paracheirodon-innesi"
    ]
  },
  {
    "name": "Zebra danio",
    "role": "Active schooling fish",
    "adultSize": "About 2–2.5 inches",
    "suggestedGallons": 20,
    "group": 6,
    "groupText": "6+ zebra danios together",
    "temp": [
      65,
      75
    ],
    "gh": null,
    "food": "Small varied foods; make sure quieter fish eat too.",
    "habitat": "Long open swimming lanes.",
    "note": "Use a 20-long or larger setup. These active fish can bother slow, long-finned companions. Hardness is described broadly in the source, so no numeric hardness rule is used.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio"
    ]
  },
  {
    "name": "Harlequin rasbora",
    "role": "Schooling fish",
    "adultSize": "About 2 inches",
    "suggestedGallons": 20,
    "group": 8,
    "groupText": "8+ harlequins in our starting school",
    "temp": [
      70,
      82
    ],
    "gh": [
      1,
      12
    ],
    "food": "Small prepared foods and varied tiny foods.",
    "habitat": "Planted shade with open mid-water space.",
    "note": "Sources recommend groups of six or eight to ten; the game suggests eight. This is a harlequin, not a lambchop rasbora.",
    "sources": [
      "https://www.seriouslyfish.com/species/trigonostigma-heteromorpha",
      "https://www.aquariumcoop.com/blogs/aquarium/rasbora-hets-and-espei-rasboras-great-for-planted-aquariums"
    ]
  },
  {
    "name": "Panda cory",
    "role": "Social bottom dweller",
    "adultSize": "About 2 inches body length",
    "suggestedGallons": 20,
    "group": 6,
    "groupText": "6+ panda corys together",
    "temp": [
      72,
      77
    ],
    "gh": [
      1,
      12
    ],
    "food": "Dedicated sinking food; leftovers are not enough.",
    "habitat": "Clean sand or smooth fine gravel, plus cover.",
    "note": "Our 20-long preset gives more floor space than the cited minimum. Only panda corys count toward this group. Occasional trips to the surface for air are normal.",
    "sources": [
      "https://www.seriouslyfish.com/species/hoplisoma-panda/"
    ]
  },
  {
    "name": "Kuhli loach",
    "role": "Shelter-seeking bottom dweller",
    "adultSize": "About 4 inches body length",
    "suggestedGallons": 20,
    "group": 6,
    "groupText": "6+ kuhlis in our starting group",
    "temp": [
      70,
      79
    ],
    "gh": [
      0,
      8
    ],
    "food": "Small sinking foods that reach their hiding places.",
    "habitat": "Sand, dark shelters, gentle flow, and a secure lid.",
    "note": "This uses the striped Pangio semicincta trade profile. Similar species are sold as kuhlis; published care ranges vary. Hiding during the day can be normal.",
    "sources": [
      "https://www.seriouslyfish.com/species/pangio-semicincta",
      "https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-kuhli-loaches"
    ]
  },
  {
    "name": "Betta",
    "role": "Solitary centerpiece",
    "adultSize": "About 2.8 inches; fins vary",
    "suggestedGallons": 10,
    "group": 1,
    "groupText": "One adult male; never mix two males",
    "temp": [
      75,
      79
    ],
    "gh": [
      4,
      12
    ],
    "food": "Betta pellets and suitable small animal foods.",
    "habitat": "Gentle flow, smooth cover, and resting places near the surface.",
    "note": "This profile assumes an adult male. The 10-gallon setup is our roomier game recommendation, not a universal minimum. Community housing depends on the individual; a solo setup is the simpler option.",
    "sources": [
      "https://kb.rspca.org.au/categories/companion-animals/fish/how-should-i-care-for-my-siamese-fighting-fish",
      "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-siamese-fighting-fish-bettas/"
    ]
  },
  {
    "name": "Dwarf gourami",
    "role": "Territorial centerpiece",
    "adultSize": "About 3 inches",
    "suggestedGallons": 20,
    "group": 1,
    "groupText": "One as the starting centerpiece",
    "temp": [
      72,
      82
    ],
    "gh": null,
    "food": "Varied small foods; watch feeding competition.",
    "habitat": "Plenty of vegetation and sheltered space.",
    "note": "This is Trichogaster lalius, not a honey gourami. Our 20-gallon preset is conservative. More than one can create territorial problems, especially males.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/dwarf-gourami"
    ]
  },
  {
    "name": "Freshwater angelfish",
    "role": "Large centerpiece",
    "adultSize": "About 6 inches long and 8 inches tall",
    "suggestedGallons": 55,
    "group": 1,
    "groupText": "One adult as the starting centerpiece",
    "temp": [
      78,
      84
    ],
    "gh": null,
    "food": "Varied appropriately sized foods.",
    "habitat": "A tall tank, broad plants, and gentle flow.",
    "note": "Housing guidance differs; the game uses Aqueon’s conservative 55+ gallon adult recommendation. Small tankmates may be eaten. KH in the source is not GH, so no numeric GH rule is inferred.",
    "sources": [
      "https://www.aqueon.com/resources/care-guides/angelfish",
      "https://www.aquariumcoop.com/blogs/aquarium/angelfish-care-guide"
    ]
  },
  {
    "name": "Bristlenose pleco",
    "role": "Bottom-dwelling grazer",
    "adultSize": "About 4–6 inches",
    "suggestedGallons": 30,
    "group": 1,
    "groupText": "One; additional fish need separate territories",
    "temp": [
      74,
      80
    ],
    "gh": null,
    "food": "Dedicated sinking and grazing foods—not fish waste.",
    "habitat": "Shelter, caves, and grazing surfaces.",
    "note": "This is a domestic bristlenose, not a common pleco. The game’s 30+ gallon starting guide means choosing 55 here. Water guidance is provisional because the source covers several small plecos.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/pleco-care-guide"
    ]
  },
  {
    "name": "Otocinclus",
    "role": "Small social grazer",
    "adultSize": "About 1.5–2 inches",
    "suggestedGallons": null,
    "group": null,
    "groupText": "Social; group size depends on available food",
    "temp": [
      70,
      79
    ],
    "gh": null,
    "food": "Established algae/biofilm plus foods they actually accept.",
    "habitat": "A mature planted tank with grazing surfaces and shelter.",
    "note": "Cycling alone does not establish grazing food. Exact group size and tank-volume guidance remain under review; this game does not yet measure food supply or tank maturity.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/otocinclus-catfish"
    ]
  },
  {
    "name": "Neocaridina shrimp",
    "kind": "shrimp",
    "role": "Small freshwater grazer",
    "adultSize": "About 1–1.5 inches",
    "suggestedGallons": 5,
    "group": null,
    "groupText": "A colony is optional; 10+ is a breeding starting suggestion",
    "temp": [
      60,
      82
    ],
    "gh": null,
    "food": "Biofilm plus shrimp food; do not rely on tank leftovers.",
    "habitat": "Established planted tank, shelter, and a protected filter intake.",
    "note": "Neocaridina davidi (cherry shrimp). Five gallons is our game starting setup; 10+ gives more room for a breeding colony. They need minerals for molting (GH at least 6° and KH at least 2° in the source). Cycling alone does not establish grazing food. Maturity, minerals, and breeding are not simulated.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/cherry-shrimp-care"
    ]
  },
  {
    "name": "Chili rasbora",
    "role": "Tiny schooling fish",
    "adultSize": "About ¾ inch",
    "suggestedGallons": 10,
    "group": 8,
    "groupText": "8+ chili rasboras together",
    "temp": [
      72,
      82
    ],
    "gh": null,
    "food": "Tiny foods sized for tiny mouths; check that everyone eats.",
    "habitat": "Dense plants, shaded cover, and gentle flow with a protected intake.",
    "note": "Boraras brigittae. Ten gallons is our conservative game starting setup; the source describes smaller planted tanks and schools of 8–12. Adults are usually compatible with adult cherry shrimp, but may eat baby shrimp. Hardness guidance is broad, so no numeric GH range is inferred.",
    "sources": [
      "https://www.aquariumcoop.com/blogs/aquarium/chili-rasbora"
    ]
  }
];
