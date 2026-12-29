let ac=null;
export function beep(freq=440,dur=0.08,type='sine',gain=0.04){try{ac??=new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+dur);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}catch{}}
export const clickStone=()=>beep(180,0.12,'triangle',0.08);
export const sweepNoise=()=>beep(900,0.05,'sawtooth',0.012);
