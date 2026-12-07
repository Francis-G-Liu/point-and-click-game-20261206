// story.js — the night itself: a fourteen-step chain of repairs across seven
// rooms, an archivist who remembers, a cat with opinions, and two ways home.

import { S, has, give, take, flag, setFlag, starCount } from './state.js';
import { say, sayLines, hideDialogue, showTopics, showChoice, showEnding } from './dialogue.js';
import { sfx } from './audio.js';
import { interactSidequest, odessaLanternConversation, dawnSidequestLines } from './sidequests.js';

// main.js fills these in: scene changes and UI refresh live there.
export const hooks = {
  gotoScene: () => {},
  refresh: () => {},
  toast: () => {},
};

const W = 'WREN';
const O = 'ODESSA';

function done() { hooks.refresh(); }

async function refuse(text) {
  sfx.refuse();
  await say(W, text);
  hideDialogue();
  done();
}

const ITEM_REFUSALS = {
  'matches:fish': 'Miso is watching. Miso has already filed a complaint.',
  'matches:oil': 'Oil and open flame. Odessa would rise from her chair for that one.',
  'fish:wheel': 'The sluice wheel does not accept bribes, even fishy ones.',
  'wrench:safe': 'The safe has survived three floods. It will survive your wrench.',
  'copperkey:safe': 'The safe has no keyhole — only the three rings and their order.',
  'oil:bell': 'The bell is bronze, not rust. It wants a rope, not a bath.',
  'shard1:bell': 'Glass against bronze makes a sound nobody needs tonight.',
  'tea:miso': 'Miso sniffs the tea, then looks at you like you have lost your mind.',
  'chart:odessa': 'Odessa wrote that chart. She does not need it read back to her.',
  'ribbon:miso': 'Miso would wear the ribbon beautifully and lose it within the hour. The vane has seniority.',
  'ribbon:bell': 'The bell wants a rope and a strong arm. The ribbon wants the wind. Different ceremonies.',
  'ribbon:stove': 'Red silk and open flame. Odessa would rise from her chair for that one.',
  'ribbon:odessa': 'Odessa would keep it safe and dry, which is kind — but ribbons are for flying, not filing.',
  'oil:lantern': 'The lantern burns lamp oil already, in the proper place, at the proper rate. Pouring more on it is arson with extra steps.',
  'wrench:bell': 'The bell has rung for thirty years without a wrench’s opinion. It wants a rope and a strong arm.',
  'fish:crow': 'The crow looks at the fish, then at Miso’s window, then back at me. Even she knows whose fish this is.',
  'chart:telescope': 'The chart shows the coast; the telescope shows the fog. Tonight I need the second to forgive the first.',
  'oil:vane': 'The vane turns freely and prefers it that way. Oil is for rusted things, and the wind is not rusted.',
  // matches on a boat is answered per boat (paper boat in sidequests.js,
  // the Patience below) — the two vessels refuse differently
};

export async function combineItems(a, b) {
  const pair = [a, b].sort().join('+');
  const lensStep = (from, shard, to, line) => {
    take(from); take(shard); give(to);
    sfx.chime();
    return line;
  };
  if (pair === 'frame+shard1' || pair === 'frame+shard2' || pair === 'frame+shard3') {
    const shard = a.startsWith('shard') ? a : b;
    await say(W, lensStep('frame', shard, 'lenshalf', 'The shard seats into the brass frame with a soft, certain click. One of three.'));
    hideDialogue(); done(); return;
  }
  if ((a === 'lenshalf' && b.startsWith('shard')) || (b === 'lenshalf' && a.startsWith('shard'))) {
    const shard = a.startsWith('shard') ? a : b;
    await say(W, lensStep('lenshalf', shard, 'lensmid', 'Second shard seated. The lens is beginning to remember its shape.'));
    hideDialogue(); done(); return;
  }
  if ((a === 'lensmid' && b.startsWith('shard')) || (b === 'lensmid' && a.startsWith('shard'))) {
    const shard = a.startsWith('shard') ? a : b;
    take('lensmid'); take(shard); give('lens'); setFlag('lensDone');
    sfx.chime();
    hooks.toast('✦ The signal lens is whole again');
    await say(W, 'The last shard settles home. The lens catches the lamplight and throws it back twice as bright. Whole again.');
    hideDialogue(); done(); return;
  }
  if (pair === 'fish+matches') { await refuse(ITEM_REFUSALS['matches:fish']); return; }
  if (pair === 'matches+oil') { await refuse(ITEM_REFUSALS['matches:oil']); return; }
  if (pair === 'matches+ribbon') { await refuse('Red silk and open flame. Odessa would rise from her chair for that one.'); return; }
  if (pair === 'fish+oil') { await refuse('Miso likes her fish plain. The oil has a sluice wheel to save.'); return; }
  if (pair === 'paperboat+ribbon') { await refuse('A ribbon sail for the little admiral? Tempting — but she has earned her rest, and the vane has seniority.'); return; }
  await refuse('Those two have nothing to say to each other.');
}

