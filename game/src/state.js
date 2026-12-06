// Game state: story flags for the three acts, the memory the night keeps
// of the player, and the inventory. Everything the puzzle logic reads or
// writes lives here so chapters can snapshot and restore it cleanly.

export const MEMORY_KEYS = ['firstTouch', 'catFed', 'catPetted', 'readBoard', 'litBeforeAsked'];

export function createGameState() {
  return {
    act: 1,
    flags: {
      // Act One — the jetty
      firstTouch: null, hasFish: false, hasKindling: false, kindlingLaid: false,
      fireLit: false, bramAskedWarm: false, litBeforeAsked: false,
      handsWarm: false, knotTied: false, tolls: 0, ferryHere: false,
      catFed: false, catPetted: false, readBoard: false,
      // Act Two — the ferry deck
      boarded: false, hasRag: false, ragOily: false,
      lampWiped: false, hasOil: false, selaGaveOil: false,
      lampOiled: false, lampLit: false, cleatLoose: false, departed: false,
      // Act Three — the far shore
      arrived: false, ragRinsed: false, lensClean: false,
      hasWick: false, wickFitted: false, beaconOiled: false,
      lanternLit: false, beaconLit: false,
      crateOpened: false, hasParcel: false, parcelReturned: false,
      ended: false,
    },
    inventory: ['flint'],
    selectedItem: null,
    chaptersUnlocked: 1,
    hintsOn: true,
    soundOn: true,
    busy: false,
    player: { x: 480, y: 452, tx: 480, ty: 452, walking: false, hurry: false, facing: 1, walkPhase: 0, pose: 'idle', poseT: 0 },
    fx: { tollWave: 0, tollWaveT: 0, flareT: 0, crossingT: 0, beamT: 0, ripples: [], sparks: [], bubble: null },
    time: 0,
  };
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
  if (state.flags.firstTouch === null) state.flags.firstTouch = hotspotId;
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
}
