// Inside Tam's hut: stove glow, kettle steam, Marmalade the cat on the rug, and Old Tam
// himself in the big armchair, squinting at a world gone blurry without his spectacles.

import {
  PALETTE, VIEW, gradientRect, radialGlow, ellipse, polygon, roundedRect,
  woodBoards, woodPlanks, windowLight, seededRandom,
} from '../paint.js';
import { drawTam, drawTamSpectacles, drawCat, groundShadow } from '../actors.js';
import { FLAG, has } from '../state.js';
import { talkToTam } from '../story.js';

export const hutScene = {
  id: 'hut',
  title: "Tam's Hut",
  walk: { minX: 90, maxX: 1190, topY: 552, bottomY: 624 },
  entries: { dock: { x: 1120, y: 606 }, start: { x: 1120, y: 606 } },
  paintBack: paintHutBack,
  paintFront: paintHutFront,
  hotspots: hutHotspots,
};

function paintHutBack(g, t, state) {
  // Board walls in warm shadow.
  woodBoards(g, 0, 0, VIEW.width, 540, 86, '#5a4230', '#3a2a1c', 131);
  gradientRect(g, 0, 0, VIEW.width, 540, [[0, 'rgba(10,8,18,0.55)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(10,8,18,0.35)']]);
  // Floorboards.
  woodPlanks(g, 0, 532, VIEW.width, 188, 34, '#5d4026', '#3c2812', 137);
  gradientRect(g, 0, 532, VIEW.width, 188, [[0, 'rgba(0,0,0,0.05)'], [1, 'rgba(6,6,14,0.5)']]);
  // Ceiling beams.
  g.fillStyle = '#2e2015';
  for (const bx of [140, 470, 800, 1130]) g.fillRect(bx, 0, 30, 74);
  g.fillRect(0, 64, VIEW.width, 16);

  paintHutWindow(g, t);
  paintStove(g, t, state);
  paintMantelShelf(g, t, state);
  paintWallPicture(g);
  paintTable(g, t, state);
  paintRugAndCat(g, t, state);

  // Tam in his armchair, spectacles once returned.
  drawTam(g, 940, 616, t, has(state, FLAG.metTam));
  if (has(state, FLAG.tamCanSee)) drawTamSpectacles(g, 940, 616, t);

  // Door back to the dock.
  g.fillStyle = '#241a12';
  g.fillRect(1148, 330, 92, 202);
  const doorGrad = g.createLinearGradient(1152, 330, 1236, 532);
  doorGrad.addColorStop(0, '#5d4026');
  doorGrad.addColorStop(1, '#3c2812');
  g.fillStyle = doorGrad;
  g.fillRect(1153, 335, 82, 197);
  g.strokeStyle = 'rgba(30,18,8,0.65)';
  g.lineWidth = 2.4;
  for (const dx of [1174, 1194, 1214]) {
    g.beginPath();
    g.moveTo(dx, 335);
    g.lineTo(dx, 532);
    g.stroke();
  }
  ellipse(g, 1166, 438, 5, 5, '#c9a227');
  // Coat hooks with Tam's oilskin and hat.
  g.fillStyle = '#33241a';
  g.fillRect(1064, 318, 70, 12);
  polygon(g, [[1078, 330], [1098, 330], [1106, 436], [1070, 436]], '#5d6e52');
  ellipse(g, 1088, 326, 17, 6, '#4d4238');
  polygon(g, [[1112, 330], [1130, 330], [1124, 392], [1116, 392]], PALETTE.scarfRed);

  // Hanging oil lamp, the room's warm heart.
  const sway = Math.sin(t * 0.8) * 3;
  g.strokeStyle = '#241a12';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(420, 80);
  g.lineTo(420 + sway, 150);
  g.stroke();
  radialGlow(g, 420 + sway, 176, 330, 'rgba(255,184,77,0.55)', 0.5);
  g.fillStyle = '#2e2a26';
  polygon(g, [[398 + sway, 150], [442 + sway, 150], [434 + sway, 168], [406 + sway, 168]], '#2e2a26');
  const flame = 0.9 + 0.1 * Math.sin(t * 8.7) * Math.sin(t * 3.9);
  ellipse(g, 420 + sway, 182, 9 * flame, 15 * flame, '#ffb84d');
  ellipse(g, 420 + sway, 186, 4.6, 8, '#fff3c4');
  g.strokeStyle = 'rgba(220,228,240,0.35)';
  g.lineWidth = 2;
  roundedRect(g, 406 + sway, 166, 28, 34, 8);
  g.stroke();
  g.fillStyle = '#2e2a26';
  g.fillRect(410 + sway, 200, 20, 8);
}

