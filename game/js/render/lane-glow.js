import { HEAT_COLS, HEAT_ROWS } from '../sim/lane-heat.js';
import { mapPt, scaleAt, ANGLE } from './projection-map.js';
import { text } from './palette.js';

// Lane heat as a physical object: a wide glossy wet ribbon polished
// into the ice behind the swept stone, extending toward the house so
// the next stone visibly rides the same lane. Heat-grid cells add the
// broader warm wash; the ribbon carries the readable cause.
function lanePath(state) {
  let tr = state.active && state.active.trail && state.active.trail.length > 1
    ? state.active.trail : null;
  if (!tr && state.mode === 'debrief') {
    const s = state.stones.find(x => x.trail && x.trail.length > 1);
    tr = s ? s.trail : null;
  }
  if (!tr) return null;
  const pts = tr.slice();
  const last = pts[pts.length - 1];
  if (last.x < 38.2) {
    pts.push({ x: Math.min(38.4, last.x + 1.7), y: last.y * 0.8 });
    pts.push({ x: Math.min(38.6, last.x + 3.4), y: last.y * 0.58 });
  }
  return pts;
}
function ribbon(ctx, pts, widthK, style) {
  const scr = pts.map(p => ({ ...mapPt(p.x, p.y), w: scaleAt(p.x) * widthK }));
  ctx.beginPath();
  scr.forEach((q, i) => {
    const n = scr[Math.min(i + 1, scr.length - 1)], pv = scr[Math.max(i - 1, 0)];
    let dx = n.x - pv.x, dy = n.y - pv.y;
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const ox = -dy * q.w, oy = dx * q.w;
    i ? ctx.lineTo(q.x + ox, q.y + oy) : ctx.moveTo(q.x + ox, q.y + oy);
  });
  for (let i = scr.length - 1; i >= 0; i--) {
    const q = scr[i];
    const n = scr[Math.min(i + 1, scr.length - 1)], pv = scr[Math.max(i - 1, 0)];
    let dx = n.x - pv.x, dy = n.y - pv.y;
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    ctx.lineTo(q.x + dy * q.w, q.y - dx * q.w);
  }
  ctx.closePath(); ctx.fillStyle = style; ctx.fill();
  return scr;
}
export function drawLaneGlow(ctx, state) {
  // warm wash from the heat grid
  for (let r = 0; r < HEAT_ROWS; r++) for (let c = 0; c < HEAT_COLS; c++) {
    const v = state.heat[r * HEAT_COLS + c];
    if (v < 0.06) continue;
    const x = (c + 0.5) / HEAT_COLS * 45, y = -2.4 + (r + 0.5) / HEAT_ROWS * 4.8;
    const p = mapPt(x, y), s = scaleAt(x);
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, s * 0.62);
    g.addColorStop(0, `rgba(255,140,66,${0.40 * v})`);
    g.addColorStop(1, 'rgba(255,140,66,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.66, s * 0.34, ANGLE, 0, 7); ctx.fill();
  }
  const pts = lanePath(state);
  if (!pts) return;
  const hot = Math.round(state.stats.laneHeat);
  // wet polished ribbon: dark soaked base, amber body, pale core
  ribbon(ctx, pts, 0.46, 'rgba(146,64,14,0.34)');
  ribbon(ctx, pts, 0.36, 'rgba(255,122,40,0.42)');
  ribbon(ctx, pts, 0.24, 'rgba(255,176,84,0.50)');
  // specular streak riding the upper edge of the lane
  const scr = pts.map(p => mapPt(p.x, p.y));
  ctx.beginPath();
  scr.forEach((q, i) => {
    const w = scaleAt(pts[i].x) * 0.16;
    const ox = Math.sin(ANGLE) * w, oy = -Math.cos(ANGLE) * w;
    i ? ctx.lineTo(q.x + ox, q.y + oy) : ctx.moveTo(q.x + ox, q.y + oy);
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.70)'; ctx.lineWidth = 5;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  // moving sheen dashes so the lane reads wet/alive in motion
  ctx.beginPath();
  scr.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
  ctx.strokeStyle = 'rgba(255,244,220,0.55)'; ctx.lineWidth = 3;
  ctx.setLineDash([16, 26]); ctx.lineDashOffset = -state.time * 46; ctx.stroke();
  ctx.setLineDash([]);
  // meltwater foam flecks along both edges
  pts.forEach((p, i) => {
    const q = mapPt(p.x, p.y), w = scaleAt(p.x) * 0.42;
    for (let k = 0; k < 5; k++) {
      const side = k % 2 ? 1 : -1, t = ((i * 5 + k) * 37 % 100) / 100;
      const ox = Math.sin(ANGLE) * w * side * (0.7 + t * 0.45);
      const oy = -Math.cos(ANGLE) * w * side * (0.7 + t * 0.45);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(q.x + ox, q.y + oy, 1.6 + (k % 3), 0, 7); ctx.fill();
    }
  });
  if (state.mode === 'slide' && hot > 15) {
    const anchor = scr[Math.floor(scr.length * 0.62)];
    const label = `SLICK LANE ${hot}% HEAT — FOR THEM`;
    ctx.font = '900 12px Arial';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.min(1010 - w / 2, Math.max(400, anchor.x - 96));
    const ly = Math.min(572, anchor.y + 80);
    ctx.strokeStyle = 'rgba(179,84,30,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(anchor.x, anchor.y + 18); ctx.lineTo(lx, ly - 14); ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,230,0.96)';
    ctx.beginPath(); ctx.roundRect(lx - w / 2, ly - 13, w, 26, 13); ctx.fill();
    ctx.strokeStyle = '#b3541e'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, label, lx, ly + 0.5, 12, '#b3541e', 'center', 900);
  }
}