// ---------------- Odessa ----------------
async function odessaConversation() {
  await say(O, odessaGreeting());
  for (;;) {
    const topics = [];
    if (!flag('knowsShards')) topics.push({ id: 'shards', label: 'Where did the shards fall?' });
    if (flag('knowsShards') && !flag('safeOpen')) topics.push({ id: 'safe', label: 'About the vault safe' });
    if (flag('knowsShards') && !flag('drained')) topics.push({ id: 'sluice', label: 'About the drowned stair' });
    if (flag('knowsShards') && !flag('ringsSet')) topics.push({ id: 'rings', label: 'About the star rings' });
    if (has('tea')) topics.push({ id: 'tea', label: 'I made you tea' });
    if (S.memories.fedCat) topics.push({ id: 'miso', label: 'Miso sends regards' });
    if (flag('ribbonFlown')) topics.push({ id: 'ribbon', label: 'The red ribbon is flying' });
    else if (has('ribbon')) topics.push({ id: 'ribbon', label: 'About this red ribbon' });
    if (S.memories.lanterns) topics.push({ id: 'lanterns', label: 'The three lanterns are lit' });
    topics.push({ id: 'moth', label: 'Tell me about the Moth' });
    topics.push({ id: 'leave', label: 'Back to work' });
    const pick = await showTopics(topics);
    if (pick === 'leave') { await say(O, 'Work, then. The water will not wait, and neither will the Moth.'); break; }
    if (pick === 'shards') {
      setFlag('knowsShards');
      await sayLines([
        [O, 'When the tower shook, the lens cracked into three. I heard them land, Wren. One in the vault safe — I locked it there myself, years ago, against a night like this.'],
        [O, 'One slid down the stair and into the drowned cabinet. And one — the third rolled into the boathouse and came to rest in the Patience’s cabin.'],
        [W, 'Safe, stair, boat. I’ll fetch all three.'],
        [O, 'Before you run — the water is at the chart shelves. I can haul charts, or I can keep the hall lamps lit for you. Not both. Which matters more tonight?'],
      ]);
      const choice = await showChoice('Odessa waits for your answer',
        'The flood is climbing the chart shelves. Odessa can save the charts, or tend the lamps and guide you — not both. What do you ask of her?',
        'Save the charts — I’ll work by my own light', 'Keep the lamps lit — charts can be redrawn');
      S.choice = choice === 'a' ? 'maps' : 'signal';
      if (S.choice === 'maps') {
        await sayLines([
          [O, 'The charts, then. Forty years of coastlines in my arms — mind you don’t drown proving me sentimental.'],
          [W, 'I’ll bring the lens back whole. You keep the coast safe.'],
        ]);
      } else {
        await sayLines([
          [O, 'Lamps it is. A coastline can be redrawn; a ferry on the rocks cannot. Go — I’ll keep your way lit.'],
          [W, 'Thank you, Odessa.'],
        ]);
      }
      done();
      continue;
    }
    if (pick === 'safe') {
      if (flag('toldSafe')) {
        await say(O, 'Whale, Gull, Anchor, top to bottom — the safe has not changed its mind since you last asked, Wren. Neither have I.');
      } else {
        setFlag('toldSafe');
        await say(O, 'The safe remembers the chart order: Whale, Gull, Anchor. Read the chart on the vault wall if the marks slip your mind — then turn the rings top to bottom.');
      }
      continue;
    }
    if (pick === 'sluice') {
      if (flag('toldSluice')) {
        await say(O, 'Oil, then muscle. The wheel is old, not complicated. And light the stair lantern while you are down there — the Moth counts every light.');
      } else {
        setFlag('toldSluice');
        await say(O, 'The sluice wheel rusted shut in the flood of ’09. Oil first, then muscle. There’s a flask in the boathouse — you’ll want the lamp lit to find anything in there.');
      }
      continue;
    }
    if (pick === 'rings') {
      if (flag('toldRings')) {
        await say(O, 'Whale, Gull, Anchor, left to right — and the crow is still collecting bright things. Some facts are load-bearing, Wren.');
      } else {
        setFlag('toldRings');
        await say(O, 'The star rings on the roof turn to the same order as the safe — Whale, Gull, Anchor, left to right. But the hatch cover must come off first; the mechanism sleeps under it. And mind the crow. She collects bright things.');
      }
      continue;
    }
    if (pick === 'lanterns') {
      await odessaLanternConversation();
      continue;
    }
    if (pick === 'tea') {
      take('tea'); S.memories.tea = true; sfx.pickup();
      await sayLines([
        [O, 'Tea. In a flood. Wren, you impossible child — thank you.'],
        [W, 'Strong enough to stand a spoon in.'],
        [O, 'Then it’s proper tea. Now go and mend my lens.'],
      ]);
      done();
      continue;
    }
    if (pick === 'miso') {
      await say(O, 'She came in purring like a kettle. Whatever you fed her, she has forgiven the rain. Cats remember kindness longer than archivists do.');
      continue;
    }
    if (pick === 'ribbon') {
      if (flag('ribbonFlown')) {
        await sayLines([
          [O, 'I saw it from the window — red as a shout over the roof. The old sailors flew those when the wind turned for home.'],
          [W, 'The storm glass is clearing, too.'],
          [O, 'Then the glass and the ribbon agree, and so do I. Bring her home, Wren.'],
        ]);
      } else {
        await say(O, 'A signal ribbon, from the sail loft. Tie it to the weather vane on the roof — when the wind turns for home, the ribbon says so before the glass does. Ilya watches for red, always has.');
      }
      continue;
    }
    if (pick === 'moth') {
      if (flag('toldMoth')) {
        await say(O, 'Thirty years I have watched her lights swing in that fog. She has never once been lost — only, occasionally, dramatic. Bring her home, Wren.');
      } else {
        setFlag('toldMoth');
        await say(O, 'The Moth has run the dawn crossing for thirty years. Captain Ilya steers by our light and our bell both. Give her either one tonight, and she’ll thread the fog like a needle.');
      }
      continue;
    }
  }
  hideDialogue();
  done();
}

