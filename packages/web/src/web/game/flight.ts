import {fields,otherCity,runwayX,stand,type City} from './airfields';

export type FlightPhase='parked'|'taxi'|'runway'|'air'|'approach'|'unload';
export type FlightInput={power:boolean;climb:number;descend:boolean;turn:number;land:boolean};
export type Flight={from:City;to:City;slot:number;parkedSlot:number;auto:boolean;phase:FlightPhase;x:number;y:number;z:number;yaw:number;speed:number;climb:number;bank:number;pitch:number;leg:number;settled:boolean};
const pi=Math.PI, clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const angle=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
const blend=(a:number,b:number,t:number)=>a+(b-a)*t;
const hd=(f:Flight)=>f.from===0?1:-1;
const cruise=235;
const takeoff=41;
export function createFlight(from:City,slot:number,auto=false,parkedSlot=slot):Flight{
 const a=fields[from],p=stand(a,slot);return {from,to:otherCity(from),slot,parkedSlot,auto,phase:'parked',...p,y:a.y,yaw:0,speed:0,climb:0,bank:0,pitch:0,leg:0,settled:false};
}
export const distanceToDestination=(f:Flight)=>Math.hypot(runwayX-f.x,(f.from===0?fields[f.to].north:fields[f.to].south)-f.z);
function moveTo(f:Flight,x:number,z:number,dt:number,speed:number){
 const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz);f.speed=speed;
 if(d<.04){f.x=x;f.z=z;return true;}
 f.yaw+=angle(Math.atan2(dx,dz)-f.yaw)*Math.min(1,dt*2.65);
 const p=Math.min(1,speed*dt/d);f.x+=dx*p;f.z+=dz*p;return p===1;
}
export function stepFlight(f:Flight,u:FlightInput,dt:number){
 const from=fields[f.from],to=fields[f.to],dir=hd(f),heading=dir===1?0:pi;
 if(f.phase==='parked'){if(u.power||f.auto){f.phase='taxi';f.leg=0;}return;}
 if(f.phase==='taxi'){
  const targets=[[f.x,from.z+100],[380,from.z+100],[380,dir===1?from.north+4:from.south-4],[runwayX,dir===1?from.north+4:from.south-4]];
  const p=targets[f.leg]!;if(moveTo(f,p[0]!,p[1]!,dt,18)){f.leg++;if(f.leg===targets.length){f.phase='runway';f.speed=0;f.yaw=heading;}}return;
 }
 if(f.phase==='runway'){
  f.speed=clamp(f.speed+dt*((u.power||f.auto)?15:u.descend?-27:-5),0,69);
  f.z+=f.speed*dt*dir;
  if(f.speed>=takeoff&&(f.auto||u.climb>.09)){
   f.phase='air';f.climb=8;f.pitch=.15;f.y+=.2;
  }else if(dir===1?f.z>from.south-20:f.z<from.north+20){f.z=dir===1?from.north+4:from.south-4;f.speed=0;}
  return;
 }
 if(f.phase==='air'){
  const threshold=dir===1?to.north+12:to.south-12;
  const remaining=(threshold-f.z)*dir;
  if((u.land&&distanceToDestination(f)<2650)||(f.auto&&remaining<1990)||(!f.auto&&u.descend&&remaining>0&&remaining<720&&Math.abs(f.x-runwayX)<20&&Math.abs(angle(heading-f.yaw))<.26&&f.y<to.y+115&&f.speed<103)){
   f.phase='approach';f.leg=0;f.settled=false;return;
  }
  if(f.auto){
   f.yaw=heading;f.speed=clamp(f.speed+dt*32,0,cruise);
   const target=clamp(Math.min((f.z-from.z)*dir*.28,remaining*.15),80,282)+from.y;
   f.climb=blend(f.climb,clamp((target-f.y)*.30,-32,34),dt*2);
  }else{
   f.speed=clamp(f.speed+dt*(u.power?31:-5.75),29,cruise);
   f.yaw+=u.turn*dt*(f.speed<85?.76:.46);
   const vertical=u.descend?-Math.min(62,f.speed*.37):Math.max(0,u.climb)*Math.min(58,f.speed*.37)+(f.speed<39?-8:0);
   f.climb=blend(f.climb,vertical,Math.min(1,dt*2.7));
  }
  f.bank=blend(f.bank,(f.auto?0:-u.turn*.51),Math.min(1,dt*3));
  f.pitch=blend(f.pitch,Math.atan2(f.climb,f.speed),Math.min(1,dt*4));
  const minAltitude=f.y>=26?26:from.y+.10;
  f.y=clamp(f.y+f.climb*dt,minAltitude,425);
  f.x=clamp(f.x+Math.sin(f.yaw)*f.speed*dt,-1260,1260);
  f.z=clamp(f.z+Math.cos(f.yaw)*f.speed*dt,-650,fields[1].bottom+680);
  return;
 }
 if(f.phase==='approach'){
  const start=dir===1?to.north-565:to.south+565;
  const touch=dir===1?to.north+26:to.south-26;
  const end=dir===1?to.north+131:to.south-131;
  const speed=f.leg===0?Math.max(78,f.speed-dt*65):f.leg===1?Math.max(43,f.speed-dt*7):Math.max(13,f.speed-dt*10);
  const before=f.y;
  if(f.leg===0){
   const close=moveTo(f,runwayX,start,dt,speed);f.y=blend(f.y,to.y+101,Math.min(1,dt*.72));
   if(close){f.leg++;f.yaw=heading;}
  }else if(f.leg===1){
   const d=(touch-f.z)*dir;
   const close=moveTo(f,runwayX,touch,dt,speed);f.y=to.y+Math.max(0,(touch-f.z)*dir)*Math.max(.10,Math.min(.18,(f.y-to.y)/Math.max(1,d)));
   if(close){f.leg++;f.settled=true;f.y=to.y;}
  }else if(f.leg===2){
   if(moveTo(f,runwayX,end,dt,speed)){f.leg++;}
  }else {
   const park=stand(to,f.parkedSlot),targets=[[380,end],[380,to.z+100],[park.x,to.z+100],[park.x,park.z]],p=targets[f.leg-3]!;
   if(moveTo(f,p[0]!,p[1]!,dt,17)){f.leg++;if(f.leg>=7){f.phase='unload';f.yaw=0;f.speed=0;}}
  }
  f.climb=(f.y-before)/Math.max(dt,.001);f.bank=blend(f.bank,0,Math.min(1,dt*2));f.pitch=f.settled?0:blend(f.pitch,clamp(Math.atan2(f.climb,Math.max(42,f.speed)),-.19,.19),Math.min(1,dt*3));
 }
}
