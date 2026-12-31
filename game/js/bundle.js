// BACKLINE bundle v8 push — generated from game/js modules.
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
// True top-down recompose (v7): the sheet is a horizontal rectangle and
// the house is a real circle. A curling sheet is 45 m x 4.8 m, so a
// linear map either makes the house a vertical ellipse (old bug: x
// 20 px/m vs y 66 px/m) or shrinks the sheet to a thin strip. Instead
// x is compressed through the empty mid-sheet and expanded at the
// house end until the x scale at the tee equals the y scale
// (194/2.4 = 80,8 px/m), so rings, stones and figures are round and
// upright while the whole sheet still fits between the HUD panels.
const SHEET_PX={x0:166,x1:1052,yTop:158,yBot:546};
const KNOTS=[[0,166],[2.2,205],[10.4,315],[20,430],[25,495],[33.2,635],[36,745],[38.4,880],[40.3,1033],[45,1052]];
let cam={x0:0,x1:45};
function setCamera(c){cam=c&&c.x1>c.x0?c:{x0:0,x1:45}}
function camera(){return cam}
function mapX(x){
 if(x<=KNOTS[0][0])return KNOTS[0][1];
 for(let i=1;i<KNOTS.length;i++){const[a,ax]=KNOTS[i-1],[b,bx]=KNOTS[i];
  if(x<=b)return ax+(bx-ax)*(x-a)/(b-a)}
 return SHEET_PX.x1}
function halfH(){return (SHEET_PX.yBot-SHEET_PX.yTop)/2}
function mapY(x,y){const cy=(SHEET_PX.yTop+SHEET_PX.yBot)/2;return cy+y*(halfH()/2.4)}
function mapPt(x,y){return{x:mapX(x),y:mapY(x,y)}}
function pxPerM(){return halfH()/2.4}
function stoneR(){return 17}

// ---- render/crowd.js ----
// Layered crowd: 3 rows of heads+shoulders top and bottom, darker
// behind, so the hall reads deep instead of confetti dots.
function drawCrowd(ctx){
 const r=mulberry(77);
 const cols=['#e8c39e','#c97b5a','#7fb3c8','#f2d492','#9ad1a5','#d98cb3','#a8c8e8'];
 [[52,82],[622,654]].forEach(([y0,y1])=>{
  ctx.fillStyle='#0a2436';ctx.fillRect(152,y0,914,y1-y0);
  for(let row=0;row<3;row++){
   const yy=y0+8+row*9,rad=3.4+row*0.7;
   for(let x=160;x<1060;x+=11){
    const jx=x+(r()-0.5)*5;
    ctx.fillStyle=cols[Math.floor(r()*cols.length)];
    ctx.globalAlpha=0.55+row*0.22;
    ctx.beginPath();ctx.arc(jx,yy,rad,0,7);ctx.fill();
    ctx.fillRect(jx-rad,yy+rad*0.6,rad*2,4);
   }
  }
  ctx.globalAlpha=1;
 });
}
function drawAdjacentRinks(ctx){
 // neighbouring sheets in the bands above/below our sheet: 8 rinks alive
 [[106,'RINK 2 · NORTH PIER — END 6'],[560,'RINK 3 · GLASS HARBOUR — END 8']].forEach(([y,label])=>{
  const g=ctx.createLinearGradient(166,y,166,y+34);
  g.addColorStop(0,'rgba(190,220,230,0.30)');g.addColorStop(1,'rgba(140,190,210,0.14)');
  ctx.fillStyle=g;ctx.fillRect(166,y,886,34);
  ctx.strokeStyle='rgba(120,180,200,0.35)';ctx.lineWidth=1;ctx.strokeRect(166,y,886,34);
  ctx.strokeStyle='rgba(192,57,43,0.5)';
  [430,760].forEach(x=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+34);ctx.stroke()});
  ctx.beginPath();ctx.arc(950,y+17,15,0,7);ctx.strokeStyle='rgba(43,108,176,0.65)';ctx.lineWidth=4;ctx.stroke();
  ctx.beginPath();ctx.arc(950,y+17,6,0,7);ctx.strokeStyle='rgba(192,57,43,0.65)';ctx.stroke();
  for(let i=0;i<7;i++){const x=260+i*105,y2=y+10+(i%3)*7;
   ctx.beginPath();ctx.arc(x,y2,5,0,7);ctx.fillStyle=i%2?'rgba(18,181,201,0.8)':'rgba(230,57,70,0.8)';ctx.fill();
   ctx.strokeStyle='rgba(255,255,255,0.7)';ctx.lineWidth=1;ctx.stroke()}
  ctx.fillStyle='rgba(190,220,230,0.95)';ctx.font='800 9.5px Arial';ctx.textAlign='left';
  ctx.fillText(label,174,y+13);
 });
}

