export class Bus{constructor(){this.map={}}on(k,f){(this.map[k]??=[]).push(f)}emit(k,v){(this.map[k]||[]).forEach(f=>f(v))}}
export const bus=new Bus();
