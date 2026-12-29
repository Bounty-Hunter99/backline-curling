export const SHEET={length:45,width:4.8,hackX:2.2,nearHogX:10.4,farHogX:33.2,teeX:38.4,backX:40.3,houseR:1.83,stoneR:0.145};
export const MATCH={ends:10,stonesPerEnd:16,rinks:8,calledShots:4};
export const VIEW={w:1280,h:720,top:52,bottom:66,left:152,right:214};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
