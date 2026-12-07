// The lantern platform: up the iron post, face to face with the great lantern itself —
// reservoir, wick holder, crank wheel, and the mist pressing in over the river below.

import {
  PALETTE, VIEW, gradientRect, radialGlow, ellipse, polygon, roundedRect,
  woodPlanks, mistBand, starField, paintMoon, moonGlitter,
} from '../paint.js';
import { groundShadow } from '../actors.js';
import { FLAG, has } from '../state.js';

export const lanternScene = {
  id: 'lantern',
  title: 'The Lantern Platform',
  walk: { minX: 250, maxX: 1040, topY: 566, bottomY: 624 },
  entries: { dock: { x: 420, y: 606 }, start: { x: 420, y: 606 } },
  paintBack: paintLanternBack,
  paintFront: paintLanternFront,
  hotspots: lanternHotspots,
};

const LAMP = { x: 660, top: 108, glassY: 196, glassH: 238, baseY: 470 };

function paintLanternBack(g, t, state) {
  const lit = has(state, FLAG.lanternLit);
  const raised = has(state, FLAG.lanternRaised);
  // Night sky and river far below.
  gradientRect(g, 0, 0, VIEW.width, 430, [
    [0, PALETTE.nightDeep], [0.6, PALETTE.nightSky], [1, PALETTE.nightHorizon],
  ]);
  starField(g, 0, 0, VIEW.width, 320, 110, t, 211);
  paintMoon(g, 150, 96, 38);
  g.fillStyle = '#14263f';
  g.beginPath();
  g.moveTo(0, 402);
  g.quadraticCurveTo(320, 362, 640, 392);
  g.quadraticCurveTo(960, 420, 1280, 386);
  g.lineTo(1280, 460);
  g.lineTo(0, 460);
  g.closePath();
  g.fill();
  gradientRect(g, 0, 420, VIEW.width, 180, [[0, '#1d3d63'], [1, '#0a1a30']]);
  moonGlitter(g, 170, 436, 580, t, 223);
  mistBand(g, 438, 52, t, 0.2, 227);
  mistBand(g, 512, 66, t * 0.75, 0.24, 229);
  // Far-bank windows.
  for (const [wx, wy] of [[1046, 392], [1098, 400], [1150, 388], [300, 398]]) {
    g.fillStyle = 'rgba(255,205,120,0.9)';
    g.fillRect(wx, wy, 7, 9);
    radialGlow(g, wx + 3, wy + 4, 26, 'rgba(255,184,77,0.6)', 0.4);
  }

  paintPlatform(g, t);
  paintGreatLantern(g, t, state, lit, raised);
  paintCrankWheel(g, t, state);
}

function paintPlatform(g, t) {
  // Timber platform with iron railing, high above the dock.
  woodPlanks(g, 150, 556, 980, 96, 32, '#5a3d22', '#38240f', 233);
  gradientRect(g, 150, 556, 980, 96, [[0, 'rgba(20,36,66,0.2)'], [1, 'rgba(6,10,22,0.6)']]);
  g.fillStyle = '#2e1d0c';
  g.fillRect(150, 550, 980, 9);
  // Support struts going down into the dark.
  g.strokeStyle = '#232b3a';
  g.lineWidth = 13;
  for (const [x1, x2] of [[240, 420], [1080, 900], [660, 660]]) {
    g.beginPath();
    g.moveTo(x1, 640);
    g.lineTo(x2, 720);
    g.stroke();
  }
  // Railing behind the walkway.
  g.strokeStyle = '#2c3648';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(160, 470);
  g.lineTo(1120, 470);
  g.moveTo(160, 516);
  g.lineTo(1120, 516);
  g.stroke();
  g.lineWidth = 5;
  for (let x = 176; x <= 1110; x += 62) {
    if (x > 540 && x < 800) continue; // gap where the lantern stands
    g.beginPath();
    g.moveTo(x, 462);
    g.lineTo(x, 556);
    g.stroke();
  }
  // Ladder down on the left.
  g.strokeStyle = '#39445c';
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(196, 556);
  g.lineTo(196, 720);
  g.moveTo(240, 556);
  g.lineTo(240, 720);
  g.stroke();
  g.lineWidth = 6;
  for (let y = 584; y < 720; y += 34) {
    g.beginPath();
    g.moveTo(196, y);
    g.lineTo(240, y);
    g.stroke();
  }
  // Rope and bucket on the platform.
  g.strokeStyle = '#b39b6d';
  g.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(1010, 606 - i * 6, 36 - i * 7, 12 - i * 2, 0, 0, Math.PI * 2);
    g.stroke();
  }
}

