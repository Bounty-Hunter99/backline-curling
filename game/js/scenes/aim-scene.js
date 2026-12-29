export function aimScene(s){
 s.mode='aim';s.scene='aim';s.camera={x0:0,x1:45};s.stone=11;s.end=7;s.hammer='them';s.score={us:4,them:3};s.stamina=72;
 s.aim={shot:'DRAW',angle:-1.6,weight:3.65,curl:1};
 s.headline='CALL IT: DRAW TO THE BUTTON';
 s.subhead='projection without brush curls 1,8 m · with brush 0,4 m and +34% lane heat';
 s.callouts=[{x:196,y:176,title:'NO BRUSH',body:'curls 1,8 m · stops wide'},
             {x:196,y:470,title:'WITH BRUSH',body:'curl 0,4 m · longer · lane slick'}];
 s.message='Pick 1-4, aim, SPACE deliver.';
 return s;
}
