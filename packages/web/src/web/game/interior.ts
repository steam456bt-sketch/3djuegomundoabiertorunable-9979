import * as T from 'three';
import {arcadeProp,human,part,vehicle,type BikeStyle,type VType} from './models';
import {menuFor,type Place} from './data';

export const frontDoor={x:0,z:4.35};
export function makeInterior(home:Place){
 const scene=new T.Scene(),g=new T.Group();scene.add(g);scene.background=new T.Color(0x302635);
 scene.add(new T.HemisphereLight(0xffefdd,0xc2a1ad,2.25));const sun=new T.DirectionalLight(0xffe1bd,2.2);sun.position.set(-3,9,6);scene.add(sun);
 const solids:{x:number;z:number;w:number;d:number}[]=[];
 const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,solid=false)=>{if(solid)solids.push({x,z,w,d});return part(g,c,x,y,z,w,h,d)};
 const cream=0xf4dfc7,wood=0xa66648,metal=0x9b7653,teal=0x437e78,ink=0x383744;
 box(0x8a5c57,0,-.27,0,13.4,.44,10.8);
 for(let i=0;i<21;i++)box(i%2?0xcb916b:0xb87e5e,-6+i*.6,-.05,0,.59,.10,10);
 const walls=[new T.Group(),new T.Group(),new T.Group(),new T.Group()];g.add(...walls);
 const wall=(j:number,x:number,z:number,w:number,d:number)=>{part(walls[j]!,cream,x,1.36,z,w,2.72,d);part(walls[j]!,home.color,x,.14,z,w+.04,.21,d+.06);};
 wall(0,0,-5,12.8,.23);wall(1,-6.35,0,.25,10);wall(2,6.35,0,.25,10);wall(3,-3.68,5,5.3,.24);wall(3,3.68,5,5.3,.24);
 part(walls[3]!,wood,0,2.51,5,2.12,.32,.31);
 for(const x of [-1.08,1.08])part(walls[3]!,wood,x,1.32,5,.13,2.68,.32);
 box(0xe5b176,0,.016,4.69,1.96,.03,.54);
 for(const [x,w] of [[-3.6,2.03],[2.6,2.28]] as const){
  part(walls[0]!,wood,x,1.81,-4.84,w+.13,1.28,.11);part(walls[0]!,0x8cbcbc,x,1.81,-4.77,w,1.12,.06);part(walls[0]!,0xffe0aa,x,1.59,-4.73,w*.95,.10,.025);
  part(walls[0]!,cream,x,1.81,-4.71,.06,1.12,.06);part(walls[0]!,cream,x,1.81,-4.71,w,.06,.06);
 }
 const counter=home.kind==='casa'?null:{x:0,z:-2.28};
 if(counter){
  box(home.color,0,.017,.68,2.45,.031,7.85);
  box(ink,0,.59,-3.61,3.5,1.18,.82,true);box(wood,0,1.18,-3.61,3.6,.14,.95);box(home.color,0,.72,-3.19,3.31,.19,.08);
  const clerk=human('Mujer',2,1);clerk.root.scale.setScalar(.79);clerk.root.position.set(0,0,-4.28);g.add(clerk.root);
  part(g,0xffca83,0,1.58,-3.22,.27,.31,.26,'ico');
  const kind=home.kind;
  if(kind==='restaurante'){
   for(const x of [-3.9,3.9])for(const z of [-.87,2.0]){
    box(wood,x,.89,z,1.44,.17,1.06,true);box(ink,x,.41,z,.23,.81,.25);
    for(const side of [-1,1]){const u=x+side*1.04;box(home.color,u,.47,z,.49,.12,.59,true);box(wood,u+side*.19,.74,z,.12,.64,.60);part(g,cream,x+side*.37,.99,z,.32,.054,.32,'tire');part(g,side<0?0xcc7e49:0x92b555,x+side*.37,1.06,z,.23,.12,.20,'ico');}
   }
  }else if(kind==='motos'||kind==='autos'||kind==='deportivos'||kind==='muelle'){
   const entries=menuFor(home)??[{id:kind==='autos'?'auto':'sport',color:home.color}];
   entries.forEach((item,i)=>{const x=i%2===0?-3.65:3.65,z=entries.length>4?-2.02+Math.floor(i/2)*2.55:i<2?-1.10:2.32;
    const type=kind==='motos'?'moto':item.id as VType,m=vehicle(type,item.color,kind==='motos'?item.id as BikeStyle:'cross');m.scale.multiplyScalar(kind==='motos'?.71:kind==='muelle'?.34:.48);m.rotation.y=Math.PI/2;m.position.set(x,.19,z);g.add(m);box(home.color,x,.10,z,3.30,.18,1.73,true);
   });
  }else{
   for(const x of [-4.44,4.44])for(const z of [-1.62,1.52]){
    if(kind==='gimnasio'){box(ink,x,.37,z,.73,.23,1.45,true);box(metal,x,.21,z,.15,.39,1.34);for(const side of [-1,1])part(g,home.color,x+side*.53,.42,z-.62,.30,.30,.33,'tire');}
    else if(kind==='barbería'){box(teal,x,.59,z,.89,.33,.91,true);box(ink,x,.86,z-.35,.88,.72,.25);box(metal,x,.29,z,.18,.52,.19);box(0x9cbbb9,x,1.75,z-1.04,1.10,1.22,.12);}
    else{box(wood,x,.49,z,2.30,.95,.71,true);box(home.color,x,.98,z,2.33,.10,.75);for(let i=0;i<3;i++){const col=menuFor(home)?.[(i+(x>0?2:0))%5]?.color??[0xe98873,0x6ab5a8,0x648fbc][i]!;if(kind==='ropa'){box(col,x+(i-1)*.64,1.39,z,.49,.72,.21);box(col,x+(i-1)*.64,1.64,z,.64,.28,.22);}else{const item=menuFor(home)?.[(i+(x>0?2:0))%5];if(item){const prop=arcadeProp(item.id,col);prop.position.set(x+(i-1)*.67,1.28,z);prop.rotation.y=Math.PI/2;g.add(prop);}box(ink,x+(i-1)*.67,1.06,z,.42,.08,.44);}}}
   }
  }
 }else{
 // Kitchen: cupboards, countertop, sink, cooktop and fridge.
 for(const x of [-5.55,-4.48,-3.41]){box(teal,x,.49,-3.95,1.05,.98,1.14,true);box(0xe5d1b4,x,1,-3.95,1.08,.10,1.17);box(metal,x,.75,-3.36,.36,.045,.035);}
 box(0x759b9e,-4.48,1.061,-3.95,.62,.026,.60);box(metal,-4.48,1.18,-4.2,.06,.25,.07);box(metal,-4.48,1.31,-4.1,.06,.06,.24);
 box(ink,-3.41,1.06,-3.95,.82,.024,.83);for(const x of [-3.6,-3.22])for(const z of [-4.14,-3.77])part(g,0x69606a,x,1.085,z,.12,.018,.12,'tire');
 box(0xe3eee3,-5.52,1.02,-2.72,1.05,2.04,1.12,true);box(0xa1b8ab,-5.52,1.42,-2.14,1.03,.035,.03);box(metal,-5.85,1.17,-2.1,.05,.28,.065);
 // Living room: sofa, rug, coffee table, books and a potted plant.
 box(0xba6354,-2.6,.022,.95,4.06,.038,3.75);for(const x of [-4.3,-4.12,-1.08,-.90])box(0xefd39e,x,.044,.95,.066,.006,3.48);
 box(teal,-4.44,.42,1.05,1.38,.64,2.77,true);box(0x356661,-5.05,.93,1.05,.32,1.04,2.79);
 for(const z of [.19,1.05,1.91])box(0x66a097,-4.32,.79,z,1.01,.17,.81);
 for(const z of [-.29,2.39])box(teal,-4.45,.90,z,1.4,.36,.25);
 box(0xe9b56c,-4.67,1.03,.27,.44,.38,.40).rotation.x=.16;box(0xe2b7a1,-4.67,1.03,1.85,.45,.38,.41).rotation.x=-.22;
 box(wood,-2.26,.57,1.03,1.08,.21,1.6,true);for(const x of [-2.65,-1.86])for(const z of [.42,1.64])box(0x6b493f,x,.27,z,.10,.51,.10);
 box(cream,-2.3,.71,1.34,.48,.065,.34);box(0x647b94,-2.28,.75,1.32,.40,.05,.29);
 part(g,wood,-5.57,.24,3.58,.36,.46,.36,'tire');part(g,0x548062,-5.57,.72,3.58,.52,.56,.47,'ico');
 // Bed and nightstand. Center aisle stays clear all the way to the front door.
 box(wood,3.17,.25,-2.95,2.47,.49,2.88,true);box(cream,3.17,.57,-2.95,2.42,.28,2.78);box(wood,3.17,.94,-4.32,2.54,1.65,.17);
 box(0x7486a4,3.17,.734,-2.56,2.43,.078,1.88);box(0xd2a778,3.17,.786,-1.89,2.42,.046,.40);
 for(const x of [2.59,3.74])box(0xffeadc,x,.78,-3.94,.86,.17,.45);
 box(wood,5.03,.39,-3.96,.91,.78,.91,true);box(metal,5.03,1,-3.96,.074,.45,.074);part(g,0xf2bf79,5.03,1.26,-3.96,.29,.28,.29,'tire');
 // Bathroom: tiled floor, wash basin, toilet and open-front shower.
 box(0x96b7b5,4.2,.02,2.75,3.8,.044,3.9);for(let i=0;i<7;i++){box(0xc3d6cf,2.58+i*.54,.046,2.75,.025,.009,3.9);box(0xc3d6cf,4.2,.047,1.12+i*.54,3.8,.009,.025);}
 box(0xb0876a,4.52,.62,.80,3.63,1.24,.13,true);
 box(cream,5.18,.11,3.7,1.77,.20,1.79);box(0x6c9d9c,5.18,.216,3.7,1.57,.024,1.53);box(0xa5cac4,6.04,.99,3.72,.075,1.98,1.78,true);box(0xa5cac4,5.17,.99,4.58,1.78,1.98,.074,true);
 box(metal,5.79,1.7,4.45,.052,.89,.065);box(metal,5.79,2.16,4.32,.06,.049,.31);part(g,metal,5.79,2.13,4.18,.15,.041,.15,'tire');
 box(cream,3.10,.46,1.18,.85,.91,.65,true);box(0x84aeb2,3.10,.932,1.20,.52,.03,.35);box(metal,3.10,1.04,.99,.057,.2,.064);
 box(cream,5.56,.53,1.16,.68,.87,.42,true);part(g,cream,5.56,.39,1.56,.33,.56,.40,'tire');part(g,0x9db6b3,5.56,.69,1.60,.19,.035,.24,'tire');
 }
 const valid=(x:number,z:number,r=.35)=>Math.abs(x)<6.2-r&&Math.abs(z)<4.91-r&&!solids.some(s=>Math.abs(x-s.x)<s.w/2+r&&Math.abs(z-s.z)<s.d/2+r);
 const view=(x:number,z:number)=>{walls[0]!.visible=z>-4.75;walls[1]!.visible=x>-6.08;walls[2]!.visible=x<6.08;walls[3]!.visible=z<4.72;};
 return {scene,valid,view,counter};
}
export type Interior=ReturnType<typeof makeInterior>;
