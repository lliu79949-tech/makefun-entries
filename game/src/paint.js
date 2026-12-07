// Shared painting helpers for The Night Ferry: the night palette, soft gradients, wood and
// stone textures, lamplight glow, drifting mist and film grain. Every scene is painted with
// these on a 1280x720 canvas; there are no image assets anywhere in the game.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  nightDeep: '#0a1226',
  nightSky: '#16264a',
  nightHorizon: '#2c4a73',
  mistPale: '#b8c9dd',
  riverDark: '#10233d',
  riverLight: '#2e5a86',
  moonCream: '#f4ead2',
  lampAmber: '#ffb84d',
  lampCore: '#fff3c4',
  woodDark: '#4a3220',
  woodMid: '#6d4a2c',
  woodLight: '#8a6238',
  stoneGrey: '#5b6675',
  coatMustard: '#e0a83c',
  scarfRed: '#b83a32',
  inkNavy: '#101a30',
  parchment: '#f2e4c4',
};

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Deterministic pseudo-random from a seed, so painted texture is identical every frame. */
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Vertical gradient filling a rectangle. */
export function gradientRect(g, x, y, w, h, stops) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  for (const [at, colour] of stops) grad.addColorStop(at, colour);
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
}

/** Radial glow: lamplight, moon halo, firelight. */
export function radialGlow(g, x, y, radius, colour, alpha) {
  const grad = g.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, colour);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.save();
  g.globalAlpha = alpha;
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = grad;
  g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  g.restore();
}

export function roundedRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function ellipse(g, x, y, rx, ry, colour) {
  g.fillStyle = colour;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

export function polygon(g, points, colour) {
  g.fillStyle = colour;
  g.beginPath();
  g.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
  g.closePath();
  g.fill();
}

/** A soft-edged blob path through points, for hills, roofs and shorelines. */
export function blobPath(g, points) {
  g.beginPath();
  g.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i][0] + points[i + 1][0]) / 2;
    const midY = (points[i][1] + points[i + 1][1]) / 2;
    g.quadraticCurveTo(points[i][0], points[i][1], midX, midY);
  }
  g.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
  g.closePath();
}