function paintGreatLantern(g, t, state, lit, raised) {
  const { x, top, glassY, glassH, baseY } = LAMP;
  const lift = raised ? -46 : 0;
  groundShadow(g, x, 618, 300, 0.45);
  // Iron pedestal the lantern sits and rises on.
  g.fillStyle = '#232b3a';
  polygon(g, [[x - 96, 618], [x + 96, 618], [x + 58, baseY + 66], [x - 58, baseY + 66]], '#232b3a');
  g.fillStyle = '#2e3850';
  g.fillRect(x - 70, baseY + 52, 140, 16);
  // Rising column.
  g.fillStyle = '#39445c';
  g.fillRect(x - 16, baseY + lift, 32, 66 - lift);

  g.save();
  g.translate(0, lift);
  if (lit) radialGlow(g, x, glassY + glassH / 2, 380, 'rgba(255,184,77,0.8)', 0.85);
  // Cap and finial.
  g.fillStyle = '#1b2334';
  polygon(g, [[x - 128, top + 62], [x, top - 26], [x + 128, top + 62]], '#1b2334');
  polygon(g, [[x - 128, top + 62], [x, top - 26], [x + 128, top + 62], [x + 104, top + 62], [x, top - 2], [x - 104, top + 62]], '#2c3648');
  ellipse(g, x, top - 34, 10, 10, '#39445c');
  g.fillStyle = '#232b3a';
  g.fillRect(x - 118, top + 60, 236, 16);
  // Glass chamber.
  const glassGrad = g.createLinearGradient(x, glassY, x, glassY + glassH);
  if (lit) {
    const flicker = 0.95 + 0.05 * Math.sin(t * 9.3) * Math.sin(t * 4.7);
    glassGrad.addColorStop(0, `rgba(255,246,210,${flicker})`);
    glassGrad.addColorStop(0.55, `rgba(255,205,110,${flicker})`);
    glassGrad.addColorStop(1, `rgba(255,160,60,${flicker})`);
  } else {
    glassGrad.addColorStop(0, '#3a506e');
    glassGrad.addColorStop(1, '#1d2c42');
  }
  g.fillStyle = glassGrad;
  g.fillRect(x - 104, glassY, 208, glassH);
  // Fresnel lens rings.
  g.strokeStyle = lit ? 'rgba(190,110,30,0.4)' : 'rgba(160,190,220,0.28)';
  g.lineWidth = 3;
  for (let i = 1; i < 6; i++) {
    const ry = glassY + (glassH / 6) * i;
    g.beginPath();
    g.moveTo(x - 104, ry);
    g.quadraticCurveTo(x, ry + 12, x + 104, ry);
    g.stroke();
  }
  // The flame, or the cold wick holder.
  if (lit) {
    const sway = Math.sin(t * 5.1) * 3;
    ellipse(g, x + sway, glassY + glassH - 86, 27, 52, '#ffb84d');
    ellipse(g, x + sway, glassY + glassH - 72, 15, 34, '#fff3c4');
    ellipse(g, x + sway, glassY + glassH - 58, 7, 16, '#fffbe8');
  }
  // Wick holder and wick state.
  g.fillStyle = '#39445c';
  g.fillRect(x - 26, glassY + glassH - 44, 52, 16);
  g.fillStyle = '#232b3a';
  g.fillRect(x - 34, glassY + glassH - 30, 68, 12);
  if (!has(state, FLAG.tookWick) || has(state, FLAG.wickFitted)) {
    const dry = has(state, FLAG.wickFitted);
    g.strokeStyle = dry ? '#e8dcc0' : '#8fa8bc';
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 4, glassY + glassH - 44);
    g.quadraticCurveTo(x + 6, glassY + glassH - 66, x - 2, glassY + glassH - 80);
    g.stroke();
    if (!dry && !lit) {
      // Drips from the soaked wick.
      g.fillStyle = 'rgba(150,190,225,0.8)';
      const drip = (t * 0.7) % 1;
      ellipse(g, x - 2, glassY + glassH - 70 + drip * 44, 3.4, 5, 'rgba(150,190,225,0.8)');
    }
  }
  // Frame bars and base ring.
  g.strokeStyle = '#141b29';
  g.lineWidth = 7;
  g.strokeRect(x - 104, glassY, 208, glassH);
  g.lineWidth = 5;
  for (const bx of [x - 52, x, x + 52]) {
    g.beginPath();
    g.moveTo(bx, glassY);
    g.lineTo(bx, glassY + glassH);
    g.stroke();
  }
  g.fillStyle = '#1b2334';
  g.fillRect(x - 118, glassY + glassH, 236, 18);
  // Oil reservoir tank beneath the chamber.
  const tankGrad = g.createLinearGradient(x - 84, 0, x + 84, 0);
  tankGrad.addColorStop(0, '#5d4a2a');
  tankGrad.addColorStop(0.5, '#8a6f3c');
  tankGrad.addColorStop(1, '#4d3c20');
  g.fillStyle = tankGrad;
  roundedRect(g, x - 84, glassY + glassH + 18, 168, 52, 12);
  g.fill();
  g.strokeStyle = '#33270f';
  g.lineWidth = 3.4;
  roundedRect(g, x - 84, glassY + glassH + 18, 168, 52, 12);
  g.stroke();
  // Filler cap and sight glass showing the oil level.
  ellipse(g, x + 56, glassY + glassH + 16, 15, 7, '#c9a227');
  g.fillStyle = '#2c3648';
  roundedRect(g, x - 66, glassY + glassH + 28, 16, 34, 5);
  g.fill();
  if (has(state, FLAG.oilFilled)) {
    g.fillStyle = '#e8a83c';
    roundedRect(g, x - 63, glassY + glassH + 34, 10, 25, 4);
    g.fill();
  }
  g.restore();

  if (lit && raised) {
    // The beam, sweeping the mist.
    const sweep = Math.sin(t * 0.35) * 0.14;
    g.save();
    g.translate(x, glassY + glassH / 2 + lift);
    g.rotate(-0.06 + sweep);
    const grad = g.createLinearGradient(0, 0, 820, 0);
    grad.addColorStop(0, 'rgba(255,224,160,0.4)');
    grad.addColorStop(1, 'rgba(255,224,160,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(820, -150);
    g.lineTo(820, 190);
    g.closePath();
    g.fill();
    g.restore();
  }
}

