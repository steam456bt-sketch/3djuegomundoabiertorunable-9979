import * as T from 'three';
import {animateBody,batch,human,part,type Human} from './models';
import {jetHeight,placard,uniform} from './airfields';
import type {Look} from './data';

const blue=0x153b63, white=0xf1f4ef, light=0xb6c7ca, metal=0x7d98a7, ink=0x1e2a38, cyan=0x6ce8ff;
export const jetNose=14;
export const cockpitSeat=new T.Vector3(-.80,3.57,8.55);
export const cabinEntry={x:0,z:7.15};
export const windowSeat={x:1.18,z:4.36};
export const lavatory={x:1.02,z:-8.65};
const radius=(z:number)=>{
 const l=z>8?(14-z)/6:z< -8?(z+14.6)/6.6:1;
 return Math.max(.018,Math.sqrt(Math.max(0,Math.min(1,l))));
};
const ring=(z:number,az:number)=>[Math.sin(az)*2.36*radius(z),2.93+Math.cos(az)*2.01*radius(z)+(z< -8?(-8-z)*.105:z>8?-(z-8)*.14:0),z];
export function makeJet(){
 const root=new T.Group(),hull=new T.Group(),cabin=new T.Group(),cockpit=new T.Group(),yokes=new T.Group();root.add(hull,cabin,cockpit);cockpit.add(yokes);
 // Actual breaks in the fuselage for the passenger windows and cockpit glazing.
 const body:number[]=[],belly:number[]=[],glass:number[]=[],trim:number[]=[];
 const bands=[-14.6,-13.8,-12.4,-11.1,-9.5,-8];
 for(let i=0;i<9;i++)bands.push(-7.7+i*1.67,-6.74+i*1.67);
 bands.push(7.8,8.5,9.35,10.65,11.85,12.55,13.4,14);
 for(let b=0;b<bands.length-1;b++){
  const z=bands[b]!,v=bands[b+1]!,mid=(z+v)/2;
  for(let a=0;a<32;a++){
   const a0=a*Math.PI/16,a1=(a+1)*Math.PI/16;
   const window=b>=6&&b<=22&&b%2===0&&(a===6||a===25);
   const windshield=mid>=9.35&&mid<12.55&&(a<=6||a>=25)&&![2,29].includes(a);
   const dest=window||windshield?glass:((a>=9&&a<=22)?belly:(a===8||a===23)?trim:body);
   const p=ring(z,a0),q=ring(z,a1),r=ring(v,a0),s=ring(v,a1);dest.push(...p,...r,...q,...r,...s,...q);
  }
 }
 for(const [verts,color,opacity] of [[body,white,1],[belly,blue,1],[trim,0x3386bb,1],[glass,0x74b5cd,.21]] as const){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
  hull.add(new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide,opacity,transparent:opacity<1,depthWrite:opacity===1})));
 }
 const wing=(contour:[number,number,number][],color:number,thickness:number)=>{
  const v:number[]=[];
  const lower=contour.map(([x,y,z])=>[x,y-thickness,z]);
  for(let i=1;i<contour.length-1;i++)v.push(...contour[0]!,...contour[i]!,...contour[i+1]!,...lower[i+1]!,...lower[i]!,...lower[0]!);
  for(let i=0;i<contour.length;i++){const j=(i+1)%contour.length;v.push(...contour[i]!,...lower[i]!,...lower[j]!,...contour[i]!,...lower[j]!,...contour[j]!);}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));geometry.computeVertexNormals();hull.add(new T.Mesh(geometry,new T.MeshLambertMaterial({color,side:T.DoubleSide})));
 };
 for(const s of [-1,1]){
  wing([[s*1.32,2.05,5.1],[s*10.75,2.67,-1.45],[s*11.1,2.74,-2.45],[s*9.5,2.56,-3.13],[s*1.57,1.89,-4.2]],white,.29);
  wing([[s*10.58,2.64,-1.58],[s*11.28,3.79,-2.34],[s*11.39,3.89,-2.74],[s*11.05,2.68,-2.97]],0x3175a2,.12);
  wing([[s*.45,3.22,-8.75],[s*4.25,3.79,-11.7],[s*4.48,3.81,-12.73],[s*.43,3.29,-13.1]],light,.20);
  const engine=(c:number,z:number,w:number,l:number)=>{const h=part(hull,c,s*4.35,1.85,z,w,l,w,'tire');h.rotation.x=Math.PI/2;return h;};
  part(hull,metal,s*4.35,2.32,1.76,.44,.97,2.2);engine(white,1.36,.94,3.13);engine(light,2.92,.95,.13);engine(ink,3.008,.77,.16);engine(metal,3.10,.19,.21);
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const fan=part(hull,metal,s*4.35+Math.sin(a)*.44,1.85+Math.cos(a)*.44,3.111,.12,.62,.043);fan.rotation.z=-a+.31;}
  part(hull,s<0?0xff654f:0x61efa6,s*10.85,2.83,-2.34,.20,.152,.26);
  for(const x of [s*1.54,s*.36]){const z=Math.abs(x)>1?-1.6:8.13;
   part(hull,metal,x,.77,z,.22,1.07,.25);const wheel=part(hull,ink,x,.39,z,.39,.29,.39,'tire');wheel.rotation.z=Math.PI/2;
  }
  for(const z of [7.32,-7.84]){const rim=part(hull,blue,s*2.245,2.99,z,.035,1.68,.91);rim.rotation.z=-s*.053;part(hull,white,s*2.272,2.98,z,.047,1.55,.78);}
 }
 // The last point is the measured top of the aircraft (3 × characterHeight).
 wing([[-.115,3.4,-7.58],[-.12,jetHeight,-12.21],[-.11,jetHeight,-13.2],[-.14,3.39,-13.66]],white,.05);
 wing([[.115,3.4,-7.58],[.12,jetHeight,-12.21],[.11,jetHeight,-13.2],[.14,3.39,-13.66]],blue,.05);
 part(hull,0xbacfd9,0,jetHeight-.047,-12.69,.25,.094,.99);
 const livery=new T.Group();hull.add(livery);
 for(const s of [-1,1])placard(livery,'COSTA LIBRE',s*2.23,4.09,5.37,4.2,.40,s*Math.PI/2);
 part(cabin,0x4c6072,0,1.84,-.18,3.72,.135,19.1);part(cabin,0x526575,0,1.926,-.20,1.17,.037,18.95);
 part(cabin,ink,0,3.28,7.89,4.0,3.03,.14);
 for(const s of [-1,1]){
  part(cabin,white,s*1.70,4.29,-.37,.64,.52,16.35);
  part(cabin,cyan,s*1.40,4.05,-.37,.065,.059,16.23);
  for(let i=0;i<7;i++){
   const z=5.49-i*1.84;
   part(cabin,light,s*1.24,2.08,z,.99,.31,.92);
   part(cabin,blue,s*1.24,2.42,z,.91,.26,.97);
   part(cabin,blue,s*1.24,2.87,z-.41,.93,1.02,.22).rotation.x=-.10;
   part(cabin,0x75a1b4,s*1.24,3.37,z-.47,.54,.29,.27);
   part(cabin,ink,s*.73,2.67,z,.078,.10,.78);
   part(cabin,light,s*1.72,2.67,z,.072,.10,.78);
  }
 }
 const lav=new T.Group();cabin.add(lav);
 part(lav,light,1.01,1.942,-8.68,1.81,.044,2.28);part(lav,white,1.18,3.09,-7.52,1.66,2.36,.1);
 part(lav,white,1.11,3.02,-9.76,1.82,2.22,.1);part(lav,metal,.23,3.18,-9.28,.10,2.45,.78);
 part(lav,white,1.10,2.13,-9.29,.46,.4,.68,'tire');part(lav,white,1.10,2.39,-9.22,.45,.115,.57,'sphere');part(lav,white,1.10,2.56,-9.55,.55,.42,.21);
 part(lav,white,1.45,2.74,-8.05,.44,.19,.33,'sphere');part(lav,metal,1.56,2.93,-8.13,.026,.18,.026);part(lav,0x93c6d4,1.64,3.25,-8.15,.037,.50,.58);
 const signs=new T.Group();cabin.add(signs);
 placard(signs,'BAÑO / WC',1.15,3.86,-7.455,1.32,.30);placard(signs,'←  SALIDA',0,4.07,7.8,1.64,.32,Math.PI,'#ffbb91');
 // The cockpit, instrument surfaces, glareshield and both articulated yokes live in the jet's frame.
 part(cockpit,metal,0,2.01,9.58,3.44,.41,3.35);
 part(cockpit,ink,0,2.85,10.13,3.39,.85,.62);
 part(cockpit,0x394858,0,3.30,10.26,3.62,.29,.8);
 part(cockpit,metal,0,2.40,8.95,.45,.57,2.28);
 part(cockpit,ink,0,2.71,8.91,.43,.11,1.95);
 for(const x of [-.14,.14]){part(cockpit,ink,x,2.94,9.58,.074,.39,.065).rotation.x=.21;part(cockpit,light,x,3.12,9.63,.128,.13,.21);}
 for(const x of [-1.2,-.64,0,.64,1.2]){
  part(cockpit,ink,x,3.09,9.806,.53,.48,.14);
  part(cockpit,0x206886,x,3.09,9.725,.45,.38,.031);
  for(let i=0;i<5;i++)part(cockpit,i%3===0?0xace2a0:0x8ac1ce,x,2.961+i*.061,9.702,.38-(i%2)*.08,.009,.012);
  const dial=new T.Mesh(new T.RingGeometry(.102,.107,18),new T.MeshBasicMaterial({color:0x8ff5ed,side:T.DoubleSide}));dial.position.set(x,3.109,9.691);cockpit.add(dial);
  part(cockpit,0xd19a63,x+.06,3.10,9.687,.14,.024,.012);
 }
 for(const x of [-.82,.82]){
  part(cockpit,metal,x,2.21,8.06,.58,.45,.74);
  part(cockpit,ink,x,2.47,8.05,.68,.22,.79);
  part(cockpit,ink,x,2.85,7.79,.72,.82,.22);
  const yoke=new T.Group();yoke.position.set(x,2.98,9.41);yokes.add(yoke);
  part(yoke,ink,0,0,.12,.18,.18,.42,'tire').rotation.x=Math.PI/2;
  part(yoke,metal,0,0,-.06,.24,.19,.132);part(yoke,ink,0,-.10,-.08,.5,.087,.106);
  for(const s of [-1,1]){part(yoke,ink,s*.259,.014,-.083,.105,.27,.112).rotation.z=s*.19;part(yoke,0xff786a,s*.27,.145,-.11,.068,.049,.062);}
 }
 part(cockpit,ink,0,4.45,9.13,2.26,.23,1.11);
 for(let i=0;i<13;i++){part(cockpit,light,(i-6)*.139,4.31,9.24,.048,.033,.17);part(cockpit,cyan,(i-6)*.13,4.309,8.93,.034,.034,.034);}
 batch(cabin);batch(lav);batch(cockpit);for(const yoke of yokes.children)batch(yoke as T.Group);
 cabin.visible=false;cockpit.visible=false;
 return {root,cabin,cockpit,yokes,turn(roll:number,pitch:number){for(const yoke of yokes.children){yoke.rotation.z=-roll*.82;yoke.rotation.x=-pitch*.18;}}};
}
export type Jet=ReturnType<typeof makeJet>;
export function cabinValid(x:number,z:number){
 return (Math.abs(x)<.63&&z>-9.4&&z<7.55)||(Math.abs(x)<1.66&&z>=6.22&&z<7.55)||(x>.23&&x<1.46&&z< -7.85&&z> -9.03);
}
export function sit(h:Human){animateBody(h,0,0);h.shadow.visible=false;for(const leg of h.legs)leg.rotation.x=-1.46;for(const knee of h.knees)knee.rotation.x=1.48;for(const arm of h.arms)arm.rotation.x=-.35;}
export function flightCrew(look:Look,npcPilot:boolean,passengers:boolean){
 const pilot=uniform(npcPilot?'Hombre':look,'pilot');pilot.root.scale.setScalar(.68);pilot.root.position.set(-.82,1.94,8.11);sit(pilot);
 const people:Human[]=[];
 if(passengers){for(let i=0;i<7;i++){const h=i===6?uniform('Mujer','crew',i):human(i%2===0?'Mujer':'Hombre',i,i%7,i%4);h.root.scale.setScalar(.67);h.root.position.set(i===0?-1.24:(i%2===0?-1.24:1.24),1.81,5.45-(i+1)*1.78);sit(h);people.push(h);}}
 return {pilot,people};
}
