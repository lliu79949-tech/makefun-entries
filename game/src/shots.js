// Screenshot staging behind ?shot=dock|hut|boathouse|lantern. Each shot puts the real game
// into a true mid-story moment — right scene, right inventory, a dialogue line on screen,
// a hotspot hovered — and pins animation time, so the frame is a real render of the game's
// own code and the same every time.

import { FLAG, setFlag, giveItem } from './state.js';

export const SHOTS = ['dock', 'hut', 'boathouse', 'lantern'];

function stageDialogue(game, speaker, text) {
  game.dialogue.current = { speaker, text, shown: text.length, done: true };
  game.dialogue.queue = [];
}

function stageHover(game, hotspotId, mouseX, mouseY) {
  const spot = game.hotspots().find((s) => s.id === hotspotId);
  game.hover = spot || null;
  game.mouse.x = mouseX;
  game.mouse.y = mouseY;
  game.mouse.inside = true;
}

export function applyShot(game, shotName) {
  const state = game.state;
  state.screen = 'play';
  game.shotMode = true;

  if (shotName === 'dock') {
    game.frozenTime = 14.2;
    state.scene = 'dock';
    for (const f of [FLAG.metTam, FLAG.knowsLantern, FLAG.tookHook, FLAG.gotMatches]) setFlag(state, f);
    giveItem(state, 'hook');
    giveItem(state, 'matches');
    state.wren = { x: 176, y: 606, facing: 1, walking: false, walkPhase: 0 };
    stageDialogue(game, 'wren', 'The mist is coming in. That lantern has to burn tonight.');
    stageHover(game, 'lanternPost', 884, 300);
  }

  if (shotName === 'hut') {
    game.frozenTime = 9.6;
    state.scene = 'hut';
    for (const f of [FLAG.metTam, FLAG.knowsLantern, FLAG.tookHook, FLAG.gotSpectacles]) setFlag(state, f);
    giveItem(state, 'hook');
    giveItem(state, 'spectacles');
    state.wren = { x: 1056, y: 612, facing: -1, walking: false, walkPhase: 0 };
    game.dialogue.choices = [
      { label: '“Your spectacles, Tam. High shelf, just like you said.”', run() {} },
      { label: '“Tell me about the lantern.”', run() {} },
      { label: '“I’d best get on.”', run() {} },
    ];
    game.mouse.x = 640;
    game.mouse.y = 470;
    game.mouse.inside = true;
  }

  if (shotName === 'boathouse') {
    game.frozenTime = 21.4;
    state.scene = 'boathouse';
    for (const f of [FLAG.metTam, FLAG.knowsLantern, FLAG.tookHook, FLAG.sawSpectacles, FLAG.gotMatches]) setFlag(state, f);
    giveItem(state, 'hook');
    giveItem(state, 'matches');
    state.wren = { x: 1052, y: 612, facing: 1, walking: false, walkPhase: 0 };
    game.pose = 'reach';
    game.poseUntil = Infinity;
    stageDialogue(game, 'wren', 'There — Tam’s spectacles, glinting on the high shelf.');
    stageHover(game, 'shelf', 1092, 262);
  }

  if (shotName === 'lantern') {
    game.frozenTime = 17.8;
    state.scene = 'lantern';
    for (const f of [
      FLAG.metTam, FLAG.knowsLantern, FLAG.tookHook, FLAG.gotSpectacles, FLAG.tamCanSee,
      FLAG.gotKey, FLAG.cabinetOpen, FLAG.gotOil, FLAG.tookWick, FLAG.wickDry,
      FLAG.gotMatches, FLAG.oilFilled, FLAG.wickFitted, FLAG.lanternLit,
      FLAG.crankThumped, FLAG.lanternRaised,
    ]) setFlag(state, f);
    giveItem(state, 'hook');
    giveItem(state, 'matches');
    state.wren = { x: 1024, y: 608, facing: -1, walking: false, walkPhase: 0 };
    stageDialogue(game, 'narration', 'The beam shoulders the mist aside, and the far bank swims into view.');
    stageHover(game, 'view', 1120, 420);
  }
}
