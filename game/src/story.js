// Story: the three causal puzzle chains, the epilogue's farewells, two
// hidden discoveries, and every refusal the night gives when the order is
// wrong. interact() applies state changes and returns presentation beats
// (dialogue, sound, animation, scene changes) for the main loop to play.
// Puzzles are solved from the story, never by trying every object on every
// other: warmth → knot → bell; cloth → oil → flame; rinse → clean lens →
// wick → oil → carried flame.

import { giveItem, takeItem, noteFirstTouch } from './state.js';
import { bramFirstTalk, selaFirstTalk, epilogueFarewells } from './memory.js';

const say = (lines) => ({ say: lines });
const sfx = (name) => ({ sfx: name });
const anim = (name) => ({ anim: name });
const pose = (name) => ({ pose: name });

export function reactionFor(state, hotspotId) {
  const f = state.flags;
  const table = {
    brazier: f.fireLit ? 'Warmth first.' : 'Cold iron. It wants kindling.',
    woodpile: 'Dry sticks. Good.',
    barrel: 'Fish. Miso will have opinions.',
    board: 'Small print. My favourite kind.',
    cat: 'Miso. The smallest official.',
    bell: 'Three tolls. No more, no less.',
    bram: 'Bram remembers everything.',
    gangplank: 'Aboard, then.',
    reeds: 'Something glints there…',
    'gangplank-back': 'Back to the jetty.',
    sela: 'Sela keeps the lamps.',
    rag: 'Sailcloth. Useful.',
    crate: 'Let’s see what’s kept here.',
    cleat: 'The last rope.',
    lamp: 'The ferry’s eye.',
    tiller: 'Into the dark water.',
    gull: 'A passenger, apparently.',
    rainbarrel: 'Clean rainwater.',
    board2: 'The other end of the crossing.',
    niche: 'A flame the wind can’t reach.',
    beacon: 'It must burn before we dock.',
    miso: 'She decided about me.',
    ferry: 'Her lamp answers the beam.',
    'bram-voice': 'Bram, across the water.',
  };
  return table[hotspotId] ?? '…';
}

export function interact(state, hotspotId, itemId) {
  noteFirstTouch(state, hotspotId);
  if (state.act === 1) return interactJetty(state, hotspotId, itemId);
  if (state.act === 2) return interactDeck(state, hotspotId, itemId);
  if (state.act === 3) return interactShore(state, hotspotId, itemId);
  return interactEpilogue(state, hotspotId, itemId);
}