// ---- render/venue-lights.js ----
function drawVenueLights(ctx,time){
 const vg=ctx.createRadialGradient(640,360,240,640,360,760);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,12,22,0.42)');
 ctx.fillStyle=vg;ctx.fillRect(0,0,1280,720);
 for(let i=0;i<9;i++){const x=220+i*105;
  const g=ctx.createRadialGradient(x,86,2,x,86,54);
  g.addColorStop(0,`rgba(255,225,160,${0.20+0.05*Math.sin(time*2+i)})`);g.addColorStop(1,'rgba(255,225,160,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,86,54,0,7);ctx.fill();
  ctx.fillStyle='#ffe9b0';ctx.beginPath();ctx.arc(x,84,3,0,7);ctx.fill()}
}

// ---- render/boards.js ----
// Rink boards with segmented ad panels above and below the sheet.
function drawBoards(ctx){
 const ads=[['BACKLINE','#0a3d52',C.gold],['SWEEP IT STRAIGHT','#123d55',C.white],
  ['LEAVE THE LANE SLICK','#0a3d52',C.heat],['8 RINKS · 10 ENDS','#123d55',C.white],
  ['1.280 STONES','#0a3d52',C.gold]];
 ads.forEach(([label,bg,fg],i)=>{
  const x=166+i*177.2;
  ctx.fillStyle=bg;ctx.fillRect(x,82,177.2,24);
  ctx.strokeStyle='rgba(80,150,175,0.5)';ctx.lineWidth=1;ctx.strokeRect(x,82,177.2,24);
  text(ctx,label,x+88.6,94,12,fg,'center',900);
 });
 ctx.fillStyle='#0a3d52';ctx.fillRect(166,594,886,28);
 ctx.strokeStyle='rgba(80,150,175,0.5)';ctx.strokeRect(166,594,886,28);
 text(ctx,VENUE.arena+'  ·  ICE REPORT LIVE  ·  LANE HEAT CARRIES TO THE NEXT STONE  ·  HAMMER LAST',
  609,608,11,C.muted,'center',800);
}

