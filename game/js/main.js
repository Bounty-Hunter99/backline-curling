import { VIEW, SHEET, clamp } from './core/constants.js';
import { TEAMS, other } from './data/teams.js';
import { SHOTS } from './data/shots.js';
import { pickLine } from './data/commentary.js';
import { stepStone, simulatePath, makeStone, launch } from './sim/stone-physics.js';
import { collideAll } from './sim/collisions.js';
import { decayHeat, laneHeatAvg, makeHeat } from './sim/lane-heat.js';
import { project } from './sim/projection.js';
import { chooseAiShot } from './sim/ai-skip.js';
import { scoreEnd } from './sim/scoring.js';
import { throwerFor } from './sim/hammer.js';
import { deliver } from './sim/delivery.js';
import { finishEnd, startNextEnd } from './sim/end-flow.js';
import { simOtherRinks } from './sim/tournament.js';
import { preset } from './scenes/presets.js';
import { drawCrowd, drawAdjacentRinks } from './render/crowd.js';
import { setCamera } from './render/projection-map.js';
import { drawVenueLights } from './render/venue-lights.js';
import { drawBoards } from './render/boards.js';
import { drawSheet } from './render/ice-sheet.js';
import { drawHouse } from './render/house-rings.js';
import { drawLaneGlow } from './render/lane-glow.js';
import { drawTrail } from './render/brush-trail.js';
import { drawStones, drawStone } from './render/stones.js';
import { drawSweepers, drawHouseSkips } from './render/sweepers.js';
import { drawProjection } from './render/projection-line.js';
import { drawHeadline } from './render/headline.js';
import { drawCallouts } from './render/callouts.js';
import { drawTop } from './render/hud-top.js';
import { drawIceReport } from './render/ice-report.js';
import { drawShotCards } from './render/shot-cards.js';
import { drawControls } from './render/control-bar.js';
import { drawMinimap } from './render/minimap.js';
import { drawLadder } from './render/ladder.js';
import { drawDebrief } from './render/debrief.js';
import { drawAim } from './render/aim-arrow.js';
import { bindKeys } from './input/keyboard.js';
import { bindMouse } from './input/mouse.js';
import { clickStone, sweepNoise, beep } from './audio/synth.js';
import { bus } from './core/events.js';
import { f1 } from './core/format.js';
import { dist } from './core/vec2.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hash = location.hash.replace('#', '');
let state = preset(['cover', 'aim', 'house', 'debrief'].includes(hash) ? hash : 'aim');
if (!hash) { state.headline = ''; state.subhead = ''; state.callouts = []; state.scene = 'live'; }
let hits = []; setCamera(state.camera);
let frozen = ['cover', 'aim', 'house', 'debrief'].includes(hash);
let last = performance.now();

