import {mulberry} from '../core/rng.js';
// Layered crowd: 3 rows of heads+shoulders top and bottom, darker
// behind, so the hall reads deep instead of confetti dots.
export function drawCrowd(ctx){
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
export function drawAdjacentRinks(ctx){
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
