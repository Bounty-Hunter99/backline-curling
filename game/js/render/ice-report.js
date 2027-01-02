import { panel, text, C } from './palette.js';
import { ICE, ZONES } from '../data/ice-profiles.js';
import { SKIPS, SKIP_STYLE } from '../data/skips.js';
import { HEAT_COLS } from '../sim/lane-heat.js';

// Zone bars read peak heat in each zone, so the far-hog / house bars
// match the headline lane-heat % instead of averaging the lane away.
export function drawIceReport(ctx, state) {
  panel(ctx, 8, 60, 136, 430);
  text(ctx, 'ICE REPORT', 76, 80, 13, C.gold, 'center', 900);
  const rows = [['pebble', ICE.pebble], ['swing', ICE.swing + ' m'],
    ['ice temp', ICE.temp + '°C'], ['lane heat', Math.round(state.stats.laneHeat) + '%'],
    ['stamina', Math.round(state.stamina) + '%']];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 18, 108 + i * 26, 11, C.muted, 'left', 700);
    text(ctx, String(v), 134, 108 + i * 26, 11.5,
      k === 'lane heat' ? C.heat : C.white, 'right', 800);
  });
  text(ctx, 'LANE HEAT BY ZONE', 76, 252, 10.5, C.gold, 'center', 900);
  ZONES.forEach((z, i) => {
    let peak = 0;
    state.heat.forEach((v, k) => {
      if (Math.floor((k % HEAT_COLS) / (HEAT_COLS / 5)) === i) peak = Math.max(peak, v);
    });
    text(ctx, z, 18, 276 + i * 24, 10.5, C.muted, 'left', 700);
    ctx.fillStyle = '#173f57'; ctx.fillRect(76, 269 + i * 24, 58, 10);
    ctx.fillStyle = C.heat; ctx.fillRect(76, 269 + i * 24, 58 * Math.min(1, peak), 10);
  });
  text(ctx, 'SKIPS TODAY', 76, 412, 10.5, C.gold, 'center', 900);
  text(ctx, SKIPS[0] + ' · ' + SKIP_STYLE[0], 76, 434, 10.5, C.teal, 'center', 800);
  text(ctx, SKIPS[1] + ' · ' + SKIP_STYLE[1], 76, 454, 10.5, '#ff8fa3', 'center', 800);
  text(ctx, '16 rival skips · 8 rinks', 76, 476, 10, C.muted, 'center', 700);
}
