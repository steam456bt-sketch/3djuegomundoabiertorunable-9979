import { afterAll, beforeAll, expect, test } from 'bun:test';
import * as THREE from 'three';
import { homeTraits, floorPlans, makeResidence } from '../src/web/game/homes';
import { hiddenCabins, peaks } from '../src/web/game/mountains';
import { vehicleScale } from '../src/web/game/models';
import { world } from '../src/web/game/world';

let map:ReturnType<typeof world>;
const previousDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
beforeAll(()=>{
 const context={fillRect(){},strokeRect(){},fillText(){}};
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({width:0,height:0,getContext:()=>context})}});
 map=world(new THREE.Scene());
});
afterAll(()=>{
 if(previousDocument)Object.defineProperty(globalThis,'document',previousDocument);
 else Reflect.deleteProperty(globalThis,'document');
});

test('viviendas con planos distintos y entradas y escaleras accesibles',()=>{
 const homes=map.places.filter(p=>p.kind==='casa');
 expect(new Set(homes.map(p=>homeTraits(p.id,p.tier).hash)).size).toBe(homes.length);
 const mansionFloors=new Set<number>();
 for(const home of homes){
  const stats=homeTraits(home.id,home.tier),plans=floorPlans(home);
  if(home.tier==='De lujo'||home.tier==='Ultramillonaria'){
   mansionFloors.add(stats.floors);
   expect(stats.beds).toBeWithin(2,5);expect(stats.kitchens).toBeWithin(1,3);expect(stats.baths).toBeWithin(1,4);
  }
  expect(plans.length).toBe(stats.floors);
  for(const [type,count] of [['Cuarto',stats.beds],['Cocina',stats.kitchens],['Baño',stats.baths]] as const)expect(plans.flat().filter(r=>r.type===type).length).toBe(count);
  expect(map.valid(home.x,home.z,.38,'foot')).toBe(true);
  for(let floor=0;floor<stats.floors;floor++){
   const space=makeResidence(home,floor);
   for(const point of [space.door,space.spawn,space.stairsUp,space.stairsDown])if(point)expect(space.valid(point.x,point.z)).toBe(true);
   space.dispose();
  }
 }
 expect([...mansionFloors].sort()).toEqual([2,3,4]);
});

test('tres villas de dos pisos con cubiertas firmes y piscinas; cinco cumbres y dos refugios',()=>{
 const villas=map.places.filter(p=>p.tier==='Flotante');expect(villas).toHaveLength(3);
 for(const p of villas){
  expect(homeTraits(p.id,p.tier).floors).toBe(2);
  expect(map.isSwimming(p.x,p.z)).toBe(false);
  expect(map.isSwimming(p.x+3,p.z+4.6)).toBe(true);
  expect(map.valid(p.x+3,p.z+4.6,.30,'land')).toBe(false);
 }
 expect(hiddenCabins).toHaveLength(2);expect(peaks).toHaveLength(5);
});

test('la transición al mar a pie no tiene un borde invisible; el bote y el yate duplican su escala',()=>{
 for(const z of [87.1,87.5,87.7,87.8,88.1,91,108])expect(map.valid(-33,z,.38,'foot')).toBe(true);
 expect(map.isSwimming(-33,87.7)).toBe(false);expect(map.isSwimming(-33,87.8)).toBe(true);
 expect(map.valid(-33,109,.38,'land')).toBe(false);
 expect(vehicleScale('yate')).toEqual([3.60,3.24,8*2.635/6.72]);
 expect(vehicleScale('bote')).toEqual([3.20,2.60,4*2.635/3.65]);
});

import { dock, faro, faroShops, faroWalks, hotel, hotelPlace, inLake, lake, lakeBoats, lakeTour, boatGears, trafficTypes } from '../src/web/game/faro';
import { bridge } from '../src/web/game/bridge';
import { hotelRooms, makeHotelFloor, elevator, roofHeight } from '../src/web/game/hotel';
import { cockpitEye, cockpitDirection } from '../src/web/game/camera';

test('Faro conecta por el puente, tiene locales y aceras, y el hotel es el más alto',()=>{
 for(let z=bridge.end-5;z<bridge.end+23;z+=.5)expect(map.valid(bridge.x,z,1,'land')).toBe(true);
 expect(faroShops).toHaveLength(9);
 for(const p of [...faroShops,hotelPlace])expect(map.valid(p.x,p.z,.39,'foot')).toBe(true);
 expect(faroWalks.filter(p=>map.valid(p.x,p.z,.35,'land')).length).toBeGreaterThan(25);
 expect(new Set(trafficTypes).size).toBe(5);
 expect(roofHeight).toBeGreaterThan(Math.max(...map.buildings.filter(r=>r.h!==hotel.roof).map(r=>r.h))+faro.y);
});

test('el lago permite nadar, limita los botes a su superficie y conserva el muelle caminable',()=>{
 expect(map.isSwimming(lake.x,lake.z)).toBe(true);
 expect(map.valid(lake.x,lake.z,.39,'foot')).toBe(true);
 expect(map.valid(lake.x,lake.z,.39,'land')).toBe(false);
 expect(map.valid(lake.x,lake.z,.78,'boat')).toBe(true);
 expect(map.waterSurface(lake.x,lake.z)).toBe(lake.y);
 expect(map.isSwimming(dock.x,dock.z+3)).toBe(false);
 expect(map.height(dock.x,dock.z+3)).toBe(dock.y);
 expect(map.valid(dock.x,dock.z+3,.39,'boat')).toBe(false);
 for(const p of lakeBoats)expect(map.valid(p.x,p.z,.78,'boat')).toBe(true);
 for(let t=0;t<22;t+=.2)for(let i=0;i<3;i++){const p=lakeTour(t,i);expect(inLake(p.x,p.z,1)).toBe(true);}
 expect(boatGears).toEqual([5,9,13,17,21]);
});

test('veinte suites con nombre propio y acceso libre al ascensor',()=>{
 const names=Array.from({length:10},(_,i)=>hotelRooms(i+1)).flat().map(s=>s[0]);
 expect(new Set(names).size).toBe(20);
 for(let n=0;n<=hotel.final;n++){
  const room=makeHotelFloor(n);
  expect(room.valid(room.spawn.x,room.spawn.z)).toBe(true);
  expect(room.valid(elevator.x,elevator.z)).toBe(true);
  if(n>0&&n<hotel.final)for(const x of [-4,4])expect(room.valid(x,0)).toBe(true);
  if(room.door)expect(room.valid(room.door.x,room.door.z)).toBe(true);
  room.dispose();
 }
});

test('la posición del ojo conserva su distancia vertical local al frente al levantar la moto',()=>{
 const direction=cockpitDirection(.4,.24,.53);
 expect(direction.y).toBeGreaterThan(0);expect(direction.length()).toBeCloseTo(1);
 for(const tilt of [0,-.15,-.53,-.65]){
  const frame=new THREE.Euler(tilt,.35,.10,'YXZ');
  const position=new THREE.Vector3(3,12,8);
  const eye=cockpitEye(position.x,position.y,position.z,.35,tilt,.10);
  const localEye=eye.clone().sub(position).applyQuaternion(new THREE.Quaternion().setFromEuler(frame).invert());
  expect(localEye.y).toBeCloseTo(2.38);expect(localEye.z).toBeCloseTo(-.42);
 }
});
