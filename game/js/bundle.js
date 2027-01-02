// BACKLINE bundle v9 rebuild — generated from game/js modules.
"use strict";

// ---- core/constants.js ----
const SHEET={length:45,width:4.8,hackX:2.2,nearHogX:10.4,farHogX:33.2,teeX:38.4,backX:40.3,houseR:1.83,stoneR:0.145};
const MATCH={ends:10,stonesPerEnd:16,rinks:8,calledShots:4};
const VIEW={w:1280,h:720,top:52,bottom:66,left:152,right:214};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;

// ---- core/rng.js ----
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rng=mulberry(20261229);
const rand=(a,b)=>a+rng()*(b-a);

// ---- core/vec2.js ----
const len=(x,y)=>Math.hypot(x,y);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const norm=(x,y)=>{const l=len(x,y)||1;return{x:x/l,y:y/l}};

// ---- core/format.js ----
const f1=v=>(Math.round(v*10)/10).toFixed(1);
const f2=v=>(Math.round(v*100)/100).toFixed(2);
const pct=v=>Math.round(v*100)+'%';
const signed=v=>(v>0?'+':'')+v;

// ---- core/events.js ----
class Bus{constructor(){this.map={}}on(k,f){(this.map[k]??=[]).push(f)}emit(k,v){(this.map[k]||[]).forEach(f=>f(v))}}
const bus=new Bus();

// ---- data/teams.js ----
const TEAMS={
 us:{id:'us',name:'BACKLINE',short:'BKL',color:'#0e7c86',dark:'#073b46',accent:'#ffd166',handle:'#12b5c9'},
 them:{id:'them',name:'KESTREL ICE',short:'KES',color:'#c0392b',dark:'#5e1710',accent:'#ffb703',handle:'#e63946'}};
const other=t=>t==='us'?'them':'us';

// ---- data/rinks.js ----
const RINKS=['BACKLINE','KESTREL ICE','NORTH PIER','GLASS HARBOUR','TIDELOCK','EMBER SHEET','COPPERLINE','LAST HACK'];
const RINK_TOWNS=['Bandung Sheet','Kestrel Club','North Pier','Glass Harbour','Tidelock','Ember Club','Copperline','Last Hack'];

// ---- data/skips.js ----
const SKIPS=['M. Arka','J. Vane','R. Solberg','T. Iversen','P. Moreau','S. Lind','D. Okafor','H. Brandt','L. Marchetti','N. Petrov','A. Quinn','F. Aldana','K. Mori','E. Strand','B. Keller','W. Duarte'];
const SKIP_STYLE=['draw weight','hit weight','guard first','freeze artist','peel heavy','soft touch','angle maker','ice reader'];

// ---- data/shots.js ----
const SHOTS={
 DRAW:{name:'DRAW',key:'1',weight:3.65,curl:1,stamina:12,heat:0.34,target:'button',desc:'stop on the tee'},
 GUARD:{name:'GUARD',key:'2',weight:3.35,curl:1,stamina:8,heat:0.22,target:'front house',desc:'block the lane'},
 PEEL:{name:'PEEL',key:'3',weight:4.90,curl:0,stamina:18,heat:0.46,target:'takeout',desc:'clear their counter'},
 FREEZE:{name:'FREEZE',key:'4',weight:3.80,curl:-1,stamina:14,heat:0.30,target:'touch counter',desc:'sit on their stone'}};
const SHOT_ORDER=['DRAW','GUARD','PEEL','FREEZE'];

// ---- data/ice-profiles.js ----
const ICE={pebble:'fresh pebble',swing:1.8,temp:-4.6,frost:0.12,note:'straightens late'};
const ZONES=['hack','near hog','mid sheet','far hog','house'];

// ---- data/commentary.js ----
const LINES={sweep:'Brush down — curl is dying, lane is heating.',slick:'They ride the lane you polished.',takeout:'Counter gone. House changes hands.',guard:'Guard sits on the centre line.',freeze:'Frozen to the counter. No gap to hit.'};
const pickLine=k=>LINES[k]||'';

// ---- data/venue.js ----
const VENUE={arena:'BACKLINE ICE HALL',city:'Rink 1 · Sheet A',capacity:4200};

// ---- sim/lane-heat.js ----
const HEAT_COLS=30,HEAT_ROWS=9;
function makeHeat(){return Array.from({length:HEAT_COLS*HEAT_ROWS},()=>0)}
function heatIndex(x,y){const c=clamp(Math.floor(x/45*HEAT_COLS),0,HEAT_COLS-1);const r=clamp(Math.floor((y+2.4)/4.8*HEAT_ROWS),0,HEAT_ROWS-1);return r*HEAT_COLS+c}
function heatAt(grid,x,y){return grid[heatIndex(x,y)]||0}
function addHeat(grid,x,y,amt){const i=heatIndex(x,y);grid[i]=clamp(grid[i]+amt,0,1);return grid[i]}
function decayHeat(grid,dt){for(let i=0;i<grid.length;i++)grid[i]=Math.max(0,grid[i]-dt*0.004)}
function laneHeatAvg(grid){const s=grid.filter(v=>v>0.05);return s.length?s.reduce((a,b)=>a+b,0)/s.length:0}
function seedLane(grid,pts,amt=0.55){pts.forEach(p=>addHeat(grid,p.x,p.y,amt))}

