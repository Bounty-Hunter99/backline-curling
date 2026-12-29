export function drawVenueLights(ctx,time){
 for(let i=0;i<9;i++){const x=220+i*105;
  const g=ctx.createRadialGradient(x,86,2,x,86,54);
  g.addColorStop(0,`rgba(255,225,160,${0.20+0.05*Math.sin(time*2+i)})`);g.addColorStop(1,'rgba(255,225,160,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,86,54,0,7);ctx.fill();
  ctx.fillStyle='#ffe9b0';ctx.beginPath();ctx.arc(x,84,3,0,7);ctx.fill()}
}
