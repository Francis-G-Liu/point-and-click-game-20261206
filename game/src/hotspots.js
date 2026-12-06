// Hotspots: every clickable place in the three acts, with its verb, the
// label the hover preview shows, where Wren stands to use it, and the
// short preview line that says what will answer back.

function spot(id, name, verb, badge, rect, standX, preview, visibleWhen) {
  return { id, name, verb, badge, rect, standX, preview, visibleWhen: visibleWhen ?? (() => true) };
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
  ],
  2: [
    spot('gangplank-back', 'Gangplank', 'Walk', '👣', [36, 302, 96, 58], 92, 'Walk · Gangplank — back to the jetty', (s) => !s.flags.departed),
    spot('sela', 'Sela the lampkeeper', 'Talk', '💬', [122, 284, 84, 162], 220, 'Talk · Sela the lampkeeper — keeper of the bow lamp'),
    spot('rag', 'Sailcloth rag', 'Take', '✋', [328, 344, 64, 52], 346, 'Take · Sailcloth rag — for soot, salt and spills', (s) => !s.flags.hasRag),
    spot('crate', 'Mast crate', 'Look', '👁', [438, 366, 84, 62], 448, 'Look · Mast crate — Sela’s stores, labelled in pencil'),
    spot('cleat', 'Mooring cleat', 'Use', '✋', [588, 376, 72, 52], 578, 'Use · Mooring cleat — the last rope holding the shore'),
    spot('lamp', 'Bow lamp', 'Use', '✋', [698, 182, 96, 150], 688, 'Use · Bow lamp — the ferry’s eye in the fog'),
    spot('tiller', 'Tiller', 'Use', '✋', [828, 322, 96, 100], 818, 'Use · Tiller — push off into the dark water'),
  ],
  3: [
    spot('rainbarrel', 'Rain barrel', 'Use', '✋', [118, 344, 74, 80], 208, 'Use · Rain barrel — clean water for an oily rag'),
    spot('crate', 'Shore crate', 'Look', '👁', [248, 364, 94, 66], 262, 'Look · Shore crate — wicks, twine, and someone’s parcel'),
    spot('board2', 'Far-shore timetable', 'Read', '👁', [356, 238, 92, 112], 404, 'Read · Far-shore timetable — the other end of the crossing'),
    spot('niche', 'Lantern niche', 'Use', '✋', [492, 296, 72, 96], 508, 'Use · Lantern niche — a sheltered flame the wind can’t snatch'),
    spot('beacon', 'Shore beacon', 'Use', '✋', [606, 128, 116, 232], 596, 'Use · Shore beacon — it must burn before the ferry can dock'),
    spot('miso', 'Miso the stowaway', 'Pet', '🐾', [516, 398, 76, 52], 506, 'Pet · Miso the stowaway — she only sails for people who feed her', (s) => s.flags.catFed),
    spot('sela', 'Sela the lampkeeper', 'Talk', '💬', [776, 292, 86, 158], 752, 'Talk · Sela the lampkeeper — ashore with the spare oil'),
  ],
};

export function visibleHotspots(state) {
  return HOTSPOTS[state.act].filter((h) => h.visibleWhen(state));
}

export function hotspotAt(state, x, y) {
  const spots = visibleHotspots(state);
  for (let i = spots.length - 1; i >= 0; i--) {
    const [rx, ry, rw, rh] = spots[i].rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spots[i];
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