function paintCrankWheel(g, t, state) {
  // The crank wheel that raises the lantern, right of the pedestal.
  const cx = 946;
  const cy = 492;
  const turned = has(state, FLAG.lanternRaised) ? t * 0 : 0;
  g.fillStyle = '#232b3a';
  g.fillRect(cx - 10, cy, 20, 124);
  groundShadow(g, cx, 618, 110, 0.4);
  g.save();
  g.translate(cx, cy);
  g.rotate(turned + (state.crankAngle || 0));
  g.strokeStyle = '#39445c';
  g.lineWidth = 11;
  g.beginPath();
  g.arc(0, 0, 56, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 8;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
    g.stroke();
  }
  ellipse(g, 0, 0, 13, 13, '#2c3648');
  // Handle.
  const ha = 0.4;
  const hx = Math.cos(ha) * 56;
  const hy = Math.sin(ha) * 56;
  g.strokeStyle = '#8a6238';
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(hx, hy);
  g.lineTo(hx + 26, hy);
  g.stroke();
  ellipse(g, hx + 30, hy, 9, 9, '#a87c46');
  g.restore();
  // Chain from wheel to pedestal.
  g.strokeStyle = 'rgba(140,155,175,0.7)';
  g.lineWidth = 3.4;
  g.setLineDash([6, 5]);
  g.beginPath();
  g.moveTo(cx - 52, cy - 18);
  g.quadraticCurveTo(830, cy - 44, 756, 520);
  g.stroke();
  g.setLineDash([]);
}

function paintLanternFront(g, t, state) {
  mistBand(g, 612, 48, t * 0.65, 0.12, 239);
  if (has(state, FLAG.lanternLit)) {
    radialGlow(g, LAMP.x, LAMP.glassY + LAMP.glassH / 2, 520, 'rgba(255,190,100,0.4)', 0.4);
  }
}

