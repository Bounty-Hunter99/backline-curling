import { panel, text, C } from './palette.js';
import { TEAMS } from '../data/teams.js';

// Debrief panel over the empty mid-sheet wedge: house, both teams'
// stones and the glossy lane stay visible on the right.
export function drawDebrief(ctx, state) {
  if (state.mode !== 'debrief') return;
  const x = 172, y = 206, w = 438, h = 308, cx = x + w / 2;
  panel(ctx, x, y, w, h, 'rgba(8,36,54,0.95)');
  const r = state.lastEnd || { team: null, points: 0 };
  text(ctx, r.team ? `${TEAMS[r.team].name} +${r.points}` : 'BLANK END', cx, y + 42, 36, C.gold, 'center', 900);
  text(ctx, `END ${state.end}/10 complete · score ${state.score.us}—${state.score.them}`, cx, y + 78, 16, C.white, 'center', 800);
  text(ctx, `Hammer next: ${TEAMS[state.hammer].name}`, cx, y + 108, 15, C.teal, 'center', 800);
  text(ctx, `Lane heat at the measure: ${Math.round(state.stats.laneHeat)}% · it decided stone 12`, cx, y + 136, 13, C.heat, 'center', 800);
  for (let i = 0; i < 10; i++) {
    const e = state.endScores[i], ex = x + 16 + i * 42;
    panel(ctx, ex, y + 158, 38, 58, i + 1 === state.end ? '#14506b' : '#102f45');
    text(ctx, 'E' + (i + 1), ex + 19, y + 176, 10, C.muted, 'center', 800);
    text(ctx, e ? (e.team ? e.points : '0') : '·', ex + 19, y + 200, 17,
      e && e.team === 'us' ? C.teal : e && e.team === 'them' ? '#ff8fa3' : C.muted, 'center', 900);
  }
  text(ctx, '8 rinks · 16 rival skips · ladder right →', cx, y + 240, 12, C.muted, 'center', 800);
  text(ctx, state.end >= 10 ? 'ENTER — final ladder' : 'ENTER — next end, fresh sheet, heat reset', cx, y + 268, 13, C.white, 'center', 800);
  text(ctx, 'heat resets, hammer stays with Kestrel', cx, y + 292, 11.5, C.muted, 'center', 700);
}
