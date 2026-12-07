import {expect,test} from 'bun:test';
import * as T from 'three';
import {fields,fieldAt,secureAt,inTerminal,jetHeight,makeAirfield,terminalHeight,terminalDoors,stand,runwayX} from '../src/web/game/airfields';
import {characterHeight} from '../src/web/game/models';
import {buyAviation,airportCatalog,type AviationProfile} from '../src/web/game/aviation';
import {createFlight,distanceToDestination,stepFlight,type FlightInput} from '../src/web/game/flight';
import {makeJet,cabinValid,lavatory} from '../src/web/game/jet';
import {world} from '../src/web/game/world';
const idle:FlightInput={power:false,climb:0,descend:false,turn:0,land:false};

test('las dos terminales miden 12 NPC y sus reactores miden 3 NPC, según sus mallas',()=>{
 for(const a of fields){
  const {root}=makeAirfield(a);expect(new T.Box3().setFromObject(root,true).max.y-a.y).toBeCloseTo(12*characterHeight,5);
  expect(fieldAt(a.place.x,a.place.z)).toBe(a);expect(secureAt(a,a.place.x,a.place.z)).toBe(false);
  const s=stand(a,1);expect(secureAt(a,s.x,s.z)).toBe(true);
 }
 expect(terminalHeight).toBe(12*characterHeight);expect(jetHeight).toBe(3*characterHeight);
 const model=makeJet();expect(new T.Box3().setFromObject(model.root,true).max.y).toBeCloseTo(jetHeight,5);
 expect(inTerminal(terminalDoors.counter.x,terminalDoors.counter.z)).toBe(true);
 expect(inTerminal(terminalDoors.stairsUp.x,terminalDoors.stairsUp.z,1)).toBe(true);
 expect(inTerminal(22,16,1)).toBe(false);
});

test('el atlas registra ambos aeropuertos y la plataforma no tiene acceso público',()=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'document');
 const context={fillRect(){},strokeRect(){},fillText(){}};
 let map:ReturnType<typeof world>;
 try{Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({width:0,height:0,getContext:()=>context})}});map=world(new T.Scene());}
 finally{if(prior)Object.defineProperty(globalThis,'document',prior);else Reflect.deleteProperty(globalThis,'document');}
 expect(map.places.filter(p=>p.kind==='aeropuerto')).toHaveLength(2);
 for(const a of fields){
  expect(map.valid(a.place.x,a.place.z,.4,'foot')).toBe(true);
  expect(map.isSwimming(a.place.x,a.place.z)).toBe(false);
  expect(map.height(a.place.x,a.place.z)).toBe(a.y);
  expect(map.valid(runwayX,a.north+20,.4,'foot')).toBe(false);
 }
});

test('la recepción vende solo el destino contrario y guarda licencia y preferencia',()=>{
 const p:AviationProfile={cash:8500};
 expect(airportCatalog(fields[0])[0]?.name).toBe('Vuelo a Ciudad del Faro');
 expect(airportCatalog(fields[1])[0]?.name).toBe('Vuelo a Costa Cobalto');
 expect(buyAviation(p,fields[0],'air-party',false)).toMatch(/primero/);
 expect(buyAviation(p,fields[0],'air-license',false)).toBeNull();expect(p.pilotLicense).toBe(true);
 expect(buyAviation(p,fields[1],'air-license',false)).toMatch(/Ya tienes/);
 expect(buyAviation(p,fields[0],'air-ticket',false)).toBeNull();expect(p.airTicket).toBe(0);expect(p.cash).toBe(4780);
 expect(buyAviation(p,fields[0],'air-ticket',false)).toMatch(/Ya tienes/);
 expect(buyAviation(p,fields[0],'air-party',false)).toBeNull();expect(p.airParty).toBe(true);
 expect(buyAviation(p,fields[0],'air-solo',false)).toBeNull();expect(p.airParty).toBe(false);
});

test('los vuelos de pasajeros completan la ruta en ambas direcciones y vuelven a la puerta',()=>{
 for(const a of fields){
  const f=createFlight(a.id,0,true,2),phases=new Set<string>();let top=0;
  for(let i=0;i<4600&&f.phase!=='unload';i++){phases.add(f.phase);stepFlight(f,idle,.05);top=Math.max(top,f.y);}
  expect([...phases]).toEqual(['parked','taxi','runway','air','approach']);expect(top).toBeGreaterThan(170);
  expect(f.phase).toBe('unload');expect(f.speed).toBe(0);expect(f.y).toBe(fields[f.to].y);
  expect({x:f.x,z:f.z}).toEqual(stand(fields[f.to],2));
 }
});

test('el mando del piloto cambia altitud, rumbo, yoke y puede capturar pista',()=>{
 const f=createFlight(0,1);stepFlight(f,idle,.1);expect(f.phase).toBe('parked');
 for(let i=0;i<1000&&f.phase!=='air';i++)stepFlight(f,{...idle,power:true,climb:1},.05);
 expect(f.phase).toBe('air');const from=f.y;
 for(let i=0;i<150;i++)stepFlight(f,{...idle,power:true,climb:1},.05);
 const high=f.y;expect(high).toBeGreaterThan(from+50);
 for(let i=0;i<35;i++)stepFlight(f,{...idle,descend:true,turn:.35},.05);
 expect(f.y).toBeLessThan(high);expect(f.yaw).toBeGreaterThan(.1);expect(f.bank).toBeLessThan(-.1);
 const jet=makeJet();jet.turn(.5,.1);expect(jet.yokes.children.every(y=>y.rotation.z<-.3)).toBe(true);jet.turn(-.5,.1);expect(jet.yokes.children.every(y=>y.rotation.z>.3)).toBe(true);
 expect(cabinValid(0,lavatory.z)).toBe(true);expect(cabinValid(lavatory.x,lavatory.z)).toBe(true);expect(cabinValid(2,0)).toBe(false);
 f.x=runwayX+325;f.z=fields[1].north-1940;expect(distanceToDestination(f)).toBeLessThan(2650);
 for(let i=0;i<4600&&f.phase!=='unload';i++)stepFlight(f,{...idle,land:true},.05);
 expect(f.phase).toBe('unload');expect({x:f.x,z:f.z}).toEqual(stand(fields[1],1));
});