function lanternHotspots(state) {
  const { x, glassY, glassH } = LAMP;
  return [
    {
      id: 'lanternGlass', name: 'great lantern', x: x - 130, y: 70, w: 260, h: 380,
      stand: { x: 470, y: 606 }, verb: 'Look at',
      action(api) { lanternLook(api, state); },
    },
    {
      id: 'reservoir', name: 'oil reservoir', x: x - 92, y: glassY + glassH + 8, w: 184, h: 76,
      stand: { x: 520, y: 610 }, verb: 'Check',
      action(api) {
        if (has(state, FLAG.oilFilled)) {
          api.say(['Full of oil now, sight-glass glowing amber.']);
        } else {
          api.say([
            'The reservoir is bone dry. Not a smell of oil left.',
            'It wants filling from an oil can. The boathouse cabinet, Tam said.',
          ]);
        }
      },
    },
    {
      id: 'wickHolder', name: 'wick holder', x: x - 52, y: glassY + glassH - 110, w: 104, h: 92,
      stand: { x: 540, y: 604 }, verb: 'Reach for',
      action(api) { wickAction(api, state); },
    },
    {
      id: 'crank', name: 'crank wheel', x: 876, y: 420, w: 150, h: 150,
      stand: { x: 880, y: 612 }, verb: 'Turn',
      action(api) { crankAction(api, state); },
    },
    {
      id: 'ladder', name: 'ladder down', x: 176, y: 540, w: 84, h: 150,
      stand: { x: 300, y: 606 }, verb: 'Climb down',
      action(api) { api.goto('dock'); },
    },
    {
      id: 'view', name: 'the mist', x: 1020, y: 330, w: 240, h: 190,
      stand: { x: 1020, y: 604 }, verb: 'Look at',
      action(api) {
        if (has(state, FLAG.lanternRaised)) {
          api.say([
            { speaker: 'narration', text: 'The beam shoulders the mist aside, and the far bank swims into view.' },
            'There they are. Waiting. Ring the bell, Wren.',
          ]);
        } else {
          api.say([
            { speaker: 'narration', text: 'From up here the mist is a sea, and the far bank is drowned in it.' },
            'No wonder the ferry needs the lantern. Nothing else could find the way.',
          ]);
        }
      },
    },
  ];
}

function lanternLook(api, state) {
  if (has(state, FLAG.lanternRaised)) {
    api.say(['Burning bright and high, the way she should. Tam will be proud.']);
  } else if (has(state, FLAG.lanternLit)) {
    api.say(['Lit! Now crank her up where the mist cannot smother the beam.']);
  } else if (!has(state, FLAG.metTam)) {
    api.say([
      'The great lantern, cold and dark. It should be burning by now.',
      'Tam will know what is wrong. He always knows.',
    ]);
  } else {
    const missing = [];
    if (!has(state, FLAG.oilFilled)) missing.push('oil');
    if (!has(state, FLAG.wickFitted)) missing.push('a dry wick');
    if (!has(state, FLAG.gotMatches)) missing.push('matches');
    api.say([
      'Cold glass, cold iron. Still needs: ' + missing.join(', ') + '.',
    ]);
  }
}

function wickAction(api, state) {
  if (has(state, FLAG.lanternLit)) {
    api.say(['Careful — it is burning. Admire from a respectful distance.']);
    return;
  }
  if (has(state, FLAG.wickFitted)) {
    api.say(['The dry wick sits proud and ready. All it wants is a match.']);
    return;
  }
  if (!has(state, FLAG.tookWick)) {
    api.flag(FLAG.tookWick);
    api.give('wetWick');
    api.pose('reach', 0.9);
    api.sound('click');
    api.say([
      'Out it comes — the wick, soaked through with river mist.',
      'It needs drying somewhere warm. A stove, say.',
    ]);
    return;
  }
  api.say(['The holder is empty, waiting for a dry wick.']);
}

function crankAction(api, state) {
  if (has(state, FLAG.lanternRaised)) {
    api.say(['She is up as high as she goes, sweeping the mist.']);
    return;
  }
  if (!has(state, FLAG.lanternLit)) {
    api.sound('thump');
    api.say([
      'The crank turns a quarter inch and sticks fast.',
      'And anyway — no sense raising a dark lantern. Light it first.',
    ]);
    return;
  }
  if (!has(state, FLAG.crankThumped)) {
    api.sound('thump');
    api.say([
      'Stuck fast, just like Tam said. “Give it a thump first, Wren.”',
      'Right. Thump it is — click the crank again.',
    ]);
    api.flag(FLAG.crankThumped);
    return;
  }
  api.sound('thump');
  api.pose('reach', 1.2);
  state.crankAngle = (state.crankAngle || 0) + Math.PI * 1.5;
  api.sound('crank');
  api.flag(FLAG.lanternRaised);
  api.say([
    { speaker: 'narration', text: 'A thump, a groan of iron, and the lantern rises into the mist, beam sweeping wide.' },
    'There she burns! Now — the bell. Ring the ferry bell!',
  ], () => api.sound('success'));
}
