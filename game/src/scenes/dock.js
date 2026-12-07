// The dock at Marrowgate: moonlit river, the moored night ferry, Tam's hut with its lit
// window, crates and a boat hook, the dark great lantern, and the ferry bell. Wren starts here.

import {
  PALETTE, VIEW, gradientRect, radialGlow, ellipse, polygon, blobPath,
  woodPlanks, mistBand, starField, paintMoon, moonGlitter, windowLight, signBoard, seededRandom,
} from '../paint.js';
import { drawGull, groundShadow } from '../actors.js';
import { FLAG, has } from '../state.js';

export const dockScene = {
  id: 'dock',
  title: 'Marrowgate Dock',
  walk: { minX: 70, maxX: 1210, topY: 548, bottomY: 622 },
  entries: {
    start: { x: 470, y: 600 },
    hut: { x: 238, y: 604 },
    boathouse: { x: 1140, y: 600 },
    lantern: { x: 872, y: 602 },
  },
  paintBack: paintDockBack,
  paintFront: paintDockFront,
  hotspots: dockHotspots,
};

function paintDockBack(g, t, state) {
  const lit = has(state, FLAG.lanternLit) && has(state, FLAG.lanternRaised);
  // Sky.
  gradientRect(g, 0, 0, VIEW.width, 360, [
    [0, PALETTE.nightDeep], [0.55, PALETTE.nightSky], [1, PALETTE.nightHorizon],
  ]);
  starField(g, 0, 0, VIEW.width, 300, 130, t, 11);
  paintMoon(g, 196, 104, 44);

  // Far bank: layered hill and pine silhouettes, a few lit windows across the river.
  g.fillStyle = '#1b2f4d';
  blobPath(g, [[0, 348], [180, 296], [420, 322], [700, 288], [980, 318], [1280, 300], [1280, 380], [0, 380]]);
  g.fill();
  g.fillStyle = '#14263f';
  blobPath(g, [[0, 366], [260, 326], [560, 352], [880, 322], [1280, 350], [1280, 400], [0, 400]]);
  g.fill();
  const rand = seededRandom(31);
  g.fillStyle = '#0f1f36';
  for (let i = 0; i < 46; i++) {
    const px = rand() * VIEW.width;
    const py = 322 + rand() * 34;
    const ph = 26 + rand() * 40;
    polygon(g, [[px - 9, py], [px, py - ph], [px + 9, py]], '#0f1f36');
  }
  for (const [wx, wy] of [[1052, 338], [1096, 346], [1148, 334], [330, 344]]) {
    g.fillStyle = 'rgba(255,205,120,0.9)';
    g.fillRect(wx, wy, 7, 9);
    radialGlow(g, wx + 3, wy + 4, 26, 'rgba(255,184,77,0.6)', 0.4);
  }

  // River.
  gradientRect(g, 0, 356, VIEW.width, 196, [
    [0, '#1d3d63'], [0.35, PALETTE.riverDark], [1, '#0a1a30'],
  ]);
  moonGlitter(g, 210, 366, 540, t, 47);
  g.strokeStyle = 'rgba(140,180,220,0.16)';
  g.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const ry = 372 + rand() * 160;
    const rx = rand() * VIEW.width;
    const rw = 26 + rand() * 90;
    g.beginPath();
    g.moveTo(rx, ry + Math.sin(t * 1.3 + i) * 1.6);
    g.lineTo(rx + rw, ry + Math.sin(t * 1.3 + i) * 1.6);
    g.stroke();
  }
  mistBand(g, 392, 46, t, 0.11, 53);
  mistBand(g, 452, 60, t * 0.8, 0.14, 59);

  paintFerry(g, t, state);
  paintHutExterior(g, t);
  paintBoathouseShed(g, t);

  // Dock planks.
  woodPlanks(g, 0, 516, VIEW.width, 150, 30, '#5a3d22', '#38240f', 61);
  gradientRect(g, 0, 516, VIEW.width, 150, [[0, 'rgba(20,36,66,0.25)'], [1, 'rgba(6,10,22,0.55)']]);
  g.fillStyle = '#2e1d0c';
  g.fillRect(0, 512, VIEW.width, 8);
  // Dock posts into the water.
  for (const px of [120, 420, 700, 1010, 1220]) {
    g.fillStyle = '#3c2812';
    g.fillRect(px, 500, 18, 66);
    ellipse(g, px + 9, 500, 10, 4, '#54381c');
  }

  paintCratesAndProps(g, t, state);
  paintSignpost(g);
  paintLanternPost(g, t, state, lit);
  paintBellPost(g, t);

  // Gull on its post by the water.
  g.fillStyle = '#4a3220';
  g.fillRect(326, 472, 13, 54);
  ellipse(g, 332, 472, 8, 4, '#6d4a2c');
  drawGull(g, 332, 472, t, 1, 0.72);

  if (lit) paintLanternBeam(g, t);
}

