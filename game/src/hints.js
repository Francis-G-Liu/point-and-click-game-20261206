// Idle hints: if the story has not moved for 60 seconds, the night nudges
// the player in character — Bram on the jetty, Sela aboard and ashore.
// Hints come in three levels per stage (a nudge, a direction, the answer),
// and any progress resets the clock and the level. The Hint button asks for
// the next level at once. The epilogue never hints: goodbyes are not timed.

import { progressScore } from './state.js';

export const IDLE_HINT_SECONDS = 60;

// The next unfinished step of the current act, as a stage key.
export function nextObjective(state) {
  const f = state.flags;
  if (state.act === 1) {
    if (!f.kindlingLaid && !f.fireLit) return f.hasKindling ? 'lay-kindling' : 'get-kindling';
    if (!f.fireLit) return 'light-fire';
    if (!f.handsWarm) return 'warm-hands';
    if (!f.knotTied) return 'tie-knot';
    if (f.tolls < 3) return 'ring-bell';
    return 'board-ferry';
  }
  if (state.act === 2) {
    if (!f.hasRag && !f.lampWiped) return 'take-rag';
    if (!f.lampWiped) return 'wipe-lamp';
    if (!f.hasOil && !f.lampOiled) return 'get-oil';
    if (!f.lampOiled) return 'oil-lamp';
    if (!f.lampLit) return 'light-lamp';
    if (!f.cleatLoose) return 'cast-off';
    return 'push-off';
  }
  if (state.act === 3) {
    if (f.ragOily && !f.ragRinsed) return 'rinse-rag';
    if (!f.lensClean) return 'clean-lens';
    if (!f.hasWick && !f.wickFitted) return 'get-wick';
    if (!f.wickFitted) return 'fit-wick';
    if (!f.beaconOiled) return 'oil-beacon';
    if (!f.lanternLit) return 'carry-flame';
    return 'light-beacon';
  }
  return null;
}

