import {SHEET} from '../core/constants.js';
export function scoreEnd(stones){
 const live=stones.filter(s=>!s.dead&&Math.hypot(s.x-SHEET.teeX,s.y)<=SHEET.houseR+0.15)
  .map(s=>({team:s.team,d:Math.hypot(s.x-SHEET.teeX,s.y)})).sort((a,b)=>a.d-b.d);
 if(!live.length)return{team:null,points:0,counted:[]};
 const team=live[0].team;let points=0;const counted=[];
 for(const s of live){if(s.team!==team)break;points++;counted.push(s)}
 return{team,points,counted};
}
export function shotStone(stones){const live=stones.filter(s=>!s.dead).sort((a,b)=>Math.hypot(a.x-SHEET.teeX,a.y)-Math.hypot(b.x-SHEET.teeX,b.y));return live[0]||null}
