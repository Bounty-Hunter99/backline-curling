import { mapPt } from './projection-map.js';
import { text } from './palette.js';
import { stopLabel } from '../sim/projection.js';

// Aim projection through the oblique camera, label pill pinned beside
// its own line end so no-brush vs with-brush never swap meanings.
export function drawProjection(ctx, proj, color, label, labelX, labelY) {
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  proj.pts.forEach((p, i) => {
    const q = mapPt(p.x, p.y);
    i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
  });
  ctx.strokeStyle = 'rgba(8,36,54,0.55)'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.setLineDash([]);
  const e = mapPt(proj.end.x, proj.end.y);
  ctx.beginPath(); ctx.arc(e.x, e.y, 14, 0, 7);
  ctx.strokeStyle = color; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(e.x - 19, e.y); ctx.lineTo(e.x + 19, e.y);
  ctx.moveTo(e.x, e.y - 19); ctx.lineTo(e.x, e.y + 19);
  ctx.stroke();
  const s = `${label} · ${stopLabel(proj)}`;
  ctx.font = '900 11.5px Arial';
  const w = ctx.measureText(s).width + 18;
  ctx.fillStyle = 'rgba(8,36,54,0.94)';
  ctx.beginPath(); ctx.roundRect(labelX - w / 2, labelY - 12, w, 24, 12); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, s, labelX, labelY + 0.5, 11.5, '#f7fbfc', 'center', 900);
}
