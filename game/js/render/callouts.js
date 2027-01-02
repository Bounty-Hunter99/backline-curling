import { text, C, rr } from './palette.js';

// Callout cards with a leader line + dot pinned to the object they
// describe, so the number sits on the thing it measures.
export function callout(ctx, x, y, title, body, color = C.gold, tx = null, ty = null) {
  if (tx !== null) {
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 114, y + 52);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, ty, 5, 0, 7);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = '#f7fbfc'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  rr(ctx, x + 3, y + 4, 232, 54, 9); ctx.fill();
  rr(ctx, x, y, 232, 54, 9);
  ctx.fillStyle = 'rgba(8,36,54,0.93)'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,190,215,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = color; ctx.fillRect(x, y, 6, 54);
  text(ctx, title, x + 16, y + 17, 12.5, color, 'left', 900);
  text(ctx, body, x + 16, y + 38, 11.5, C.white, 'left', 700);
}
export function drawCallouts(ctx, state) {
  (state.callouts || []).forEach(c => callout(ctx, c.x, c.y, c.title, c.body, c.color, c.tx, c.ty));
}