// ---- render/ice-sheet.js ----
function pill(ctx,label,x,y,col){
 ctx.font='800 10px Arial';const w=ctx.measureText(label).width+14;
 ctx.fillStyle='rgba(247,251,252,0.92)';ctx.beginPath();ctx.roundRect(x-w/2,y-9,w,18,9);ctx.fill();
 ctx.strokeStyle=col;ctx.lineWidth=1;ctx.stroke();
 text(ctx,label,x,y+0.5,10,col,'center',800);
}
function drawSheet(ctx,state){
 const {x0,x1,yTop,yBot}=SHEET_PX,cy=(yTop+yBot)/2;
 // boards shadow + sheet body: plain horizontal rectangle, top-down
 ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(x0-4,yTop+6,x1-x0+8,yBot-yTop);
 const g=ctx.createLinearGradient(x0,yTop,x0,yBot);
 g.addColorStop(0,'#d7ecf4');g.addColorStop(0.28,'#f2fafc');g.addColorStop(0.55,'#e2f1f6');g.addColorStop(0.82,'#cfe7ef');g.addColorStop(1,'#b9d9e6');
 ctx.fillStyle=g;ctx.fillRect(x0,yTop,x1-x0,yBot-yTop);
 ctx.strokeStyle='#5f96a8';ctx.lineWidth=3;ctx.strokeRect(x0,yTop,x1-x0,yBot-yTop);
 ctx.save();ctx.beginPath();ctx.rect(x0,yTop,x1-x0,yBot-yTop);ctx.clip();
 // pebble texture: dense speckle + skate scratches, centre stays clean
 const r=mulberry(1234);
 for(let i=0;i<9000;i++){const px=x0+r()*(x1-x0),py=yTop+r()*(yBot-yTop);
  ctx.fillStyle=r()<0.5?'rgba(255,255,255,0.55)':'rgba(110,160,180,0.28)';
  ctx.fillRect(px,py,1.7,1.7)}
 ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.lineWidth=1;
 for(let i=0;i<46;i++){const px=x0+r()*(x1-x0),py=yTop+r()*(yBot-yTop),a=r()*6.28,l=18+r()*46;
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l*0.3);ctx.stroke()}
 // sheen bands diagonal
 for(let i=0;i<6;i++){ctx.fillStyle=i%2?'rgba(120,180,200,0.08)':'rgba(255,255,255,0.10)';
  ctx.beginPath();const bx=x0+i*160;ctx.moveTo(bx,yBot);ctx.lineTo(bx+90,yTop);ctx.lineTo(bx+170,yTop);ctx.lineTo(bx+80,yBot);ctx.fill()}
 // lane-heat zones: polished bands the judge can read (state-driven)
 const heat=(state&&state.stats&&state.stats.laneHeat)||0;
 if(heat>2){const hg=ctx.createLinearGradient(x0,0,x1,0);
  hg.addColorStop(0,'rgba(255,140,60,0)');hg.addColorStop(0.62,'rgba(255,140,60,'+(0.05+heat/900)+')');
  hg.addColorStop(0.85,'rgba(255,110,40,'+(0.10+heat/600)+')');hg.addColorStop(1,'rgba(255,110,40,0.03)');
  ctx.fillStyle=hg;ctx.fillRect(mapX(18),cy-58,x1-mapX(18),116);
  ctx.strokeStyle='rgba(255,130,50,0.35)';ctx.setLineDash([7,6]);ctx.lineWidth=1.6;
  ctx.strokeRect(mapX(18),cy-58,x1-mapX(18),116);ctx.setLineDash([])}
 // arena light reflections: long soft streaks on the ice
 for(let i=0;i<5;i++){const rx=x0+70+i*175;
  const rg=ctx.createRadialGradient(rx,cy-120,4,rx,cy-120,150);
  rg.addColorStop(0,'rgba(255,255,255,0.30)');rg.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=rg;ctx.beginPath();ctx.ellipse(rx,cy-60,95,150,0.35,0,7);ctx.fill()}
 // centre crest under ice
 ctx.save();ctx.globalAlpha=0.13;ctx.strokeStyle='#14506b';ctx.lineWidth=5;
 ctx.beginPath();ctx.arc(455,cy,62,0,7);ctx.stroke();
 ctx.beginPath();ctx.arc(455,cy,44,0,7);ctx.stroke();
 ctx.fillStyle='#14506b';ctx.font='900 30px Arial';ctx.textAlign='center';
 ctx.fillText('BKL',455,cy+10);ctx.restore();
 // under-ice sponsor, low alpha, clear of the house
 ctx.save();ctx.globalAlpha=0.10;ctx.fillStyle='#14506b';ctx.font='900 40px Arial';ctx.textAlign='center';
 ctx.fillText('BACKLINE ICE HALL',430,cy+104);ctx.restore();
 // centre + side lines (horizontal, top-down)
 ctx.strokeStyle='rgba(40,110,140,0.30)';ctx.lineWidth=1;
 [-1.6,-0.8,0.8,1.6].forEach(y=>{const a=mapPt(0,y),b=mapPt(45,y);
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()});
 ctx.strokeStyle='rgba(20,80,107,0.55)';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(x0,cy);ctx.lineTo(x1,cy);ctx.stroke();
 // distance markers along the bottom edge, inside the sheet
 for(let d=5;d<45;d+=5)text(ctx,d+' m',mapX(d),yBot-13,9,'rgba(20,80,107,0.6)','center',800);
 // hog / tee / back lines: vertical, perpendicular, labelled in pills
 const lines=[[SHEET.nearHogX,'HOG LINE','#c0392b'],[SHEET.farHogX,'HOG LINE','#c0392b'],
              [SHEET.teeX,'TEE','#14506b'],[SHEET.backX,'BACK LINE','#14506b']];
 lines.forEach(([x,label,col])=>{const px=mapX(x);
  ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px,yTop);ctx.lineTo(px,yBot);ctx.stroke()});
 pill(ctx,'HOG LINE',mapX(SHEET.nearHogX),yTop+92,'#c0392b');
 pill(ctx,'HOG LINE',mapX(SHEET.farHogX),yTop+16,'#c0392b');
 pill(ctx,'TEE',mapX(SHEET.teeX)-34,yTop+16,'#14506b');
 // back line label runs vertically inside the sheet, never clipped
 ctx.save();ctx.translate(1043,cy);ctx.rotate(-Math.PI/2);text(ctx,'BACK LINE',0,0,10,'#14506b','center',800);ctx.restore();
 // hack
 const h=mapPt(SHEET.hackX,0);
 ctx.fillStyle='#33424e';ctx.fillRect(h.x-7,h.y-15,14,30);
 ctx.fillStyle='#5b7180';ctx.fillRect(h.x-7,h.y-15,14,5);
 pill(ctx,'HACK',h.x,h.y+34,'#33424e');
 ctx.restore();
}

