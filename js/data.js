// ═══════════════════════════════════════════════════════════
//  HÆMA — anatomical data
//  A stylised, education-grade map of the circulatory system.
//  Coordinate space: Y up, body centred near origin, ~16 units tall.
//  Not surgically exact — built to read clearly in 3D.
// ═══════════════════════════════════════════════════════════

// ---- camera framings for the view buttons ----
export const VIEWS = {
  full:    { pos: [0, 1.0, 17], target: [0, 0.4, 0] },
  heart:   { pos: [1.6, 3.0, 6.2], target: [-0.3, 2.8, 0] },
  lungs:   { pos: [0, 3.4, 8.5], target: [0, 3.2, 0] },
  head:    { pos: [0, 7.0, 6.0], target: [0, 6.6, 0] },
  abdomen: { pos: [1.2, 0.2, 7.5], target: [0, 0.2, 0] },
  legs:    { pos: [0, -4.6, 9.5], target: [0, -4.6, 0] },
};

// ---- clickable organs / structures ----
// pos = world position of hotspot, r = pick radius
export const ORGANS = [
  {
    id: "heart", pos: [-0.3, 2.8, 0.3], r: 1.4, color: 0xff3347,
    title: "The Heart", latin: "Cor", kicker: "central pump",
    stats: [
      ["~72", "beats / min"], ["100 000", "beats / day"],
      ["5 L", "pumped / min"], ["4", "chambers"],
    ],
    body: [
      "A fist-sized muscle that never rests. The heart drives two circuits at once: the <strong>right side</strong> sends spent, deoxygenated blood to the lungs, while the <strong>left side</strong> pushes freshly oxygenated blood to the entire body.",
      "Its four chambers — two atria on top, two ventricles below — fire in a precise sequence. Valves snap shut between beats, and that closure is the <strong>\"lub-dub\"</strong> you hear through a stethoscope.",
      { fact: "Over an average lifetime the heart beats roughly 2.5 billion times and moves enough blood to fill more than 60 Olympic swimming pools." },
    ],
  },
  {
    id: "lungR", label: "Right Lung", view: "lungs",
    pos: [1.55, 2.9, 0], r: 1.3, color: 0x3d7bff,
    title: "Right Lung", latin: "Pulmo dexter", kicker: "gas exchange · 3 lobes",
    stats: [
      ["3", "lobes"], ["~55 %", "of total volume"],
      ["~480M", "alveoli (both)"], ["70 m²", "surface (both)"],
    ],
    body: [
      "Blood arrives here dark and oxygen-poor. Inside hundreds of millions of tiny air sacs — the <strong>alveoli</strong> — it dumps carbon dioxide and grabs fresh oxygen, turning from deep blue-red to bright scarlet.",
      "The right lung is the larger of the two, divided into <strong>three lobes</strong> (upper, middle, lower). It carries slightly more of the breathing load because the heart leans into the left side of the chest.",
      { fact: "Unfolded flat, the gas-exchange surface of both lungs would cover roughly half a tennis court." },
    ],
  },
  {
    id: "lungL", label: "Left Lung", view: "lungs",
    pos: [-1.55, 2.9, 0], r: 1.2, color: 0x3d7bff,
    title: "Left Lung", latin: "Pulmo sinister", kicker: "gas exchange · 2 lobes",
    stats: [
      ["2", "lobes"], ["~45 %", "of total volume"],
      ["1", "cardiac notch"], ["12–18", "breaths / min"],
    ],
    body: [
      "The left lung is a little smaller and has only <strong>two lobes</strong>. A scooped-out hollow on its inner edge — the <strong>cardiac notch</strong> — makes room for the heart, which sits just beside it.",
      "Both lungs run the <strong>pulmonary circuit</strong>: the one place where arteries carry deoxygenated blood and veins carry oxygenated blood — the reverse of everywhere else in the body.",
      { fact: "Air rushes through the windpipe at up to ~160 km/h during a hard cough to clear the airways." },
    ],
  },
  {
    id: "brain", pos: [0, 6.7, 0.2], r: 1.2, color: 0xff6b7d,
    title: "Cerebral Circulation", latin: "Circulus arteriosus", kicker: "the greedy organ",
    stats: [
      ["20 %", "of O₂ used"], ["15 %", "of blood flow"],
      ["750 ml", "per minute"], ["2 %", "of body mass"],
    ],
    body: [
      "The brain is a fuel hog. Though it weighs almost nothing, it demands about a fifth of all the oxygen your body consumes — and it has almost no reserves.",
      "Four arteries climb the neck and join in a safety ring at the base of the brain, the <strong>Circle of Willis</strong>, so that if one route is blocked, blood can still arrive by another.",
      { fact: "Stop blood flow to the brain and you lose consciousness in about 10 seconds. Permanent damage begins within minutes." },
    ],
  },
  {
    id: "kidney", pos: [-1.1, -0.6, -0.2], r: 1.0, color: 0xc46a3a,
    title: "The Kidneys", latin: "Renes", kicker: "the filters",
    stats: [
      ["180 L", "filtered / day"], ["1.2 L", "blood / min"],
      ["~1M", "nephrons each"], ["99 %", "water reclaimed"],
    ],
    body: [
      "Your kidneys filter your <strong>entire blood volume around 40 times a day</strong>, pulling out waste, balancing salts, and managing water — then quietly returning almost all of it.",
      "They also help control blood pressure and signal the bone marrow to make more red blood cells when oxygen runs low.",
      { fact: "The kidneys receive about 20% of the heart's output despite together weighing only ~300 grams." },
    ],
  },
  {
    id: "liver", pos: [0.9, 0.4, 0.2], r: 1.1, color: 0x8a4a3a,
    title: "The Liver", latin: "Hepar", kicker: "the chemical plant",
    stats: [
      ["1.5 L", "blood held"], ["13 %", "of blood volume"],
      ["500+", "functions"], ["~1.5 kg", "mass"],
    ],
    body: [
      "The liver gets a special blood supply: nutrient-rich blood from the gut flows through the <strong>portal vein</strong> straight into the liver before rejoining the main circulation, so it can process everything you absorb.",
      "It detoxifies, stores energy, builds proteins that clot your blood, and acts as a reservoir that can release blood during heavy demand.",
      { fact: "The liver is the only human internal organ that can fully regenerate — as little as 25% can regrow to full size." },
    ],
  },
  {
    id: "aorta", pos: [0.1, 1.6, 0.5], r: 0.7, color: 0xff3347,
    title: "The Aorta", latin: "Aorta", kicker: "the great artery",
    stats: [
      ["~2.5 cm", "diameter"], ["~40 cm", "length"],
      ["1.6 km/h", "peak flow"], ["#1", "largest artery"],
    ],
    body: [
      "Every heartbeat blasts blood into the aorta, the body's main highway. It arches over the heart and runs down through the chest and abdomen, branching off to feed every region.",
      "Its wall is thick and <strong>elastic</strong>: it stretches with each surge of pressure and recoils between beats, smoothing the pulse into steady downstream flow.",
      { fact: "Blood leaves the heart fast enough to squirt several metres into the air if the aorta were cut — which is why it is so well protected." },
    ],
  },
];