function interactJetty(state, id, itemId) {
  const f = state.flags;
  if (id === 'reeds') {
    if (!f.bottleFound) {
      f.bottleFound = true;
      return [pose('take'), sfx('chime'), anim('sparkle'), say([
        ['Narration', 'In the reeds where the water turns: a corked bottle, green glass, and inside it a folded note in careful pencil.'],
        ['Wren', '“For whoever rings third — the river keeps its promises. E.” …Third. That’s me, tonight.'],
      ])];
    }
    return [say([['Wren', 'The reeds keep their counsel now. The bottle’s promise is mine to carry.']])];
  }
  if (id === 'barrel') {
    if (!f.hasFish && !f.catFed) {
      f.hasFish = true; giveItem(state, 'fish');
      return [pose('take'), say([['Wren', 'A dried fish, stiff as a bookmark. Someone on this jetty runs a protection racket, and she has whiskers.']])];
    }
    return [say([['Wren', 'Salt, twine, and the memory of fish. Miso has audited this barrel already.']])];
  }
  if (id === 'woodpile') {
    if (!f.hasKindling && !f.kindlingLaid && !f.fireLit) {
      f.hasKindling = true; giveItem(state, 'kindling');
      return [pose('take'), say([['Wren', 'Dry kindling under the tarp, tied with twine. Bram keeps his promises dry.']])];
    }
    return [say([['Wren', 'More sticks than tonight needs. The brazier only asks for a beginning.']])];
  }
  if (id === 'brazier') {
    if (f.fireLit) {
      if (!f.handsWarm) {
        f.handsWarm = true;
        return [pose('warm'), sfx('crackle'), say([
          ['Narration', 'You hold your hands to the flame until the numbness lets go, finger by finger.'],
          ['Bram', 'There she is. Warm hands. Now my knot, Wren — then the bell can have its three.'],
        ])];
      }
      return [pose('warm'), say([['Wren', 'Warm hands, steady heart. The order of operations is a kind of spell.']])];
    }
    if (!f.kindlingLaid) {
      if (f.hasKindling || itemId === 'kindling') {
        f.kindlingLaid = true; f.hasKindling = false; takeItem(state, 'kindling');
        return [pose('use'), say([['Wren', 'Kindling laid like a little roof, air underneath. Now the flint can do its one trick.']])];
      }
      return [say([['Wren', 'Cold iron and old ash. A spark needs something to land on — the kindling pile, under its tarp.']])];
    }
    f.fireLit = true;
    f.litBeforeAsked = !f.bramAskedWarm;
    return [pose('use'), sfx('spark'), sfx('flare'), anim('flare'), say([
      ['Narration', 'The flint bites, the kindling breathes, and the brazier takes the flame like it was only ever waiting.'],
      f.litBeforeAsked
        ? ['Bram', 'Lit before I even asked. Impatient hands, Wren. We’ll see about the heart.']
        : ['Bram', 'There’s the warmth. Hands in, Wren — then the knot, then the bell.'],
    ])];
  }
  if (id === 'bell') {
    if (f.tolls >= 3) return [say([['Wren', 'Three tolls given. A fourth would be showing off, and the river charges extra.']])];
    if (!f.handsWarm) {
      return [say([['Wren', 'My fingers are numb stiff — the rope would slide right through them. Warm hands first: the brazier, then Bram’s knot.']])];
    }
    if (!f.knotTied) {
      return [say([['Wren', 'The bell rope hangs loose in its guide. Bram’s knot first, or the third toll frays it through. He’s right there — ask him.']])];
    }
    f.tolls += 1;
    const beats = [pose('use'), sfx('bell'), anim('toll')];
    if (f.tolls === 1) beats.push(say([['Narration', 'The first toll goes out over the water, and the fog takes one careful step back.']]));
    if (f.tolls === 2) beats.push(say([['Narration', 'The second toll. Far across the river, a small light answers — the ferry, listening.']]));
    if (f.tolls === 3) {
      f.ferryHere = true;
      beats.push(sfx('horn'), say([
        ['Narration', 'The third toll — and a horn answers out of the thinning fog. The ferry slides in, lanterns swaying, gangplank down.'],
        ['Bram', 'Aboard with you, Wren. Sela’s waiting on deck, and her lamp wants waking.'],
      ]));
    }
    return beats;
  }
  if (id === 'cat') {
    if ((itemId === 'fish' || f.hasFish) && !f.catFed) {
      f.catFed = true; f.hasFish = false; takeItem(state, 'fish');
      return [pose('use'), sfx('purr'), say([
        ['Narration', 'Miso takes the dried fish with enormous dignity, then stares pointedly across the river — at the dark far shore, where a beacon should be.'],
        ['Wren', 'Noted, official. Something over there needs lighting.'],
      ])];
    }
    f.catPetted = true;
    return [pose('use'), sfx('purr'), say([['Narration', f.catFed ? 'Miso permits the pat. Papers stamped, accounts settled.' : 'Miso permits one pat, then looks at your empty hand with professional disappointment.']])];
  }
  if (id === 'board') {
    const first = !f.readBoard;
    f.readBoard = true;
    return [say([
      ['Narration', '“LAST CROSSING 23:40. Three tolls in fog. Warm hands, sound knot.” And in the small print: “Far-shore beacon must burn before docking.”'],
      ['Wren', first ? 'The beacon. So the crossing has a third act, and it’s dark.' : '23:40. Small print and all. We’re going to make it.'],
    ])];
  }
  if (id === 'bram') {
    const beats = [];
    if (!f.bramMet) { f.bramMet = true; beats.push(say(bramFirstTalk(state))); }
    beats.push({ topics: 'bram' });
    return beats;
  }
  if (id === 'gangplank') {
    f.boarded = true;
    return [sfx('creak'), { goto: 2 }, say([['Narration', 'The gangplank flexes, the deck takes your weight, and the jetty lets go of you — politely, the way shores do.']])];
  }
  return [say([['Wren', 'Nothing answers there.']])];
}

