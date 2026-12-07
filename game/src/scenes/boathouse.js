// The boathouse: cool moonlight through a high window, barrels and oars, the locked oil
// cabinet, and something brass glinting on the high shelf — Tam's spectacles.

import {
  PALETTE, VIEW, gradientRect, radialGlow, ellipse, polygon, roundedRect,
  woodBoards, woodPlanks, seededRandom,
} from '../paint.js';
import { groundShadow } from '../actors.js';
import { FLAG, has } from '../state.js';

export const boathouseScene = {
  id: 'boathouse',
  title: 'The Boathouse',
  walk: { minX: 80, maxX: 1200, topY: 552, bottomY: 624 },
  entries: { dock: { x: 150, y: 606 }, start: { x: 150, y: 606 } },
  paintBack: paintBoathouseBack,
  paintFront: paintBoathouseFront,
  hotspots: boathouseHotspots,
};

function paintBoathouseBack(g, t, state) {
  woodBoards(g, 0, 0, VIEW.width, 540, 92, '#3a4250', '#262e3a', 151);
  gradientRect(g, 0, 0, VIEW.width, 540, [[0, 'rgba(6,10,22,0.6)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(6,10,22,0.4)']]);
  woodPlanks(g, 0, 532, VIEW.width, 188, 34, '#4a3826', '#2e2015', 157);
  gradientRect(g, 0, 532, VIEW.width, 188, [[0, 'rgba(0,0,0,0.1)'], [1, 'rgba(4,6,14,0.55)']]);
  g.fillStyle = '#1d2735';
  for (const bx of [200, 560, 920]) g.fillRect(bx, 0, 30, 70);
  g.fillRect(0, 60, VIEW.width, 16);

  paintHighWindow(g, t);
  paintWorkbench(g, t);
  paintBarrelsAndOars(g);
  paintCabinet(g, t, state);
  paintHighShelf(g, t, state);
  paintNetAndLadder(g);

  // Door back to the dock, moonlight at its edges.
  g.fillStyle = '#141c29';
  g.fillRect(52, 330, 92, 202);
  const doorGrad = g.createLinearGradient(56, 330, 140, 532);
  doorGrad.addColorStop(0, '#4a3a28');
  doorGrad.addColorStop(1, '#2e2418');
  g.fillStyle = doorGrad;
  g.fillRect(57, 335, 82, 197);
  g.strokeStyle = 'rgba(20,14,8,0.65)';
  g.lineWidth = 2.4;
  for (const dx of [78, 98, 118]) {
    g.beginPath();
    g.moveTo(dx, 335);
    g.lineTo(dx, 532);
    g.stroke();
  }
  g.strokeStyle = 'rgba(170,200,235,0.5)';
  g.lineWidth = 2;
  g.strokeRect(55, 333, 86, 199);
  ellipse(g, 128, 438, 5, 5, '#8a94a4');

  // A hanging storm lantern, unlit, swaying a little.
  const sway = Math.sin(t * 0.9) * 4;
  g.strokeStyle = '#141c29';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(640, 76);
  g.lineTo(640 + sway, 138);
  g.stroke();
  g.fillStyle = '#232b3a';
  polygon(g, [[620 + sway, 138], [660 + sway, 138], [652 + sway, 154], [628 + sway, 154]], '#232b3a');
  g.fillStyle = 'rgba(120,150,185,0.35)';
  roundedRect(g, 628 + sway, 154, 24, 30, 6);
  g.fill();
  g.fillStyle = '#232b3a';
  g.fillRect(632 + sway, 184, 16, 7);
}

