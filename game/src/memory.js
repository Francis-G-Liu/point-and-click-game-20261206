// Memory: what Bram and Sela remember about the player, the topics that
// unlock because of it, the epilogue farewells that pay those memories off
// one last time, and the choice echoes on the ending card. Branches: first
// thing touched, cat fed vs only petted, timetable read, fire lit before
// being asked, the bottle in the reeds — plus Act Three payoffs: Miso the
// stowaway, Sela recalling the fire, Bram's voice across the water. v5
// deepens the conversations a second level (E. and the knot, the logbook,
// Sela's sister) and gives the epilogue's choice two endings: let the
// ferry go, or stay and light the jetty lamp — each with its own last
// lines and its own echo on the card.

const FIRST_TOUCH_LINES = {
  bell: 'Bram: “You went for the bell first. Most people do. The fog makes gamblers of us all.”',
  cat: 'Bram: “Miso first, was it? She’d tell you that was the correct order of business.”',
  board: 'Bram: “Read the timetable first. A planner. The river respects planners, mostly.”',
  woodpile: 'Bram: “Kindling first. Practical hands. I like practical hands on my ferry.”',
  barrel: 'Bram: “The fish barrel first. Either you’re hungry or you’ve met the cat.”',
  brazier: 'Bram: “Straight to the brazier. Cold fingers make honest people of us.”',
};

export function bramFirstTalk(state) {
  const f = state.flags;
  const lines = [
    ['Bram', 'Evening, Wren. Last ferry’s mine, and the fog’s hers. We’ll see who’s more stubborn.'],
  ];
  if (f.firstTouch && FIRST_TOUCH_LINES[f.firstTouch]) {
    lines.push(['Narration', FIRST_TOUCH_LINES[f.firstTouch]]);
  }
  if (!f.fireLit) {
    f.bramAskedWarm = true;
    lines.push(['Bram', 'Before that bell: warm your hands at the brazier, then tie my knot on the bell rope. Numb fingers and a loose rope — that’s how third tolls go wrong.']);
  } else if (!f.handsWarm) {
    lines.push(['Bram', 'Fire’s lit — good. Now warm those hands properly, then the knot.']);
  }
  return lines;
}

export function bramTopics(state) {
  const f = state.flags;
  const topics = [];
  topics.push({
    id: 'ferry', label: 'The last ferry',
    lines: [
      ['Bram', 'Three tolls, Wren. The first tells the river we’re serious. The second tells the fog. The third tells me.'],
      ['Wren', 'And if I ring a fourth?'],
      ['Bram', 'Then you’re showing off, and the river charges extra for that.'],
    ],
  });
  if (f.handsWarm && !f.knotTied) {
    topics.push({
      id: 'knot', label: 'Tie the bell-rope knot',
      lines: [
        ['Bram', 'Warm hands. Good. Now — loop, under, through. The knot that never slips when the rope’s wet.'],
        ['Narration', 'Bram guides your fingers once, then lets go. The knot holds like a promise.'],
      ],
      effect: (s) => { s.flags.knotTied = true; },
      sfx: 'creak',
    });
  }
  if (f.catFed || f.catPetted) {
    topics.push({
      id: 'miso', label: "Ask about Miso's verdict",
      lines: f.catFed
        ? [
          ['Bram', 'Fed her, did you? Then she’s stamped your papers. Miso only rides with people who feed her — remember that on the far shore.'],
          ['Wren', 'She rides the ferry?'],
          ['Bram', 'She rides whoever she’s decided about. There’s a difference, and she knows it.'],
        ]
        : [
          ['Bram', 'A pat and no fish? Miso keeps accounts, Wren. She’ll remember the pat kindly and the empty hand precisely.'],
        ],
    });
  }
  if (f.readBoard) {
    topics.push({
      id: 'timetable', label: 'Quote the timetable',
      lines: [
        ['Wren', '“Last crossing 23:40. Far-shore beacon must burn before docking.” It’s in the small print.'],
        ['Bram', 'Small print’s where the river hides its rules. Sela keeps that beacon — or kept it. It’s gone dark this week.'],
        ['Wren', 'Then someone has to light it from the shore side.'],
        ['Bram', 'Someone with warm hands and a good knot, maybe.'],
      ],
    });
  }
  if (f.bottleFound) {
    topics.push({
      id: 'bottle', label: 'The bottle in the reeds',
      lines: [
        ['Wren', 'There was a bottle in the reeds. Corked, with a note: “For whoever rings third — the river keeps its promises. E.”'],
        ['Bram', '…E. was my sister. Taught me the knot, taught Sela the lamps. She left that the winter she crossed for good.'],
        ['Wren', 'Should I put it back?'],
        ['Bram', 'You rang third, didn’t you? Then it was addressed to you. Keep the promise, Wren. That’s the whole postage.'],
      ],
      effect: (s) => { s.flags.bramBottleTold = true; },
    });
  }
  if (f.bramBottleTold) {
    topics.push({
      id: 'eknot', label: 'E. and the knot',
      lines: [
        ['Wren', 'You said E. taught you the knot. The one on the bell rope?'],
        ['Bram', 'Loop, under, through — her words before they were mine. She tied it blindfold once, to win a bet with the river.'],
        ['Wren', 'Did the river pay up?'],
        ['Bram', 'The river always pays, Wren. It just pays in weather. That winter was the mildest anyone remembers.'],
        ['Bram', 'When you tie it tonight, tie it like she’s watching. She is, in the way that matters.'],
      ],
    });
  }
  topics.push({
    id: 'fog', label: 'The fog',
    lines: f.tolls > 0
      ? [['Bram', `See it thinning? ${f.tolls === 1 ? 'One toll' : 'Two tolls'} in, and the fog’s already losing its nerve.`]]
      : [['Bram', 'Fog like this, the bell does the seeing. Warmth, rope, bell — in that order, always.']],
  });
  return topics;
}