function odessaGreeting() {
  if (S.ending) return 'It is done, then. Come — the dock, before the light goes ordinary.';
  if (flag('lensDone') && S.memories.lanterns) return 'Whole. I can see it in your face before I see it in your hands — and three lanterns burning besides. Up the tower with it, Wren. The Moth will find us by your light as much as by the tower’s.';
  if (flag('lensDone')) return 'Whole. I can see it in your face before I see it in your hands. Up the tower with it, Wren.';
  if (S.memories.lanterns) return 'Three lanterns burning, and the hall looks almost cheerful. The Moth will find us by your light as much as by the tower’s. What else?';
  if (flag('safeOpen')) return 'One shard found. The night is young and the water is rude. What else?';
  if (flag('knowsShards')) return 'Safe, stair, boat. Mind the water on the stair — it bites ankles.';
  return 'Wren. Thank the tide you’re here. The tower lens is in pieces and the Moth is out in that fog.';
}

// ---------------- endings ----------------
async function endingChoice() {
  const pick = await showChoice('The lens is whole, the lamp is lit',
    'Below, the fog hides the reef and the Moth’s lights swing in it, searching. The tower offers two voices: the great fog bell, which the fog carries far, or the signal light, which cuts it clean. How does she come home?',
    'Ring the fog bell', 'Kindle the signal light');
  S.ending = pick === 'a' ? 'bell' : 'light';
  if (S.ending === 'bell') {
    sfx.bell(); setTimeout(() => sfx.bell(), 1400);
    await sayLines([
      [W, 'Then hear this, Ilya.'],
      [W, 'The bell rolls out over the water, slow and enormous. Somewhere in the fog, the Moth answers with her horn — once, twice — and turns toward the sound.'],
    ]);
  } else {
    sfx.horn();
    await sayLines([
      [W, 'There. Follow that home.'],
      [W, 'The lens gathers the lamplight and throws it out over the fog in one bright road. Far off, the Moth’s lights steady, and swing onto the line.'],
    ]);
  }
  hooks.toast(S.ending === 'bell' ? '🔔 The bell speaks for the harbor' : '💡 The light cuts the fog');
  hideDialogue();
  done();
}

