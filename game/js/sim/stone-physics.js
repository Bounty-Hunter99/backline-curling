import {SHEET,clamp} from '../core/constants.js';
import {heatAt,addHeat} from './lane-heat.js';
export function makeStone(team,x,y){return{team,x,y,vx:0,vy:0,spin:1,moving:false,active:false,dead:false,trail:[]}}
export function launch(stone,angleDeg,weight,curl){const a=angleDeg*Math.PI/180;stone.vx=Math.cos(a)*weight;stone.vy=Math.sin(a)*weight;stone.spin=curl;stone.moving=true;stone.active=true;stone.trail=[{x:stone.x,y:stone.y}]}
export function stepStone(s,grid,dt,sweeping){
 if(!s.moving)return 0;
 const heat=heatAt(grid,s.x,s.y);
 const speed=Math.hypot(s.vx,s.vy);
 if(speed<=0.02){s.moving=false;s.vx=s.vy=0;return heat}
 // sweeping + a polished lane both cut friction and kill curl: the verb.
 const friction=0.205*(1-0.18*heat)*(sweeping?0.88:1);
 const curlAccel=s.spin*0.045*clamp(speed/3,0.25,1.15)*(1-0.48*heat)*(sweeping?0.22:1);
 const px=-s.vy/speed,py=s.vx/speed;
 s.vx+=px*curlAccel*dt;s.vy+=py*curlAccel*dt;
 const ns=Math.max(0,speed-friction*dt),k=ns/(Math.hypot(s.vx,s.vy)||1);
 s.vx*=k;s.vy*=k;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(sweeping)addHeat(grid,s.x,s.y,dt*0.55);
 if(s.trail.length===0||Math.hypot(s.x-s.trail.at(-1).x,s.y-s.trail.at(-1).y)>0.35)s.trail.push({x:s.x,y:s.y});
 if(Math.abs(s.y)>SHEET.width/2||s.x>SHEET.backX+0.6||s.x<0.4){s.dead=true;s.moving=false}
 if(ns<=0.02){s.moving=false;s.vx=s.vy=0}
 return heat;
}
export function simulatePath(x,y,angleDeg,weight,curl,grid,sweeping,sweepUntilX=1e9){
 const s=makeStone('us',x,y);launch(s,angleDeg,weight,curl);
 const g=grid.slice();let t=0;const pts=[{x,y}];
 while(s.moving&&t<30){stepStone(s,g,1/30,sweeping&&s.x<sweepUntilX);t+=1/30;if(pts.length===0||Math.hypot(s.x-pts.at(-1).x,s.y-pts.at(-1).y)>0.7)pts.push({x:s.x,y:s.y})}
 return{pts,end:{x:s.x,y:s.y},time:t,dead:s.dead};
}