function paintFerry(g, t, state) {
  const departing = has(state, FLAG.finished);
  const drift = departing ? Math.min(1, state.endingT / 7) : 0;
  const bob = Math.sin(t * 0.9) * 3;
  const x = 688 + drift * 430;
  const y = 452 + bob - drift * 26;
  const s = 1 - drift * 0.34;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  // Reflection.
  g.globalAlpha = 0.24;
  ellipse(g, 150, 66, 190, 15, '#2e5a86');
  g.globalAlpha = 1;
  // Hull.
  const hullGrad = g.createLinearGradient(0, -6, 0, 62);
  hullGrad.addColorStop(0, '#5d3f24');
  hullGrad.addColorStop(1, '#33200e');
  g.fillStyle = hullGrad;
  g.beginPath();
  g.moveTo(-24, 0);
  g.lineTo(330, 0);
  g.quadraticCurveTo(318, 44, 262, 58);
  g.lineTo(46, 58);
  g.quadraticCurveTo(-6, 42, -24, 0);
  g.closePath();
  g.fill();
  g.fillStyle = '#8a6238';
  g.fillRect(-24, -6, 354, 9);
  g.fillStyle = PALETTE.parchment;
  g.font = 'bold 17px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('NIGHTINGALE', 128, 34);
  // Cabin with warm windows.
  g.fillStyle = '#4a3826';
  g.fillRect(66, -76, 176, 72);
  polygon(g, [[56, -76], [154, -106], [252, -76]], '#33241a');
  for (const wx of [86, 128, 170, 208]) {
    windowLight(g, wx, -62, 26, 34, t + wx);
    g.strokeStyle = '#2e1d0c';
    g.lineWidth = 3;
    g.strokeRect(wx, -62, 26, 34);
    g.beginPath();
    g.moveTo(wx + 13, -62);
    g.lineTo(wx + 13, -28);
    g.stroke();
  }
  // Silhouettes of waiting passengers in two windows.
  g.fillStyle = 'rgba(40,26,16,0.85)';
  ellipse(g, 141, -42, 8, 10, 'rgba(40,26,16,0.85)');
  ellipse(g, 183, -40, 7, 9, 'rgba(40,26,16,0.85)');
  // Mast, rigging, stern lantern.
  g.strokeStyle = '#2e1d0c';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(286, -4);
  g.lineTo(286, -150);
  g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = 'rgba(200,214,232,0.4)';
  g.beginPath();
  g.moveTo(286, -148);
  g.lineTo(322, -4);
  g.moveTo(286, -148);
  g.lineTo(248, -78);
  g.stroke();
  const sway = Math.sin(t * 1.4) * 4;
  g.strokeStyle = '#2e1d0c';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(286, -148);
  g.lineTo(286 + sway, -124);
  g.stroke();
  radialGlow(g, 286 + sway, -114, 44, 'rgba(255,184,77,0.65)', 0.55);
  g.fillStyle = '#2e1d0c';
  g.fillRect(278 + sway, -124, 16, 20);
  ellipse(g, 286 + sway, -114, 5, 7, PALETTE.lampCore);
  // Mooring rope to the dock.
  if (!departing) {
    g.strokeStyle = 'rgba(190,170,130,0.75)';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(6, 6);
    g.quadraticCurveTo(-60, 44, -118, 66);
    g.stroke();
  }
  g.restore();
}

