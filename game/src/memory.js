// memory.js — what the ferrymen remember. Bram and Sela are written as
// functions of Wren's history, so they answer differently because of it:
// what she touched first, whether she petted or fed Miso, whether she
// read the timetable, and whether the fire was lit before she was asked.
// Their topic menus grow and change as the crossing advances, and Wren's
// instant reaction lines live here too — the first breath of every click.

/** Record the very first thing Wren did; Bram will have noticed. */
export function noteFirstAction(state, hotspotId) {
  if (state.firstAction === null) state.firstAction = hotspotId;
}

/** A one-breath reaction the instant a hotspot is clicked, before the walk. */
export function reactionLineFor(state, hotspotId) {
  switch (hotspotId) {
    case "bell": return state.ropeTied ? "The bell. Three tolls." : "The bell — let me look.";
    case "brazier": return state.fireLit ? "Still burning. Good." : "The brazier. Cold as ever.";
    case "woodpile": return "Bram's woodpile. He won't mind.";
    case "barrel": return "The fish barrel. For Miso.";
    case "board": return "The timetable. Rules in writing.";
    case "cat": return state.fedCat ? "Miso. My superior officer." : "Miso. Careful now.";
    case "bram": return "Bram. Let me ask him.";
    case "gangplank": return "Aboard, then. Mind the step.";
    case "lamp": return state.lampStage === "lit" ? "Burning steady. Good." : "The bow lamp. Keeper's work.";
    case "sela": return "Sela. Mind the rules.";
    case "rag": return "A sail rag. That'll do.";
    case "oilcan": return "The oil can. Promising slosh.";
    case "cleat": return "The mooring cleat.";
    case "tiller": return "The tiller. Nearly time.";
    case "gangplank-back": return "Back to the pier a moment.";
    case "cabin": return "Sela's cabin door.";
    case "moon": return "The moon. Doing its best.";
    case "farshore": return "The far shore. Waiting.";
    default: return "Let me look.";
  }
}

/* ------------------------------------------------- Bram, who remembers */

export function bramGreetingLines(state) {
  if (state.departed) return [{ speaker: "Bram", text: "Mind the step on the far side, girl." }];
  if (state.boatDocked) {
    if (state.lampStage === "lit" && !state.mooringFree) {
      return [{ speaker: "Bram", text: "Lamp's lit — I can see her from here. Slacken your cleat, Wren, and I'll free my end." }];
    }
    if (state.mooringFree) {
      return [{ speaker: "Bram", text: "All free this side. The tiller is yours, girl. Take her out slow and sure." }];
    }
    return [{ speaker: "Bram", text: "Boat's here, lamp's dark. Sela's aboard minding her rules — go and be minded by them." }];
  }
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
    // He noticed what she did first. He always notices.
    if (state.firstAction === "bell") {
      lines.push({ speaker: "Bram", text: "You went straight to the bell, I saw. Sharp eyes. Your mother had those." });
    } else if (state.firstAction === "cat") {
      lines.push({ speaker: "Bram", text: "Miso first, before the bell, before me. The cat has judged you and found you acceptable." });
    } else if (state.firstAction === "board") {
      lines.push({ speaker: "Bram", text: "Read the timetable before ringing anything. Rules first. Sela would approve of you." });
    } else if (state.firstAction === "woodpile" || state.firstAction === "brazier") {
      lines.push({ speaker: "Bram", text: "Straight to the firewood, eh? You had the whole evening planned before I opened my mouth." });
    } else if (state.firstAction === "barrel") {
      lines.push({ speaker: "Bram", text: "The fish barrel first. Diplomacy before engineering. Miso will remember that. So will I." });
    }
    if (state.sawRope && state.firstAction !== "bell") {
      lines.push({ speaker: "Bram", text: "You've seen the rope, then. Frayed clean through, poor old thing." });
    }
    if (state.fireLit) {
      lines.push({ speaker: "Bram", text: "And you've lit my brazier before I even asked. Warmth first, then knots — somebody taught you right." });
    }
    if (state.readBoard && state.firstAction !== "board") {
      lines.push({ speaker: "Bram", text: "'Bell thrice, then wait.' You've read it. Forty years, and the rule has never changed." });
    }
    lines.push({ speaker: "Bram", text: "No bell, no boat in this fog. That's the rule, and the river keeps it." });
    return lines;
  }
  if (state.fireLit) {
    return [{ speaker: "Bram", text: "That fire of yours is doing its work. Give my hands a moment by it, then ask me about the rope." }];
  }
  if (state.fedCat) {
    return [{ speaker: "Bram", text: "You fed Miso. She follows Sela's rules about people: feeders may be trusted with lamps. Remember that aboard." }];
  }
  if (state.pettedCat) {
    return [{ speaker: "Bram", text: "Miso let you scratch her ear? She bites everyone else on this pier. The cat has judged you and found you acceptable." }];
  }
  return [{ speaker: "Bram", text: "Still cold, still rope-less, still fog. A fine evening we're having, Wren." }];
}

