import {SHEET} from '../core/constants.js';
export function measureShot(stones){
 const live=stones.filter(s=>!s.dead).map(s=>({team:s.team,d:Math.hypot(s.x-SHEET.teeX,s.y)})).sort((a,b)=>a.d-b.d);
 return live[0]?{team:live[0].team,cm:Math.round(live[0].d*100)}:null;
}