function paintHutExterior(g, t) {
  // Stone-and-timber hut on the left, warm window, door ajar with light.
  g.fillStyle = '#3d4657';
  g.fillRect(36, 300, 300, 228);
  const rand = seededRandom(71);
  g.strokeStyle = 'rgba(16,22,36,0.55)';
  g.lineWidth = 2;
  for (let y = 322; y < 528; y += 26) {
    g.beginPath();
    g.moveTo(36, y);
    g.lineTo(336, y);
    g.stroke();
    for (let x = 36 + ((y / 26) % 2) * 34; x < 336; x += 68) {
      g.beginPath();
      g.moveTo(x, y - 26);
      g.lineTo(x, y);
      g.stroke();
    }
  }
  g.fillStyle = 'rgba(255,220,170,0.05)';
  for (let i = 0; i < 24; i++) g.fillRect(44 + rand() * 280, 308 + rand() * 210, 30, 12);
  // Roof with chimney and smoke.
  polygon(g, [[16, 306], [186, 196], [356, 306]], '#2c2118');
  polygon(g, [[16, 306], [186, 196], [356, 306], [336, 306], [186, 214], [36, 306]], '#3d2c1e');
  g.fillStyle = '#4d4238';
  g.fillRect(272, 196, 34, 66);
  g.fillRect(266, 188, 46, 12);
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.14 + i / 5) % 1;
    const sx = 289 + Math.sin(p * 6 + i) * 12 + p * 34;
    const sy = 186 - p * 92;
    ellipse(g, sx, sy, 10 + p * 26, 8 + p * 18, `rgba(196,214,232,${0.24 * (1 - p)})`);
  }
  // Window with curtains and a cat silhouette.
  windowLight(g, 76, 356, 86, 104, t);
  g.fillStyle = 'rgba(120,50,44,0.9)';
  polygon(g, [[76, 356], [104, 356], [96, 460], [76, 460]], 'rgba(120,50,44,0.9)');
  polygon(g, [[162, 356], [134, 356], [142, 460], [162, 460]], 'rgba(120,50,44,0.9)');
  ellipse(g, 119, 446, 17, 11, 'rgba(40,26,16,0.9)');
  polygon(g, [[106, 438], [108, 426], [116, 436]], 'rgba(40,26,16,0.9)');
  polygon(g, [[124, 436], [132, 426], [134, 438]], 'rgba(40,26,16,0.9)');
  g.strokeStyle = '#241a12';
  g.lineWidth = 5;
  g.strokeRect(76, 356, 86, 104);
  g.beginPath();
  g.moveTo(119, 356);
  g.lineTo(119, 460);
  g.moveTo(76, 408);
  g.lineTo(162, 408);
  g.stroke();
  // Door, warm light at its edges.
  g.fillStyle = '#241a12';
  g.fillRect(206, 372, 76, 156);
  const doorGrad = g.createLinearGradient(210, 372, 278, 528);
  doorGrad.addColorStop(0, '#6d4a2c');
  doorGrad.addColorStop(1, '#4a3220');
  g.fillStyle = doorGrad;
  g.fillRect(211, 377, 66, 151);
  g.strokeStyle = 'rgba(30,18,8,0.6)';
  g.lineWidth = 2.4;
  for (const dx of [228, 245, 262]) {
    g.beginPath();
    g.moveTo(dx, 377);
    g.lineTo(dx, 528);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,205,120,0.85)';
  g.lineWidth = 2;
  g.strokeRect(209, 375, 70, 153);
  ellipse(g, 266, 456, 5, 5, '#c9a227');
  radialGlow(g, 244, 452, 90, 'rgba(255,184,77,0.45)', 0.3);
  signBoard(g, 196, 330, 96, 34, ['FERRYMAN']);
}

function paintBoathouseShed(g, t) {
  // The boathouse at the right edge, door ajar, moon shaft on its roof.
  g.fillStyle = '#2f3a4a';
  g.fillRect(1128, 330, 152, 198);
  polygon(g, [[1112, 334], [1204, 262], [1296, 334]], '#241c14');
  g.fillStyle = '#1d2735';
  g.fillRect(1168, 396, 66, 132);
  g.strokeStyle = 'rgba(160,190,220,0.35)';
  g.lineWidth = 2;
  g.strokeRect(1168, 396, 66, 132);
  windowLight(g, 1146, 356, 34, 30, t * 0.7);
  g.strokeStyle = '#241a12';
  g.lineWidth = 3;
  g.strokeRect(1146, 356, 34, 30);
  signBoard(g, 1150, 300, 108, 32, ['BOATHOUSE']);
  // Path of pale stones leading right.
  const rand = seededRandom(83);
  for (let i = 0; i < 7; i++) {
    ellipse(g, 1090 + i * 26 + rand() * 8, 566 + (i % 2) * 22, 17, 6, 'rgba(150,168,190,0.35)');
  }
}

