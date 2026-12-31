import {TEAMS} from '../data/teams.js';import {mapPt} from './projection-map.js';
// Upright top-down-broadcast figure: feet planted on the ice (shadow
// under shoes), jacket torso, head+cap, both arms down the brush shaft
// to a brush head that touches the lane in front of the stone.
function figure(ctx,x,y,team,flip,phase,brushDx,brushDy){
 ctx.save();ctx.translate(x,y+40);ctx.scale(1.28,1.28);ctx.translate(-x,-(y+40));
 const t=TEAMS[team],bob=Math.sin(phase)*1.6;
 // ground shadow under feet
 ctx.beginPath();ctx.ellipse(x,y+40,20,6,0,0,7);ctx.fillStyle='rgba(20,50,70,0.30)';ctx.fill();
 // legs: trousers + shoes, feet flat on sheet
 ctx.strokeStyle='#22313c';ctx.lineWidth=7;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x-3,y+12);ctx.lineTo(x-10*flip,y+37);
 ctx.moveTo(x+4,y+12);ctx.lineTo(x+13*flip,y+37);ctx.stroke();
 ctx.fillStyle='#101c24';
 ctx.beginPath();ctx.ellipse(x-12*flip,y+40,8,3.6,0,0,7);ctx.fill();
 ctx.beginPath();ctx.ellipse(x+15*flip,y+40,8,3.6,0,0,7);ctx.fill();
 // torso jacket, tapered, leaning into the sweep
 ctx.beginPath();
 ctx.moveTo(x-11,y-14+bob);ctx.lineTo(x+12,y-16+bob);ctx.lineTo(x+8,y+15);ctx.lineTo(x-7,y+15);ctx.closePath();
 ctx.fillStyle=t.color;ctx.fill();ctx.strokeStyle=t.dark;ctx.lineWidth=1.6;ctx.stroke();
 ctx.fillStyle=t.accent;ctx.fillRect(x-10,y+6,19,4);
 // head + cap
 ctx.beginPath();ctx.arc(x+2*flip,y-26+bob,9,0,7);ctx.fillStyle='#e8b48c';ctx.fill();
 ctx.strokeStyle='rgba(90,50,20,0.5)';ctx.lineWidth=1;ctx.stroke();
 ctx.beginPath();ctx.arc(x+2*flip,y-29+bob,9,Math.PI,0);ctx.fillStyle=t.dark;ctx.fill();
 ctx.fillRect(x+2*flip+(flip>0?2:-14),y-30+bob,12,3.4);
 // arms to brush shaft
 const bx=x+brushDx,by=y+brushDy;
 ctx.strokeStyle=t.dark;ctx.lineWidth=5.5;
 ctx.beginPath();ctx.moveTo(x+8*flip,y-10+bob);ctx.lineTo(x+brushDx*0.45,y+8);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+6*flip,y-4+bob);ctx.lineTo(x+brushDx*0.72,y+brushDy*0.72);ctx.stroke();
 // brush shaft + head on the ice
 ctx.strokeStyle='#8a5a2b';ctx.lineWidth=3.4;
 ctx.beginPath();ctx.moveTo(x+brushDx*0.3,y+2);ctx.lineTo(bx,by);ctx.stroke();
 ctx.save();ctx.translate(bx,by);ctx.rotate(0.5*flip);
 ctx.fillStyle='rgba(20,50,70,0.25)';ctx.fillRect(-15,3,30,5);
 ctx.fillStyle=t.accent;ctx.fillRect(-15,-4,30,8);
 ctx.fillStyle='#f7fbfc';ctx.fillRect(-15,2,30,2.4);ctx.restore();ctx.restore();
}
export function drawSweepers(ctx,state){
 const s=state.active;if(!s||s.dead)return;
 const p=mapPt(s.x,s.y),ph=state.time*14;
 // lead sweeper ahead-right, brush down on the lane in front of stone
 figure(ctx,p.x+52,p.y-72,s.team,1,ph,-20,100);
 // second sweeper behind-left, brush on the lane beside the stone
 figure(ctx,p.x-72,p.y+52,s.team,1,ph+2,44,-6);
}
export function drawHouseSkips(ctx,state){
 // skips stand inside the back corners, clear of the house rings
 figure(ctx,1012,196,'them',-1,1,-26,38);
 figure(ctx,1012,498,'us',-1,3,-26,38);
}
