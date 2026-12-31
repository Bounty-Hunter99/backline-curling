import {TEAMS} from '../data/teams.js';import {mapPt,stoneR} from './projection-map.js';import {text} from './palette.js';
export function drawStone(ctx,s,label){
 const p=mapPt(s.x,s.y),r=stoneR(s.x)+3,t=TEAMS[s.team];
 ctx.beginPath();ctx.ellipse(p.x+3,p.y+r*0.72,r*0.95,r*0.34,0,0,7);ctx.fillStyle='rgba(20,50,70,0.28)';ctx.fill();
 const g=ctx.createRadialGradient(p.x-r*0.35,p.y-r*0.4,r*0.15,p.x,p.y,r);
 g.addColorStop(0,'#ffffff');g.addColorStop(0.45,'#c9d6dc');g.addColorStop(1,'#71868f');
 ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#43565f';ctx.lineWidth=1.6;ctx.stroke();
 // granite speckle on the running band
 for(let i=0;i<26;i++){const a=(i*2.399)+(s.x*3),rr=r*(0.68+((i*37)%29)/100);
  ctx.fillStyle=i%2?'rgba(40,60,70,0.35)':'rgba(255,255,255,0.5)';
  ctx.fillRect(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr,2,2)}
 ctx.beginPath();ctx.arc(p.x,p.y,r*0.66,0,7);ctx.fillStyle=t.color;ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,0.25)';ctx.lineWidth=1.4;ctx.stroke();
 const cg=ctx.createRadialGradient(p.x-r*0.2,p.y-r*0.25,2,p.x,p.y,r*0.5);
 cg.addColorStop(0,'#ffffff');cg.addColorStop(1,'#cfdde3');
 ctx.beginPath();ctx.arc(p.x,p.y,r*0.40,0,7);ctx.fillStyle=cg;ctx.fill();
 ctx.beginPath();ctx.ellipse(p.x-r*0.38,p.y-r*0.48,r*0.30,r*0.15,-0.6,0,7);
 ctx.fillStyle='rgba(255,255,255,0.75)';ctx.fill();
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(s.spin*0.7+(s.x*0.4));
 ctx.fillStyle='rgba(0,0,0,0.30)';ctx.fillRect(-r*0.42,-1,r*0.84,7);ctx.fillStyle=t.handle;ctx.beginPath();ctx.roundRect(-r*0.44,-4.5,r*0.88,8,4);ctx.fill();ctx.fillStyle='rgba(255,255,255,0.45)';ctx.fillRect(-r*0.40,-4,r*0.8,2.4);ctx.restore();
 if(label)text(ctx,label,p.x<270?p.x+30:p.x-54,p.y-r-12,10,t.dark,'center',900);
}
export function drawStones(ctx,state){state.stones.filter(s=>!s.dead).forEach((s,i)=>drawStone(ctx,s,s===state.active?'':''))}
