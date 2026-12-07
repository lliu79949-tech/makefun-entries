// The cast of The Night Ferry, painted with canvas shapes: Wren in her mustard oilskin and
// red scarf, Old Tam in his armchair, the hut cat, and the dock gull. Strong silhouettes
// first, detail second, so everyone reads at a glance.

import { PALETTE, ellipse, polygon, roundedRect } from './paint.js';

/** Soft contact shadow under a character. */
export function groundShadow(g, x, y, w, alpha = 0.35) {
  ellipse(g, x, y + 4, w / 2, w * 0.11, `rgba(3,6,14,${alpha})`);
}

/**
 * Wren, the ferryman's apprentice. (x, y) is the ground under her boots.
 * walkPhase advances while walking; pose is 'stand' | 'reach' | 'carry'.
 */
export function drawWren(g, x, y, scale, facing, walkPhase, t, pose = 'stand') {
  const walking = walkPhase > 0;
  const swing = walking ? Math.sin(walkPhase) : 0;
  const bob = walking ? Math.abs(Math.cos(walkPhase)) * 3 : Math.sin(t * 1.8) * 1.2;
  g.save();
  g.translate(x, y - bob * scale);
  g.scale(scale * facing, scale);
  groundShadow(g, 0, bob, 74);

  // Legs and boots.
  const legSwing = swing * 17;
  g.strokeStyle = '#2c3550';
  g.lineWidth = 13;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-4, -58);
  g.lineTo(-6 + legSwing, -8);
  g.moveTo(6, -58);
  g.lineTo(8 - legSwing, -8);
  g.stroke();
  g.fillStyle = '#1d2438';
  for (const bx of [-6 + legSwing, 8 - legSwing]) {
    roundedRect(g, bx - 8, -11, 21, 10, 4);
    g.fill();
  }

  // Oilskin coat: a mustard A-line with a darker hem and belt.
  const coatGrad = g.createLinearGradient(0, -132, 0, -48);
  coatGrad.addColorStop(0, '#f0bc4e');
  coatGrad.addColorStop(1, '#c98d2b');
  g.fillStyle = coatGrad;
  g.beginPath();
  g.moveTo(-17, -130);
  g.quadraticCurveTo(-24, -86, -27, -50);
  g.quadraticCurveTo(0, -42, 27, -50);
  g.quadraticCurveTo(24, -86, 17, -130);
  g.quadraticCurveTo(0, -138, -17, -130);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(120,72,16,0.55)';
  g.fillRect(-26, -56, 52, 7);
  g.fillStyle = '#8a5a1c';
  g.fillRect(-19, -96, 38, 6);
  g.fillStyle = '#e8dcc0';
  for (const by of [-118, -106]) {
    g.beginPath();
    g.arc(0, by, 2.6, 0, Math.PI * 2);
    g.fill();
  }
  // Coat pockets.
  g.strokeStyle = 'rgba(120,72,16,0.7)';
  g.lineWidth = 2.4;
  roundedRect(g, -21, -84, 13, 12, 3);
  g.stroke();
  roundedRect(g, 8, -84, 13, 12, 3);
  g.stroke();

  // Arms: swinging while walking, raised when reaching, forward when carrying.
  g.strokeStyle = '#d99f35';
  g.lineWidth = 11;
  if (pose === 'reach') {
    g.beginPath();
    g.moveTo(14, -122);
    g.quadraticCurveTo(34, -138, 44, -160);
    g.stroke();
    g.beginPath();
    g.moveTo(-14, -122);
    g.lineTo(-22, -88);
    g.stroke();
    ellipse(g, 45, -162, 6, 6, '#eec39a');
  } else if (pose === 'carry') {
    g.beginPath();
    g.moveTo(-14, -120);
    g.quadraticCurveTo(-26, -98, -10, -88);
    g.moveTo(14, -120);
    g.quadraticCurveTo(26, -98, 10, -88);
    g.stroke();
    ellipse(g, -9, -87, 5.6, 5.6, '#eec39a');
    ellipse(g, 9, -87, 5.6, 5.6, '#eec39a');
  } else {
    const armSwing = swing * 11;
    g.beginPath();
    g.moveTo(-15, -122);
    g.lineTo(-21 - armSwing, -86);
    g.moveTo(15, -122);
    g.lineTo(21 + armSwing, -86);
    g.stroke();
    ellipse(g, -21 - armSwing, -84, 5.6, 5.6, '#eec39a');
    ellipse(g, 21 + armSwing, -84, 5.6, 5.6, '#eec39a');
  }

  // Head, hair, bobble hat.
  ellipse(g, 0, -146, 15.5, 17, '#eec39a');
  g.fillStyle = '#4a2e1c';
  g.beginPath();
  g.arc(-9, -140, 8, Math.PI * 0.4, Math.PI * 1.5);
  g.quadraticCurveTo(-16, -118, -10, -112);
  g.quadraticCurveTo(-4, -128, -6, -140);
  g.closePath();
  g.fill();
  g.fillStyle = '#31517a';
  g.beginPath();
  g.arc(0, -154, 16.5, Math.PI, 0);
  g.quadraticCurveTo(16, -146, 0, -146);
  g.quadraticCurveTo(-16, -146, -16.5, -154);
  g.closePath();
  g.fill();
  g.fillStyle = '#24405f';
  roundedRect(g, -17, -152, 34, 7, 3);
  g.fill();
  ellipse(g, 0, -172, 6.5, 6.5, PALETTE.scarfRed);
  // Face: eye and cheek, turned with facing.
  ellipse(g, 7, -146, 2.1, 2.8, '#24304a');
  ellipse(g, 10, -139, 3.6, 2.4, 'rgba(232,140,110,0.55)');

  // Red scarf with a tail that sways.
  const sway = Math.sin(t * 2.2 + walkPhase * 0.6) * 4 - (walking ? 7 : 0);
  g.fillStyle = PALETTE.scarfRed;
  roundedRect(g, -14, -134, 28, 10, 5);
  g.fill();
  g.beginPath();
  g.moveTo(-12, -128);
  g.quadraticCurveTo(-20 + sway, -106, -14 + sway, -92);
  g.lineTo(-4 + sway * 0.7, -94);
  g.quadraticCurveTo(-8, -112, -4, -126);
  g.closePath();
  g.fill();
  g.restore();
}