/** Horizontal wooden planks with grain streaks and nail heads, clipped to a rectangle. */
export function woodPlanks(g, x, y, w, h, plankH, base, dark, seed) {
  const rand = seededRandom(seed);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  for (let py = y; py < y + h; py += plankH) {
    const shade = 0.9 + rand() * 0.2;
    g.fillStyle = `rgba(0,0,0,${(1 - shade) * 0.55})`;
    g.fillRect(x, py, w, plankH);
    g.fillStyle = dark;
    g.fillRect(x, py + plankH - 2, w, 2);
    g.strokeStyle = 'rgba(30,18,8,0.35)';
    g.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      const gy = py + 3 + rand() * (plankH - 6);
      g.beginPath();
      g.moveTo(x, gy);
      g.bezierCurveTo(x + w * 0.3, gy + rand() * 3 - 1.5, x + w * 0.7, gy + rand() * 3 - 1.5, x + w, gy);
      g.stroke();
    }
    g.fillStyle = 'rgba(20,14,8,0.8)';
    for (const nx of [x + 8, x + w - 8]) {
      g.beginPath();
      g.arc(nx, py + plankH / 2, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Vertical planks for hut walls and doors. */
export function woodBoards(g, x, y, w, h, boardW, base, dark, seed) {
  const rand = seededRandom(seed);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  for (let px = x; px < x + w; px += boardW) {
    g.fillStyle = `rgba(0,0,0,${rand() * 0.16})`;
    g.fillRect(px, y, boardW, h);
    g.fillStyle = dark;
    g.fillRect(px + boardW - 2, y, 2, h);
    g.strokeStyle = 'rgba(30,18,8,0.3)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const gx = px + 4 + rand() * (boardW - 8);
      g.beginPath();
      g.moveTo(gx, y);
      g.bezierCurveTo(gx + rand() * 3 - 1.5, y + h * 0.35, gx + rand() * 3 - 1.5, y + h * 0.7, gx, y + h);
      g.stroke();
    }
  }
  g.restore();
}

/** A band of river mist: layered translucent ellipses drifting sideways with time. */
export function mistBand(g, y, height, t, alpha, seed) {
  const rand = seededRandom(seed);
  g.save();
  for (let i = 0; i < 14; i++) {
    const baseX = rand() * (VIEW.width + 400) - 200;
    const drift = ((t * (6 + rand() * 10) + i * 173) % (VIEW.width + 600)) - 300;
    const x = baseX + drift * 0.35;
    const ry = height * (0.35 + rand() * 0.5);
    const rx = 130 + rand() * 220;
    const grad = g.createRadialGradient(x, y, 0, x, y, rx);
    grad.addColorStop(0, `rgba(196,214,232,${alpha})`);
    grad.addColorStop(1, 'rgba(196,214,232,0)');
    g.fillStyle = grad;
    g.save();
    g.translate(x, y);
    g.scale(1, ry / rx);
    g.translate(-x, -y);
    g.beginPath();
    g.arc(x, y, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.restore();
}

/** Twinkling stars scattered in a rectangle. */
export function starField(g, x, y, w, h, count, t, seed) {
  const rand = seededRandom(seed);
  g.save();
  for (let i = 0; i < count; i++) {
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.6 + rand()) + i * 1.7));
    g.globalAlpha = tw * (0.35 + rand() * 0.65);
    g.fillStyle = '#e8eefc';
    const r = rand() < 0.12 ? 2 : 1.2;
    g.beginPath();
    g.arc(sx, sy, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** The moon with a soft halo and a few crater shadows. */
export function paintMoon(g, x, y, r) {
  radialGlow(g, x, y, r * 4.2, 'rgba(244,234,210,0.55)', 0.5);
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.2, x, y, r);
  grad.addColorStop(0, '#fdf6e0');
  grad.addColorStop(0.75, PALETTE.moonCream);
  grad.addColorStop(1, '#d9c9a3');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(190,170,130,0.35)';
  for (const [cx, cy, cr] of [[-0.3, 0.15, 0.16], [0.25, -0.3, 0.12], [0.4, 0.35, 0.2], [-0.05, -0.45, 0.09]]) {
    g.beginPath();
    g.arc(x + cx * r, y + cy * r, cr * r, 0, Math.PI * 2);
    g.fill();
  }
}

/** Shimmering moonlight path on water. */
export function moonGlitter(g, cx, topY, bottomY, t, seed) {
  const rand = seededRandom(seed);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const p = rand();
    const y = lerp(topY, bottomY, p);
    const spread = 14 + p * 130;
    const x = cx + (rand() - 0.5) * 2 * spread + Math.sin(t * 1.6 + i) * 6;
    const w = 8 + rand() * 34 * (0.4 + p);
    const a = (0.05 + rand() * 0.22) * (0.6 + 0.4 * Math.sin(t * 2.2 + i * 2.3));
    g.fillStyle = `rgba(244,234,210,${Math.max(0, a)})`;
    g.fillRect(x - w / 2, y, w, 2.2);
  }
  g.restore();
}

/** Warm window light spilling from a rectangle. */
export function windowLight(g, x, y, w, h, t) {
  const flicker = 0.92 + 0.08 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#ffd98a');
  grad.addColorStop(1, '#e89b3c');
  g.save();
  g.globalAlpha = flicker;
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
  g.restore();
  radialGlow(g, x + w / 2, y + h / 2, Math.max(w, h) * 1.5, 'rgba(255,184,77,0.5)', 0.35 * flicker);
}

/** Film grain plus vignette, drawn last over a scene for a painted finish. */
let grainPattern = null;
export function grainAndVignette(g, t) {
  if (!grainPattern) {
    const c = document.createElement('canvas');
    c.width = 180;
    c.height = 180;
    const cg = c.getContext('2d');
    const img = cg.createImageData(180, 180);
    const rand = seededRandom(4242);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rand() * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 14;
    }
    cg.putImageData(img, 0, 0);
    grainPattern = g.createPattern(c, 'repeat');
  }
  g.save();
  g.globalAlpha = 0.5;
  g.translate(-((t * 37) % 180), -((t * 53) % 180));
  g.fillStyle = grainPattern;
  g.fillRect(0, 0, VIEW.width + 180, VIEW.height + 180);
  g.restore();
  const grad = g.createRadialGradient(640, 350, 380, 640, 360, 860);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(4,6,16,0.42)');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** A hanging sign board with carved text. */
export function signBoard(g, x, y, w, h, lines, textColour = PALETTE.parchment) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.35)';
  roundedRect(g, x + 4, y + 5, w, h, 6);
  g.fill();
  woodPlanks(g, x, y, w, h, h / 2, '#5d3f24', '#3c2812', 77);
  g.strokeStyle = '#2e1d0c';
  g.lineWidth = 3;
  roundedRect(g, x, y, w, h, 6);
  g.stroke();
  g.fillStyle = textColour;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const size = lines.length > 1 ? h * 0.3 : h * 0.42;
  g.font = `bold ${size}px Georgia, serif`;
  lines.forEach((line, i) => {
    const ly = y + h * ((i + 1) / (lines.length + 1));
    g.fillText(line, x + w / 2, ly);
  });
  g.restore();
}
