// state.js — the night's facts: where Wren is, what she carries, what she has
// done, and the ladder of objectives that always knows the next step.

export const ITEMS = {
  copperkey: { name: 'Copper key', glyph: '🗝️', blurb: 'The archive key, warm from the map table.' },
  matches:   { name: 'Matches', glyph: '🔥', blurb: 'A dry box of storm matches.' },
  fish:      { name: 'Dried fish', glyph: '🐟', blurb: 'Miso would commit crimes for this.' },
  chart:     { name: 'Sea chart', glyph: '🗺️', blurb: 'Odessa’s chart: Whale, Gull, Anchor — in that order.' },
  shard1:    { name: 'Lens shard I', glyph: '🔷', blurb: 'A curved shard of signal glass.' },
  frame:     { name: 'Brass frame', glyph: '⭕', blurb: 'The lens frame, waiting for its glass.' },
  oil:       { name: 'Oil flask', glyph: '🫙', blurb: 'Lamp oil, and good for rust besides.' },
  shard3:    { name: 'Lens shard III', glyph: '🔷', blurb: 'Smells faintly of tar and rope.' },
  shard2:    { name: 'Lens shard II', glyph: '🔷', blurb: 'Cold from the drowned cabinet.' },
  wrench:    { name: 'Wrench', glyph: '🔧', blurb: 'Heavy enough to argue with bolts.' },
  lenshalf:  { name: 'Lens (1/3)', glyph: '🔘', blurb: 'One shard seated in the brass frame.' },
  lensmid:   { name: 'Lens (2/3)', glyph: '🔘', blurb: 'Two shards seated; one gap remains.' },
  lens:      { name: 'Signal lens', glyph: '💠', blurb: 'Whole again. It hums when the light hits it.' },
  towerkey:  { name: 'Tower key', glyph: '🔑', blurb: 'From the crow’s nest, of all places.' },
  lamp:      { name: 'Storm lamp', glyph: '🏮', blurb: 'Lit, and steady in the wind.' },
  tea:       { name: 'Cup of tea', glyph: '🍵', blurb: 'Strong enough to stand a spoon in.' },
};

export function freshState() {
  return {
    scene: 'hall',
    x: 300, tx: 300, facing: 1, walking: false, hurry: false,
    inventory: [],
    flags: {},
    dials: [1, 2, 0],        // vault safe rings: Whale=0 Gull=1 Anchor=2, scrambled
    rings: [2, 0, 1],        // observatory star rings, scrambled the other way
    stars: {},               // hidden brass stars, by scene id
    memories: {},            // things Odessa will remember at dawn
    choice: null,            // 'maps' | 'signal' — the mid-night choice
    ending: null,            // 'bell' | 'light'
    muted: false,
    started: false,
    done: false,
  };
}

export let S = freshState();

export function resetState() { S = freshState(); return S; }

export function has(item) { return S.inventory.includes(item); }
export function give(item) { if (!has(item)) S.inventory.push(item); }
export function take(item) { S.inventory = S.inventory.filter((i) => i !== item); }
export function flag(name) { return !!S.flags[name]; }
export function setFlag(name, value = true) { S.flags[name] = value; }
export function starCount() { return Object.keys(S.stars).length; }