function paintCratesAndProps(g, t, state) {
  // Crates centre stage, barrels, rope coil, bucket.
  groundShadow(g, 612, 612, 230, 0.4);
  const crate = (x, y, s, seed) => {
    woodPlanks(g, x, y, s, s, s / 3, '#7a5630', '#4a3220', seed);
    g.strokeStyle = '#3c2812';
    g.lineWidth = 4;
    g.strokeRect(x, y, s, s);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + s, y + s);
    g.moveTo(x + s, y);
    g.lineTo(x, y + s);
    g.stroke();
  };
  crate(540, 516, 92, 91);
  crate(636, 532, 76, 97);
  crate(566, 442, 74, 103);
  // A stencilled label on the top crate.
  g.fillStyle = 'rgba(242,228,196,0.85)';
  g.font = 'bold 13px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('MAIL', 603, 478);
  g.font = '11px Georgia, serif';
  g.fillText('FAR BANK', 603, 494);
  // Barrels.
  for (const [bx, by] of [[486, 548], [726, 556]]) {
    const grad = g.createLinearGradient(bx, by, bx + 52, by);
    grad.addColorStop(0, '#54381c');
    grad.addColorStop(0.5, '#7a5630');
    grad.addColorStop(1, '#453014');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(bx + 4, by);
    g.quadraticCurveTo(bx - 4, by + 34, bx + 4, by + 68);
    g.lineTo(bx + 48, by + 68);
    g.quadraticCurveTo(bx + 56, by + 34, bx + 48, by);
    g.closePath();
    g.fill();
    ellipse(g, bx + 26, by, 22, 6, '#8a6238');
    g.strokeStyle = '#2e2a26';
    g.lineWidth = 4;
    for (const hy of [by + 14, by + 54]) {
      g.beginPath();
      g.moveTo(bx - 1, hy);
      g.quadraticCurveTo(bx + 26, hy + 6, bx + 53, hy);
      g.stroke();
    }
  }
  // Rope coil and bucket.
  g.strokeStyle = '#b39b6d';
  g.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(452, 606 - i * 6, 34 - i * 6, 11 - i * 2, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = '#5b6675';
  polygon(g, [[392, 578], [428, 578], [422, 616], [398, 616]], '#5b6675');
  ellipse(g, 410, 578, 18, 5, '#39424f');
  ellipse(g, 410, 578, 14, 3.6, '#2e5a86');
  // The boat hook leaning on the crates, until taken.
  if (!has(state, FLAG.tookHook)) {
    g.strokeStyle = '#8a6238';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(520, 614);
    g.lineTo(584, 452);
    g.stroke();
    g.strokeStyle = '#c9a227';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(592, 444, 11, Math.PI * 0.85, Math.PI * 2.1);
    g.stroke();
    radialGlow(g, 588, 448, 30, 'rgba(255,220,150,0.5)', 0.3 + 0.14 * Math.sin(t * 2.4));
  }
}

function paintSignpost(g) {
  g.fillStyle = '#4a3220';
  g.fillRect(424, 420, 12, 150);
  signBoard(g, 356, 404, 150, 40, ['MARROWGATE', 'FERRY']);
  signBoard(g, 386, 452, 118, 32, ['← FAR BANK']);
}

