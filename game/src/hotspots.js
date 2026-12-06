// Hotspots: every clickable place in the three acts and the epilogue, with
// its verb, the label the hover preview shows, where Wren stands to use it,
// and the short preview line that says what will answer back. Hidden spots
// (hidden: true) draw no hint outline — they are found by noticing, the way
// a glint in the reeds is found. v5 adds the lighthouse memory room (the
// '3m' set, reached through the beacon door in Act III) and the epilogue's
// jetty lamp, which only answers once Wren has chosen to stay.

function spot(id, name, verb, badge, rect, standX, preview, visibleWhen, hidden = false) {
  return { id, name, verb, badge, rect, standX, preview, visibleWhen: visibleWhen ?? (() => true), hidden };
}

export const HOTSPOTS = {
  1: [
    spot('brazier', 'Brazier', 'Use', '✋', [92, 322, 96, 92], 222, 'Use · Brazier — warmth first, then everything else'),
    spot('woodpile', 'Kindling pile', 'Take', '✋', [252, 356, 92, 62], 302, 'Take · Kindling pile — dry sticks under the tarp'),
    spot('barrel', 'Fish barrel', 'Take', '✋', [362, 346, 72, 76], 398, 'Take · Fish barrel — dried fish for the crossing'),
    spot('board', 'Timetable board', 'Read', '👁', [456, 244, 92, 118], 502, 'Read · Timetable board — the last ferry, and the small print'),
    spot('cat', 'Miso the cat', 'Pet', '🐾', [558, 388, 76, 56], 548, 'Pet · Miso the cat — the jetty’s smallest official'),
    spot('bell', 'Ferry bell', 'Use', '✋', [658, 172, 96, 162], 668, 'Use · Ferry bell — three tolls call the ferry through fog'),
    spot('bram', 'Bram the ferryman', 'Talk', '💬', [788, 292, 86, 158], 764, 'Talk · Bram the ferryman — he remembers everything'),
    spot('gangplank', 'Gangplank', 'Walk', '👣', [466, 306, 128, 54], 524, 'Walk · Gangplank — aboard the ferry', (s) => s.flags.ferryHere),
    spot('reeds', 'Something glinting', 'Look', '✦', [16, 336, 58, 66], 92, 'Look · Something glinting — in the reeds, where the water turns', undefined, true),
  ],
  2: [
    spot('gangplank-back', 'Gangplank', 'Walk', '👣', [36, 302, 96, 58], 92, 'Walk · Gangplank — back to the jetty', (s) => !s.flags.departed),
    spot('sela', 'Sela the lampkeeper', 'Talk', '💬', [122, 284, 84, 162], 220, 'Talk · Sela the lampkeeper — keeper of the bow lamp'),
    spot('rag', 'Sailcloth rag', 'Take', '✋', [328, 344, 64, 52], 346, 'Take · Sailcloth rag — for soot, salt and spills', (s) => !s.flags.hasRag),
    spot('crate', 'Mast crate', 'Look', '👁', [438, 366, 84, 62], 448, 'Look · Mast crate — Sela’s stores, labelled in pencil'),
    spot('cleat', 'Mooring cleat', 'Use', '✋', [588, 376, 72, 52], 578, 'Use · Mooring cleat — the last rope holding the shore'),
    spot('lamp', 'Bow lamp', 'Use', '✋', [698, 182, 96, 150], 688, 'Use · Bow lamp — the ferry’s eye in the fog'),
    spot('tiller', 'Tiller', 'Use', '✋', [828, 322, 96, 100], 818, 'Use · Tiller — push off into the dark water'),
    spot('gull', 'Mast gull', 'Look', '🪶', [452, 168, 56, 40], 470, 'Look · Mast gull — a passenger who pays in opinions', undefined, true),
  ],
  3: [
    spot('rainbarrel', 'Rain barrel', 'Use', '✋', [118, 344, 74, 80], 208, 'Use · Rain barrel — clean water for an oily rag'),
    spot('crate', 'Shore crate', 'Look', '👁', [248, 364, 94, 66], 262, 'Look · Shore crate — wicks, twine, and someone’s parcel'),
    spot('board2', 'Far-shore timetable', 'Read', '👁', [356, 238, 92, 112], 404, 'Read · Far-shore timetable — the other end of the crossing'),
    spot('niche', 'Lantern niche', 'Use', '✋', [492, 296, 72, 96], 508, 'Use · Lantern niche — a sheltered flame the wind can’t snatch'),
    spot('beacon', 'Shore beacon', 'Use', '✋', [606, 128, 116, 232], 596, 'Use · Shore beacon — it must burn before the ferry can dock'),
    spot('miso', 'Miso the stowaway', 'Pet', '🐾', [516, 398, 76, 52], 506, 'Pet · Miso the stowaway — she only sails for people who feed her', (s) => s.flags.catFed),
    spot('sela', 'Sela the lampkeeper', 'Talk', '💬', [776, 292, 86, 158], 752, 'Talk · Sela the lampkeeper — ashore with the spare oil'),
    spot('door', 'Lighthouse door', 'Walk', '👣', [640, 346, 46, 68], 604, 'Walk · Lighthouse door — inside, where the keepers kept their years'),
  ],
  '3m': [
    spot('logbook', 'Keepers’ logbook', 'Read', '👁', [150, 296, 116, 64], 208, 'Read · Keepers’ logbook — forty winters of small pencil'),
    spot('photo', 'Framed photograph', 'Look', '👁', [402, 176, 124, 112], 464, 'Look · Framed photograph — three keepers, one summer, long ago'),
    spot('kettle', 'Stove kettle', 'Use', '✋', [608, 306, 94, 76], 654, 'Use · Stove kettle — Sela keeps it just off the boil'),
    spot('shelf', 'Spare-lens shelf', 'Look', '👁', [758, 188, 112, 122], 806, 'Look · Spare-lens shelf — glass for a darker year'),
    spot('door-out', 'Door to the shore', 'Walk', '👣', [884, 276, 66, 166], 868, 'Walk · Door to the shore — back to the wind and the work'),
  ],
  4: [
    spot('ferry', 'The ferry, casting off', 'Watch', '⛵', [36, 268, 250, 110], 300, 'Watch · The ferry — her lamp answers the beacon, pulse for pulse'),
    spot('bram-voice', 'Bram’s brazier, across the water', 'Call', '💬', [84, 256, 128, 54], 210, 'Call · Across the water — Bram is still tending his fire'),
    spot('beacon', 'The burning beacon', 'Look', '👁', [606, 128, 116, 232], 596, 'Look · The beacon — home light, turning slow as a clock hand'),
    spot('miso', 'Miso, on the steps', 'Pet', '🐾', [516, 398, 76, 52], 506, 'Pet · Miso — the crossing tax, paid in full', (s) => s.flags.catFed),
    spot('sela', 'Sela the lampkeeper', 'Talk', '💬', [776, 292, 86, 158], 752, 'Talk · Sela — keeper of both lights, now both burning'),
    spot('jetty-lamp', 'Far-shore jetty lamp', 'Use', '✋', [304, 326, 54, 100], 296, 'Use · Jetty lamp — one last task, if Wren stays for it', (s) => s.flags.endingChoice === 'stay'),
  ],
};