export async function dawnSequence() {
  sfx.horn();
  const lines = [
    [O, S.ending === 'bell'
      ? 'I heard the bell from the hall. The whole harbor heard it. Ilya says the Moth steered by ear like a bat.'
      : 'Your light reached the hall windows before the dawn did. Ilya says it was like a road laid on the water.'],
  ];
  if (S.choice === 'maps') {
    lines.push([O, 'And the charts are dry, every one. Forty years of coastlines, saved because you told an old woman what mattered.']);
  } else {
    lines.push([O, 'The lower charts took water — I saved the logbook and the oldest sheet. A coastline can be redrawn, Wren. You taught the archive that tonight.']);
  }
  if (S.memories.tea) lines.push([O, 'I drank your tea standing in the flood. Best cup of the year. I shall deny saying so.']);
  if (S.memories.fedCat) lines.push([O, 'Miso has adopted you, by the way. There is no appeal process.']);
  if (S.memories.readLog) lines.push([W, 'The log said the lens broke once before, in ’09. It said: “someone always mends it.”']);
  if (S.memories.ribbon) lines.push([O, 'And Ilya has your red ribbon on the mast, Wren. He says the wind turned the moment it flew. Sailors. Sentimental as archivists, every one.']);
  const side = dawnSidequestLines();
  for (const line of side.dialogue) lines.push(line);
  lines.push([O, 'The Moth is in. The light is yours now, cartographer. Draw tonight’s coast the way it deserves.']);
  await sayLines(lines);
  const stars = starCount();
  const paragraphs = [
    S.ending === 'bell'
      ? 'The fog bell rang until the Moth’s hull kissed the dock, and Captain Ilya swore afterward that the sound had a shape, like a hand held out in the dark.'
      : 'The signal light swept the fog until the Moth slid out of it, blinking, with every passenger on deck watching the tower.',
    S.choice === 'maps'
      ? 'Because you asked Odessa to save the charts, the archive kept forty years of coastlines dry — and she never let you forget that you chose paper over comfort.'
      : 'Because you asked Odessa to keep the lamps lit, your way stayed bright all night; the soaked charts were redrawn over the winter, together, from memory and stubbornness.',
  ];
  if (S.memories.tea) paragraphs.push('Odessa kept the teacup. It sits on the map table still, holding pencils.');
  if (S.memories.fedCat) paragraphs.push('Miso slept through the unloading on a coil of rope, fat and unbothered, as is her right.');
  if (S.memories.ribbon) paragraphs.push('The red ribbon still flies from the Moth’s mast. Ilya refuses to take it down; he says the wind knows the way home now, and so does he.');
  if (stars === 5) paragraphs.push('And in your satchel: five brass stars, every one the archive hid. Odessa pretended not to be impressed. She was.');
  else if (stars > 0) paragraphs.push(`In your satchel, ${stars} brass star${stars === 1 ? '' : 's'} — the archive hides five, for apprentices who look twice.`);
  for (const p of side.paragraphs) paragraphs.push(p);
  paragraphs.push('The lens turns on, every night after. Some nights, Wren swears it hums.');
  showEnding(S.ending === 'bell' ? 'Dawn — the Bell Ending' : 'Dawn — the Light Ending', paragraphs);
  S.done = true;
  done();
}