// ---- sim/stone-physics.js ----
function makeStone(team,x,y){return{team,x,y,vx:0,vy:0,spin:1,moving:false,active:false,dead:false,trail:[]}}
function launch(stone,angleDeg,weight,curl){const a=angleDeg*Math.PI/180;stone.vx=Math.cos(a)*weight;stone.vy=Math.sin(a)*weight;stone.spin=curl;stone.moving=true;stone.active=true;stone.trail=[{x:stone.x,y:stone.y}]}
function stepStone(s,grid,dt,sweeping){
 if(!s.moving)return 0;
 const heat=heatAt(grid,s.x,s.y);
 const speed=Math.hypot(s.vx,s.vy);
 if(speed<=0.02){s.moving=false;s.vx=s.vy=0;return heat}
 // sweeping + a polished lane both cut friction and kill curl: the verb.
 const friction=0.205*(1-0.18*heat)*(sweeping?0.88:1);
 const curlAccel=s.spin*0.045*clamp(speed/3,0.25,1.15)*(1-0.48*heat)*(sweeping?0.22:1);
 const px=-s.vy/speed,py=s.vx/speed;
 s.vx+=px*curlAccel*dt;s.vy+=py*curlAccel*dt;
 const ns=Math.max(0,speed-friction*dt),k=ns/(Math.hypot(s.vx,s.vy)||1);
 s.vx*=k;s.vy*=k;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(sweeping)addHeat(grid,s.x,s.y,dt*0.55);
 if(s.trail.length===0||Math.hypot(s.x-s.trail.at(-1).x,s.y-s.trail.at(-1).y)>0.35)s.trail.push({x:s.x,y:s.y});
 if(Math.abs(s.y)>SHEET.width/2||s.x>SHEET.backX+0.6||s.x<0.4){s.dead=true;s.moving=false}
 if(ns<=0.02){s.moving=false;s.vx=s.vy=0}
 return heat;
}
function simulatePath(x,y,angleDeg,weight,curl,grid,sweeping,sweepUntilX=1e9){
 const s=makeStone('us',x,y);launch(s,angleDeg,weight,curl);
 const g=grid.slice();let t=0;const pts=[{x,y}];
 while(s.moving&&t<30){stepStone(s,g,1/30,sweeping&&s.x<sweepUntilX);t+=1/30;if(pts.length===0||Math.hypot(s.x-pts.at(-1).x,s.y-pts.at(-1).y)>0.7)pts.push({x:s.x,y:s.y})}
 return{pts,end:{x:s.x,y:s.y},time:t,dead:s.dead};
}

// ---- sim/collisions.js ----
function collideAll(stones){
 let hit=null;
 for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
  const a=stones[i],b=stones[j];if(a.dead||b.dead)continue;
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=SHEET.stoneR*2.6;
  if(d>0&&d<min){
   const nx=dx/d,ny=dy/d,overlap=(min-d)/2;
   a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
   const rvx=b.vx-a.vx,rvy=b.vy-a.vy,rel=rvx*nx+rvy*ny;
   if(rel<0){const imp=-rel*0.92;a.vx-=imp*nx;a.vy-=imp*ny;b.vx+=imp*nx;b.vy+=imp*ny;
    a.moving=Math.hypot(a.vx,a.vy)>0.03;b.moving=Math.hypot(b.vx,b.vy)>0.03;
    hit={a,b,speed:Math.abs(rel)}}
  }
 }
 return hit;
}

// ---- sim/sweep-model.js ----
function sweepEffect(stamina){return stamina>4?{curlCut:0.78,frictionCut:0.48,heatRate:0.55,staminaRate:9}:{curlCut:0,frictionCut:0,heatRate:0,staminaRate:0}}
function curlBeforeAfter(base,sweeping,heat){return{before:base,after:+(base*(sweeping?0.22:1)*(1-0.48*heat)).toFixed(2)}}

// ---- sim/projection.js ----
function project(state,sweeping){return simulatePath(SHEET.hackX,0,state.aim.angle,state.aim.weight,state.aim.curl,state.heat,sweeping,31)}
function stopLabel(p){const d=Math.hypot(p.end.x-SHEET.teeX,p.end.y);return d<0.45?'BUTTON':d<SHEET.houseR?'IN HOUSE':Math.abs(p.end.y)>SHEET.houseR?'WIDE':p.end.x<SHEET.farHogX?'SHORT':'THROUGH'}

// ---- sim/ai-skip.js ----
function chooseAiShot(state){
 const live=state.stones.filter(s=>!s.dead&&!s.moving);
 const ours=live.filter(s=>s.team==='us').sort((a,b)=>Math.hypot(a.x-SHEET.teeX,a.y)-Math.hypot(b.x-SHEET.teeX,b.y))[0];
 const heat=heatAt(state.heat,34,0);
 if(ours&&Math.hypot(ours.x-SHEET.teeX,ours.y)<1.1&&state.stone>8)
  return{shot:'PEEL',angle:Math.atan2(ours.y,ours.x-SHEET.hackX)*180/Math.PI+rand(-0.25,0.25),weight:4.9,curl:0,sweep:true,usesLane:heat>0.25};
 return{shot:'DRAW',angle:rand(-1.1,1.1)*(heat>0.25?0.45:1),weight:3.65+rand(-0.08,0.08),curl:heat>0.25?0:1,sweep:heat<0.2,usesLane:heat>0.25};
}

// ---- sim/scoring.js ----
function scoreEnd(stones){
 const live=stones.filter(s=>!s.dead&&Math.hypot(s.x-SHEET.teeX,s.y)<=SHEET.houseR+0.15)
  .map(s=>({team:s.team,d:Math.hypot(s.x-SHEET.teeX,s.y)})).sort((a,b)=>a.d-b.d);
 if(!live.length)return{team:null,points:0,counted:[]};
 const team=live[0].team;let points=0;const counted=[];
 for(const s of live){if(s.team!==team)break;points++;counted.push(s)}
 return{team,points,counted};
}
function shotStone(stones){const live=stones.filter(s=>!s.dead).sort((a,b)=>Math.hypot(a.x-SHEET.teeX,a.y)-Math.hypot(b.x-SHEET.teeX,b.y));return live[0]||null}

// ---- sim/hammer.js ----
function nextHammer(current,scoringTeam){return scoringTeam?other(scoringTeam):current}
function throwerFor(state){const hammerLast=state.stone%2===0;return hammerLast?state.hammer:other(state.hammer)}

// ---- sim/tournament.js ----
function makeLadder(){return RINKS.map((name,i)=>({rink:i+1,name,skip:SKIPS[i*2],style:SKIP_STYLE[i%SKIP_STYLE.length],w:[3,3,2,2,2,1,1,0][i],l:[1,1,2,2,2,3,3,4][i],pts:[7,6,5,4,3,2,1,0][i],endsFor:18-i,endsAgainst:12+i}))}
function simOtherRinks(ladder,end){const r=mulberry(9000+end*37);ladder.forEach((row,i)=>{if(i<2)return;const p=Math.floor(r()*3);row.endsFor+=p;row.endsAgainst+=Math.floor(r()*2);row.pts+=p>0?1:0});return ladder.slice().sort((a,b)=>b.pts-a.pts||b.endsFor-a.endsFor)}

// ---- sim/delivery.js ----
function deliver(state,team,aim){const s=makeStone(team,SHEET.hackX,0);launch(s,aim.angle,aim.weight,aim.curl);state.stones.push(s);state.active=s;state.mode='slide';state.deliveryT=0;return s}