function paintHutWindow(g, t) {
  // Window onto the misty river, moon beyond.
  const x = 486;
  const y = 150;
  const w = 196;
  const h = 220;
  gradientRect(g, x, y, w, h, [[0, '#1d3355'], [1, '#33507a']]);
  ellipse(g, x + 138, y + 52, 24, 24, PALETTE.moonCream);
  radialGlow(g, x + 138, y + 52, 90, 'rgba(244,234,210,0.5)', 0.45);
  g.fillStyle = '#16263f';
  g.beginPath();
  g.moveTo(x, y + 168);
  g.quadraticCurveTo(x + 60, y + 138, x + 118, y + 158);
  g.quadraticCurveTo(x + 160, y + 170, x + w, y + 156);
  g.lineTo(x + w, y + h);
  g.lineTo(x, y + h);
  g.closePath();
  g.fill();
  for (let i = 0; i < 4; i++) {
    ellipse(g, x + 40 + i * 42 + Math.sin(t * 0.5 + i) * 8, y + 176 + i * 10, 52, 10, 'rgba(196,214,232,0.2)');
  }
  // Curtains.
  g.fillStyle = 'rgba(140,58,50,0.95)';
  polygon(g, [[x, y], [x + 44, y], [x + 30, y + h], [x, y + h]], 'rgba(140,58,50,0.95)');
  polygon(g, [[x + w, y], [x + w - 44, y], [x + w - 30, y + h], [x + w, y + h]], 'rgba(140,58,50,0.95)');
  g.strokeStyle = 'rgba(90,34,30,0.8)';
  g.lineWidth = 3;
  for (const cx of [x + 14, x + 28, x + w - 14, x + w - 28]) {
    g.beginPath();
    g.moveTo(cx, y + 6);
    g.lineTo(cx + (cx < x + w / 2 ? -6 : 6), y + h - 6);
    g.stroke();
  }
  g.strokeStyle = '#241a12';
  g.lineWidth = 7;
  g.strokeRect(x, y, w, h);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x + w / 2, y);
  g.lineTo(x + w / 2, y + h);
  g.moveTo(x, y + h / 2);
  g.lineTo(x + w, y + h / 2);
  g.stroke();
  // Windowsill plant.
  g.fillStyle = '#8a4a2c';
  polygon(g, [[x + 76, y + h + 2], [x + 104, y + h + 2], [x + 99, y + h + 26], [x + 81, y + h + 26]], '#8a4a2c');
  g.strokeStyle = '#4d7a44';
  g.lineWidth = 3.4;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    g.beginPath();
    g.moveTo(x + 90, y + h + 2);
    g.quadraticCurveTo(x + 90 + Math.cos(a) * 20, y + h - 16, x + 90 + Math.cos(a) * 30, y + h - 30 + Math.abs(i - 2.5) * 5);
    g.stroke();
  }
}

