import {mapPt} from './projection-map.js';import {text} from './palette.js';import {stopLabel} from '../sim/projection.js';
// Projection with its label pill pinned beside the correct line:
// no-brush curls wide and stops short-wide, with-brush runs straighter
// and longer to the button. Label position is passed by the caller so
// pills never sit on the house or a stone.
export function drawProjection(ctx,proj,color,label,labelX,labelY){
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