// ════════ VESSEL PATHS ════════
// Each path is an array of [x,y,z] control points fed to a Catmull-Rom curve.
// type: 'art' (oxygenated, red) or 'ven' (deoxygenated, blue).
// closed loops + paired arteries/veins read as a continuous circuit.

export const VESSELS = [
  // ---- AORTA + arterial trunk (heart → down the body) ----
  { id: "aorta", type: "art", w: 0.13, pts: [
    [-0.3, 2.4, 0.4], [0.2, 3.2, 0.3], [0.5, 3.0, 0.1],
    [0.4, 2.2, 0.2], [0.2, 1.0, 0.3], [0.1, -0.4, 0.3],
    [0.0, -1.8, 0.3], [0.0, -2.8, 0.2],
  ]},
  // carotid (up the neck to the brain) — arterial
  { id: "carotidR", type: "art", w: 0.06, pts: [
    [0.4, 3.1, 0.2], [0.7, 4.0, 0.2], [0.6, 5.0, 0.2], [0.4, 6.0, 0.2], [0.2, 6.6, 0.15],
  ]},
  { id: "carotidL", type: "art", w: 0.06, pts: [
    [0.3, 3.1, 0.1], [0.0, 4.0, 0.2], [-0.2, 5.0, 0.2], [-0.2, 6.0, 0.2], [-0.1, 6.6, 0.15],
  ]},
  // subclavian → arm (right) arterial
  { id: "armR_a", type: "art", w: 0.055, pts: [
    [0.5, 3.0, 0.1], [1.6, 3.0, 0.1], [2.6, 2.7, 0.0], [3.0, 1.4, 0.0], [3.2, 0.0, 0.0], [3.3, -1.2, 0.0],
  ]},
  // subclavian → arm (left) arterial
  { id: "armL_a", type: "art", w: 0.055, pts: [
    [0.0, 3.0, 0.1], [-1.6, 3.0, 0.1], [-2.6, 2.7, 0.0], [-3.0, 1.4, 0.0], [-3.2, 0.0, 0.0], [-3.3, -1.2, 0.0],
  ]},
  // iliac → leg (right) arterial
  { id: "legR_a", type: "art", w: 0.07, pts: [
    [0.0, -2.9, 0.2], [0.7, -3.4, 0.1], [0.9, -4.6, 0.0], [1.0, -6.2, 0.0], [0.9, -7.6, 0.0], [0.8, -8.6, 0.0],
  ]},
  // iliac → leg (left) arterial
  { id: "legL_a", type: "art", w: 0.07, pts: [
    [0.0, -2.9, 0.2], [-0.7, -3.4, 0.1], [-0.9, -4.6, 0.0], [-1.0, -6.2, 0.0], [-0.9, -7.6, 0.0], [-0.8, -8.6, 0.0],
  ]},
  // renal branch to kidneys arterial
  { id: "renal_a", type: "art", w: 0.045, pts: [
    [0.1, -0.4, 0.3], [-0.6, -0.5, 0.0], [-1.1, -0.6, -0.2],
  ]},

  // ---- VENA CAVA + venous return (body → heart) ----
  { id: "venaCava", type: "ven", w: 0.14, pts: [
    [-0.2, -2.8, -0.2], [-0.3, -1.8, -0.2], [-0.4, -0.4, -0.2],
    [-0.4, 1.0, -0.2], [-0.5, 2.0, -0.1], [-0.6, 2.6, 0.1],
  ]},
  // jugular (brain → down neck) venous
  { id: "jugularR", type: "ven", w: 0.055, pts: [
    [0.3, 6.5, -0.1], [0.5, 6.0, -0.2], [0.5, 5.0, -0.2], [0.3, 4.0, -0.2], [0.0, 3.0, -0.1],
  ]},
  { id: "jugularL", type: "ven", w: 0.055, pts: [
    [-0.3, 6.5, -0.1], [-0.4, 6.0, -0.2], [-0.4, 5.0, -0.2], [-0.4, 4.0, -0.2], [-0.5, 3.0, -0.1],
  ]},
  // arm veins (return) — slightly offset from arteries
  { id: "armR_v", type: "ven", w: 0.05, pts: [
    [3.3, -1.2, -0.1], [3.2, 0.0, -0.1], [3.0, 1.4, -0.1], [2.5, 2.6, -0.1], [1.5, 2.9, -0.1], [0.0, 2.9, -0.1],
  ]},
  { id: "armL_v", type: "ven", w: 0.05, pts: [
    [-3.3, -1.2, -0.1], [-3.2, 0.0, -0.1], [-3.0, 1.4, -0.1], [-2.5, 2.6, -0.1], [-1.5, 2.9, -0.1], [-0.4, 2.9, -0.1],
  ]},
  // leg veins (return)
  { id: "legR_v", type: "ven", w: 0.065, pts: [
    [0.7, -8.6, -0.1], [0.8, -7.6, -0.1], [0.9, -6.2, -0.1], [0.8, -4.6, -0.1], [0.5, -3.4, -0.1], [-0.2, -2.9, -0.1],
  ]},
  { id: "legL_v", type: "ven", w: 0.065, pts: [
    [-0.7, -8.6, -0.1], [-0.8, -7.6, -0.1], [-0.9, -6.2, -0.1], [-0.8, -4.6, -0.1], [-0.5, -3.4, -0.1], [-0.2, -2.9, -0.1],
  ]},
  // renal vein
  { id: "renal_v", type: "ven", w: 0.045, pts: [
    [-1.1, -0.6, -0.3], [-0.6, -0.6, -0.3], [-0.3, -0.6, -0.2],
  ]},

  // ---- PULMONARY circuit (heart ↔ lungs) ----
  // pulmonary artery: heart → LEFT lung, carries DEOXYGENATED (blue)
  { id: "pulmArtL", type: "ven", w: 0.07, pts: [
    [-0.3, 3.2, 0.2], [-0.7, 3.2, 0.1], [-1.1, 3.1, 0.0], [-1.5, 3.0, 0.0],
  ]},
  // pulmonary artery: heart → RIGHT lung, carries DEOXYGENATED (blue)
  { id: "pulmArtR", type: "ven", w: 0.07, pts: [
    [-0.1, 3.2, 0.2], [0.5, 3.2, 0.1], [1.0, 3.1, 0.0], [1.5, 3.0, 0.0],
  ]},
  // pulmonary vein: LEFT lung → heart, carries OXYGENATED (red)
  { id: "pulmVeinL", type: "art", w: 0.07, pts: [
    [-1.5, 2.6, -0.1], [-1.0, 2.7, -0.1], [-0.6, 2.7, 0.0], [-0.35, 2.7, 0.2],
  ]},
  // pulmonary vein: RIGHT lung → heart, carries OXYGENATED (red)
  { id: "pulmVeinR", type: "art", w: 0.07, pts: [
    [1.5, 2.6, -0.1], [1.0, 2.7, -0.1], [0.4, 2.7, 0.0], [-0.1, 2.7, 0.2],
  ]},
];

// alveolar capillary haze inside each lung lobe.
// Right lung (x>0): 3 lobes · Left lung (x<0): 2 lobes (cardiac notch gap on inner-lower edge).
export const LUNG_LOBES = [
  // right lung — upper / middle / lower
  { c: [1.55, 3.5, 0], rx: 0.85, ry: 0.72, rz: 0.72 },
  { c: [1.62, 2.75, 0], rx: 0.80, ry: 0.55, rz: 0.66 },
  { c: [1.52, 2.0, 0], rx: 0.76, ry: 0.62, rz: 0.60 },
  // left lung — upper / lower (pulled outward low to clear the heart)
  { c: [-1.55, 3.45, 0], rx: 0.80, ry: 0.78, rz: 0.68 },
  { c: [-1.68, 2.45, 0], rx: 0.70, ry: 0.80, rz: 0.60 },
];