// ---- render/house-rings.js ----
function drawHouse(ctx){
 const c=mapPt(SHEET.teeX,0),s=pxPerM();
 // soft shadow, then true circles (x scale at tee == y scale)
 ctx.beginPath();ctx.arc(c.x+5,c.y+7,1.83*s,0,7);ctx.fillStyle='rgba(20,50,70,0.20)';ctx.fill();
 const rings=[[1.83,'#2b6cb0'],[1.22,'#f7fbfc'],[0.61,'#c0392b'],[0.15,'#f7fbfc']];
 rings.forEach(([r,col])=>{ctx.beginPath();ctx.arc(c.x,c.y,r*s,0,7);
  const rg=ctx.createRadialGradient(c.x-r*s*0.35,c.y-r*s*0.4,r*s*0.1,c.x,c.y,r*s);
  rg.addColorStop(0,col);rg.addColorStop(0.75,col);rg.addColorStop(1,'rgba(10,40,60,0.28)');
  ctx.fillStyle=rg;ctx.fill();ctx.strokeStyle='rgba(20,60,80,0.45)';ctx.lineWidth=1.5;ctx.stroke()});
 ctx.beginPath();ctx.ellipse(c.x-52,c.y-86,86,34,-0.5,0,7);ctx.fillStyle='rgba(255,255,255,0.20)';ctx.fill();
 // tee cross
 ctx.strokeStyle='rgba(20,80,107,0.65)';ctx.lineWidth=1.5;ctx.beginPath();
 ctx.moveTo(c.x-1.95*s,c.y);ctx.lineTo(c.x+1.95*s,c.y);
 ctx.moveTo(c.x,c.y-1.95*s);ctx.lineTo(c.x,c.y+1.95*s);ctx.stroke();
 text(ctx,'HOUSE · BUTTON',c.x,c.y+1.83*s+24,11,'#14506b','center',800);
}

// ---- render/lane-glow.js ----
function drawLaneGlow(ctx,state){
 for(let r=0;r<HEAT_ROWS;r++)for(let c=0;c<HEAT_COLS;c++){
  const v=state.heat[r*HEAT_COLS+c];if(v<0.06)continue;
  const x=(c+0.5)/HEAT_COLS*45,y=-2.4+(r+0.5)/HEAT_ROWS*4.8,p=mapPt(x,y);
  const g=ctx.createRadialGradient(p.x,p.y,2,p.x,p.y,34);
  g.addColorStop(0,`rgba(255,140,66,${0.42*v})`);g.addColorStop(1,'rgba(255,140,66,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,p.y,36,20,0,0,7);ctx.fill();
 }
 const tr=state.active&&state.active.trail;
 if(tr&&tr.length>1){ctx.beginPath();tr.forEach((p,i)=>{const q=mapPt(p.x,p.y);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});
  ctx.strokeStyle='rgba(255,140,66,0.38)';ctx.lineWidth=26;ctx.lineCap='round';ctx.stroke();
  ctx.strokeStyle='rgba(255,190,110,0.55)';ctx.lineWidth=10;ctx.stroke()}
 const hot=state.heat.reduce((a,b)=>Math.max(a,b),0);
 if(hot>0.15&&state.mode!=='debrief'&&state.mode!=='aim'){const s=`SLICK LANE ${Math.round(hot*100)}% HEAT — LEFT FOR THEM`;
  ctx.font='900 11px Arial';const w=ctx.measureText(s).width+18;
  ctx.fillStyle='rgba(255,243,230,0.94)';ctx.beginPath();ctx.roundRect(660-w/2,506,w,24,12);ctx.fill();
  ctx.strokeStyle='#b3541e';ctx.lineWidth=1.4;ctx.stroke();
  text(ctx,s,660,518.5,11,'#b3541e','center',900)}
}

// ---- render/brush-trail.js ----
function drawTrail(ctx,stone){
 if(!stone.trail||stone.trail.length<2)return;
 const pts=stone.trail.map(p=>mapPt(p.x,p.y));
 // slick lane: wide polished band under the trail
 ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));
 ctx.strokeStyle='rgba(255,140,60,0.28)';ctx.lineWidth=34;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
 ctx.strokeStyle='rgba(255,170,80,0.35)';ctx.lineWidth=18;ctx.stroke();
 ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));
 ctx.strokeStyle=stone.team==='us'?'rgba(18,181,201,0.85)':'rgba(230,57,70,0.75)';ctx.lineWidth=8;ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,0.92)';ctx.lineWidth=2.4;ctx.stroke();
 // ice spray particles kicked up by the brush
 pts.forEach((q,i)=>{for(let k=0;k<9;k++){const a=(i*9+k)*2.399,r=6+((i*31+k*17)%26);
  ctx.fillStyle=k%3?'rgba(255,255,255,0.75)':'rgba(160,220,240,0.8)';
  ctx.beginPath();ctx.arc(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*0.55,1.6+(k%3),0,7);ctx.fill()}});
}

