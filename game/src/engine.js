// The engine of The Night Ferry: canvas, game loop, mouse input, click-to-walk movement,
// hotspot picking, scene fades, and the action API that scenes and story code call.

import { VIEW, clamp, lerp, grainAndVignette } from './paint.js';
import { drawWren } from './actors.js';
import { DialogueRunner } from './dialogue.js';
import { drawHud, drawCursor, drawTitleScreen, drawEndingCard, inventorySlotAt, dialogueChoiceAt, BUTTONS, STRIP } from './ui.js';
import { FLAG, has, setFlag, giveItem, removeItem, hintFor } from './state.js';
import { itemName, ITEMS } from './items.js';
import { useItemOn, genericRefusal } from './story.js';
import { sfx, initAudio, setMuted } from './audio.js';
import { dockScene } from './scenes/dock.js';
import { hutScene } from './scenes/hut.js';
import { boathouseScene } from './scenes/boathouse.js';
import { lanternScene } from './scenes/lantern.js';

export const SCENES = {
  dock: dockScene,
  hut: hutScene,
  boathouse: boathouseScene,
  lantern: lanternScene,
};

const WALK_SPEED = 265;

export class Game {
  constructor(canvas, state) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    this.state = state;
    this.dialogue = new DialogueRunner();
    this.mouse = { x: 640, y: 360, inside: true };
    this.hover = null;
    this.hoverItem = null;
    this.walkTarget = null; // { x, y, then }
    this.pose = 'stand';
    this.poseUntil = 0;
    this.fade = 0; // 0 clear, 1 black
    this.fadeTarget = null; // { scene, entry }
    this.time = 0;
    this.frozenTime = null; // screenshot mode pins animation time
    this.stepTimer = 0;
    this.statusEl = document.getElementById('status');
    this.api = this.buildApi();
    this.bindInput();
    this.resize();
  }

  get scene() {
    return SCENES[this.state.scene];
  }

  buildApi() {
    const game = this;
    return {
      state: game.state,
      get time() { return game.time; },
      say(lines, onDone) { game.dialogue.say(lines, onDone); },
      ask(choices) { game.dialogue.ask(choices); },
      flag(name) { setFlag(game.state, name); },
      has(name) { return has(game.state, name); },
      give(itemId) { giveItem(game.state, itemId); },
      take(itemId) { removeItem(game.state, itemId); },
      sound(name, arg) { if (sfx[name]) sfx[name](arg); },
      pose(name, seconds) {
        game.pose = name;
        game.poseUntil = game.time + seconds;
      },
      goto(sceneId) { game.beginTransition(sceneId); },
      ending() { game.beginEnding(); },
    };
  }

  bindInput() {
    const canvas = this.canvas;
    window.addEventListener('resize', () => this.resize());
    canvas.addEventListener('mousemove', (event) => {
      const p = this.toGameCoords(event);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.inside = true;
    });
    canvas.addEventListener('mouseleave', () => { this.mouse.inside = false; });
    canvas.addEventListener('mousedown', (event) => {
      initAudio();
      const p = this.toGameCoords(event);
      this.handleClick(p.x, p.y, event.button);
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.state.selectedItem = null;
      if (event.key === ' ' || event.key === 'Enter') {
        initAudio();
        this.handleClick(this.mouse.x, this.mouse.y, 0);
      }
    });
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    const scale = Math.min(this.canvas.width / VIEW.width, this.canvas.height / VIEW.height);
    this.viewScale = scale;
    this.viewX = (this.canvas.width - VIEW.width * scale) / 2;
    this.viewY = (this.canvas.height - VIEW.height * scale) / 2;
  }

  toGameCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (this.canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (this.canvas.height / rect.height);
    return {
      x: (px - this.viewX) / this.viewScale,
      y: (py - this.viewY) / this.viewScale,
    };
  }

  start() {
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  update(dt) {
    if (this.frozenTime === null) this.time += dt;
    const t = this.frozenTime ?? this.time;
    this.dialogue.update(dt);
    if (this.pose !== 'stand' && t > this.poseUntil) this.pose = 'stand';

    // Scene fade transitions.
    if (this.fadeTarget) {
      this.fade = Math.min(1, this.fade + dt * 2.6);
      if (this.fade >= 1) {
        this.enterScene(this.fadeTarget.scene, this.fadeTarget.entry);
        this.fadeTarget = null;
      }
    } else if (this.fade > 0) {
      this.fade = Math.max(0, this.fade - dt * 2.6);
    }

    if (this.state.screen === 'ending') {
      this.state.endingT = (this.state.endingT || 0) + dt;
    }

    this.updateWalking(dt);
    this.updateHover();
  }

  updateWalking(dt) {
    const wren = this.state.wren;
    if (!this.walkTarget || this.dialogue.active) {
      wren.walking = false;
      return;
    }
    const dx = this.walkTarget.x - wren.x;
    const dy = this.walkTarget.y - wren.y;
    const dist = Math.hypot(dx, dy * 1.6);
    if (dist < 7) {
      wren.x = this.walkTarget.x;
      wren.y = this.walkTarget.y;
      wren.walking = false;
      const then = this.walkTarget.then;
      this.walkTarget = null;
      if (then) then();
      return;
    }
    const speed = WALK_SPEED * this.scaleAt(wren.y);
    const step = Math.min(dist, speed * dt);
    wren.x += (dx / dist) * step;
    wren.y += (dy / dist) * step * 0.62;
    if (Math.abs(dx) > 4) wren.facing = dx > 0 ? 1 : -1;
    wren.walking = true;
    wren.walkPhase += dt * 11;
    this.stepTimer -= dt;
    if (this.stepTimer <= 0) {
      this.stepTimer = 0.34;
      sfx.step(this.state.scene !== 'dock');
    }
  }

  scaleAt(y) {
    const walk = this.scene.walk;
    const p = clamp((y - walk.topY) / Math.max(1, walk.bottomY - walk.topY), 0, 1);
    return lerp(0.82, 1.04, p);
  }

  hotspots() {
    return this.scene.hotspots(this.state);
  }

  hotspotAt(mx, my) {
    const spots = this.hotspots();
    // Later hotspots win ties, so small specific ones listed last take priority.
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i];
      if (mx >= s.x && mx <= s.x + s.w && my >= s.y && my <= s.y + s.h) return s;
    }
    return null;
  }

  updateHover() {
    if (this.state.screen !== 'play' || this.dialogue.active) {
      this.hover = null;
      this.hoverItem = null;
      return;
    }
    const slot = inventorySlotAt(this.state, this.mouse.x, this.mouse.y);
    this.hoverItem = slot >= 0 ? this.state.inventory[slot] : null;
    this.hover = this.hoverItem ? null : this.hotspotAt(this.mouse.x, this.mouse.y);
  }

  handleClick(mx, my, button) {
    const state = this.state;
    if (state.screen === 'title') {
      state.screen = 'play';
      state.startedAt = this.time;
      sfx.bell(1);
      this.dialogue.say([
        { speaker: 'narration', text: 'Marrowgate crossing, an hour before midnight. The mist is coming in.' },
        'The great lantern is dark, and the Nightingale will not cross without it. Tam will know why.',
      ]);
      return;
    }
    if (state.screen === 'ending') {
      if ((state.endingT || 0) > 8) this.restart();
      return;
    }
    if (this.fadeTarget || this.fade > 0.4) return;

    // Top buttons.
    for (const b of BUTTONS) {
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
        if (b.id === 'hint' && !this.dialogue.active) {
          sfx.click();
          this.dialogue.say([{ speaker: 'narration', text: hintFor(state) }]);
        }
        if (b.id === 'sound') {
          state.muted = !state.muted;
          setMuted(state.muted);
          sfx.click();
        }
        return;
      }
    }

    // Dialogue first: choices, then advance.
    if (this.dialogue.choices) {
      const index = dialogueChoiceAt(this.dialogue, mx, my);
      if (index >= 0) {
        sfx.click();
        this.dialogue.pick(index);
      }
      return;
    }
    if (this.dialogue.active) {
      this.dialogue.click();
      return;
    }

    // Inventory clicks.
    const slot = inventorySlotAt(state, mx, my);
    if (slot >= 0) {
      const itemId = state.inventory[slot];
      if (button === 2 || state.selectedItem === itemId) {
        if (state.selectedItem === itemId) state.selectedItem = null;
        else this.dialogue.say([ITEMS[itemId].examine]);
      } else {
        state.selectedItem = itemId;
        sfx.click();
      }
      return;
    }
    if (my >= STRIP.y) return;

    const spot = this.hotspotAt(mx, my);
    if (spot) {
      const stand = spot.stand || { x: spot.x + spot.w / 2, y: this.scene.walk.bottomY - 14 };
      const itemId = state.selectedItem;
      this.walkTo(stand.x, stand.y, () => {
        if (itemId) {
          state.selectedItem = null;
          if (!useItemOn(this.api, state, itemId, spot.id)) {
            this.dialogue.say([genericRefusal(itemName(itemId), spot.name)]);
          }
        } else {
          spot.action(this.api);
        }
      });
      return;
    }

    // Plain ground: walk there.
    const walk = this.scene.walk;
    if (my > walk.topY - 90 && my < STRIP.y) {
      state.selectedItem = null;
      this.walkTo(clamp(mx, walk.minX, walk.maxX), clamp(my, walk.topY, walk.bottomY), null);
    }
  }

  walkTo(x, y, then) {
    const walk = this.scene.walk;
    this.walkTarget = {
      x: clamp(x, walk.minX, walk.maxX),
      y: clamp(y, walk.topY, walk.bottomY),
      then,
    };
  }

  beginTransition(sceneId) {
    if (sceneId === this.state.scene) return;
    this.fadeTarget = { scene: sceneId, entry: this.state.scene };
    this.walkTarget = null;
    this.state.selectedItem = null;
  }

  enterScene(sceneId, fromScene) {
    this.state.scene = sceneId;
    const scene = SCENES[sceneId];
    const entry = scene.entries[fromScene] || scene.entries.start;
    this.state.wren.x = entry.x;
    this.state.wren.y = entry.y;
    this.state.wren.walking = false;
    this.state.visits[sceneId] = (this.state.visits[sceneId] || 0) + 1;
    if (this.statusEl) this.statusEl.textContent = scene.title;
    this.firstVisitLines(sceneId);
  }

  firstVisitLines(sceneId) {
    if (this.state.visits[sceneId] > 1) return;
    if (sceneId === 'hut' && !has(this.state, FLAG.metTam)) {
      this.dialogue.say([
        { speaker: 'narration', text: 'Warmth, woodsmoke, and the smell of strong tea.' },
        'Tam? Are you awake?',
      ]);
    }
    if (sceneId === 'boathouse') {
      this.dialogue.say([
        { speaker: 'narration', text: 'The boathouse smells of tar, rope, and river water.' },
      ]);
    }
    if (sceneId === 'lantern') {
      this.dialogue.say([
        { speaker: 'narration', text: 'Up here the mist is a sea, and the lantern is cold iron.' },
      ]);
    }
  }

  beginEnding() {
    this.state.screen = 'ending';
    this.state.endingT = 0;
    setFlag(this.state, FLAG.finished);
    this.dialogue.say([
      { speaker: 'narration', text: 'The bell rolls out over the water, and the Nightingale shakes off her moorings.' },
      'Go on, old girl. Mind the mist — the lantern has you.',
      { speaker: 'tam', text: 'That’s my Wren! That’s my apprentice!' },
    ]);
  }

  restart() {
    window.location.reload();
  }

  draw() {
    const g = this.g;
    const t = this.frozenTime ?? this.time;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#060a16';
    g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    g.setTransform(this.viewScale, 0, 0, this.viewScale, this.viewX, this.viewY);
    g.save();
    g.beginPath();
    g.rect(0, 0, VIEW.width, VIEW.height);
    g.clip();

    if (this.state.screen === 'title') {
      drawTitleScreen(g, t);
    } else {
      const scene = this.scene;
      scene.paintBack(g, t, this.state);
      this.drawHoverGlow(g, t);
      const wren = this.state.wren;
      drawWren(
        g, wren.x, wren.y, this.scaleAt(wren.y), wren.facing,
        wren.walking ? wren.walkPhase : 0, t, this.pose,
      );
      scene.paintFront(g, t, this.state);
      grainAndVignette(g, t);
      drawHud(g, this.state, this.dialogue, this.hover, this.hoverItem, t);
      if (this.state.screen === 'ending' && (this.state.endingT || 0) > 7.2) {
        drawEndingCard(g, this.state, t);
      }
    }

    if (this.fade > 0) {
      g.fillStyle = `rgba(4,6,14,${this.fade})`;
      g.fillRect(0, 0, VIEW.width, VIEW.height);
    }
    g.restore();

    if (this.mouse.inside && (this.frozenTime === null || this.shotMode)) {
      const interactive = Boolean(this.hover || this.hoverItem || this.dialogue.choices);
      drawCursor(g, this.mouse.x, this.mouse.y, interactive, t);
    }
  }

  /** A soft glow and outline on the hovered hotspot, so usable things look usable. */
  drawHoverGlow(g, t) {
    if (!this.hover || this.dialogue.active) return;
    const s = this.hover;
    g.save();
    const pulse = 0.16 + 0.07 * Math.sin(t * 4.2);
    g.fillStyle = `rgba(255,220,150,${pulse})`;
    g.beginPath();
    g.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,233,184,0.75)';
    g.lineWidth = 2.2;
    g.setLineDash([7, 6]);
    g.lineDashOffset = -t * 26;
    g.beginPath();
    g.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
}
