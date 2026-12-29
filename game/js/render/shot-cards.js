import {panel,text,C,rr} from './palette.js';import {SHOTS,SHOT_ORDER} from '../data/shots.js';
export function drawShotCards(ctx,state,hits){
 panel(ctx,1074,60,198,430);
 text(ctx,'CALLED SHOTS',1173,80,13,C.gold,'center',900);
 text(ctx,'cost: stamina + lane heat',1173,98,10,C.muted,'center',700);
 SHOT_ORDER.forEach((id,i)=>{
  const s=SHOTS[id],x=1084,y=112+i*82,w=178,h=72,sel=state.aim.shot===id;
  rr(ctx,x,y,w,h,9);ctx.fillStyle=sel?'#14506b':'#102f45';ctx.fill();
  ctx.strokeStyle=sel?C.gold:C.line;ctx.lineWidth=sel?3:1;ctx.stroke();
  hits.push({x,y,w,h,action:'shot',id});
  text(ctx,`${s.key}  ${s.name}`,x+12,y+17,15,sel?C.gold:C.white,'left',900);
  text(ctx,s.desc,x+12,y+37,11,C.muted,'left',700);
  text(ctx,`stam ${s.stamina} · heat +${Math.round(s.heat*100)}%`,x+12,y+56,11,C.heat,'left',800);
 });
 text(ctx,'Sweep now, pay later:',1173,452,10.5,C.muted,'center',700);
 text(ctx,'they inherit the slick lane',1173,470,10.5,C.gold,'center',800);
}
