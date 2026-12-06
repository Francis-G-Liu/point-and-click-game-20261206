// Game state: story flags for the three acts and the epilogue, the memory
// the night keeps of the player, the inventory, and the idle-hint clock.
// Everything the puzzle logic reads or writes lives here so chapters can
// snapshot and restore it cleanly.

export const MEMORY_KEYS = ['firstTouch', 'catFed', 'catPetted', 'readBoard', 'litBeforeAsked', 'bottleFound'];

export function createGameState() {
  return {
    act: 1,
    flags: {
      // Act One — the jetty
      firstTouch: null, hasFish: false, hasKindling: false, kindlingLaid: false,
      fireLit: false, bramAskedWarm: false, litBeforeAsked: false,
      handsWarm: false, knotTied: false, tolls: 0, ferryHere: false,
      catFed: false, catPetted: false, readBoard: false, bramMet: false,
      bottleFound: false,
      // Act Two — the ferry deck
      boarded: false, hasRag: false, ragOily: false,
      lampWiped: false, hasOil: false, selaGaveOil: false,
      lampOiled: false, lampLit: false, cleatLoose: false, departed: false,
      selaMet: false, gullMet: false,
      // Act Three — the far shore
      arrived: false, ragRinsed: false, lensClean: false,
      hasWick: false, wickFitted: false, beaconOiled: false,
      lanternLit: false, beaconLit: false,
      crateOpened: false, hasParcel: false, parcelReturned: false,
      selaShoreMet: false,
      // Epilogue — home water
      epilogue: false, heardSelaFarewell: false, heardBramFarewell: false,
      heardMisoFarewell: false, ferryFarewell: false, ferryGone: false,
      ended: false,
    },
    inventory: ['flint'],
    selectedItem: null,
    chaptersUnlocked: 1,
    hintsOn: true,
    soundOn: true,
    busy: false,
    focusIndex: -1,
    hint: { lastProgressAt: 0, lastProgressScore: 0, level: 0 },
    player: { x: 480, y: 452, tx: 480, ty: 452, walking: false, hurry: false, facing: 1, walkPhase: 0, pose: 'idle', poseT: 0 },
    fx: { tollWave: 0, tollWaveT: 0, flareT: 0, crossingT: 0, beamT: 0, ferryDrift: 0, ripples: [], sparks: [], bubble: null },
    time: 0,
  };
}

// A single number for "how far the story has moved": the idle-hint clock
// watches it, and any increase counts as progress that resets the timer.
export function progressScore(state) {
  const f = state.flags;
  let score = f.tolls * 2;
  const milestones = [
    'hasFish', 'hasKindling', 'kindlingLaid', 'fireLit', 'handsWarm', 'knotTied',
    'ferryHere', 'catFed', 'readBoard', 'boarded', 'hasRag', 'lampWiped',
    'hasOil', 'lampOiled', 'lampLit', 'cleatLoose', 'departed', 'arrived',
    'ragRinsed', 'lensClean', 'hasWick', 'wickFitted', 'beaconOiled',
    'lanternLit', 'beaconLit', 'crateOpened', 'parcelReturned', 'epilogue',
    'ferryFarewell', 'ferryGone',
  ];
  for (const key of milestones) if (f[key]) score += 1;
  return score + state.act * 10;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function noteFirstTouch(state, hotspotId) {
  if (state.flags.firstTouch === null && hotspotId !== 'reeds') state.flags.firstTouch = hotspotId;
}

// Chapter presets: progress flags for the act's opening, with the memory
// flags carried over from the current run so Bram and Sela still remember.
export function applyChapterPreset(state, chapter) {
  const memory = {};
  for (const key of MEMORY_KEYS) memory[key] = state.flags[key];
  const unlocked = state.chaptersUnlocked;
  const hintsOn = state.hintsOn;
  const soundOn = state.soundOn;
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.chaptersUnlocked = Math.max(unlocked, chapter);
  state.hintsOn = hintsOn;
  state.soundOn = soundOn;
  state.hint.lastProgressScore = progressScore(state);
  if (chapter === 1) return;
  for (const key of MEMORY_KEYS) state.flags[key] = memory[key];
  const f = state.flags;
  f.fireLit = true; f.handsWarm = true; f.knotTied = true;
  f.tolls = 3; f.ferryHere = true; f.bramAskedWarm = true;
  state.act = 2;
  state.player.x = 480; state.player.tx = 480;
  if (chapter === 2) return;
  f.boarded = true; f.hasRag = true; f.ragOily = true;
  f.lampWiped = true; f.hasOil = true; f.lampOiled = true; f.lampLit = true;
  f.cleatLoose = true; f.departed = true; f.arrived = true;
  state.inventory = ['flint', 'rag', 'oilcan'];
  state.act = 3;
  if (chapter === 3) return;
  // Epilogue preset: the beacon already burns, the ferry still at the jetty.
  f.ragRinsed = true; f.ragOily = false; f.lensClean = true;
  f.wickFitted = true; f.beaconOiled = true; f.lanternLit = true;
  f.beaconLit = true; f.crateOpened = true; f.epilogue = true;
  state.inventory = ['flint', 'rag', 'oilcan', 'lantern'];
  if (f.parcelReturned) state.inventory.push('token');
  state.act = 4;
  state.player.x = 470; state.player.tx = 470;
  state.hint.lastProgressScore = progressScore(state);
}