export function selaFirstTalk(state) {
  const f = state.flags;
  const lines = [
    ['Sela', 'Wren. You made the third toll sound like punctuation. I’m Sela — I keep the lamps, both ends of this river.'],
  ];
  if (state.act === 2 && f.catFed && !f.hasOil && !f.selaGaveOil) {
    f.selaGaveOil = true; f.hasOil = true;
    lines.push(['Sela', 'Bram called across that you fed Miso. She only stows away for people who feed her, so — here. My good oil can. Enough for two lights, if you’re careful.']);
  } else if (state.act === 2 && !f.lampLit) {
    lines.push(['Sela', 'The bow lamp’s soot-thick and dry. Cloth, then oil, then flame — in that order, or it just smokes at you.']);
  }
  if (state.act === 3 && f.catFed) {
    lines.push(['Sela', 'Look who stowed away. Miso only sails for people who feed her — she decided about you back on the jetty.']);
  }
  return lines;
}

export function selaTopics(state) {
  const f = state.flags;
  const topics = [];
  if (state.act === 2) {
    topics.push({
      id: 'lamp', label: 'The bow lamp',
      lines: f.lampLit
        ? [['Sela', 'There she burns. A clean glass, a fed wick — the ferry can see her own way now.']]
        : [
          ['Sela', 'Soot first, oil second, flame last. Skip a step and the lamp tells on you — smoke for soot, dead sparks for a dry wick.'],
          ['Wren', 'And the far-shore beacon?'],
          ['Sela', 'Dark since Tuesday. When we land, it’s yours to wake: clean lens, fresh wick, oil, and a flame the wind can’t steal.'],
        ],
    });
    if (f.catFed) {
      topics.push({
        id: 'miso2', label: 'Miso’s decision',
        lines: [['Sela', 'Bram says Miso stamped your papers. Cats are the only honest officials on this river.']],
      });
    }
  }
  if (state.act === 3) {
    topics.push({
      id: 'beacon', label: 'Waking the beacon',
      lines: f.beaconLit
        ? [['Sela', 'She burns. Look at that beam go — the whole river can find its way home tonight.']]
        : [
          ['Sela', 'Salt on the lens, a charred wick, an empty reservoir — and wind that snatches sparks. Clean, wick, oil, then carry a sheltered flame up. In that order.'],
          ['Wren', 'The lantern niche by the steps.'],
          ['Sela', 'Exactly. Light the small flame where the wind can’t reach, then walk it up like it’s something precious. It is.'],
        ],
    });
    topics.push({
      id: 'fire', label: 'Bram’s fire',
      lines: f.litBeforeAsked
        ? [
          ['Sela', 'Bram shouted across the water while you were landing — said you lit his brazier before he’d even asked. “Impatient hands,” he said, “careful heart.”'],
          ['Wren', 'He shouts compliments across rivers?'],
          ['Sela', 'Only the true ones. The rest he saves for face to face.'],
        ]
        : [
          ['Sela', 'Bram shouted across while you were landing — said you warmed your hands, tied his knot, and never once hurried the bell. “Steady,” he said. From Bram, that’s a poem.'],
        ],
    });
    if (f.hasParcel && !f.parcelReturned) {
      topics.push({
        id: 'parcel', label: 'Give Sela the parcel',
        lines: [
          ['Wren', 'This was in the shore crate. Addressed to “S.” — in pencil, very careful.'],
          ['Sela', 'My sister’s handwriting. She posts parcels to a lighthouse… Take this shore token, Wren. For carrying things across.'],
        ],
        effect: (s) => { s.flags.parcelReturned = true; s.inventory = s.inventory.filter((i) => i !== 'parcel'); if (!s.inventory.includes('token')) s.inventory.push('token'); },
        sfx: 'click',
      });
    }
    if (f.parcelReturned) {
      topics.push({
        id: 'sister', label: 'Your sister’s parcels',
        lines: [
          ['Wren', 'What does your sister post to a lighthouse?'],
          ['Sela', 'Tea, mostly. And once, a brass hinge “for whichever door complains loudest.” She labels everything. It runs in the family.'],
          ['Wren', 'And E.? Bram said she taught you the lamps.'],
          ['Sela', 'E. taught us both — him the knot, me the lamps, and my sister the pencil. Some people leave a whole grammar behind them.'],
        ],
      });
    }
    if (f.readLogbook) {
      topics.push({
        id: 'elogbook', label: 'The logbook’s last page',
        lines: f.bottleFound
          ? [
            ['Wren', 'I read the logbook in the memory room. Two handwritings — and the last page is E.’s: “Rang third tonight. The river kept its promise.”'],
            ['Sela', 'Then you’ve read the other half of your bottle. She wrote the note the same night she wrote that line.'],
            ['Wren', 'The bottle was for whoever rang third. The logbook says she did.'],
            ['Sela', 'And now the page after hers is yours, Wren. That’s how this river keeps its books.'],
          ]
          : [
            ['Wren', 'I read the logbook in the memory room. Forty winters, two handwritings, all in pencil.'],
            ['Sela', 'Mine and E.’s. She kept the first twenty years; I’m keeping the rest. Tonight gets a line either way — make it a good one.'],
          ],
      });
    }
  }
  if (state.act === 4) {
    topics.push({
      id: 'bothlights', label: 'Both lights burning',
      lines: [
        ['Sela', 'One light to leave by, one to steer by, one to arrive by. Tonight all three are lit, and I get to just… watch.'],
        ['Wren', 'You could come aboard next time.'],
        ['Sela', 'Somebody has to be the shore, Wren. Tonight, gladly.'],
      ],
    });
    if (f.bottleFound) {
      topics.push({
        id: 'ebottle', label: 'E.’s bottle',
        lines: [
          ['Sela', 'Bram told me you found her bottle. E. taught me the lamps, you know — “a light is a promise you keep twice.”'],
          ['Wren', 'Twice?'],
          ['Sela', 'Once when you light it. Once when you come back to check.'],
        ],
      });
    }
    if (f.lastTaskDone) {
      topics.push({
        id: 'fourthlight', label: 'The fourth light',
        lines: [
          ['Sela', 'Look at that. One to leave by, one to steer by, one to arrive by — and now one to stay by. You’ve added a verse to the litany, Wren.'],
          ['Wren', 'It felt unfinished. The jetty lamp dark while everything else burned.'],
          ['Sela', 'That’s the keeper’s eye. E. had it too. She’d have stayed for exactly that lamp.'],
        ],
      });
    }
  }
  topics.push({
    id: 'river', label: 'The river at night',
    lines: [
      ['Sela', 'People think the crossing is the water. It isn’t. It’s the lights — one to leave by, one to steer by, one to arrive by.'],
      ['Wren', 'Warmth, rope, bell…'],
      ['Sela', '…light, and home. You’ve been learning the litany all night.'],
    ],
  });
  return topics;
}