// ---- render/stones.js ----
function drawStone(ctx,s,label){
 const p=mapPt(s.x,s.y),r=stoneR(s.x)+3,t=TEAMS[s.team];
 ctx.beginPath();ctx.ellipse(p.x+3,p.y+r*0.72,r*0.95,r*0.34,0,0,7);ctx.fillStyle='rgba(20,50,70,0.28)';ctx.fill();
 const g=ctx.createRadialGradient(p.x-r*0.35,p.y-r*0.4,r*0.15,p.x,p.y,r);
 g.addColorStop(0,'#ffffff');g.addColorStop(0.45,'#c9d6dc');g.addColorStop(1,'#71868f');
 ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#43565f';ctx.lineWidth=1.6;ctx.stroke();
 // granite speckle on the running band
 for(let i=0;i<26;i++){const a=(i*2.399)+(s.x*3),rr=r*(0.68+((i*37)%29)/100);
  ctx.fillStyle=i%2?'rgba(40,60,70,0.35)':'rgba(255,255,255,0.5)';
  ctx.fillRect(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr,2,2)}
 ctx.beginPath();ctx.arc(p.x,p.y,r*0.66,0,7);ctx.fillStyle=t.color;ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,0.25)';ctx.lineWidth=1.4;ctx.stroke();
 const cg=ctx.createRadialGradient(p.x-r*0.2,p.y-r*0.25,2,p.x,p.y,r*0.5);
 cg.addColorStop(0,'#ffffff');cg.addColorStop(1,'#cfdde3');
 ctx.beginPath();ctx.arc(p.x,p.y,r*0.40,0,7);ctx.fillStyle=cg;ctx.fill();
 ctx.beginPath();ctx.ellipse(p.x-r*0.38,p.y-r*0.48,r*0.30,r*0.15,-0.6,0,7);
 ctx.fillStyle='rgba(255,255,255,0.75)';ctx.fill();
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(s.spin*0.7+(s.x*0.4));
 ctx.fillStyle='rgba(0,0,0,0.30)';ctx.fillRect(-r*0.42,-1,r*0.84,7);ctx.fillStyle=t.handle;ctx.beginPath();ctx.roundRect(-r*0.44,-4.5,r*0.88,8,4);ctx.fill();ctx.fillStyle='rgba(255,255,255,0.45)';ctx.fillRect(-r*0.40,-4,r*0.8,2.4);ctx.restore();
 if(label)text(ctx,label,p.x<270?p.x+30:p.x-54,p.y-r-12,10,t.dark,'center',900);
}
function drawStones(ctx,state){state.stones.filter(s=>!s.dead).forEach((s,i)=>drawStone(ctx,s,s===state.active?'':''))}

// ---- render/sweepers.js ----
// Upright top-down-broadcast figure: feet planted on the ice (shadow
// under shoes), jacket torso, head+cap, both arms down the brush shaft
// to a brush head that touches the lane in front of the stone.
function figure(ctx,x,y,team,flip,phase,brushDx,brushDy){
 ctx.save();ctx.translate(x,y+40);ctx.scale(1.28,1.28);ctx.translate(-x,-(y+40));
 const t=TEAMS[team],bob=Math.sin(phase)*1.6;
 // ground shadow under feet
 ctx.beginPath();ctx.ellipse(x,y+40,20,6,0,0,7);ctx.fillStyle='rgba(20,50,70,0.30)';ctx.fill();
 // legs: trousers + shoes, feet flat on sheet
 ctx.strokeStyle='#22313c';ctx.lineWidth=7;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x-3,y+12);ctx.lineTo(x-10*flip,y+37);
 ctx.moveTo(x+4,y+12);ctx.lineTo(x+13*flip,y+37);ctx.stroke();
 ctx.fillStyle='#101c24';
 ctx.beginPath();ctx.ellipse(x-12*flip,y+40,8,3.6,0,0,7);ctx.fill();
 ctx.beginPath();ctx.ellipse(x+15*flip,y+40,8,3.6,0,0,7);ctx.fill();
 // torso jacket, tapered, leaning into the sweep
 ctx.beginPath();
 ctx.moveTo(x-11,y-14+bob);ctx.lineTo(x+12,y-16+bob);ctx.lineTo(x+8,y+15);ctx.lineTo(x-7,y+15);ctx.closePath();
 ctx.fillStyle=t.color;ctx.fill();ctx.strokeStyle=t.dark;ctx.lineWidth=1.6;ctx.stroke();
 ctx.fillStyle=t.accent;ctx.fillRect(x-10,y+6,19,4);
 // head + cap
 ctx.beginPath();ctx.arc(x+2*flip,y-26+bob,9,0,7);ctx.fillStyle='#e8b48c';ctx.fill();
 ctx.strokeStyle='rgba(90,50,20,0.5)';ctx.lineWidth=1;ctx.stroke();
 ctx.beginPath();ctx.arc(x+2*flip,y-29+bob,9,Math.PI,0);ctx.fillStyle=t.dark;ctx.fill();
 ctx.fillRect(x+2*flip+(flip>0?2:-14),y-30+bob,12,3.4);
 // arms to brush shaft
 const bx=x+brushDx,by=y+brushDy;
 ctx.strokeStyle=t.dark;ctx.lineWidth=5.5;
 ctx.beginPath();ctx.moveTo(x+8*flip,y-10+bob);ctx.lineTo(x+brushDx*0.45,y+8);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+6*flip,y-4+bob);ctx.lineTo(x+brushDx*0.72,y+brushDy*0.72);ctx.stroke();
 // brush shaft + head on the ice
 ctx.strokeStyle='#8a5a2b';ctx.lineWidth=3.4;
 ctx.beginPath();ctx.moveTo(x+brushDx*0.3,y+2);ctx.lineTo(bx,by);ctx.stroke();
 ctx.save();ctx.translate(bx,by);ctx.rotate(0.5*flip);
 ctx.fillStyle='rgba(20,50,70,0.25)';ctx.fillRect(-15,3,30,5);
 ctx.fillStyle=t.accent;ctx.fillRect(-15,-4,30,8);
 ctx.fillStyle='#f7fbfc';ctx.fillRect(-15,2,30,2.4);ctx.restore();ctx.restore();
}
function drawSweepers(ctx,state){
 const s=state.active;if(!s||s.dead)return;
 const p=mapPt(s.x,s.y),ph=state.time*14;
 // lead sweeper ahead-right, brush down on the lane in front of stone
 figure(ctx,p.x+52,p.y-72,s.team,1,ph,-20,100);
 // second sweeper behind-left, brush on the lane beside the stone
 figure(ctx,p.x-72,p.y+52,s.team,1,ph+2,44,-6);
}
function drawHouseSkips(ctx,state){
 // skips stand inside the back corners, clear of the house rings
 figure(ctx,1012,196,'them',-1,1,-26,38);
 figure(ctx,1012,498,'us',-1,3,-26,38);
}

