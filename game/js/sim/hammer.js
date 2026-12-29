import {other} from '../data/teams.js';
export function nextHammer(current,scoringTeam){return scoringTeam?other(scoringTeam):current}
export function throwerFor(state){const hammerLast=state.stone%2===0;return hammerLast?state.hammer:other(state.hammer)}
