// BACKLINE v9 broadcast oblique camera (rebuild, not polish).
// The sheet runs diagonally: hack small at upper-left, house large in
// the right foreground. World x (0..45 m along the sheet) is mapped
// through knots that compress the empty mid-sheet and expand the house
// end, so stones/figures grow toward the camera. World y (-2.4..2.4 m
// across) uses a foreshortened across-vector, so the house reads as a
// broadcast ellipse seen from above at an angle, never a thin sliver.
export const A = { x: 0.956, y: 0.292 };        // along-sheet screen dir
export const B = { x: -0.20, y: 0.68 };         // across, per metre x scale
export const ANGLE = Math.atan2(A.y, A.x);
const ORIGIN = { x: 218, y: 208 };
const ALONG_K = 0.96;
// [worldX, alongPx, acrossScalePxPerM]
const KNOTS = [
  [0, 0, 30], [2.2, 36, 32], [10.4, 138, 40], [20, 244, 48],
  [25, 304, 54], [33.2, 434, 64], [36, 536, 72], [38.4, 662, 78],
  [40.3, 804, 82], [45, 822, 84],
];
let cam = { x0: 0, x1: 45 };
export function setCamera(c) { cam = c && c.x1 > c.x0 ? c : { x0: 0, x1: 45 }; }
export function camera() { return cam; }
function knotAt(x) {
  if (x <= KNOTS[0][0]) return { along: KNOTS[0][1], scale: KNOTS[0][2] };
  for (let i = 1; i < KNOTS.length; i++) {
    const [a, aa, as] = KNOTS[i - 1], [b, ba, bs] = KNOTS[i];
    if (x <= b) { const t = (x - a) / (b - a); return { along: aa + (ba - aa) * t, scale: as + (bs - as) * t }; }
  }
  const last = KNOTS[KNOTS.length - 1];
  return { along: last[1], scale: last[2] };
}
export function scaleAt(x) { return knotAt(x).scale; }
export function alongScaleAt(x) {
  const d = 0.6;
  return Math.max(8, (knotAt(x + d).along - knotAt(x - d).along) / (2 * d) * ALONG_K);
}
export function centerAt(x) {
  const k = knotAt(x);
  return { x: ORIGIN.x + k.along * ALONG_K * A.x, y: ORIGIN.y + k.along * ALONG_K * A.y };
}
export function mapPt(x, y) {
  const c = centerAt(x), s = scaleAt(x);
  return { x: c.x + y * s * B.x, y: c.y + y * s * B.y };
}
export function mapX(x) { return centerAt(x).x; }
export function mapY(x, y) { return mapPt(x, y).y; }
export function pxPerM(x = 38.4) { return scaleAt(x); }
export function stoneR(x = 38.4) { return Math.max(10, Math.min(25, scaleAt(x) * 0.30)); }
export function sheetCorners() {
  return [mapPt(0, -2.4), mapPt(45, -2.4), mapPt(45, 2.4), mapPt(0, 2.4)];
}
export const SHEET_PX = { x0: 152, x1: 1066, yTop: 60, yBot: 646 };
