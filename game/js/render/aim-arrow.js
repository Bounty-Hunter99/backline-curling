import {mapPt} from './projection-map.js';import {SHEET} from '../core/constants.js';
export function drawAim(ctx,state){
 if(state.mode!=='aim')return;
 const a=mapPt(SHEET.hackX,0),ang=state.aim.angle*Math.PI/180;
 const b=mapPt(SHEET.hackX+Math.cos(ang)*7,Math.sin(ang)*7);
 ctx.strokeStyle='#ffd166';ctx.lineWidth=4;ctx.setLineDash([10,7]);
 ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.arc(a.x,a.y,17,0,7);ctx.strokeStyle='#ffd166';ctx.lineWidth=3;ctx.stroke();
}
