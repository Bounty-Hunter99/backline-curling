import {simulatePath} from './stone-physics.js';
import {SHEET} from '../core/constants.js';
export function project(state,sweeping){return simulatePath(SHEET.hackX,0,state.aim.angle,state.aim.weight,state.aim.curl,state.heat,sweeping,31)}
export function stopLabel(p){const d=Math.hypot(p.end.x-SHEET.teeX,p.end.y);return d<0.45?'BUTTON':d<SHEET.houseR?'IN HOUSE':Math.abs(p.end.y)>SHEET.houseR?'WIDE':p.end.x<SHEET.farHogX?'SHORT':'THROUGH'}
