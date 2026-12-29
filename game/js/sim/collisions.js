import {SHEET} from '../core/constants.js';
export function collideAll(stones){
 let hit=null;
 for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
  const a=stones[i],b=stones[j];if(a.dead||b.dead)continue;
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=SHEET.stoneR*2.6;
  if(d>0&&d<min){
   const nx=dx/d,ny=dy/d,overlap=(min-d)/2;
   a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
   const rvx=b.vx-a.vx,rvy=b.vy-a.vy,rel=rvx*nx+rvy*ny;
   if(rel<0){const imp=-rel*0.92;a.vx-=imp*nx;a.vy-=imp*ny;b.vx+=imp*nx;b.vy+=imp*ny;
    a.moving=Math.hypot(a.vx,a.vy)>0.03;b.moving=Math.hypot(b.vx,b.vy)>0.03;
    hit={a,b,speed:Math.abs(rel)}}
  }
 }
 return hit;
}