function paintHighWindow(g, t) {
  // High window with a shaft of moonlight falling across the room.
  const x = 930;
  const y = 96;
  const w = 170;
  const h = 150;
  gradientRect(g, x, y, w, h, [[0, '#2c4a73'], [1, '#16263f']]);
  ellipse(g, x + 118, y + 44, 21, 21, PALETTE.moonCream);
  radialGlow(g, x + 118, y + 44, 80, 'rgba(244,234,210,0.55)', 0.5);
  g.strokeStyle = '#141c29';
  g.lineWidth = 6;
  g.strokeRect(x, y, w, h);
  g.lineWidth = 3.4;
  g.beginPath();
  g.moveTo(x + w / 2, y);
  g.lineTo(x + w / 2, y + h);
  g.moveTo(x, y + h / 2);
  g.lineTo(x + w, y + h / 2);
  g.stroke();
  // Light shaft.
  g.save();
  g.globalCompositeOperation = 'lighter';
  const shaft = g.createLinearGradient(x, y, x - 260, 560);
  shaft.addColorStop(0, 'rgba(190,215,245,0.20)');
  shaft.addColorStop(1, 'rgba(190,215,245,0)');
  g.fillStyle = shaft;
  g.beginPath();
  g.moveTo(x + 8, y + h);
  g.lineTo(x + w - 8, y + h);
  g.lineTo(x + w - 190, 580);
  g.lineTo(x - 300, 580);
  g.closePath();
  g.fill();
  g.restore();
  // Dust motes in the shaft.
  const rand = seededRandom(163);
  g.fillStyle = 'rgba(220,235,250,0.5)';
  for (let i = 0; i < 26; i++) {
    const p = rand();
    const mx = x + 20 + rand() * 130 - p * 210 + Math.sin(t * 0.7 + i) * 6;
    const my = y + h + p * 320;
    g.globalAlpha = 0.14 + rand() * 0.3;
    g.beginPath();
    g.arc(mx, my, 1.6, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

function paintWorkbench(g, t) {
  groundShadow(g, 330, 618, 330, 0.45);
  woodPlanks(g, 196, 448, 272, 20, 20, '#6d4a2c', '#453014', 167);
  g.fillStyle = '#453014';
  g.fillRect(212, 468, 16, 140);
  g.fillRect(436, 468, 16, 140);
  g.fillRect(212, 556, 240, 12);
  // Vice, tools, a half-mended lantern, jars of screws.
  g.fillStyle = '#39424f';
  g.fillRect(224, 416, 34, 34);
  g.fillRect(216, 408, 50, 12);
  g.strokeStyle = '#8a94a4';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(241, 450);
  g.lineTo(241, 472);
  g.stroke();
  ellipse(g, 241, 476, 12, 4, '#8a94a4');
  g.strokeStyle = '#c9a876';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(300, 442);
  g.lineTo(344, 428);
  g.stroke();
  g.fillStyle = '#5b6675';
  roundedRect(g, 340, 416, 22, 14, 3);
  g.fill();
  // Small lantern being mended.
  g.fillStyle = '#232b3a';
  polygon(g, [[386, 404], [418, 404], [412, 416], [392, 416]], '#232b3a');
  g.fillStyle = 'rgba(255,205,120,0.28)';
  roundedRect(g, 392, 416, 20, 26, 5);
  g.fill();
  g.fillStyle = '#232b3a';
  g.fillRect(390, 442, 24, 7);
  // Jars and a coiled rope under the bench.
  for (const [jx, colour] of [[272, '#7a9a8e'], [300, '#b8863c']]) {
    g.fillStyle = colour;
    roundedRect(g, jx, 414, 22, 34, 5);
    g.fill();
    g.fillStyle = '#2e2418';
    g.fillRect(jx + 2, 407, 18, 8);
  }
  g.strokeStyle = '#8a7a56';
  g.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(330, 596 - i * 6, 40 - i * 7, 12 - i * 2, 0, 0, Math.PI * 2);
    g.stroke();
  }
  // Pegboard with hanging tools.
  g.fillStyle = 'rgba(20,26,38,0.55)';
  roundedRect(g, 216, 250, 230, 150, 8);
  g.fill();
  g.strokeStyle = 'rgba(150,170,195,0.25)';
  g.lineWidth = 1.6;
  for (let px = 232; px < 440; px += 24) {
    for (let py = 266; py < 392; py += 24) {
      g.beginPath();
      g.arc(px, py, 2, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // Saw, hammer, wrench silhouettes.
  g.fillStyle = '#8a94a4';
  polygon(g, [[240, 286], [330, 300], [330, 316], [240, 306]], '#8a94a4');
  g.fillStyle = '#6d4a2c';
  roundedRect(g, 226, 282, 20, 30, 5);
  g.fill();
  g.strokeStyle = '#c9a876';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(372, 300);
  g.lineTo(372, 356);
  g.stroke();
  g.fillStyle = '#5b6675';
  roundedRect(g, 356, 282, 34, 18, 4);
  g.fill();
  g.strokeStyle = '#8a94a4';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(418, 292);
  g.lineTo(410, 348);
  g.stroke();
  ellipse(g, 420, 286, 9, 9, '#8a94a4');
}

function paintBarrelsAndOars(g) {
  groundShadow(g, 560, 616, 190, 0.4);
  for (const [bx, by, s] of [[492, 512, 1], [566, 528, 0.88], [526, 440, 0.8]]) {
    const w = 62 * s;
    const h = 96 * s;
    const grad = g.createLinearGradient(bx, by, bx + w, by);
    grad.addColorStop(0, '#453014');
    grad.addColorStop(0.5, '#6d4a2c');
    grad.addColorStop(1, '#38240f');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(bx + 5, by);
    g.quadraticCurveTo(bx - 5, by + h / 2, bx + 5, by + h);
    g.lineTo(bx + w - 5, by + h);
    g.quadraticCurveTo(bx + w + 5, by + h / 2, bx + w - 5, by);
    g.closePath();
    g.fill();
    ellipse(g, bx + w / 2, by, w / 2 - 4, 7 * s, '#7a5630');
    g.strokeStyle = '#23201c';
    g.lineWidth = 4;
    for (const hy of [by + h * 0.22, by + h * 0.78]) {
      g.beginPath();
      g.moveTo(bx - 2, hy);
      g.quadraticCurveTo(bx + w / 2, hy + 7, bx + w + 2, hy);
      g.stroke();
    }
  }
  // Oars leaning on the wall.
  for (const [ox, lean] of [[668, -0.16], [700, -0.1]]) {
    g.save();
    g.translate(ox, 612);
    g.rotate(lean);
    g.strokeStyle = '#8a6238';
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -238);
    g.stroke();
    g.fillStyle = '#7a5630';
    g.beginPath();
    g.ellipse(0, -266, 9.5, 40, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

function paintCabinet(g, t, state) {
  const x = 762;
  const y = 300;
  const w = 168;
  const h = 312;
  groundShadow(g, x + w / 2, 618, 200, 0.45);
  // Cabinet body.
  woodBoards(g, x, y, w, h, 42, '#4d5a4a', '#33402f', 173);
  g.strokeStyle = '#222b20';
  g.lineWidth = 5;
  g.strokeRect(x, y, w, h);
  g.fillStyle = '#3c4a3a';
  g.fillRect(x - 8, y - 14, w + 16, 16);
  const open = has(state, FLAG.cabinetOpen);
  if (!open) {
    // Closed doors with a brass padlock.
    g.strokeStyle = 'rgba(16,22,16,0.7)';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(x + w / 2, y + 8);
    g.lineTo(x + w / 2, y + h - 8);
    g.stroke();
    for (const px of [x + 18, x + w - 18]) {
      g.strokeStyle = 'rgba(16,22,16,0.45)';
      g.lineWidth = 2.6;
      g.strokeRect(px - 26, y + 34, 52, 96);
      g.strokeRect(px - 26, y + 168, 52, 96);
    }
    g.strokeStyle = '#c9a227';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(x + w / 2, y + 138, 13, Math.PI, 0);
    g.stroke();
    const lockGrad = g.createLinearGradient(x + w / 2 - 16, y + 138, x + w / 2 + 16, y + 138);
    lockGrad.addColorStop(0, '#8a6a1c');
    lockGrad.addColorStop(0.5, '#e8c65a');
    lockGrad.addColorStop(1, '#8a6a1c');
    g.fillStyle = lockGrad;
    roundedRect(g, x + w / 2 - 16, y + 138, 32, 34, 5);
    g.fill();
    ellipse(g, x + w / 2, y + 152, 4.4, 5.4, '#4d3a0c');
    radialGlow(g, x + w / 2, y + 155, 40, 'rgba(255,220,150,0.45)', 0.28 + 0.12 * Math.sin(t * 2.2));
  } else {
    // Open: shelves with bottles, tins, and the oil can until taken.
    g.fillStyle = '#1c261c';
    g.fillRect(x + 8, y + 8, w - 16, h - 16);
    for (const sy of [y + 108, y + 206]) {
      g.fillStyle = '#33402f';
      g.fillRect(x + 8, sy, w - 16, 9);
    }
    const bottle = (bx, by, colour, bh) => {
      g.fillStyle = colour;
      roundedRect(g, bx, by - bh, 20, bh, 5);
      g.fill();
      g.fillRect(bx + 6, by - bh - 12, 8, 12);
      g.fillStyle = 'rgba(255,255,255,0.2)';
      g.fillRect(bx + 3, by - bh + 5, 5, bh - 12);
    };
    bottle(x + 22, y + 108, '#4d7a5e', 58);
    bottle(x + 52, y + 108, '#7a5a8e', 48);
    bottle(x + 118, y + 108, '#8e6a3c', 62);
    bottle(x + 26, y + 206, '#5e7a9a', 52);
    bottle(x + 122, y + 206, '#6d8e5a', 56);
    // Tins on the bottom shelf.
    for (const tx of [x + 24, x + 58, x + 92]) {
      g.fillStyle = '#8a94a4';
      roundedRect(g, tx, y + 262, 26, 34, 4);
      g.fill();
      g.fillStyle = '#b83a32';
      g.fillRect(tx, y + 274, 26, 9);
    }
    if (!has(state, FLAG.gotOil)) {
      // The oil can, centre shelf, catching the light.
      const ox = x + w / 2;
      const oy = y + 206;
      radialGlow(g, ox, oy - 34, 56, 'rgba(255,220,150,0.55)', 0.4 + 0.15 * Math.sin(t * 2.4));
      g.fillStyle = '#7a4a21';
      roundedRect(g, ox - 22, oy - 52, 44, 52, 6);
      g.fill();
      g.fillStyle = '#96602c';
      roundedRect(g, ox - 22, oy - 52, 17, 52, 6);
      g.fill();
      polygon(g, [[ox - 12, oy - 52], [ox + 2, oy - 78], [ox + 12, oy - 78], [ox + 8, oy - 52]], '#c9a227');
      g.fillStyle = PALETTE.parchment;
      roundedRect(g, ox - 15, oy - 36, 30, 19, 2);
      g.fill();
      g.fillStyle = '#7a4a21';
      g.font = 'bold 12px Georgia, serif';
      g.textAlign = 'center';
      g.fillText('OIL', ox, oy - 22);
    }
    // Doors swung open.
    g.fillStyle = '#43523f';
    polygon(g, [[x, y + 6], [x - 44, y + 30], [x - 44, y + h - 24], [x, y + h - 6]], '#43523f');
    polygon(g, [[x + w, y + 6], [x + w + 44, y + 30], [x + w + 44, y + h - 24], [x + w, y + h - 6]], '#3c4a3a');
  }
}

function paintHighShelf(g, t, state) {
  // High shelf with boxes, jars — and the spectacles, glinting.
  woodPlanks(g, 946, 292, 290, 15, 15, '#5d4026', '#38240f', 179);
  g.fillStyle = '#38240f';
  polygon(g, [[972, 307], [996, 307], [972, 334]], '#38240f');
  polygon(g, [[1210, 307], [1186, 307], [1210, 334]], '#38240f');
  const crate = (x, y, s, seed) => {
    woodPlanks(g, x, y, s, s, s / 3, '#6d4e2e', '#453014', seed);
    g.strokeStyle = '#33241a';
    g.lineWidth = 3.4;
    g.strokeRect(x, y, s, s);
  };
  crate(962, 224, 68, 181);
  crate(1146, 232, 60, 191);
  for (const [jx, colour] of [[1048, '#7a9a8e'], [1080, '#b8863c'], [1112, '#5e7a9a']]) {
    g.fillStyle = colour;
    roundedRect(g, jx, 248, 26, 44, 6);
    g.fill();
    g.fillStyle = '#2e2418';
    g.fillRect(jx + 2, 240, 22, 9);
  }
  // Rolled charts.
  g.strokeStyle = '#e6d6ae';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(1036, 284);
  g.lineTo(1136, 276);
  g.stroke();
  g.strokeStyle = '#c9b98f';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(1086, 272);
  g.lineTo(1086, 288);
  g.stroke();

  if (!has(state, FLAG.gotSpectacles)) {
    // Spectacles on the shelf edge, catching the moon shaft.
    const sx = 1092;
    const sy = 288;
    const glint = 0.5 + 0.5 * Math.sin(t * 2.8);
    radialGlow(g, sx, sy - 6, 44, 'rgba(255,240,200,0.7)', 0.35 + 0.3 * glint);
    g.strokeStyle = '#e8c65a';
    g.lineWidth = 3;
    for (const cx of [-13, 13]) {
      g.beginPath();
      g.ellipse(sx + cx, sy - 6, 11, 7.5, 0, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(200,225,245,0.4)';
      g.beginPath();
      g.ellipse(sx + cx, sy - 6, 9, 6, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.moveTo(sx - 2, sy - 8);
    g.lineTo(sx + 2, sy - 8);
    g.stroke();
    // Sparkle cross.
    g.strokeStyle = `rgba(255,248,220,${0.5 + 0.5 * glint})`;
    g.lineWidth = 2.2;
    const sp = 7 + glint * 6;
    g.beginPath();
    g.moveTo(sx - 13 - sp, sy - 8);
    g.lineTo(sx - 13 + sp, sy - 8);
    g.moveTo(sx - 13, sy - 8 - sp);
    g.lineTo(sx - 13, sy - 8 + sp);
    g.stroke();
  }
}

function paintNetAndLadder(g) {
  // Fishing net hanging on the wall, floats along its top.
  g.strokeStyle = 'rgba(170,190,175,0.4)';
  g.lineWidth = 1.6;
  const nx = 150;
  const ny = 150;
  const nw = 210;
  const nh = 190;
  for (let i = 0; i <= 8; i++) {
    g.beginPath();
    g.moveTo(nx + (nw / 8) * i, ny);
    g.quadraticCurveTo(nx + (nw / 8) * i + 8, ny + nh / 2, nx + (nw / 8) * i, ny + nh);
    g.stroke();
  }
  for (let i = 0; i <= 7; i++) {
    g.beginPath();
    g.moveTo(nx, ny + (nh / 7) * i);
    g.quadraticCurveTo(nx + nw / 2, ny + (nh / 7) * i + 12, nx + nw, ny + (nh / 7) * i);
    g.stroke();
  }
  for (let i = 0; i < 6; i++) {
    ellipse(g, nx + 18 + i * 36, ny - 4, 8, 8, i % 2 ? '#b83a32' : '#e8dcc0');
  }
  // Ladder to a loft hatch.
  g.strokeStyle = '#5d4026';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(1216, 612);
  g.lineTo(1196, 330);
  g.moveTo(1252, 612);
  g.lineTo(1232, 330);
  g.stroke();
  g.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const y = 368 + i * 38;
    const off = (612 - y) * 0.07;
    g.beginPath();
    g.moveTo(1216 - off + 14, y);
    g.lineTo(1252 - off - 14, y);
    g.stroke();
  }
}

function paintBoathouseFront(g, t) {
  gradientRect(g, 0, 620, VIEW.width, 100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,14,0.55)']]);
}

function boathouseHotspots(state) {
  const spots = [
    {
      id: 'door', name: 'door to the dock', x: 46, y: 324, w: 104, h: 212,
      stand: { x: 168, y: 606 }, verb: 'Go through',
      action(api) { api.sound('doorCreak'); api.goto('dock'); },
    },
    {
      id: 'workbench', name: 'workbench', x: 190, y: 240, w: 290, h: 230,
      stand: { x: 340, y: 612 }, verb: 'Look at',
      action(api) {
        api.say([
          'Tam’s workbench: a vice, three hammers, and a lantern in pieces since spring.',
          '“It’ll keep,” he says. Everything here will keep. That is the trouble.',
        ]);
      },
    },
    {
      id: 'barrels', name: 'barrels', x: 484, y: 432, w: 170, h: 188,
      stand: { x: 566, y: 618 }, verb: 'Look at',
      action(api) {
        api.say(['Tar, salt fish, and something that gurgles. Best not to ask.']);
      },
    },
    {
      id: 'oars', name: 'oars', x: 640, y: 320, w: 110, h: 300,
      stand: { x: 680, y: 612 }, verb: 'Look at',
      action(api) {
        api.say(['Spare oars, worn smooth as soap. The Nightingale rows like a dream, Tam says.']);
      },
    },
    {
      id: 'cabinet', name: 'oil cabinet', x: 714, y: 286, w: 264, h: 332,
      stand: { x: 846, y: 614 }, verb: has(state, FLAG.cabinetOpen) ? 'Look in' : 'Open',
      action(api) { cabinetAction(api, state); },
    },
    {
      id: 'net', name: 'fishing net', x: 142, y: 138, w: 226, h: 212,
      stand: { x: 260, y: 604 }, verb: 'Look at',
      action(api) {
        api.say([
          'The net Tam mends every winter and uses every spring.',
          'It has caught fish, boots, and once — legend says — a wedding ring.',
        ]);
      },
    },
  ];
  if (!has(state, FLAG.gotSpectacles)) {
    spots.push({
      id: 'shelf', name: 'high shelf', x: 940, y: 206, w: 302, h: 112,
      stand: { x: 1086, y: 610 }, verb: 'Reach for',
      action(api) {
        api.flag(FLAG.sawSpectacles);
        api.pose('reach', 0.9);
        api.say([
          'There — Tam’s spectacles, glinting on the high shelf. How did they get up there?',
          'Too high to reach. I need something long… the boat hook!',
        ]);
      },
    });
  } else {
    spots.push({
      id: 'shelf', name: 'high shelf', x: 940, y: 206, w: 302, h: 112,
      stand: { x: 1086, y: 610 }, verb: 'Look at',
      action(api) {
        api.say(['Crates, jars, and charts of a river that changes its mind every spring.']);
      },
    });
  }
  return spots;
}

function cabinetAction(api, state) {
  if (!has(state, FLAG.cabinetOpen)) {
    api.sound('click');
    api.say([
      'Locked. The oil lives in here, Tam says, safe from gulls and apprentices.',
      has(state, FLAG.gotKey)
        ? 'Wait — I have the brass key now. Use it on the lock.'
        : 'The key is on Tam’s belt. He will need his spectacles to find it.',
    ]);
    return;
  }
  if (!has(state, FLAG.gotOil)) {
    api.flag(FLAG.gotOil);
    api.give('oil');
    api.sound('pickup');
    api.pose('carry', 0.8);
    api.say(['The oil can, full to the brim. One part of the puzzle down.']);
  } else {
    api.say(['Bottles, tins, and a smell like a workshop’s memory. Nothing else I need.']);
  }
}
