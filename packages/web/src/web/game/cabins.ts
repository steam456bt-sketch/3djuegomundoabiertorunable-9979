import * as T from 'three';
import {part} from './models';

export const hasCabin=(type:string)=>type==='yate'||type==='bote';
export function makeCabin(yacht:boolean){
 const scene=new T.Scene();scene.background=new T.Color(0x305461);
 scene.add(new T.HemisphereLight(0xffecda,0x869aab,2.2));const sun=new T.DirectionalLight(0xffdfb6,2.05);sun.position.set(-4,10,8);scene.add(sun);
 const wood=0xa4785a,ivory=0xf2dec3,glass=0x639a9f,navy=0x2d5269,teal=0x4b867e,brass=0xe7b373,ink=0x2d3442;
 const half=yacht?4.3:2.2, depth=yacht?5.27:2.635, level=3.25;
 const hatch=yacht?{x:-2.92,z:4.51}:{x:0,z:1.95};
 const stairs={x:.07,z:4.46},floorData=[] as {group:T.Group; walls:T.Group[]; solids:{x:number;z:number;w:number;d:number}[]}[];
 for(let f=0;f<(yacht?2:1);f++){
  const group=new T.Group(),walls=Array.from({length:4},()=>new T.Group()),solids=[] as {x:number;z:number;w:number;d:number}[];
  group.add(...walls);group.position.y=f*level;scene.add(group);floorData.push({group,walls,solids});
  const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,solid=false)=>{if(solid)solids.push({x,z,w,d});return part(group,c,x,y,z,w,h,d);};
  box(navy,0,-.30,0,half*2+.24,.45,depth*2+.25);
  for(let x=-half+.18,i=0;x<half;x+=.36,i++)box(i%2?0xc69973:0xbc8a66,x,-.065,0,.35,.13,depth*2);
  for(const side of [-1,1]){
   const wall=walls[side<0?0:1]!;
   part(wall,ivory,side*half,.77,0,.19,1.55,2*depth);
   part(wall,wood,side*half,.20,0,.22,.21,2*depth+.1);
   for(let z=-depth+1;z<depth-.35;z+=1.55){part(wall,navy,side*half,1.8,z,.18,.68,1.28);part(wall,glass,side*(half-.102),1.8,z,.024,.54,1.13);}
  }
  for(const sign of [-1,1]){part(walls[sign<0?2:3]!,ivory,0,.67,sign*depth,half*2,1.34,.19);part(walls[sign<0?2:3]!,wood,0,.16,sign*depth,half*2,.18,.23);}
  function kitchen(x:number,z:number){
   box(navy,x,.52,z,1.00,1.04,2.38,true);box(ivory,x,1.05,z,1.07,.13,2.44);
   box(ink,x,1.124,z+.68,.76,.035,.80);for(const a of [-.19,.19])for(const b of [.49,.84])part(group,0x697581,x+a,1.152,z+b,.125,.025,.125,'tire');
   box(0xa2b4b2,x,1.126,z-.47,.59,.028,.55);box(0x526a74,x,1.142,z-.47,.42,.018,.36);box(brass,x+.27,1.28,z-.47,.043,.29,.052);box(brass,x+.19,1.41,z-.47,.21,.043,.051);
   box(0xb9c2c0,x,.55,z-1.70,.99,1.1,.75,true);box(ink,x-.36,.71,z-1.70,.055,.32,.05);
  }
  function bed(x:number,z:number,c:number){
   box(wood,x,.23,z,1.19,.46,2.05,true);box(ivory,x,.54,z,1.14,.21,1.98);box(c,x,.68,z+.26,1.15,.106,1.36);box(0xffead2,x,.72,z-.66,.70,.16,.39);box(wood,x,.67,z-1.03,1.22,1.32,.15);
   box(wood,x+(x>0?-1:1)*.97,.29,z-.68,.55,.57,.55,true);part(group,brass,x+(x>0?-1:1)*.97,.72,z-.68,.19,.24,.19,'cone');
  }
  function lounge(x:number,z:number,len:number){
   box(teal,x,.31,z,.82,.62,len,true);box(navy,x-.37,.76,z,.22,.60,len);box(0x8eb2a2,x+.08,.68,z,.59,.15,len-.12);
   for(const step of [-1,1]){box(teal,x,.73,z+step*(len/2-.08),.83,.36,.18);box(brass,x-.08,.83,z+step*len*.23,.27,.25,.28);}
   box(wood,x+1.25,.24,z,.65,.48,1.05,true);box(0xdce5d3,x+1.25,.50,z,.69,.08,1.08);
  }
  if(!yacht){lounge(-1.5,.19,1.55);box(navy,1.44,.54,-1.31,.96,1.07,1.06,true);box(wood,1.44,1.10,-1.31,1.06,.12,1.09);box(ink,1.45,1.23,-1.39,.60,.17,.28);}
  else{
   // Low cutaway partitions keep the cabins and their open doorways visible from the chase camera.
   const partition=(x:number,z:number,w:number,d:number)=>{box(ivory,x,.62,z,w,1.24,d,true);box(wood,x,1.25,z,w+.026,.065,d+.029);};
   if(f===0){
    for(const x of [-3.64,-.77,.77,3.64])partition(x,-1.77,1.32,.14);
    partition(0,-3.56,.15,3.45);bed(-3.30,-3.72,0x527f91);bed(3.25,-3.72,0xc48264);
    box(0xc2785e,-2.10,.016,1.04,2.75,.026,2.8);lounge(-3.31,.88,2.28);kitchen(3.56,1.79);
   }else{
    partition(-2.55,-1.60,3.43,.14);partition(2.54,-1.60,3.46,.14);bed(-2.79,-3.54,0x61948f);
    box(wood,3.43,.47,-3.85,1.05,.94,1.33,true);box(ivory,3.43,.95,-3.85,1.12,.10,1.39);
    lounge(-3.30,1.17,2.05);kitchen(3.56,1.53);
   }
   if(f===0)for(let i=0;i<12;i++){const y=(i+1)*level/12;box(i%2?wood:0xb68a66,.05,y/2,4.90-i*.18,.99,y,.181);}
   else {box(navy,.05,.03,4.75,1.15,.05,.94);box(wood,.67,.47,4.80,.08,.93,.93);}
   box(brass,.05,.027,3.54,1.09,.035,.21);
  }
  if(f===0){box(navy,hatch.x,.025,hatch.z,.99,.043,.80);for(const x of [-.43,.43])box(brass,hatch.x+x,.051,hatch.z,.046,.022,.71);}
 }
 const height=(floor:number)=>floor*level;
 function valid(floor:number,x:number,z:number,r=.34){return Math.abs(x)<half-r&&Math.abs(z)<depth-r&&!floorData[floor]!.solids.some(a=>Math.abs(x-a.x)<a.w/2+r&&Math.abs(z-a.z)<a.d/2+r);}
 function view(floor:number,x:number,z:number){floorData.forEach(({group,walls},i)=>{group.visible=i===floor;walls[0]!.visible=x>-half;walls[1]!.visible=x<half;walls[2]!.visible=z>-depth;walls[3]!.visible=z<depth;});}
 function location(floor:number,x:number,z:number){if(!yacht)return 'Cabina del bote';if(z<-1.85)return floor===1?'Camarote 3':x<0?'Camarote 1':'Camarote 2';if(x>1.7&&z>-.9)return floor===1?'Cocina 2':'Cocina 1';if(x<-1.05&&z<3.5)return floor===1?'Salón de cubierta':'Sala principal';return floor?'Cubierta superior':'Cubierta inferior';}
 return {scene,valid,view,height,hatch,stairs,location,yacht};
}
