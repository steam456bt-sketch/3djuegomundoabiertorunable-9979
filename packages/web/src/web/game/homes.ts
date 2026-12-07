import * as T from 'three';
import {part} from './models';
import type {Place} from './data';

export function homeTraits(id:string,tier?:string){
 const hash=Array.from(id).reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261);
 const float=tier==='Flotante',luxury=tier==='De lujo'||tier==='Ultramillonaria';
 const floors=float?2:luxury?2+hash%3:1;
 return {hash,floors,beds:float||luxury?2+(hash>>>4)%3:1,kitchens:float||luxury?1+(hash>>>8)%2:1,baths:float||luxury?1+(hash>>>12)%3:1};
}

type Room='Sala'|'Cuarto'|'Cocina'|'Baño'|'Estudio';
export function floorPlans(home:Place){
 const t=homeTraits(home.id,home.tier),plans=Array.from({length:t.floors},()=>[] as {type:Room;name:string}[]);
 plans[0]!.push({type:'Sala',name:'Sala'});
 const distribute=(type:Room,count:number,offset:number)=>{
  for(let i=0;i<count;i++)plans[(i+offset)%t.floors]!.push({type,name:count>1?`${type} ${i+1}`:type});
 };
 distribute('Cocina',t.kitchens,0);distribute('Cuarto',t.beds,t.floors>1?1:0);distribute('Baño',t.baths,(t.hash>>>18)%t.floors);
 return plans.map((rooms,i)=>rooms.length?rooms:[{type:'Estudio' as const,name:i%2?'Biblioteca':'Mirador'}]);
}