// The epilogue's three farewells. Each recycles a memory branch, so the
// goodbye a player hears is the goodbye their choices wrote.
export function epilogueFarewells(state) {
  const f = state.flags;
  const bram = f.litBeforeAsked
    ? '“Impatient hands! Careful heart! Same time tomorrow, Wren — try not to light anything before I ask!”'
    : f.firstTouch === 'cat'
      ? '“Miso first! Correct order of business! Same time tomorrow, Wren!”'
      : '“Steady hands, sound knot! Same time tomorrow, Wren!”';
  const sela = f.readBoard
    ? 'Sela: “23:40, small print and all — and we made it. The timetable can keep its rules; we kept ours.”'
    : 'Sela: “You never did read my small print, and you lit the beacon anyway. Some people navigate by heart. It worked.”';
  const miso = f.catFed
    ? 'Miso, from the beacon steps, offers one slow blink — the highest honour her office bestows.'
    : f.catPetted
      ? 'Somewhere across the water, Miso is keeping accounts. The pat is remembered kindly. The fish is still outstanding.'
      : 'Across the water, Miso audits the jetty alone, unimpressed by everyone.';
  return { bram, sela, miso };
}

export function endingTitle(state) {
  return state.flags.endingChoice === 'stay' ? 'The keeper’s dawn' : 'Home water';
}

