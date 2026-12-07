// Inventory items for The Night Ferry: names, examine lines, and the little painted icons
// shown in the inventory strip. Icons are drawn with canvas paths inside a square box.

import { PALETTE, ellipse, polygon, roundedRect } from './paint.js';

export const ITEMS = {
  hook: {
    name: 'boat hook',
    examine: 'A long ash pole with a brass hook. For reaching things, and for pushing off.',
  },
  spectacles: {
    name: "Tam's spectacles",
    examine: 'Round brass frames, one lens smudged. Tam is lost without these.',
  },
  key: {
    name: 'brass key',
    examine: 'The boathouse cabinet key. Tam kept it on his belt, once he could see it.',
  },
  oil: {
    name: 'oil can',
    examine: 'Lamp oil, full to the brim. Smells of paraffin and patience.',
  },
  wetWick: {
    name: 'soaked wick',
    examine: 'The lantern wick, dripping with river mist. It will never catch like this.',
  },
  dryWick: {
    name: 'dry wick',
    examine: 'Warm and crisp from the stove. Ready to burn.',
  },
  matches: {
    name: 'box of matches',
    examine: '“Tam’s Best” safety matches. Three left. Plenty, if the air behaves.',
  },
  tea: {
    name: 'mug of tea',
    examine: 'Strong enough to stand a spoon in. Just how Tam likes it.',
  },
};

export const itemName = (itemId) => (ITEMS[itemId] ? ITEMS[itemId].name : itemId);

/** Draw one item icon centred at (x, y) inside a box of the given size. */
export function drawItemIcon(g, itemId, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(size / 64, size / 64);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const painter = ICON_PAINTERS[itemId];
  if (painter) painter(g);
  g.restore();
}

const ICON_PAINTERS = {
  hook(g) {
    g.strokeStyle = '#8a6238';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-20, 24);
    g.lineTo(14, -14);
    g.stroke();
    g.strokeStyle = '#c9a227';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(19, -19, 9, Math.PI * 0.9, Math.PI * 2.15);
    g.stroke();
    g.beginPath();
    g.moveTo(14, -14);
    g.lineTo(11, -24);
    g.stroke();
  },
  spectacles(g) {
    g.strokeStyle = '#c9a227';
    g.lineWidth = 3.4;
    for (const cx of [-14, 14]) {
      g.beginPath();
      g.arc(cx, 2, 12, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(190,220,240,0.35)';
      g.beginPath();
      g.arc(cx, 2, 10, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.moveTo(-2, -2);
    g.quadraticCurveTo(0, -7, 2, -2);
    g.stroke();
    g.beginPath();
    g.moveTo(-26, -2);
    g.lineTo(-31, -9);
    g.moveTo(26, -2);
    g.lineTo(31, -9);
    g.stroke();
  },
  key(g) {
    g.strokeStyle = '#d9b23c';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(-14, -8, 10, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(-7, -1);
    g.lineTo(20, 20);
    g.stroke();
    g.lineWidth = 4.4;
    g.beginPath();
    g.moveTo(12, 12);
    g.lineTo(20, 6);
    g.moveTo(19, 19);
    g.lineTo(27, 13);
    g.stroke();
  },
  oil(g) {
    g.fillStyle = '#7a4a21';
    roundedRect(g, -16, -6, 30, 32, 5);
    g.fill();
    g.fillStyle = '#96602c';
    roundedRect(g, -16, -6, 12, 32, 5);
    g.fill();
    g.strokeStyle = '#5d3a18';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(14, 2);
    g.quadraticCurveTo(28, 4, 26, 18);
    g.stroke();
    polygon(g, [[-8, -6], [2, -22], [9, -22], [6, -6]], '#c9a227');
    g.fillStyle = PALETTE.parchment;
    roundedRect(g, -11, 6, 20, 13, 2);
    g.fill();
    g.fillStyle = '#7a4a21';
    g.font = 'bold 9px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('OIL', -1, 16);
  },
  wetWick(g) {
    g.strokeStyle = '#9db3c4';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(-18, 16);
    g.bezierCurveTo(-6, -14, 8, 14, 18, -12);
    g.stroke();
    g.fillStyle = '#7fa8c9';
    for (const [dx, dy] of [[-12, 22], [2, 24], [14, 18]]) {
      g.beginPath();
      g.moveTo(dx, dy - 6);
      g.quadraticCurveTo(dx + 4, dy + 2, dx, dy + 5);
      g.quadraticCurveTo(dx - 4, dy + 2, dx, dy - 6);
      g.fill();
    }
  },
  dryWick(g) {
    g.strokeStyle = '#e8dcc0';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(-18, 16);
    g.bezierCurveTo(-6, -14, 8, 14, 18, -12);
    g.stroke();
    g.strokeStyle = '#c9b98f';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-14, 8);
    g.bezierCurveTo(-4, -8, 6, 8, 15, -6);
    g.stroke();
    ellipse(g, 20, -16, 4, 6, '#ffb84d');
    ellipse(g, 20, -14, 2, 3.4, '#fff3c4');
  },
  matches(g) {
    g.fillStyle = '#b83a32';
    roundedRect(g, -24, -8, 44, 26, 3);
    g.fill();
    g.fillStyle = PALETTE.parchment;
    roundedRect(g, -24, -8, 44, 10, 3);
    g.fill();
    g.fillStyle = '#7a2a24';
    g.font = 'bold 8px Georgia, serif';
    g.textAlign = 'center';
    g.fillText("TAM'S BEST", -2, 0);
    g.strokeStyle = '#e8dcc0';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(8, 18);
    g.lineTo(24, -14);
    g.stroke();
    ellipse(g, 25, -17, 4, 6, '#ffb84d');
    ellipse(g, 25, -15, 2, 3.4, '#fff3c4');
  },
  tea(g) {
    g.fillStyle = '#3f6d8e';
    roundedRect(g, -16, -8, 30, 30, 4);
    g.fill();
    g.strokeStyle = '#3f6d8e';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(19, 6, 9, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    ellipse(g, -1, -8, 15, 4.4, '#8a4a21');
    g.strokeStyle = 'rgba(240,244,250,0.75)';
    g.lineWidth = 2.6;
    for (const dx of [-8, 2]) {
      g.beginPath();
      g.moveTo(dx, -16);
      g.bezierCurveTo(dx - 4, -22, dx + 4, -26, dx, -32);
      g.stroke();
    }
  },
};