function selectShot(id) {
  const s = SHOTS[id]; if (!s) return;
  state.aim.shot = id; state.aim.weight = s.weight; state.aim.curl = s.curl;
  state.message = `${id}: ${s.desc} · stamina ${s.stamina} · heat +${Math.round(s.heat * 100)}%`;
  beep(520, 0.05);
}
function playerDeliver() {
  if (state.mode !== 'aim') return;
  const cost = SHOTS[state.aim.shot].stamina;
  state.stamina = clamp(state.stamina - cost * 0.35, 0, 100);
  deliver(state, throwerFor(state), state.aim);
  state.headline = ''; state.subhead = ''; state.callouts = [];
  state.message = 'Stone away — hold SPACE to sweep it straight.';
  bus.emit('deliver', state.stone);
}
function aiDeliver() {
  const plan = chooseAiShot(state);
  state.aiPlan = plan;
  deliver(state, 'them', plan);
  state.headline = plan.usesLane ? 'THEY RIDE YOUR SLICK LANE' : 'KESTREL ANSWERS';
  state.subhead = plan.usesLane ? 'curl killed by your lane heat · no brush needed' : `${plan.shot} called by J. Vane`;
  state.message = pickLine(plan.usesLane ? 'slick' : 'guard');
}
function settleStone() {
  state.active = null; state.sweep.on = false;
  if (state.stone >= 16) {
    const r = finishEnd(state);
    state.ladder = simOtherRinks(state.ladder, state.end);
    state.message = r.team ? `${TEAMS[r.team].name} +${r.points} · hammer to ${TEAMS[state.hammer].name}` : 'Blank end · hammer stays';
    beep(r.team === 'us' ? 760 : 300, 0.18);
    return;
  }
  state.stone++;
  const thrower = throwerFor(state);
  if (thrower === 'them') { state.mode = 'aiwait'; state.aiTimer = 0.9; }
  else { state.mode = 'aim'; state.message = `Stone ${state.stone}/16 — call the next shot.`; }
}
function update(dt) {
  state.time += dt;
  decayHeat(state.heat, dt);
  state.stats.laneHeat = Math.round(Math.max(laneHeatAvg(state.heat) * 100, state.scene === 'live' ? 0 : state.stats.laneHeat));
  if (state.mode === 'aiwait') {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) aiDeliver();
  }
  if (state.mode === 'slide') {
    const sweeping = state.sweep.on && state.stamina > 2 && state.active && state.active.team === 'us';
    const aiSweep = state.active && state.active.team === 'them' && state.aiPlan && state.aiPlan.sweep;
    if (sweeping) { state.stamina = clamp(state.stamina - dt * 9, 0, 100); if (Math.random() < 0.3) sweepNoise(); }
    let anyMoving = false;
    for (const s of state.stones) {
      if (s.moving) { stepStone(s, state.heat, dt, s === state.active && (sweeping || aiSweep)); anyMoving = true; }
    }
    const hit = collideAll(state.stones);
    if (hit) { clickStone(); state.message = pickLine('takeout'); state.headline = 'TAKEOUT — COUNTER MOVES'; state.subhead = `impact ${f1(hit.speed)} m/s · house re-counts`; }
    if (!anyMoving && !state.stones.some(s => s.moving)) settleStone();
  }
}
function render() {
  hits = []; setCamera(state.camera);
  ctx.fillStyle = '#081f30'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawCrowd(ctx); drawBoards(ctx); drawAdjacentRinks(ctx); drawVenueLights(ctx, state.time);
  drawSheet(ctx, state);
  drawLaneGlow(ctx, state);
  drawHouse(ctx);
  if (state.mode === 'aim') {
    const projBrush = project(state, true);
    drawTrail(ctx, { team: throwerFor(state), trail: projBrush.pts.slice(0, 60) });
    drawProjection(ctx, project(state, false), 'rgba(192,57,43,0.9)', 'NO BRUSH', 585, 486);
    drawProjection(ctx, projBrush, 'rgba(14,124,134,0.95)', 'WITH BRUSH', 505, 282);
    drawAim(ctx, state);
    const preview = makeStone(throwerFor(state), SHEET.hackX, 0);
    drawStone(ctx, preview, TEAMS[throwerFor(state)].short + ' TO THROW');
  }
  state.stones.filter(s => !s.dead).forEach(s => drawTrail(ctx, s));
  drawStones(ctx, state);
  if (state.active && !state.active.dead) drawStone(ctx, state.active, state.stone + ' · ' + TEAMS[state.active.team].short);
  drawSweepers(ctx, state); drawHouseSkips(ctx, state);
  drawIceReport(ctx, state);
  drawShotCards(ctx, state, hits);
  drawMinimap(ctx, state);
  drawLadder(ctx, state);
  drawTop(ctx, state);
  drawHeadline(ctx, state);
  drawCallouts(ctx, state);
  drawDebrief(ctx, state);
  drawControls(ctx, state);
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!frozen) update(dt); else state.time += dt;
  render();
  requestAnimationFrame(frame);
}
bindKeys((code, down) => {
  if (frozen && code !== 'KeyF') { frozen = false; state.headline = ''; state.subhead = ''; state.callouts = []; }
  if (!down) { if (code === 'Space') state.sweep.on = false; return; }
  if (code === 'Digit1') selectShot('DRAW');
  else if (code === 'Digit2') selectShot('GUARD');
  else if (code === 'Digit3') selectShot('PEEL');
  else if (code === 'Digit4') selectShot('FREEZE');
  else if (code === 'ArrowLeft') state.aim.angle = clamp(state.aim.angle - 0.3, -6, 6);
  else if (code === 'ArrowRight') state.aim.angle = clamp(state.aim.angle + 0.3, -6, 6);
  else if (code === 'KeyW') state.aim.weight = clamp(state.aim.weight + 0.08, 2.1, 4.8);
  else if (code === 'KeyS') state.aim.weight = clamp(state.aim.weight - 0.08, 2.1, 4.8);
  else if (code === 'KeyA') state.aim.curl = -1;
  else if (code === 'KeyD') state.aim.curl = 1;
  else if (code === 'KeyQ') state.aim.curl = 0;
  else if (code === 'Space') { if (state.mode === 'aim') playerDeliver(); else if (state.mode === 'slide') state.sweep.on = true; }
  else if (code === 'Enter' && state.mode === 'debrief') {
    if (state.end >= 10) { state = preset('aim'); state.end = 1; state.stone = 1; state.score = { us: 0, them: 0 }; state.endScores = []; state.stones = []; }
    else startNextEnd(state);
  }
});
bindMouse(canvas, (kind, p) => {
  if (kind === 'down') {
    const hit = hits.find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
    if (hit && hit.action === 'shot') selectShot(hit.id);
    else if (state.mode === 'slide') state.sweep.on = true;
    else if (state.mode === 'aim' && p.y > 600) playerDeliver();
  }
  if (kind === 'up') state.sweep.on = false;
  if (kind === 'move' && state.mode === 'aim' && p.x > 200 && p.x < 1050) {
    state.aim.angle = clamp((p.y - 352) / 90, -6, 6);
  }
});

