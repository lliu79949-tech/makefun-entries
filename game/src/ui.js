// The interface layer of The Night Ferry: inventory strip, sentence line, dialogue box with
// choices, objective banner, custom cursor, and the title and ending screens.

import { PALETTE, VIEW, gradientRect, radialGlow, ellipse, roundedRect, mistBand, starField, paintMoon } from './paint.js';
import { drawItemIcon, itemName } from './items.js';
import { SPEAKERS } from './dialogue.js';
import { objectiveFor } from './state.js';

export const STRIP = { y: 632, height: 88 };
const SLOT = 68;
const SLOT_GAP = 10;

export function inventorySlotAt(state, mx, my) {
  if (my < STRIP.y + 8 || my > STRIP.y + STRIP.height - 8) return -1;
  const startX = inventoryStartX(state);
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = startX + i * (SLOT + SLOT_GAP);
    if (mx >= sx && mx <= sx + SLOT) return i;
  }
  return -1;
}

function inventoryStartX(state) {
  const total = state.inventory.length * SLOT + Math.max(0, state.inventory.length - 1) * SLOT_GAP;
  return Math.max(300, (VIEW.width - total) / 2 + 60);
}

/** The sentence line: what a click would do, in classic adventure style. */
export function sentenceFor(state, hover, hoverItem) {
  if (hoverItem) {
    return state.selectedItem === hoverItem
      ? `Put away the ${itemName(hoverItem)}`
      : `Use ${itemName(hoverItem)} with…`;
  }
  if (state.selectedItem) {
    return hover
      ? `Use ${itemName(state.selectedItem)} with ${hover.name}`
      : `Use ${itemName(state.selectedItem)} with…`;
  }
  if (hover) return `${hover.verb || 'Look at'} ${hover.name}`;
  return '';
}

export function drawHud(g, state, dialogue, hover, hoverItem, t) {
  drawObjective(g, state);
  drawTopButtons(g, state);
  drawSentenceLine(g, sentenceFor(state, hover, hoverItem));
  drawInventoryStrip(g, state, hoverItem, t);
  if (dialogue.active) drawDialogueBox(g, dialogue, t);
}

function drawObjective(g, state) {
  const text = objectiveFor(state);
  g.save();
  g.font = 'italic 21px Georgia, serif';
  const w = g.measureText(text).width + 44;
  g.fillStyle = 'rgba(10,16,32,0.62)';
  roundedRect(g, 18, 16, w, 40, 20);
  g.fill();
  g.strokeStyle = 'rgba(242,228,196,0.35)';
  g.lineWidth = 1.6;
  roundedRect(g, 18, 16, w, 40, 20);
  g.stroke();
  ellipse(g, 40, 36, 6, 8, PALETTE.lampAmber);
  ellipse(g, 40, 38, 3, 4.4, PALETTE.lampCore);
  g.fillStyle = PALETTE.parchment;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(text, 56, 37);
  g.restore();
}

export const BUTTONS = [
  { id: 'hint', x: 1152, y: 16, w: 44, h: 40, label: '?' },
  { id: 'sound', x: 1206, y: 16, w: 56, h: 40, label: '♪' },
];

