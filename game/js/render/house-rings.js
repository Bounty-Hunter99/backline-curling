import { SHEET } from '../core/constants.js';
import { mapPt } from './projection-map.js';
import { text } from './palette.js';

// House rings sampled as world circles through the oblique camera, so
// they land as true broadcast ellipses with the button at the tee.
function ringPath(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i <= 56; i++) {
    const a = i / 56 * Math.PI * 2;
    const p = mapPt(SHEET.teeX + Math.cos(a) * r, Math.sin(a) * r);
    i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
  }
  ctx.closePath();
}
export function drawHouse(ctx) {
  const c = mapPt(SHEET.teeX, 0);
  ctx.save(); ctx.translate(7, 10);
  ringPath(ctx, 1.83); ctx.fillStyle = 'rgba(20,50,70,0.22)'; ctx.fill();
  ctx.restore();
  const rings = [[1.83, '#2b6cb0', '#1c4a7d'], [1.22, '#f7fbfc', '#cfdde3'],
                 [0.61, '#c0392b', '#8e2418'], [0.15, '#f7fbfc', '#cfdde3']];
  rings.forEach(([r, col, edge]) => {
    ringPath(ctx, r);
    const rg = ctx.createRadialGradient(c.x - 46, c.y - 52, 10, c.x, c.y, r * 68);
    rg.addColorStop(0, col); rg.addColorStop(0.78, col); rg.addColorStop(1, edge);
    ctx.fillStyle = rg; ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,80,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  });
  // glossy light pool on the house
  ctx.beginPath(); ctx.ellipse(c.x - 48, c.y - 58, 82, 30, -0.42, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(c.x + 38, c.y + 44, 54, 18, -0.42, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill();
  // tee cross through the button
  const a = mapPt(SHEET.teeX - 1.95, 0), b = mapPt(SHEET.teeX + 1.95, 0);
  const d = mapPt(SHEET.teeX, -1.95), e = mapPt(SHEET.teeX, 1.95);
  ctx.strokeStyle = 'rgba(20,80,107,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
  ctx.moveTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.stroke();
  text(ctx, 'HOUSE · BUTTON', c.x, c.y + 84, 11, 'rgba(247,251,252,0.92)', 'center', 900);
}