// ---- sim/end-flow.js ----
function finishEnd(state){
 const r=scoreEnd(state.stones);
 if(r.team)state.score[r.team]+=r.points;
 state.endScores.push({end:state.end,team:r.team,points:r.points});
 state.lastEnd=r;state.hammer=nextHammer(state.hammer,r.team);state.mode='debrief';
 return r;
}
function startNextEnd(state){state.end++;state.stone=1;state.stones=[];state.active=null;state.heat=makeHeat();state.mode='aim';state.headline='';state.stamina=Math.min(100,state.stamina+26)}

// ---- sim/measure.js ----
function measureShot(stones){
 const live=stones.filter(s=>!s.dead).map(s=>({team:s.team,d:Math.hypot(s.x-SHEET.teeX,s.y)})).sort((a,b)=>a.d-b.d);
 return live[0]?{team:live[0].team,cm:Math.round(live[0].d*100)}:null;
}

// ---- sim/match-state.js ----
function baseStones(){
 const defs=[['them',38.05,0.30],['us',38.80,-0.48],['them',37.15,0.85],['us',37.60,-1.05],['them',35.4,-0.30],['us',39.25,0.62],['them',34.3,0.48],['us',36.1,1.25],['them',31.8,-0.62],['us',29.6,0.88]];
 return defs.map(([t,x,y])=>makeStone(t,x,y));
}
function newMatch(){
 const heat=makeHeat();
 seedLane(heat,[{x:30,y:0.2},{x:32,y:0.1},{x:34,y:0},{x:36,y:-0.1}],0.35);
 return{mode:'aim',end:7,stone:11,hammer:'us',score:{us:4,them:3},
  endScores:[{end:1,team:'us',points:2},{end:2,team:'them',points:1},{end:3,team:'us',points:1},{end:4,team:'them',points:2},{end:5,team:'us',points:1},{end:6,team:null,points:0}],
  stones:baseStones(),active:null,heat,stamina:72,
  aim:{shot:'DRAW',angle:-1.6,weight:3.65,curl:1},
  sweep:{on:false},time:0,deliveryT:0,headline:'',subhead:'',callouts:[],message:'Call the shot, then sweep it straight.',
  stats:{curlBefore:1.8,curlAfter:0.4,speedBefore:3.2,speedAfter:2.9,laneHeat:34},
  ladder:makeLadder(),camera:{x0:0,x1:45},lastEnd:null,aiPlan:null,aiTimer:0,scene:'live'};
}

