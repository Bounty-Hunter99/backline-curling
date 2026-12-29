import {scoreEnd} from './scoring.js';import {nextHammer} from './hammer.js';import {makeHeat} from './lane-heat.js';
export function finishEnd(state){
 const r=scoreEnd(state.stones);
 if(r.team)state.score[r.team]+=r.points;
 state.endScores.push({end:state.end,team:r.team,points:r.points});
 state.lastEnd=r;state.hammer=nextHammer(state.hammer,r.team);state.mode='debrief';
 return r;
}
export function startNextEnd(state){state.end++;state.stone=1;state.stones=[];state.active=null;state.heat=makeHeat();state.mode='aim';state.headline='';state.stamina=Math.min(100,state.stamina+26)}
