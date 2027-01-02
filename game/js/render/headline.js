import { text, C, rr } from './palette.js';

// Broadcast headline strap: dark glass panel, gold verb, causal
// numbers underneath, thin team-colour rule.
export function drawHeadline(ctx, state) {
  if (!state.headline) return;
  const x = 322, y = 130, w = 636, h = 58;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 4, y + 5, w, h, 10); ctx.fill();
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(8,36,54,0.93)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = C.teal; ctx.fillRect(x, y + h - 5, w / 2, 5);
  ctx.fillStyle = C.red; ctx.fillRect(x + w / 2, y + h - 5, w / 2, 5);
  text(ctx, state.headline, 640, y + 21, 27, C.gold, 'center', 900);
  if (state.subhead) text(ctx, state.subhead, 640, y + 44, 13, C.white, 'center', 700);
}
