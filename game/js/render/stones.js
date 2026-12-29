import {TEAMS} from '../data/teams.js';import {mapPt,stoneR} from './projection-map.js';import {text} from './palette.js';
export function drawStone(ctx,s,label){
 const p=mapPt(s.x,s.y),r=stoneR(s.x),t=TEAMS[s.team];
 ctx.beginPath();ctx.ellipse(p.x+3,p.y+r*0.72,r*0.95,r*0.34,0,0,7);ctx.fillStyle='rgba(20,50,70,0.28)';ctx.fill();
 const g=ctx.createRadialGradient(p.x-r*0.35,p.y-r*0.4,r*0.15,p.x,p.y,r);
 g.addColorStop(0,'#ffffff');g.addColorStop(0.45,'#c9d6dc');g.addColorStop(1,'#71868f');
 ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#43565f';ctx.lineWidth=1.6;ctx.stroke();
 ctx.beginPath();ctx.arc(p.x,p.y,r*0.62,0,7);ctx.fillStyle=t.color;ctx.fill();
 ctx.beginPath();ctx.arc(p.x,p.y,r*0.34,0,7);ctx.fillStyle='#eef5f7';ctx.fill();
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(s.spin*0.7+(s.x*0.4));
 ctx.fillStyle=t.handle;ctx.fillRect(-r*0.42,-3,r*0.84,6);ctx.restore();
 if(label)text(ctx,label,p.x<270?p.x+30:p.x-54,p.y-r-12,10,t.dark,'center',900);
}
export function drawStones(ctx,state){state.stones.filter(s=>!s.dead).forEach((s,i)=>drawStone(ctx,s,s===state.active?'':''))}
