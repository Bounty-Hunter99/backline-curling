import {panel,text,C} from './palette.js';import {TEAMS} from '../data/teams.js';import {throwerFor} from '../sim/hammer.js';
export function drawTop(ctx,state){
 ctx.fillStyle='#081f30';ctx.fillRect(0,0,1280,52);
 text(ctx,'BACKLINE',18,26,24,C.gold,'left',900);
 text(ctx,'sweep it straight · leave the lane slick',150,27,12,C.muted,'left',700);
 // scorebug centre
 panel(ctx,452,6,376,40,'#0d2f42');
 text(ctx,`${TEAMS.us.short}  ${state.score.us}`,545,26,19,C.teal,'center',900);
 text(ctx,'—',640,26,18,C.muted,'center',900);
 text(ctx,`${state.score.them}  ${TEAMS.them.short}`,735,26,19,'#ff8fa3','center',900);
 text(ctx,`END ${state.end}/10`,880,18,14,C.white,'left',900);
 text(ctx,`STONE ${state.stone}/16`,880,38,12,C.muted,'left',800);
 const ham=TEAMS[state.hammer];
 text(ctx,`HAMMER ${ham.short}`,1010,18,14,C.gold,'left',900);
 text(ctx,`THROW ${TEAMS[throwerFor(state)].short}`,1010,38,12,C.muted,'left',800);
 text(ctx,'RINK 1/8',1190,26,13,C.white,'center',900);
}
