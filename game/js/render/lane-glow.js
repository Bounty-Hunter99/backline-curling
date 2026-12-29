import {HEAT_COLS,HEAT_ROWS} from '../sim/lane-heat.js';import {mapPt} from './projection-map.js';import {text,C} from './palette.js';
export function drawLaneGlow(ctx,state){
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