/** Old Tam asleep-or-awake in his armchair. (x, y) is the chair base centre. */
export function drawTam(g, x, y, t, awake) {
  g.save();
  g.translate(x, y);
  groundShadow(g, 0, 6, 190, 0.4);
  // Armchair.
  const chairGrad = g.createLinearGradient(0, -190, 0, 0);
  chairGrad.addColorStop(0, '#7a3b34');
  chairGrad.addColorStop(1, '#552620');
  g.fillStyle = chairGrad;
  roundedRect(g, -78, -196, 156, 196, 34);
  g.fill();
  g.fillStyle = 'rgba(255,220,190,0.1)';
  roundedRect(g, -64, -182, 128, 150, 26);
  g.fill();
  g.fillStyle = '#63302a';
  roundedRect(g, -92, -104, 40, 104, 16);
  g.fill();
  roundedRect(g, 52, -104, 40, 104, 16);
  g.fill();

  const breathe = Math.sin(t * 1.1) * 1.6;
  // Legs stretched out, boots.
  g.strokeStyle = '#3a4157';
  g.lineWidth = 19;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-24, -52);
  g.lineTo(-40, -12);
  g.moveTo(24, -52);
  g.lineTo(44, -14);
  g.stroke();
  g.fillStyle = '#241a12';
  roundedRect(g, -58, -18, 30, 13, 5);
  g.fill();
  roundedRect(g, 32, -20, 30, 13, 5);
  g.fill();

  // Waistcoat belly.
  const bellyGrad = g.createRadialGradient(0, -112 + breathe, 12, 0, -104, 74);
  bellyGrad.addColorStop(0, '#5d6e52');
  bellyGrad.addColorStop(1, '#3f4d38');
  g.fillStyle = bellyGrad;
  g.beginPath();
  g.ellipse(0, -104 + breathe * 0.4, 54, 62, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(20,26,18,0.6)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, -158 + breathe * 0.4);
  g.lineTo(0, -52);
  g.stroke();
  g.fillStyle = '#d9b23c';
  for (const by of [-140, -118, -96, -74]) {
    g.beginPath();
    g.arc(0, by + breathe * 0.4, 3.4, 0, Math.PI * 2);
    g.fill();
  }
  // Watch chain.
  g.strokeStyle = '#c9a227';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-26, -96);
  g.quadraticCurveTo(0, -76, 26, -96);
  g.stroke();

  // Arms resting on the chair arms; one hand holds a pipe when awake.
  g.strokeStyle = '#4d5c44';
  g.lineWidth = 17;
  g.beginPath();
  g.moveTo(-44, -140);
  g.quadraticCurveTo(-72, -112, -70, -88);
  g.moveTo(44, -140);
  g.quadraticCurveTo(72, -112, 70, -88);
  g.stroke();
  ellipse(g, -70, -84, 9, 8, '#e2b48c');
  ellipse(g, 70, -84, 9, 8, '#e2b48c');
  if (awake) {
    g.strokeStyle = '#4a3220';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(70, -86);
    g.lineTo(88, -96);
    g.stroke();
    g.fillStyle = '#5d3f24';
    roundedRect(g, 84, -106, 13, 12, 3);
    g.fill();
    ellipse(g, 90, -106, 4.5, 2.6, '#ff9a3c');
    g.strokeStyle = 'rgba(220,228,240,0.5)';
    g.lineWidth = 2.6;
    g.beginPath();
    const wob = Math.sin(t * 1.7) * 4;
    g.moveTo(90, -112);
    g.bezierCurveTo(84 + wob, -132, 98 - wob, -146, 90 + wob, -168);
    g.stroke();
  }

  // Head: flat cap, big grey beard, spectacles appear once he can see.
  const headY = -182 + breathe * 0.5;
  ellipse(g, 0, headY, 27, 30, '#e2b48c');
  g.fillStyle = '#cfd4da';
  g.beginPath();
  g.moveTo(-26, headY - 2);
  g.quadraticCurveTo(-30, headY + 44, -8, headY + 62);
  g.quadraticCurveTo(0, headY + 68, 8, headY + 62);
  g.quadraticCurveTo(30, headY + 44, 26, headY - 2);
  g.quadraticCurveTo(12, headY + 12, 0, headY + 12);
  g.quadraticCurveTo(-12, headY + 12, -26, headY - 2);
  g.closePath();
  g.fill();
  ellipse(g, 0, headY + 4, 7, 9, '#d99f78'); // nose
  if (awake) {
    ellipse(g, -11, headY - 8, 3, 3.8, '#24304a');
    ellipse(g, 11, headY - 8, 3, 3.8, '#24304a');
    g.strokeStyle = '#aab2bc';
    g.lineWidth = 4.4;
    g.beginPath();
    g.moveTo(-18, headY - 16);
    g.lineTo(-4, headY - 14);
    g.moveTo(4, headY - 14);
    g.lineTo(18, headY - 16);
    g.stroke();
  } else {
    g.strokeStyle = '#8a6a4e';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-16, headY - 7);
    g.quadraticCurveTo(-11, headY - 3, -6, headY - 7);
    g.moveTo(6, headY - 7);
    g.quadraticCurveTo(11, headY - 3, 16, headY - 7);
    g.stroke();
  }
  // Flat cap.
  g.fillStyle = '#4d4238';
  g.beginPath();
  g.ellipse(0, headY - 24, 31, 13, 0, Math.PI, 0);
  g.quadraticCurveTo(0, headY - 16, -31, headY - 24);
  g.closePath();
  g.fill();
  ellipse(g, 4, headY - 20, 34, 6, '#3d342c');
  g.restore();
}

