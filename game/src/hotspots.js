// hotspots.js — every clickable place in the five scenes: its rectangle,
// the verb the cursor promises, where Noor walks to, and when it shows.
// Order matters: earlier entries win the hit test, so small precise
// hotspots (the bolt) sit ahead of broad ones (the whole gear).

function spot(id, scene, x, y, w, h, verb, label, walkX, visible) {
  return { id, scene, x, y, w, h, verb, label, walkX, visible: visible || null };
}

export const HOTSPOTS = [
  // The Workshop
  spot("elian", "workshop", 736, 296, 96, 144, "Talk", "Master Elian", 694),
  spot("toolbox", "workshop", 460, 238, 112, 66, "Take", "Toolbox", 516),
  spot("drawer", "workshop", 594, 310, 132, 54, "Use", "Stuck drawer", 660),
  spot("stove", "workshop", 86, 296, 130, 144, "Use", "Stove and kettle", 176),
  spot("fish", "workshop", 236, 236, 34, 66, "Take", "Dried fish", 254, (s) => !s.flags.tookFish),
  spot("pico", "workshop", 232, 400, 64, 44, "Look", "Pico the cat", 292),
  spot("trapdoor", "workshop", 312, 446, 142, 50, "Use", "Cellar trapdoor", 383),
  spot("wallclock", "workshop", 590, 100, 100, 100, "Look", "Stopped clock", 640),
  spot("window", "workshop", 54, 84, 162, 172, "Look", "Storm window", 135),
  spot("stairsdoor", "workshop", 856, 190, 92, 250, "Go", "Stairs to the gear room", 884),
  // The Gear Room
  spot("bolt", "gearroom", 442, 162, 46, 46, "Use", "Rusty bolt", 465, (s) => !s.flags.boltLoose),
  spot("axle", "gearroom", 438, 158, 54, 54, "Use", "Empty axle", 465, (s) => s.flags.boltLoose && !s.flags.cogInstalled),
  spot("brokencog", "gearroom", 400, 120, 130, 130, "Look", "Broken cog", 465, (s) => !s.flags.cogInstalled),
  spot("dial0", "gearroom", 262, 358, 76, 80, "Use", "Sun dial", 300),
  spot("dial1", "gearroom", 382, 358, 76, 80, "Use", "Moon dial", 420),
  spot("dial2", "gearroom", 502, 358, 76, 80, "Use", "Star dial", 540),
  spot("plate", "gearroom", 686, 146, 160, 96, "Look", "Engraved plate", 766),
  spot("wrench", "gearroom", 700, 252, 58, 82, "Take", "Wrench", 728, (s) => !s.flags.tookWrench),
  spot("oilcan", "gearroom", 826, 268, 56, 68, "Take", "Oil can", 852, (s) => !s.flags.tookOil),
  spot("greatgear", "gearroom", 200, 138, 200, 200, "Look", "Great gear", 300),
  spot("doorworkshop", "gearroom", 30, 208, 90, 232, "Go", "Down to the workshop", 76),
  spot("doorbelfry", "gearroom", 858, 190, 92, 250, "Go", "Up to the belfry", 900),
  // The Cellar
  spot("cellarlantern", "cellar", 598, 322, 48, 54, "Take", "Lantern", 622, (s) => !s.flags.tookLantern),
  spot("cellarrope", "cellar", 680, 226, 72, 72, "Take", "Spare rope", 716, (s) => !s.flags.tookRope),
  spot("crate", "cellar", 394, 330, 152, 116, "Use", "Nailed crate", 470),
  spot("darkcorner", "cellar", 810, 296, 132, 144, "Look", "Dark corner", 858),
  spot("logbook", "cellar", 186, 272, 52, 38, "Look", "Keeper's logbook", 212),
  spot("shelves", "cellar", 144, 164, 182, 152, "Look", "Preserve shelves", 232),
  spot("ladder", "cellar", 74, 154, 62, 286, "Go", "Ladder to the workshop", 106),
  // The Belfry
  spot("bellrope", "belfry", 456, 250, 48, 184, "Use", "Bell rope", 480),
  spot("bell", "belfry", 396, 106, 168, 152, "Look", "Great bell", 480),
  spot("pigeons", "belfry", 230, 64, 154, 36, "Look", "Pigeons", 304),
  spot("shipview", "belfry", 556, 328, 208, 84, "Look", "The Petrel in the fog", 652),
  spot("vane", "belfry", 146, 32, 68, 62, "Look", "Weather vane", 182),
  spot("stairsgear", "belfry", 30, 208, 90, 232, "Go", "Down to the gear room", 76),
  // The Dock at Dawn
  spot("ship", "dock", 514, 286, 272, 140, "Look", "The Petrel", 644),
  spot("harborlantern", "dock", 218, 260, 52, 184, "Look", "Harbor lantern", 244),
  spot("eliandawn", "dock", 314, 314, 88, 126, "Talk", "Master Elian", 332),
];

export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => h.scene === state.scene && (!h.visible || h.visible(state)));
}

export function hotspotAt(state, x, y) {
  for (const h of visibleHotspots(state)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function hotspotCenter(h) {
  return { x: Math.round(h.x + h.w / 2), y: Math.round(h.y + h.h / 2) };
}

export function verbLabel(h, state) {
  // A few labels sharpen with context so the cursor always tells the truth.
  if (h.id === "toolbox") return state.flags.tookScrewdriver ? "Look · Toolbox" : "Take · Screwdriver";
  if (h.id === "trapdoor") return state.flags.trapdoorOpen ? "Go · Down to the cellar" : "Use · Cellar trapdoor";
  if (h.id === "crate") return state.flags.crateOpen ? (state.flags.tookCog ? "Look · Open crate" : "Take · Spare cog") : "Use · Nailed crate";
  if (h.id === "darkcorner") return state.flags.lanternLit && !state.flags.tookWire ? "Take · Copper wire" : "Look · Dark corner";
  if (h.id === "bellrope") return state.flags.ropeNew ? "Use · Bell rope" : "Look · Frayed bell rope";
  if (h.id === "pico") return state.selectedItem === "fish" ? "Give · Dried fish to Pico" : "Look · Pico the cat";
  if (h.id === "stove") return state.flags.tookMatches ? "Use · Stove and kettle" : "Take · Matches";
  return h.verb + " · " + h.label;
}
