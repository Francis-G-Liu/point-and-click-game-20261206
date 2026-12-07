// state.js — the night's state: scene, satchel, puzzle flags, save and load,
// and the objective ladder that always knows what Noor should do next.

export const SAVE_KEY = "clockmakers-last-hour-save-v6";

export function freshState() {
  return {
    started: false,
    scene: "workshop",
    noorX: 300,
    facing: 1,
    inventory: [],
    selectedItem: null,
    dials: [2, 1, 3], // sun, moon, star wheels: 0..3 each, scrambled; all upright (0) turns the train
    flags: {},
    ended: false,
    ending: null,
  };
}

export let state = freshState();

export function resetState() {
  state = freshState();
  return state;
}

export function flag(name) {
  return state.flags[name] === true;
}

export function setFlag(name, value = true) {
  state.flags[name] = value;
}

export function hasItem(itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(itemId) {
  if (!hasItem(itemId)) state.inventory.push(itemId);
}

export function takeItem(itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (err) {
    // A browser that refuses storage still plays; the night just is not kept.
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.flags) return false;
    state = Object.assign(freshState(), parsed);
    return state.started === true;
  } catch (err) {
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (err) {
    // Nothing to clear is fine.
  }
}

// The objective ladder: each rung names the goal, three escalating hints,
// and the hotspot the idle pulse should point at.
export function currentObjective() {
  const f = state.flags;
  if (state.ended) return { text: "The night is saved. Dawn is coming up over the harbor.", hints: ["The night is saved."], target: null };
  if (!f.metElian) return { text: "Master Elian is waiting by the bench. Talk to him.", hints: ["Click Master Elian at the workbench.", "He knows why the clock stopped.", "Click Elian, then choose the topic about the stopped clock."], target: "elian" };
  if (!f.tookScrewdriver) return { text: "Find a tool. Elian's toolbox sits on the bench.", hints: ["Look at the toolbox on the workbench.", "Take the screwdriver from the toolbox.", "Click the toolbox to take the screwdriver."], target: "toolbox" };
  if (!f.drawerOpen) return { text: "The bench drawer is stuck fast. Something in it rattles.", hints: ["The drawer is wedged shut. A flat tool could lever it.", "Use the screwdriver on the stuck drawer.", "Click the screwdriver in your satchel, then click the drawer."], target: "drawer" };
  if (!f.trapdoorOpen) return { text: "The brass key should open the cellar trapdoor.", hints: ["The trapdoor in the floor is locked.", "Use the brass key on the trapdoor.", "Click the brass key, then click the trapdoor."], target: "trapdoor" };
  if (!f.tookLantern || !f.tookRope) return { text: "The cellar holds spares. Take what the tower will need.", hints: ["Climb down into the cellar.", "Take the lantern and the spare rope.", "In the cellar, click the lantern and the coiled rope."], target: "cellarlantern" };
  if (!f.crateOpen) return { text: "A nailed crate in the cellar smells of machine oil and cedar.", hints: ["The crate lid is nailed down.", "Pry the crate with the screwdriver.", "Click the screwdriver, then click the crate."], target: "crate" };
  if (!f.lanternLit) return { text: "The lantern is empty of flame. The stove upstairs is lit.", hints: ["You need a flame for the lantern.", "Take matches from the stove, then light the lantern.", "Click the stove for matches, then use matches on the lantern."], target: "stove" };
  if (!f.tookWire) return { text: "Something glints in the cellar's dark corner, now that you have light.", hints: ["Bring the lit lantern to the cellar's dark corner.", "Take the copper wire from the dark corner.", "In the cellar, click the dark corner to take the copper wire."], target: "darkcorner" };
  if (!f.tookWrench || !f.tookOil) return { text: "Up in the gear room: the great gears want oil and a wrench.", hints: ["Go up the stairs to the gear room.", "Take the wrench and the oil can.", "In the gear room, click the wrench and the oil can."], target: "wrench" };
  if (!f.boltOiled) return { text: "The bolt holding the broken cog is rusted solid.", hints: ["Rust first, force second.", "Oil the rusty bolt with the oil can.", "Click the oil can, then click the rusty bolt."], target: "bolt" };
  if (!f.boltLoose) return { text: "The bolt is oiled. Now it wants the wrench.", hints: ["The oiled bolt should turn now.", "Use the wrench on the bolt.", "Click the wrench, then click the bolt."], target: "bolt" };
  if (!f.cogInstalled) return { text: "The broken cog is out. The spare from the crate should fit.", hints: ["The gear train has an empty axle.", "Fit the spare cog onto the axle.", "Click the spare cog, then click the empty axle."], target: "axle" };
  if (!f.gearsTurning) return { text: "Three wheels, three carvings: sun, moon, star. The plate remembers the order.", hints: ["Read the engraved plate, then set the three dials.", "The order is Sun, Moon, Star — turn each dial to its carving.", "Click each dial to turn it: first dial Sun, second Moon, third Star."], target: "dial0" };
  if (!f.ropeNew) return { text: "The gears turn. Now the bell rope in the belfry is frayed through.", hints: ["Climb to the belfry and look at the bell rope.", "Replace the frayed rope with the spare rope. Copper wire can bind the splice.", "Use the spare rope on the bell. For a stronger splice, combine rope and copper wire first."], target: "bell" };
  return { text: "Clock mended, rope renewed. The Petrel is out in the fog — choose her signal.", hints: ["Go to the belfry and touch the bell rope.", "Ring the bell, or light the harbor lantern instead.", "Click the bell rope in the belfry to make the choice."], target: "bellrope" };
}
