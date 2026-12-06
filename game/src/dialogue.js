// dialogue.js — the conversation engine and the spoken lines of both acts.
// Lines that depend on what Wren has already done live in memory.js; this
// file holds the engine, the examining lines, and the set-piece speeches
// (the three tolls, the lamp waking, the casting off).

export class DialogueBox {
  constructor(barEl, chipEl, textEl, choiceRowEl) {
    this.barEl = barEl;
    this.chipEl = chipEl;
    this.textEl = textEl;
    this.choiceRowEl = choiceRowEl;
    this.queue = [];
    this.onDone = null;
    this.awaitingChoice = false;
  }

  /** Show a sequence of {speaker, text} lines; call onDone after the last one. */
  sayLines(lines, onDone = null) {
    this.queue = lines.slice();
    this.onDone = onDone;
    this.awaitingChoice = false;
    this.choiceRowEl.replaceChildren();
    this.showNextLine();
  }

  showNextLine() {
    const line = this.queue.shift();
    if (!line) {
      const done = this.onDone;
      this.onDone = null;
      if (done) done();
      return;
    }
    this.chipEl.textContent = line.speaker;
    this.chipEl.className =
      line.speaker === "Bram" ? "bram" :
      line.speaker === "Sela" ? "sela" :
      line.speaker === "· · ·" ? "narrator" : "";
    this.textEl.textContent = line.text;
    this.currentLine = line;
  }

  /** Advance one line. Returns false when a choice is waiting instead. */
  advance() {
    if (this.awaitingChoice) return false;
    if (this.queue.length === 0 && !this.onDone) return false;
    this.showNextLine();
    return true;
  }

  get busy() {
    return this.queue.length > 0 || this.awaitingChoice || this.onDone !== null;
  }

  /** Offer topic buttons; picking one runs its handler and clears the row. */
  offerChoices(choices) {
    this.awaitingChoice = true;
    this.choiceRowEl.replaceChildren();
    choices.forEach((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-button";
      button.textContent = `${index + 1}. ${choice.label}`;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this.awaitingChoice = false;
        this.choiceRowEl.replaceChildren();
        choice.pick();
      });
      this.choiceRowEl.appendChild(button);
    });
  }

  pickChoiceByIndex(index) {
    const button = this.choiceRowEl.children[index];
    if (this.awaitingChoice && button) button.click();
  }
}

/* ------------------------------------------------------------------ lines */

export function wrenOpeningLines() {
  return [
    { speaker: "Wren", text: "The fog is thicker than soup tonight. No bell, no boat — and Bram is just sitting there." },
    { speaker: "Wren", text: "I need that ferry. Let me look around the pier first." },
  ];
}

export function examineBellLines(state) {
  if (state.boatDocked) {
    return [{ speaker: "Wren", text: "The bell has done its work. The boat is here — the rest is lamps and ropes." }];
  }
  if (state.ropeTied) {
    return [{ speaker: "Wren", text: "Bram's knot holds fast. The bell is ready — three tolls, slow and sure." }];
  }
  if (state.sawRope) {
    return [{ speaker: "Wren", text: "The rope is still snapped, ends frayed like old twine. It needs steady hands and a proper knot." }];
  }
  return [
    { speaker: "Wren", text: "The ferry bell. Three tolls tell the boat where the pier is in fog like this." },
    { speaker: "Wren", text: "But the pull-rope has snapped clean through. The ends are frayed — someone with steady hands could knot them." },
  ];
}

export function examineBrazierLines(state) {
  if (state.fireLit) {
    return [{ speaker: "Wren", text: "The brazier crackles away. Even the fog keeps a respectful distance." }];
  }
  if (state.hasKindling) {
    return [{ speaker: "Wren", text: "A cold iron brazier, full of last week's ash. My kindling and flint could wake it up." }];
  }
  return [{ speaker: "Wren", text: "A cold iron brazier. It wants dry kindling before any spark will take." }];
}

export function examineWoodpileLines(state) {
  if (state.hasKindling || state.fireLit) {
    return [{ speaker: "Wren", text: "Bram stacks his firewood like books on a shelf. Neat, dry, and none of it for me to waste." }];
  }
  return [{ speaker: "Wren", text: "Dry kindling, split thin and kept under the tarp. Bram won't mind one bundle — probably." }];
}

