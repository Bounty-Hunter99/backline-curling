import {panel,text,C} from './palette.js';
export function drawLadder(ctx,state,x=1074,y=498,w=198,h=148){
 panel(ctx,x,y,w,h);text(ctx,'8-RINK LADDER',x+w/2,y+16,11,C.gold,'center',900);
 state.ladder.slice(0,8).forEach((r,i)=>{
  const yy=y+36+i*13.5,me=r.name==='BACKLINE';
  text(ctx,`${i+1}. ${r.name}`,x+10,yy,10,me?C.gold:C.white,'left',me?900:700);
  text(ctx,`${r.w}-${r.l} · ${r.pts}pt`,x+w-10,yy,10,C.muted,'right',800)});
}
