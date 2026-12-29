export const C={ink:'#0b2233',panel:'#0d2f42',panel2:'#123d55',line:'#2b6b82',ice:'#dceef2',ice2:'#bcd9e2',gold:'#ffd166',teal:'#12b5c9',red:'#e63946',amber:'#ffb703',white:'#f7fbfc',muted:'#9fc3cf',heat:'#ff8c42'};
export function rr(ctx,x,y,w,h,r=8){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
export function panel(ctx,x,y,w,h,fill=C.panel){rr(ctx,x,y,w,h,10);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=C.line;ctx.lineWidth=1;ctx.stroke()}
export function text(ctx,s,x,y,size=13,color=C.white,align='left',weight=700){ctx.fillStyle=color;ctx.font=`${weight} ${size}px Arial,Helvetica,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
