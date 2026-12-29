import {VIEW} from '../core/constants.js';
// True top-down recompose (v7): the sheet is a horizontal rectangle and
// the house is a real circle. A curling sheet is 45 m x 4.8 m, so a
// linear map either makes the house a vertical ellipse (old bug: x
// 20 px/m vs y 66 px/m) or shrinks the sheet to a thin strip. Instead
// x is compressed through the empty mid-sheet and expanded at the
// house end until the x scale at the tee equals the y scale
// (194/2.4 = 80,8 px/m), so rings, stones and figures are round and
// upright while the whole sheet still fits between the HUD panels.
export const SHEET_PX={x0:166,x1:1052,yTop:158,yBot:546};
const KNOTS=[[0,166],[2.2,205],[10.4,315],[20,430],[25,495],[33.2,635],[36,745],[38.4,880],[40.3,1033],[45,1052]];
let cam={x0:0,x1:45};
export function setCamera(c){cam=c&&c.x1>c.x0?c:{x0:0,x1:45}}
export function camera(){return cam}
export function mapX(x){
 if(x<=KNOTS[0][0])return KNOTS[0][1];
 for(let i=1;i<KNOTS.length;i++){const[a,ax]=KNOTS[i-1],[b,bx]=KNOTS[i];
  if(x<=b)return ax+(bx-ax)*(x-a)/(b-a)}
 return SHEET_PX.x1}
export function halfH(){return (SHEET_PX.yBot-SHEET_PX.yTop)/2}
export function mapY(x,y){const cy=(SHEET_PX.yTop+SHEET_PX.yBot)/2;return cy+y*(halfH()/2.4)}
export function mapPt(x,y){return{x:mapX(x),y:mapY(x,y)}}
export function pxPerM(){return halfH()/2.4}
export function stoneR(){return 17}
