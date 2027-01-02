import { panel, text, C } from './palette.js';
import { SHEET } from '../core/constants.js';
import { TEAMS } from '../data/teams.js';
import { measureShot } from '../sim/measure.js';

// House zoom inset: true top-down measure view, stone dots at the same
// world positions as the oblique sheet.
export function drawMinimap(ctx, state) {
  const x = 8, y = 498, w = 136, h = 148;
  panel(ctx, x, y, w, h);
  text(ctx, 'HOUSE ZOOM', x + w / 2, y + 16, 11, C.gold, 'center', 900);
  const cx = x + w / 2, cy = y + 82;
  [[52, '#2b6cb0'], [35, '#f7fbfc'], [18, '#c0392b'], [5, '#f7fbfc']].forEach(([r, col]) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,80,0.45)'; ctx.lineWidth = 1; ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(20,80,107,0.5)';
  ctx.beginPath(); ctx.moveTo(cx - 54, cy); ctx.lineTo(cx + 54, cy);
  ctx.moveTo(cx, cy - 54); ctx.lineTo(cx, cy + 54); ctx.stroke();
  state.stones.filter(s => !s.dead).forEach(s => {
    const px = cx + (s.x - SHEET.teeX) * 24, py = cy + s.y * 24;
    if (px < x + 6 || px > x + w - 6 || py < y + 28 || py > y + h - 18) return;
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, 7);
    ctx.fillStyle = TEAMS[s.team].handle; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
  });
  const m = measureShot(state.stones);
  text(ctx, m ? `shot: ${TEAMS[m.team].short} ${m.cm} cm` : 'no shot stone',
    cx, y + h - 11, 9.5, C.muted, 'center', 700);
}
