// dialogue.js — the typewriter conversation engine: lines that arrive letter
// by letter, topic buttons Odessa answers from memory, and the two-choice
// panel the night turns on.

const box = () => document.getElementById('dialogue');
const speakerEl = () => document.getElementById('speaker');
const lineEl = () => document.getElementById('line');
const topicsEl = () => document.getElementById('topics');

let typing = null;      // interval id while letters arrive
let fullText = '';
let resolveLine = null; // resolves the current say() promise
let busy = false;

export function dialogueBusy() { return busy; }

function finishTyping() {
  if (typing) { clearInterval(typing); typing = null; }
  lineEl().textContent = fullText;
}

export function advanceDialogue() {
  if (!busy) return false;
  if (typing) { finishTyping(); return true; }
  const done = resolveLine;
  resolveLine = null;
  if (done) done();
  return true;
}

const SPEAKER_COLORS = {
  WREN: '#9fd8ea', ODESSA: '#d9b8e8', MISO: '#ffb37a',
};

export function say(speaker, text) {
  busy = true;
  box().hidden = false;
  topicsEl().hidden = true;
  speakerEl().textContent = speaker;
  speakerEl().style.color = SPEAKER_COLORS[speaker] || '#c9a45c';
  fullText = text;
  lineEl().textContent = '';
  let i = 0;
  if (typing) clearInterval(typing);
  typing = setInterval(() => {
    i += 2;
    lineEl().textContent = fullText.slice(0, i);
    if (i >= fullText.length) { clearInterval(typing); typing = null; }
  }, 16);
  return new Promise((resolve) => { resolveLine = resolve; });
}

export async function sayLines(lines) {
  for (const [speaker, text] of lines) await say(speaker, text);
  hideDialogue();
}

export function hideDialogue() {
  busy = false;
  if (typing) { clearInterval(typing); typing = null; }
  box().hidden = true;
  topicsEl().hidden = true;
  resolveLine = null;
}

// Show topic buttons under the current line; resolves with the chosen topic id.
export function showTopics(topics) {
  busy = true;
  box().hidden = false;
  const el = topicsEl();
  el.innerHTML = '';
  el.hidden = false;
  return new Promise((resolve) => {
    for (const topic of topics) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = topic.label;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        el.hidden = true;
        resolve(topic.id);
      });
      el.appendChild(btn);
    }
  });
}

// The two-choice panel: resolves 'a' or 'b'.
export function showChoice(title, text, aLabel, bLabel) {
  const panel = document.getElementById('panel-choice');
  document.getElementById('choice-title').textContent = title;
  document.getElementById('choice-text').textContent = text;
  const a = document.getElementById('btn-choice-a');
  const b = document.getElementById('btn-choice-b');
  a.textContent = aLabel;
  b.textContent = bLabel;
  panel.hidden = false;
  return new Promise((resolve) => {
    a.onclick = () => { panel.hidden = true; resolve('a'); };
    b.onclick = () => { panel.hidden = true; resolve('b'); };
  });
}

export function showEnding(title, paragraphs) {
  const panel = document.getElementById('panel-ending');
  document.getElementById('ending-title').textContent = title;
  const body = document.getElementById('ending-text');
  body.innerHTML = '';
  for (const p of paragraphs) {
    const el = document.createElement('p');
    el.textContent = p;
    body.appendChild(el);
  }
  panel.hidden = false;
}
