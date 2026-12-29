export function sweepEffect(stamina){return stamina>4?{curlCut:0.78,frictionCut:0.48,heatRate:0.55,staminaRate:9}:{curlCut:0,frictionCut:0,heatRate:0,staminaRate:0}}
export function curlBeforeAfter(base,sweeping,heat){return{before:base,after:+(base*(sweeping?0.22:1)*(1-0.48*heat)).toFixed(2)}}