function interactDeck(state, id, itemId) {
  const f = state.flags;
  if (id === 'gull') {
    if (!f.gullMet) {
      f.gullMet = true;
      return [sfx('gull'), say([
        ['Narration', 'A gull is riding the mast like it paid for the crossing. It regards you the way harbourmasters regard weather.'],
        ['Wren', 'Evening. I’ll be doing the actual work, then.'],
      ])];
    }
    return [sfx('gull'), say([['Wren', 'The gull has filed its opinion and gone back to sleep. Management.']])];
  }
  if (id === 'gangplank-back') {
    return [sfx('creak'), { goto: 1 }, say([['Narration', 'Back to the jetty. The fog is thinner than it was; the night is keeping its side of the bargain.']])];
  }
  if (id === 'rag') {
    f.hasRag = true; giveItem(state, 'rag');
    return [pose('take'), say([['Wren', 'Sailcloth rag, stiff with salt. For soot, spills, and second chances.']])];
  }
  if (id === 'crate') {
    if (!f.hasOil && !f.selaGaveOil) {
      f.hasOil = true; giveItem(state, 'oilcan');
      return [pose('take'), say([['Wren', 'Sela’s spare oil can, labelled in pencil: “enough for two lights.” She plans like the river behaves.']])];
    }
    return [say([['Wren', 'Twine, spare wicks, a tin of screws. Everything labelled. Sela runs a tidy apocalypse.']])];
  }
  if (id === 'lamp') {
    if (f.lampLit) return [say([['Wren', 'The bow lamp burns steady, and the fog keeps a respectful distance from its light.']])];
    if (!f.lampWiped) {
      if (f.hasRag || itemId === 'rag') {
        f.lampWiped = true; f.ragOily = true;
        return [pose('use'), say([['Narration', 'You work the sailcloth over the glass until the soot gives up and the lamp can see again. The rag comes away black and oily.']])];
      }
      return [say([['Wren', 'Soot thick as felt on the glass. Light it now and it would only smoke at me. A cloth first — there’s a rag on the rail.']])];
    }
    if (!f.lampOiled) {
      if (f.hasOil || itemId === 'oilcan') {
        f.lampOiled = true;
        return [pose('use'), sfx('splash'), say([['Narration', 'Oil into the reservoir, slow and careful. The wick drinks and darkens.']])];
      }
      return [say([['Wren', 'Clean glass, dry wick. Sparks would die on it. Oil — Sela keeps a can, in her crate or her keeping.']])];
    }
    f.lampLit = true;
    return [pose('use'), sfx('spark'), sfx('flare'), anim('flare'), say([
      ['Narration', 'The flint speaks, the wick answers, and the bow lamp blooms into a small, steady sun.'],
      ['Sela', 'There she is. Now the mooring cleat, Wren — Bram’s waiting to mirror you from the shore.'],
    ])];
  }
  if (id === 'cleat') {
    if (!f.lampLit) {
      return [say([['Wren', 'Cast off into fog with a dark bow? Bram would swim after us just to scold me. The lamp first.']])];
    }
    if (!f.cleatLoose) {
      f.cleatLoose = true;
      return [pose('use'), sfx('creak'), say([
        ['Narration', 'You lift the mooring line free — and across the water, Bram lifts his end in the same motion, like the rope taught them both.'],
        ['Bram', '“All yours, Wren! Mind the tiller — she pulls left when she’s happy!”'],
      ])];
    }
    return [say([['Wren', 'The cleat is empty and the line is coiled. Nothing holds us but habit.']])];
  }
  if (id === 'tiller') {
    if (!f.cleatLoose) {
      return [say([['Wren', 'The tiller moves, but the mooring line still holds us to the shore. The cleat, Wren. The cleat.']])];
    }
    f.departed = true; f.arrived = true;
    state.chaptersUnlocked = Math.max(state.chaptersUnlocked, 3);
    return [pose('use'), sfx('splash'), anim('crossing'), { goto: 3 }, say([
      ['Narration', 'The ferry leans into the current. Jetty lights shrink, far-shore windows grow — and above them, the dark shoulder of the beacon.'],
      ['Sela', 'We can’t dock blind, Wren. The beacon’s yours to wake. I’ll hold us off the shallows.'],
    ])];
  }
  if (id === 'sela') {
    const beats = [];
    if (!f.selaMet) { f.selaMet = true; beats.push(say(selaFirstTalk(state))); }
    beats.push({ topics: 'sela' });
    return beats;
  }
  return [say([['Wren', 'Nothing answers there.']])];
}