// The objective ladder. Each rung: the line shown at the top, three hints of
// growing bluntness, and the hotspot the idle pulse should breathe around.
export const OBJECTIVES = [
  { id: 'key', text: 'The tower lens is in pieces. Start with the map table.',
    hints: ['Something small and useful glints on the map table.',
      'Take the copper key from the map table.',
      'Click the map table in the hall and take the copper key.'],
    pulse: ['hall', 'table'] },
  { id: 'drawer', text: 'The copper key fits something in the hall.',
    hints: ['Odessa keeps storm supplies in the hall drawer.',
      'Use the copper key on the drawer under the map table.',
      'Select the copper key, then click the drawer.'],
    pulse: ['hall', 'drawer'] },
  { id: 'odessa', text: 'Ask Odessa where the lens shards fell.',
    hints: ['Odessa saw the lens break. She knows where the pieces went.',
      'Talk to Odessa and ask about the lens.',
      'Click Odessa, then choose “Where did the shards fall?”'],
    pulse: ['hall', 'odessa'] },
  { id: 'chart', text: 'The vault keeps a chart — and the first shard.',
    hints: ['The vault safe answers to the old sea chart.',
      'Read the sea chart on the vault wall; note the order of its marks.',
      'Go to the vault (door at the right of the hall) and read the chart.'],
    pulse: ['vault', 'chartwall'] },
  { id: 'safe', text: 'Open the vault safe: Whale, Gull, Anchor.',
    hints: ['Three rings, three marks from the chart.',
      'Click each ring until the safe reads Whale, Gull, Anchor from the top.',
      'Top ring Whale, middle ring Gull, bottom ring Anchor.'],
    pulse: ['vault', 'safe'] },
  { id: 'lamp', text: 'The boathouse is dark. Bring it a flame.',
    hints: ['Something in the boathouse needs light before it gives up its secrets.',
      'Light the storm lamp in the boathouse with the matches.',
      'In the boathouse, select the matches and click the storm lamp.'],
    pulse: ['boathouse', 'lamp'] },
  { id: 'oil', text: 'Take the oil flask and search the boat by lamplight.',
    hints: ['The boat’s cabin hides more than rope.',
      'Take the oil flask, then search the boat cabin for the third shard.',
      'Click the oil flask, then click the boat cabin.'],
    pulse: ['boathouse', 'cabin'] },
  { id: 'sluice', text: 'The drowned stair keeps the second shard. Drain it.',
    hints: ['The sluice wheel is rusted solid. Rust fears one thing.',
      'Oil the sluice wheel, then turn it to drain the stair.',
      'Select the oil flask and click the sluice wheel, then click the wheel again.'],
    pulse: ['stair', 'wheel'] },
  { id: 'cabinet', text: 'The water is down. The drowned cabinet can open now.',
    hints: ['The cabinet under the stair kept its contents dry-ish.',
      'Open the cabinet with the copper key.',
      'Select the copper key and click the cabinet on the stair landing.'],
    pulse: ['stair', 'cabinet'] },
  { id: 'hatch', text: 'The observatory hatch is bolted. You have a wrench now.',
    hints: ['The roof hatch bolts have not turned in years.',
      'Use the wrench on the observatory hatch cover.',
      'In the observatory, select the wrench and click the hatch cover.'],
    pulse: ['observatory', 'hatch'] },
  { id: 'rings', text: 'Turn the star rings to the chart’s order: Whale, Gull, Anchor.',
    hints: ['The rings want the same order the chart taught you.',
      'Click the rings until they read Whale, Gull, Anchor from the left.',
      'Left ring Whale, middle Gull, right Anchor — the crow keeps the tower key.'],
    pulse: ['observatory', 'rings'] },
  { id: 'lens', text: 'Seat the three shards in the brass frame.',
    hints: ['Three shards, one frame. Your hands know the way.',
      'Combine the brass frame with each shard in your satchel.',
      'Click the frame, then a shard; repeat until the lens is whole.'],
    pulse: null },
  { id: 'tower', text: 'Carry the lens up the signal tower.',
    hints: ['The tower door waits for its key.',
      'Unlock the tower door, fit the lens, and light the lamp.',
      'Tower key on the door, lens on the bracket, matches on the lamp.'],
    pulse: ['tower', 'door'] },
  { id: 'choice', text: 'The lens is whole. Choose how Moth comes home.',
    hints: ['Bell or light — the fog will carry either, differently.',
      'Ring the fog bell, or kindle the signal light.',
      'Click the bell or the lamp at the top of the tower.'],
    pulse: ['tower', 'bell'] },
  { id: 'dawn', text: 'Dawn. Go down to the dock and meet the Moth.',
    hints: ['The ferry is coming in. Odessa will be on the dock.',
      'Take the path down to the dock.',
      'Click the dock path at the foot of the tower.'],
    pulse: ['tower', 'dockpath'] },
];

export function currentObjective() {
  const f = S.flags;
  if (!has('copperkey') && !f.drawerOpen) return OBJECTIVES[0];
  if (!f.drawerOpen) return OBJECTIVES[1];
  if (!f.knowsShards) return OBJECTIVES[2];
  if (!f.chartRead) return OBJECTIVES[3];
  if (!f.safeOpen) return OBJECTIVES[4];
  if (!f.lampLit) return OBJECTIVES[5];
  if (!has('shard3') && !f.lensDone) return OBJECTIVES[6];
  if (!f.drained) return OBJECTIVES[7];
  if (!f.cabinetOpen) return OBJECTIVES[8];
  if (!f.hatchOpen) return OBJECTIVES[9];
  if (!f.ringsSet) return OBJECTIVES[10];
  if (!f.lensDone) return OBJECTIVES[11];
  if (!f.lensFitted || !f.towerLampLit) return OBJECTIVES[12];
  if (!S.ending) return OBJECTIVES[13];
  return OBJECTIVES[14];
}

// ---- save / load (localStorage, best-effort) ----
const SAVE_KEY = 'cartographers-flood-save-v7';
export function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ }
}
export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !data.scene) return false;
    S = Object.assign(freshState(), data);
    return true;
  } catch (e) { return false; }
}
export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
}
export function hasSave() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
}
