// Tuning, layout and words for The Last Light: one storm night in a lighthouse
// keeper's cottage. Edda must light the brass lamp and carry its light up the
// tower before the ship Meridian reaches the rocks. All coordinates are in the
// game's own 1280 x 720 scene space; the renderer scales it to the window.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const WALK_SPEED = 170;
export const FLOOR_Y = 596;
export const DIALOGUE_Y = 566;
export const INVENTORY_Y = 648;

// Where Edda stands to work each hotspot, and the rectangle the mouse can hit.
export const HOTSPOTS = {
  window: { id: 'window', label: 'Storm window', x: 52, y: 78, w: 252, h: 268, standX: 178, verb: 'look' },
  lamp: { id: 'lamp', label: 'Brass lamp', x: 528, y: 330, w: 150, h: 118, standX: 668, verb: 'use' },
  cupboard: { id: 'cupboard', label: 'Locked cupboard', x: 884, y: 128, w: 196, h: 372, standX: 982, verb: 'open' },
  door: { id: 'door', label: 'Tower stair door', x: 1128, y: 168, w: 132, h: 392, standX: 1160, verb: 'open' },
  cat: { id: 'cat', label: 'Salt the cat', x: 318, y: 492, w: 132, h: 74, standX: 384, verb: 'talk' },
  stove: { id: 'stove', label: 'Iron stove', x: 300, y: 372, w: 168, h: 196, standX: 384, verb: 'look' },
};

// Items the keeper carries. The first two are in her pockets when the game opens,
// so the inventory strip is never empty: oil for the lamp, and the brass key.
export const ITEMS = {
  oilcan: { id: 'oilcan', name: 'Oil can', blurb: 'Lamp oil, half full.' },
  key: { id: 'key', name: 'Brass key', blurb: 'Fits the cupboard, or so Edda hopes.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Dry, thank the saints.' },
};

// Every line the game can say, keyed by the moment that says it. The cat is the
// one who remembers: what she says depends on how far the night has come.
export const LINES = {
  intro: 'The storm is getting worse. The Meridian is out there — and my lamp is dry.',
  lampDry: 'The lamp is dry as bone. No flame will take without oil.',
  lampOiled: 'Oil glugs into the brass lamp. Now it needs a flame.',
  lampLit: 'The wick catches. Warm light spills across the room — and up the stairs.',
  lampLitAgain: 'The lamp burns steady. Time to carry it up.',
  cupboardLocked: 'Locked tight. The brass key should fit — if I use it on the lock.',
  cupboardUnlocked: 'The key turns with a rusty groan. Inside: matches, dry as prayer.',
  cupboardOpen: 'Only the matches were worth taking. The rest is old rope and dust.',
  cupboardKeyFirst: 'The cupboard is locked. I need the key for this.',
  needOilFirst: 'The lamp is dry. Oil first, then a flame.',
  needMatchesFirst: 'Oil is in, but I have nothing to light it with. The cupboard?',
  doorDark: 'Too dark to climb the tower stairs. Light the lamp first.',
  doorOpen: 'Lamp in hand, I climb. The beam must turn tonight.',
  windowStorm: 'Rain hammers the glass. Somewhere out there, the Meridian fights the rocks.',
  windowSaved: 'The sea is still angry — but the ship is turning away.',
  stoveCold: 'The stove ticks as it cools. No time to tend it tonight.',
  stoveLit: 'The stove sighs. Even the iron seems glad of the light.',
  catEarly: 'Salt flicks an ear. She has seen a hundred storms, and judges this one.',
  catOiled: 'Salt watches the oil can. She approves of preparations.',
  catLit: 'Salt purrs, low as the sea. Even she knows what the light means.',
  catDone: 'Salt curls up by the stove. Her watch is over.',
  wrongItem: 'That will not help here.',
  ending: 'The beam sweeps the black water — and the Meridian turns for home.',
  endingSub: 'Edda keeps the light. The storm keeps the night. The ship keeps its crew.',
  titleHint: 'Click anywhere to begin the night.',
};

// Warm cottage palette against a cold storm: the contrast is the whole look.
export const PALETTE = {
  wallTop: '#4a3220',
  wallBottom: '#2c1e12',
  floorTop: '#5d4126',
  floorBottom: '#3a2812',
  woodDark: '#241608',
  brass: '#d9a441',
  brassDark: '#8a6420',
  flame: '#ffb347',
  flameCore: '#fff3c4',
  nightSky: '#0b1526',
  seaDark: '#0a1c2e',
  seaLight: '#274b63',
  rain: '#9db8cc',
  text: '#f3e6c8',
  textDim: '#c9b48a',
  panel: '#1d130a',
  panelEdge: '#6b4e26',
};
