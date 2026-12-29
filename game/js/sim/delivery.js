import {SHEET} from '../core/constants.js';import {makeStone,launch} from './stone-physics.js';
export function deliver(state,team,aim){const s=makeStone(team,SHEET.hackX,0);launch(s,aim.angle,aim.weight,aim.curl);state.stones.push(s);state.active=s;state.mode='slide';state.deliveryT=0;return s}