// ---- render/palette.js ----
const C={ink:'#0b2233',panel:'#0d2f42',panel2:'#123d55',line:'#2b6b82',ice:'#dceef2',ice2:'#bcd9e2',gold:'#ffd166',teal:'#12b5c9',red:'#e63946',amber:'#ffb703',white:'#f7fbfc',muted:'#9fc3cf',heat:'#ff8c42'};
function rr(ctx,x,y,w,h,r=8){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function panel(ctx,x,y,w,h,fill=C.panel){rr(ctx,x,y,w,h,10);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=C.line;ctx.lineWidth=1;ctx.stroke()}
function text(ctx,s,x,y,size=13,color=C.white,align='left',weight=700){ctx.fillStyle=color;ctx.font=`${weight} ${size}px Arial,Helvetica,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}

// ---- render/projection-map.js ----
// BACKLINE v9 broadcast oblique camera (rebuild, not polish).
// The sheet runs diagonally: hack small at upper-left, house large in
// the right foreground. World x (0..45 m along the sheet) is mapped
// through knots that compress the empty mid-sheet and expand the house
// end, so stones/figures grow toward the camera. World y (-2.4..2.4 m
// across) uses a foreshortened across-vector, so the house reads as a
// broadcast ellipse seen from above at an angle, never a thin sliver.
const A = { x: 0.956, y: 0.292 };        // along-sheet screen dir
const B = { x: -0.20, y: 0.68 };         // across, per metre x scale
const ANGLE = Math.atan2(A.y, A.x);
const ORIGIN = { x: 218, y: 208 };
const ALONG_K = 0.96;
// [worldX, alongPx, acrossScalePxPerM]
const KNOTS = [
  [0, 0, 30], [2.2, 36, 32], [10.4, 138, 40], [20, 244, 48],
  [25, 304, 54], [33.2, 434, 64], [36, 536, 72], [38.4, 662, 78],
  [40.3, 804, 82], [45, 822, 84],
];
let cam = { x0: 0, x1: 45 };
function setCamera(c) { cam = c && c.x1 > c.x0 ? c : { x0: 0, x1: 45 }; }
function camera() { return cam; }
function knotAt(x) {
  if (x <= KNOTS[0][0]) return { along: KNOTS[0][1], scale: KNOTS[0][2] };
  for (let i = 1; i < KNOTS.length; i++) {
    const [a, aa, as] = KNOTS[i - 1], [b, ba, bs] = KNOTS[i];
    if (x <= b) { const t = (x - a) / (b - a); return { along: aa + (ba - aa) * t, scale: as + (bs - as) * t }; }
  }
  const last = KNOTS[KNOTS.length - 1];
  return { along: last[1], scale: last[2] };
}
function scaleAt(x) { return knotAt(x).scale; }
function alongScaleAt(x) {
  const d = 0.6;
  return Math.max(8, (knotAt(x + d).along - knotAt(x - d).along) / (2 * d) * ALONG_K);
}
function centerAt(x) {
  const k = knotAt(x);
  return { x: ORIGIN.x + k.along * ALONG_K * A.x, y: ORIGIN.y + k.along * ALONG_K * A.y };
}
function mapPt(x, y) {
  const c = centerAt(x), s = scaleAt(x);
  return { x: c.x + y * s * B.x, y: c.y + y * s * B.y };
}
function mapX(x) { return centerAt(x).x; }
function mapY(x, y) { return mapPt(x, y).y; }
function pxPerM(x = 38.4) { return scaleAt(x); }
function stoneR(x = 38.4) { return Math.max(10, Math.min(25, scaleAt(x) * 0.30)); }
function sheetCorners() {
  return [mapPt(0, -2.4), mapPt(45, -2.4), mapPt(45, 2.4), mapPt(0, 2.4)];
}
const SHEET_PX = { x0: 152, x1: 1066, yTop: 60, yBot: 646 };

// ---- render/arena.js ----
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
function drawArenaBack(ctx, state) {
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
function drawNearBoards(ctx) {
  // near-edge boards: drawn after the house but before stones/figures,
  // so the foreground wall never covers play or the lane label
  edgeBoards(ctx, 2.4, 1, ['8 RINKS', '10 ENDS', '16 STONES AN END', '1.280 STONES']);
}
function drawArenaFront(ctx, state) {
  // bottom foreground band: hall name + live line, below the boards
  ctx.fillStyle = '#07263a'; ctx.fillRect(152, 614, 914, 32);
  ctx.strokeStyle = 'rgba(120,190,215,0.4)'; ctx.lineWidth = 1;
  ctx.strokeRect(152, 614, 914, 32);
  text(ctx, VENUE.arena + '  ·  RINK 1/8  ·  LANE HEAT CARRIES TO THE NEXT STONE  ·  HAMMER LAST',
    609, 630.5, 11.5, C.muted, 'center', 800);
}

// ---- render/ice-sheet.js ----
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
function drawSheet(ctx, state) {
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

// ---- render/house-rings.js ----
// House rings sampled as world circles through the oblique camera, so
// they land as true broadcast ellipses with the button at the tee.
function ringPath(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i <= 56; i++) {
    const a = i / 56 * Math.PI * 2;
    const p = mapPt(SHEET.teeX + Math.cos(a) * r, Math.sin(a) * r);
    i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
  }
  ctx.closePath();
}
function drawHouse(ctx) {
  const c = mapPt(SHEET.teeX, 0);
  ctx.save(); ctx.translate(7, 10);
  ringPath(ctx, 1.83); ctx.fillStyle = 'rgba(20,50,70,0.22)'; ctx.fill();
  ctx.restore();
  const rings = [[1.83, '#2b6cb0', '#1c4a7d'], [1.22, '#f7fbfc', '#cfdde3'],
                 [0.61, '#c0392b', '#8e2418'], [0.15, '#f7fbfc', '#cfdde3']];
  rings.forEach(([r, col, edge]) => {
    ringPath(ctx, r);
    const rg = ctx.createRadialGradient(c.x - 46, c.y - 52, 10, c.x, c.y, r * 68);
    rg.addColorStop(0, col); rg.addColorStop(0.78, col); rg.addColorStop(1, edge);
    ctx.fillStyle = rg; ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,80,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  });
  // glossy light pool on the house
  ctx.beginPath(); ctx.ellipse(c.x - 48, c.y - 58, 82, 30, -0.42, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(c.x + 38, c.y + 44, 54, 18, -0.42, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill();
  // tee cross through the button
  const a = mapPt(SHEET.teeX - 1.95, 0), b = mapPt(SHEET.teeX + 1.95, 0);
  const d = mapPt(SHEET.teeX, -1.95), e = mapPt(SHEET.teeX, 1.95);
  ctx.strokeStyle = 'rgba(20,80,107,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
  ctx.moveTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.stroke();
  text(ctx, 'HOUSE · BUTTON', c.x, c.y + 84, 11, 'rgba(247,251,252,0.92)', 'center', 900);
}

// ---- render/lane-glow.js ----
// Lane heat as a physical object: a wide glossy wet ribbon polished
// into the ice behind the swept stone, extending toward the house so
// the next stone visibly rides the same lane. Heat-grid cells add the
// broader warm wash; the ribbon carries the readable cause.
function lanePath(state) {
  let tr = state.active && state.active.trail && state.active.trail.length > 1
    ? state.active.trail : null;
  if (!tr && state.mode === 'debrief') {
    const s = state.stones.find(x => x.trail && x.trail.length > 1);
    tr = s ? s.trail : null;
  }
  if (!tr) return null;
  const pts = tr.slice();
  const last = pts[pts.length - 1];
  if (last.x < 38.2) {
    pts.push({ x: Math.min(38.4, last.x + 1.7), y: last.y * 0.8 });
    pts.push({ x: Math.min(38.6, last.x + 3.4), y: last.y * 0.58 });
  }
  return pts;
}
function ribbon(ctx, pts, widthK, style) {
  const scr = pts.map(p => ({ ...mapPt(p.x, p.y), w: scaleAt(p.x) * widthK }));
  ctx.beginPath();
  scr.forEach((q, i) => {
    const n = scr[Math.min(i + 1, scr.length - 1)], pv = scr[Math.max(i - 1, 0)];
    let dx = n.x - pv.x, dy = n.y - pv.y;
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const ox = -dy * q.w, oy = dx * q.w;
    i ? ctx.lineTo(q.x + ox, q.y + oy) : ctx.moveTo(q.x + ox, q.y + oy);
  });
  for (let i = scr.length - 1; i >= 0; i--) {
    const q = scr[i];
    const n = scr[Math.min(i + 1, scr.length - 1)], pv = scr[Math.max(i - 1, 0)];
    let dx = n.x - pv.x, dy = n.y - pv.y;
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    ctx.lineTo(q.x + dy * q.w, q.y - dx * q.w);
  }
  ctx.closePath(); ctx.fillStyle = style; ctx.fill();
  return scr;
}
function drawLaneGlow(ctx, state) {
  // warm wash from the heat grid
  for (let r = 0; r < HEAT_ROWS; r++) for (let c = 0; c < HEAT_COLS; c++) {
    const v = state.heat[r * HEAT_COLS + c];
    if (v < 0.06) continue;
    const x = (c + 0.5) / HEAT_COLS * 45, y = -2.4 + (r + 0.5) / HEAT_ROWS * 4.8;
    const p = mapPt(x, y), s = scaleAt(x);
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, s * 0.62);
    g.addColorStop(0, `rgba(255,140,66,${0.40 * v})`);
    g.addColorStop(1, 'rgba(255,140,66,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.66, s * 0.34, ANGLE, 0, 7); ctx.fill();
  }
  const pts = lanePath(state);
  if (!pts) return;
  const hot = Math.round(state.stats.laneHeat);
  // wet polished ribbon: dark soaked base, amber body, pale core
  ribbon(ctx, pts, 0.46, 'rgba(146,64,14,0.34)');
  ribbon(ctx, pts, 0.36, 'rgba(255,122,40,0.42)');
  ribbon(ctx, pts, 0.24, 'rgba(255,176,84,0.50)');
  // specular streak riding the upper edge of the lane
  const scr = pts.map(p => mapPt(p.x, p.y));
  ctx.beginPath();
  scr.forEach((q, i) => {
    const w = scaleAt(pts[i].x) * 0.16;
    const ox = Math.sin(ANGLE) * w, oy = -Math.cos(ANGLE) * w;
    i ? ctx.lineTo(q.x + ox, q.y + oy) : ctx.moveTo(q.x + ox, q.y + oy);
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.70)'; ctx.lineWidth = 5;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  // moving sheen dashes so the lane reads wet/alive in motion
  ctx.beginPath();
  scr.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
  ctx.strokeStyle = 'rgba(255,244,220,0.55)'; ctx.lineWidth = 3;
  ctx.setLineDash([16, 26]); ctx.lineDashOffset = -state.time * 46; ctx.stroke();
  ctx.setLineDash([]);
  // meltwater foam flecks along both edges
  pts.forEach((p, i) => {
    const q = mapPt(p.x, p.y), w = scaleAt(p.x) * 0.42;
    for (let k = 0; k < 5; k++) {
      const side = k % 2 ? 1 : -1, t = ((i * 5 + k) * 37 % 100) / 100;
      const ox = Math.sin(ANGLE) * w * side * (0.7 + t * 0.45);
      const oy = -Math.cos(ANGLE) * w * side * (0.7 + t * 0.45);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(q.x + ox, q.y + oy, 1.6 + (k % 3), 0, 7); ctx.fill();
    }
  });
  if (state.mode === 'slide' && hot > 15) {
    const anchor = scr[Math.floor(scr.length * 0.62)];
    const label = `SLICK LANE ${hot}% HEAT — FOR THEM`;
    ctx.font = '900 12px Arial';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.min(1010 - w / 2, Math.max(400, anchor.x - 96));
    const ly = Math.min(572, anchor.y + 80);
    ctx.strokeStyle = 'rgba(179,84,30,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(anchor.x, anchor.y + 18); ctx.lineTo(lx, ly - 14); ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,230,0.96)';
    ctx.beginPath(); ctx.roundRect(lx - w / 2, ly - 13, w, 26, 13); ctx.fill();
    ctx.strokeStyle = '#b3541e'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, label, lx, ly + 0.5, 12, '#b3541e', 'center', 900);
  }
}

// ---- render/brush-trail.js ----
// Brush trail: team-coloured polished line on top of the glossy lane,
// cross-brush strokes and kicked-up ice spray along its length.
function drawTrail(ctx, stone) {
  if (!stone.trail || stone.trail.length < 2) return;
  const pts = stone.trail.map(p => mapPt(p.x, p.y));
  const line = (style, w) => {
    ctx.beginPath();
    pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
    ctx.strokeStyle = style; ctx.lineWidth = w;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  };
  line(stone.team === 'us' ? 'rgba(18,181,201,0.55)' : 'rgba(230,57,70,0.50)', 13);
  line('rgba(255,255,255,0.92)', 3);
  // cross strokes: brush scrub marks perpendicular to travel
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  stone.trail.forEach((p, i) => {
    if (i % 1) return;
    const q = mapPt(p.x, p.y), w = scaleAt(p.x) * 0.30;
    const ox = Math.sin(ANGLE) * w, oy = -Math.cos(ANGLE) * w;
    ctx.beginPath(); ctx.moveTo(q.x - ox, q.y - oy); ctx.lineTo(q.x + ox, q.y + oy); ctx.stroke();
  });
  // ice spray
  pts.forEach((q, i) => {
    for (let k = 0; k < 8; k++) {
      const a = (i * 8 + k) * 2.399, r = 7 + ((i * 31 + k * 17) % 30);
      ctx.fillStyle = k % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(160,220,240,0.85)';
      ctx.beginPath();
      ctx.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.5, 1.5 + (k % 3), 0, 7);
      ctx.fill();
    }
  });
}

// ---- render/stones.js ----
// 3D-ish granite stone: contact shadow, elliptical running band with
// speckle, raised top cap in team colour, handle on two posts with a
// highlight. Radius grows toward the camera via the oblique scale.
function drawStone(ctx, s, label, hero = false) {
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
function drawStones(ctx, state) {
  // painter order: far stones first, near stones overlap them
  state.stones.filter(s => !s.dead && s !== state.active)
    .sort((a, b) => mapPt(a.x, a.y).y - mapPt(b.x, b.y).y)
    .forEach(s => drawStone(ctx, s, ''));
}

// ---- render/sweepers.js ----
// Large broadcast figures: feet planted with contact shadow, striding
// legs, shaded jacket with team stripe + number, cap, both arms down
// the brush shaft to a wide brush head scrubbing the lane.
function figure(ctx, fx, fy, h, team, brush, phase, num) {
  const t = TEAMS[team];
  const bob = Math.sin(phase) * h * 0.012;
  const hipY = fy - h * 0.47, shY = fy - h * 0.78 + bob;
  const lean = Math.max(-1, Math.min(1, (brush.x - fx) / (h * 0.9))) * h * 0.10;
  const hipX = fx + lean * 0.4, shX = fx + lean;
  // contact shadow
  ctx.beginPath(); ctx.ellipse(fx, fy + 3, h * 0.30, h * 0.065, 0, 0, 7);
  ctx.fillStyle = 'rgba(16,44,64,0.36)'; ctx.fill();
  // legs in stride + shoes flat on the ice
  const stride = Math.sin(phase) * h * 0.07;
  ctx.strokeStyle = '#22313c'; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.085;
  ctx.beginPath();
  ctx.moveTo(hipX - h * 0.05, hipY); ctx.lineTo(fx - h * 0.17 + stride, fy - h * 0.03);
  ctx.moveTo(hipX + h * 0.06, hipY); ctx.lineTo(fx + h * 0.20 - stride, fy - h * 0.03);
  ctx.stroke();
  ctx.fillStyle = '#101c24';
  ctx.beginPath(); ctx.ellipse(fx - h * 0.18 + stride, fy, h * 0.105, h * 0.038, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + h * 0.21 - stride, fy, h * 0.105, h * 0.038, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(fx - h * 0.26 + stride, fy - 2, h * 0.16, 2);
  ctx.fillRect(fx + h * 0.13 - stride, fy - 2, h * 0.16, 2);
  // torso jacket with side shading
  const tw = h * 0.30;
  ctx.beginPath();
  ctx.moveTo(shX - tw * 0.52, shY); ctx.lineTo(shX + tw * 0.56, shY + h * 0.02);
  ctx.lineTo(hipX + tw * 0.42, hipY + h * 0.05); ctx.lineTo(hipX - tw * 0.40, hipY + h * 0.05);
  ctx.closePath();
  const jg = ctx.createLinearGradient(shX - tw / 2, shY, shX + tw / 2, shY);
  jg.addColorStop(0, t.color); jg.addColorStop(0.62, t.color); jg.addColorStop(1, t.dark);
  ctx.fillStyle = jg; ctx.fill();
  ctx.strokeStyle = t.dark; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = t.accent;
  ctx.fillRect(hipX - tw * 0.40, hipY - h * 0.045, tw * 0.82, h * 0.045);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `900 ${Math.round(h * 0.17)}px Arial`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(num), shX + lean * 0.2, shY + h * 0.16);
  // head + cap
  const headR = h * 0.105, headX = shX + lean * 0.35, headY = shY - headR * 1.25;
  ctx.beginPath(); ctx.arc(headX, headY, headR, 0, 7);
  ctx.fillStyle = '#e8b48c'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.arc(headX, headY - headR * 0.22, headR * 1.02, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = t.dark; ctx.fill();
  ctx.fillRect(headX + (brush.x >= fx ? headR * 0.25 : -headR * 1.55), headY - headR * 0.42, headR * 1.3, headR * 0.34);
  // arms down the shaft, hands gripping
  const hand1 = { x: shX + (brush.x - shX) * 0.42, y: shY + (brush.y - shY) * 0.42 };
  const hand2 = { x: shX + (brush.x - shX) * 0.68, y: shY + (brush.y - shY) * 0.68 };
  ctx.strokeStyle = t.dark; ctx.lineWidth = h * 0.068;
  ctx.beginPath();
  ctx.moveTo(shX + tw * 0.34, shY + h * 0.05);
  ctx.lineTo(shX + tw * 0.52, shY + h * 0.24); ctx.lineTo(hand1.x, hand1.y);
  ctx.moveTo(shX - tw * 0.30, shY + h * 0.06);
  ctx.lineTo(shX + tw * 0.10, shY + h * 0.30); ctx.lineTo(hand2.x, hand2.y);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  [hand1, hand2].forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, h * 0.042, 0, 7); ctx.fill(); });
  // brush shaft + wide head scrubbing the ice, spray at the pad
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = h * 0.034;
  ctx.beginPath(); ctx.moveTo(hand1.x, hand1.y); ctx.lineTo(brush.x, brush.y); ctx.stroke();
  ctx.save(); ctx.translate(brush.x, brush.y); ctx.rotate(0.30);
  ctx.fillStyle = 'rgba(16,44,64,0.32)'; ctx.fillRect(-h * 0.20, h * 0.035, h * 0.40, h * 0.05);
  ctx.fillStyle = t.accent; ctx.fillRect(-h * 0.20, -h * 0.045, h * 0.40, h * 0.085);
  ctx.fillStyle = '#f7fbfc'; ctx.fillRect(-h * 0.20, h * 0.02, h * 0.40, h * 0.028);
  ctx.restore();
  for (let k = 0; k < 10; k++) {
    const a = phase * 2 + k * 2.4, r = h * (0.10 + (k % 4) * 0.045);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(brush.x + Math.cos(a) * r, brush.y - Math.abs(Math.sin(a)) * r * 0.5, 1.8 + (k % 3), 0, 7);
    ctx.fill();
  }
}
function drawSweepers(ctx, state) {
  const s = state.active;
  if (s && !s.dead && state.mode === 'slide') {
    const p = mapPt(s.x, s.y);
    const k = Math.max(0.72, Math.min(1.12, scaleAt(s.x) / 68));
    const ph = state.time * 13;
    // lead sweeper ahead on the far side, brush down in front of stone
    figure(ctx, p.x + 54 * k, p.y - 16 * k, 124 * k, s.team,
      { x: p.x + 34 * k, y: p.y + 2 * k }, ph, 2);
    // second sweeper behind on the near side, brush beside the stone
    figure(ctx, p.x - 88 * k, p.y + 50 * k, 132 * k, s.team,
      { x: p.x - 32 * k, y: p.y + 14 * k }, ph + 2.1, 3);
    return;
  }
  if (state.mode === 'aim') {
    // thrower set in the hack, brush resting, stone at their feet
    const h = mapPt(SHEET.hackX, 0);
    figure(ctx, h.x + 40, h.y + 46, 86, throwerFor(state),
      { x: h.x + 74, y: h.y + 40 }, 1.2, 1);
  }
}
function drawHouseSkips(ctx, state) {
  // skips at the back corners of the house, brooms down, clear of rings
  const far = mapPt(42.9, -1.85);
  figure(ctx, far.x, far.y, 112, 'them', { x: far.x - 30, y: far.y - 4 }, 0.8, 4);
  const near = mapPt(43.2, 1.8);
  figure(ctx, near.x, near.y, 98, 'us', { x: near.x - 28, y: near.y - 2 }, 2.4, 4);
}

// ---- render/projection-line.js ----
// Aim projection through the oblique camera, label pill pinned beside
// its own line end so no-brush vs with-brush never swap meanings.
function drawProjection(ctx, proj, color, label, labelX, labelY) {
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  proj.pts.forEach((p, i) => {
    const q = mapPt(p.x, p.y);
    i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
  });
  ctx.strokeStyle = 'rgba(8,36,54,0.55)'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.setLineDash([]);
  const e = mapPt(proj.end.x, proj.end.y);
  ctx.beginPath(); ctx.arc(e.x, e.y, 14, 0, 7);
  ctx.strokeStyle = color; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(e.x - 19, e.y); ctx.lineTo(e.x + 19, e.y);
  ctx.moveTo(e.x, e.y - 19); ctx.lineTo(e.x, e.y + 19);
  ctx.stroke();
  const s = `${label} · ${stopLabel(proj)}`;
  ctx.font = '900 11.5px Arial';
  const w = ctx.measureText(s).width + 18;
  ctx.fillStyle = 'rgba(8,36,54,0.94)';
  ctx.beginPath(); ctx.roundRect(labelX - w / 2, labelY - 12, w, 24, 12); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, s, labelX, labelY + 0.5, 11.5, '#f7fbfc', 'center', 900);
}

// ---- render/headline.js ----
// Broadcast headline strap: dark glass panel, gold verb, causal
// numbers underneath, thin team-colour rule.
function drawHeadline(ctx, state) {
  if (!state.headline) return;
  const x = 322, y = 130, w = 636, h = 58;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 4, y + 5, w, h, 10); ctx.fill();
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(8,36,54,0.93)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = C.teal; ctx.fillRect(x, y + h - 5, w / 2, 5);
  ctx.fillStyle = C.red; ctx.fillRect(x + w / 2, y + h - 5, w / 2, 5);
  text(ctx, state.headline, 640, y + 21, 27, C.gold, 'center', 900);
  if (state.subhead) text(ctx, state.subhead, 640, y + 44, 13, C.white, 'center', 700);
}

// ---- render/callouts.js ----
// Callout cards with a leader line + dot pinned to the object they
// describe, so the number sits on the thing it measures.
function callout(ctx, x, y, title, body, color = C.gold, tx = null, ty = null) {
  if (tx !== null) {
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 114, y + 52);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, ty, 5, 0, 7);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = '#f7fbfc'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  rr(ctx, x + 3, y + 4, 232, 54, 9); ctx.fill();
  rr(ctx, x, y, 232, 54, 9);
  ctx.fillStyle = 'rgba(8,36,54,0.93)'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,190,215,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = color; ctx.fillRect(x, y, 6, 54);
  text(ctx, title, x + 16, y + 17, 12.5, color, 'left', 900);
  text(ctx, body, x + 16, y + 38, 11.5, C.white, 'left', 700);
}
function drawCallouts(ctx, state) {
  (state.callouts || []).forEach(c => callout(ctx, c.x, c.y, c.title, c.body, c.color, c.tx, c.ty));
}

// ---- render/hud-top.js ----
function drawTop(ctx,state){
 ctx.fillStyle='#081f30';ctx.fillRect(0,0,1280,52);
 text(ctx,'BACKLINE',18,26,24,C.gold,'left',900);
 text(ctx,'sweep it straight · leave the lane slick',150,27,12,C.muted,'left',700);
 // scorebug centre
 panel(ctx,452,6,376,40,'#0d2f42');
 text(ctx,`${TEAMS.us.short}  ${state.score.us}`,545,26,19,C.teal,'center',900);
 text(ctx,'—',640,26,18,C.muted,'center',900);
 text(ctx,`${state.score.them}  ${TEAMS.them.short}`,735,26,19,'#ff8fa3','center',900);
 text(ctx,`END ${state.end}/10`,880,18,14,C.white,'left',900);
 text(ctx,`STONE ${state.stone}/16`,880,38,12,C.muted,'left',800);
 const ham=TEAMS[state.hammer];
 text(ctx,`HAMMER ${ham.short}`,1010,18,14,C.gold,'left',900);
 text(ctx,`THROW ${TEAMS[throwerFor(state)].short}`,1010,38,12,C.muted,'left',800);
 text(ctx,'RINK 1/8',1190,26,13,C.white,'center',900);
}

// ---- render/ice-report.js ----
// Zone bars read peak heat in each zone, so the far-hog / house bars
// match the headline lane-heat % instead of averaging the lane away.
function drawIceReport(ctx, state) {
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

// ---- render/shot-cards.js ----
function drawShotCards(ctx,state,hits){
 panel(ctx,1074,60,198,430);
 text(ctx,'CALLED SHOTS',1173,80,13,C.gold,'center',900);
 text(ctx,'cost: stamina + lane heat',1173,98,10,C.muted,'center',700);
 SHOT_ORDER.forEach((id,i)=>{
  const s=SHOTS[id],x=1084,y=112+i*82,w=178,h=72,sel=state.aim.shot===id;
  rr(ctx,x,y,w,h,9);ctx.fillStyle=sel?'#14506b':'#102f45';ctx.fill();
  ctx.strokeStyle=sel?C.gold:C.line;ctx.lineWidth=sel?3:1;ctx.stroke();
  hits.push({x,y,w,h,action:'shot',id});
  text(ctx,`${s.key}  ${s.name}`,x+12,y+17,15,sel?C.gold:C.white,'left',900);
  text(ctx,s.desc,x+12,y+37,11,C.muted,'left',700);
  text(ctx,`stam ${s.stamina} · heat +${Math.round(s.heat*100)}%`,x+12,y+56,11,C.heat,'left',800);
 });
 text(ctx,'Sweep now, pay later:',1173,452,10.5,C.muted,'center',700);
 text(ctx,'they inherit the slick lane',1173,470,10.5,C.gold,'center',800);
}

// ---- render/control-bar.js ----
function gauge(ctx,x,y,w,label,val,max,color){
 text(ctx,label,x,y-12,10,C.muted,'left',800);
 ctx.fillStyle='#173f57';ctx.fillRect(x,y,w,12);ctx.fillStyle=color;ctx.fillRect(x,y,w*Math.max(0,Math.min(1,val/max)),12);
}
function drawControls(ctx,state){
 ctx.fillStyle='#081f30';ctx.fillRect(0,654,1280,66);
 const a=state.aim;
 text(ctx,`AIM ${f1(a.angle)}°  ←→`,18,678,13,C.white,'left',900);
 text(ctx,`WEIGHT ${f2(a.weight)} m/s  W/S`,150,678,13,C.white,'left',900);
 text(ctx,`CURL ${a.curl>0?'IN':a.curl<0?'OUT':'NONE'}  A/D`,330,678,13,C.white,'left',900);
 gauge(ctx,470,684,150,'BRUSH STAMINA',state.stamina,100,C.teal);
 gauge(ctx,650,684,150,'LANE HEAT LEFT FOR THEM',state.stats.laneHeat,100,C.heat);
 const label=state.mode==='aim'?'SPACE  DELIVER':state.mode==='slide'?'HOLD SPACE / MOUSE  SWEEP':'ENTER  NEXT';
 panel(ctx,830,666,250,42,state.sweep.on?'#7a3b12':'#14506b');
 text(ctx,label,955,687,15,state.sweep.on?C.gold:C.white,'center',900);
 text(ctx,state.message||'',1100,687,11.5,C.muted,'left',700);
}

// ---- render/minimap.js ----
// House zoom inset: true top-down measure view, stone dots at the same
// world positions as the oblique sheet.
function drawMinimap(ctx, state) {
  const x = 8, y = 498, w = 136, h = 148;
  panel(ctx, x, y, w, h);
  text(ctx, 'HOUSE ZOOM', x + w / 2, y + 16, 11, C.gold, 'center', 900);
  const cx = x + w / 2, cy = y + 82;
  [[52, '#2b6cb0'], [35, '#f7fbfc'], [18, '#c0392b'], [5, '#f7fbfc']].forEach(([r, col]) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,80,0.45)'; ctx.lineWidth = 1; ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(20,80,107,0.5)';
  ctx.beginPath(); ctx.moveTo(cx - 54, cy); ctx.lineTo(cx + 54, cy);
  ctx.moveTo(cx, cy - 54); ctx.lineTo(cx, cy + 54); ctx.stroke();
  state.stones.filter(s => !s.dead).forEach(s => {
    const px = cx + (s.x - SHEET.teeX) * 24, py = cy + s.y * 24;
    if (px < x + 6 || px > x + w - 6 || py < y + 28 || py > y + h - 18) return;
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, 7);
    ctx.fillStyle = TEAMS[s.team].handle; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
  });
  const m = measureShot(state.stones);
  text(ctx, m ? `shot: ${TEAMS[m.team].short} ${m.cm} cm` : 'no shot stone',
    cx, y + h - 11, 9.5, C.muted, 'center', 700);
}

// ---- render/ladder.js ----
function drawLadder(ctx,state,x=1074,y=498,w=198,h=148){
 panel(ctx,x,y,w,h);text(ctx,'8-RINK LADDER',x+w/2,y+16,11,C.gold,'center',900);
 state.ladder.slice(0,8).forEach((r,i)=>{
  const yy=y+36+i*13.5,me=r.name==='BACKLINE';
  text(ctx,`${i+1}. ${r.name}`,x+10,yy,10,me?C.gold:C.white,'left',me?900:700);
  text(ctx,`${r.w}-${r.l} · ${r.pts}pt`,x+w-10,yy,10,C.muted,'right',800)});
}

// ---- render/debrief.js ----
// Debrief panel over the empty mid-sheet wedge: house, both teams'
// stones and the glossy lane stay visible on the right.
function drawDebrief(ctx, state) {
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

// ---- render/aim-arrow.js ----
function drawAim(ctx, state) {
  if (state.mode !== 'aim') return;
  const a = mapPt(SHEET.hackX, 0);
  const ang = state.aim.angle * Math.PI / 180;
  const b = mapPt(SHEET.hackX + Math.cos(ang) * 7, Math.sin(ang) * 7);
  ctx.strokeStyle = 'rgba(8,36,54,0.55)'; ctx.lineWidth = 7; ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(a.x, a.y, 18, 0, 7);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
}

// ---- input/keyboard.js ----
function bindKeys(handler){addEventListener('keydown',e=>{if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();handler(e.code,true)});addEventListener('keyup',e=>handler(e.code,false))}

// ---- input/mouse.js ----
function bindMouse(canvas,handler){
 const pos=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}};
 canvas.addEventListener('pointerdown',e=>handler('down',pos(e)));
 canvas.addEventListener('pointerup',e=>handler('up',pos(e)));
 canvas.addEventListener('pointermove',e=>handler('move',pos(e)));
}

// ---- audio/synth.js ----
let ac=null;
function beep(freq=440,dur=0.08,type='sine',gain=0.04){try{ac??=new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+dur);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}catch{}}
const clickStone=()=>beep(180,0.12,'triangle',0.08);
const sweepNoise=()=>beep(900,0.05,'sawtooth',0.012);

// ---- scenes/cover-scene.js ----
function coverScene(s) {
  s.mode = 'slide'; s.scene = 'cover'; s.camera = { x0: 21, x1: 45 };
  s.stone = 11; s.end = 7; s.hammer = 'them'; s.score = { us: 4, them: 3 }; s.stamina = 58;
  s.aim.weight = 3.2; // delivery weight matches headline speed 3,2 -> 2,9
  const a = makeStone('us', 34.6, 0.5); launch(a, -1.2, 2.9, 1);
  a.trail = [{ x: 25, y: 1.45 }, { x: 28, y: 1.12 }, { x: 31, y: 0.85 }, { x: 34.6, y: 0.5 }];
  s.stones.push(a); s.active = a; s.sweep.on = true;
  seedLane(s.heat, [{ x: 27, y: 1.1 }, { x: 29, y: 0.95 }, { x: 31, y: 0.8 }, { x: 33, y: 0.65 }, { x: 35, y: 0.45 }], 0.68);
  s.stats = { curlBefore: 1.8, curlAfter: 0.4, speedBefore: 3.2, speedAfter: 2.9, laneHeat: 68 };
  s.headline = 'SWEPT STRAIGHT — LANE LEFT SLICK';
  s.subhead = 'curl 1,8 m → 0,4 m · speed 3,2 → 2,9 m/s · lane heat 34% → 68% for Kestrel';
  s.callouts = [
    { x: 168, y: 214, title: 'BRUSH DOWN', body: 'curl 1,8 → 0,4 m · stone holds line', tx: 648, ty: 350 },
    { x: 740, y: 214, title: 'COST CARRIED', body: 'slick lane 68% waits for stone 12', tx: 752, ty: 392 },
  ];
  s.message = 'Sweeping — lane heating.';
  return s;
}

// ---- scenes/aim-scene.js ----
function aimScene(s) {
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

// ---- scenes/house-scene.js ----
function houseScene(s) {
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

// ---- scenes/debrief-scene.js ----
function debriefScene(s) {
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

// ---- scenes/presets.js ----
function preset(name){
 const s=newMatch();
 if(name==='cover')return coverScene(s);
 if(name==='aim')return aimScene(s);
 if(name==='house')return houseScene(s);
 if(name==='debrief')return debriefScene(s);
 return s;
}

// ---- main.js ----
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
  drawArenaBack(ctx, state);
  drawSheet(ctx, state);
  drawHouse(ctx);
  drawNearBoards(ctx);
  drawLaneGlow(ctx, state);
  if (state.mode === 'aim') {
    const projBrush = project(state, true);
    drawTrail(ctx, { team: throwerFor(state), trail: projBrush.pts.slice(0, 60) });
    drawProjection(ctx, project(state, false), 'rgba(192,57,43,0.95)', 'NO BRUSH', 548, 512);
    drawProjection(ctx, projBrush, 'rgba(14,124,134,0.95)', 'WITH BRUSH', 688, 292);
    drawAim(ctx, state);
    const preview = makeStone(throwerFor(state), SHEET.hackX, 0);
    drawStone(ctx, preview, TEAMS[throwerFor(state)].short + ' TO THROW');
  }
  state.stones.filter(s => !s.dead).forEach(s => drawTrail(ctx, s));
  drawStones(ctx, state);
  if (state.active && !state.active.dead) drawStone(ctx, state.active, state.stone + ' · ' + TEAMS[state.active.team].short, true);
  drawSweepers(ctx, state); drawHouseSkips(ctx, state);
  drawArenaFront(ctx, state);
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
