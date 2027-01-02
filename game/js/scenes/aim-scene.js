export function aimScene(s) {
  s.mode = 'aim'; s.scene = 'aim'; s.camera = { x0: 0, x1: 45 };
  s.stone = 11; s.end = 7; s.hammer = 'them'; s.score = { us: 4, them: 3 }; s.stamina = 72;
  s.aim = { shot: 'DRAW', angle: -1.6, weight: 3.65, curl: 1 };
  s.stats.laneHeat = 34; // +34% from DRAW sweeping = 68% on the cover
  s.headline = 'CALL IT: DRAW TO THE BUTTON';
  s.subhead = 'projection without brush curls 1,8 m · with brush 0,4 m and lane heat 34% → 68%';
  s.callouts = [
    { x: 168, y: 306, title: 'WITH BRUSH', body: 'curl 0,4 m · longer · lane slick', tx: 560, ty: 318 },
    { x: 250, y: 492, title: 'NO BRUSH', body: 'curls 1,8 m · stops wide', tx: 590, ty: 452 },
  ];
  s.message = 'Pick 1-4, aim, SPACE deliver.';
  return s;
}