export function makeResidence(home:Place,floor:number){
 const {hash,floors}=homeTraits(home.id,home.tier),rooms=floorPlans(home)[floor]!;
 const scene=new T.Scene(),g=new T.Group(),walls=new T.Group();scene.add(g,walls);
 const hue=(hash*.61803398875+floor*.097)%1;
 const tint=(delta:number,s:number,l:number)=>new T.Color().setHSL((hue+delta+1)%1,s,l).getHex();
 const cabin=home.tier==='Cabaña oculta',wood=cabin?0x684531:tint(.09,.32,.29),cream=cabin?0xc19268:tint(0,.28,.81),accent=tint(0,.55,.41),textile=tint(.15,.47,.42),floorColor=tint(.07,.30,.53),glass=0x88bbbe;
 scene.background=new T.Color(tint(.02,.22,.22));scene.add(new T.HemisphereLight(0xfff4e6,0xc4b5b2,2));
 const light=new T.DirectionalLight(0xffe9d7,2.25);light.position.set(-3,9,6);scene.add(light);
 const width=cabin?14.1:15.9+((hash>>>20)%5)*.47,depth=(rooms.length>4?19:13.7)+((hash>>>16)%5)*.43,edge=depth/2,aisle=1.39+((hash>>>10)%3)*.095;
 const solids:{x:number;z:number;w:number;d:number}[]=[];
 const put=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,solid=false,group=g)=>{if(solid)solids.push({x,z,w,d});return part(group,c,x,y,z,w,h,d);};
 function plaque(text:string,x:number,z:number){
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=70;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#292b37';ctx.fillRect(0,0,320,70);ctx.fillStyle='#fff0d8';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,160,35,302);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(2.08,.46),new T.MeshBasicMaterial({map}));m.rotation.x=-Math.PI/2;m.position.set(x,.029,z);g.add(m);
 }
 put(floorColor,0,-.14,0,width+.28,.24,depth+.24);
 for(let i=0;i<30;i++){const c=tint(i%3*.006,.26+.045*(i%4),.45+.045*(i%3));put(c,(i-14.5)*width/30,-.022,0,width/30-.017,.042,depth);}
 const rim=(x:number,z:number,w:number,d:number,side:number)=>{const group=new T.Group();group.userData.side=side;walls.add(group);put(cream,x,1.4,z,w,2.8,d,false,group);put(wood,x,.13,z,w+.015,.24,d+.015,false,group);return group;};
 for(const s of [-1,1]){
  const wall=rim(s*width/2,0,.18,depth,s);
  for(let j=-1;j<=1;j++){put(wood,s*(width/2-.12),1.69,j*depth*.28,.14,1.66,2.88,false,wall);put(glass,s*(width/2-.205),1.69,j*depth*.28,.06,1.45,2.68,false,wall);}
 }
 if(cabin){for(let z=-edge+1;z<edge;z+=2.2)for(const side of [-1,1])put(wood,side*(width/2-.20),1.55,z,.30,2.72,.19);
  put(0x51434a,-2.48,.42,-edge+.80,.59,.83,.63,true);put(0x51434a,-2.48,1.18,-edge+.91,.16,.96,.16);put(0xd59964,-2.48,.41,-edge+1.13,.36,.25,.025);}
 rim(0,-edge,width,.17,-2);const entranceGap=2.28,frontWidth=(width-entranceGap)/2;
 for(const s of [-1,1])rim(s*(entranceGap+frontWidth)/2,edge,frontWidth,.17,2);
 const mirror=(hash>>>6&1)?1:-1,order=[...rooms],shift=(hash>>>17)%rooms.length;
 order.push(...order.splice(0,shift));if(hash>>>19&1)order.reverse();
 for(let i=0;i<order.length;i++){
  const {type,name}=order[i]!,side=(i%2===0?1:-1)*mirror, rows=Math.ceil((order.length-i%2)/2),span=(depth-2.6)/rows,cz=-edge+.40+span*(Math.floor(i/2)+.5),half=(width/2-aisle)/2,cx=side*(aisle+half),margin=span*.5;
  put(type==='Baño'?tint(.46,.21,.59):tint(.06*(i+1),.32,.47),cx,.004,cz,half*2-.14,.022,span-.20);
  plaque(name,side*(aisle+.97),cz);
  if(i>1)put(cream,cx,.69,cz-margin,half*2,1.38,.18,true);
  for(const end of [-1,1]){const wing=(span-1.72)*.5;if(wing>.2)put(cream,side*aisle,.73,cz+end*(margin-wing*.5),.16,1.46,wing,true);}
  const at=(offset:number)=>cx+offset*side;
  const back=cz-Math.min(1.3,margin*.57);
  if(type==='Cuarto'){
   put(wood,at(1.02),.26,cz,2.16,.52,2.25,true);put(cream,at(1.02),.60,cz,2.04,.24,2.16);put(accent,at(1.02),.745,cz+.34,2.06,.08,1.42);
   for(const off of [.53,1.53])put(0xf5ead7,at(off),.76,cz-.67,.71,.13,.42);
   put(wood,at(-.64),.34,cz-.75,.64,.68,.55,true);put(textile,at(1.02),.68,cz-1.08,2.18,1.36,.13);
  }else if(type==='Cocina'){
   for(let j=0;j<3;j++){put(accent,at(.15+j*.88),.5,back,.84,1,.82,true);put(cream,at(.15+j*.88),1.025,back,.88,.075,.86);}
   put(glass,at(.15),1.068,back,.57,.018,.52);put(0xa3b8ba,at(.15),1.20,back-.24,.06,.26,.06);
   for(const off of [1.71,2.06])put(0x292d32,at(off),1.075,back,.20,.026,.29);
   put(0xdbdfd2,at(-.85),.86,back,.84,1.72,.84,true);
   put(wood,at(.75),.57,cz+Math.min(1.1,margin*.53),1.67,.12,.69,true);put(accent,at(.75),.27,cz+Math.min(1.1,margin*.53),.18,.49,.56);
  }else if(type==='Baño'){
   put(0xd3eee1,at(1.62),.14,back+.56,1.40,.28,1.55,true);put(glass,at(2.29),.84,back+.55,.06,1.43,1.55);
   put(0xf6eddf,at(-.10),.46,back,.75,.91,.59,true);put(glass,at(-.10),.93,back,.48,.031,.41);
   put(0xf3f4ea,at(.47),.42,cz+Math.min(1,margin*.48),.46,.79,.61,true);put(0xc0d6d5,at(.47),.51,cz+Math.min(1,margin*.48)+.24,.41,.07,.41);
  }else{
   put(wood,at(2.27),.76,cz,.42,1.52,Math.min(2.75,span-.42),true);
   for(let j=0;j<4;j++)put(tint(j*.12,.53,.59),at(2.04),1.01,cz+(j-1.5)*.28,.13,.31,.21);
   const pattern=(hash>>>((floor+i)%16))&3;
   if(type==='Estudio'||pattern===3){put(textile,at(.65),.68,back,1.88,.16,.71,true);put(wood,at(.65),.32,back,.23,.62,.68);put(accent,at(.73),.33,cz+.31,.66,.54,.61,true);}
   else{put(textile,at(.92),.40,back,2.28,.66,.86,true);put(accent,at(.92),.76,back-.34,2.28,.80,.21);put(wood,at(.93),.36,cz+.30,1.23,.16,.72,true);if(pattern===1)put(accent,at(1.98),.42,cz+1,.67,.72,.70,true);}
   part(g,0x6d9b67,at(2.17),.70,cz+Math.min(1.23,margin*.69),.45,.78,.45,'ico');
  }
 }
 const door=floor===0?{x:0,z:edge-.60}:null;
 const stairsUp=floor<floors-1?{x:.0,z:-edge+.94}:null,stairsDown=floor>0?{x:0,z:edge-.78}:null;
 for(const [s,label] of [[stairsUp,'Subir'],[stairsDown,'Bajar']] as const)if(s){
  plaque(label,s.x,s.z);const way=label==='Subir'?-1:1;
  for(let j=0;j<4;j++)put(j%2?wood:accent,.0,.07+j*.09,s.z+way*(.4+j*.15),1.28,.14+j*.17,.17);
 }
 const spawn={x:0,z:edge-1.55};plaque(`${home.name} · ${floor+1}`,0,Math.max(-.3,edge-2.9));
 const valid=(x:number,z:number,r=.33)=>Math.abs(x)<width/2-r&&Math.abs(z)<edge-r&&!solids.some(v=>Math.abs(x-v.x)<v.w/2+r&&Math.abs(z-v.z)<v.d/2+r);
 return {scene,door,stairsUp,stairsDown,spawn,valid,counter:null,view(x:number,z:number){for(const wall of walls.children){const side=Number(wall.userData.side);wall.visible=side===-2?z>-edge+.13:side===2?z<edge-.55:side*x<width/2-.47;}},dispose(){scene.traverse(o=>{if(o instanceof T.Mesh&&o.material instanceof T.MeshBasicMaterial&&o.material.map){o.geometry.dispose();o.material.map.dispose();o.material.dispose();}});}};
}
export type Residence=ReturnType<typeof makeResidence>;