// ---------------- interactions ----------------
export async function interact(scene, id, item) {
  const key = `${scene}:${id}`;
  const itemRefusal = item ? ITEM_REFUSALS[`${item}:${id}`] : null;
  if (itemRefusal) { await refuse(itemRefusal); return; }

  // hidden brass stars, one per room
  if (id.startsWith('star_')) {
    const room = id.slice(5);
    if (!S.stars[room]) {
      S.stars[room] = true; sfx.star();
      hooks.toast(`★ Brass star found (${starCount()}/5)`);
      await say(W, starCount() === 5
        ? 'The fifth brass star. The archive hid them for apprentices who look twice — Odessa is going to pretend not to care.'
        : 'A brass star, tucked where only a second look finds it. The archive hides five of these.');
      hideDialogue(); done();
    }
    return;
  }

  // the night's optional kindnesses live in sidequests.js
  if (await interactSidequest(scene, id, item)) return;

  switch (key) {
    // ---------- HALL ----------
    case 'hall:table': {
      if (!has('copperkey') && !flag('drawerOpen')) {
        give('copperkey'); sfx.pickup();
        await say(W, 'The copper archive key. Odessa leaves it on the map table so the night shift can always find it. Tonight, that’s me.');
      } else {
        await say(W, 'The great chart of the coast, weighted with shells. The reef outside is drawn in red, the way warnings should be.');
      }
      break;
    }
    case 'hall:drawer': {
      if (flag('drawerOpen')) { await say(W, 'Storm supplies: spare candles, twine, and the smell of camphor. I have what I need.'); break; }
      if (item === 'copperkey' || has('copperkey')) {
        setFlag('drawerOpen'); give('matches'); give('fish'); sfx.unlock();
        await say(W, 'Matches — dry, thank the tide — and a dried fish. Odessa stocks this drawer like a lifeboat.');
      } else {
        await refuse('Locked. The drawer wants the copper key, which is… on the map table, probably. It always is.');
        return;
      }
      break;
    }
    case 'hall:odessa': await odessaConversation(); return;
    case 'hall:stove': {
      if (has('tea')) { await say(W, 'The kettle sings softly. One cup is enough; Odessa runs on principle and strong tea.'); break; }
      if (S.memories.tea) { await say(W, 'The kettle rests. Odessa is still glowing slightly.'); break; }
      give('tea'); setFlag('teaMade'); sfx.pickup();
      await say(W, 'Tea, strong enough to stand a spoon in. Odessa has hauled charts through worse nights than this; the least I can do is keep her warm.');
      break;
    }
    case 'hall:miso': {
      if (item === 'fish' || (has('fish') && !S.memories.fedCat)) {
        take('fish'); S.memories.fedCat = true; sfx.meow();
        await sayLines([
          [W, 'Here, Miso. Payment for services rendered.'],
          ['MISO', 'Mrrp. (The fish is accepted. The night is forgiven. You may proceed.)'],
        ]);
      } else if (S.memories.fedCat) {
        sfx.meow();
        await say(W, 'Miso purrs like a small engine. Somewhere in this building, a brass star glints a little brighter for the fed and the kind.');
      } else {
        sfx.meow();
        await say(W, 'Miso regards the flood, the storm, and me, in ascending order of disappointment. She would like a fish. She is always clear about this.');
      }
      break;
    }
    case 'hall:window': {
      await say(W, 'Rain, fog, and far out — two small lights, swinging. The Moth is feeling her way along the reef. She needs the tower, and the tower needs its lens.');
      break;
    }
    case 'hall:stormglass': {
      if (flag('ribbonFlown')) {
        await say(W, 'The storm glass is clearing from the top down — the blow is spending itself. The ribbon on the vane said so first. The glass agrees, with dignity.');
      } else if (has('ribbon')) {
        await say(W, 'Cloudy still, but the cloud is lifting at the edges. Odessa’s note under the glass: “When it clears, fly red.” I have the red. The vane is on the roof.');
      } else if (!S.memories.stormGlass) {
        S.memories.stormGlass = true;
        await sayLines([
          [W, 'Odessa’s storm glass — cloudy as harbor water. Her note beneath it, in pencil: “Cloudy: the blow holds. Clearing: fly red, and the wind comes home.”'],
          [W, 'Fly red. There’s a coil of red signal ribbon somewhere in this building, I’d bet my satchel. The boathouse sail loft, most likely.'],
        ]);
      } else {
        await say(W, 'Still cloudy. “Clearing: fly red.” A red ribbon, a weather vane, and a wind that comes home. The sail loft in the boathouse keeps ribbons.');
      }
      break;
    }
    case 'hall:doorStair': hooks.gotoScene('stair'); return;
    case 'hall:doorVault': hooks.gotoScene('vault'); return;
    case 'hall:doorBoat': hooks.gotoScene('boathouse'); return;
    case 'hall:ladder': hooks.gotoScene('observatory'); return;

    // ---------- VAULT ----------
    case 'vault:chartwall': {
      if (!flag('chartRead')) {
        setFlag('chartRead'); give('chart'); sfx.pickup();
        await say(W, 'Odessa’s master chart. Three marks along the safe route home: the Whale, the Gull, the Anchor — in that order. She always said the safe remembers what the chart teaches.');
      } else {
        await say(W, 'Whale, Gull, Anchor. The order the safe remembers, and the star rings too, if Odessa’s notes are right.');
      }
      break;
    }
    case 'vault:safe0': case 'vault:safe1': case 'vault:safe2': {
      if (flag('safeOpen')) { await say(W, 'The safe stands open. It has given up its secret and seems relieved.'); break; }
      const r = Number(id.slice(4));
      S.dials[r] = (S.dials[r] + 1) % 3; sfx.dial(); hooks.refresh();
      if (S.dials[0] === 0 && S.dials[1] === 1 && S.dials[2] === 2) {
        setFlag('safeOpen'); sfx.unlock(); setTimeout(() => sfx.chime(), 150);
        await say(W, 'Whale, Gull, Anchor — the rings settle, and something deep in the safe sighs and lets go. Inside: a lens shard, and the brass frame it belongs to.');
      }
      break;
    }
    case 'vault:safe': {
      if (flag('safeOpen') && !flag('tookSafe')) {
        setFlag('tookSafe'); give('shard1'); give('frame'); sfx.pickup();
        await say(W, 'Lens shard one, and the brass frame. Two more shards and the lens remembers its shape.');
      } else if (flag('safeOpen')) {
        await say(W, 'Empty now, except for a smell of iron and old paper.');
      } else {
        await say(W, 'Three rings, each bearing a chart mark. The safe wants them in the chart’s order, top to bottom. Click a ring to turn it.');
      }
      break;
    }
    case 'vault:logdesk': {
      if (!S.memories.readLog) {
        S.memories.readLog = true;
        await say(W, 'The flood log, in Odessa’s hand: “1909. Lens broke in the great blow. Mended by lamplight before dawn. Note: someone always mends it. That is the whole of the law.”');
      } else {
        await say(W, '“Someone always mends it.” Tonight the someone is me.');
      }
      break;
    }
    case 'vault:doorHall': hooks.gotoScene('hall'); return;

    // ---------- STAIR ----------
    case 'stair:wheel': {
      if (flag('drained')) { await say(W, 'The sluice wheel rests at last. Below, the stair drips and gleams.'); break; }
      if (item === 'oil' || (has('oil') && !flag('wheelOiled'))) {
        take('oil'); setFlag('wheelOiled'); sfx.creak();
        await say(W, 'Oil along the axle, oil on the teeth. The wheel considers the matter… and gives, a quarter-turn. Now turn it properly.');
      } else if (flag('wheelOiled')) {
        setFlag('drained'); sfx.water(); setTimeout(() => sfx.splash(), 400);
        await say(W, 'The sluice opens with a groan, and the stair exhales its flood back into the harbor. The drowned cabinet stands clear of the water at last.');
      } else {
        await refuse('The sluice wheel is rusted fast — it will not move for muscle alone. Rust fears one thing: oil. Odessa keeps a flask in the boathouse.');
        return;
      }
      break;
    }
    case 'stair:cabinet': {
      if (!flag('drained')) {
        await refuse('The cabinet is under a foot of harbor. Whatever it holds — and Odessa swears a lens shard slid in there — waits until the stair is drained.');
        return;
      }
      if (flag('cabinetOpen')) { await say(W, 'The cabinet drips quietly. It kept its treasures dry enough.'); break; }
      if (item === 'copperkey' || has('copperkey')) {
        setFlag('cabinetOpen'); give('shard2'); give('wrench'); sfx.unlock();
        await say(W, 'The copper key turns. Inside: lens shard two, cold as a coin from a well — and a good heavy wrench. The roof hatch will want this.');
      } else {
        await refuse('Locked, and the lock is the archive’s own. The copper key would do it.');
        return;
      }
      break;
    }
    case 'stair:water': {
      await say(W, flag('drained')
        ? 'Puddles and dripping stone. The stair smells of salt and old iron.'
        : 'Black water over the lower steps, moving like something asleep. The cabinet is down there, holding its breath.');
      break;
    }
    case 'stair:doorHall': hooks.gotoScene('hall'); return;

    // ---------- BOATHOUSE ----------
    case 'boathouse:lamp': {
      if (flag('lampLit')) { await say(W, 'The storm lamp burns steady. The boathouse looks almost kind by its light.'); break; }
      if (item === 'matches' || has('matches')) {
        setFlag('lampLit'); sfx.match();
        await say(W, 'The match flares, the wick catches — and the boathouse steps out of the dark: the Patience, her cabin, and a shelf of useful things.');
      } else {
        await refuse('Too dark to search by feel, and the lamp wants a flame. The hall drawer keeps storm matches.');
        return;
      }
      break;
    }
    case 'boathouse:shelf': {
      if (!flag('lampLit')) { await refuse('Shapes in the dark. One of them might be the oil flask, but I am not searching a boathouse by touch. Light first.'); return; }
      if (has('oil') || flag('wheelOiled')) { await say(W, 'Twine, tar, a tin of nails. The oil flask has done its work.'); break; }
      give('oil'); sfx.pickup();
      await say(W, 'The oil flask. Lamp oil, and good for rust besides — the sluice wheel is about to have a better night.');
      break;
    }
    case 'boathouse:cabin': {
      if (!flag('lampLit')) { await refuse('The cabin is a dark mouth. Whatever rolled in there during the blow, I need light to find it.'); return; }
      if (flag('tookCabin')) { await say(W, 'Rope, a folded sail, and a tin cup. The shard was the treasure here.'); break; }
      setFlag('tookCabin'); give('shard3'); sfx.pickup();
      await say(W, 'Under the folded sail, wrapped in sailcloth by somebody careful: lens shard three. Two shards and a frame… one more, and the lens is whole.');
      break;
    }
    case 'boathouse:boat': {
      if (item === 'matches') { await refuse('Absolutely not. The Patience has survived thirty years of harbor weather; she will not be retired by arson.'); return; }
      await say(W, 'The Patience. She has carried charts, cats, and once — Odessa swears — a piano. Tonight she carries the third shard’s secret, in her cabin.');
      break;
    }
    case 'boathouse:loft': {
      if (!flag('lampLit')) { await refuse('The sail loft is a dark shelf above a dark boat. Something red might be up there — or something with eight legs. Light first.'); return; }
      if (flag('ribbonFlown')) { await say(W, 'Folded sails and honest dust. The ribbon is where it belongs now — flying over the roof, saying the wind has turned.'); break; }
      if (has('ribbon')) { await say(W, 'Folded sails, spare canvas, and the smell of tar. The ribbon is already in my satchel, waiting for a vane.'); break; }
      give('ribbon'); setFlag('tookRibbon'); sfx.pickup();
      await say(W, 'Under the folded sails: a coil of red signal ribbon, bright as a shout. “When it clears, fly red.” The weather vane on the observatory roof is bare — and Ilya watches for red.');
      break;
    }
    case 'boathouse:doorHall': hooks.gotoScene('hall'); return;

    // ---------- OBSERVATORY ----------
    case 'observatory:hatch': {
      if (flag('hatchOpen')) { await say(W, 'The hatch stands open to the rain. Under it, the ring mechanism ticks like a clock deciding something.'); break; }
      if (item === 'wrench' || has('wrench')) {
        setFlag('hatchOpen'); sfx.creak(); setTimeout(() => sfx.unlock(), 200);
        await say(W, 'The wrench argues with the hatch bolts, and wins. Under the cover: the star-ring mechanism, oiled and patient, waiting for its order.');
      } else {
        await refuse('The hatch cover is bolted down with years of weather. It wants a wrench — the drowned cabinet on the stair keeps one, Odessa says.');
        return;
      }
      break;
    }
    case 'observatory:ring0': case 'observatory:ring1': case 'observatory:ring2': {
      if (!flag('hatchOpen')) {
        await refuse('The rings turn a fraction and stop — their mechanism sleeps under the bolted hatch cover. Wrench first, then stars.');
        return;
      }
      if (flag('ringsSet')) { await say(W, 'Whale, Gull, Anchor. The rings hold their order like a held breath.'); break; }
      const r = Number(id.slice(4));
      S.rings[r] = (S.rings[r] + 1) % 3; sfx.dial(); hooks.refresh();
      if (S.rings[0] === 0 && S.rings[1] === 1 && S.rings[2] === 2) {
        setFlag('ringsSet'); sfx.chime(); setTimeout(() => sfx.crow(), 250);
        await say(W, 'Whale, Gull, Anchor — the rings lock with a sound like a small bell. On the rail, the crow caws once and drops something bright. The tower key. She was keeping it.');
      }
      break;
    }
    case 'observatory:vane': {
      if (flag('ribbonFlown')) {
        await say(W, 'The red ribbon streams over the roof, snapping in a wind that has decided to come home. Below, in the hall, the storm glass is clearing. The Moth will see red before she sees the shore.');
        break;
      }
      if (item === 'ribbon' || has('ribbon')) {
        take('ribbon'); setFlag('ribbonFlown'); S.memories.ribbon = true;
        sfx.chime(); setTimeout(() => sfx.crow(), 300);
        hooks.toast('✦ The storm ribbon flies — the wind has turned for home');
        await sayLines([
          [W, 'Up you go. Knot, loop, and — fly.'],
          [W, 'The ribbon catches the wind and streams out over the roof, red against the rain. Somewhere below, a storm glass begins to clear. On the rail, the crow caws once, in approval or in envy.'],
        ]);
        break;
      }
      await say(W, 'The weather vane, bare and turning. Sailors tie red signal ribbons to vanes like this when the wind turns for home — Odessa’s storm glass said as much. The boathouse sail loft keeps ribbons.');
      break;
    }
    case 'observatory:crow': {
      if (flag('ringsSet') && !has('towerkey') && !flag('towerOpen')) {
        give('towerkey'); sfx.crow(); setTimeout(() => sfx.pickup(), 150);
        await say(W, 'The tower key, dropped at my feet with enormous dignity. Thank you, madam. The archive owes you a fish. (Miso has been notified of the debt.)');
      } else if (flag('ribbonFlown')) {
        sfx.crow();
        await say(W, 'The crow watches the red ribbon stream and caws, once, like a harbor master approving a flag. Ceremony, indeed.');
      } else if (flag('ringsSet')) {
        sfx.crow();
        await say(W, 'The crow regards me the way Odessa does: fondly, and with reservations.');
      } else {
        sfx.crow();
        await say(W, 'A crow on the rail, with something bright in her beak. She is not surrendering it for conversation. The star rings, perhaps — crows respect ceremony.');
      }
      break;
    }
    case 'observatory:doorDown': hooks.gotoScene('hall'); return;
    case 'observatory:doorTower': {
      if (flag('towerOpen')) { hooks.gotoScene('tower'); return; }
      if (item === 'towerkey' || has('towerkey')) {
        setFlag('towerOpen'); sfx.unlock();
        await say(W, 'The tower key turns like it was oiled yesterday. Up, then — the bracket, the lamp, the bell, and the whole fog waiting.');
        hideDialogue(); hooks.gotoScene('tower'); done(); return;
      }
      await refuse('The tower door is locked, and its key is not in the archive’s keeping — a crow has it, up here on the roof. The star rings may persuade her.');
      return;
    }

    // ---------- TOWER ----------
    case 'tower:bracket': {
      if (flag('lensFitted')) { await say(W, 'The lens sits in its bracket, whole and bright. It hums very faintly when the lamp is lit.'); break; }
      if (item === 'lens' || has('lens')) {
        take('lens'); setFlag('lensFitted'); sfx.chime();
        await say(W, 'The lens settles into the bracket like it never left. Now the lamp — give it fire, and the tower can speak.');
      } else if (has('lenshalf') || has('lensmid')) {
        await refuse('Not yet — the lens is still missing glass. Seat every shard in the frame first; the fog deserves a whole light.');
        return;
      } else {
        await refuse('The empty bracket, waiting. It wants the signal lens — three shards in a brass frame, mended by hand.');
        return;
      }
      break;
    }
    case 'tower:lamp': {
      if (S.ending) { await say(W, 'The lamp burns on, steady as a held note.'); break; }
      if (!flag('lensFitted')) {
        await refuse('Lighting the lamp behind an empty bracket would only warm the fog. Fit the lens first.');
        return;
      }
      if (flag('towerLampLit')) { await endingChoice(); return; }
      if (item === 'matches' || has('matches')) {
        setFlag('towerLampLit'); sfx.match(); hooks.refresh();
        await say(W, 'The lamp catches. The lens gathers the flame and holds it, bright and ready. Now — how does the Moth come home?');
        hideDialogue();
        await endingChoice();
        return;
      }
      await refuse('The lamp wants a match. The storm matches from the hall drawer will do.');
      return;
    }
    case 'tower:bell': {
      if (S.ending === 'bell') {
        sfx.bell();
        await say(W, 'The bell rolls out again, just because it can. Somewhere below, the Moth is already safe — but a harbor may celebrate.');
        break;
      }
      if (flag('lensFitted') && flag('towerLampLit') && !S.ending) { await endingChoice(); return; }
      await refuse('The fog bell, silent and enormous. Ring it when the tower is ready to speak — lens fitted, lamp lit — and the whole fog will listen.');
      return;
    }
    case 'tower:doorWalkway': hooks.gotoScene('observatory'); return;
    case 'tower:dockpath': {
      if (S.ending) { hooks.gotoScene('dock'); return; }
      await refuse('The dock path leads down to an empty berth. The Moth is still out in the fog. The tower first, Wren.');
      return;
    }

    // ---------- DOCK ----------
    case 'dock:odessa': {
      if (S.memories.lanterns) {
        await say(O, 'Cartographer. The Moth is in, the lens is lit, and your lanterns are still burning. Draw tonight’s coast the way it deserves — I shall be watching over your shoulder, as is traditional.');
      } else {
        await say(O, 'Cartographer. The Moth is in, the lens is lit, and the archive stands. Draw tonight’s coast the way it deserves — I shall be watching over your shoulder, as is traditional.');
      }
      break;
    }
    case 'dock:miso': {
      sfx.meow();
      await say(W, 'Miso has claimed a coil of rope and the moral high ground. Both are hers by right of conquest.');
      break;
    }
    case 'dock:moth': {
      sfx.horn();
      await say(W, 'The Moth, safe at her berth, smelling of tar and tea. Captain Ilya is already telling the story wrong, and better.');
      break;
    }
    case 'dock:crates': {
      await say(W, 'Crates of charts, rope, and somebody’s piano, again. The harbor resumes its ancient business of being impossible to summarize.');
      break;
    }
    default: {
      await say(W, 'Nothing answers there — yet.');
      break;
    }
  }
  hideDialogue();
  done();
}