/** Topics Bram will discuss right now — the menu grows with the crossing. */
export function bramTopicsFor(state) {
  if (state.boatDocked) {
    const topics = [
      { id: "lamp", label: "Ask about the bow lamp" },
      { id: "mooring", label: "Ask about the mooring" },
    ];
    if (state.fedCat) topics.push({ id: "miso-verdict", label: "Ask about Miso's verdict" });
    topics.push({ id: "leave", label: "Leave him be" });
    return topics;
  }
  const topics = [
    { id: "bell", label: "Ask about the bell" },
    { id: "fog", label: "Ask about the fog" },
    { id: "cat", label: "Ask about Miso the cat" },
  ];
  if (state.readBoard) topics.push({ id: "timetable", label: "Quote the timetable at him" });
  if (state.fedCat) topics.push({ id: "miso-verdict", label: "Ask about Miso's verdict" });
  if (state.handsWarm && !state.ropeTied) {
    topics.push({ id: "knot", label: "Ask Bram to tie the rope" });
  }
  topics.push({ id: "leave", label: "Leave him be" });
  return topics;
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
    const lines = [
      { speaker: "Bram", text: "Fog like this, the boat steers by ear. Three tolls, spaced slow, and she finds the pier blind." },
    ];
    if (state.readBoard) {
      lines.push({ speaker: "Wren", text: "'Bell thrice, then wait.' The spacing matters, doesn't it? Not just the count." });
      lines.push({ speaker: "Bram", text: "It does. Ring them rushed and she hears panic. Ring them slow and she hears a pier. You read carefully, girl." });
    }
    lines.push({ speaker: "Bram", text: "Your mother rang that bell the night you were born, did I ever tell you? Brought the midwife across through worse than this." });
    return lines;
  }
  if (topic === "timetable") {
    return [
      { speaker: "Wren", text: "'In fog: bell thrice, then wait. The boat always answers.' Who wrote that, Bram?" },
      { speaker: "Bram", text: "Sela. Forty years ago, in handwriting like a keel being laid. She writes the rules; the river enforces them." },
      { speaker: "Bram", text: "There's small print under it about the bow lamp. Read it when the boat's in. It matters on the far side of the bell." },
    ];
  }
  if (topic === "cat") {
    if (state.fedCat) {
      return [{ speaker: "Bram", text: "Fed, she is. In twelve years Miso has purred for me twice, and once was a mistake. For you she does diplomacy." }];
    }
    if (state.pettedCat) {
      return [{ speaker: "Bram", text: "Miso purrs for you. In twelve years she's purred for me twice, and once was a mistake." }];
    }
    return [{ speaker: "Bram", text: "Miso runs this pier; I merely work here. Mind her ears — she keeps grudges. And she keeps Sela's rules about people." }];
  }
  if (topic === "miso-verdict") {
    return [
      { speaker: "Bram", text: "Miso's verdict is simple: feeders may be trusted. Sela trusts the cat's judgement over her own, and hers is good." },
      { speaker: "Bram", text: "Aboard, that will count for something. Keep it in mind when you meet the lamp-keeper." },
    ];
  }
  if (topic === "lamp") {
    if (state.lampStage === "lit") return [{ speaker: "Bram", text: "Lit and lovely. The far shore can see her now. Mind the mooring next." }];
    return [
      { speaker: "Bram", text: "The bow lamp: clean glass, then oil, then a spark. Keeper's order, Sela's rules." },
      { speaker: "Bram", text: "She's aboard. She'll watch you do it, and she will have opinions about the order." },
    ];
  }
  if (topic === "mooring") {
    if (state.mooringFree) return [{ speaker: "Bram", text: "Free both ends. Nothing holds her but your nerve. Tiller, girl." }];
    if (state.lampStage === "lit") return [{ speaker: "Bram", text: "Slacken your cleat aboard and I'll free the bollard here. Two ends, one rope, no heroics." }];
    return [{ speaker: "Bram", text: "Lamp first, Wren. I won't free a boat into fog she cannot light her way through. Neither would Sela." }];
  }
  if (topic === "knot") {
    return [
      { speaker: "Bram", text: "There. Fisherman's knot, same as my father taught me. It'll hold till spring." },
      { speaker: "Bram", text: "Now ring her, Wren. Three tolls, slow and sure — and listen between them. The river answers in the gaps." },
    ];
  }
  return [{ speaker: "Bram", text: "Hm." }];
}