function paintLanternPost(g, t, state, lit) {
  const x = 884;
  groundShadow(g, x, 618, 90, 0.45);
  // Iron post with ladder rungs and a crossbar.
  g.fillStyle = '#232b3a';
  g.fillRect(x - 7, 238, 14, 380);
  g.fillStyle = '#2e3850';
  g.fillRect(x - 7, 238, 5, 380);
  g.fillRect(x - 44, 252, 88, 9);
  g.strokeStyle = '#39445c';
  g.lineWidth = 4;
  for (let y = 300; y < 600; y += 34) {
    g.beginPath();
    g.moveTo(x - 16, y);
    g.lineTo(x + 16, y);
    g.stroke();
  }
  polygon(g, [[x - 34, 618], [x + 34, 618], [x + 18, 584], [x - 18, 584]], '#2c3648');
  // The great lantern housing.
  const ly = 150;
  if (lit) radialGlow(g, x, ly + 44, 240, 'rgba(255,184,77,0.75)', 0.8);
  g.fillStyle = '#1b2334';
  polygon(g, [[x - 52, ly + 6], [x, ly - 34], [x + 52, ly + 6]], '#1b2334');
  ellipse(g, x, ly - 38, 7, 7, '#39445c');
  g.fillStyle = '#232b3a';
  g.fillRect(x - 46, ly + 4, 92, 88);
  const glassGrad = g.createLinearGradient(x, ly + 10, x, ly + 86);
  if (lit) {
    const flicker = 0.94 + 0.06 * Math.sin(t * 9.1) * Math.sin(t * 4.3);
    glassGrad.addColorStop(0, `rgba(255,243,196,${flicker})`);
    glassGrad.addColorStop(1, `rgba(255,170,60,${flicker})`);
  } else {
    glassGrad.addColorStop(0, '#33465f');
    glassGrad.addColorStop(1, '#1d2c42');
  }
  g.fillStyle = glassGrad;
  g.fillRect(x - 38, ly + 12, 76, 72);
  if (lit) ellipse(g, x, ly + 50, 13, 20, '#fff8dd');
  else ellipse(g, x, ly + 66, 10, 13, 'rgba(120,140,165,0.5)');
  g.strokeStyle = '#141b29';
  g.lineWidth = 4;
  g.strokeRect(x - 38, ly + 12, 76, 72);
  g.beginPath();
  g.moveTo(x, ly + 12);
  g.lineTo(x, ly + 84);
  g.stroke();
  g.fillStyle = '#1b2334';
  g.fillRect(x - 50, ly + 90, 100, 10);
  if (!lit) {
    // A wisp of mist curling out of the dark lantern.
    mistBand(g, ly + 40, 26, t * 1.3, 0.1, 107);
  }
}

function paintLanternBeam(g, t) {
  // A slow sweeping beam across the river once the lantern is raised.
  const sweep = Math.sin(t * 0.35) * 0.16;
  g.save();
  g.translate(884, 194);
  g.rotate(-0.1 + sweep);
  const grad = g.createLinearGradient(0, 0, 760, 0);
  grad.addColorStop(0, 'rgba(255,220,150,0.34)');
  grad.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(760, -120);
  g.lineTo(760, 150);
  g.closePath();
  g.fill();
  g.restore();
}

function paintBellPost(g, t) {
  const x = 990;
  groundShadow(g, x, 616, 70, 0.4);
  g.fillStyle = '#4a3220';
  g.fillRect(x - 6, 392, 12, 224);
  g.fillRect(x - 42, 392, 84, 10);
  g.strokeStyle = '#6d4a2c';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(x - 38, 402);
  g.lineTo(x - 6, 440);
  g.moveTo(x + 38, 402);
  g.lineTo(x + 6, 440);
  g.stroke();
  // Brass bell with a rope.
  const sway = Math.sin(t * 1.1) * 2.4;
  g.save();
  g.translate(x + sway, 402);
  const bellGrad = g.createLinearGradient(-24, 0, 24, 0);
  bellGrad.addColorStop(0, '#8a6a1c');
  bellGrad.addColorStop(0.45, '#e8c65a');
  bellGrad.addColorStop(1, '#8a6a1c');
  g.fillStyle = bellGrad;
  g.beginPath();
  g.moveTo(-9, 8);
  g.quadraticCurveTo(-22, 26, -25, 52);
  g.lineTo(25, 52);
  g.quadraticCurveTo(22, 26, 9, 8);
  g.closePath();
  g.fill();
  ellipse(g, 0, 54, 26, 6, '#a8822a');
  ellipse(g, 0, 60, 6, 6, '#5d4a14');
  g.restore();
  g.strokeStyle = '#b39b6d';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x + sway, 462);
  g.quadraticCurveTo(x + 8, 520, x + 2, 566);
  g.stroke();
  ellipse(g, x + 2, 570, 6, 8, '#8a6238');
}

function paintDockFront(g, t, state) {
  mistBand(g, 586, 54, t * 0.7, 0.13, 113);
  // Foreground post silhouettes framing the shot.
  g.fillStyle = 'rgba(10,16,30,0.85)';
  g.fillRect(-14, 430, 34, 290);
  ellipse(g, 3, 430, 20, 7, 'rgba(10,16,30,0.85)');
  g.fillRect(1258, 470, 36, 250);
  ellipse(g, 1276, 470, 20, 7, 'rgba(10,16,30,0.85)');
}