function paintStove(g, t, state) {
  const x = 108;
  groundShadow(g, x + 84, 618, 210, 0.45);
  // Flue pipe.
  g.fillStyle = '#2e2a26';
  g.fillRect(x + 118, 84, 30, 250);
  g.fillStyle = 'rgba(255,220,190,0.08)';
  g.fillRect(x + 122, 84, 7, 250);
  // Stove body.
  const bodyGrad = g.createLinearGradient(x, 330, x + 190, 330);
  bodyGrad.addColorStop(0, '#3a3632');
  bodyGrad.addColorStop(0.5, '#524c46');
  bodyGrad.addColorStop(1, '#2c2824');
  g.fillStyle = bodyGrad;
  roundedRect(g, x, 330, 192, 252, 16);
  g.fill();
  g.fillStyle = '#211d1a';
  roundedRect(g, x - 8, 316, 208, 22, 8);
  g.fill();
  for (const lx of [x + 16, x + 156]) {
    g.fillStyle = '#211d1a';
    g.fillRect(lx, 580, 20, 36);
  }
  // Fire door with glowing grate.
  g.fillStyle = '#1a1714';
  roundedRect(g, x + 34, 408, 124, 128, 12);
  g.fill();
  const fireFlicker = 0.88 + 0.12 * Math.sin(t * 9.7) * Math.sin(t * 5.3);
  radialGlow(g, x + 96, 472, 130, 'rgba(255,140,50,0.65)', 0.55 * fireFlicker);
  for (let i = 0; i < 5; i++) {
    const fx = x + 52 + i * 22;
    const fh = (44 + 20 * Math.sin(t * 6 + i * 1.9)) * fireFlicker;
    ellipse(g, fx, 516 - fh / 2, 11, fh / 2, i % 2 ? '#ff9a3c' : '#ffb84d');
    ellipse(g, fx, 516 - fh / 3, 5.5, fh / 3, '#fff3c4');
  }
  g.fillStyle = '#3a2412';
  roundedRect(g, x + 44, 502, 104, 16, 7);
  g.fill();
  g.strokeStyle = '#0f0d0b';
  g.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(x + 40, 428 + i * 28);
    g.lineTo(x + 152, 428 + i * 28);
    g.stroke();
  }
  // Kettle on top, steaming.
  const kx = x + 62;
  const ky = 316;
  g.fillStyle = '#39424f';
  g.beginPath();
  g.ellipse(kx, ky - 26, 42, 30, 0, Math.PI, 0);
  g.lineTo(kx + 42, ky);
  g.lineTo(kx - 42, ky);
  g.closePath();
  g.fill();
  polygon(g, [[kx + 34, ky - 38], [kx + 62, ky - 56], [kx + 66, ky - 48], [kx + 42, ky - 24]], '#39424f');
  g.strokeStyle = '#2c333e';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(kx, ky - 44, 26, Math.PI * 1.05, Math.PI * 1.95);
  g.stroke();
  ellipse(g, kx, ky - 58, 8, 5, '#2c333e');
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.35 + i / 3) % 1;
    ellipse(
      g, kx + 64 + Math.sin(p * 7 + i) * 7, ky - 62 - p * 56,
      5 + p * 11, 4 + p * 8, `rgba(235,242,250,${0.4 * (1 - p)})`,
    );
  }
  // The wick drying on the stove rail, once placed there.
  if (has(state, FLAG.tookWick) && !has(state, FLAG.wickDry) && state.wickOnStove) {
    g.strokeStyle = '#cdbb96';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(x + 128, 322);
    g.bezierCurveTo(x + 140, 306, x + 156, 322, x + 168, 308);
    g.stroke();
  }
  // Log basket beside the stove.
  g.fillStyle = '#6d4a2c';
  polygon(g, [[x + 202, 540], [x + 268, 540], [x + 258, 612], [x + 212, 612]], '#6d4a2c');
  g.strokeStyle = 'rgba(40,24,10,0.6)';
  g.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(x + 204, 558 + i * 20);
    g.lineTo(x + 266, 558 + i * 20);
    g.stroke();
  }
  for (const [lx, ly, a] of [[x + 222, 532, -0.4], [x + 242, 528, 0.3], [x + 232, 518, 0.05]]) {
    g.save();
    g.translate(lx, ly);
    g.rotate(a);
    g.fillStyle = '#7a5630';
    roundedRect(g, -11, -30, 22, 44, 9);
    g.fill();
    ellipse(g, 0, -30, 11, 5, '#c9a876');
    g.restore();
  }
}

function paintMantelShelf(g, t, state) {
  // Shelf above the stove: jars, a clock, and the matches.
  woodPlanks(g, 84, 252, 240, 16, 16, '#6d4a2c', '#453014', 139);
  g.fillStyle = '#453014';
  polygon(g, [[104, 268], [128, 268], [104, 292]], '#453014');
  polygon(g, [[296, 268], [272, 268], [296, 292]], '#453014');
  // Jars.
  for (const [jx, colour] of [[118, '#7a9a8e'], [152, '#b8863c'], [186, '#8e5a6d']]) {
    g.fillStyle = colour;
    roundedRect(g, jx, 208, 28, 44, 6);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.22)';
    roundedRect(g, jx + 4, 212, 8, 36, 4);
    g.fill();
    g.fillStyle = '#453014';
    g.fillRect(jx + 2, 200, 24, 9);
  }
  // Clock, hands near midnight.
  ellipse(g, 252, 222, 27, 27, '#3c2812');
  ellipse(g, 252, 222, 22, 22, PALETTE.parchment);
  g.strokeStyle = '#3c2812';
  g.lineWidth = 2.4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(252 + Math.cos(a) * 17, 222 + Math.sin(a) * 17);
    g.lineTo(252 + Math.cos(a) * 20, 222 + Math.sin(a) * 20);
    g.stroke();
  }
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(252, 222);
  g.lineTo(252 + Math.cos(-Math.PI / 2 + 0.5) * 12, 222 + Math.sin(-Math.PI / 2 + 0.5) * 12);
  g.moveTo(252, 222);
  g.lineTo(252 + Math.cos(-Math.PI / 2 + 0.08 + Math.sin(t * 0.2) * 0.01) * 17, 222 + Math.sin(-Math.PI / 2 + 0.08) * 17);
  g.stroke();
  // The matchbox, until taken.
  if (!has(state, FLAG.gotMatches)) {
    g.fillStyle = '#b83a32';
    roundedRect(g, 292, 230, 34, 20, 3);
    g.fill();
    g.fillStyle = PALETTE.parchment;
    g.fillRect(292, 230, 34, 7);
    radialGlow(g, 309, 240, 34, 'rgba(255,220,150,0.5)', 0.3 + 0.13 * Math.sin(t * 2.4));
  }
}

