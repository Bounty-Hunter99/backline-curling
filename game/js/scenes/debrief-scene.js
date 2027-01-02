import { simOtherRinks } from '../sim/tournament.js';
import { seedLane } from '../sim/lane-heat.js';
export function debriefScene(s) {
  s.mode = 'debrief'; s.scene = 'debrief'; s.camera = { x0: 0, x1: 45 };
  s.end = 7; s.stone = 16; s.score = { us: 5, them: 3 }; s.hammer = 'them'; s.stamina = 64;
  s.endScores.push({ end: 7, team: 'us', points: 1 });
  s.lastEnd = { team: 'us', points: 1 };
  s.stats.laneHeat = 41;
  // final measure: BACKLINE stone sits shot, Kestrel counter second
  s.stones[1].x = 38.28; s.stones[1].y = 0.10;
  s.stones[0].x = 37.55; s.stones[0].y = 0.72;
  s.stones[1].trail = [{ x: 29, y: 0.9 }, { x: 32, y: 0.65 }, { x: 35, y: 0.4 }, { x: 38.28, y: 0.10 }];
  seedLane(s.heat, [{ x: 31, y: 0.6 }, { x: 33, y: 0.45 }, { x: 35, y: 0.3 }], 0.41);
  s.ladder = simOtherRinks(s.ladder, 7);
  s.headline = ''; s.subhead = ''; s.callouts = [];
  s.message = 'End 7 banked +1.';
  return s;
}
