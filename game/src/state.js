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
  ribbon:    { name: 'Signal ribbon', glyph: '🎀', blurb: 'A red signal ribbon. Sailors fly them when the wind turns for home.' },
  paperboat: { name: 'Paper boat', glyph: '⛵', blurb: 'Folded in 1909, launched on a flood, retired with honors.' },
};

// Where Wren is, in words a title card can announce on arrival.
export const SCENE_TITLES = {
  hall: 'The Archive Hall',
  vault: 'The Map Vault',
  stair: 'The Drowned Stair',
  boathouse: 'The Boathouse',
  observatory: 'The Observatory Roof',
  tower: 'The Signal Tower',
  dock: 'The Dawn Dock',
};

// How many of the three shards Wren has secured, for the top-bar diamonds.
export function shardProgress() {
  const f = S.flags;
  return (f.tookSafe ? 1 : 0) + (f.tookCabin ? 1 : 0) + (f.cabinetOpen ? 1 : 0);
}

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
// growing bluntness (look → place → exact clicks), an optional side nudge
// appended to the bluntest hint, and the hotspot the idle pulse breathes on.
export const OBJECTIVES = [
  { id: 'key', text: 'Find the 3 lens shards · Mend the lens · Guide the Moth home. Start at the map table.',
    hints: ['Look for something small and useful glinting where Wren does her drawing.',
      'The map table in this hall holds the copper archive key.',
      'Click the map table (the golden marker) to take the copper key.'],
    side: 'While you are here: the storm glass by the window has a story about red ribbons.',
    pulse: ['hall', 'table'] },
  { id: 'drawer', text: 'The copper key fits something in the hall.',
    hints: ['Odessa stocks storm supplies somewhere low, in this room.',
      'The drawer under the map table wants the copper key.',
      'Select the copper key in your satchel, then click the drawer.'],
    side: 'The fish inside is for Miso. The matches light darker rooms — and the three harbor lanterns (hall, stair, roof), if you want the Moth to have every light.',
    pulse: ['hall', 'drawer'] },
  { id: 'odessa', text: 'Ask Odessa where the lens shards fell.',
    hints: ['Someone in this room heard the lens break. Ask her.',
      'Odessa knows all three landing places — safe, stair, and boat.',
      'Click Odessa, then choose the topic “Where did the shards fall?”'],
    side: 'She will also ask you to choose: save the charts, or keep the lamps lit. It matters at dawn.',
    pulse: ['hall', 'odessa'] },
  { id: 'chart', text: 'The vault keeps a chart — and the first shard.',
    hints: ['The vault safe answers to marks drawn on a wall nearby.',
      'Read the master chart on the vault wall; note the order of its three marks.',
      'Go through the VAULT door (right of the hall) and click the chart on the wall.'],
    side: 'The desk in the vault holds the flood log, and the tide chart beside the safe says the water falls before dawn. Odessa remembers who reads.',
    pulse: ['vault', 'chartwall'] },
  { id: 'safe', text: 'Open the vault safe: Whale, Gull, Anchor.',
    hints: ['Three rings, three chart marks. The chart gave you the order.',
      'Turn each ring until the safe reads Whale, Gull, Anchor from the top.',
      'Click the top ring to Whale, the middle to Gull, the bottom to Anchor — then click the safe itself.'],
    side: 'The same order will matter again on the roof. Whale, Gull, Anchor.',
    pulse: ['vault', 'safe'] },
  { id: 'lamp', text: 'The boathouse is dark. Bring it a flame.',
    hints: ['A dark room gives up nothing. It needs light before it needs searching.',
      'The storm lamp hangs in the boathouse; your matches can wake it.',
      'In the boathouse (BOATHOUSE door), select the matches, then click the hanging storm lamp.'],
    side: 'By lamplight, look up: the sail loft keeps a red signal ribbon, if you like ribbons.',
    pulse: ['boathouse', 'lamp'] },
  { id: 'oil', text: 'Take the oil flask and search the boat by lamplight.',
    hints: ['The boat’s cabin hides more than rope, and the shelf hides a remedy for rust.',
      'Take the oil flask from the shelf, then search the Patience’s cabin for shard III.',
      'Click the oil flask on the shelf, then click the boat cabin.'],
    side: 'The sail loft above the boat is worth a look before you leave.',
    pulse: ['boathouse', 'cabin'] },
  { id: 'sluice', text: 'The drowned stair keeps the second shard. Drain it.',
    hints: ['The sluice wheel is rusted solid. Rust fears exactly one thing you are carrying.',
      'Oil the sluice wheel first; only then will muscle turn it.',
      'Select the oil flask and click the sluice wheel, then click the wheel a second time to drain the stair.'],
    side: 'Draining the stair is the night’s loudest moment. Enjoy it — and mind the paper boat riding the flood. It has plans.',
    pulse: ['stair', 'wheel'] },
  { id: 'cabinet', text: 'The water is down. The drowned cabinet can open now.',
    hints: ['The cabinet under the stair kept its contents dry-ish, behind an archive lock.',
      'Your copper key opens the drowned cabinet.',
      'Select the copper key, then click the cabinet on the stair landing.'],
    side: 'Inside: shard II and a wrench. The roof hatch has been waiting for that wrench.',
    pulse: ['stair', 'cabinet'] },
  { id: 'hatch', text: 'The observatory hatch is bolted. You have a wrench now.',
    hints: ['On the roof, something sleeps under a bolted cover.',
      'The wrench from the cabinet fits the observatory hatch bolts.',
      'Climb the ladder to the observatory, select the wrench, then click the hatch cover.'],
    side: 'The weather vane up there is bare, and so is the roof’s harbor lantern. Sailors tie red ribbons to bare vanes, for luck; lanterns they simply light.',
    pulse: ['observatory', 'hatch'] },
  { id: 'rings', text: 'Turn the star rings to the chart’s order: Whale, Gull, Anchor.',
    hints: ['The rings want the same order the chart taught you in the vault.',
      'Turn the rings until they read Whale, Gull, Anchor from the left.',
      'Click the left ring to Whale, the middle to Gull, the right to Anchor — then take the tower key from the crow.'],
    side: 'If you found the signal ribbon, the vane is where it flies. The crow approves of ceremony.',
    pulse: ['observatory', 'rings'] },
  { id: 'lens', text: 'Seat the three shards in the brass frame.',
    hints: ['Three shards, one frame. The work is in your satchel, not in a room.',
      'Combine the brass frame with each shard, one at a time.',
      'Click the frame, then a shard; click the part-built lens, then the next shard — three times, until the lens is whole.'],
    side: 'Five brass stars hide one to a room. The top bar counts them.',
    pulse: null },
  { id: 'tower', text: 'Carry the lens up the signal tower.',
    hints: ['The tower door waits for the key the crow surrendered.',
      'Unlock the tower door, fit the lens in its bracket, and light the lamp.',
      'Tower key on the TOWER door, lens on the bracket, matches on the lamp.'],
    side: 'With the lamp lit, the lens throws its beam across the fog. Watch it sweep before you choose.',
    pulse: ['tower', 'door'] },
  { id: 'choice', text: 'The lens is whole. Choose how Moth comes home.',
    hints: ['Bell or light — the fog will carry either, differently.',
      'Ring the fog bell, or kindle the signal light. Both bring her home; the harbor remembers which.',
      'Click the fog bell or the tower lamp and make the choice in the panel.'],
    side: 'There is no wrong answer. There are only two true stories.',
    pulse: ['tower', 'bell'] },
  { id: 'dawn', text: 'Dawn. Go down to the dock and meet the Moth.',
    hints: ['The ferry is coming in. Odessa will be on the dock.',
      'Take the path down from the tower to the dock.',
      'Click the dock path at the foot of the tower.'],
    side: 'Odessa will recount the night — the tea, the cat, the log, the ribbon, the lanterns, the stars.',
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
const SAVE_KEY = 'cartographers-flood-save-v9';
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
