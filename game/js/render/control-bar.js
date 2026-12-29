import {panel,text,C} from './palette.js';import {f1,f2} from '../core/format.js';
function gauge(ctx,x,y,w,label,val,max,color){
 text(ctx,label,x,y-12,10,C.muted,'left',800);
 ctx.fillStyle='#173f57';ctx.fillRect(x,y,w,12);ctx.fillStyle=color;ctx.fillRect(x,y,w*Math.max(0,Math.min(1,val/max)),12);
}
export function drawControls(ctx,state){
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
