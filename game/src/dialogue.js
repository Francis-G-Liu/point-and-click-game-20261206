// dialogue.js — the typewriter dialogue engine, Elian's topic tree (he
// remembers the tea, the cat, the logbook), and Noor's opening exchange.

let queue = [];
let current = null;
let shownChars = 0;
let onQueueDone = null;
let speakerEl = null;
let textEl = null;
let topicsEl = null;

export function initDialogue() {
  speakerEl = document.getElementById("speaker");
  textEl = document.getElementById("dialoguetext");
  topicsEl = document.getElementById("topics");
}

export function say(lines, done) {
  queue = lines.slice();
  onQueueDone = done || null;
  nextLine();
}

function nextLine() {
  current = queue.shift() || null;
  shownChars = 0;
  if (!current) {
    if (onQueueDone) {
      const done = onQueueDone;
      onQueueDone = null;
      done();
    }
    return;
  }
  speakerEl.textContent = current.who || "";
  textEl.textContent = "";
}

export function dialogueBusy() {
  return current !== null;
}

// Returns true when the click was consumed by the dialogue.
export function advanceDialogue() {
  if (!current) return false;
  if (shownChars < current.text.length) {
    shownChars = current.text.length;
    textEl.textContent = current.text;
    return true;
  }
  nextLine();
  return true;
}

export function tickDialogue(dt) {
  if (!current) return;
  if (shownChars < current.text.length) {
    shownChars = Math.min(current.text.length, shownChars + dt * 55);
    textEl.textContent = current.text.slice(0, Math.floor(shownChars));
  }
}

export function showTopics(topics, onPick) {
  topicsEl.innerHTML = "";
  for (const topic of topics) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = topic.label;
    btn.dataset.topic = topic.id;
    btn.addEventListener("click", () => {
      hideTopics();
      onPick(topic);
    });
    topicsEl.appendChild(btn);
  }
  topicsEl.hidden = false;
}

export function hideTopics() {
  topicsEl.hidden = true;
  topicsEl.innerHTML = "";
}

export function topicsOpen() {
  return !topicsEl.hidden;
}

export const INTRO_LINES = [
  { who: "Elian", text: "Noor. The clock stopped at eleven forty-seven, and the Petrel is feeling her way in through the fog." },
  { who: "Noor", text: "Then we mend it, Master. The bell will bring her home." },
  { who: "Elian", text: "A cracked cog, a rusted bolt, a frayed rope — the whole stubborn tower. Midnight is her deadline, and ours. Start with my toolbox." },
];

// Elian's topics. He remembers: the tea, the fed cat, the read logbook,
// the turning gears. Each topic answers differently once its memory lands.
export function elianTopics(state) {
  const f = state.flags;
  const topics = [
    {
      id: "clock",
      label: "Why did the clock stop?",
      lines: f.gearsTurning
        ? [
            { who: "Elian", text: "Listen to that. Forty years I've kept this tower, and the gears still sing when they're true." },
            { who: "Noor", text: "Only the bell rope left, Master." },
          ]
        : [
            { who: "Elian", text: "A cog cracked in the gear room — I heard it sing, then silence. The bolt that holds it is rusted fast." },
            { who: "Elian", text: "Oil first, then the wrench. And mind the three dials: the plate above them remembers the order." },
          ],
    },
    {
      id: "petrel",
      label: "Tell me about the Petrel.",
      lines: [
        { who: "Elian", text: "Winter mail, lamp oil, and my sister's letters. Forty winters she's come through this fog, and never once missed the harbor." },
        { who: "Noor", text: "She won't miss it tonight either." },
        { who: "Elian", text: "Not if the tower does its work. Bell or light, she needs one of them by midnight." },
      ],
    },
    {
      id: "hands",
      label: "Your hands are shaking.",
      lines: f.teaGiven
        ? [
            { who: "Elian", text: "Warmer now. Your tea did that. Most people never notice an old man's hands." },
            { who: "Noor", text: "I notice. Now — the tower." },
          ]
        : [
            { who: "Elian", text: "Cold as the harbor, and stiff as the gears. The stove's lit, if a kettle were to find its way there..." },
            { who: "Noor", text: "Tea. Say no more, Master." },
          ],
    },
  ];
  if (f.logbookRead) {
    topics.push({
      id: "logbook",
      label: "The logbook's last page...",
      lines: [
        { who: "Elian", text: "You read it. 'The bell is for the ships. The light is for the ones who wait.' I wrote that the winter your mother kept this tower." },
        { who: "Noor", text: "She wrote the page before it. Her hand, then yours." },
        { who: "Elian", text: "Then tonight, Noor, the next page is yours to write." },
      ],
    });
  }
  if (f.catFed) {
    topics.push({
      id: "pico",
      label: "Pico looks pleased with himself.",
      lines: [
        { who: "Elian", text: "Fed, smug, and already supervising. He'll want a front-row seat at the dawn." },
        { who: "Noor", text: "He's earned it. So have you." },
      ],
    });
  }
  if (f.ropeNew) {
    topics.push({
      id: "rope",
      label: "The rope is new.",
      lines: f.ropeReinforced
        ? [
            { who: "Elian", text: "Wire-bound splice. Careful work, Noor. That rope will outlast us both." },
          ]
        : [
            { who: "Elian", text: "New rope, honest knot. It will hold the night. Now — bell or light, the choice is yours." },
          ],
    });
  }
  topics.push({ id: "leave", label: "Back to work.", lines: [{ who: "Elian", text: "Go on, then. The fog won't wait, and neither will midnight." }] });
  return topics;
}

export function dawnTopics(state) {
  const f = state.flags;
  const topics = [
    {
      id: "dawn",
      label: "We did it, Master.",
      lines: [
        { who: "Elian", text: state.ending === "bell" ? "She heard the bell clear across the water. The whole harbor woke to it." : "She followed your light like a thread. Not a bell struck, and still she came home." },
        { who: "Noor", text: "The clock is ticking again. Listen." },
      ],
    },
  ];
  if (f.logbookRead) {
    topics.push({
      id: "page",
      label: "About the next page...",
      lines: [
        { who: "Elian", text: "Write it tonight, while your hands still remember the rope. That's how the tower keeps us." },
      ],
    });
  }
  topics.push({ id: "leave", label: "Watch the dawn.", lines: [{ who: "Noor", text: "The Petrel is tying up. The mail, the letters — all of it home." }] });
  return topics;
}
