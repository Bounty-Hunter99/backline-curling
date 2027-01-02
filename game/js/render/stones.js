import { TEAMS } from '../data/teams.js';
import { mapPt, stoneR } from './projection-map.js';
import { text } from './palette.js';

// 3D-ish granite stone: contact shadow, elliptical running band with
// speckle, raised top cap in team colour, handle on two posts with a
// highlight. Radius grows toward the camera via the oblique scale.
export function drawStone(ctx, s, label, hero = false) {
  const p = mapPt(s.x, s.y);
  const r = (stoneR(s.x) + 3) * (hero ? 1.28 : 1);
  const t = TEAMS[s.team];
  // contact shadow
  ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + r * 0.62, r * 1.02, r * 0.34, 0, 0, 7);
  ctx.fillStyle = 'rgba(16,44,64,0.34)'; ctx.fill();
  // granite body (side band)
  const body = ctx.createLinearGradient(p.x, p.y - r * 0.8, p.x, p.y + r * 0.8);
  body.addColorStop(0, '#e8f0f3'); body.addColorStop(0.42, '#b9c9d1');
  body.addColorStop(0.78, '#7e959f'); body.addColorStop(1, '#546b75');
  ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.84, 0, 0, 7);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = '#3d515b'; ctx.lineWidth = 1.8; ctx.stroke();
  // speckle on the band
  for (let i = 0; i < 30; i++) {
    const a = i * 2.399 + s.x * 3, rr = r * (0.66 + ((i * 37) % 30) / 100);
    ctx.fillStyle = i % 2 ? 'rgba(40,60,70,0.38)' : 'rgba(255,255,255,0.55)';
    ctx.fillRect(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr * 0.84, 2.2, 2.2);
  }
  // team-colour top cap, raised toward the light
  const capY = p.y - r * 0.20;
  const cap = ctx.createRadialGradient(p.x - r * 0.3, capY - r * 0.3, r * 0.1, p.x, capY, r * 0.72);
  cap.addColorStop(0, t.accent); cap.addColorStop(0.35, t.color); cap.addColorStop(1, t.dark);
  ctx.beginPath(); ctx.ellipse(p.x, capY, r * 0.68, r * 0.56, 0, 0, 7);
  ctx.fillStyle = cap; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 1.5; ctx.stroke();
  // pale centre disc
  const cg = ctx.createRadialGradient(p.x - r * 0.16, capY - r * 0.2, 2, p.x, capY, r * 0.42);
  cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#c3d5dc');
  ctx.beginPath(); ctx.ellipse(p.x, capY, r * 0.42, r * 0.35, 0, 0, 7);
  ctx.fillStyle = cg; ctx.fill();
  // handle: two posts + bar, rotated by spin
  ctx.save(); ctx.translate(p.x, capY); ctx.rotate((s.spin || 1) * 0.55 + s.x * 0.35);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-r * 0.46, 2, r * 0.92, r * 0.22);
  ctx.fillStyle = '#43565f';
  ctx.fillRect(-r * 0.40, -r * 0.16, r * 0.13, r * 0.22);
  ctx.fillRect(r * 0.27, -r * 0.16, r * 0.13, r * 0.22);
  const hg = ctx.createLinearGradient(0, -r * 0.34, 0, -r * 0.05);
  hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.35, t.handle); hg.addColorStop(1, t.dark);
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.roundRect(-r * 0.48, -r * 0.34, r * 0.96, r * 0.26, r * 0.13); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
  // specular kiss
  ctx.beginPath(); ctx.ellipse(p.x - r * 0.42, p.y - r * 0.52, r * 0.30, r * 0.13, -0.55, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  if (label) {
    ctx.font = '900 11px Arial';
    const w = ctx.measureText(label).width + 14;
    const lx = Math.max(170 + w / 2, Math.min(1050 - w / 2, p.x));
    const ly = p.y - r - 16;
    ctx.fillStyle = 'rgba(9,42,60,0.92)';
    ctx.beginPath(); ctx.roundRect(lx - w / 2, ly - 10, w, 20, 10); ctx.fill();
    ctx.strokeStyle = t.handle; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, label, lx, ly + 0.5, 11, '#f7fbfc', 'center', 900);
  }
}
export function drawStones(ctx, state) {
  // painter order: far stones first, near stones overlap them
  state.stones.filter(s => !s.dead && s !== state.active)
    .sort((a, b) => mapPt(a.x, a.y).y - mapPt(b.x, b.y).y)
    .forEach(s => drawStone(ctx, s, ''));
}