function paintWallPicture(g) {
  // A framed painting of the Nightingale in younger days.
  g.fillStyle = '#8a6a1c';
  g.fillRect(726, 158, 168, 118);
  gradientRect(g, 734, 166, 152, 102, [[0, '#e8a86d'], [0.6, '#c96a5e'], [1, '#5d4a6d']]);
  ellipse(g, 838, 196, 17, 17, '#f7e3b0');
  g.fillStyle = '#3d3a55';
  g.beginPath();
  g.moveTo(734, 238);
  g.quadraticCurveTo(810, 224, 886, 238);
  g.lineTo(886, 268);
  g.lineTo(734, 268);
  g.closePath();
  g.fill();
  g.fillStyle = '#241a12';
  polygon(g, [[766, 240], [842, 240], [828, 254], [778, 254]], '#241a12');
  g.fillRect(788, 216, 34, 24);
  g.strokeStyle = '#241a12';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(836, 240);
  g.lineTo(836, 196);
  g.stroke();
  ellipse(g, 836, 192, 4, 5, '#ffd98a');
}

function paintTable(g, t, state) {
  // Small table with teapot, mugs and an open ledger.
  groundShadow(g, 560, 622, 240, 0.4);
  woodPlanks(g, 452, 486, 216, 18, 18, '#6d4a2c', '#453014', 149);
  g.fillStyle = '#453014';
  g.fillRect(466, 504, 14, 112);
  g.fillRect(640, 504, 14, 112);
  // Ledger.
  g.fillStyle = PALETTE.parchment;
  polygon(g, [[500, 486], [548, 478], [548, 462], [500, 470]], PALETTE.parchment);
  polygon(g, [[548, 478], [596, 486], [596, 470], [548, 462]], '#e6d6ae');
  g.strokeStyle = 'rgba(90,70,40,0.7)';
  g.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(506, 474 + i * 5);
    g.lineTo(542, 468 + i * 5);
    g.moveTo(554, 468 + i * 5);
    g.lineTo(590, 474 + i * 5);
    g.stroke();
  }
  // Teapot and mugs.
  ellipse(g, 626, 466, 24, 19, '#3f6d8e');
  polygon(g, [[606, 460], [588, 448], [592, 442], [610, 452]], '#3f6d8e');
  g.strokeStyle = '#33566e';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(648, 464, 10, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  ellipse(g, 626, 448, 7, 4.4, '#33566e');
  for (const mx of [466, 492]) {
    g.fillStyle = mx === 466 ? '#b83a32' : '#3f6d8e';
    roundedRect(g, mx, 466, 20, 20, 3);
    g.fill();
  }
}

