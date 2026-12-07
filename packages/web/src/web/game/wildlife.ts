import * as T from 'three';
import {part} from './models';
import {altitude,peaks,trails,hiddenCabins} from './mountains';

type Species='Oso amistoso'|'Venado'|'Jabalí'|'Zorro';
export function makeWildlife(scene:T.Scene){
 return peaks.flatMap((_,i)=>(['Oso amistoso','Venado','Jabalí','Zorro'] as Species[]).map((name,j)=>{
  const p=trails[i]![27+j*19]!,x=p.x+(j%2===0?-1:1)*(6+j),z=p.z+3;
  const root=new T.Group(),body=new T.Group();root.add(body);scene.add(root);
  const bear=j===0,deer=j===1,boar=j===2,base=[0x8a5640,0xaa784d,0x665052,0xd87744][j]!,dark=[0x4a332d,0x735044,0x352e34,0x683d32][j]!,pale=[0xd1a382,0xe2b994,0xc39f8c,0xf5ddbb][j]!;
  const h=bear?1.06:deer?1.20:boar?.65:.54,w=bear?.84:deer?.48:boar?.56:.37,length=bear?1.36:deer?1.14:boar?.93:.77;
  const add=(c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>part(body,c,x,y,z,w,h,d,'ico');
  add(base,0,h,0,w,bear?.86:deer?.54:.47,length);
  const headY=h+(deer?.40:bear?.16:.07),headZ=length*.56;
  add(base,0,headY-.20,length*.31,w*.56,.53,.56);add(base,0,headY,headZ,w*.71,w*.71,w*.72);
  add(pale,0,headY-w*.13,headZ+w*.29,w*.54,w*.31,w*.48);add(dark,0,headY-w*.08,headZ+w*.49,w*.27,w*.18,w*.19);
  for(const side of [-1,1]){
   add(0x312829,side*w*.24,headY+w*.13,headZ+w*.256,w*.096,w*.093,w*.106);
   add(base,side*w*.30,headY+w*.37,headZ-w*.12,w*.27,w*(deer||j===3?.52:.25),w*.23).rotation.z=side*-.34;
   if(deer)for(let k=0;k<3;k++)part(body,0xd7b99a,side*(w*.26+k*.043),headY+.28+k*.115,headZ-.074+k*.038,.045,.25,.044).rotation.z=-side*(.21+k*.38);
   if(boar)add(0xe8d8bb,side*.177,headY-.107,headZ+.26,.073,.185,.075);
  }
  const tail=add(j===3?pale:base,0,h-.05,-length*.52,w*.36,w*.32,j===3?.63:.28);tail.rotation.x=-.34;
  const legs:T.Group[]=[];
  for(const side of [-1,1])for(const end of [-1,1]){
   const leg=new T.Group();leg.position.set(side*w*.31,h-.035,end*length*.31);body.add(leg);legs.push(leg);
   const lw=bear?.22:deer?.105:.125;
   part(leg,base,0,-h*.39,0,lw,h*.84,lw,'ico');part(leg,dark,0,-h*.87,.027,lw,.15,lw*.94,'ico');
  }
  return {name,bear,root,body,legs,x,z,nowX:x,nowZ:z,face:0,phase:i*2.4+j*1.77,petUntil:0};
 }));
}
export function stepWildlife(list:ReturnType<typeof makeWildlife>,time:number,dt:number,players:readonly {x:number;z:number;inside:unknown;ride:unknown}[]){
 for(const a of list){
  const player=players.filter(p=>!p.inside&&!p.ride).find(p=>Math.hypot(p.x-a.nowX,p.z-a.nowZ)<(a.bear?8:7));
  const flee=player&&!a.bear,follow=player&&a.bear;
  const phase=time*.25+a.phase;
  let tx=a.x+Math.cos(phase)*5.5,tz=a.z+Math.sin(phase)*4.5;
  if(flee){const angle=Math.atan2(a.nowX-player.x,a.nowZ-player.z);tx=a.x+Math.sin(angle)*12;tz=a.z+Math.cos(angle)*12;}
  if(follow){tx=player.x;tz=player.z;}
  const dx=tx-a.nowX,dz=tz-a.nowZ,d=Math.hypot(dx,dz),stride=d>(follow?1.50:.15)&&a.petUntil<time?Math.min(d,dt*(flee?4.8:follow?2.25:1.62)):0;
  if(stride){const nx=a.nowX+dx/d*stride,nz=a.nowZ+dz/d*stride;if(!hiddenCabins.some(p=>Math.hypot(nx-p.x,nz-p.z)<8)){a.nowX=nx;a.nowZ=nz;}}
  a.root.visible=players.some(p=>!p.inside&&Math.hypot(p.x-a.nowX,p.z-a.nowZ)<125);
  if(!a.root.visible)continue;
  if(d>.05){const yaw=Math.atan2(dx,dz);a.face+=Math.atan2(Math.sin(yaw-a.face),Math.cos(yaw-a.face))*Math.min(1,dt*7);}
  a.root.position.set(a.nowX,altitude(a.nowX,a.nowZ)+.03,a.nowZ);a.root.rotation.y=a.face;
  a.body.rotation.z=a.petUntil>time?.15*Math.sin(time*8):0;
  a.body.position.y=stride?Math.sin(time*13+a.phase)**2*.057:0;
  a.legs.forEach((l,i)=>{l.rotation.x=stride?Math.sin(time*(flee?13:8)+a.phase)*(.51*((i===0||i===3)?1:-1)):0;});
 }
}
