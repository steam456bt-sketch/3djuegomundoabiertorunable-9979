import * as T from 'three';
import {bridge,deckY} from './bridge';
import {animateBody,batch,characterHeight,human,part} from './models';
import type {Look,Place} from './data';

export const terminalHeight=12*characterHeight;
export const jetHeight=3*characterHeight;
export const terminalFloor=10;
export const runwayX=410;
export const terminalW=78, terminalD=54;
export type City=0|1;
export const otherCity=(city:City):City=>city===0?1:0;
function field(id:City,city:string,code:string,x:number,z:number,y:number,left:number,top:number,bottom:number,north:number,south:number){
 const place:Place={id:`airport-${id}`,kind:'aeropuerto',name:`Aeropuerto · ${city}`,color:0x66dbea,price:0,x,z:z-29.5,tier:`${code} · Terminal internacional`};
 return {id,city,code,x,z,y,place,left,top,bottom,north,south};
}
export const fields=[field(0,'Costa Cobalto','CCO',298,154,0,230,85,565,177,548),field(1,'Ciudad del Faro','FAR',310,bridge.end+162,deckY(bridge.end),258,bridge.end+13,bridge.end+365,bridge.end+28,bridge.end+349)] as const;
export type Airfield=(typeof fields)[number];
export const fieldAt=(x:number,z:number)=>fields.find(a=>x>=a.left&&x<=472&&z>=a.top&&z<=a.bottom);
export const secureAt=(a:Airfield,x:number,z:number)=>x>=a.x+43||z>=a.z+29;
export const terminalDoors={exit:{x:0,z:-24},counter:{x:0,z:-5},stairs:{x:22,z:10},stairsUp:{x:22,z:24},gate:{x:1,z:22},pilot:{x:25,z:22}};
export const inTerminal=(x:number,z:number,floor:0|1=0)=>Math.abs(x)<37.5&&Math.abs(z)<25.5&&!(floor===0&&Math.abs(x)<14.2&&z> -2.1&&z<.5)&&!(floor===1&&Math.abs(x-22)<2.22&&z>10.62&&z<23.4);
export const stand=(a:Airfield,slot:number)=>({x:a.x-19+slot*25,z:a.z+62});
const navy=0x20344e, ink=0x1c293c, bright=0x6cf1ff, white=0xdce8ea, teal=0x397786, gold=0xffcf71;
export function placard(g:T.Group,text:string,x:number,y:number,z:number,w:number,h:number,angle=0,accent='#72edff'){
 if(typeof document==='undefined')return;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.fillStyle='#152640';ctx.fillRect(0,0,1024,128);ctx.fillStyle=accent;ctx.fillRect(0,0,12,128);ctx.font='bold 62px monospace';ctx.textBaseline='middle';ctx.fillText(text,36,67,940);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));label.position.set(x,y,z);label.rotation.y=angle;g.add(label);return label;
}
function line(g:T.Group,c:number,ox:number,oy:number,oz:number,x:number,y:number,z:number,w:number){
 const d=new T.Vector3(x-ox,y-oy,z-oz);const p=part(g,c,(x+ox)/2,(y+oy)/2,(z+oz)/2,w,d.length(),w);
 p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
}
export function uniform(look:Look,role:'pilot'|'crew',shade=1){
 const h=human(look,shade,5,1);const c=role==='pilot'?0x172a4b:0x285874;
 part(h.upper,c,0,.38,.015,.83,.86,.49);part(h.upper,0xf5f1e6,0,.48,.271,.24,.62,.056);
 part(h.upper,role==='pilot'?c:0xf37a69,0,.58,.312,.072,.37,.05);part(h.upper,gold,.242,.52,.279,.18,.047,.027);
 for(const arm of h.arms){part(arm,c,0,-.245,0,.235,.51,.307);for(let l=0;l<(role==='pilot'?3:1);l++)part(arm,gold,0,-.36-l*.055,.16,.237,.024,.023);}
 part(h.upper,c,0,1.70,0,.72,.11,.59);part(h.upper,c,0,1.82,-.025,.48,.18,.43,'sphere');part(h.upper,ink,0,1.64,.346,.34,.035,.147,'sphere');part(h.upper,gold,0,1.676,.306,.45,.037,.037);return h;
}
export function makeAirfield(a:Airfield){
 const root=new T.Group(),ground=new T.Group(),shell=new T.Group(),decor=new T.Group(),signs=new T.Group();root.position.set(a.x,a.y,a.z);root.add(ground,shell,decor,signs);
 const slab=a.id===0?2:13;
 part(ground,0x596e74,(a.left+472)/2-a.x,-slab/2-.015,(a.top+a.bottom)/2-a.z,472-a.left,slab,a.bottom-a.top);
 const boundary=a.x+43;
 for(const [x,z,w,d] of [[(a.left+boundary)/2,a.z+29,boundary-a.left,.12],[boundary,(a.top+a.z+29)/2,.12,a.z+29-a.top]] as const){
  part(ground,0x4e6c7a,x-a.x,.85,z-a.z,w,1.7,d);part(ground,0x89aeb0,x-a.x,1.78,z-a.z,w,.16,d);
 }
 const stripX=runwayX-a.x,stripZ=(a.north+a.south)/2-a.z,stripL=a.south-a.north;
 part(ground,0x272f3e,stripX,.027,stripZ,39,.05,stripL);
 for(const s of [-1,1])part(ground,0xdee4dc,stripX+s*18,.056,stripZ,.23,.016,stripL-12);
 for(let z=a.north+11;z<a.south-8;z+=8){
  part(ground,0xe0e5da,stripX,.067,z-a.z,.36,.018,3.9);
  for(const s of [-1,1])part(ground,0x91e9f8,stripX+s*20,.11,z-a.z,.32,.21,.32);
 }
 for(const z of [a.north+4,a.south-4])for(let i=-5;i<=5;i++)if(i!==0)part(ground,0xeff0d9,stripX+i*2.2,.071,z-a.z,1,.016,5.35);
 for(const z of [a.north+12,a.south-12]){
  const mark=placard(signs,z===a.north+12?'18':'36',stripX,.084,z-a.z,8,5);if(mark)mark.rotation.set(-Math.PI/2,0,z===a.north+12?Math.PI:0);
 }
 part(ground,0x7a8997,4,.034,77,122,.07,95);part(ground,0x546674,(90+stripX)/2,.039,64,stripX-51,.069,13);
 for(let slot=0;slot<4;slot++){
  const p=stand(a,slot),x=p.x-a.x,z=p.z-a.z;
  part(ground,gold,x,.088,z+5,.25,.018,34);part(ground,gold,x,.082,z-10,14,.016,.21);
  for(const side of [-1,1])part(ground,0xdce0d9,x+side*10,.082,z+3,.15,.018,33);
  const bridgeX=x-4.6;
  part(ground,navy,bridgeX,4.65,40,3.3,3.25,26);part(ground,teal,bridgeX+1.7,5,40,.11,1.15,24);
  part(ground,white,bridgeX,6.31,40,3.57,.16,26);part(ground,navy,bridgeX,2,44,.42,4,.50);
 }
 part(ground,0x697b87,0,.045,-37,84,.08,19);
 for(let i=-3;i<=3;i++){
  const x=i*10;part(ground,0xe2e5d6,x,.095,-35,2.2,.016,.63);
  if(Math.abs(i)>1){part(ground,navy,x,2.8,-36,.15,5.6,.15);part(ground,bright,x,5.6,-35.25,.4,.15,1.8);part(ground,navy,x,.18,-37,4.2,.36,2.3);part(ground,0x538873,x,.69,-37,1.7,.66,.72,'sphere');}
 }
 for(const x of [-42,48,62,78]){
  part(ground,ink,x,5,87,.28,10,.28);part(ground,white,x,10,87,2.5,.26,.6);part(ground,bright,x,9.87,87,2.35,.07,.53);
 }
 // A glass wall with real door openings and a roof crest measured from the tarmac.
 const glass=new T.MeshLambertMaterial({color:0x64c2d6,transparent:true,opacity:.31,depthWrite:false,side:T.DoubleSide});
 function pane(x:number,y:number,z:number,w:number,h:number,d:number){part(shell,teal,x,y,z,w,h,d).material=glass;}
 part(shell,navy,0,.19,0,terminalW,.38,terminalD);
 // Four slabs leave a continuous opening for the staircase.
 for(const [x,z,w,d] of [[-9.55,0,58.9,54],[31.55,0,14.9,54],[22,-8.2,4.2,37.6],[22,25.45,4.2,3.1]])part(shell,white,x!,10.025,z!,w!,.50,d!);
 for(const z of [-26.8,26.8]){
  for(let x=-36;x<=36;x+=6){part(shell,white,x,10.3,z,.26,20.6,.43);if(z<0&&x===0)continue;pane(x+(x===36?-2.45:2.98),5.45,z,x===36?4.6:5.7,8.3,.09);}
  for(let x=-33;x<=33;x+=6)pane(x,15.3,z,5.76,9.63,.09);
  part(shell,teal,0,10.5,z,78,.73,.28);part(shell,bright,0,19.9,z,78,.21,.21);
 }
 for(const x of [-38.8,38.8]){
  for(let z=-24;z<=24;z+=6){part(shell,white,x,10.2,z,.48,20.4,.25);pane(x,10.42,z+2.6,.10,18.5,5.12);}
  part(shell,bright,x,19.9,0,.24,.22,53.9);
 }
 part(shell,navy,0,20.5,0,82,1,58);part(shell,teal,0,21,0,79,.25,57);
 for(let i=-5;i<=5;i++){
  const h=terminalHeight-.92-Math.abs(i)*1.56;
  const ridge=[i*6.8,h,0] as const;
  for(const side of [-1,1]){
   line(shell,white,i*6.8,21.05,side*24,ridge[0],ridge[1],ridge[2],.31);
   line(shell,bright,i*6.8,21.14,side*24,ridge[0],ridge[1]+.16,ridge[2],.13);
  }
 }
 const verts:number[]=[];
 for(let i=-5;i<5;i++)for(const s of [-1,1]){const x=i*6.8,n=x+6.8,h=terminalHeight-.92-Math.abs(i)*1.56,k=terminalHeight-.92-Math.abs(i+1)*1.56;
  verts.push(x,h,0,n,k,0,n,21.1,s*24,x,h,0,n,21.1,s*24,x,21.1,s*24);}
 const roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(verts,3));roof.computeVertexNormals();shell.add(new T.Mesh(roof,new T.MeshLambertMaterial({color:0x627f95,side:T.DoubleSide})));
 part(shell,white,0,terminalHeight-.34,0,1.3,.68,8);part(shell,navy,0,4.26,-30,22,.39,7);part(shell,bright,0,4.08,-33,21,.10,.22);
 part(shell,teal,-3.9,2.17,-26.85,.16,4.2,.18);part(shell,teal,3.9,2.17,-26.85,.16,4.2,.18);
 // Furnished public floors: terrazzo, long counter, flight boards, seating and a stair hall.
 for(const y of [.4,10.31]){
  if(y<1)part(decor,0xc1c8c4,0,y,0,76,.073,52);
  else for(const [x,z,w,d] of [[-9.05,0,57.9,52],[31.05,0,13.9,52],[22,-7.7,4.2,36.6],[22,24.95,4.2,2.1]])part(decor,0xc1c8c4,x!,y,z!,w!,.073,d!);part(decor,0x758d99,0,y+.045,-10,7,.026,28);
  for(let j=-5;j<=5;j++){part(decor,0x99a8ae,j*6.2,y+.047,0,.038,.013,51);part(decor,0x99a8ae,0,y+.047,j*4.7,75,.013,.038);}
  for(const x of [-31,31])for(const z of [-17,3,16]){
   part(decor,navy,x,y+.26,z,2.9,.52,1.05);part(decor,teal,x,y+.67,z,2.9,.28,1.13);part(decor,teal,x,y+.91,z+.521,2.9,.64,.13);
   for(const s of [-1,0,1])part(decor,white,x+s*.99,y+.82,z,.065,.19,1.15);
  }
  for(const x of [-34,-14,14,34])for(const z of [-20,19]){part(decor,ink,x,y+.45,z,1.8,.90,1.8);part(decor,0x548b75,x,y+1.48,z,.74,1.10,.74,'sphere');}
  for(const x of [-24,-12,0,12,24]){part(decor,white,x,y+8.68,0,.56,.15,43);part(decor,bright,x,y+8.57,0,.25,.083,42);}
 }
 part(decor,navy,0,1,-.85,28,1.35,2.2);part(decor,teal,0,1.62,-.9,28.6,.18,2.5);part(decor,bright,0,1.11,-1.95,26.5,.10,.039);
 for(let i=-2;i<=2;i++){
  part(decor,ink,i*5,2,-.84,1.32,.57,.34);part(decor,bright,i*5,2.08,-1.027,1.13,.26,.036);
  for(const x of [-1,1]){part(decor,white,i*5+x*1.94,.96,-7,.11,1.1,.11);part(decor,navy,i*5+x*1.94,1.44,-8,.055,.11,2.14);}
 }
 for(let i=0;i<20;i++){const y=.45+(i+.5)*terminalFloor/20,z=11+i*.67;part(decor,white,22,y,z,4.1,.50,.69);part(decor,teal,22,y+.256,z-.28,4.15,.019,.093);}
 for(const s of [-1,1])line(decor,navy,22+s*2.04,1.48,10.66,22+s*2.04,11.55,24, .13);
 for(const x of [1,25]){part(decor,navy,x,11.58,24,5.7,2.75,.58);part(decor,teal,x,11.48,23.68,2.43,2.52,.082);part(decor,bright,x,12.9,23.63,5.4,.15,.11);}
 placard(signs,`${a.code}  /  ${a.city.toUpperCase()}`,0,15.55,-27.04,49,4.4,Math.PI);
 placard(signs,'SALIDAS   /   DEPARTURES',0,3.65,-33.54,18,1.24,Math.PI);
 placard(signs,`${a.code}  >  ${fields[otherCity(a.id)].code}     /     RECEPCIÓN`,0,5.1,-2.1,23,2.6,Math.PI);
 placard(signs,'02  /  PUERTAS',22,4.22,11.5,8,1.1,Math.PI);
 placard(signs,'G01  /  EMBARQUE',1,14.1,23.58,13,1.8,Math.PI);
 placard(signs,'G02  /  SOLO PILOTOS',25,14.1,23.58,14,1.8,Math.PI,'#ffcf71');
 placard(signs,'01 / RECEPCIÓN',22,13.8,25.55,8,1.1,Math.PI);
 placard(signs,'PLATAFORMA  /  ACCESO CONTROLADO',3,4.8,31.1,19,1.34);
 batch(ground);batch(shell);batch(decor);
 const crowds=Array.from({length:20},(_,i)=>{
  const look=i%2===0?'Mujer':'Hombre';const h=i%5===0?uniform('Hombre','pilot',i):i%5===1?uniform('Mujer','crew',i):human(look,i,i%7,(i+1)%4);
  if(i%5>1){const bag=new T.Group();const c=[0x4d7182,0xa95c4f,0x65536d,0xd69950][i%4]!;part(bag,c,0,.47,0,.56,.74,.38);part(bag,navy,0,.90,-.09,.23,.18,.06);for(const x of [-.19,.19])part(bag,navy,x,.092,0,.085,.12,.095,'tire');bag.position.set(.82,.04,-.50);bag.rotation.x=.19;h.root.add(bag);}
  root.add(h.root);return h;
 });
 return {root,step(t:number){for(let i=0;i<crowds.length;i++){
  const h=crowds[i]!,phase=t*(.125+(i%4)*.019)+i*1.67;
  const isUp=i>=10;h.root.position.set(Math.sin(phase)*(i%2?17:26),isUp?10.36:.45,isUp?((i-10)%5)*6-14:-18+(i%5)*3);h.root.rotation.y=Math.cos(phase)>0?Math.PI/2:-Math.PI/2;animateBody(h,t+i,2.6);
 }}};
}