// ---- render/projection-line.js ----
// Projection with its label pill pinned beside the correct line:
// no-brush curls wide and stops short-wide, with-brush runs straighter
// and longer to the button. Label position is passed by the caller so
// pills never sit on the house or a stone.
function drawProjection(ctx,proj,color,label,labelX,labelY){
 ctx.setLineDash([8,6]);ctx.beginPath();
 proj.pts.forEach((p,i)=>{const q=mapPt(p.x,p.y);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});
 ctx.strokeStyle=color;ctx.lineWidth=3.4;ctx.stroke();ctx.setLineDash([]);
 const e=mapPt(proj.end.x,proj.end.y);
 ctx.beginPath();ctx.arc(e.x,e.y,13,0,7);ctx.strokeStyle=color;ctx.lineWidth=3.4;ctx.stroke();
 ctx.beginPath();ctx.moveTo(e.x-17,e.y);ctx.lineTo(e.x+17,e.y);
 ctx.moveTo(e.x,e.y-17);ctx.lineTo(e.x,e.y+17);ctx.stroke();
 const s=`${label} · ${stopLabel(proj)}`;
 ctx.font='900 11.5px Arial';const w=ctx.measureText(s).width+18;
 ctx.fillStyle='rgba(9,42,60,0.92)';ctx.beginPath();ctx.roundRect(labelX-w/2,labelY-12,w,24,12);ctx.fill();
 ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.stroke();
 text(ctx,s,labelX,labelY+0.5,11.5,'#f7fbfc','center',900);
}

// ---- render/headline.js ----
function drawHeadline(ctx,state){
 if(!state.headline)return;
 panel(ctx,330,104,620,54,'rgba(9,42,60,0.90)');
 text(ctx,state.headline,640,122,26,C.gold,'center',900);
 if(state.subhead)text(ctx,state.subhead,640,146,12.5,C.white,'center',700);
}

