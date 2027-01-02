import { makeStone, launch } from '../sim/stone-physics.js';
import { seedLane } from '../sim/lane-heat.js';
export function houseScene(s) {
  s.mode = 'slide'; s.scene = 'house'; s.camera = { x0: 25, x1: 45 };
  s.stone = 12; s.end = 7; s.hammer = 'them'; s.score = { us: 4, them: 3 }; s.stamina = 58;
  s.aim.weight = 3.6; // Kestrel takeout weight in the subhead
  // our swept stone now sits shot; their stone rides the slick lane into it
  s.stones[0].team = 'us'; s.stones[0].x = 38.3; s.stones[0].y = 0.18;
  const a = makeStone('them', 35.8, 0.42); launch(a, -0.7, 3.6, 0);
  a.trail = [{ x: 27.5, y: 0.92 }, { x: 30.5, y: 0.72 }, { x: 33.2, y: 0.55 }, { x: 35.8, y: 0.42 }];
  s.stones.push(a); s.active = a; s.sweep.on = false;
  seedLane(s.heat, [{ x: 29, y: 0.8 }, { x: 31, y: 0.65 }, { x: 33, y: 0.55 }, { x: 35, y: 0.45 }, { x: 37, y: 0.3 }], 0.68);
  s.stats = { curlBefore: 1.8, curlAfter: 0.4, speedBefore: 3.2, speedAfter: 2.9, laneHeat: 68 };
  s.headline = 'THEY RIDE YOUR SLICK LANE';
  s.subhead = 'Kestrel stone 12 · curl 0,3 m on 68% heat · takeout weight 3,6 m/s';
  s.callouts = [
    { x: 168, y: 214, title: 'YOUR LANE, THEIR LINE', body: 'no brush needed · heat does the work', tx: 618, ty: 352 },
    { x: 740, y: 214, title: 'SHOT STONE AT RISK', body: 'BACKLINE counter on the button', tx: 819, ty: 392 },
  ];
  s.message = 'Stone 12 rides your lane.';
  return s;
}
