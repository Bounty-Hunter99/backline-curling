import { mapPt, scaleAt, ANGLE } from './projection-map.js';

// Brush trail: team-coloured polished line on top of the glossy lane,
// cross-brush strokes and kicked-up ice spray along its length.
export function drawTrail(ctx, stone) {
  if (!stone.trail || stone.trail.length < 2) return;
  const pts = stone.trail.map(p => mapPt(p.x, p.y));
  const line = (style, w) => {
    ctx.beginPath();
    pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
    ctx.strokeStyle = style; ctx.lineWidth = w;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  };
  line(stone.team === 'us' ? 'rgba(18,181,201,0.55)' : 'rgba(230,57,70,0.50)', 13);
  line('rgba(255,255,255,0.92)', 3);
  // cross strokes: brush scrub marks perpendicular to travel
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  stone.trail.forEach((p, i) => {
    if (i % 1) return;
    const q = mapPt(p.x, p.y), w = scaleAt(p.x) * 0.30;
    const ox = Math.sin(ANGLE) * w, oy = -Math.cos(ANGLE) * w;
    ctx.beginPath(); ctx.moveTo(q.x - ox, q.y - oy); ctx.lineTo(q.x + ox, q.y + oy); ctx.stroke();
  });
  // ice spray
  pts.forEach((q, i) => {
    for (let k = 0; k < 8; k++) {
      const a = (i * 8 + k) * 2.399, r = 7 + ((i * 31 + k * 17) % 30);
      ctx.fillStyle = k % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(160,220,240,0.85)';
      ctx.beginPath();
      ctx.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.5, 1.5 + (k % 3), 0, 7);
      ctx.fill();
    }
  });
}
