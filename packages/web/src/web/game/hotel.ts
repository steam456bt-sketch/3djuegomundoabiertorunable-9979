import * as T from 'three';
import {faro,hotel} from './faro';

const suites=[
 ['Coral',0xd27368,0xf1bca3],['Marea',0x58a7a6,0xaad7d0],['Duna',0xd6a05b,0xe2cda7],['Jacaranda',0x8d71af,0xd4b7cf],
 ['Nácar',0xe4cbb8,0xf3eee1],['Esmeralda',0x528969,0xb2cf91],['Aurora',0xd589a0,0x997eb0],['Cobalto',0x507eba,0xa2c1de],
 ['Olivo',0x83965a,0xd1c78f],['Luna',0x787aa0,0xaab0ca],['Cobre',0xb5744e,0xe9b987],['Salvia',0x8caa98,0xcfe0ba],
 ['Niebla',0x879ba0,0xb9d1d2],['Azafrán',0xd5a24a,0xf3d489],['Laguna',0x5297af,0xb9d9d5],['Violeta',0xa072b7,0xe2c1d2],
 ['Faro',0xcf674f,0xecd8b8],['Obsidiana',0x585a73,0xb6a7a5],['Horizonte',0xc58976,0xdbbd9a],['Cielo',0x5c9ccf,0xa9dfee],
] as const;
export const hotelRooms=(floor:number)=>floor>=1&&floor<=10?suites.slice((floor-1)*2,floor*2):[];
export const elevator={x:0,z:-8.15};
export const roofLift={x:hotel.x,z:hotel.z+3.7};
export const roofChest={x:hotel.x-11,z:hotel.z-12};
export const roofHeight=faro.y+hotel.roof+.50;
export function makeHotelFloor(floor:number){
 const scene=new T.Scene(),group=new T.Group();scene.background=new T.Color(0x192430);scene.add(group,new T.HemisphereLight(0xfff0cf,0x758daf,2.25));
 const light=new T.DirectionalLight(0xffefdc,2.2);light.position.set(-5,13,9);scene.add(light);
 const geometry=new T.BoxGeometry(1,1,1), colors=new Map<number,T.MeshLambertMaterial>();
 const solids:{x:number;z:number;w:number;d:number}[]=[];
 const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,solid=false)=>{let m=colors.get(c);if(!m){m=new T.MeshLambertMaterial({color:c});colors.set(c,m)}const model=new T.Mesh(geometry,m);model.position.set(x,y,z);model.scale.set(w,h,d);group.add(model);if(solid)solids.push({x,z,w,d});return model;};
 const ink=0x293847,plaster=0xc7b9ab,brass=0xc9a372,ivory=0xf3e5d2;
 function label(str:string,x:number,y:number,z:number,width=3){const cv=document.createElement('canvas');cv.width=512;cv.height=100;const ctx=cv.getContext('2d')!;ctx.fillStyle='#222e3c';ctx.fillRect(0,0,512,100);ctx.strokeStyle='#cea77a';ctx.lineWidth=5;ctx.strokeRect(3,3,506,94);ctx.fillStyle='#f6dfb7';ctx.font='bold 44px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,256,53,480);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(width,.57),new T.MeshBasicMaterial({map:tx}));m.position.set(x,y,z);group.add(m);return m;}
 box(0x998b80,0,-.13,0,25,.26,20);
 const walls=[box(ink,0,1.45,-10,25,2.9,.24),box(ink,0,1.45,10,25,2.9,.24),box(ink,-12.5,1.45,0,.24,2.9,20),box(ink,12.5,1.45,0,.24,2.9,20)];
 for(const x of [-9,-6,-3,3,6,9]){box(0x688f9d,x,1.75,-9.82,2.8,1.9,.09);box(brass,x,.82,-9.78,2.81,.06,.18);}
 box(0x792c46,0,.018,.50,3.4,.036,15.5);for(const x of [-1.59,1.59])box(brass,x,.038,.50,.06,.015,15.4);
 box(0x4d565e,0,1.18,-9.4,3.3,2.36,.16);for(const s of [-1,1]){box(brass,s*1.71,1.45,-8.85,.12,2.9,.12);box(0x667781,s*1.62,1.43,-8.97,.09,2.86,1.0);}box(brass,0,2.89,-8.86,3.55,.12,.16);
 const elevatorPanel=label(floor===0?'VESTÍBULO · 00':`ASCENSOR · ${String(floor).padStart(2,'0')}`,0,2.53,-8.78,2.7);
 for(const s of [-1,1])box(0xffd992,s*1.86,1.41,-8.78,.13,.34,.08);
 if(floor===0){
  label('GRAN HOTEL MIRADOR',0,2.70,7.9,5.4).rotation.y=Math.PI;
  box(0xc5a689,0,.018,7.95,3.3,.035,1.65);box(ink,5,.57,1.1,4.6,1.14,1.1,true);box(brass,5,1.16,1.1,4.8,.12,1.18);label('RECEPCIÓN',5,1.46,1.65,2.25);
  for(const x of [-8,8])for(const z of [-5,5]){box(0x463849,x,.30,z,3.45,.60,1.14,true);box(0x854b55,x,.72,z+.41,3.45,.65,.20);box(brass,x,.31,z+1.86,2.0,.61,.75,true);}
 }else for(const [index,suite] of hotelRooms(floor).entries()){
  const [name,color,accent]=suite,side=index===0?-1:1,x=side*7.25,n=(floor-1)*2+index+1,orientation=n%2?1:-1;
  box(accent,x,.012,0,10.3,.024,16.8);
  for(const [z,d] of [[-5.7,7.1],[5.8,6.9]])box(plaster,side*2.05,1.06,z!, .18,2.12,d!,true);
  box(brass,side*2.05,2.15,.08,.23,.34,4.5);
  label(`${String(n).padStart(2,'0')} · ${name.toUpperCase()}`,side*2.18,2.17,.06,2.6).rotation.y=-side*Math.PI/2;
  box(color,x,.033,-2.9*orientation,5.9,.024,4.55);
  const bx=x+(n%3-1)*.82,bz=-2.85*orientation;
  box(ink,bx,.27,bz,2.75,.54,3.1,true);box(ivory,bx,.59,bz,2.58,.26,2.97);box(color,bx,.76,bz+orientation*.43,2.61,.085,2.1);box(plaster,bx,.92,bz-orientation*1.52,2.87,1.64,.19);
  for(const s of [-1,1]){box(ivory,bx+s*.61,.78,bz-orientation*.97,.87,.15,.52);box(ink,bx+s*1.95,.35,bz-orientation*1.03,.66,.7,.64,true);box(brass,bx+s*1.95,.88,bz-orientation*1.03,.21,.36,.21);}
  const z=5.9*orientation;box(color,x,.34,z,3.65,.68,1.08,true);box(accent,x,.77,z+orientation*.46,3.65,.67,.23);box(ink,x+(n%3-1)*.4,.28,z-orientation*1.56,1.78,.56,.83,true);
  for(let k=0;k<3+n%4;k++){const h=.32+(n*(k+2)%7)*.14;box(k%2?ivory:color,x+(k-2)*.52,1.5+h/2,-9.77,.34,h,.085);}
  box(0xbab8ad,x+side*3.77,.45,orientation*3.2,.77,.9,1.28,true);box(0xd5e2dc,x+side*3.77,.94,orientation*3.2,.68,.08,1.14);
 }
 const valid=(x:number,z:number,r=.34)=>Math.abs(x)<12.4-r&&Math.abs(z)<9.7-r&&!solids.some(s=>Math.abs(x-s.x)<s.w/2+r&&Math.abs(z-s.z)<s.d/2+r);
 const view=(x:number,z:number)=>{walls[0]!.visible=z>-8;walls[1]!.visible=z<8;walls[2]!.visible=x>-10;walls[3]!.visible=x<10;};
 const dispose=()=>{geometry.dispose();colors.forEach(m=>m.dispose());group.traverse(o=>{if(o instanceof T.Mesh&&o.material instanceof T.MeshBasicMaterial){o.material.map?.dispose();o.material.dispose();o.geometry.dispose();}});};
 return {scene,valid,view,dispose,counter:undefined,door:floor===0?{x:0,z:8.85}:undefined,spawn:{x:0,z:floor===0?7.4:-6.9},stairsUp:undefined,stairsDown:undefined,elevatorPanel};
}
export type HotelFloor=ReturnType<typeof makeHotelFloor>;
