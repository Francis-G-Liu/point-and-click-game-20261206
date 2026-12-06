// Chapters: bookmarks at each act's opening. Reaching an act unlocks its
// bookmark; jumping replays that act with the night's memory of the
// player (first touch, cat, timetable, fire timing) carried over, so a
// re-reader can revisit the crossing without losing who they were in it.

import { applyChapterPreset } from './state.js';

export const CHAPTERS = [
  { n: 1, title: 'Act I — The Jetty', note: 'Warmth, rope, bell.' },
  { n: 2, title: 'Act II — The Ferry Deck', note: 'Cloth, oil, flame.' },
  { n: 3, title: 'Act III — The Far Shore', note: 'Clean, wick, oil, carried flame.' },
];

export function renderChapters(state, listEl, onJump) {
  listEl.innerHTML = '';
  for (const chapter of CHAPTERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.chapter = String(chapter.n);
    const unlocked = chapter.n <= state.chaptersUnlocked;
    btn.disabled = !unlocked;
    btn.textContent = unlocked
      ? `${chapter.title} — ${chapter.note}`
      : `${chapter.title} — not reached yet`;
    btn.addEventListener('click', () => onJump(chapter.n));
    listEl.appendChild(btn);
  }
}

export function jumpToChapter(state, n) {
  applyChapterPreset(state, n);
  state.selectedItem = null;
  state.busy = false;
  state.fx.bubble = null;
  state.fx.tollWaveT = 0;
}