const HINT_LINES = {
  'get-kindling': [
    ['Bram', 'Cold fingers, Wren? The night starts with warmth. It always starts with warmth.'],
    ['Bram', 'There’s dry kindling under the tarp by the brazier. Bram keeps his promises dry.'],
    ['Bram', 'Take the kindling from the pile, lay it in the brazier, then strike your flint on it. In that order.'],
  ],
  'lay-kindling': [
    ['Bram', 'You’re carrying the beginning of a fire, Wren. Beginnings go in braziers.'],
    ['Bram', 'Lay that kindling in the brazier — a little roof, air underneath.'],
    ['Bram', 'Use the kindling on the brazier. Then the flint does its one trick.'],
  ],
  'light-fire': [
    ['Bram', 'The kindling’s laid and waiting. So is the flint in your pocket.'],
    ['Bram', 'Strike the flint at the brazier, Wren. Sparks need somewhere to land, and now they have it.'],
    ['Bram', 'Use the brazier. The flint bites, the kindling breathes. Warmth first.'],
  ],
  'warm-hands': [
    ['Bram', 'Fire’s lit, and your hands are still numb. There’s a remedy standing right there, burning.'],
    ['Bram', 'Hold your hands to the brazier until the numbness lets go. Then my knot.'],
    ['Bram', 'Use the brazier again — warm hands first, then the knot, then the bell.'],
  ],
  'tie-knot': [
    ['Bram', 'Warm hands. Good. Now the rope wants its knot before the bell wants its tolls.'],
    ['Bram', 'Ask me about the knot, Wren. Loop, under, through — I’ll guide your fingers once.'],
    ['Bram', 'Talk to me and pick “Tie the bell-rope knot.” Then the bell can have its three.'],
  ],
  'ring-bell': [
    ['Bram', 'Warm hands, sound knot. The bell is the only one of us still waiting.'],
    ['Bram', 'Three tolls, Wren. The first tells the river, the second tells the fog, the third tells me.'],
    ['Bram', 'Use the ferry bell three times. Watch the fog step back with each one.'],
  ],
  'board-ferry': [
    ['Bram', 'She’s here, Wren. Gangplank’s down, and Sela’s lamp won’t wake itself.'],
    ['Bram', 'Aboard with you — the gangplank, middle of the jetty.'],
    ['Bram', 'Use the gangplank to board the ferry. Act Two is waiting on deck.'],
  ],
  'take-rag': [
    ['Sela', 'The bow lamp is soot-thick, Wren. Nothing lights through felt.'],
    ['Sela', 'There’s a sailcloth rag on the rail. Cloth first — always cloth first.'],
    ['Sela', 'Take the sailcloth rag from the rail, then use it on the bow lamp.'],
  ],
  'wipe-lamp': [
    ['Sela', 'You have the cloth. The lamp has the soot. Introduce them.'],
    ['Sela', 'Work the rag over the lamp glass until it can see again.'],
    ['Sela', 'Use the rag on the bow lamp. It’ll come away black and oily — that’s the soot leaving.'],
  ],
  'get-oil': [
    ['Sela', 'Clean glass, dry wick. Sparks die on dry wicks, Wren.'],
    ['Sela', 'I keep a spare oil can in the mast crate, labelled in pencil. Or ask me — I might just hand it over.'],
    ['Sela', 'Look in the mast crate for the oil can. “Enough for two lights,” the label says.'],
  ],
  'oil-lamp': [
    ['Sela', 'The wick is thirsty, Wren. You’re carrying what it drinks.'],
    ['Sela', 'Oil into the reservoir, slow and careful. Then flame.'],
    ['Sela', 'Use the oil can on the bow lamp. Cloth, oil, flame — you’re on step two.'],
  ],
  'light-lamp': [
    ['Sela', 'Clean glass, fed wick. The lamp is only missing its sun.'],
    ['Sela', 'Your flint, Wren. The wick is ready to answer it.'],
    ['Sela', 'Use the bow lamp to light it. Then the mooring cleat, then the tiller.'],
  ],
  'cast-off': [
    ['Sela', 'The lamp burns, and one rope still holds us to the shore. Bram is mirroring you — can you see him?'],
    ['Sela', 'The mooring cleat, Wren. Lift the line free and he’ll lift his end in the same motion.'],
    ['Sela', 'Use the mooring cleat to cast off. Then the tiller pushes us into the dark water.'],
  ],
  'push-off': [
    ['Sela', 'Nothing holds us but habit, Wren. The tiller is waiting.'],
    ['Sela', 'Push off. The far shore is growing, and its beacon is dark.'],
    ['Sela', 'Use the tiller. Mind it — she pulls left when she’s happy.'],
  ],
  'rinse-rag': [
    ['Sela', 'That rag is black with lamp oil, Wren. On salt crust it would only smear.'],
    ['Sela', 'Clean rainwater, by the steps. Rinse the oil out before the lens.'],
    ['Sela', 'Use the rain barrel to rinse the rag. Then the lens: clean, wick, oil, carried flame.'],
  ],
  'clean-lens': [
    ['Sela', 'Salt crust over the whole lens. A light behind that guides no one.'],
    ['Sela', 'Your rinsed cloth, slow circles. The lens clears until you can see the ferry’s lamp doubled in it.'],
    ['Sela', 'Use the rag on the beacon to clean the lens. Then a fresh wick from the shore crate.'],
  ],
  'get-wick': [
    ['Sela', 'The beacon’s wick is a charred stub. It would smoke and sulk.'],
    ['Sela', 'The shore crate keeps spares — and something else, addressed in pencil.'],
    ['Sela', 'Look in the shore crate for a fresh wick. Twice, if you’re thorough.'],
  ],
  'fit-wick': [
    ['Sela', 'Out with the charred stub, in with the fresh one. It stands straight, like it’s listening.'],
    ['Sela', 'Fit the new wick in the beacon, Wren. Then the last of the oil.'],
    ['Sela', 'Use the wick on the beacon. Clean lens, fresh wick — oil next.'],
  ],
  'oil-beacon': [
    ['Sela', 'Clean lens, fresh wick, empty reservoir. The oil can has to be enough. It was labelled enough.'],
    ['Sela', 'Pour the last of the oil, slow. “Enough for two lights,” my pencil said.'],
    ['Sela', 'Use the oil can on the beacon. Then a flame the wind can’t steal.'],
  ],
  'carry-flame': [
    ['Sela', 'The wind off the water snatches every spark. This shore has a place where fire can begin.'],
    ['Sela', 'The lantern niche by the steps — light the storm lantern where the wind can’t reach, then carry it up.'],
    ['Sela', 'Use the lantern niche to light the lantern. Then the beacon: touch the carried flame to the wick.'],
  ],
  'light-beacon': [
    ['Sela', 'Clean lens, fresh wick, oil, and a carried flame. The beacon is only waiting for you now.'],
    ['Sela', 'Touch the lantern’s flame to the wick, Wren. Wake her.'],
    ['Sela', 'Use the beacon. Home water, home light — bring her in.'],
  ],
};

// The hint for the current stage at the current level, as dialogue lines.
// Inside the memory room the nudge first points at the door — the room is
// for reading, and the beacon's work waits outside it.
export function hintLinesFor(state, level) {
  const stage = nextObjective(state);
  if (!stage) return null;
  const lines = HINT_LINES[stage];
  if (!lines) return null;
  const picked = lines[Math.min(level, lines.length - 1)];
  if (state.act === 3 && state.scene === 'memory') {
    return [
      ['Sela', 'Take your time with the room, Wren — but the beacon’s work is outside that door, and the wind isn’t getting kinder.'],
      picked,
    ];
  }
  return [picked];
}

// Called every frame by the main loop. Returns dialogue lines when an idle
// hint is due, else null. Progress (a higher progressScore) resets both the
// clock and the level; showing a hint restarts the clock at the next level.
export function pollIdleHint(state, canSpeak) {
  const hint = state.hint;
  const score = progressScore(state);
  if (score !== hint.lastProgressScore) {
    hint.lastProgressScore = score;
    hint.lastProgressAt = state.time;
    hint.level = 0;
    return null;
  }
  if (!canSpeak || state.act >= 4 || state.flags.ended) return null;
  if (state.time - hint.lastProgressAt < IDLE_HINT_SECONDS) return null;
  const lines = hintLinesFor(state, hint.level);
  if (!lines) return null;
  hint.level = Math.min(hint.level + 1, 2);
  hint.lastProgressAt = state.time;
  return lines;
}

// The Hint button: the next level at once, and the idle clock restarts.
export function askForHint(state) {
  const lines = hintLinesFor(state, state.hint.level);
  if (!lines) return null;
  state.hint.level = Math.min(state.hint.level + 1, 2);
  state.hint.lastProgressAt = state.time;
  return lines;
}