export function bramFarewellLines() {
  return [{ speaker: "Bram", text: "Go on, then. I'll be here. The pier and I are in a long-term arrangement." }];
}

/* ------------------------------------------------- Sela, who keeps rules */

export function selaGreetingLines(state) {
  if (state.departed) return [{ speaker: "Sela", text: "Steady on the tiller, Wren. The far shore is nearly ours." }];
  if (state.lampStage === "lit") {
    return [{ speaker: "Sela", text: "The lamp burns, the fog minds its manners. Now the mooring, then the tiller. In order." }];
  }
  if (!state.metSela) {
    const lines = [
      { speaker: "Sela", text: "Wren. Bram's apprentice. I heard the bell — slow and sure. Who taught you the spacing?" },
      { speaker: "Wren", text: "The timetable. And Bram. And forty years of crossings, apparently." },
    ];
    if (state.fedCat) {
      lines.push({ speaker: "Sela", text: "And Miso smells of dried fish and approval. She trusts feeders, and I trust her judgement over my own." });
      lines.push({ speaker: "Sela", text: "The bow lamp is sooted black. Clean it, and the oil is yours — I keep it by the mast, but for Miso's feeder, I will fetch it myself." });
    } else if (state.pettedCat) {
      lines.push({ speaker: "Sela", text: "Miso let you near her ears. A beginning. Feeders she trusts with more, but beginnings count." });
      lines.push({ speaker: "Sela", text: "The bow lamp is sooted black. Clean glass first, then oil — the can is by the mast — then a spark. In order." });
    } else {
      lines.push({ speaker: "Sela", text: "Miso has no report on you, which from Miso is practically a character reference." });
      lines.push({ speaker: "Sela", text: "The bow lamp is sooted black. Clean glass first, then oil — the can is by the mast — then a spark. In order." });
    }
    lines.push({ speaker: "Sela", text: "No lamp, no crossing. The far shore steers by that light as surely as we steered by your bell." });
    return lines;
  }
  if (state.lampStage === "oiled") {
    return [{ speaker: "Sela", text: "Clean, oiled, trimmed. One spark, Wren. Yours, I believe." }];
  }
  if (state.lampStage === "clean") {
    return [{ speaker: "Sela", text: "The glass is honest now. Oil next — by the mast, where stores belong." }];
  }
  return [{ speaker: "Sela", text: "The lamp, Wren. Soot first. A flame behind black glass is just a rumour of light." }];
}

