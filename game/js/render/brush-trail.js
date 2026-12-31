import {mapPt} from './projection-map.js';
export function drawTrail(ctx,stone){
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
