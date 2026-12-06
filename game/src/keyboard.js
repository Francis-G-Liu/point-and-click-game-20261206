// Keyboard: the whole game without a mouse. Tab (and ↑/↓) cycle a focus
// ring through the visible hotspots, Enter walks Wren to the focused one
// and uses it (with the selected item, if any), ←/→ walk her directly,
// I cycles the inventory selection, X puts the item away, Esc clears focus
// and closes panels. While a topic menu is open, arrows move through its
// buttons and Enter picks. Space still advances dialogue.

import { visibleHotspots } from './hotspots.js';

export function focusedHotspot(state) {
  const spots = visibleHotspots(state);
  if (state.focusIndex < 0 || state.focusIndex >= spots.length) return null;
  return spots[state.focusIndex];
}

export function cycleFocus(state, delta) {
  const spots = visibleHotspots(state);
  if (spots.length === 0) { state.focusIndex = -1; return null; }
  state.focusIndex = ((state.focusIndex + delta) % spots.length + spots.length) % spots.length;
  return spots[state.focusIndex];
}

// Keep the keyboard focus and the mouse hover telling the same story.
export function syncFocusTo(state, hotspot) {
  if (!hotspot) return;
  const spots = visibleHotspots(state);
  const at = spots.findIndex((h) => h.id === hotspot.id);
  if (at >= 0) state.focusIndex = at;
}

export function cycleInventorySelection(state) {
  if (state.inventory.length === 0) return null;
  const at = state.inventory.indexOf(state.selectedItem);
  const next = state.inventory[(at + 1) % state.inventory.length];
  state.selectedItem = next;
  return next;
}

// Wires every key. `hooks` supplies the main loop's actions so this module
// never reaches into the DOM beyond the dialogue's own focus travel.
export function installKeyboard(state, dialogue, hooks) {
  window.addEventListener('keydown', (evt) => {
    if (dialogue.topicsOpen) {
      if (evt.key === 'ArrowDown' || evt.key === 'Tab') { evt.preventDefault(); dialogue.moveTopicFocus(1); }
      else if (evt.key === 'ArrowUp') { evt.preventDefault(); dialogue.moveTopicFocus(-1); }
      else if (evt.key === 'Escape') hooks.closeTopics();
      return;
    }
    // The ending-choice panel's buttons keep their own Enter and Space:
    // the game's keys step aside for them, and only for them — Space must
    // still advance dialogue even when a toolbar button holds focus.
    if (document.activeElement?.closest?.('#choice-panel') && (evt.key === 'Enter' || evt.code === 'Space')) {
      return;
    }
    if (evt.code === 'Space') {
      evt.preventDefault();
      if (dialogue.active) dialogue.advance();
      return;
    }
    if (dialogue.active) return;
    if (evt.key === 'Tab') {
      evt.preventDefault();
      const spot = cycleFocus(state, evt.shiftKey ? -1 : 1);
      if (spot) hooks.onFocusChanged(spot);
    } else if (evt.key === 'ArrowDown') {
      evt.preventDefault();
      const spot = cycleFocus(state, 1);
      if (spot) hooks.onFocusChanged(spot);
    } else if (evt.key === 'ArrowUp') {
      evt.preventDefault();
      const spot = cycleFocus(state, -1);
      if (spot) hooks.onFocusChanged(spot);
    } else if (evt.key === 'Enter') {
      const spot = focusedHotspot(state);
      if (spot) { evt.preventDefault(); hooks.activateHotspot(spot); }
    } else if (evt.key === 'ArrowLeft') {
      evt.preventDefault();
      hooks.walkBy(-140);
    } else if (evt.key === 'ArrowRight') {
      evt.preventDefault();
      hooks.walkBy(140);
    } else if (evt.key === 'i' || evt.key === 'I') {
      if (cycleInventorySelection(state)) hooks.onInventoryChanged();
    } else if (evt.key === 'x' || evt.key === 'X') {
      state.selectedItem = null;
      hooks.onInventoryChanged();
    } else if (evt.key === 'h' || evt.key === 'H') {
      hooks.toggleHints();
    } else if (evt.key === 't' || evt.key === 'T') {
      hooks.toggleTextSize();
    } else if (evt.key === 'm' || evt.key === 'M') {
      hooks.toggleMotion();
    } else if (['1', '2', '3', '4'].includes(evt.key)) {
      hooks.jumpChapter(Number(evt.key));
    } else if (evt.key === 'Escape') {
      state.focusIndex = -1;
      hooks.onEscape();
    }
  });
}
