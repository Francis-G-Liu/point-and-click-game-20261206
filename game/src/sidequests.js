// sidequests.js — the night's optional kindnesses: three harbor lanterns to
// light for the Moth, a paper boat that refuses to sink, a tide chart worth
// reading, and a telescope that keeps finding new things to say. None of it
// is required; all of it is remembered at dawn.

import { S, has, give, flag, setFlag } from './state.js';
import { say, sayLines, hideDialogue } from './dialogue.js';
import { sfx } from './audio.js';

// main.js fills these in: toasts, sparkles and UI refresh live there.
export const sideHooks = {
  toast: () => {},
  sparkle: () => {},
  refresh: () => {},
};

const W = 'WREN';
const O = 'ODESSA';

function done() { sideHooks.refresh(); }

async function refuse(text) {
  sfx.refuse();
  await say(W, text);
  hideDialogue();
  done();
}

// ---------------- the three harbor lanterns ----------------
// One lantern each in the hall, on the drowned stair, and on the observatory
// roof. The Moth steers by every light the harbor gives her; Odessa notices
// who bothered.

const LANTERN_FLAGS = { hall: 'lanternHall', stair: 'lanternStair', observatory: 'lanternRoof' };

export function countLitLanterns() {
  return Object.values(LANTERN_FLAGS).filter((f) => flag(f)).length;
}

export function allLanternsLit() {
  return countLitLanterns() === 3;
}

const LANTERN_LIT_LINES = {
  hall: 'The hall lantern catches. Its light pools on the wet boards and doubles itself in the floodwater — a small, brave sun for the archive.',
  stair: 'The stair lantern flares up. Below it, the black water turns gold at the edges, and the drowned steps look almost like a staircase again.',
  observatory: 'The roof lantern catches and holds against the rain. From the water, the Moth will see it: one more light that says the harbor is awake.',
};

const LANTERN_DARK_LINES = {
  hall: 'A harbor lantern by the window, dark. The Moth steers by every light we give her — this one wants a match. The storm drawer keeps them.',
  stair: 'A harbor lantern on the stair wall, dark. Lit, it would gild the floodwater and mark the way down. It wants a match.',
  observatory: 'A harbor lantern on the roof post, dark against the rain. The Moth watches this roof for light. It wants a match.',
};

const LANTERN_LOOK_LINES = {
  hall: 'The hall lantern burns steady. In the window glass, its reflection floats over the fog like a second, smaller harbor.',
  stair: 'The stair lantern gilds the water. The paper boat below rides its reflection like a ferry on a golden road.',
  observatory: 'The roof lantern holds its flame against the rain. The crow pretends not to warm herself by it. She is warming herself by it.',
};

export async function lightHarborLantern(scene, item) {
  const f = LANTERN_FLAGS[scene];
  if (!f) return false;
  if (flag(f)) {
    if (item === 'matches') {
      await refuse('Already lit, and burning steady. A second match would only make the flame nervous.');
      return true;
    }
    await say(W, LANTERN_LOOK_LINES[scene]);
    hideDialogue(); done();
    return true;
  }
  if (item === 'matches' || has('matches')) {
    setFlag(f);
    sfx.match();
    sideHooks.sparkle(scene, 'lantern', '#ffd98a');
    const n = countLitLanterns();
    if (n === 3) {
      S.memories.lanterns = true;
      sfx.chime();
      sideHooks.toast('✦ Three lanterns burn for the harbor');
      await sayLines([
        [W, LANTERN_LIT_LINES[scene]],
        [W, 'That makes three — hall, stair, and roof. The whole archive is lit like a harbor should be. Somewhere out in the fog, Ilya just got three more reasons to find us.'],
      ]);
    } else {
      await say(W, `${LANTERN_LIT_LINES[scene]} (${n} of 3 lanterns lit.)`);
    }
    hideDialogue(); done();
    return true;
  }
  await refuse(LANTERN_DARK_LINES[scene]);
  return true;
}

// Odessa's lantern conversation, once all three burn.
export async function odessaLanternConversation() {
  await sayLines([
    [O, 'Three lanterns. Hall, stair, roof — I counted them from the window like a girl counting candles. You lit the whole harbor, Wren.'],
    [W, 'The Moth steers by every light we give her. It seemed only fair to give her all of them.'],
    [O, 'Ilya will say the archive glowed like a birthday cake. He means it as praise. He always does.'],
  ]);
}

// ---------------- the paper boat ----------------
// Folded by somebody careful, launched on the stair flood, and still afloat
// when the water goes down. The archive's smallest vessel.

export async function paperBoatInteract(item) {
  if (item === 'matches') {
    await refuse('Absolutely not. The little admiral survived a flood; she will not be sunk by arson.');
    return true;
  }
  if (!flag('drained')) {
    if (!S.memories.boatSeen) {
      S.memories.boatSeen = true;
      await say(W, 'A paper boat, riding the stair flood like it owns the harbor. Somebody folded it carefully — the creases are perfect. It is sailing in slow circles, unsinkable and unbothered.');
    } else {
      await say(W, 'The paper boat circles on. If the Moth had its confidence, she would be home by now. Drain the stair, and I can fish it out.');
    }
    hideDialogue(); done();
    return true;
  }
  if (flag('boatTaken')) {
    await say(W, 'The step where the paper boat landed is still wet. It is safe in my satchel now — the archive’s smallest vessel, retired with honors.');
    hideDialogue(); done();
    return true;
  }
  setFlag('boatTaken');
  give('paperboat');
  sfx.pickup();
  sideHooks.sparkle('stair', 'boat', '#f0d9a0');
  await say(W, S.memories.boatSeen
    ? 'There you are. The little admiral survived the whole flood. Into the satchel with you — some voyages deserve a witness.'
    : 'A paper boat, stranded on the wet step, perfectly folded. Somebody launched it on the flood and it survived. Into the satchel — some voyages deserve a witness.');
  hideDialogue(); done();
  return true;
}

