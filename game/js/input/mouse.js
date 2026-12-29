export function bindMouse(canvas,handler){
 const pos=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}};
 canvas.addEventListener('pointerdown',e=>handler('down',pos(e)));
 canvas.addEventListener('pointerup',e=>handler('up',pos(e)));
 canvas.addEventListener('pointermove',e=>handler('move',pos(e)));
}
