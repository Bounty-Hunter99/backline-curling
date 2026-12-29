export const len=(x,y)=>Math.hypot(x,y);
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const norm=(x,y)=>{const l=len(x,y)||1;return{x:x/l,y:y/l}};
