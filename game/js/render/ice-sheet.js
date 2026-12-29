import {SHEET} from '../core/constants.js';import {mapPt,mapX,SHEET_PX} from './projection-map.js';import {mulberry} from '../core/rng.js';import {text} from './palette.js';
function pill(ctx,label,x,y,col){
 ctx.font='800 10px Arial';const w=ctx.measureText(label).width+14;
 ctx.fillStyle='rgba(247,251,252,0.92)';ctx.beginPath();ctx.roundRect(x-w/2,y-9,w,18,9);ctx.fill();
 ctx.strokeStyle=col;ctx.lineWidth=1;ctx.stroke();
 text(ctx,label,x,y+0.5,10,col,'center',800);
}
export function drawSheet(ctx,state){
 const {x0,x1,yTop,yBot}=SHEET_PX,cy=(yTop+yBot)/2;
 // boards shadow + sheet body: plain horizontal rectangle, top-down
 ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(x0-4,yTop+6,x1-x0+8,yBot-yTop);
 const g=ctx.createLinearGradient(x0,yTop,x0,yBot);
 g.addColorStop(0,'#eef7f9');g.addColorStop(0.5,'#dceef3');g.addColorStop(1,'#c9e2ea');
 ctx.fillStyle=g;ctx.fillRect(x0,yTop,x1-x0,yBot-yTop);
 ctx.strokeStyle='#5f96a8';ctx.lineWidth=3;ctx.strokeRect(x0,yTop,x1-x0,yBot-yTop);
 ctx.save();ctx.beginPath();ctx.rect(x0,yTop,x1-x0,yBot-yTop);ctx.clip();
 // pebble texture: dense speckle + skate scratches, centre stays clean
 const r=mulberry(1234);
 for(let i=0;i<3200;i++){const px=x0+r()*(x1-x0),py=yTop+r()*(yBot-yTop);
  ctx.fillStyle=r()<0.5?'rgba(255,255,255,0.55)':'rgba(110,160,180,0.28)';
  ctx.fillRect(px,py,1.7,1.7)}
 ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.lineWidth=1;
 for(let i=0;i<46;i++){const px=x0+r()*(x1-x0),py=yTop+r()*(yBot-yTop),a=r()*6.28,l=18+r()*46;
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l*0.3);ctx.stroke()}
 // sheen bands diagonal
 for(let i=0;i<6;i++){ctx.fillStyle=i%2?'rgba(120,180,200,0.08)':'rgba(255,255,255,0.10)';
  ctx.beginPath();const bx=x0+i*160;ctx.moveTo(bx,yBot);ctx.lineTo(bx+90,yTop);ctx.lineTo(bx+170,yTop);ctx.lineTo(bx+80,yBot);ctx.fill()}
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