export function examineBarrelLines(state) {
  if (state.fedCat) {
    return [{ speaker: "Wren", text: "The fish barrel. Miso has eaten, and the pier's balance of power has shifted." }];
  }
  if (state.hasFish) {
    return [{ speaker: "Wren", text: "More dried fish in the barrel. One bribe at a time — Miso sets the exchange rate." }];
  }
  return [
    { speaker: "Wren", text: "Bram's fish barrel. Dried fish, stiff as little boards, kept for Miso's goodwill." },
    { speaker: "Wren", text: "One fish might buy the harbourmaster's favour. Cats remember who feeds them. So do ferrymen." },
  ];
}

export function takeFishLines() {
  return [{ speaker: "Wren", text: "One dried fish, liberated. Miso, prepare to be negotiated with." }];
}

export function examineBoardLines(state) {
  const lines = [
    { speaker: "· · ·", text: "FERRY TIMETABLE — Last crossing at moonrise. In fog: bell thrice, then wait. The boat always answers." },
  ];
  if (state.boatDocked) {
    lines.push({ speaker: "· · ·", text: "Small print, in a careful hand: NO CROSSING WITHOUT THE BOW LAMP LIT. THE FAR SHORE STEERS BY IT TOO." });
    lines.push({ speaker: "Wren", text: "'No crossing without the bow lamp lit.' Sela's handwriting. She writes rules the way other people lay keels." });
  } else {
    lines.push({ speaker: "Wren", text: "'Bell thrice, then wait.' Forty years of crossings, and the rule has never changed." });
  }
  return lines;
}

export function examineCatLines(state) {
  if (state.fedCat) {
    return [
      { speaker: "Wren", text: "Miso, fed and faintly smug. She has promoted me from 'intruder' to 'staff'." },
    ];
  }
  if (state.pettedCat) {
    return [{ speaker: "Wren", text: "Miso is asleep again, one paw over her eyes. The pier's true harbourmaster." }];
  }
  return [
    { speaker: "Wren", text: "Miso, the pier cat, asleep on the fish crates. She has seen ten thousand crossings and approved of none." },
    { speaker: "· · ·", text: "You scratch behind her ear. She purrs like a small engine and does not bite. A first." },
  ];
}

export function feedCatLines() {
  return [
    { speaker: "· · ·", text: "You lay the dried fish down like an offering. Miso wakes, inspects it, inspects you, and begins to eat with great dignity." },
    { speaker: "Wren", text: "There. Diplomacy. Now — you keep staring at the ferry's lamp, little harbourmaster. What do you know?" },
    { speaker: "· · ·", text: "Miso finishes, licks a paw, and looks pointedly toward the boat. Sela's lamp, her look says. Sela minds who feeds her cat." },
  ];
}

export function examineMoonLines() {
  return [{ speaker: "Wren", text: "A thin moon, doing its best. The fog is winning." }];
}

export function takeKindlingLines() {
  return [
    { speaker: "Wren", text: "One bundle of dry kindling. I'll owe Bram a stack of firewood and an apology." },
  ];
}

export function lightBrazierLines() {
  return [
    { speaker: "Wren", text: "Flint, steel, kindling... there. Come on, little fire. Grow up brave." },
    { speaker: "· · ·", text: "The brazier catches. Warm light spills across the pier, and Bram turns toward it like a plant to the sun." },
  ];
}

/** The three tolls, paced as a small ceremony: each one changes the river. */
export function bellRingLines(ringNumber) {
  if (ringNumber === 1) {
    return [
      { speaker: "Wren", text: "One. The toll rolls out over the water — and the fog, very slightly, steps back." },
    ];
  }
  if (ringNumber === 2) {
    return [
      { speaker: "Wren", text: "Two. There — a lantern, far off, where no lantern was. The boat is listening." },
      { speaker: "Bram", text: "Steady, girl. Slow and sure. She steers by the spacing as much as the sound." },
    ];
  }
  return [
    { speaker: "Wren", text: "Three. That's the signal. Now we wait — the boat always answers." },
    { speaker: "Bram", text: "Hear that? A horn. Forty years, and she has never once kept us waiting." },
  ];
}