export function endingLines(state) {
  const f = state.flags;
  const lines = [];
  if (f.endingChoice === 'stay') {
    lines.push('You stayed for one last task, and the jetty lamp took the carried flame like it had only been waiting to be asked.');
    lines.push('Four lights on the home water now: one to leave by, one to steer by, one to arrive by, and one to stay by — and the dawn came up over all of them while you watched.');
  } else {
    lines.push('The beacon turns its slow beam over home water, and the ferry’s lamp answers it, pulse for pulse, until both are small.');
  }
  if (f.parcelReturned) lines.push('In your pocket, a brass shore token: proof that carrying things across is its own kind of light.');
  if (f.bottleFound) lines.push('And in your other pocket, a corked bottle’s promise, kept: the river keeps its promises, and so, tonight, did you.');
  if (f.readLogbook) lines.push('In the memory room, the logbook’s newest page dries in pencil: your line, under E.’s, in the keeping of the river.');
  lines.push(f.endingChoice === 'stay'
    ? 'Warmth. Rope. Bell. Light. Home. Stay.'
    : 'Warmth. Rope. Bell. Light. Home.');
  return lines;
}

// The ending card's choice echoes: one line per remembered choice, so the
// player sees their own night handed back to them.
export function choiceEchoes(state) {
  const f = state.flags;
  const echoes = [];
  echoes.push(f.catFed
    ? 'You fed Miso — and she sailed with you, and lit the beacon steps by sitting on them.'
    : f.catPetted
      ? 'You petted Miso but never fed her. She remembers the pat kindly, and the empty hand precisely.'
      : 'You never stopped for Miso. The jetty’s smallest official has filed you under “unreviewed.”');
  echoes.push(f.readBoard
    ? 'You read the small print — so the beacon was never a surprise, only a promise to keep.'
    : 'You never read the small print. The beacon surprised you, and you lit it anyway.');
  echoes.push(f.litBeforeAsked
    ? 'You lit the fire before Bram asked. Impatient hands, careful heart — his words, shouted twice.'
    : 'You warmed your hands, tied the knot, and never hurried the bell. “Steady,” Bram called it. From him, a poem.');
  if (f.parcelReturned) echoes.push('You carried a sister’s parcel the last few steps, and the shore paid you in brass.');
  if (f.readLogbook) echoes.push('You read the keepers’ logbook — forty winters of pencil — and the night added your line to it.');
  echoes.push(f.endingChoice === 'stay'
    ? 'When the ferry was ready to go, you stayed for one last task and lit the jetty lamp. Somebody has to be the shore. Tonight, gladly, it was you.'
    : 'When the ferry was ready to go, you let her go — both ends of the river lit, and the crossing complete.');
  return echoes;
}
