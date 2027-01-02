import { SHEET } from '../core/constants.js';
import { mapPt, sheetCorners, ANGLE, scaleAt } from './projection-map.js';
import { mulberry } from '../core/rng.js';
import { text } from './palette.js';

function pill(ctx, label, x, y, col) {
  ctx.font = '800 10px Arial';
  const w = ctx.measureText(label).width + 14;
  ctx.fillStyle = 'rgba(247,251,252,0.94)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 9, w, 18, 9); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.stroke();
  text(ctx, label, x, y + 0.5, 10, col, 'center', 800);
}
function poly(ctx, pts) {
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath();
}
// Oblique sheet: diagonal polygon, pebble texture sampled in world
// space so density grows toward the camera, light streaks, centre
// crest under the ice, hog/tee/back lines across the sheet.
export function drawSheet(ctx, state) {
  const corners = sheetCorners();
  // drop shadow on the hall floor
  ctx.save(); ctx.translate(10, 16);
  poly(ctx, corners); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(corners[0].x, corners[0].y, corners[2].x, corners[2].y);
  g.addColorStop(0, '#cfe6ef'); g.addColorStop(0.3, '#eef7fa');
  g.addColorStop(0.58, '#dceef4'); g.addColorStop(0.82, '#c8e2ec'); g.addColorStop(1, '#b4d4e2');
  poly(ctx, corners); ctx.fillStyle = g; ctx.fill();
  ctx.save(); poly(ctx, corners); ctx.clip();
  // pebble: world-space speckle, bigger near camera
  const r = mulberry(1234);
  for (let i = 0; i < 5200; i++) {
    const wx = r() * 45, wy = -2.4 + r() * 4.8, p = mapPt(wx, wy);
    const s = 0.8 + scaleAt(wx) / 46;
    ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(105,155,180,0.30)';
    ctx.fillRect(p.x, p.y, s, s * 0.72);
  }
  // skate / brush scratches along the sheet direction
  ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const wx = r() * 45, wy = -2.3 + r() * 4.6, p = mapPt(wx, wy);
    const l = 12 + r() * 38;
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + Math.cos(ANGLE) * l, p.y + Math.sin(ANGLE) * l * 0.8); ctx.stroke();
  }
  // diagonal sheen bands + arena light pools
  for (let i = 0; i < 7; i++) {
    const wx = 3 + i * 6.4, a = mapPt(wx, -2.4), b = mapPt(wx + 3.2, 2.4);
    ctx.fillStyle = i % 2 ? 'rgba(115,175,200,0.09)' : 'rgba(255,255,255,0.11)';
    poly(ctx, [a, mapPt(wx + 3.2, -2.4), b, mapPt(wx, 2.4)]); ctx.fill();
  }
  [8, 17, 26, 35].forEach(wx => {
    const p = mapPt(wx, -0.7);
    const rg = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 130);
    rg.addColorStop(0, 'rgba(255,255,255,0.30)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 120, 62, ANGLE, 0, 7); ctx.fill();
  });
  // centre crest + under-ice sponsor, rotated with the sheet
  const crest = mapPt(19, 0);
  ctx.save(); ctx.translate(crest.x, crest.y); ctx.rotate(ANGLE);
  ctx.globalAlpha = 0.20; ctx.strokeStyle = '#14506b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 0, 66, 46, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 47, 32, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#14506b'; ctx.font = '900 30px Arial'; ctx.textAlign = 'center';
  ctx.fillText('BKL', 0, 10);
  ctx.globalAlpha = 0.13; ctx.font = '900 34px Arial';
  ctx.fillText('BACKLINE ICE HALL', -6, 96);
  ctx.restore();
  // second under-ice crest toward the hack, fills the mid-sheet
  const crest2 = mapPt(10.5, 0.4);
  ctx.save(); ctx.translate(crest2.x, crest2.y); ctx.rotate(ANGLE);
  ctx.globalAlpha = 0.16; ctx.strokeStyle = '#14506b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 30, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#14506b'; ctx.font = '900 20px Arial'; ctx.textAlign = 'center';
  ctx.fillText('8 RINKS', 0, 7);
  ctx.restore();
  // side lines + centre line
  ctx.strokeStyle = 'rgba(40,110,140,0.32)'; ctx.lineWidth = 1;
  [-1.6, -0.8, 0.8, 1.6].forEach(y => {
    const a = mapPt(0, y), b = mapPt(45, y);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  });
  const ca = mapPt(0, 0), cb = mapPt(45, 0);
  ctx.strokeStyle = 'rgba(20,80,107,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ca.x, ca.y); ctx.lineTo(cb.x, cb.y); ctx.stroke();
  // hog / tee / back lines across the sheet
  const lines = [[SHEET.nearHogX, '#c0392b'], [SHEET.farHogX, '#c0392b'],
                 [SHEET.teeX, '#14506b'], [SHEET.backX, '#14506b']];
  lines.forEach(([x, col]) => {
    const a = mapPt(x, -2.4), b = mapPt(x, 2.4);
    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  });
  // distance markers along the near edge
  for (let d = 5; d < 45; d += 5) {
    const p = mapPt(d, 2.18);
    text(ctx, d + ' m', p.x, p.y, 9, 'rgba(20,80,107,0.65)', 'center', 800);
  }
  ctx.restore();
  // sheet edge
  poly(ctx, corners);
  ctx.strokeStyle = '#5f96a8'; ctx.lineWidth = 3; ctx.stroke();
  // line labels at the far edge, clear of play
  const nh = mapPt(SHEET.nearHogX, -2.4), fh = mapPt(SHEET.farHogX, -2.4);
  const tee = mapPt(SHEET.teeX, -2.4), back = mapPt(SHEET.backX, 2.4);
  pill(ctx, 'HOG LINE', nh.x + 6, nh.y - 14, '#c0392b');
  pill(ctx, 'HOG LINE', fh.x + 10, fh.y - 14, '#c0392b');
  pill(ctx, 'TEE', tee.x + 4, tee.y - 14, '#14506b');
  pill(ctx, 'BACK LINE', back.x - 16, back.y + 4, '#14506b');
  // hack block at the delivery end
  const h = mapPt(SHEET.hackX, 0);
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ANGLE);
  ctx.fillStyle = 'rgba(20,50,70,0.30)'; ctx.fillRect(-6, 8, 16, 26);
  ctx.fillStyle = '#33424e'; ctx.fillRect(-8, -17, 16, 34);
  ctx.fillStyle = '#5b7180'; ctx.fillRect(-8, -17, 16, 6);
  ctx.restore();
  pill(ctx, 'HACK', h.x - 4, h.y + 42, '#33424e');
}
