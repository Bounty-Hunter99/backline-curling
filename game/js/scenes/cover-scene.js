import {makeStone,launch} from '../sim/stone-physics.js';import {seedLane} from '../sim/lane-heat.js';
export function coverScene(s){
 s.mode='slide';s.scene='cover';s.camera={x0:21,x1:45};s.stone=11;s.end=7;s.hammer='them';s.score={us:4,them:3};s.stamina=58;
 const a=makeStone('us',33.6,0.55);launch(a,-1.2,2.9,1);a.trail=[{x:24,y:1.5},{x:27,y:1.15},{x:30,y:0.85},{x:33.6,y:0.55}];
 s.stones.push(a);s.active=a;s.sweep.on=true;
 seedLane(s.heat,[{x:27,y:1.1},{x:29,y:0.95},{x:31,y:0.8},{x:33,y:0.65},{x:35,y:0.45}] ,0.68);
 s.stats={curlBefore:1.8,curlAfter:0.4,speedBefore:3.2,speedAfter:2.9,laneHeat:68};
 s.headline='SWEPT STRAIGHT — LANE LEFT SLICK';
 s.subhead='curl 1,8 m → 0,4 m · speed 3,2 → 2,9 m/s · lane heat 0% → 68% for Kestrel';
 s.callouts=[{x:196,y:470,title:'BRUSH DOWN',body:'curl 1,8 → 0,4 m · stone holds line'},
             {x:196,y:176,title:'COST CARRIED',body:'slick lane 68% waits for stone 12'}];
 s.message='Sweeping — lane heating.';
 return s;
}
