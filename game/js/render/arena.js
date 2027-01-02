import { mulberry } from '../core/rng.js';
import { text, C } from './palette.js';
import { mapPt, A, ANGLE } from './projection-map.js';
import { VENUE } from '../data/venue.js';

// Broadcast arena: tiered stands with crowd depth behind the sheet,
// truss + spotlights, neighbouring rinks in the background, ad boards
// hugging both long edges of the sheet, foreground boards at the
// bottom. The sheet diagonal sits inside a hall, not on a flat field.
const CROWD = ['#e8c39e', '#c97b5a', '#7fb3c8', '#f2d492', '#9ad1a5', '#d98cb3', '#a8c8e8', '#e8e3d5'];
function crowdBand(ctx, x0, x1, y0, rows, r, seed) {
  const rnd = mulberry(seed);
  for (let row = 0; row < rows; row++) {
    const yy = y0 + row * (r * 1.55);
    const rad = r * (0.72 + row * 0.14);
    ctx.fillStyle = row % 2 ? 'rgba(10,36,54,0.55)' : 'rgba(6,24,38,0.55)';
    ctx.fillRect(x0, yy - rad - 2, x1 - x0, rad * 2 + 5);
    for (let x = x0 + 6; x < x1 - 4; x += rad * 2.15) {
      const jx = x + (rnd() - 0.5) * 4, jy = yy + (rnd() - 0.5) * 2.5;
      ctx.globalAlpha = 0.5 + row * 0.13 + rnd() * 0.25;
      ctx.fillStyle = CROWD[Math.floor(rnd() * CROWD.length)];
      ctx.beginPath(); ctx.arc(jx, jy, rad, 0, 7); ctx.fill();
      ctx.fillRect(jx - rad * 0.95, jy + rad * 0.62, rad * 1.9, rad * 0.95);
    }
  }
  ctx.globalAlpha = 1;
}
function banner(ctx, x, y, w, label, bg, fg) {
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, 22);
  ctx.strokeStyle = 'rgba(120,190,215,0.45)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, 22);
  text(ctx, label, x + w / 2, y + 11.5, 12, fg, 'center', 900);
}
function bgRink(ctx, x, y, w, label, seed) {
  // neighbouring sheet in perspective, background depth for 8 rinks
  const h = 30, skew = 26;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(205,232,242,0.85)'); g.addColorStop(1, 'rgba(150,195,215,0.55)');
  ctx.beginPath();
  ctx.moveTo(x + skew, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - skew, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(90,150,175,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(192,57,43,0.75)'; ctx.lineWidth = 2;
  [0.42, 0.78].forEach(t => {
    const lx = x + w * t;
    ctx.beginPath(); ctx.moveTo(lx + skew * 0.4, y); ctx.lineTo(lx - skew * 0.4, y + h); ctx.stroke();
  });
  ctx.beginPath(); ctx.ellipse(x + w * 0.86, y + h / 2, 17, 10, 0, 0, 7);
  ctx.strokeStyle = 'rgba(43,108,176,0.9)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + w * 0.86, y + h / 2, 7, 4.4, 0, 0, 7);
  ctx.strokeStyle = 'rgba(192,57,43,0.9)'; ctx.lineWidth = 3; ctx.stroke();
  const rnd = mulberry(seed);
  for (let i = 0; i < 8; i++) {
    const sx = x + 40 + rnd() * (w - 110), sy = y + 6 + rnd() * (h - 12);
    ctx.beginPath(); ctx.ellipse(sx, sy, 5.5, 4, 0, 0, 7);
    ctx.fillStyle = i % 2 ? '#12b5c9' : '#e63946'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.restore();
  text(ctx, label, x + 30, y + 10, 9.5, '#14506b', 'left', 900);
}
export function drawArenaBack(ctx, state) {
  // hall wall + floor
  const wall = ctx.createLinearGradient(152, 52, 152, 646);
  wall.addColorStop(0, '#0a2a40'); wall.addColorStop(0.34, '#0d3852');
  wall.addColorStop(0.62, '#0a2c42'); wall.addColorStop(1, '#061c2c');
  ctx.fillStyle = wall; ctx.fillRect(152, 52, 914, 594);
  // upper stands behind the sheet (top band) + side wedges
  crowdBand(ctx, 152, 1066, 66, 3, 4.6, 77);
  banner(ctx, 152, 104, 228, 'BACKLINE', '#0a3d52', C.gold);
  banner(ctx, 380, 104, 228, 'SWEEP IT STRAIGHT', '#123d55', C.white);
  banner(ctx, 608, 104, 228, 'LEAVE THE LANE SLICK', '#0a3d52', C.heat);
  banner(ctx, 836, 104, 230, '8 RINKS · 10 ENDS · 1.280 STONES', '#123d55', C.gold);
  // background neighbouring rinks, left-mid and right-top wedges
  bgRink(ctx, 162, 146, 296, 'RINK 2 · NORTH PIER — END 6', 41);
  bgRink(ctx, 700, 134, 356, 'RINK 3 · GLASS HARBOUR — END 8', 97);
  // left foreground wedge: crowd tier + rink 4 strip below the hack
  crowdBand(ctx, 152, 470, 560, 3, 5.2, 123);
  bgRink(ctx, 162, 512, 320, 'RINK 4 · TIDELOCK — END 5', 55);
  // light truss + spot cones over the sheet
  ctx.strokeStyle = 'rgba(140,190,210,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(190, 132); ctx.lineTo(1030, 132); ctx.stroke();
  ctx.lineWidth = 1;
  for (let x = 210; x < 1020; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, 126); ctx.lineTo(x + 21, 138); ctx.lineTo(x + 42, 126); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = 265 + i * 140;
    const flick = 0.16 + 0.03 * Math.sin(state.time * 2 + i * 1.7);
    const cone = ctx.createLinearGradient(x, 140, x + 60, 470);
    cone.addColorStop(0, `rgba(255,232,175,${flick})`); cone.addColorStop(1, 'rgba(255,232,175,0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(x - 9, 140); ctx.lineTo(x + 9, 140);
    ctx.lineTo(x + 120, 480); ctx.lineTo(x - 40, 480); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(x, 138, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#22313c'; ctx.fillRect(x - 8, 128, 16, 7);
  }
  // boards hugging the far long edge of the sheet (behind it)
  edgeBoards(ctx, -2.4, -1, ['', '', 'LANE HEAT', '']);
}
function edgeBoards(ctx, yEdge, side, labels) {
  // segmented board strip offset from a long sheet edge, text along A
  const off = side * 26;
  const segs = [[0, 11], [11, 22], [22, 33], [33, 45]];
  segs.forEach(([x0, x1], i) => {
    const a = mapPt(x0, yEdge), b = mapPt(x1, yEdge);
    const nx = -A.y * off, ny = A.x * off;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x + nx, b.y + ny); ctx.lineTo(a.x + nx, a.y + ny);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#0e4258' : '#0a3247'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,190,215,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    const mx = (a.x + b.x) / 2 + nx / 2, my = (a.y + b.y) / 2 + ny / 2;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(ANGLE);
    text(ctx, labels[i], 0, 0.5, 11.5, i % 2 ? C.white : C.gold, 'center', 900);
    ctx.restore();
  });
}
export function drawNearBoards(ctx) {
  // near-edge boards: drawn after the house but before stones/figures,
  // so the foreground wall never covers play or the lane label
  edgeBoards(ctx, 2.4, 1, ['8 RINKS', '10 ENDS', '16 STONES AN END', '1.280 STONES']);
}
export function drawArenaFront(ctx, state) {
  // bottom foreground band: hall name + live line, below the boards
  ctx.fillStyle = '#07263a'; ctx.fillRect(152, 614, 914, 32);
  ctx.strokeStyle = 'rgba(120,190,215,0.4)'; ctx.lineWidth = 1;
  ctx.strokeRect(152, 614, 914, 32);
  text(ctx, VENUE.arena + '  ·  RINK 1/8  ·  LANE HEAT CARRIES TO THE NEXT STONE  ·  HAMMER LAST',
    609, 630.5, 11.5, C.muted, 'center', 800);
}