// ---------------- the tide chart ----------------
// Pinned beside the vault safe: the harbor's breathing, written down.

export async function tideChartInteract() {
  if (!S.memories.tideChart) {
    S.memories.tideChart = true;
    await sayLines([
      [W, 'The tide chart, in Odessa’s smallest hand: the harbor breathes in, the harbor breathes out. Tonight’s flood peaks at midnight — and falls before dawn.'],
      [W, 'So the water is already losing. We just have to outlast it. The Moth, the lens, and one paper boat against the tide. Fair odds.'],
    ]);
  } else if (flag('safeOpen')) {
    await say(W, 'The tide chart says the flood falls before dawn. The safe is open, the water is losing, and the night is turning. Odessa’s handwriting gets smugger by the hour.');
  } else {
    await say(W, 'Peak at midnight, falling before dawn. The tide is a clock that only runs one way tonight — toward morning.');
  }
  hideDialogue(); done();
  return true;
}

// ---------------- the telescope ----------------
// It always shows the Moth. It also, increasingly, shows everything else.

export async function telescopeInteract() {
  const views = (S.flags.telescopeViews || 0) + 1;
  S.flags.telescopeViews = views;
  if (flag('ringsSet') && views >= 3) {
    await say(W, 'Through the telescope: the Whale constellation, blazing now that the rings hold their order — and below it, the Moth’s lights, steadying. The stars are doing their part. So is the ribbon. So am I.');
  } else if (flag('ribbonFlown')) {
    await say(W, 'Through the telescope I can see the Moth — and in the glass’s edge, a smear of red: my ribbon, streaming over the roof. Ilya is steering toward a flag he cannot see yet. He will. Sailors always look up.');
  } else if (views === 1) {
    await say(W, 'Through the telescope: fog, rain, and the Moth’s lights, small and stubborn. Hold on, Ilya. The tower is nearly ready to speak.');
  } else if (views === 2) {
    await say(W, 'The Whale constellation, faint over the roof — the same mark the chart puts first. Whale, Gull, Anchor. The sky and the safe agree on the order of things.');
  } else {
    await say(W, 'Fog, rain, and the Moth, holding her line along the reef. Every light we give her is a hand on her shoulder. Nearly there.');
  }
  hideDialogue(); done();
  return true;
}

// ---------------- revisit lines ----------------
// The hall notices what Wren carries back into it. Each milestone speaks
// once, on the first return after it happens.

// Returns { line, flag } without consuming the milestone: main.js marks the
// flag only when the line actually reaches the screen, so a conversation in
// progress at the timer's moment cannot swallow it. Each line speaks only
// inside its own window (the drained line stays silent once the lens is
// whole; the shard line once the stair is drained).
export function revisitLineFor(scene) {
  if (scene !== 'hall') return null;
  if (flag('lensDone') && !flag('revisitLens')) {
    return { flag: 'revisitLens', line: [W, 'The whole lens, warm in my satchel. The hall smells of rain and lamp oil and almost-dawn. Up the tower, Wren. Finish it.'] };
  }
  if (flag('drained') && !flag('lensDone') && !flag('revisitDrained')) {
    return { flag: 'revisitDrained', line: [W, 'The stair is drained and the second shard is mine. The floodwater in the hall is already shallower — the tide chart was right. The night is losing.'] };
  }
  if (flag('tookSafe') && !flag('drained') && !flag('revisitShard')) {
    return { flag: 'revisitShard', line: [O, 'One shard found — I can see it in your stride. Safe, stair, boat: two to go. The kettle is on, whenever you need it.'] };
  }
  return null;
}

export function markRevisit(flagName) {
  setFlag(flagName);
}

// ---------------- dawn echoes ----------------
// What the side quests add to the dawn: lines Odessa speaks on the dock,
// and paragraphs the ending keeps.

export function dawnSidequestLines() {
  const dialogue = [];
  const paragraphs = [];
  if (S.memories.lanterns) {
    dialogue.push([O, 'And look at the dock, Wren — your three lanterns are still burning. Ilya steered the last stretch by them. He says the harbor looked “awake.” From Ilya, that is poetry.']);
    paragraphs.push('The three harbor lanterns burned until the sun made them unnecessary, and then a little longer, because nobody had the heart to blow them out.');
  }
  if (has('paperboat')) {
    dialogue.push([W, 'I rescued the paper boat from the stair. It rode out the whole flood. I thought the archive should keep its smallest vessel.']);
    dialogue.push([O, 'I folded that boat in 1909, the night the lens broke the first time. Some things you launch just to prove the water does not win. Keep it, cartographer. It has seniority over us both.']);
    paragraphs.push('The paper boat sits on the map table now, beside Odessa’s teacup, holding paperclips. It has earned the harbor’s calmest berth.');
  }
  if (S.memories.tideChart) {
    paragraphs.push('The tide fell before dawn, exactly as Odessa’s chart said it would. She pretended this was unremarkable. It was not.');
  }
  return { dialogue, paragraphs };
}

// ---------------- the sidequest router ----------------
// story.js hands these hotspots here; everything else stays in story.js.

export async function interactSidequest(scene, id, item) {
  if (id === 'lantern') return lightHarborLantern(scene, item);
  if (id === 'boat' && scene === 'stair') return paperBoatInteract(item);
  if (id === 'tidechart' && scene === 'vault') return tideChartInteract();
  if (id === 'telescope' && scene === 'observatory') return telescopeInteract();
  return false;
}
