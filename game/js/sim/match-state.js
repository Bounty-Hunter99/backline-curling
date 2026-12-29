import {makeHeat,seedLane} from './lane-heat.js';import {makeLadder} from './tournament.js';import {makeStone} from './stone-physics.js';
export function baseStones(){
 const defs=[['them',38.05,0.30],['us',38.80,-0.48],['them',37.15,0.85],['us',37.60,-1.05],['them',35.4,-0.30],['us',39.25,0.62],['them',34.3,0.48],['us',36.1,1.25],['them',31.8,-0.62],['us',29.6,0.88]];
 return defs.map(([t,x,y])=>makeStone(t,x,y));
}
export function newMatch(){
 const heat=makeHeat();
 seedLane(heat,[{x:30,y:0.2},{x:32,y:0.1},{x:34,y:0},{x:36,y:-0.1}],0.35);
 return{mode:'aim',end:7,stone:11,hammer:'us',score:{us:4,them:3},
  endScores:[{end:1,team:'us',points:2},{end:2,team:'them',points:1},{end:3,team:'us',points:1},{end:4,team:'them',points:2},{end:5,team:'us',points:1},{end:6,team:null,points:0}],
  stones:baseStones(),active:null,heat,stamina:72,
  aim:{shot:'DRAW',angle:-1.6,weight:3.65,curl:1},
  sweep:{on:false},time:0,deliveryT:0,headline:'',subhead:'',callouts:[],message:'Call the shot, then sweep it straight.',
  stats:{curlBefore:1.8,curlAfter:0.4,speedBefore:3.2,speedAfter:2.9,laneHeat:34},
  ladder:makeLadder(),camera:{x0:0,x1:45},lastEnd:null,aiPlan:null,aiTimer:0,scene:'live'};
}