function paintRugAndCat(g, t, state) {
  // Braided rug and Marmalade asleep on it.
  const rugGrad = g.createRadialGradient(640, 606, 30, 640, 606, 240);
  rugGrad.addColorStop(0, '#8e4a3c');
  rugGrad.addColorStop(0.7, '#6d362c');
  rugGrad.addColorStop(1, '#4d261f');
  g.fillStyle = rugGrad;
  g.beginPath();
  g.ellipse(640, 608, 238, 44, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(242,228,196,0.35)';
  g.lineWidth = 3;
  for (const r of [196, 152, 108]) {
    g.beginPath();
    g.ellipse(640, 608, r, r * 0.185, 0, 0, Math.PI * 2);
    g.stroke();
  }
  drawCat(g, 640, 606, t, state.catAwakeUntil > t);
}

function paintHutFront(g, t) {
  // Warm light wash and soft foreground shadow at the edges.
  radialGlow(g, 640, 190, 620, 'rgba(255,190,100,0.35)', 0.32);
  gradientRect(g, 0, 620, VIEW.width, 100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(8,6,14,0.5)']]);
}

function hutHotspots(state) {
  const spots = [
    {
      id: 'tam', name: 'Old Tam', x: 838, y: 400, w: 210, h: 220,
      stand: { x: 786, y: 610 }, verb: 'Talk to',
      action(api) { talkToTam(api, state); },
    },
    {
      id: 'stove', name: 'stove', x: 96, y: 310, w: 220, h: 300,
      stand: { x: 356, y: 612 }, verb: 'Look at',
      action(api) {
        if (has(state, FLAG.tookWick) && !has(state, FLAG.wickDry) && state.wickOnStove) {
          api.say(['The wick is steaming gently. A little longer and it will be crisp.']);
        } else {
          api.say([
            'The stove ticks and mutters to itself. Warmest spot on the river.',
            'Good for drying things. Socks, gloves, lamp wicks…',
          ]);
        }
      },
    },
    {
      id: 'kettle', name: 'kettle', x: 128, y: 238, w: 110, h: 82,
      stand: { x: 330, y: 610 }, verb: 'Look at',
      action(api) {
        if (has(state, FLAG.teaMade)) {
          api.say(['The kettle has done its work. Tam is a happier man.']);
        } else if (has(state, FLAG.metTam)) {
          api.flag(FLAG.teaMade);
          api.give('tea');
          api.sound('pour');
          api.pose('carry', 0.8);
          api.say(['Tea, strong enough to stand a spoon in. Tam will appreciate this.']);
        } else {
          api.say(['The kettle is just coming to the boil. Tam will want tea when he wakes.']);
        }
      },
    },
    {
      id: 'cat', name: 'Marmalade the cat', x: 572, y: 548, w: 140, h: 72,
      stand: { x: 560, y: 618 }, verb: 'Stroke',
      action(api) {
        state.catAwakeUntil = api.time + 4;
        api.sound('catPurr');
        api.say([
          { speaker: 'narration', text: 'Marmalade opens one eye, decides you are acceptable, and purrs.' },
          'Chief mouser and deputy ferryman. The crossing runs on her say-so, really.',
        ]);
      },
    },
    {
      id: 'window', name: 'window', x: 480, y: 144, w: 208, h: 252,
      stand: { x: 584, y: 600 }, verb: 'Look out',
      action(api) {
        api.say([
          { speaker: 'narration', text: 'Mist, moonlight, and the far bank’s windows winking through.' },
          'Somewhere over there, a wedding party is waiting for this ferry.',
        ]);
      },
    },
    {
      id: 'picture', name: 'painting of the Nightingale', x: 720, y: 152, w: 180, h: 130,
      stand: { x: 810, y: 604 }, verb: 'Look at',
      action(api) {
        api.say([
          'The Nightingale in her youth, painted by Tam’s wife.',
          'He still talks to it before a crossing. For luck, he says.',
        ]);
      },
    },
    {
      id: 'table', name: 'ledger table', x: 446, y: 430, w: 228, h: 90,
      stand: { x: 560, y: 612 }, verb: 'Read',
      action(api) {
        api.say([
          { speaker: 'narration', text: 'The crossing ledger: forty years of names, weather, and river heights.' },
          'Tonight’s page is blank. It will not stay that way.',
        ]);
      },
    },
    {
      id: 'door', name: 'door to the dock', x: 1142, y: 324, w: 104, h: 212,
      stand: { x: 1136, y: 606 }, verb: 'Go through',
      action(api) { api.sound('doorCreak'); api.goto('dock'); },
    },
  ];
  if (!has(state, FLAG.gotMatches)) {
    spots.push({
      id: 'matches', name: 'box of matches', x: 282, y: 218, w: 54, h: 44,
      stand: { x: 340, y: 608 }, verb: 'Take',
      action(api) {
        if (!has(state, FLAG.metTam)) {
          api.say(['Tam’s matches. Better ask first — he counts them.']);
          return;
        }
        api.flag(FLAG.gotMatches);
        api.give('matches');
        api.sound('pickup');
        api.pose('reach', 0.7);
        api.say(['Three matches left. “Plenty,” Tam said. Easy for him to say.']);
      },
    });
  }
  return spots;
}
