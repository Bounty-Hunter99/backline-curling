import {SHEET} from '../core/constants.js';
import {heatAt} from './lane-heat.js';
import {rand} from '../core/rng.js';
export function chooseAiShot(state){
 const live=state.stones.filter(s=>!s.dead&&!s.moving);
 const ours=live.filter(s=>s.team==='us').sort((a,b)=>Math.hypot(a.x-SHEET.teeX,a.y)-Math.hypot(b.x-SHEET.teeX,b.y))[0];
 const heat=heatAt(state.heat,34,0);
 if(ours&&Math.hypot(ours.x-SHEET.teeX,ours.y)<1.1&&state.stone>8)
  return{shot:'PEEL',angle:Math.atan2(ours.y,ours.x-SHEET.hackX)*180/Math.PI+rand(-0.25,0.25),weight:4.9,curl:0,sweep:true,usesLane:heat>0.25};
 return{shot:'DRAW',angle:rand(-1.1,1.1)*(heat>0.25?0.45:1),weight:3.65+rand(-0.08,0.08),curl:heat>0.25?0:1,sweep:heat<0.2,usesLane:heat>0.25};
}
