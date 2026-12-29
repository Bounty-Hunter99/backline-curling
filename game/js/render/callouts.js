import {panel,text,C} from './palette.js';
export function callout(ctx,x,y,title,body,color=C.gold){
 panel(ctx,x,y,228,52,'rgba(9,42,60,0.90)');
 ctx.fillStyle=color;ctx.fillRect(x,y,5,52);
 text(ctx,title,x+14,y+16,12,color,'left',900);
 text(ctx,body,x+14,y+36,11.5,C.white,'left',700);
}
export function drawCallouts(ctx,state){(state.callouts||[]).forEach(c=>callout(ctx,c.x,c.y,c.title,c.body,c.color))}