function interactShore(state, id, itemId) {
  const f = state.flags;
  if (id === 'rainbarrel') {
    if (f.hasRag && f.ragOily && !f.ragRinsed) {
      f.ragRinsed = true; f.ragOily = false;
      return [pose('use'), sfx('splash'), say([['Narration', 'You rinse the sailcloth in clean rainwater until the oil lets go. Now it can clean instead of smear.']])];
    }
    return [say([['Wren', 'Rainwater, clear as glass. For rinsing, mostly — and for remembering that clean is a verb.']])];
  }
  if (id === 'crate') {
    if (!f.crateOpened) {
      f.crateOpened = true; f.hasWick = true; giveItem(state, 'wick');
      return [pose('take'), say([
        ['Wren', 'A fresh beacon wick, still smelling of cedar. And underneath — a wrapped parcel, addressed in careful pencil: “S.”'],
      ])];
    }
    if (!f.hasParcel && !f.parcelReturned) {
      f.hasParcel = true; giveItem(state, 'parcel');
      return [pose('take'), say([['Wren', 'The parcel, then. Someone posts parcels to a lighthouse, and someone should carry it the last few steps.']])];
    }
    return [say([['Wren', 'Twine, a spare hinge, three patient screws. The crate has given what it had.']])];
  }
  if (id === 'board2') {
    return [say([
      ['Narration', '“FAR SHORE. Last arrival 23:40. Beacon must burn before docking.” Someone has underlined “must” three times.'],
      ['Wren', f.readBoard ? '23:40, both ends agree. We’re early, for once — if I can wake this light.' : 'So that’s the rule at this end too. The beacon, then.'],
    ])];
  }
  if (id === 'niche') {
    if (!f.lanternLit) {
      f.lanternLit = true; giveItem(state, 'lantern');
      return [pose('use'), sfx('spark'), sfx('flare'), say([
        ['Narration', 'In the shelter of the niche, the storm lantern takes the spark and holds it. A flame you can carry through wind.'],
      ])];
    }
    return [say([['Wren', 'The niche keeps its small shelter ready. Every lighthouse should have a place where fire can begin.']])];
  }
  if (id === 'beacon') {
    if (f.beaconLit) return [say([['Wren', 'The beam turns, patient as a clock hand, and the river below it knows the way home.']])];
    if (!f.lensClean) {
      if (f.hasRag || itemId === 'rag') {
        if (f.ragOily) {
          return [say([['Wren', 'An oily rag on salt crust — I’d only smear the lens into a worse blindness. Rinse the rag first: the rain barrel, by the steps.']])];
        }
        f.lensClean = true;
        return [pose('use'), say([['Narration', 'Clean cloth, salt crust, slow circles. The great lens clears until you can see the ferry’s lamp doubled in it.']])];
      }
      return [say([['Wren', 'Salt crust over the whole lens. A light behind this would guide no one. I need a clean cloth — my rag, once it’s rinsed.']])];
    }
    if (!f.wickFitted) {
      if (f.hasWick || itemId === 'wick') {
        f.wickFitted = true; f.hasWick = false; takeItem(state, 'wick');
        return [pose('use'), say([['Narration', 'Out with the charred stub, in with the fresh wick. It stands straight, like it’s listening.']])];
      }
      return [say([['Wren', 'The wick is a charred stub — it would smoke and sulk. The shore crate keeps spares, Sela said.']])];
    }
    if (!f.beaconOiled) {
      if (f.hasOil || itemId === 'oilcan') {
        f.beaconOiled = true;
        return [pose('use'), sfx('splash'), say([['Narration', 'The last of the oil, poured slow. “Enough for two lights,” Sela’s pencil said. She was right.']])];
      }
      return [say([['Wren', 'Clean lens, fresh wick, empty reservoir. The oil can — it has to be enough. It was labelled enough.']])];
    }
    if (!f.lanternLit) {
      return [pose('use'), sfx('spark'), say([['Wren', 'The wind off the water snatches every spark before it lands. I need a sheltered flame to carry up — the lantern niche, by the steps.']])];
    }
    f.beaconLit = true;
    f.epilogue = true;
    state.chaptersUnlocked = Math.max(state.chaptersUnlocked, 4);
    return [pose('use'), sfx('flare'), sfx('beacon'), anim('beam'), say([
      ['Narration', 'You touch the carried flame to the wick — and the beacon wakes all at once, throwing its beam across the water in a slow, astonished sweep.'],
      ['Sela', 'There she is! Bring her in, Wren — home water, home light!'],
    ]), { goto: 4 }, say([
      ['Narration', 'The ferry sighs against the far jetty and takes on her night passengers: nobody, and everybody’s promises. In a moment she’ll cast off again — but first, the farewells.'],
    ])];
  }
  if (id === 'miso') {
    return [pose('use'), sfx('purr'), say([['Narration', 'Miso sits on the beacon steps like she lit it herself, and permits one pat — the crossing tax, paid in full.']])];
  }
  if (id === 'sela') {
    const beats = [];
    if (!f.selaShoreMet) { f.selaShoreMet = true; beats.push(say(selaFirstTalk(state))); }
    beats.push({ topics: 'sela' });
    return beats;
  }
  return [say([['Wren', 'Nothing answers there.']])];
}

