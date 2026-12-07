// hotspots.js — every place that answers a click: its rectangle on the
// painting, where Wren walks to touch it, and the words the cursor speaks.

import { S, has, flag } from './state.js';

function hs(id, x, y, w, h, walkX, label) {
  return { id, x, y, w, h, walkX, label };
}

export const HOTSPOTS = {
  hall: [
    hs('star_hall', 174, 294, 24, 24, 220, () => 'Look · Something glints'),
    hs('miso', 842, 518, 66, 52, 826, () => (S.memories.fedCat ? 'Miso · Content' : 'Miso · Hungry')),
    hs('table', 240, 352, 214, 46, 340, () => (!has('copperkey') && !flag('drawerOpen') ? 'Take · Copper key' : 'Look · The great chart')),
    hs('drawer', 270, 464, 152, 66, 346, () => (flag('drawerOpen') ? 'Look · Storm drawer' : 'Open · Storm drawer')),
    hs('odessa', 522, 428, 80, 140, 496, () => 'Talk · Odessa'),
    hs('stove', 736, 416, 100, 140, 756, () => (S.memories.tea ? 'Look · The kettle' : 'Make · Tea for Odessa')),
    hs('stormglass', 350, 210, 58, 96, 380, () => (flag('ribbonFlown') ? 'Look · The storm glass (clearing)' : 'Read · The storm glass')),
    hs('lantern', 430, 164, 44, 68, 452, () => (flag('lanternHall') ? 'Look · Harbor lantern (lit)' : 'Light · Harbor lantern')),
    hs('window', 150, 88, 192, 234, 246, () => 'Look · The storm'),
    hs('doorStair', 30, 302, 100, 268, 116, () => 'Go · The drowned stair'),
    hs('ladder', 148, 236, 80, 334, 190, () => 'Climb · Observatory'),
    hs('doorBoat', 638, 312, 82, 258, 678, () => 'Go · Boathouse'),
    hs('doorVault', 894, 302, 100, 268, 940, () => 'Go · The vault'),
  ],
  vault: [
    hs('star_vault', 926, 156, 24, 24, 900, () => 'Look · Something glints'),
    hs('safe0', 460, 270, 154, 60, 537, () => 'Turn · Top ring'),
    hs('safe1', 460, 342, 154, 60, 537, () => 'Turn · Middle ring'),
    hs('safe2', 460, 414, 154, 60, 537, () => 'Turn · Bottom ring'),
    hs('safe', 428, 234, 218, 294, 537, () => (flag('safeOpen') ? (flag('tookSafe') ? 'Look · The safe' : 'Take · Shard and frame') : 'Look · The vault safe')),
    hs('chartwall', 94, 174, 220, 208, 222, () => (flag('chartRead') ? 'Read · The master chart' : 'Read · The master chart')),
    hs('tidechart', 652, 166, 64, 138, 684, () => 'Read · The tide chart'),
    hs('logdesk', 734, 424, 194, 52, 830, () => 'Read · The flood log'),
    hs('doorHall', 30, 302, 92, 268, 112, () => 'Go · The hall'),
  ],
  stair: [
    hs('star_stair', 496, 488, 24, 24, 500, () => 'Look · Something glints'),
    hs('wheel', 126, 314, 104, 104, 258, () => (flag('drained') ? 'Look · Sluice wheel' : flag('wheelOiled') ? 'Turn · Sluice wheel' : 'Turn · Sluice wheel (rusted)')),
    hs('cabinet', 690, 434, 134, 128, 700, () => (flag('cabinetOpen') ? 'Look · The cabinet' : 'Open · Drowned cabinet')),
    hs('lantern', 832, 138, 46, 68, 855, () => (flag('lanternStair') ? 'Look · Harbor lantern (lit)' : 'Light · Harbor lantern')),
    hs('boat', 518, 420, 76, 140, 556, () => (flag('boatTaken') ? 'Look · The wet step' : flag('drained') ? 'Take · The paper boat' : 'Look · A paper boat')),
    hs('water', 300, 438, 380, 124, 480, () => 'Look · The floodwater'),
    hs('doorHall', 898, 246, 96, 258, 934, () => 'Go · The hall'),
  ],
  boathouse: [
    hs('star_boat', 868, 454, 24, 24, 850, () => 'Look · Something glints'),
    hs('loft', 820, 150, 140, 90, 850, () => (!flag('lampLit') ? 'Look · The dark sail loft' : (has('ribbon') || flag('ribbonFlown')) ? 'Look · The sail loft' : 'Search · The sail loft')),
    hs('lamp', 486, 202, 48, 60, 510, () => (flag('lampLit') ? 'Look · Storm lamp' : 'Light · Storm lamp')),
    hs('cabin', 578, 376, 194, 96, 662, () => 'Search · The boat cabin'),
    hs('shelf', 116, 338, 154, 60, 200, () => (has('oil') || flag('wheelOiled') ? 'Look · The shelf' : 'Take · Oil flask')),
    hs('boat', 338, 464, 514, 90, 470, () => 'Look · The Patience'),
    hs('doorHall', 30, 302, 92, 268, 112, () => 'Go · The hall'),
  ],
  observatory: [
    hs('star_obs', 688, 536, 24, 24, 680, () => 'Look · Something glints'),
    hs('ring0', 140, 384, 64, 64, 240, () => 'Turn · Left ring'),
    hs('ring1', 208, 384, 64, 64, 240, () => 'Turn · Middle ring'),
    hs('ring2', 276, 384, 64, 64, 240, () => 'Turn · Right ring'),
    hs('crow', 798, 298, 104, 64, 832, () => 'The crow · Bright-eyed'),
    hs('lantern', 732, 268, 46, 68, 755, () => (flag('lanternRoof') ? 'Look · Harbor lantern (lit)' : 'Light · Harbor lantern')),
    hs('vane', 386, 170, 90, 120, 430, () => (flag('ribbonFlown') ? 'Look · The storm ribbon' : has('ribbon') ? 'Tie · The storm ribbon' : 'Look · The weather vane')),
    hs('hatch', 418, 456, 194, 76, 515, () => (flag('hatchOpen') ? 'Look · The open hatch' : 'Open · Hatch cover')),
    hs('telescope', 618, 418, 164, 124, 680, () => 'Look · Through the telescope'),
    hs('doorDown', 26, 336, 90, 234, 110, () => 'Go · Down to the hall'),
    hs('doorTower', 916, 336, 90, 234, 950, () => (flag('towerOpen') ? 'Go · Signal tower' : 'Open · Tower door')),
  ],
  tower: [
    hs('bracket', 456, 286, 128, 128, 520, () => (flag('lensFitted') ? 'Look · The signal lens' : 'Fit · The lens bracket')),
    hs('lamp', 650, 324, 56, 72, 640, () => (flag('towerLampLit') ? 'The lamp · Lit' : 'Light · The tower lamp')),
    hs('bell', 798, 238, 124, 194, 848, () => 'Ring · The fog bell'),
    hs('dockpath', 878, 458, 124, 110, 928, () => 'Go · Down to the dock'),
    hs('doorWalkway', 30, 336, 92, 234, 112, () => 'Go · The walkway'),
  ],
  dock: [
    hs('odessa', 298, 428, 70, 134, 288, () => 'Talk · Odessa'),
    hs('miso', 372, 532, 46, 34, 380, () => 'Miso · Asleep on rope'),
    hs('crates', 54, 460, 122, 72, 200, () => 'Look · The cargo'),
    hs('moth', 556, 326, 310, 148, 520, () => 'Look · The Moth, safe home'),
  ],
};

export function hotspotsFor(scene) {
  return (HOTSPOTS[scene] || []).filter((h) => {
    if (h.id.startsWith('star_')) return !S.stars[h.id.slice(5)];
    // once the safe is open its rings rest; the whole cabinet answers instead
    if (scene === 'vault' && flag('safeOpen') && /^safe[0-2]$/.test(h.id)) return false;
    return true;
  });
}

export function hitTest(scene, x, y) {
  for (const h of hotspotsFor(scene)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function labelFor(h, selectedItem, itemName) {
  const base = h.label();
  if (!selectedItem) return base;
  const verb = base.split('·')[1] ? base.split('·')[1].trim() : base;
  return `Use ${itemName} · ${verb}`;
}