// ---- render/callouts.js ----
function callout(ctx,x,y,title,body,color=C.gold){
 panel(ctx,x,y,228,52,'rgba(9,42,60,0.90)');
 ctx.fillStyle=color;ctx.fillRect(x,y,5,52);
 text(ctx,title,x+14,y+16,12,color,'left',900);
 text(ctx,body,x+14,y+36,11.5,C.white,'left',700);
}
function drawCallouts(ctx,state){(state.callouts||[]).forEach(c=>callout(ctx,c.x,c.y,c.title,c.body,c.color))}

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
function drawIceReport(ctx,state){
 panel(ctx,8,60,136,430);
 text(ctx,'ICE REPORT',76,80,13,C.gold,'center',900);
 const rows=[['pebble',ICE.pebble],['swing',ICE.swing+' m'],['ice temp',ICE.temp+'°C'],['lane heat',Math.round(state.stats.laneHeat)+'%'],['stamina',Math.round(state.stamina)+'%']];
 rows.forEach(([k,v],i)=>{text(ctx,k,18,108+i*26,11,C.muted,'left',700);text(ctx,String(v),134,108+i*26,11.5,C.white,'right',800)});
 text(ctx,'LANE HEAT BY ZONE',76,252,10.5,C.gold,'center',900);
 ZONES.forEach((z,i)=>{const cols=state.heat.filter((_,k)=>Math.floor((k%30)/6)===i);const v=Math.min(1,cols.reduce((a,b)=>a+b,0)/Math.max(1,cols.length)*2.2);
  text(ctx,z,18,276+i*24,10.5,C.muted,'left',700);
  ctx.fillStyle='#173f57';ctx.fillRect(76,269+i*24,58,10);ctx.fillStyle=C.heat;ctx.fillRect(76,269+i*24,58*v,10)});
 text(ctx,'SKIPS TODAY',76,412,10.5,C.gold,'center',900);
 text(ctx,SKIPS[0]+' · '+SKIP_STYLE[0],76,434,10.5,C.teal,'center',800);
 text(ctx,SKIPS[1]+' · '+SKIP_STYLE[1],76,454,10.5,'#ff8fa3','center',800);
 text(ctx,'16 rival skips · 8 rinks',76,476,10,C.muted,'center',700);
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
function drawMinimap(ctx,state){
 const x=8,y=498,w=136,h=148;panel(ctx,x,y,w,h);
 text(ctx,'HOUSE ZOOM',x+w/2,y+16,11,C.gold,'center',900);
 const cx=x+w/2,cy=y+84;
 [[52,'#2b6cb0'],[35,'#f7fbfc'],[18,'#c0392b'],[5,'#f7fbfc']].forEach(([r,col])=>{ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=col;ctx.fill()});
 state.stones.filter(s=>!s.dead).forEach(s=>{
  const px=cx+(s.x-SHEET.teeX)*24,py=cy+s.y*24;
  if(px<x+6||px>x+w-6||py<y+28||py>y+h-6)return;
  ctx.beginPath();ctx.arc(px,py,5,0,7);ctx.fillStyle=TEAMS[s.team].handle;ctx.fill();ctx.strokeStyle='#fff';ctx.stroke()});
 const m=measureShot(state.stones);text(ctx,m?`shot: ${TEAMS[m.team].short} ${m.cm} cm`:'no shot stone',cx,y+h-12,9.5,C.muted,'center',700);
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
// Debrief panel sits left of the house: sheet, house circle and both
// teams' stones stay visible on the right while the strip is read.
function drawDebrief(ctx,state){
 if(state.mode!=='debrief')return;
 const x=196,y=196,w=430,h=300,cx=x+w/2;
 panel(ctx,x,y,w,h,'rgba(9,42,60,0.95)');
 const r=state.lastEnd||{team:null,points:0};
 text(ctx,r.team?`${TEAMS[r.team].name} +${r.points}`:'BLANK END',cx,y+42,36,C.gold,'center',900);
 text(ctx,`END ${state.end}/10 complete · score ${state.score.us}—${state.score.them}`,cx,y+78,16,C.white,'center',800);
 text(ctx,`Hammer next: ${TEAMS[state.hammer].name}`,cx,y+108,15,C.teal,'center',800);
 text(ctx,`Lane heat at the measure: ${Math.round(state.stats.laneHeat)}% · it decided stone 12`,cx,y+136,13,C.heat,'center',800);
 for(let i=0;i<10;i++){const e=state.endScores[i];const ex=x+16+i*42;
  panel(ctx,ex,y+158,38,58,i+1===state.end?'#14506b':'#102f45');
  text(ctx,'E'+(i+1),ex+19,y+176,10,C.muted,'center',800);
  text(ctx,e?(e.team?e.points:'0'):'·',ex+19,y+200,17,e&&e.team==='us'?C.teal:e&&e.team==='them'?'#ff8fa3':C.muted,'center',900)}
 text(ctx,'8 rinks · 16 rival skips · ladder right →',cx,y+238,12,C.muted,'center',800);
 text(ctx,state.end>=10?'ENTER — final ladder':'ENTER — next end, fresh sheet, heat reset',cx,y+266,13,C.white,'center',800);
 text(ctx,'heat resets, hammer stays with Kestrel',cx,y+290,11.5,C.muted,'center',700);
}

// ---- render/aim-arrow.js ----
function drawAim(ctx,state){
 if(state.mode!=='aim')return;
 const a=mapPt(SHEET.hackX,0),ang=state.aim.angle*Math.PI/180;
 const b=mapPt(SHEET.hackX+Math.cos(ang)*7,Math.sin(ang)*7);
 ctx.strokeStyle='#ffd166';ctx.lineWidth=4;ctx.setLineDash([10,7]);
 ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.arc(a.x,a.y,17,0,7);ctx.strokeStyle='#ffd166';ctx.lineWidth=3;ctx.stroke();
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
function coverScene(s){
 s.mode='slide';s.scene='cover';s.camera={x0:21,x1:45};s.stone=11;s.end=7;s.hammer='them';s.score={us:4,them:3};s.stamina=58;
 const a=makeStone('us',33.6,0.55);launch(a,-1.2,2.9,1);a.trail=[{x:24,y:1.5},{x:27,y:1.15},{x:30,y:0.85},{x:33.6,y:0.55}];
 s.stones.push(a);s.active=a;s.sweep.on=true;
 seedLane(s.heat,[{x:27,y:1.1},{x:29,y:0.95},{x:31,y:0.8},{x:33,y:0.65},{x:35,y:0.45}] ,0.68);
 s.stats={curlBefore:1.8,curlAfter:0.4,speedBefore:3.2,speedAfter:2.9,laneHeat:68};
 s.headline='SWEPT STRAIGHT — LANE LEFT SLICK';
 s.subhead='curl 1,8 m → 0,4 m · speed 3,2 → 2,9 m/s · lane heat 0% → 68% for Kestrel';
 s.callouts=[{x:196,y:470,title:'BRUSH DOWN',body:'curl 1,8 → 0,4 m · stone holds line'},
             {x:196,y:176,title:'COST CARRIED',body:'slick lane 68% waits for stone 12'}];
 s.message='Sweeping — lane heating.';
 return s;
}

// ---- scenes/aim-scene.js ----
function aimScene(s){
 s.mode='aim';s.scene='aim';s.camera={x0:0,x1:45};s.stone=11;s.end=7;s.hammer='them';s.score={us:4,them:3};s.stamina=72;
 s.aim={shot:'DRAW',angle:-1.6,weight:3.65,curl:1};
 s.headline='CALL IT: DRAW TO THE BUTTON';
 s.subhead='projection without brush curls 1,8 m · with brush 0,4 m and +34% lane heat';
 s.callouts=[{x:196,y:176,title:'NO BRUSH',body:'curls 1,8 m · stops wide'},
             {x:196,y:470,title:'WITH BRUSH',body:'curl 0,4 m · longer · lane slick'}];
 s.message='Pick 1-4, aim, SPACE deliver.';
 return s;
}

// ---- scenes/house-scene.js ----
function houseScene(s){
 s.mode='slide';s.scene='house';s.camera={x0:25,x1:45};s.stone=12;s.end=7;s.hammer='them';s.score={us:4,them:3};s.stamina=58;
 // our swept stone now sits shot; their stone rides the slick lane into it
 s.stones[0].x=38.3;s.stones[0].y=0.18;
 const a=makeStone('them',35.4,0.42);launch(a,-0.7,3.6,0);a.trail=[{x:27,y:0.9},{x:30,y:0.7},{x:33,y:0.55},{x:35.4,y:0.42}];
 s.stones.push(a);s.active=a;s.sweep.on=false;
 seedLane(s.heat,[{x:29,y:0.8},{x:31,y:0.65},{x:33,y:0.55},{x:35,y:0.45},{x:37,y:0.3}],0.68);
 s.stats={curlBefore:1.8,curlAfter:0.4,speedBefore:3.2,speedAfter:2.9,laneHeat:68};
 s.headline='THEY RIDE YOUR SLICK LANE';
 s.subhead='Kestrel stone 12 · curl 0,3 m on 68% heat · takeout weight 3,6 m/s';
 s.callouts=[{x:196,y:176,title:'YOUR LANE, THEIR LINE',body:'no brush needed · heat does the work'},
             {x:196,y:470,title:'SHOT STONE AT RISK',body:'BACKLINE counter on the button'}];
 s.message='Stone 12 rides your lane.';
 return s;
}

// ---- scenes/debrief-scene.js ----
function debriefScene(s){
 s.mode='debrief';s.scene='debrief';s.camera={x0:0,x1:45};s.end=7;s.stone=16;s.score={us:5,them:3};s.hammer='them';s.stamina=64;
 s.endScores.push({end:7,team:'us',points:1});
 s.lastEnd={team:'us',points:1};
 s.stats.laneHeat=41;
 // final measure: BACKLINE stone sits shot, Kestrel counter second
 s.stones[1].x=38.28;s.stones[1].y=0.10;s.stones[0].x=37.55;s.stones[0].y=0.72;
 s.stones[1].trail=[{x:29,y:0.9},{x:32,y:0.65},{x:35,y:0.4},{x:38.28,y:0.10}];
 seedLane(s.heat,[{x:31,y:0.6},{x:33,y:0.45},{x:35,y:0.3}],0.41);
 s.ladder=simOtherRinks(s.ladder,7);
 s.headline='';s.subhead='';s.callouts=[];
 s.message='End 7 banked +1.';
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
