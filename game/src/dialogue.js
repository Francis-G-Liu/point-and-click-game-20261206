// dialogue.js — the conversation engine and every spoken line of the game.
// Bram's lines are written as small functions of the game state, so he can
// remember what Wren has already done (seen the rope, lit the fire, petted
// the cat) and answer differently because of it.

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
    this.chipEl.className = line.speaker === "Bram" ? "bram" : line.speaker === "· · ·" ? "narrator" : "";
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
  if (state.ropeTied) {
    return [{ speaker: "Wren", text: "Bram's knot holds fast. The bell is ready — three tolls, the old signal." }];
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

export function examineBoardLines() {
  return [
    { speaker: "· · ·", text: "FERRY TIMETABLE — Last crossing at moonrise. In fog: bell thrice, then wait. The boat always answers." },
    { speaker: "Wren", text: "'Bell thrice, then wait.' Forty years of crossings, and the rule has never changed." },
  ];
}

export function examineCatLines(state) {
  if (state.pettedCat) {
    return [{ speaker: "Wren", text: "Miso is asleep again, one paw over her eyes. The pier's true harbourmaster." }];
  }
  return [
    { speaker: "Wren", text: "Miso, the pier cat, asleep on the fish crates. She has seen ten thousand crossings and approved of none." },
    { speaker: "· · ·", text: "You scratch behind her ear. She purrs like a small engine and does not bite. A first." },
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

export function bellRingLines(ringNumber) {
  if (ringNumber === 1) return [{ speaker: "Wren", text: "One. The toll rolls out over the water and the fog swallows it whole." }];
  if (ringNumber === 2) return [{ speaker: "Wren", text: "Two. Somewhere out there, a boat is listening. I hope." }];
  return [
    { speaker: "Wren", text: "Three. That's the signal. Now we wait — the boat always answers." },
    { speaker: "Bram", text: "Hear that, girl? A horn. Forty years, and she has never once kept us waiting." },
  ];
}

export function endingLines() {
  return [
    { speaker: "Bram", text: "There she is. Lantern first, like always." },
    { speaker: "Bram", text: "You did that, Wren. Fire, knot, bell — your mother's order of things. Warmth first, then knots." },
    { speaker: "Wren", text: "Then let's cross, Bram. The far shore is waiting." },
  ];
}

/* ------------------------------------------------- Bram, who remembers */

export function bramGreetingLines(state) {
  if (state.ended) return [{ speaker: "Bram", text: "Mind the step, girl. The planks are slick tonight." }];
  if (state.ropeTied) {
    return [{ speaker: "Bram", text: "Rope's tied and my hands remember their trade. The bell is yours to ring, Wren — three tolls." }];
  }
  if (state.handsWarm) {
    return [{ speaker: "Bram", text: "Feeling's back in my fingers, thanks to your fire. Let me at that rope before the cold changes its mind." }];
  }
  if (!state.metBram) {
    const lines = [
      { speaker: "Bram", text: "Evening, Wren. If you've come for the last ferry, you'll want the bell rung — and there's the rub." },
      { speaker: "Bram", text: "The pull-rope snapped at dusk, and these hands of mine are too numb with cold to tie so much as a shoelace." },
    ];
    if (state.sawRope) {
      lines.push({ speaker: "Bram", text: "You already saw the rope, didn't you. Sharp eyes. Your mother had those." });
    }
    if (state.fireLit) {
      lines.push({ speaker: "Bram", text: "And you've lit my brazier before I even asked. Warmth first, then knots — somebody taught you right." });
    }
    lines.push({ speaker: "Bram", text: "No bell, no boat in this fog. That's the rule, and the river keeps it." });
    return lines;
  }
  if (state.fireLit) {
    return [{ speaker: "Bram", text: "That fire of yours is doing its work. Give my hands a moment by it, then ask me about the rope." }];
  }
  if (state.pettedCat) {
    return [{ speaker: "Bram", text: "Miso let you scratch her ear? She bites everyone else on this pier. The cat has judged you and found you acceptable." }];
  }
  return [{ speaker: "Bram", text: "Still cold, still rope-less, still fog. A fine evening we're having, Wren." }];
}

export function bramTopicLines(topic, state) {
  if (topic === "bell") {
    if (state.ropeTied) return [{ speaker: "Bram", text: "The knot will hold. Ring her three times and keep your ears open." }];
    if (state.handsWarm) return [{ speaker: "Bram", text: "Hands are warm, rope is waiting. Say the word and I'll tie it." }];
    if (state.fireLit) return [{ speaker: "Bram", text: "The fire's lit — now let an old man thaw. Warm hands tie knots; numb ones tie excuses." }];
    return [
      { speaker: "Bram", text: "The rope snapped where it rubs the beam. Forty years of tolling will do that." },
      { speaker: "Bram", text: "It wants a fisherman's knot, tied by hands that can feel. Mine can't — not in this cold." },
    ];
  }
  if (topic === "fog") {
    return [
      { speaker: "Bram", text: "Fog like this, the boat steers by ear. Three tolls, spaced slow, and she finds the pier blind." },
      { speaker: "Bram", text: "Your mother rang that bell the night you were born, did I ever tell you? Brought the midwife across through worse than this." },
    ];
  }
  if (topic === "cat") {
    if (state.pettedCat) {
      return [{ speaker: "Bram", text: "Miso purrs for you. In twelve years she's purred for me twice, and once was a mistake." }];
    }
    return [{ speaker: "Bram", text: "Miso runs this pier; I merely work here. Mind her ears — she keeps grudges." }];
  }
  if (topic === "knot") {
    return [
      { speaker: "Bram", text: "There. Fisherman's knot, same as my father taught me. It'll hold till spring." },
      { speaker: "Bram", text: "Now ring her, Wren. Three tolls, slow and sure." },
    ];
  }
  return [{ speaker: "Bram", text: "Hm." }];
}

export function bramFarewellLines() {
  return [{ speaker: "Bram", text: "Go on, then. I'll be here. The pier and I are in a long-term arrangement." }];
}

export function hintLineFor(state) {
  if (state.ended) return "The ferry is here. Mind the step.";
  if (state.ropeTied) return "Ring the bell three times. Slow and sure.";
  if (state.handsWarm) return "Bram's hands are warm. Ask him about the rope.";
  if (state.fireLit) return "The fire is lit. Talk to Bram — his hands need a moment by it.";
  if (state.hasKindling) return "Use the flint striker on the brazier.";
  if (state.metBram || state.sawRope) return "The brazier needs dry kindling. Bram's woodpile is right there.";
  return "Talk to Bram, and look at the bell. The pier will tell you the rest.";
}