// Headless playtest hooks: real sim, no DOM dependence in the checks.
window.__BACKLINE__ = {
  state: () => state,
  test() {
    const out = {};
    const heat = makeHeat();
    const noSweep = simulatePath(SHEET.hackX, 0, -1.6, 3.65, 1, heat, false);
    const sweep = simulatePath(SHEET.hackX, 0, -1.6, 3.65, 1, heat, true, 31);
    out.noSweepEnd = noSweep.end; out.sweepEnd = sweep.end;
    out.sweepStraighterOrLonger = sweep.end.x > noSweep.end.x;
    const a = makeStone('us', 38, 0); launch(a, 0, 4.6, 0);
    const b = makeStone('them', 38.4, 0.05);
    let hit = null; const stones = [a, b];
    for (let i = 0; i < 240; i++) { stones.forEach(x => { if (x.moving) stepStone(x, heat, 1 / 60, false); }); hit = collideAll(stones) || hit; if (hit && i > 30) break; }
    out.collision = !!hit; out.targetMoved = dist(b, { x: 38.4, y: 0.05 }) > 0.05;
    out.scoring = scoreEnd([Object.assign(makeStone('us', 38.3, 0.1)), Object.assign(makeStone('us', 38.9, -0.4)), Object.assign(makeStone('them', 37.2, 0.8))]);
    // full end fast-forward: 16 deliveries through the real state machine pieces
    const s = preset('aim'); s.stones = []; s.stone = 1; s.end = 1; s.score = { us: 0, them: 0 };
    let guard = 0;
    while (s.stone <= 16 && guard++ < 40) {
      const team = throwerFor(s);
      const plan = team === 'them' ? chooseAiShot(s) : { angle: -1.2, weight: 3.65, curl: 1, sweep: true };
      const st = deliver(s, team, plan);
      let t = 0;
      while (s.stones.some(x => x.moving) && t < 40) {
        for (const x of s.stones) if (x.moving) stepStone(x, s.heat, 1 / 30, x === st && plan.sweep);
        collideAll(s.stones); t += 1 / 30;
      }
      if (s.stone >= 16) break; s.stone++;
    }
    const r = finishEnd(s);
    out.fullEnd = { stones: s.stones.length, score: s.score, endResult: r, hammerNext: s.hammer, mode: s.mode };
    out.ok = out.sweepStraighterOrLonger && out.collision && out.targetMoved && out.scoring.points === 2 && out.fullEnd.stones === 16 && out.fullEnd.mode === 'debrief';
    return out;
  }
};
if (hash === 'test') {
  const res = window.__BACKLINE__.test();
  document.title = 'BACKLINE_TEST ' + JSON.stringify(res);
  const pre = document.createElement('pre'); pre.id = 'test-result'; pre.textContent = JSON.stringify(res, null, 2);
  document.body.appendChild(pre);
}
render();
requestAnimationFrame(frame);