/** Topics Sela will discuss right now — her menu follows the lamp's state. */
export function selaTopicsFor(state) {
  const topics = [];
  if (state.lampStage !== "lit") topics.push({ id: "lamp", label: "Ask about the lamp" });
  if (state.fedCat && !state.hasOilCan && !state.oilCanTaken) {
    topics.push({ id: "oil", label: "Ask Sela for the lamp oil" });
  }
  topics.push({ id: "miso", label: "Ask about Miso" });
  topics.push({ id: "crossing", label: "Ask about the crossing" });
  if (state.lampStage === "lit" && !state.mooringFree) {
    topics.push({ id: "casting-off", label: "Ask about casting off" });
  }
  topics.push({ id: "leave", label: "Leave her be" });
  return topics;
}

export function selaTopicLines(topic, state) {
  if (topic === "lamp") {
    if (state.lampStage === "clean") return [{ speaker: "Sela", text: "Clean glass, dry reservoir. Oil by the mast, then your flint. The order is the whole of the law." }];
    if (state.lampStage === "oiled") return [{ speaker: "Sela", text: "Everything waits on one spark now. Strike it like you mean the whole river to see." }];
    return [
      { speaker: "Sela", text: "Soot is just old light, stuck. A sail rag takes it off — there's one on the rail, stiff as a sermon." },
      { speaker: "Sela", text: "Clean, then oil, then spark. Try to light it dirty and it will smoke, sulk, and teach you the order itself." },
    ];
  }
  if (topic === "oil") {
    return [
      { speaker: "Sela", text: "For Miso's feeder, gladly. Here — mind the spout, it has opinions." },
      { speaker: "Wren", text: "Thank you. Miso sends her regards. And her verdict, apparently." },
    ];
  }
  if (topic === "miso") {
    if (state.fedCat) return [{ speaker: "Sela", text: "Miso trusts feeders with lamps. It is her one rule, and in twelve years it has never been wrong." }];
    if (state.pettedCat) return [{ speaker: "Sela", text: "She let you scratch her ear. That is her second rule: the gentle may approach. Feeders, she trusts further." }];
    return [{ speaker: "Sela", text: "Miso keeps the pier and judges its people. Bram pretends otherwise, which is how you know it's true." }];
  }
  if (topic === "crossing") {
    return [
      { speaker: "Sela", text: "Forty years I have kept this lamp. The bell brings the boat to the pier; the lamp takes her home." },
      { speaker: "Sela", text: "Your mother understood the sequence. Warmth, knots, bells, light. Everything in its order, and the river behaves." },
    ];
  }
  if (topic === "casting-off") {
    return [{ speaker: "Sela", text: "Slacken the cleat, Bram frees his end, then the tiller. Two ends of one rope, Wren. No heroics, in order." }];
  }
  return [{ speaker: "Sela", text: "Hm." }];
}

export function selaFarewellLines() {
  return [{ speaker: "Sela", text: "Go on, then. The lamp and I will keep our watch." }];
}

/* ------------------------------------------------------------------ hints */

export function hintLineFor(state) {
  if (state.departed) return "The ferry is crossing. Mind the tiller and enjoy the lights.";
  if (state.scene === "deck") {
    if (state.mooringFree) return "Mooring free, lamp lit. Take the tiller and cast off.";
    if (state.lampStage === "lit") return "The lamp burns. Slacken the mooring cleat — Bram frees his end.";
    if (state.lampStage === "oiled") return "Clean and oiled. Strike the flint on the bow lamp.";
    if (state.lampStage === "clean") return "The glass is clean. It wants oil — Sela's can by the mast.";
    if (state.hasRag) return "Use the sail rag on the bow lamp. Soot first, always.";
    return "The bow lamp is sooted black. A sail rag hangs on the rail.";
  }
  if (state.boatDocked) return "The ferry is here. Take the gangplank aboard — Sela and her lamp are waiting.";
  if (state.ropeTied) return "Ring the bell three times. Slow and sure, and listen between the tolls.";
  if (state.handsWarm) return "Bram's hands are warm. Ask him about the rope.";
  if (state.fireLit) return "The fire is lit. Talk to Bram — his hands need a moment by it.";
  if (state.hasKindling) return "Use the flint striker on the brazier.";
  if (state.metBram || state.sawRope) return "The brazier needs dry kindling. Bram's woodpile is right there.";
  return "Talk to Bram, and look at the bell. The pier will tell you the rest.";
}
