import {panel,text,C} from './palette.js';import {SHEET} from '../core/constants.js';import {TEAMS} from '../data/teams.js';import {measureShot} from '../sim/measure.js';
export function drawMinimap(ctx,state){
 const x=8,y=498,w=136,h=148;panel(ctx,x,y,w,h);
 text(ctx,'HOUSE ZOOM',x+w/2,y+16,11,C.gold,'center',900);
 const cx=x+w/2,cy=y+84;
 [[52,'#2b6cb0'],[35,'#f7fbfc'],[18,'#c0392b'],[5,'#f7fbfc']].forEach(([r,col])=>{ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=col;ctx.fill()});
 state.stones.filter(s=>!s.dead).forEach(s=>{
  const px=cx+(s.x-SHEET.teeX)*24,py=cy+s.y*24;
  if(px<x+6||px>x+w-6||py<y+28||py>y+h-6)return;
  ctx.beginPath();ctx.arc(px,py,5,0,7);ctx.fillStyle=TEAMS[s.team].handle;ctx.fill();ctx.strokeStyle='#fff';ctx.stroke()});
 const m=measureShot(state.stones);text(ctx,m?`shot: ${TEAMS[m.team].short} ${m.cm} cm`:'no shot stone',cx,y+h-12,9.5,C.muted,'center',700);
}
