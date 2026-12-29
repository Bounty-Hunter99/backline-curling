import {text,C,panel} from './palette.js';
export function drawHeadline(ctx,state){
 if(!state.headline)return;
 panel(ctx,330,104,620,54,'rgba(9,42,60,0.90)');
 text(ctx,state.headline,640,122,26,C.gold,'center',900);
 if(state.subhead)text(ctx,state.subhead,640,146,12.5,C.white,'center',700);
}
