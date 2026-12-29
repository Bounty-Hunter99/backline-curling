import {text,C} from './palette.js';import {VENUE} from '../data/venue.js';
// Rink boards with segmented ad panels above and below the sheet.
export function drawBoards(ctx){
 const ads=[['BACKLINE','#0a3d52',C.gold],['SWEEP IT STRAIGHT','#123d55',C.white],
  ['LEAVE THE LANE SLICK','#0a3d52',C.heat],['8 RINKS · 10 ENDS','#123d55',C.white],
  ['1.280 STONES','#0a3d52',C.gold]];
 ads.forEach(([label,bg,fg],i)=>{
  const x=166+i*177.2;
  ctx.fillStyle=bg;ctx.fillRect(x,82,177.2,24);
  ctx.strokeStyle='rgba(80,150,175,0.5)';ctx.lineWidth=1;ctx.strokeRect(x,82,177.2,24);
  text(ctx,label,x+88.6,94,12,fg,'center',900);
 });
 ctx.fillStyle='#0a3d52';ctx.fillRect(166,594,886,28);
 ctx.strokeStyle='rgba(80,150,175,0.5)';ctx.strokeRect(166,594,886,28);
 text(ctx,VENUE.arena+'  ·  ICE REPORT LIVE  ·  LANE HEAT CARRIES TO THE NEXT STONE  ·  HAMMER LAST',
  609,608,11,C.muted,'center',800);
}