function drawTopButtons(g, state) {
  g.save();
  for (const b of BUTTONS) {
    g.fillStyle = 'rgba(10,16,32,0.62)';
    roundedRect(g, b.x, b.y, b.w, b.h, 12);
    g.fill();
    g.strokeStyle = 'rgba(242,228,196,0.35)';
    g.lineWidth = 1.6;
    roundedRect(g, b.x, b.y, b.w, b.h, 12);
    g.stroke();
    g.fillStyle = PALETTE.parchment;
    g.font = 'bold 22px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const label = b.id === 'sound' && state.muted ? '✕' : b.label;
    g.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  g.restore();
}

function drawSentenceLine(g, sentence) {
  if (!sentence) return;
  g.save();
  g.font = 'italic 24px Georgia, serif';
  const w = g.measureText(sentence).width + 40;
  const x = (VIEW.width - w) / 2;
  const y = STRIP.y - 46;
  g.fillStyle = 'rgba(10,16,32,0.66)';
  roundedRect(g, x, y, w, 38, 19);
  g.fill();
  g.fillStyle = '#ffe9b8';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(sentence, VIEW.width / 2, y + 20);
  g.restore();
}

function drawInventoryStrip(g, state, hoverItem, t) {
  g.save();
  const grad = g.createLinearGradient(0, STRIP.y, 0, VIEW.height);
  grad.addColorStop(0, 'rgba(16,22,40,0.88)');
  grad.addColorStop(1, 'rgba(8,12,26,0.96)');
  g.fillStyle = grad;
  g.fillRect(0, STRIP.y, VIEW.width, STRIP.height);
  g.fillStyle = 'rgba(242,228,196,0.4)';
  g.fillRect(0, STRIP.y, VIEW.width, 2);
  // Satchel label.
  g.fillStyle = 'rgba(242,228,196,0.75)';
  g.font = 'italic 19px Georgia, serif';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('Wren’s satchel', 26, STRIP.y + STRIP.height / 2);
  if (state.inventory.length === 0) {
    g.fillStyle = 'rgba(242,228,196,0.4)';
    g.font = 'italic 19px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('(empty — click things to pick them up)', VIEW.width / 2 + 60, STRIP.y + STRIP.height / 2);
  }
  const startX = inventoryStartX(state);
  state.inventory.forEach((itemId, i) => {
    const sx = startX + i * (SLOT + SLOT_GAP);
    const sy = STRIP.y + 10;
    const selected = state.selectedItem === itemId;
    const hovered = hoverItem === itemId;
    g.fillStyle = selected ? 'rgba(255,184,77,0.28)' : 'rgba(242,228,196,0.08)';
    roundedRect(g, sx, sy, SLOT, SLOT, 12);
    g.fill();
    g.strokeStyle = selected ? PALETTE.lampAmber : hovered ? 'rgba(255,233,184,0.8)' : 'rgba(242,228,196,0.3)';
    g.lineWidth = selected ? 3 : 1.8;
    roundedRect(g, sx, sy, SLOT, SLOT, 12);
    g.stroke();
    const lift = selected ? -4 + Math.sin(t * 4) * 1.6 : 0;
    drawItemIcon(g, itemId, sx + SLOT / 2, sy + SLOT / 2 + lift, 56);
  });
  g.restore();
}

export function dialogueChoiceAt(dialogue, mx, my) {
  if (!dialogue.choices) return -1;
  const box = dialogueBoxRect(dialogue);
  for (let i = 0; i < dialogue.choices.length; i++) {
    const cy = box.y + 44 + i * 40;
    if (mx >= box.x + 18 && mx <= box.x + box.w - 18 && my >= cy - 4 && my <= cy + 34) return i;
  }
  return -1;
}

function dialogueBoxRect(dialogue) {
  const lines = dialogue.choices ? dialogue.choices.length : 0;
  const h = dialogue.choices ? 58 + lines * 40 : 104;
  return { x: 230, y: STRIP.y - h - 14, w: 700, h };
}

function drawDialogueBox(g, dialogue, t) {
  const box = dialogueBoxRect(dialogue);
  g.save();
  g.fillStyle = 'rgba(8,12,26,0.87)';
  roundedRect(g, box.x, box.y, box.w, box.h, 16);
  g.fill();
  g.strokeStyle = 'rgba(242,228,196,0.5)';
  g.lineWidth = 2;
  roundedRect(g, box.x, box.y, box.w, box.h, 16);
  g.stroke();

  if (dialogue.choices) {
    g.fillStyle = 'rgba(242,228,196,0.75)';
    g.font = 'italic 19px Georgia, serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('Wren could say…', box.x + 26, box.y + 26);
    dialogue.choices.forEach((choice, i) => {
      const cy = box.y + 44 + i * 40;
      g.fillStyle = 'rgba(255,217,138,0.1)';
      roundedRect(g, box.x + 18, cy - 4, box.w - 36, 36, 9);
      g.fill();
      g.fillStyle = '#ffe9b8';
      g.font = '23px Georgia, serif';
      g.fillText(choice.label, box.x + 34, cy + 15);
    });
    g.restore();
    return;
  }

  const current = dialogue.current;
  if (!current) { g.restore(); return; }
  const speaker = SPEAKERS[current.speaker] || SPEAKERS.wren;
  if (speaker.name) {
    g.fillStyle = speaker.colour;
    g.font = 'bold 21px Georgia, serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(speaker.name, box.x + 26, box.y + 26);
  }
  g.fillStyle = '#f4ecd8';
  g.font = current.speaker === 'narration' ? 'italic 25px Georgia, serif' : '25px Georgia, serif';
  wrapText(g, dialogue.visibleText(), box.x + 26, box.y + (speaker.name ? 58 : 34), box.w - 52, 32);
  if (current.done) {
    const pulse = 0.55 + 0.45 * Math.sin(t * 4.4);
    g.globalAlpha = pulse;
    g.fillStyle = PALETTE.lampAmber;
    const ax = box.x + box.w - 34;
    const ay = box.y + box.h - 24;
    g.beginPath();
    g.moveTo(ax - 8, ay - 6);
    g.lineTo(ax + 8, ay - 6);
    g.lineTo(ax, ay + 6);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  }
  g.restore();
}

function wrapText(g, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let ly = y;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (g.measureText(trial).width > maxWidth && line) {
      g.fillText(line, x, ly);
      line = word;
      ly += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) g.fillText(line, x, ly);
}

/** The custom cursor: a small brass pointer that glows over things that answer back. */
export function drawCursor(g, mx, my, interactive, t) {
  g.save();
  g.translate(mx, my);
  if (interactive) radialGlow(g, 0, 0, 34, 'rgba(255,205,120,0.65)', 0.55 + 0.2 * Math.sin(t * 5));
  g.rotate(-0.5);
  const grad = g.createLinearGradient(0, -16, 0, 18);
  grad.addColorStop(0, '#ffe9b8');
  grad.addColorStop(1, '#c9a227');
  g.fillStyle = grad;
  g.strokeStyle = '#4d3a0c';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(0, -17);
  g.quadraticCurveTo(9, 2, 12, 15);
  g.quadraticCurveTo(4, 10, 0, 12);
  g.quadraticCurveTo(-4, 10, -12, 15);
  g.quadraticCurveTo(-9, 2, 0, -17);
  g.closePath();
  g.fill();
  g.stroke();
  ellipse(g, 0, -4, 3, 4.4, interactive ? '#fff3c4' : '#8a6a1c');
  g.restore();
}

export function drawTitleScreen(g, t) {
  gradientRect(g, 0, 0, VIEW.width, VIEW.height, [
    [0, PALETTE.nightDeep], [0.55, PALETTE.nightSky], [1, '#1d3355'],
  ]);
  starField(g, 0, 0, VIEW.width, 420, 160, t, 307);
  paintMoon(g, 1050, 128, 52);
  // River and the ferry silhouette below.
  gradientRect(g, 0, 470, VIEW.width, 250, [[0, '#1d3d63'], [1, '#081426']]);
  g.fillStyle = '#0f1f36';
  g.beginPath();
  g.moveTo(0, 472);
  g.quadraticCurveTo(340, 432, 680, 458);
  g.quadraticCurveTo(980, 480, 1280, 452);
  g.lineTo(1280, 500);
  g.lineTo(0, 500);
  g.closePath();
  g.fill();
  mistBand(g, 500, 60, t, 0.2, 311);
  mistBand(g, 580, 70, t * 0.8, 0.22, 313);
  // The great lantern, lit, on its post — the promise of the game.
  const lx = 640;
  g.fillStyle = '#141b29';
  g.fillRect(lx - 6, 330, 12, 240);
  radialGlow(g, lx, 286, 260, 'rgba(255,184,77,0.8)', 0.85);
  g.fillStyle = '#1b2334';
  g.beginPath();
  g.moveTo(lx - 62, 252);
  g.lineTo(lx, 206);
  g.lineTo(lx + 62, 252);
  g.closePath();
  g.fill();
  const glass = g.createLinearGradient(lx, 252, lx, 330);
  glass.addColorStop(0, '#fff3c4');
  glass.addColorStop(1, '#ffb84d');
  g.fillStyle = glass;
  g.fillRect(lx - 44, 252, 88, 78);
  ellipse(g, lx, 300, 14, 24, '#fffbe8');
  g.strokeStyle = '#141b29';
  g.lineWidth = 5;
  g.strokeRect(lx - 44, 252, 88, 78);
  g.beginPath();
  g.moveTo(lx, 252);
  g.lineTo(lx, 330);
  g.stroke();
  g.fillStyle = '#1b2334';
  g.fillRect(lx - 54, 330, 108, 12);

  g.save();
  g.textAlign = 'center';
  g.fillStyle = PALETTE.parchment;
  g.font = 'bold 92px Georgia, serif';
  g.shadowColor = 'rgba(0,0,0,0.65)';
  g.shadowBlur = 18;
  g.shadowOffsetY = 4;
  g.fillText('The Night Ferry', 640, 138);
  g.shadowBlur = 0;
  g.font = 'italic 27px Georgia, serif';
  g.fillStyle = '#cfdaf0';
  g.fillText('a point and click adventure at Marrowgate crossing', 640, 182);
  const pulse = 0.65 + 0.35 * Math.sin(t * 2.6);
  g.globalAlpha = pulse;
  g.font = 'bold 30px Georgia, serif';
  g.fillStyle = '#ffe9b8';
  g.fillText('— click to begin —', 640, 636);
  g.globalAlpha = 1;
  g.font = '19px Georgia, serif';
  g.fillStyle = 'rgba(207,218,240,0.75)';
  g.fillText('Click to walk and interact · click an item, then a hotspot, to use it', 640, 678);
  g.restore();
}

export function drawEndingCard(g, state, t) {
  g.save();
  g.fillStyle = 'rgba(6,10,22,0.55)';
  g.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 720;
  const h = 330;
  const x = (VIEW.width - w) / 2;
  const y = 150;
  g.fillStyle = 'rgba(12,18,36,0.92)';
  roundedRect(g, x, y, w, h, 22);
  g.fill();
  g.strokeStyle = 'rgba(255,217,138,0.65)';
  g.lineWidth = 2.4;
  roundedRect(g, x, y, w, h, 22);
  g.stroke();
  radialGlow(g, 640, y + 66, 190, 'rgba(255,184,77,0.5)', 0.5);
  ellipse(g, 640, y + 62, 13, 20, PALETTE.lampCore);
  ellipse(g, 640, y + 66, 7, 12, '#fffbe8');
  g.textAlign = 'center';
  g.fillStyle = PALETTE.parchment;
  g.font = 'bold 46px Georgia, serif';
  g.fillText('The ferry crossed on time.', 640, y + 128);
  g.font = 'italic 24px Georgia, serif';
  g.fillStyle = '#cfdaf0';
  const lines = [
    'The wedding party made the far bank, the mail made the morning,',
    'and Old Tam — spectacles found, tea remembered —',
    'told the whole village his apprentice did it.',
  ];
  lines.forEach((line, i) => g.fillText(line, 640, y + 176 + i * 34));
  const pulse = 0.65 + 0.35 * Math.sin(t * 2.6);
  g.globalAlpha = pulse;
  g.font = 'bold 26px Georgia, serif';
  g.fillStyle = '#ffe9b8';
  g.fillText('— click to play again —', 640, y + h - 34);
  g.restore();
}
