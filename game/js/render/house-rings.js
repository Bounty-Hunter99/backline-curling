import {SHEET} from '../core/constants.js';import {mapPt,pxPerM} from './projection-map.js';import {text} from './palette.js';
export function drawHouse(ctx){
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