/** Spectacles drawn on Tam's face once returned (called by the hut scene). */
export function drawTamSpectacles(g, x, y, t) {
  const headY = y - 182 + Math.sin(t * 1.1) * 0.8;
  g.save();
  g.strokeStyle = '#c9a227';
  g.lineWidth = 2.6;
  for (const cx of [-11, 11]) {
    g.beginPath();
    g.arc(x + cx, headY - 8, 9.5, 0, Math.PI * 2);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(x - 1.5, headY - 10);
  g.lineTo(x + 1.5, headY - 10);
  g.stroke();
  g.restore();
}

/** Marmalade the hut cat, curled on the rug; tail tip flicks. */
export function drawCat(g, x, y, t, awake) {
  g.save();
  g.translate(x, y);
  groundShadow(g, 0, 8, 96, 0.3);
  const breathe = Math.sin(t * 1.6) * 1.4;
  g.fillStyle = '#d9822e';
  g.beginPath();
  g.ellipse(0, -12 + breathe * 0.3, 46, 24, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#b8641e';
  g.lineWidth = 5;
  for (const sx of [-26, -10, 8, 24]) {
    g.beginPath();
    g.moveTo(sx, -32);
    g.quadraticCurveTo(sx + 4, -18, sx, -6);
    g.stroke();
  }
  // Tail curled round, tip flicking.
  const flick = Math.sin(t * 2.6) * 5;
  g.strokeStyle = '#d9822e';
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(38, -8);
  g.quadraticCurveTo(58, 2, 34, 8);
  g.quadraticCurveTo(14, 12, 2 + flick, 6);
  g.stroke();
  g.strokeStyle = '#f2e4c4';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(10 + flick, 8);
  g.lineTo(2 + flick, 6);
  g.stroke();
  // Head resting on paws.
  ellipse(g, -34, -18 + breathe * 0.3, 19, 15, '#e08f36');
  polygon(g, [[-48, -28], [-44, -42], [-34, -31]], '#d9822e');
  polygon(g, [[-28, -32], [-20, -44], [-14, -30]], '#d9822e');
  polygon(g, [[-45, -31], [-43, -38], [-37, -31]], '#f2b8a0');
  polygon(g, [[-25, -33], [-21, -40], [-17, -31]], '#f2b8a0');
  if (awake) {
    ellipse(g, -40, -19, 2.6, 3.4, '#24304a');
    ellipse(g, -27, -19, 2.6, 3.4, '#24304a');
  } else {
    g.strokeStyle = '#8a4d16';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-45, -18);
    g.quadraticCurveTo(-40, -15, -35, -18);
    g.moveTo(-32, -18);
    g.quadraticCurveTo(-27, -15, -22, -18);
    g.stroke();
  }
  ellipse(g, -33, -12, 3, 2.2, '#c96a5e');
  g.restore();
}

/** The dock gull on its post, head tilting at passers-by. */
export function drawGull(g, x, y, t, facing = -1, scale = 1) {
  g.save();
  g.translate(x, y);
  g.scale(facing * scale, scale);
  const tilt = Math.sin(t * 0.9) > 0.55 ? 0.28 : 0;
  // Legs.
  g.strokeStyle = '#e0a83c';
  g.lineWidth = 3.4;
  g.beginPath();
  g.moveTo(-4, -16);
  g.lineTo(-4, 0);
  g.moveTo(6, -16);
  g.lineTo(6, 0);
  g.stroke();
  // Body.
  const bodyGrad = g.createLinearGradient(0, -52, 0, -12);
  bodyGrad.addColorStop(0, '#f4f6f8');
  bodyGrad.addColorStop(1, '#c3ccd6');
  g.fillStyle = bodyGrad;
  g.beginPath();
  g.ellipse(0, -32, 30, 19, -0.12, 0, Math.PI * 2);
  g.fill();
  // Wing.
  g.fillStyle = '#9fb0c0';
  g.beginPath();
  g.ellipse(-4, -34, 22, 12, -0.25, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#7e93a8';
  polygon(g, [[-24, -38], [-44, -30], [-25, -24]], '#7e93a8');
  // Head with tilt.
  g.save();
  g.translate(24, -48);
  g.rotate(tilt);
  ellipse(g, 0, 0, 13, 11.5, '#f8fafc');
  polygon(g, [[10, -2], [30, 2], [10, 6]], '#e0a83c');
  ellipse(g, 4, -3, 2.4, 2.4, '#24304a');
  g.restore();
  g.restore();
}