export function visibleHotspots(state) {
  const key = state.act === 3 && state.scene === 'memory' ? '3m' : state.act;
  return (HOTSPOTS[key] ?? []).filter((h) => h.visibleWhen(state));
}

// Magnetic snap: a cursor within `pad` pixels of a hotspot's rect counts as
// hovering it, so near-misses still answer. Exact hits win over snapped ones.
export function hotspotAt(state, x, y, pad = 0) {
  const spots = visibleHotspots(state);
  for (let i = spots.length - 1; i >= 0; i--) {
    const [rx, ry, rw, rh] = spots[i].rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spots[i];
  }
  if (pad > 0) {
    let best = null;
    let bestDist = Infinity;
    for (const h of spots) {
      const [rx, ry, rw, rh] = h.rect;
      const dx = Math.max(rx - x, 0, x - (rx + rw));
      const dy = Math.max(ry - y, 0, y - (ry + rh));
      const dist = Math.hypot(dx, dy);
      if (dist <= pad && dist < bestDist) { best = h; bestDist = dist; }
    }
    return best;
  }
  return null;
}

export function previewFor(state, hotspot) {
  if (state.selectedItem) {
    return `Use ${itemName(state.selectedItem)} on · ${hotspot.name}`;
  }
  return hotspot.preview;
}

const ITEM_NAMES = {
  flint: 'flint striker', fish: 'dried fish', kindling: 'kindling', rag: 'sailcloth rag',
  oilcan: 'oil can', wick: 'spare wick', lantern: 'lit storm lantern', parcel: 'wrapped parcel', token: 'shore token',
};

export function itemName(itemId) {
  return ITEM_NAMES[itemId] ?? itemId;
}