// The epilogue: no puzzle, only goodbyes. Hearing the ferry's farewell arms
// the ending; watching her go plays it. Every farewell recycles a memory.
function interactEpilogue(state, id) {
  const f = state.flags;
  const farewells = epilogueFarewells(state);
  if (id === 'sela') {
    const beats = [];
    if (!f.heardSelaFarewell) {
      f.heardSelaFarewell = true;
      beats.push(say([['Narration', farewells.sela]]));
    }
    beats.push({ topics: 'sela' });
    return beats;
  }
  if (id === 'bram-voice') {
    if (!f.heardBramFarewell) {
      f.heardBramFarewell = true;
      return [sfx('horn'), say([
        ['Narration', 'You cup your hands and call across the water. A pause — then Bram’s voice comes back over the river, faint and pleased.'],
        ['Bram', farewells.bram],
      ])];
    }
    return [say([['Wren', 'Bram’s brazier burns small and steady across the water. He’ll keep it lit until the ferry’s home. He always does.']])];
  }
  if (id === 'miso') {
    f.heardMisoFarewell = true;
    return [pose('use'), sfx('purr'), say([['Narration', farewells.miso]])];
  }
  if (id === 'beacon') {
    return [say([['Wren', 'The beam turns, and every time it passes the ferry, her lamp answers — pulse for pulse, promise for promise.']])];
  }
  if (id === 'ferry') {
    if (!f.ferryFarewell) {
      f.ferryFarewell = true;
      return [sfx('horn'), say([
        ['Narration', 'The ferry casts off into the lit water. Her lamp brightens each time the beacon’s beam sweeps past, like the two lights are keeping time together.'],
        ['Sela', 'There she goes. Both ends of the river, lit. That’s the whole job, Wren — that was always the whole job.'],
        ['Wren', 'Warmth, rope, bell…'],
        ['Sela', '…light, and home. Watch her a moment more, then let her go.'],
      ])];
    }
    f.ferryGone = true;
    return [anim('depart'), say([
      ['Narration', farewells.miso],
      ['Narration', 'The ferry’s lamp shrinks to a point, answers the beam one last time, and is gone into the home water.'],
    ]), { ending: true }];
  }
  return [say([['Wren', 'Nothing answers there.']])];
}