export function boatDockedLines() {
  return [
    { speaker: "Bram", text: "There she is. Lantern first, like always. Gangplank's down, Wren — but mind Sela's rules before you cast us off." },
    { speaker: "Wren", text: "The bow lamp. It's dark. No lamp, no crossing — the far shore steers by it too." },
    { speaker: "Bram", text: "I'll mind the pier end of the mooring. The lamp is keeper's work, and Sela is aboard. Go on, then." },
  ];
}

/* ------------------------------------------------------------- Act Two */

export function examineLampLines(state) {
  if (state.lampStage === "lit") {
    return [{ speaker: "Wren", text: "The bow lamp burns steady and gold. Somewhere across the water, the far shore can see us coming." }];
  }
  if (state.lampStage === "oiled") {
    return [{ speaker: "Wren", text: "Clean glass, fresh oil, a trimmed wick. The lamp wants one spark. Mine, specifically." }];
  }
  if (state.lampStage === "clean") {
    return [{ speaker: "Wren", text: "The glass is clear now, but the reservoir is dry as a sermon. It wants oil before any spark." }];
  }
  return [
    { speaker: "Wren", text: "The bow lamp. Its glass is black with soot — light it like this and it would only smoke and sulk." },
    { speaker: "Wren", text: "Clean glass first, then oil, then a spark. Keeper's order. Sela would accept nothing less." },
  ];
}

export function cleanLampLines() {
  return [
    { speaker: "Wren", text: "Sailcloth, elbow, patience... there. The glass gives up its soot like a confession." },
    { speaker: "Sela", text: "Better. A lamp you cannot see through is just a hat for a flame." },
  ];
}

export function oilLampLines() {
  return [
    { speaker: "Wren", text: "Oil in, wick trimmed. The lamp smells of readiness and old brass." },
  ];
}

export function lightLampLines() {
  return [
    { speaker: "Wren", text: "Flint, steel... come on. One spark for the whole river." },
    { speaker: "· · ·", text: "The bow lamp catches with a soft whoosh. Gold light stands up on the deck and walks out over the water." },
    { speaker: "Sela", text: "There she is. Now the far shore knows our name again." },
  ];
}

export function takeRagLines() {
  return [{ speaker: "Wren", text: "A sail rag off the rail. Stiff, tarry, and exactly the tool for a sooted lamp." }];
}

export function takeOilCanLines() {
  return [{ speaker: "Wren", text: "The oil can by the mast. It sloshes, promisingly. Sela keeps her stores where her rules can see them." }];
}

export function examineCabinLines() {
  return [
    { speaker: "Wren", text: "Sela's cabin door. A hand-painted sign: LAMP OIL IS NOT SOUP. Someone learned that the hard way." },
  ];
}

export function examineFarShoreLines(state) {
  if (state.departed) {
    return [{ speaker: "Wren", text: "The far shore, growing window by window. Nearly home, and the fog is losing." }];
  }
  return [{ speaker: "Wren", text: "The far shore: a hill of lit windows, waiting for our lamp to answer theirs." }];
}

export function freeMooringLines() {
  return [
    { speaker: "Wren", text: "Slack on the deck end... Bram! She's free your side?" },
    { speaker: "Bram", text: "Free and coiled, girl! The pier lets go. Take her out — slow and sure, like the bell taught you." },
  ];
}

export function castOffLines() {
  return [
    { speaker: "Wren", text: "Tiller over. Lantern lit, mooring free, bell rung. The whole river, in order." },
    { speaker: "Sela", text: "Warmth first, then knots, then light. Your mother would have approved of the sequence, Wren." },
    { speaker: "· · ·", text: "The ferry slides out of the fog's reach, lamp first, and the far shore grows window by window to meet her." },
  ];
}

export function endingLines() {
  return [
    { speaker: "Bram", text: "Mind the step on the far side, girl. And tell them the bell still works." },
    { speaker: "Wren", text: "I will, Bram. Fire, knot, bell, lamp — the crossing, in order. The far shore is waiting." },
  ];
}
