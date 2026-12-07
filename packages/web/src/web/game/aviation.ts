import * as T from 'three';
import {animateBody,batch,part,type Human} from './models';
import {fields,fieldAt,inTerminal,makeAirfield,otherCity,runwayX,stand,terminalDoors,terminalFloor,uniform,type Airfield,type City} from './airfields';
import {cabinEntry,cabinValid,cockpitSeat,flightCrew,lavatory,makeJet,windowSeat,type Jet} from './jet';
import {createFlight,distanceToDestination,stepFlight,type Flight,type FlightInput} from './flight';
import type {Hud,Look,OpenShop} from './data';

type Terminal={kind:'terminal';a:Airfield;floor:0|1;x:number;z:number};
type Ramp={kind:'ramp';a:Airfield};
type OnJet={kind:'jet';f:Flight;jet:Jet;crew:ReturnType<typeof flightCrew>;x:number;z:number;seat:boolean;wc:boolean};
export type Aviation=Terminal|Ramp|OnJet;
export type AviationProfile={cash:number;pilotLicense?:boolean;airTicket?:City;airParty?:boolean};
export type Aviator={x:number;z:number;yaw:number;angle:number;pitch:number;first:boolean;air:Aviation|null;cam:T.PerspectiveCamera;pos:T.Vector3;model:Human;animal:{root:T.Group};ring:T.Object3D;look:Look;profile:AviationProfile;waypoint:{x:number;z:number;name:string}|null};
export type AviationInput=FlightInput&{action:boolean;enter:boolean;exit:boolean;forward:number;side:number;cameraSide:number;cameraPitch:number;sprint:boolean};
const dist=(x:number,z:number,p:{x:number;z:number})=>Math.hypot(x-p.x,z-p.z);
const near=(x:number,z:number,p:{x:number;z:number},d=3)=>dist(x,z,p)<d;
const turnDiff=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
const clamp=T.MathUtils.clamp;
export const airportCatalog=(a:Airfield)=>[
 {id:'air-ticket',name:`Vuelo a ${fields[otherCity(a.id)].city}`,detail:'Solo ida · puerta G01 del segundo piso',price:320,color:0x6de9f2},
 {id:'air-license',name:'Licencia de piloto',detail:'Acceso permanente a G02 · uniforme y gorra incluidos',price:3400,color:0xffcf71},
 {id:'air-solo',name:'Volar solo',detail:'Prepara tu siguiente despegue sin pasajeros',price:0,color:0x95b1bf},
 {id:'air-party',name:'Llevar pasajeros NPC',detail:'Prepara el próximo vuelo con viajeros y tripulación',price:0,color:0xff8b77},
];
export function buyAviation(p:AviationProfile,a:Airfield,id:string|undefined,admin:boolean){
 const item=airportCatalog(a).find(o=>o.id===id);if(!item)return 'Elige una opción de recepción.';
 if(id==='air-license'&&p.pilotLicense)return 'Ya tienes la licencia de piloto.';
 if(id==='air-ticket'&&p.airTicket===a.id)return 'Ya tienes un pasaje para este vuelo.';
 if((id==='air-solo'||id==='air-party')&&!p.pilotLicense)return 'Compra primero la licencia de piloto.';
 if(!admin&&p.cash<item.price)return 'No tienes dinero suficiente.';
 if(!admin)p.cash-=item.price;
 if(id==='air-license')p.pilotLicense=true;
 if(id==='air-ticket')p.airTicket=a.id;
 if(id==='air-solo'||id==='air-party')p.airParty=id==='air-party';
 return null;
}
export function mountAviation(scene:T.Scene){
 const airports=fields.map(a=>{const f=makeAirfield(a);scene.add(f.root);return f;});
 const parked=fields.map(a=>Array.from({length:4},(_,i)=>{const jet=makeJet(),p=stand(a,i);jet.root.position.set(p.x,a.y,p.z);scene.add(jet.root);return jet;}));
 const uniforms=new Map<Aviator,Human>();
 const active=new Set<OnJet>();const pool:Jet[]=[makeJet(),makeJet()];for(const jet of pool){jet.root.visible=false;scene.add(jet.root);}
 const cloudbanks=Array.from({length:25},(_,j)=>{const g=new T.Group();g.position.z=920+j*975;
  for(let i=0;i<15;i++){
   const x=270+Math.sin(j*2.53+i*1.484)*(210+(i%3)*174),y=102+(i%4)*70,z=Math.cos(j*1.7+i*1.39)*276;
   part(g,0xeec8bf,x,y,z,26+(i%5)*11,6+(i%5)*2.60,16+(i%6)*8,'sphere');
   part(g,0xf1d3c9,x+20,y+6,z+5,37,12,27,'sphere');
  }
  batch(g);scene.add(g);return g;
 });
 const aPos=new T.Vector3(),aim=new T.Vector3(),up=new T.Vector3();
 function setLens(p:Aviator,near:number,far:number){if(p.cam.near!==near||p.cam.far!==far){p.cam.near=near;p.cam.far=far;p.cam.updateProjectionMatrix();}}
 function prep(p:Aviator){const h=uniforms.get(p);if(h)h.root.visible=false;p.ring.visible=false;p.animal.root.visible=false;p.first=false;p.pitch=.15;p.cam.up.set(0,1,0);p.waypoint=null;}
 function poseAt(p:Aviator,x:number,z:number,a:number){p.x=x;p.z=z;p.yaw=p.angle=a;}
 function terminal(p:Aviator,a:Airfield,floor:0|1,x:number,z:number,yaw:number){
  prep(p);p.air={kind:'terminal',a,floor,x,z};poseAt(p,a.x+x,a.z+z,yaw);
  p.pos.set(p.x,a.y+floor*terminalFloor+3,p.z-Math.cos(yaw)*4);p.model.root.position.set(p.x,a.y+floor*terminalFloor+.44,p.z);
 }
 function exit(p:Aviator,a:Airfield){prep(p);p.air=null;poseAt(p,a.place.x,a.place.z-.4,Math.PI);p.pos.set(p.x,a.y+4,p.z+5);setLens(p,.4,1400);}
 function board(p:Aviator,a:Airfield,slot:number,auto:boolean){
  const jet=pool.find(j=>![...active].some(o=>o.jet===j));if(!jet)return false;
  if([...active].some(j=>j.f.from===a.id&&j.f.slot===slot&&['parked','taxi'].includes(j.f.phase)))return false;
  const destination=otherCity(a.id);
  const unavailable=(candidate:number)=>[...active].some(j=>(j.f.to===destination&&j.f.parkedSlot===candidate)||(j.f.from===destination&&j.f.slot===candidate&&['parked','taxi'].includes(j.f.phase)));
  const arrival=(auto?[0,2,3,1]:[slot,2,3,1,0]).find(i=>!unavailable(i));if(arrival===undefined)return false;
  prep(p);const f=createFlight(a.id,slot,auto,arrival),crew=flightCrew(p.look,auto,auto||!!p.profile.airParty);
  jet.cockpit.add(crew.pilot.root);for(const h of crew.people)jet.cabin.add(h.root);
  const on:OnJet={kind:'jet',f,jet,crew,x:cabinEntry.x,z:cabinEntry.z,seat:false,wc:false};
  active.add(on);p.air=on;poseAt(p,f.x,f.z,auto?Math.PI:0);p.first=auto;p.pitch=0;
  jet.root.position.set(f.x,f.y,f.z);jet.root.rotation.set(0,0,0);jet.root.visible=true;jet.cabin.visible=true;jet.cockpit.visible=true;return true;
 }
 function disembark(p:Aviator,on:OnJet){
  on.crew.pilot.root.removeFromParent();on.crew.people.forEach(h=>h.root.removeFromParent());active.delete(on);on.jet.root.visible=false;on.jet.cockpit.visible=false;on.jet.cabin.visible=false;
  const arrived=on.f.phase==='unload',a=fields[arrived?on.f.to:on.f.from];
  terminal(p,a,1,on.f.auto?1:25,19.6,Math.PI);
 }
 function worldCamera(p:Aviator,y:number,dt:number,first:boolean){
  p.cam.up.set(0,1,0);setLens(p,first?.055:.32,1400);
  if(first){p.pos.set(p.x,y+2.36,p.z);aim.set(Math.sin(p.yaw)*Math.cos(p.pitch),-Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)).add(p.pos);}
  else {const d=p.air?.kind==='terminal'?6.2:9.0;aPos.set(p.x-Math.sin(p.yaw)*d,y+4.75,p.z-Math.cos(p.yaw)*d);
   if(p.air?.kind==='terminal'){const a=p.air.a;aPos.x=clamp(aPos.x,a.x-36.8,a.x+36.8);aPos.z=clamp(aPos.z,a.z-25.9,a.z+25.9);}
   if(p.pos.distanceTo(aPos)>27)p.pos.copy(aPos);else p.pos.lerp(aPos,Math.min(1,dt*8));aim.set(p.x+Math.sin(p.yaw)*1.5,y+1.5,p.z+Math.cos(p.yaw)*1.5);}
  p.cam.position.copy(p.pos);p.cam.lookAt(aim);
 }
 function foot(p:Aviator,u:AviationInput,dt:number,t:number,y:number,valid:(x:number,z:number)=>boolean){
  const moving=Math.min(1,Math.hypot(u.forward,u.side)),speed=(u.sprint?10.2:5.9)*moving;
  if(moving>.035){const a=p.yaw-Math.atan2(u.side,u.forward),dx=Math.sin(a)*speed*dt,dz=Math.cos(a)*speed*dt;
   if(valid(p.x+dx,p.z))p.x+=dx;if(valid(p.x,p.z+dz))p.z+=dz;p.angle+=turnDiff(a-p.angle)*Math.min(1,dt*12);}
  let actor=p.model;
  if(p.air?.kind==='ramp'){
   let h=uniforms.get(p);if(!h){h=uniform(p.look,'pilot');uniforms.set(p,h);scene.add(h.root);}actor=h;p.model.root.visible=false;
  }
  actor.root.visible=!p.first;actor.root.position.set(p.x,y,p.z);actor.root.rotation.set(0,p.angle,0);animateBody(actor,t,speed);worldCamera(p,y,dt,p.first);
 }
 function open(p:Aviator,a:Airfield,i:number,shop:(s:OpenShop)=>void,cash:number){
  shop({place:a.place,player:i,cash,owned:false,pilotLicense:!!p.profile.pilotLicense,airTicket:p.profile.airTicket===a.id,airParty:!!p.profile.airParty});
 }
 function tick(p:Aviator,u:AviationInput,dt:number,t:number,i:number,cash:number,shop:(s:OpenShop)=>void,note:(s:string)=>void,save:()=>void){
  const s=p.air;if(!s)return;
  p.animal.root.visible=false;p.ring.visible=false;
  p.yaw-=u.cameraSide*dt*1.94;p.pitch=clamp(p.pitch-u.cameraPitch*dt*.85,-.68,.85);
  if(s.kind==='terminal'){
   if(u.action){
    if(s.floor===0&&near(s.x,s.z,terminalDoors.exit,3.4)){exit(p,s.a);return;}
    if(s.floor===0&&near(s.x,s.z,terminalDoors.counter,4.8)){open(p,s.a,i,shop,cash);return;}
    if(near(s.x,s.z,s.floor===0?terminalDoors.stairs:terminalDoors.stairsUp,2.7)){terminal(p,s.a,s.floor===0?1:0,22,s.floor===0?24.55:8,Math.PI);return;}
    if(s.floor===1&&near(s.x,s.z,terminalDoors.pilot,3.4)){
     if(!p.profile.pilotLicense)note('G02 restringida · Compra la licencia en recepción.');
     else {prep(p);p.air={kind:'ramp',a:s.a};poseAt(p,s.a.x+3,s.a.z+46,0);note('Plataforma autorizada · Acércate a un avión estacionado y pulsa Y.');return;}
    }
    if(s.floor===1&&near(s.x,s.z,terminalDoors.gate,3.4)){
     if(p.profile.airTicket!==s.a.id)note('Compra tu pasaje en recepción antes de embarcar.');
     else if(board(p,s.a,0,true)){delete p.profile.airTicket;save();note(`Vuelo hacia ${fields[otherCity(s.a.id)].city} · Puedes recorrer la cabina.`);return;}
     else note('El avión está ocupado. Inténtalo nuevamente cuando se libere.');
    }
   }
   foot(p,u,dt,t,s.a.y+(s.floor===0?.44:10.36),(x,z)=>inTerminal(x-s.a.x,z-s.a.z,s.floor));s.x=p.x-s.a.x;s.z=p.z-s.a.z;return;
  }
  if(s.kind==='ramp'){
   if((u.action||u.exit)&&near(p.x,p.z,{x:s.a.x+3,z:s.a.z+36},4.6)){terminal(p,s.a,1,25,19.6,Math.PI);return;}
   const slot=nearestStand(s.a,p.x,p.z);
   if(u.enter&&slot!==undefined){if(p.profile.pilotLicense&&board(p,s.a,slot,false)){note('Pulsa A para rodar y acelerar · Palanca abajo para despegar.');return;}note('Puesto ocupado · Prueba otro avión.');}
   foot(p,u,dt,t,s.a.y+.105,(x,z)=>x>s.a.x-37&&x<389&&z>s.a.z+30&&z<s.a.z+103);return;
  }
  const f=s.f;
  if((u.exit||u.enter)&&(f.phase==='unload'||(!f.auto&&f.phase==='parked'))){const arrived=f.phase==='unload';disembark(p,s);note(arrived?`Llegaste a ${fields[f.to].city}.`:'Regresaste a la terminal.');return;}
  stepFlight(f,u,dt);p.x=f.x;p.z=f.z;p.model.root.visible=false;
  const jet=s.jet;
  jet.root.position.set(f.x,f.y,f.z);jet.root.rotation.set(-f.pitch,f.yaw,f.bank,'YXZ');jet.root.updateMatrixWorld(true);
  jet.turn(u.turn*.65,f.pitch);
  if(f.auto){
   if(u.action){
    if(s.seat){s.seat=false;s.x=0;}
    else if(near(s.x,s.z,{x:0,z:windowSeat.z},1.0)){s.seat=true;s.x=windowSeat.x;s.z=windowSeat.z;p.yaw=Math.PI/2;p.pitch=.055;}
    else if(near(s.x,s.z,{x:0,z:lavatory.z},1.15)){s.wc=!s.wc;s.x=s.wc?lavatory.x:0;s.z=lavatory.z;p.yaw=s.wc?Math.PI/2:Math.PI;}
   }
   if(!s.seat){const dx=(Math.sin(p.yaw)*u.forward-Math.cos(p.yaw)*u.side)*2.65*dt,dz=(Math.cos(p.yaw)*u.forward+Math.sin(p.yaw)*u.side)*2.65*dt;
    if(cabinValid(s.x+dx,s.z))s.x+=dx;if(cabinValid(s.x,s.z+dz))s.z+=dz;}
  }
  setLens(p,.042,2100);
  if(f.auto){
   aPos.set(s.x,s.seat?3.58:3.62,s.z);aim.set(Math.sin(p.yaw)*Math.cos(p.pitch),-Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)).add(aPos);
   if(!p.first){aPos.set(clamp(s.x*.65,-1.25,1.25),3.99,clamp(s.z+.96,-8.9,7.44));aim.set(s.x,2.75,clamp(s.z-1.4,-9.5,7.3));}
   p.pos.copy(jet.root.localToWorld(aPos));jet.root.localToWorld(aim);up.set(0,1,0).transformDirection(jet.root.matrixWorld);
  }else if(p.first){
   if(Math.abs(u.cameraSide)<.05)p.yaw*=Math.max(0,1-dt*1.4);
   p.yaw=clamp(p.yaw,-.61,.61);p.pitch=clamp(p.pitch,-.30,.54);
   aPos.copy(cockpitSeat);aim.set(Math.sin(p.yaw),-.12-Math.sin(p.pitch)*.7,Math.cos(p.yaw)).add(aPos);
   p.pos.copy(jet.root.localToWorld(aPos));jet.root.localToWorld(aim);up.set(0,1,0).transformDirection(jet.root.matrixWorld);
  }else {
   const heading=f.yaw+clamp(p.yaw,-1.36,1.36);
   aPos.set(f.x-Math.sin(heading)*29,f.y+10.5+p.pitch*13,f.z-Math.cos(heading)*29);
   if(p.pos.distanceTo(aPos)>42)p.pos.copy(aPos);else p.pos.lerp(aPos,Math.min(1,dt*4.2));
   aim.set(f.x+Math.sin(f.yaw)*6,f.y+2.9,f.z+Math.cos(f.yaw)*6);up.set(0,1,0);
  }
  p.cam.up.copy(up);p.cam.position.copy(p.pos);p.cam.lookAt(aim);
 }
 function nearestStand(a:Airfield,x:number,z:number){return [1,2,3].find(slot=>{const p=stand(a,slot);return near(x,z,{x:p.x-3.5,z:p.z+5.7},7.7)||near(x,z,{x:p.x+3.5,z:p.z+5.7},7.7);});}
 function hud(p:Aviator,cash:number,notice:string):Hud|null{
  const s=p.air;if(!s)return null;
  const basic={x:p.x,z:p.z,yaw:p.yaw,cash,speed:0,near:'',region:'',driving:false,gear:null,interior:false,notice,first:p.first};
  if(s.kind==='terminal'){
   let nearLabel='';
   if(s.floor===0&&near(s.x,s.z,terminalDoors.exit,3.4))nearLabel='Salir del aeropuerto';
   else if(s.floor===0&&near(s.x,s.z,terminalDoors.counter,4.8))nearLabel='Recepción · Pasajes y licencia de piloto';
   else if(near(s.x,s.z,s.floor===0?terminalDoors.stairs:terminalDoors.stairsUp,2.7))nearLabel=s.floor===0?'Subir al piso 2 · Puertas':'Bajar al piso 1 · Recepción';
   else if(s.floor===1&&near(s.x,s.z,terminalDoors.gate,3.4))nearLabel=`G01 · Embarcar hacia ${fields[otherCity(s.a.id)].city}`;
   else if(s.floor===1&&near(s.x,s.z,terminalDoors.pilot,3.4))nearLabel='G02 · Acceso a plataforma de pilotos';
   return {...basic,interior:true,near:nearLabel,region:`${s.a.code} · Piso ${s.floor+1} / 2`};
  }
  if(s.kind==='ramp'){
   const slot=nearestStand(s.a,p.x,p.z),exit=near(p.x,p.z,{x:s.a.x+3,z:s.a.z+36},4.6);
   return {...basic,interior:true,near:slot!==undefined?`Entrar al avión · Estacionamiento ${slot}`:exit?'Volver a la terminal':'',airAction:slot!==undefined?'Y':undefined,region:`${s.a.code} · Plataforma de pilotos`};
  }
  const {f}=s,arrival=f.phase==='unload',distance=distanceToDestination(f),bearing=Math.atan2(runwayX-f.x,(f.from===0?fields[f.to].north:fields[f.to].south)-f.z);
  const delta=turnDiff(bearing-f.yaw)*180/Math.PI;
  const stage=f.phase==='parked'?'Estacionado':f.phase==='taxi'?'Rodaje':f.phase==='runway'?'Despegue':f.phase==='air'?'En vuelo':f.phase==='approach'?'Aterrizaje':'En puerta';
  const useY=arrival||(!f.auto&&f.phase==='parked');
  const nearLabel=arrival?'Bajar del avión':f.auto?(s.seat?'Levantarte del asiento':near(s.x,s.z,{x:0,z:windowSeat.z},1)?'Sentarte en la ventanilla':near(s.x,s.z,{x:0,z:lavatory.z},1.3)?s.wc?'Salir del baño':'Entrar al baño':''):f.phase==='parked'?'Volver a terminal':'',d=distance/1000;
  return {...basic,yaw:f.yaw, speed:Math.round(f.speed*3.6),near:nearLabel,airAction:useY?'Y':undefined,region:`${fields[f.from].code} → ${fields[f.to].code} · ${f.auto?'Pasajero':'Piloto'}`,driving:true,interior:f.auto,flight:{stage,altitude:Math.max(0,Math.round(f.y-(f.settled?fields[f.to].y:fields[f.from].y))),route:`${fields[f.to].code} · ${d.toFixed(1)} km`,guidance:Math.abs(delta)<7?'Rumbo directo':`${delta>0?'Derecha':'Izquierda'} ${Math.round(Math.abs(delta))}°`,canLand:f.phase==='air'&&distance<2650,manual:!f.auto}};
 }
 return {
  enter(p:Aviator,a:Airfield){terminal(p,a,0,0,-21.2,0);},tick,hud,
  localStep(t:number,players:Aviator[]){
   for(let i=0;i<airports.length;i++){
    const a=fields[i as City],v=airports[i]!;v.root.visible=players.some(p=>Math.abs(p.z-a.z)<850);if(v.root.visible)v.step(t);
    for(let slot=0;slot<4;slot++){
     const occupied=[...active].some(o=>(o.f.from===a.id&&o.f.slot===slot&&['parked','taxi','runway'].includes(o.f.phase))||(o.f.to===a.id&&o.f.parkedSlot===slot&&o.f.phase==='unload'));
     parked[i]![slot]!.root.visible=v.root.visible&&!occupied;
    }
   }
   for(const g of cloudbanks)g.visible=players.some(p=>p.air?.kind==='jet'&&Math.abs(p.z-g.position.z)<2500);
  },
  beforeView(p:Aviator){for(const o of active)o.crew.pilot.root.visible=!(p.air===o&&p.first&&!o.f.auto);},
  clear(players:Aviator[]){for(const p of players)if(p.air?.kind==='jet'){
   // Keep dynamic crew reachable by the scene's disposal pass.
   p.air=null;
  }},
 };
}
export const atAirport=(p:{x:number;z:number})=>fieldAt(p.x,p.z);
