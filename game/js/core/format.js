export const f1=v=>(Math.round(v*10)/10).toFixed(1);
export const f2=v=>(Math.round(v*100)/100).toFixed(2);
export const pct=v=>Math.round(v*100)+'%';
export const signed=v=>(v>0?'+':'')+v;
