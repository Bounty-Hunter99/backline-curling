import {mapPt} from './projection-map.js';
export function drawTrail(ctx,stone){
 if(!stone.trail||stone.trail.length<2)return;
 ctx.beginPath();stone.trail.forEach((p,i)=>{const q=mapPt(p.x,p.y);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});
 ctx.strokeStyle=stone.team==='us'?'rgba(18,181,201,0.75)':'rgba(230,57,70,0.65)';ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,0.85)';ctx.lineWidth=2;ctx.stroke();
}
