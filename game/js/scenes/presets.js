import {newMatch} from '../sim/match-state.js';
import {coverScene} from './cover-scene.js';import {aimScene} from './aim-scene.js';
import {houseScene} from './house-scene.js';import {debriefScene} from './debrief-scene.js';
export function preset(name){
 const s=newMatch();
 if(name==='cover')return coverScene(s);
 if(name==='aim')return aimScene(s);
 if(name==='house')return houseScene(s);
 if(name==='debrief')return debriefScene(s);
 return s;
}