function dockHotspots(state) {
  const spots = [
    {
      id: 'hutDoor', name: "Tam's hut door", x: 200, y: 366, w: 92, h: 166,
      stand: { x: 252, y: 606 }, verb: 'Go to',
      action(api) { api.sound('doorCreak'); api.goto('hut'); },
    },
    {
      id: 'hutWindow', name: 'hut window', x: 70, y: 350, w: 98, h: 116,
      stand: { x: 150, y: 600 }, verb: 'Look through',
      action(api) {
        api.say([
          { speaker: 'narration', text: 'Warm light, a kettle’s steam, and Marmalade the cat asleep in the window.' },
          'Tam will be in his chair. He always is, before a crossing.',
        ]);
      },
    },
    {
      id: 'signpost', name: 'signpost', x: 352, y: 398, w: 158, h: 96,
      stand: { x: 430, y: 604 }, verb: 'Read',
      action(api) {
        api.say([
          { speaker: 'sign', text: 'MARROWGATE FERRY. Crossings at dusk, midnight, and whenever the bell rings.' },
          'No bell, no crossing. And no lantern, no bell — Tam’s rule.',
        ]);
      },
    },
    {
      id: 'crates', name: 'mail crates', x: 536, y: 438, w: 216, h: 176,
      stand: { x: 612, y: 618 }, verb: 'Look at',
      action(api) {
        api.say([
          'Mail for the far bank, and a wedding cake in the top crate, if the label tells true.',
          'The whole village is waiting on tonight’s crossing.',
        ]);
      },
    },
    {
      id: 'gull', name: 'gull', x: 292, y: 416, w: 84, h: 64,
      stand: { x: 356, y: 598 }, verb: 'Talk to',
      action(api) {
        api.sound('gullCry');
        api.say([
          { speaker: 'narration', text: 'The gull regards you the way harbourmasters regard weather.' },
          'Evening, Admiral. No, I have not got any chips.',
        ]);
      },
    },
    {
      id: 'ferry', name: 'the Nightingale', x: 664, y: 336, w: 356, h: 150,
      stand: { x: 760, y: 600 }, verb: 'Look at',
      action(api) {
        api.say([
          'The Nightingale, older than Tam and twice as stubborn.',
          'She will not move an inch until the lantern burns and the bell rings. Ferryman’s law.',
        ]);
      },
    },
    {
      id: 'lanternPost', name: 'great lantern', x: 826, y: 104, w: 118, h: 250,
      stand: { x: 884, y: 606 }, verb: 'Climb to',
      action(api) { api.goto('lantern'); },
    },
    {
      id: 'bell', name: 'ferry bell', x: 946, y: 386, w: 92, h: 196,
      stand: { x: 986, y: 610 }, verb: 'Ring',
      action(api) { ringBell(api, state); },
    },
    {
      id: 'boathousePath', name: 'boathouse', x: 1112, y: 258, w: 168, h: 274,
      stand: { x: 1150, y: 602 }, verb: 'Go to',
      action(api) { api.sound('doorCreak'); api.goto('boathouse'); },
    },
    {
      id: 'river', name: 'river', x: 340, y: 356, w: 320, h: 150,
      stand: { x: 520, y: 592 }, verb: 'Look at',
      action(api) {
        api.say([
          { speaker: 'narration', text: 'The mist is shouldering in off the water, thicker every minute.' },
          'Without the lantern beam, the far bank might as well be the moon.',
        ]);
      },
    },
  ];
  if (!has(state, FLAG.tookHook)) {
    spots.push({
      id: 'hook', name: 'boat hook', x: 506, y: 430, w: 104, h: 190,
      stand: { x: 548, y: 612 }, verb: 'Take',
      action(api) {
        api.flag(FLAG.tookHook);
        api.give('hook');
        api.sound('pickup');
        api.pose('reach', 0.7);
        api.say(['Got the boat hook. Tam says a ferryman without a hook is just a swimmer.']);
      },
    });
  }
  return spots;
}

function ringBell(api, state) {
  if (has(state, FLAG.finished)) return;
  if (has(state, FLAG.lanternRaised)) {
    api.sound('bell', 4);
    api.flag(FLAG.bellRung);
    api.ending();
    return;
  }
  api.sound('bell', 1);
  if (!has(state, FLAG.metTam)) {
    api.say(['Best not. Tam would have my ears — no lantern, no bell. His rule since before I was born.']);
  } else if (has(state, FLAG.lanternLit)) {
    api.say(['Not yet — the lantern is lit but still low. Crank it up into the mist first.']);
  } else {
    api.say(['The bell stays silent until the lantern burns. Tam’s rule, and a good one.']);
  }
}
