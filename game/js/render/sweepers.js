import { TEAMS } from '../data/teams.js';
import { mapPt, scaleAt } from './projection-map.js';
import { SHEET } from '../core/constants.js';
import { throwerFor } from '../sim/hammer.js';

// Large broadcast figures: feet planted with contact shadow, striding
// legs, shaded jacket with team stripe + number, cap, both arms down
// the brush shaft to a wide brush head scrubbing the lane.
function figure(ctx, fx, fy, h, team, brush, phase, num) {
  const t = TEAMS[team];
  const bob = Math.sin(phase) * h * 0.012;
  const hipY = fy - h * 0.47, shY = fy - h * 0.78 + bob;
  const lean = Math.max(-1, Math.min(1, (brush.x - fx) / (h * 0.9))) * h * 0.10;
  const hipX = fx + lean * 0.4, shX = fx + lean;
  // contact shadow
  ctx.beginPath(); ctx.ellipse(fx, fy + 3, h * 0.30, h * 0.065, 0, 0, 7);
  ctx.fillStyle = 'rgba(16,44,64,0.36)'; ctx.fill();
  // legs in stride + shoes flat on the ice
  const stride = Math.sin(phase) * h * 0.07;
  ctx.strokeStyle = '#22313c'; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.085;
  ctx.beginPath();
  ctx.moveTo(hipX - h * 0.05, hipY); ctx.lineTo(fx - h * 0.17 + stride, fy - h * 0.03);
  ctx.moveTo(hipX + h * 0.06, hipY); ctx.lineTo(fx + h * 0.20 - stride, fy - h * 0.03);
  ctx.stroke();
  ctx.fillStyle = '#101c24';
  ctx.beginPath(); ctx.ellipse(fx - h * 0.18 + stride, fy, h * 0.105, h * 0.038, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + h * 0.21 - stride, fy, h * 0.105, h * 0.038, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(fx - h * 0.26 + stride, fy - 2, h * 0.16, 2);
  ctx.fillRect(fx + h * 0.13 - stride, fy - 2, h * 0.16, 2);
  // torso jacket with side shading
  const tw = h * 0.30;
  ctx.beginPath();
  ctx.moveTo(shX - tw * 0.52, shY); ctx.lineTo(shX + tw * 0.56, shY + h * 0.02);
  ctx.lineTo(hipX + tw * 0.42, hipY + h * 0.05); ctx.lineTo(hipX - tw * 0.40, hipY + h * 0.05);
  ctx.closePath();
  const jg = ctx.createLinearGradient(shX - tw / 2, shY, shX + tw / 2, shY);
  jg.addColorStop(0, t.color); jg.addColorStop(0.62, t.color); jg.addColorStop(1, t.dark);
  ctx.fillStyle = jg; ctx.fill();
  ctx.strokeStyle = t.dark; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = t.accent;
  ctx.fillRect(hipX - tw * 0.40, hipY - h * 0.045, tw * 0.82, h * 0.045);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `900 ${Math.round(h * 0.17)}px Arial`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(num), shX + lean * 0.2, shY + h * 0.16);
  // head + cap
  const headR = h * 0.105, headX = shX + lean * 0.35, headY = shY - headR * 1.25;
  ctx.beginPath(); ctx.arc(headX, headY, headR, 0, 7);
  ctx.fillStyle = '#e8b48c'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.arc(headX, headY - headR * 0.22, headR * 1.02, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = t.dark; ctx.fill();
  ctx.fillRect(headX + (brush.x >= fx ? headR * 0.25 : -headR * 1.55), headY - headR * 0.42, headR * 1.3, headR * 0.34);
  // arms down the shaft, hands gripping
  const hand1 = { x: shX + (brush.x - shX) * 0.42, y: shY + (brush.y - shY) * 0.42 };
  const hand2 = { x: shX + (brush.x - shX) * 0.68, y: shY + (brush.y - shY) * 0.68 };
  ctx.strokeStyle = t.dark; ctx.lineWidth = h * 0.068;
  ctx.beginPath();
  ctx.moveTo(shX + tw * 0.34, shY + h * 0.05);
  ctx.lineTo(shX + tw * 0.52, shY + h * 0.24); ctx.lineTo(hand1.x, hand1.y);
  ctx.moveTo(shX - tw * 0.30, shY + h * 0.06);
  ctx.lineTo(shX + tw * 0.10, shY + h * 0.30); ctx.lineTo(hand2.x, hand2.y);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  [hand1, hand2].forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, h * 0.042, 0, 7); ctx.fill(); });
  // brush shaft + wide head scrubbing the ice, spray at the pad
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = h * 0.034;
  ctx.beginPath(); ctx.moveTo(hand1.x, hand1.y); ctx.lineTo(brush.x, brush.y); ctx.stroke();
  ctx.save(); ctx.translate(brush.x, brush.y); ctx.rotate(0.30);
  ctx.fillStyle = 'rgba(16,44,64,0.32)'; ctx.fillRect(-h * 0.20, h * 0.035, h * 0.40, h * 0.05);
  ctx.fillStyle = t.accent; ctx.fillRect(-h * 0.20, -h * 0.045, h * 0.40, h * 0.085);
  ctx.fillStyle = '#f7fbfc'; ctx.fillRect(-h * 0.20, h * 0.02, h * 0.40, h * 0.028);
  ctx.restore();
  for (let k = 0; k < 10; k++) {
    const a = phase * 2 + k * 2.4, r = h * (0.10 + (k % 4) * 0.045);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(brush.x + Math.cos(a) * r, brush.y - Math.abs(Math.sin(a)) * r * 0.5, 1.8 + (k % 3), 0, 7);
    ctx.fill();
  }
}
export function drawSweepers(ctx, state) {
  const s = state.active;
  if (s && !s.dead && state.mode === 'slide') {
    const p = mapPt(s.x, s.y);
    const k = Math.max(0.72, Math.min(1.12, scaleAt(s.x) / 68));
    const ph = state.time * 13;
    // lead sweeper ahead on the far side, brush down in front of stone
    figure(ctx, p.x + 54 * k, p.y - 16 * k, 124 * k, s.team,
      { x: p.x + 34 * k, y: p.y + 2 * k }, ph, 2);
    // second sweeper behind on the near side, brush beside the stone
    figure(ctx, p.x - 88 * k, p.y + 50 * k, 132 * k, s.team,
      { x: p.x - 32 * k, y: p.y + 14 * k }, ph + 2.1, 3);
    return;
  }
  if (state.mode === 'aim') {
    // thrower set in the hack, brush resting, stone at their feet
    const h = mapPt(SHEET.hackX, 0);
    figure(ctx, h.x + 40, h.y + 46, 86, throwerFor(state),
      { x: h.x + 74, y: h.y + 40 }, 1.2, 1);
  }
}
export function drawHouseSkips(ctx, state) {
  // skips at the back corners of the house, brooms down, clear of rings
  const far = mapPt(42.9, -1.85);
  figure(ctx, far.x, far.y, 112, 'them', { x: far.x - 30, y: far.y - 4 }, 0.8, 4);
  const near = mapPt(43.2, 1.8);
  figure(ctx, near.x, near.y, 98, 'us', { x: near.x - 28, y: near.y - 2 }, 2.4, 4);
}
