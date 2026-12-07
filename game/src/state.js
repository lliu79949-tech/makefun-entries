// The whole game state for The Night Ferry: where Wren stands, what she carries, and the
// story flags Old Tam remembers. One plain object, created fresh by newGame().

export const FLAG = {
  metTam: 'metTam',               // Wren has spoken to Old Tam
  knowsLantern: 'knowsLantern',   // Tam explained the lantern is out of oil, wick soaked
  tookHook: 'tookHook',           // boat hook picked up at the dock
  sawSpectacles: 'sawSpectacles', // spectacles spotted on the boathouse shelf
  gotSpectacles: 'gotSpectacles',
  tamCanSee: 'tamCanSee',         // spectacles returned; Tam remembers this
  gotKey: 'gotKey',               // brass cabinet key from Tam
  cabinetOpen: 'cabinetOpen',
  gotOil: 'gotOil',
  tookWick: 'tookWick',           // wet wick removed from the lantern
  wickDry: 'wickDry',             // wick dried at the stove
  gotMatches: 'gotMatches',
  oilFilled: 'oilFilled',         // lantern reservoir filled
  wickFitted: 'wickFitted',       // dry wick fitted
  lanternLit: 'lanternLit',
  crankThumped: 'crankThumped',   // remembered Tam's advice and thumped the crank
  lanternRaised: 'lanternRaised',
  bellRung: 'bellRung',
  teaMade: 'teaMade',             // optional kindness Tam remembers
  gullFed: 'gullFed',             // optional: the gull remembers too
  finished: 'finished',
};

export function newGame() {
  return {
    screen: 'title', // title | play | ending
    scene: 'dock',
    flags: {},
    inventory: [],
    selectedItem: null,
    wren: { x: 430, y: 596, facing: 1, walking: false, walkPhase: 0 },
    visits: {},
    talkedCount: 0,
    startedAt: 0,
    muted: false,
  };
}

export const has = (state, flag) => Boolean(state.flags[flag]);
export const setFlag = (state, flag) => { state.flags[flag] = true; };

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export const carries = (state, itemId) => state.inventory.includes(itemId);

/** The current objective line shown at the top of the screen, following the story. */
export function objectiveFor(state) {
  const f = state.flags;
  if (f.finished) return 'The ferry crossed on time.';
  if (f.lanternRaised) return 'Ring the ferry bell!';
  if (f.lanternLit) return 'Crank the lantern up into the mist.';
  if (f.oilFilled && f.wickFitted) return 'Light the lantern.';
  if (!f.metTam) return 'Find Old Tam. The lantern is dark.';
  if (!f.tamCanSee && !f.gotSpectacles) return "Find Old Tam's spectacles.";
  if (!f.tamCanSee) return 'Give Tam his spectacles.';
  if (!f.gotOil) return 'Fetch lamp oil from the boathouse cabinet.';
  if (!f.tookWick) return 'Check the lantern: oil and wick.';
  if (!f.wickDry) return 'Dry the soaked wick somewhere warm.';
  if (!f.gotMatches) return 'You need matches. Tam keeps some.';
  return 'Fill, fit and light the great lantern.';
}

/** A contextual hint for the ? button, always pointing at the next story step. */
export function hintFor(state) {
  const f = state.flags;
  if (!f.metTam) return 'Old Tam is in the hut, through the door with the lit window.';
  if (!f.tookHook && !f.gotSpectacles) return 'A boat hook leans by the crates on the dock. Long reach, that.';
  if (!f.gotSpectacles) return 'Something glints on the boathouse high shelf. Too high for hands — not for a hook.';
  if (!f.tamCanSee) return 'Tam is still squinting in his armchair. Hand him the spectacles.';
  if (!f.gotKey) return 'Ask Tam about the cabinet now that he can see.';
  if (!f.gotOil) return 'The brass key opens the boathouse cabinet. The oil can is inside.';
  if (!f.tookWick) return 'Climb to the lantern platform and take out the soaked wick.';
  if (!f.wickDry) return 'A soaked wick dries nicely by a stove. Mind it does not scorch.';
  if (!f.gotMatches) return 'Matches live on Tam’s mantelpiece. He said you may take them.';
  if (!f.oilFilled) return 'On the lantern platform: pour the oil into the reservoir.';
  if (!f.wickFitted) return 'Fit the dry wick into the wick holder.';
  if (!f.lanternLit) return 'Strike a match. Careful of the mist-damp air.';
  if (!f.lanternRaised) return 'The crank sticks — Tam said to thump it first. Then crank.';
  if (!f.bellRung) return 'Ring the ferry bell on the dock. Wake the river!';
  return 'That is everything. Watch her go.';
}
