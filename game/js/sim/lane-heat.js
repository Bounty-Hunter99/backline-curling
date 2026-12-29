import {clamp} from '../core/constants.js';
export const HEAT_COLS=30,HEAT_ROWS=9;
export function makeHeat(){return Array.from({length:HEAT_COLS*HEAT_ROWS},()=>0)}
export function heatIndex(x,y){const c=clamp(Math.floor(x/45*HEAT_COLS),0,HEAT_COLS-1);const r=clamp(Math.floor((y+2.4)/4.8*HEAT_ROWS),0,HEAT_ROWS-1);return r*HEAT_COLS+c}
export function heatAt(grid,x,y){return grid[heatIndex(x,y)]||0}
export function addHeat(grid,x,y,amt){const i=heatIndex(x,y);grid[i]=clamp(grid[i]+amt,0,1);return grid[i]}
export function decayHeat(grid,dt){for(let i=0;i<grid.length;i++)grid[i]=Math.max(0,grid[i]-dt*0.004)}
export function laneHeatAvg(grid){const s=grid.filter(v=>v>0.05);return s.length?s.reduce((a,b)=>a+b,0)/s.length:0}
export function seedLane(grid,pts,amt=0.55){pts.forEach(p=>addHeat(grid,p.x,p.y,amt))}
