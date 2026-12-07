import * as T from 'three';
import { arcadeProp,human,animateBody,poseMotorcycle,poseSwimming,pet,vehicle,vehicleScale,isBoat,isCabinBoat,isJet,part, type BikeStyle, type VType } from './models';
import {world,xs,zs,region,bounds} from './world';
import { catalogs,menuFor,gearLimits,getPads,type Config,type Gear,type Hud,type OpenShop,type Place } from './data';
import {mountainPlaces,mountainStop,peaks} from './mountains';
import {bridge,onRoute,atIsland,routeProgress} from './bridge';
import {makeCabin,type Cabin} from './cabins';
import {frontDoor,makeInterior,type Interior} from './interior';

import {homeTraits,makeResidence,type Residence} from './homes';
import {hotel,hotelPlace,lakeBoats,lakeTour,boatGears,roofValid,onDock,trafficRoutes,trafficTypes,faroWalks} from './faro';
import {makeHotelFloor,elevator,roofLift,roofChest,roofHeight,type HotelFloor} from './hotel';
import {cockpitEye,cockpitDirection} from './camera';
import {makeWildlife,stepWildlife} from './wildlife';
import {fields} from './airfields';
import {buyAviation,mountAviation,type Aviation,type AviationProfile} from './aviation';

type HomeVisit={home:Place;space:Interior|Cabin|Residence|HotelFloor;hotel?:{floor:number;target:number;arrive:number|null;rooms:Map<number,HotelFloor>};residence?:{floor:number;rooms:Map<number,Residence>};boat?:{car:Car;floor:0|1;rooms:[Cabin,Cabin?]};outside:{x:number;z:number;yaw:number;angle:number}};

type Car={type:VType; bike:BikeStyle; model:T.Group;x:number;z:number;angle:number;speed:number;driver:number;wheelie:number;gear:Gear;flow:boolean; lane?:number; axis?:'x'|'z'; dir?:number;limits?:readonly [number,number];tour?:number;tourTime?:number;crew?:ReturnType<typeof human>[]};
type Profile=AviationProfile&{cash:number;possessions:string[];style:number;hair:number;stamina:boolean;toy:boolean;arcade?:string[];equipped?:string;summits?:string[]};
const fresh=():Profile=>({cash:8500,possessions:[],style:0,hair:0,stamina:false,toy:false});
function readProfiles():Profile[]{try{const v=JSON.parse(localStorage.getItem('costa.profile.v1')||'null');if(Array.isArray(v)&&v.length===2&&v.every(p=>Number.isFinite(p?.cash)&&Array.isArray(p?.possessions)))return v}catch{}return [fresh(),fresh()]}
const temp=new T.Vector3();
const circ=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
const dist=(x:number,z:number,a:number,b:number)=>Math.hypot(x-a,z-b);
const coastColor=0xff795f;
export type MapContent={places:Place[];buildings:{x:number;z:number;w:number;d:number;h:number}[]};
export function createEngine(host:HTMLDivElement,config:Config,handlers:{hud:(h:Hud[])=>void;shop:(s:OpenShop)=>void;pause:()=>void;openMap:()=>void;map:(data:MapContent)=>void;error:(s:string)=>void}){
 const renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.45));renderer.outputColorSpace=T.SRGBColorSpace;renderer.autoClear=false;renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Vista del mundo 3D');host.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0xe0a086);scene.fog=new T.FogExp2(0xdeac94,.00415);const ambient=new T.HemisphereLight(0xffe8d3,0x8c9caa,2.13);scene.add(ambient);const sun=new T.DirectionalLight(0xffd0a1,2.18);sun.position.set(48,36,61);scene.add(sun);const fill=new T.DirectionalLight(0xa4d8dc,.63);fill.position.set(-20,15,-38);scene.add(fill);
 const map=world(scene);handlers.map({places:map.places,buildings:map.buildings});
 const wildlife=makeWildlife(scene),aviation=mountAviation(scene);
 let nightMode=false,chestStock=4;
 const fog=scene.fog as T.FogExp2,dayColor=new T.Color(0xdeac94),darkColor=new T.Color(0x27344c);
 const chest=new T.Group();part(chest,0x684331,0,.27,0,1.38,.54,.76);const chestLid=part(chest,0xa66a3f,0,.58,0,1.42,.17,.80);for(const x of [-.39,.39])part(chest,0xc69d54,x,.28,.392,.08,.55,.04);part(chest,0xe6b76e,0,.44,.42,.16,.17,.06);chest.position.set(roofChest.x,roofHeight,roofChest.z);scene.add(chest);
 const profiles=readProfiles();const n=config.split?2:1;
 const players=Array.from({length:n},(_,i)=>{
  const profile=profiles[i]??fresh(),look=i?config.look2:config.look,index=config.pet;
  const model=human(look,i+1,profile.style,profile.hair),animal=pet(index),target=new T.Group();scene.add(model.root,animal.root,target);
  const x=i?-3:3.7,z=i?32.9:30.2;model.root.position.set(x,0,z);model.root.rotation.y=Math.PI;animal.root.position.set(x-1,0,z+2);
  const ring=new T.Mesh(new T.RingGeometry(.79,1,28),new T.MeshBasicMaterial({color:0xb3f2e7,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
  const cam=new T.PerspectiveCamera(59,1,.40,1400), pos=new T.Vector3(x+4,7.4,z+12);cam.position.copy(pos);
  const chute=new T.Group();for(let j=0;j<9;j++){const xx=(j-4)*.49;part(chute,j%3===1?0xffe2ad:0xe96d59,xx,2.85-Math.abs(xx)*.16,.16,.53,.35,1.42,'sphere');}
  for(const sign of [-1,1])for(const z of [-.56,.57]){const top=new T.Vector3(sign*1.77,2.59,z),bottom=new T.Vector3(sign*.29,.08,0);const a=part(chute,0xffedcc,0,0,0,.024,top.distanceTo(bottom),.024);a.position.copy(top).lerp(bottom,.5);a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.clone().sub(bottom).normalize());}chute.visible=false;scene.add(chute);
  return {x,z,ring,chute,air:null as Aviation|null,first:false,roof:false,glide:null as number|null,chutes:0,roofTarget:0,swimming:false,angle:Math.PI,yaw:Math.PI,pitch:.24,model,look,animal,cam,pos,target,profile,prop:null as T.Group|null,ride:null as Car|null,sprint:false,inside:null as HomeVisit|null,speed:0,notice:'',until:0,boost:0,punchAt:-1,shotAt:-1,shotReady:0,waypoint:null as {x:number;z:number;name:string}|null};
 });
 function equipProp(p:typeof players[number]){
  p.prop?.removeFromParent();p.prop=null;const item=catalogs.armas?.find(a=>a.id===p.profile.equipped);if(!item)return;
  const g=arcadeProp(item.id,item.color);g.position.set(0,-.62,.055);g.rotation.x=Math.PI/2;p.model.arms[1]!.add(g);p.prop=g;
 }
 players.forEach(equipProp);
 const cars:Car[]=[];
 const colors=[0xf17864,0x60b9a9,0xf1c878,0x858cb9,0xe6ddd0,0xb15a72,0x6f89b3,0xca9b74];
 function addCar(type:VType,x:number,z:number,angle:number,c:number,flow=false,bike:BikeStyle='cross'):Car{
  const model=vehicle(type,c,bike);model.position.set(x,0,z);model.rotation.y=angle;scene.add(model);const car:Car={type,bike,model,x,z,angle,speed:0,driver:-1,wheelie:0,gear:1,flow};cars.push(car);return car;
 }
 addCar('cuña',bridge.x+3.5,63,0,0x13161b);addCar('moto',8.15,32.6,.17,0xc3d72b,false,'lima');
 addCar('sport',-3.4,28,Math.PI,0xf17b64);addCar('moto',4.25,26.5,0,0x8bccbd);
 addCar('limusina',26.3,7,Math.PI/2,0x343c4e);addCar('trailer',-51,4.4,Math.PI/2,0xb67752);
 addCar('camion',-14.5,7,Math.PI/2,0x538cd2);addCar('moto',10.9,17.7,Math.PI,0xe36c62,false,'pista'); addCar('auto',17.2,-7,Math.PI/2,0x689baf);
 for(let i=0;i<28;i++){
  const horizontal=i%3!==0,dir=i%2===0?1:-1,road=horizontal?zs[i%zs.length]!:xs[(i*5)%xs.length]!,lane=road+dir*3.1,start=(i*127)%810-420;
  const c=addCar(i%7===0?'moto':i%6===0?'sport':i%8===1?'camion':'auto',horizontal?start:lane,horizontal?lane:Math.max(-590,Math.min(66,start-183)),horizontal?dir*Math.PI/2:dir===1?0:Math.PI,colors[i%colors.length]!,true,i%2?'pista':'cross');c.axis=horizontal?'x':'z';c.lane=lane;c.dir=dir;c.speed=7+i%6;
 }
 addCar('jet-duna',-14,93,.04,0xff875f);addCar('jet-marea',4.7,102,.04,0x59bfd5);addCar('jet-orca',-.6,108.3,.05,0x977ad6);
 addCar('bote',-20,97,.0,0x54aab3);addCar('yate',12,104,.0,0xeeb373);addCar('bote',-12,117,.0,0xdc705d);
 for(let i=0;i<10;i++){const c=addCar(i%3===0?'yate':'bote',-440+i*94,240+(i%5)*47,Math.PI/2,colors[i%colors.length]!,true);c.axis='x';c.dir=i%2?1:-1;c.lane=c.z;c.speed=5+i%4;}
 const people=Array.from({length:40},(_,i)=>{
  const x=i<12?-34+(i%6)*13:xs[(i*7)%xs.length]!,z=i<12?i<6?10.3:65.4:zs[(i*3)%zs.length]!+9.8;
  const model=human(i%2?'Mujer':'Hombre',i%4,(i+2)%7,i%3);model.root.scale.setScalar(.83+(i%4)*.041);scene.add(model.root);return{model,x,z,nowX:x,nowZ:z,active:false,hit:-10,dodge:0,face:0,phase:i*.72,span:i<12?10.5:25};
 });
 for(const [i,r] of trafficRoutes.entries()){
  const spacing=(r.max-r.min)/3;
  for(let j=0;j<3;j++){
   const type=trafficTypes[(i+j*3)%trafficTypes.length]!,x=r.min+((i*41+j*spacing+9)%(r.max-r.min)),c=addCar(type,x,r.lane,r.dir*Math.PI/2,colors[(i+j)%colors.length]!,true,j%2?'pista':'urbana');
   c.axis='x';c.dir=r.dir;c.limits=[r.min,r.max];c.speed=type==='bici'?4.7:8.6;
   if(type==='bici'||type==='moto'){const rider=human(j%2?'Mujer':'Hombre',i%4,(i+j)%7,1);rider.root.position.set(0,type==='bici'?.39:.24,-.31);rider.root.scale.setScalar(.82);poseMotorcycle(rider);c.model.add(rider.root);c.crew=[rider];}
  }
 }
 for(const [i,b] of lakeBoats.entries()) addCar('lancha',b.x,b.z,0,[0x55b8bb,0xd36c53][i]!);
 for(let i=0;i<3;i++){
  const pos=lakeTour(0,i),c=addCar('lancha',pos.x,pos.z,pos.angle,[0xe2a248,0x6daa96,0x787eb1][i]!,true);
  c.tour=i;c.tourTime=0;c.crew=[];for(let j=0;j<2;j++){const rider=human(j%2?'Mujer':'Hombre',(i+j)%4,(i+j+3)%7,j+1);rider.root.position.set((j-.5)*.49,.12,j===0?-.54:.55);rider.root.scale.setScalar(.77);poseMotorcycle(rider);c.model.add(rider.root);c.crew.push(rider);}
 }
 for(const [i,q] of faroWalks.entries()){
  const model=human(i%3?'Mujer':'Hombre',i%4,(i+2)%7,i%3);model.root.scale.setScalar(.88+(i%4)*.038);scene.add(model.root);people.push({...q,model,nowX:q.x,nowZ:q.z,active:false,hit:-10,dodge:0,face:0,phase:i*1.728});
 }
 const markerGeo=new T.OctahedronGeometry(.37), markerMaterial=new T.MeshLambertMaterial({color:0xf9bc84,emissive:0x783f2b});
 const markers=map.places.map(p=>{const m=new T.Mesh(markerGeo,markerMaterial);m.position.set(p.x,1.45,p.z);scene.add(m);return {p,m}});
 const tokens:Array<{x:number;z:number;mesh:T.Group;showAt:number}>=[];
 for(let i=0;i<28;i++){
  const x=i===0?13.4:i===1?-14:i<8?i*34-115:xs[(i*3)%xs.length]!+11,z=i===0?22:i===1?51:i<8?64:zs[(i*7)%zs.length]!-8.6;const mesh=new T.Group();part(mesh,0xffd48a,0,.12,0,.42,.59,.27,'ico');part(mesh,0xffad69,0,-.25,0,.74,.075,.74,'ico');scene.add(mesh);tokens.push({x,z,mesh,showAt:0});
 }
 const droplets:{mesh:T.Mesh;v:T.Vector3;life:number}[]=[];const waterPart=new T.IcosahedronGeometry(.09,0), waterMat=new T.MeshBasicMaterial({color:0x89e7ee});
 function splash(p:typeof players[number]){if(!p.profile.toy||p.ride||droplets.length>80)return;for(let i=0;i<11;i++){const m=new T.Mesh(waterPart,waterMat);m.position.set(p.x+Math.sin(p.angle)*.65,1.45,p.z+Math.cos(p.angle)*.65);scene.add(m);droplets.push({mesh:m,v:new T.Vector3(Math.sin(p.angle)*8+(Math.random()-.5)*2,1+Math.random()*2,Math.cos(p.angle)*8+(Math.random()-.5)*2),life:.55+Math.random()*.24})}}
 let collisions=config.collisions;
 let state='play',alive=true,rid=0,prev=performance.now(),time=0,tick=0,dwidth=0,dheight=0,mouseDown=false,stored=false,quality=0,fpsTime=0,frames=0,renderNeeded=true;
 const keys=new Set<string>(),pressed=new Set<string>();const lastPads:boolean[][]=getPads().map(p=>p.buttons.map(b=>b.pressed));
 const blockKeys=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyM','KeyE','KeyF','KeyQ','KeyR','KeyG','KeyH','KeyZ','KeyC','KeyJ','KeyK','Enter','KeyT','KeyL','ShiftRight','ShiftLeft','Slash','Period','Comma','Escape','KeyP','KeyV','KeyN','KeyB','KeyU','KeyX']);
 const press=(e:KeyboardEvent)=>{if(!blockKeys.has(e.code))return;if(state==='play'&&!e.ctrlKey&&!e.metaKey){if(e.code!=='Escape')e.preventDefault();if(!e.repeat)pressed.add(e.code);keys.add(e.code)}};
 const release=(e:KeyboardEvent)=>{keys.delete(e.code);}; const blur=()=>{keys.clear();pressed.clear();mouseDown=false;};
 const down=(e:PointerEvent)=>{if(state!=='play')return;mouseDown=true;if(e.pointerType==='mouse'&&host.contains(e.target as Node))renderer.domElement.setPointerCapture(e.pointerId);};
 const mouseUp=()=>{mouseDown=false};const move=(e:PointerEvent)=>{const p=players[0];if(p&&state==='play'&&mouseDown){p.yaw-=e.movementX*.0045;p.pitch=T.MathUtils.clamp(p.pitch+e.movementY*.0033,p.air?-.7:p.first?-.47:.15,.83)}};
 const inputError=()=>handlers.error('Se perdió el contexto 3D. Vuelve al menú y abre el juego de nuevo.');
 window.addEventListener('keydown',press);window.addEventListener('keyup',release);window.addEventListener('blur',blur);window.addEventListener('pointerup',mouseUp);renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('webglcontextlost',inputError);
 const cash=(p:typeof players[number])=>config.admin?Infinity:p.profile.cash;
 const save=()=>{try{localStorage.setItem('costa.profile.v1',JSON.stringify(profiles));stored=false}catch{}};
 const note=(p:typeof players[number],s:string)=>{p.notice=s;p.until=time+3.8};
 const approach=(c:Car,x:number,z:number)=>Math.max(0,footprint(c,x,z));
 function vehicleNear(p:typeof players[number]){
  let min=Infinity,a:Car|undefined;
  for(const c of cars){if(isBoat(c.type)&&p.z<87.5||!isBoat(c.type)&&p.swimming)continue;
   const d=approach(c,p.x,p.z);if(c.driver<0&&c.tour===undefined&&d<min&&d<(c.type==='lancha'&&onDock(p.x,p.z)?3.5:2.45)){min=d;a=c}}
  return a;
 }
 const bearNear=(p:typeof players[number])=>wildlife.find(a=>a.bear&&dist(p.x,p.z,a.nowX,a.nowZ)<2.6);
 function placeNear(p:typeof players[number]){
  let min=4.3,a:Place|undefined;for(const c of map.places){const d=dist(p.x,p.z,c.x,c.z);if(d<min){min=d;a=c}}return a;
 }
 const kindName=(c:Car)=>isJet(c.type)?catalogs.muelle?.find(a=>a.id===c.type)?.name??'moto acuática':c.type==='cuña'?'Cuña Nocturna':c.type==='yate'?'Yate Poniente':c.type==='lancha'?'Bote del parque':c.type==='bici'?'bicicleta':c.type==='bote'?'Bote Costero':c.type==='moto'&&c.bike==='lima'?'Lima 125':c.type==='sport'?'deportivo':c.type==='camion'?'camión':c.type==='trailer'?'tráiler':c.type==='limusina'?'limusina':c.type==='moto'&&c.bike==='pista'?'moto deportiva':c.type==='moto'&&c.bike==='urbana'?'moto urbana':c.type==='auto'?'camioneta':c.type;
 const atDoor=(p:typeof players[number])=>{const space=p.inside?.space;if(!space)return false;const door='door' in space?space.door:frontDoor;return !!door&&dist(p.x,p.z,door.x,door.z)<('door' in space?.89:1.48);};
 const atStairs=(p:typeof players[number])=>{const space=p.inside?.space;if(!space)return 0;
  if('stairsUp' in space){if(space.stairsUp&&dist(p.x,p.z,space.stairsUp.x,space.stairsUp.z)<1.05)return 1;if(space.stairsDown&&dist(p.x,p.z,space.stairsDown.x,space.stairsDown.z)<1.05)return -1;}
  if('stairs' in space&&space.stairs&&dist(p.x,p.z,space.stairs.x,space.stairs.z)<1)return p.inside?.boat?.floor?-1:1;
  return 0;
 };
 const atCounter=(p:typeof players[number])=>{const c=p.inside?.space.counter;return !!c&&dist(p.x,p.z,c.x,c.z)<1.42;};
 const ground=(x:number,z:number)=>.10+map.height(x,z);
 const lift=(c:Car)=>c.wheelie*(isJet(c.type)?.68:1.12);
 const boatY=(c:Car)=>map.waterSurface(c.x,c.z)-.04+Math.sin(time*1.6+c.z)*.06;
 const gradeFor=(c:Car)=>!isBoat(c.type)&&onRoute(c.x,c.z)&&c.z<bridge.rampEnd?12/(bridge.rampEnd-bridge.approach):0;
 const vehicleY=(c:Car)=>lift(c)+(isBoat(c.type)?boatY(c):map.height(c.x,c.z)+.085);
 const atLift=(p:typeof players[number])=>p.roof?dist(p.x,p.z,roofLift.x,roofLift.z)<1.75:!!p.inside?.hotel&&dist(p.x,p.z,elevator.x,elevator.z)<1.65;
 const effects:{mesh:T.Mesh;until:number}[]=[];
 const sparkGeo=new T.IcosahedronGeometry(1,0),sparkMats=new Map<number,T.MeshBasicMaterial>();
 function flash(x:number,y:number,z:number,w:number,h:number,d:number,col:number,life:number,angle=0){
  let mat=sparkMats.get(col);if(!mat){mat=new T.MeshBasicMaterial({color:col});sparkMats.set(col,mat);}
  const m=new T.Mesh(sparkGeo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;scene.add(m);effects.push({mesh:m,until:time+life});
 }
 function react(q:typeof people[number],p:typeof players[number]){
  q.hit=time;q.dodge=Math.sign(q.nowX-p.x)||1;
  for(let j=0;j<5;j++)flash(q.nowX+Math.sin(j*2.4)*.48,1.43+j*.16,q.nowZ+Math.cos(j*2.4)*.48,.11,.11,.11,0xffe5a2,.22+j*.025);
 }
 function punch(p:typeof players[number]){
  if(p.swimming||p.ride||time-p.punchAt<.48)return;p.angle=p.yaw;p.punchAt=time;
  const hits=people.filter(q=>q.active&&dist(p.x,p.z,q.nowX,q.nowZ)<2.05&&Math.abs(circ(Math.atan2(q.nowX-p.x,q.nowZ-p.z)-p.angle))<1.12).sort((a,b)=>dist(p.x,p.z,a.nowX,a.nowZ)-dist(p.x,p.z,b.nowX,b.nowZ));
  if(hits[0]){react(hits[0],p);note(p,'Golpe acertado');}
 }
 function shot(p:typeof players[number]){
  if(p.ride||time<p.shotReady)return;
  const item=catalogs.armas?.find(a=>a.id===p.profile.equipped);if(!item){if(p.profile.toy)splash(p);else note(p,'Equipa un arma arcade en Punto de Impacto.');return;}
  p.shotAt=time;p.shotReady=time+(item.rest??.4);p.angle=p.yaw;
  const count=item.count??1,range=item.range??14,success=new Set<typeof people[number]>();
  for(let lane=0;lane<count;lane++){
   const a=p.angle+(lane-(count-1)/2)*(item.id==='viento'?.085:.14),sx=Math.sin(a),sz=Math.cos(a);let length=range;
   for(let d=.6;d<=range;d+=.48){const x=p.x+sx*d,z=p.z+sz*d;
    if(!map.valid(x,z,.06,'land')||map.height(x,z)>map.height(p.x,p.z)+1.25||cars.some(c=>!isBoat(c.type)&&footprint(c,x,z)<0)){length=d;break;}
    const q=people.find(q=>q.active&&dist(x,z,q.nowX,q.nowZ)<.62);if(q){success.add(q);length=d;break;}
   }
   flash(p.x+sx*length*.5,ground(p.x,p.z)+1.50,p.z+sz*length*.5,.055,.055,length*.5,item.color,.15,a);
  }
  for(const q of success)react(q,p);if(success.size)note(p,`${item.name} · impacto arcade`);
 }
 const auroras=peaks.map(p=>{const g=new T.Group();g.visible=false;g.position.set(p.x,p.h+5,p.z);scene.add(g);
  for(let i=0;i<18;i++){const a=i*Math.PI/9;const m=part(g,i%2===0?p.color:0xffd491,Math.sin(a)*5.6,Math.cos(a*2)*1.6,Math.cos(a)*5.6,.60,1.5,.60,'ico');m.rotation.z=a;}
  return {g,until:0};});
 function trailAction(p:typeof players[number],place:Place){
  if(place.id===mountainStop.id){const q=mountainPlaces[0]!;p.x=q.x;p.z=q.z+2.8;p.angle=p.yaw=Math.PI;p.pos.set(p.x,6.5,p.z+8);note(p,'Sigue el sendero dorado. Pulsa de nuevo en el poste para volver.');return;}
  if(place.id.startsWith('base-')){p.x=mountainStop.x;p.z=mountainStop.z+2.8;p.angle=p.yaw=Math.PI;p.pos.set(p.x,6.5,p.z+8);note(p,'De vuelta en el Paseo del Sol');return;}
  const index=Number(place.id.slice(-1)),a=auroras[index];if(!a)return;a.until=time+16;
  const found=p.profile.summits??=[];if(found.includes(place.id)){note(p,'La aurora vuelve a bailar');return;}
  found.push(place.id);if(!config.admin)p.profile.cash+=2500;save();note(p,'¡Aurora secreta! · Insignia de cumbre y +$2,500');
 }
 function enterHome(p:typeof players[number],home:Place){
  if(home.kind==='hotel'){enterHotel(p,0);return;}
  const residence=home.kind==='casa'?makeResidence(home,0):null;
  const space=residence??makeInterior(home);p.inside={home,space,residence:residence?{floor:0,rooms:new Map([[0,residence]])}:undefined,outside:{x:p.x,z:p.z,yaw:p.yaw,angle:p.angle}};
  p.swimming=false;p.ring.visible=false;p.model.root.rotation.x=0;
  Object.assign(p,residence?.spawn??{x:frontDoor.x,z:frontDoor.z-.55});p.angle=p.yaw=Math.PI;p.pos.set(p.x,6.8,p.z+6.2);
  space.scene.add(p.model.root,p.animal.root);if(p.prop)p.prop.visible=false;p.animal.root.position.set(.8,0,4);note(p,home.name);
 }
 function enterHotel(p:typeof players[number],floor:number){
  const room=makeHotelFloor(floor),outside=p.roof?{x:hotelPlace.x,z:hotelPlace.z,yaw:Math.PI,angle:Math.PI}:{x:p.x,z:p.z,yaw:p.yaw,angle:p.angle};
  p.inside={home:hotelPlace,space:room,hotel:{floor,target:floor===0?1:floor,arrive:null,rooms:new Map([[floor,room]])},outside};p.roof=false;
  p.ring.visible=false;p.swimming=false;if(p.prop)p.prop.visible=false;
  hotelSpawn(p,room, floor===0);
 }
 function hotelSpawn(p:typeof players[number],room:HotelFloor,lobby:boolean){
  Object.assign(p,lobby?room.spawn:{x:0,z:-7.1});p.angle=p.yaw=lobby?Math.PI:0;p.pos.set(p.x,7.2,p.z+(lobby?5.9:-5.9));p.model.root.rotation.set(0,p.angle,0);p.animal.root.position.set(p.x,0,p.z);room.scene.add(p.model.root,p.animal.root);
 }
 function elevatorArrive(p:typeof players[number]){
  const visit=p.inside!,lift=visit.hotel!,target=lift.target;lift.arrive=null;
  if(target===hotel.final){leaveHome(p);p.roof=true;p.x=roofLift.x;p.z=roofLift.z-1.0;p.roofTarget=0;p.yaw=p.angle=Math.PI;p.pos.set(p.x,roofHeight+5,p.z+6);note(p,'Mirador · Busca el cofre de paracaídas');return;}
  const room=lift.rooms.get(target)??makeHotelFloor(target);lift.rooms.set(target,room);visit.space=room;lift.floor=target;hotelSpawn(p,room,false);note(p,target===0?'Vestíbulo':'Piso '+target+' · Dos suites abiertas');
 }
 const floorName=(n:number)=>n===0?'Vestíbulo':n===hotel.final?'Mirador':`Piso ${n}`;
 const roofHalfX=hotel.w/2+3,roofHalfZ=hotel.d/2+4;
 const atLaunchEdge=(p:typeof players[number])=>Math.abs(p.x-hotel.x)>=roofHalfX-4.5||Math.abs(p.z-hotel.z)>=roofHalfZ-4.5;
 function startGlide(p:typeof players[number]){
  if(!p.chutes){note(p,'Necesitas un paracaídas del cofre.');return;}
  const dx=p.x-hotel.x,dz=p.z-hotel.z;
  if(roofHalfX-Math.abs(dx)<roofHalfZ-Math.abs(dz)){
   const side=Math.sign(dx)||1;p.x=hotel.x+side*(roofHalfX+.9);p.yaw=p.angle=side*Math.PI/2;
  }else{
   const side=Math.sign(dz)||1;p.z=hotel.z+side*(roofHalfZ+.9);p.yaw=p.angle=side>0?0:Math.PI;
  }
  p.chutes--;p.roof=false;p.glide=roofHeight+.65;p.animal.root.visible=false;note(p,'Planeando · Usa los controles de movimiento para dirigir el paracaídas');
 }
 function enterCabin(p:typeof players[number],car:Car){
  car.speed=0;car.wheelie=0;p.ring.visible=false;
  const yacht=car.type==='yate',space=makeCabin(yacht,0),rooms:[Cabin,Cabin?]=[space,yacht?makeCabin(true,1):undefined];
  const home:Place={x:car.x,z:car.z,id:'cabina',kind:'muelle',name:kindName(car),price:0,color:0x698d88};
  p.inside={home,space,boat:{car,floor:0,rooms},outside:{x:car.x,z:car.z,yaw:car.angle,angle:car.angle}};
  Object.assign(p,space.spawn);p.yaw=p.angle=Math.PI;p.pos.set(p.x,7.5,p.z+7.2);
  space.scene.add(p.model.root,p.animal.root);p.model.root.visible=true;p.animal.root.visible=false;if(p.prop)p.prop.visible=false;
  note(p,yacht?'Yate Poniente · Cubierta 1 · Camarotes':'Bote Costero · Cabina');
 }
 function changeDeck(p:typeof players[number]){
  const visit=p.inside,boat=visit?.boat;if(!visit||!boat)return;
  const floor=boat.floor===0?1:0,next=boat.rooms[floor];if(!next?.stairs)return;
  boat.floor=floor;visit.space=next;p.x=next.stairs.x;p.z=next.stairs.z+1.05;p.yaw=p.angle=0;p.pos.set(p.x,5.4,p.z-4.4);
  next.scene.add(p.model.root,p.animal.root);note(p,floor?'Cubierta 2 · Sala y cocinas':'Cubierta 1 · Tres camarotes');
 }
 function changeFloor(p:typeof players[number],direction:number){
  const visit=p.inside,residence=visit?.residence;if(!visit||!residence)return;
  const {floors}=homeTraits(visit.home.id,visit.home.tier),floor=residence.floor+direction;if(floor<0||floor>=floors)return;
  const next=residence.rooms.get(floor)??makeResidence(visit.home,floor);residence.rooms.set(floor,next);residence.floor=floor;visit.space=next;
  const anchor=direction>0?next.stairsDown:next.stairsUp;if(!anchor)return;
  p.x=anchor.x;p.z=anchor.z-direction*1.25;p.yaw=p.angle=direction>0?Math.PI:0;p.pos.set(p.x,7,p.z+direction*6);
  next.scene.add(p.model.root,p.animal.root);p.animal.root.position.set(p.x,0,p.z);note(p,`${visit.home.name} · Piso ${floor+1} de ${floors}`);
 }
 function leaveHome(p:typeof players[number]){
  const visit=p.inside;if(!visit)return;p.inside=null;
  Object.assign(p,visit.outside);p.pos.set(p.x-Math.sin(p.yaw)*7,ground(p.x,p.z)+6,p.z-Math.cos(p.yaw)*7);
  visit.hotel?.rooms.forEach(a=>a.dispose());
  visit.residence?.rooms.forEach(a=>a.dispose());
  visit.boat?.rooms.forEach(a=>a?.dispose());
  scene.add(p.model.root,p.animal.root);p.animal.root.position.set(p.x,0,p.z);p.notice='';p.until=0;
 }
 function interact(i:number,exitBoat=false){
  const p=players[i]!;
  if(p.roof){
   if(atLift(p)){const target=p.roofTarget;enterHotel(p,hotel.final);const lift=p.inside!.hotel!;lift.target=target;lift.arrive=time+1.05+Math.abs(hotel.final-target)*.105;return;}
   if(dist(p.x,p.z,roofChest.x,roofChest.z)<2.35){if(chestStock){chestStock--;p.chutes++;chestLid.rotation.x=chestStock===0?-.64:-.27;note(p,`Paracaídas recogido · Quedan ${chestStock} en el cofre`);}else note(p,'El cofre está vacío.');return;}
   if(atLaunchEdge(p))startGlide(p);
   else note(p,'Acércate al borde del mirador para planear.');return;
  }
  if(p.glide!==null||p.air)return;
  if(!exitBoat&&!p.ride&&!p.inside&&!p.swimming){const a=fields.find(a=>dist(p.x,p.z,a.place.x,a.place.z)<4.3);if(a){aviation.enter(p,a);return;}}
  if(p.inside){if(exitBoat)return;
   const lift=p.inside.hotel;
   if(lift){if(lift.arrive!==null)return;if(atDoor(p))leaveHome(p);else if(atLift(p)&&lift.target!==lift.floor){lift.arrive=time+1.05+Math.abs(lift.target-lift.floor)*.105;note(p,`Ascensor en marcha · ${floorName(lift.target)}`);}return;}
   if(atDoor(p))leaveHome(p);else if(atStairs(p)){if(p.inside.residence)changeFloor(p,atStairs(p));else changeDeck(p);}else if(atCounter(p)){const place=p.inside.home;handlers.shop({place,player:i,owned:false,cash:cash(p),equipped:p.profile.equipped,gearOwned:p.profile.arcade});}return;}
  if(p.ride){const c=p.ride,boat=isBoat(c.type);if(isCabinBoat(c.type)&&!exitBoat){enterCabin(p,c);return;}if(exitBoat&&!boat)return;let exit:{x:number;z:number}|undefined;
   const [w,l]=dimensions(c),sideX=Math.cos(c.angle),sideZ=-Math.sin(c.angle);
   const sides=[1,-1].flatMap(side=>[0,.34,-.34].map(t=>({x:c.x+sideX*(w+.9)*side+Math.sin(c.angle)*l*t,z:c.z+sideZ*(w+.9)*side+Math.cos(c.angle)*l*t})));
   const coords=boat?[...[0,1.15,-1.15,2.3,-2.3].map(a=>({x:Math.max(-11.5,Math.min(1.9,c.x)),z:Math.max(88,Math.min(104.3,c.z+a))})).filter(q=>dist(c.x,c.z,q.x,q.z)<w+2.65),...sides]:sides;
   for(const spot of coords){if(map.valid(spot.x,spot.z,.43,boat?'foot':'land')&&(!collisions||!blocked(spot.x,spot.z,.42,c))){exit=spot;break}}
   if(!exit){note(p,'No hay espacio para bajar.');return}
   c.driver=-1;c.speed=0;c.wheelie=0;p.x=exit.x;p.z=exit.z;p.ride=null;p.model.root.visible=true;p.animal.root.position.set(p.x,0,p.z);return;
  }
  const car=vehicleNear(p), place=placeNear(p);
  if(car&&(!place||approach(car,p.x,p.z)+.7<dist(p.x,p.z,place.x,place.z))){
   if(car.flow&&car.speed>0&&approach(car,p.x,p.z)>1.75)return;
   if(car.flow&&!isBoat(car.type)){const exiting=human('Hombre',2,3,1);exiting.root.position.set(car.x+Math.cos(car.angle)*2.4,0,car.z-Math.sin(car.angle)*2.4);exiting.root.rotation.y=car.angle+.8;scene.add(exiting.root);setTimeout(()=>scene.remove(exiting.root),3300)}
   car.flow=false;car.crew?.forEach(a=>a.root.visible=false);car.driver=i;car.speed=0;car.gear=1;p.ride=car;p.yaw=car.angle;p.animal.root.visible=false;note(p,`Al volante · ${kindName(car)}`);return;
  }
  const bear=bearNear(p);if(bear){bear.petUntil=time+2.3;note(p,'El oso se acercó para que lo acariciaras.');return;}
  if(place?.kind==='sendero'){trailAction(p,place);return;}
  if(place&&(place.kind!=='casa'||(p.profile.possessions.includes(place.id)||place.tier==='Cabaña oculta'))){enterHome(p,place);return;}
  if(place)handlers.shop({place,player:i,owned:p.profile.possessions.includes(place.id),cash:cash(p)});
 }
 function dimensions(c:Car):[number,number]{
  if(c.type==='lancha')return [.78,1.63];if(c.type==='bici')return [.30,1.17];
  const [sx,,sz]=vehicleScale(c.type);
  if(c.type==='moto')return [c.bike==='lima'?.43*sx:.39*sx,1.31*sz];if(c.type==='yate')return [1.36*sx,3.34*sz];if(c.type==='bote')return [.89*sx,1.88*sz];if(c.type==='limusina')return [1.23,4.22];if(c.type==='trailer')return [1.44,6.62];if(isJet(c.type))return [c.type==='jet-orca'?.98:.72,1.62];
  return [(c.type==='camion'?1.25:1.16)*sx,(c.type==='camion'?2.70:c.type==='cuña'?2.23:2.16)*sz];
 }
 function footprint(c:Car,x:number,z:number,cx=c.x,cz=c.z){
  const [w,l]=dimensions(c),s=Math.sin(c.angle),t=Math.cos(c.angle),dx=x-cx,dz=z-cz;
  return Math.max(Math.abs(dx*t-dz*s)-w,Math.abs(dx*s+dz*t)-l);
 }
 function blocked(x:number,z:number,r:number,skip?:Car,from?:{x:number;z:number}){
  return cars.some(c=>c!==skip&&dist(x,z,c.x,c.z)<16+r&&footprint(c,x,z)<r&&(!from||footprint(c,x,z)<footprint(c,from.x,from.z)-.001))||people.some(q=>q.active&&dist(x,z,q.nowX,q.nowZ)<r+.42&&(!from||dist(x,z,q.nowX,q.nowZ)<dist(from.x,from.z,q.nowX,q.nowZ)-.001));
 }
 function drivePass(c:Car,x:number,z:number,rad:number){
  const boat=isBoat(c.type),mode=boat?'boat':'land';
  if(!boat&&z<-644||!map.valid(x,z,rad,mode))return false;
  const [w,l]=dimensions(c),s=Math.sin(c.angle),t=Math.cos(c.angle),offset=l-w*.70, steps=Math.max(1,Math.ceil(offset/(w*.91)));
  for(let k=-steps;k<=steps;k++){
   const dx=s*offset*k/steps,dz=t*offset*k/steps;
   if(k&&!map.valid(x+dx,z+dz,rad*.88,mode))return false;
   if(collisions&&blocked(x+dx,z+dz,w*.91,c,{x:c.x+dx,z:c.z+dz}))return false;
  }
  return true;
 }
 function purchase(s:OpenShop,id?:string){
  const p=players[s.player];if(!p)return 'Jugador no disponible.';const profile=p.profile,o=s.place;if(o.kind==='casa'&&profile.possessions.includes(o.id))return 'Esta propiedad ya es tuya.';
  if(o.kind==='aeropuerto'){
   const a=fields.find(a=>a.place.id===o.id);if(!a||p.air?.kind!=='terminal'||p.air.a!==a||p.air.floor!==0)return 'Acércate a la recepción.';
   const error=buyAviation(profile,a,id,config.admin);if(error)return error;
   note(p,id==='air-license'?'Licencia guardada · Ve a G02, piso 2.':id==='air-ticket'?'Pasaje confirmado · Embarca en G01, piso 2.':id==='air-party'?'Preparado · Vuelo con pasajeros NPC.':'Preparado · Vuelo sin pasajeros.');save();return null;
  }
  const catalog=menuFor(o),item=catalog?.find(a=>a.id===id);if(catalog&&!item)return 'Elige una opción del catálogo.';
  if(o.kind==='gimnasio'&&profile.stamina)return 'Ya tienes la mejora de resistencia.';
  const owned=item&&o.kind==='armas'&&profile.arcade?.includes(item.id),price=owned?0:item?.price??o.price;
  if(cash(p)<price)return 'No tienes suficiente dinero. Recoge fichas doradas para ganar más.';
  const type:VType|null=o.kind==='motos'?'moto':o.kind==='autos'||o.kind==='deportivos'||o.kind==='muelle'?item!.id as VType:null;
  let delivery:{x:number;z:number}|undefined;
  if(type){const water=isBoat(type),candidates=water?[{x:23,z:105},{x:-26,z:108},{x:8.8,z:124},{x:-38,z:109},{x:-19,z:139}]:o.id.startsWith('faro-')?[{x:o.x,z:o.z+4.5},{x:o.x-9,z:o.z+5.4},{x:o.x+10,z:o.z+5.3},{x:o.x,z:o.z+7.2}]:[{x:o.x,z:7.1},{x:o.x-13,z:5.1},{x:o.x+12,z:4.5},{x:o.x+5,z:-4.3},{x:o.x-10,z:-4.6}];
   delivery=candidates.find(a=>{
    const trial={type,bike:'cross',angle:water?0:Math.PI/2,x:a.x,z:a.z} as Car;
    const [w,l]=dimensions(trial);
    return [-1,-.5,0,.5,1].every(k=>{const x=a.x+(water?0:k*l*.80),z=a.z+(water?k*l*.80:0);return map.valid(x,z,w,water?'boat':'land')&&!blocked(x,z,w+.55);});
   });if(!delivery)return 'No hay lugar para la entrega. Despeja el área primero.';
  }
  if(!config.admin)profile.cash-=price;
  if(o.kind==='casa'){profile.possessions.push(o.id);note(p,`${o.name} ahora te pertenece.`)}
  if(o.kind==='gimnasio'){profile.stamina=true;note(p,'Resistencia mejorada. Puedes correr más rápido.')}
  if(o.kind==='armas'&&item){if(!owned)(profile.arcade??=[]).push(item.id);profile.equipped=item.id;equipProp(p);note(p,`${item.name} equipada · R / X`);}
  if(o.kind==='restaurante'&&item){p.boost=time+(item.rest??30);note(p,`${item.name} · energía durante ${item.rest} s`);}
  if(o.kind==='ropa'||o.kind==='barbería'){
   if(o.kind==='ropa')profile.style=(profile.style+1)%7;else profile.hair=(profile.hair+1)%4;
   const active=p.inside?.space.scene??scene;active.remove(p.model.root);p.model=human(p.look,s.player+1,profile.style,profile.hair);active.add(p.model.root);equipProp(p);note(p,'Tu nuevo estilo está listo.');
  }
  if(type&&delivery){const water=isBoat(type);if(water)leaveHome(p);const c=addCar(type,delivery.x,delivery.z,water?0:Math.PI/2,item?.color??coastColor,false,type==='moto'?item!.id as BikeStyle:'cross');
   if(water){c.driver=s.player;p.ride=c;p.yaw=c.angle;p.swimming=false;p.ring.visible=false;}note(p,water?`${kindName(c)} · listo para salir`:'Vehículo entregado frente al local.');}
  save();return null;
 }
 const keyboard=(i:number)=>i===0?{camera:'KeyB',u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',a:'KeyE',exit:'KeyT',run:'ShiftLeft',wheel:'KeyV',cl:'KeyQ',cr:'KeyF',shot:'KeyR',punch:'KeyG',downshift:'KeyZ',upshift:'KeyC'}:{camera:'KeyU',u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',a:'Enter',exit:'KeyL',run:'ShiftRight',wheel:'KeyN',cl:'Comma',cr:'Period',shot:'Slash',punch:'KeyH',downshift:'KeyJ',upshift:'KeyK'};
 const axis=(v:number|undefined)=>typeof v==='number'?(Math.abs(v)>.19?Math.sign(v)*(Math.abs(v)-.19)/.81:0):0;
 function frame(now:number){
  if(!alive)return;rid=requestAnimationFrame(frame);
  const elapsed=now-prev,dt=Math.min(elapsed/1000,.13);prev=now;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  if(state==='play'){fpsTime+=elapsed;frames++;}
  if(fpsTime>1400){const fps=frames*1000/fpsTime;if(fps<29&&quality<3){quality++;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.45)*[1,.82,.66,.51][quality]!);renderNeeded=true}fpsTime=0;frames=0;}
  if(w!==dwidth||h!==dheight){renderer.setSize(w,h);dwidth=w;dheight=h;renderNeeded=true;for(const p of players){p.cam.aspect=w/(h/n);p.cam.fov=n===2?50:59;p.cam.updateProjectionMatrix()}}
  const framePads=getPads();
  if(state==='play'){
   time+=dt;renderNeeded=true;map.water.material.uniforms.time!.value=time;
   if(pressed.has('Escape')||pressed.has('KeyP'))handlers.pause();
   if(pressed.has('KeyX')){nightMode=!nightMode;note(players[0]!,nightMode?'Noche · Cielo estrellado':'Ciclo natural de luz');}
   const cycle=time%192,night=nightMode?1:T.MathUtils.smoothstep(cycle,53,70)*(1-T.MathUtils.smoothstep(cycle,151,182));
   map.sky.material.uniforms.night!.value=night;map.sky.material.uniforms.clock!.value=time;map.flare.visible=night<.65;
   fog.color.copy(dayColor).lerp(darkColor,night);sun.intensity=T.MathUtils.lerp(2.18,.37,night);fill.intensity=T.MathUtils.lerp(.63,.90,night);ambient.intensity=T.MathUtils.lerp(2.13,.91,night);
   stepWildlife(wildlife,time,dt,players);
   for(const q of people){
    const f=Math.sin(time*.31+q.phase),after=time-q.hit;
    const x=q.x+f*q.span+(after<1.75?q.dodge*Math.sin(Math.PI*after/1.75)*1.34:0),z=q.z;
    q.active=map.valid(x,z,.35,'land');if(q.active&&collisions&&players.some(p=>!p.inside&&(p.ride?footprint(p.ride,x,z)<.41&&footprint(p.ride,x,z)<footprint(p.ride,q.nowX,q.nowZ)-.001:dist(x,z,p.x,p.z)<.83&&dist(x,z,p.x,p.z)<dist(q.nowX,q.nowZ,p.x,p.z)-.001)))continue;
    q.nowX=x;q.nowZ=z;q.face=Math.cos(time*.31+q.phase)>0?Math.PI/2:-Math.PI/2;
   }
   for(const c of cars){if(!c.flow)continue;
    const s=(c.dir??1)*c.speed*dt;let x=c.x,z=c.z,heading=c.angle;
    if(c.tour!==undefined){const q=lakeTour((c.tourTime??0)+dt,c.tour);x=q.x;z=q.z;heading=q.angle;}
    else if(c.axis==='x'){x+=s;const [lo,hi]=c.limits??[-486,486];if(x>hi)x=lo+.5;if(x<lo)x=hi-.5;}
    else{z+=s;if(z>71)z=-614;if(z<-615)z=70;}
    if(collisions&&c.limits&&cars.some(other=>other!==c&&!isBoat(other.type)&&dist(x,z,other.x,other.z)<.55+dimensions(c)[1]+dimensions(other)[1]&&(other.lane===c.lane||!other.flow)&&dist(x,z,other.x,other.z)<dist(c.x,c.z,other.x,other.z)))continue;
    if(collisions&&players.some(p=>{
     if(p.air||p.inside||p.roof||p.glide!==null||Boolean(p.swimming||p.ride&&isBoat(p.ride.type))!==isBoat(c.type))return false;
     const ride=p.ride,[w,l]=ride?dimensions(ride):[.45,0];
     return [-1,0,1].some(k=>{const a=p.x+(ride?Math.sin(ride.angle)*l*.69*k:0),b=p.z+(ride?Math.cos(ride.angle)*l*.69*k:0);return footprint(c,a,b,x,z)<w&&footprint(c,a,b,x,z)<footprint(c,a,b);});
    }))continue;
    c.x=x;c.z=z;c.angle=heading;if(c.tour!==undefined)c.tourTime=(c.tourTime??0)+dt;
   }
   for(let i=0;i<n;i++){
    const p=players[i]!, pad=framePads[i],b=pad?.buttons??[],old=lastPads[i]??[], edge=(s:number)=>!!b[s]?.pressed&&!old[s];
    if(edge(9)){handlers.pause();}else if(edge(8)){handlers.openMap();}
    if(state!=='play')break;
    const k=keyboard(i), act=(key:string)=>Number(keys.has(key));const forward=act(k.u)-act(k.d)-axis(pad?.axes[1]),side=act(k.r)-act(k.l)+axis(pad?.axes[0]);
    if(pressed.has(k.camera)||edge(12)){p.first=!p.first;p.pitch=.24;note(p,p.first?'Cámara · Primera persona':'Cámara · Tercera persona');}
    const camSide=act(k.cr)-act(k.cl)+axis(pad?.axes[2]);
    if(p.air){
     if(edge(10)&&p.air.kind!=='jet')p.sprint=!p.sprint;
     const climb=act(k.d)+Math.max(0,axis(pad?.axes[1]));
     aviation.tick(p,{action:pressed.has(k.a)||edge(0)||edge(3),enter:pressed.has(k.a)||edge(3),exit:pressed.has(k.exit),forward,side,cameraSide:camSide,cameraPitch:axis(pad?.axes[3]),sprint:!!act(k.run)||p.sprint,power:!!act(k.u)||!!b[0]?.pressed,climb:Math.min(1,climb),descend:!!b[1]?.pressed||!!act(k.downshift),turn:side,land:pressed.has(k.upshift)||edge(5)},dt,time,i,cash(p),handlers.shop,s=>note(p,s),save);
     continue;
    }
    p.yaw-=camSide*dt*2.04;p.pitch=T.MathUtils.clamp(p.pitch-axis(pad?.axes[3])*dt*.75,p.first?-.47:.15,.83);
    if(edge(10)&&(!p.ride||p.inside)){p.sprint=!p.sprint;note(p,p.sprint?'Carrera activada':'Carrera desactivada');}
    const elevatorState=p.inside?.hotel;
    if(atLift(p)&&elevatorState?.arrive==null){
     const delta=Number(pressed.has(k.upshift)||edge(5))-Number(pressed.has(k.downshift)||edge(4));
     if(delta){if(p.roof)p.roofTarget=T.MathUtils.clamp(p.roofTarget+delta,0,hotel.final-1);else if(elevatorState)elevatorState.target=T.MathUtils.clamp(elevatorState.target+delta,0,hotel.final);}
    }
    if(pressed.has(k.exit)||(edge(3)&&p.ride&&isBoat(p.ride.type)&&!p.inside))interact(i,true);
    else if(pressed.has(k.a)||edge(0)||edge(3))interact(i);
    if(p.air)continue;
    if(p.inside?.hotel?.arrive!=null&&time>=p.inside.hotel.arrive)elevatorArrive(p);
    if(p.inside){
     const {space,boat}=p.inside,moving=Math.min(1,Math.hypot(forward,side));p.speed=moving*((p.sprint||act(k.run))?5.4:3.6);
     p.animal.root.visible=!boat;
     if(p.inside.hotel?.arrive!=null){
      p.x=0;p.z=-8.35;p.speed=0;p.angle=0;p.model.root.position.set(0,.05,-8.35);p.model.root.rotation.set(0,0,0);animateBody(p.model,time,0);p.animal.root.visible=false;
      p.cam.position.set(.8,2.9,-5.55);p.cam.lookAt(0,1.34,-8.9);continue;
     }
     if(moving>.04){const a=p.yaw-Math.atan2(side,forward),dx=Math.sin(a)*p.speed*dt,dz=Math.cos(a)*p.speed*dt;if(space.valid(p.x+dx,p.z))p.x+=dx;if(space.valid(p.x,p.z+dz))p.z+=dz;p.angle+=circ(a-p.angle)*Math.min(1,dt*13);}
     p.model.root.position.set(p.x,.027,p.z);p.model.root.rotation.y=p.angle;animateBody(p.model,time,p.speed);
     const pet=p.animal.root.position, px=p.x-Math.sin(p.angle)*1.3+.58,pz=p.z-Math.cos(p.angle)*1.3,q=Math.min(1,dt*4);
     const nx=T.MathUtils.lerp(pet.x,px,q),nz=T.MathUtils.lerp(pet.z,pz,q);
     if(space.valid(nx,nz,.21)){p.animal.root.rotation.y=Math.atan2(nx-pet.x,nz-pet.z);pet.set(nx,.03,nz);}
     else if(dist(p.x,p.z,pet.x,pet.z)>5)pet.set(p.x,.03,p.z);
     const length=boat?6.6:p.inside.residence?6.9:p.inside.hotel?7.4:5.7;temp.set(p.x-Math.sin(p.yaw)*length,boat?7.6:p.inside.residence?8.9:p.inside.hotel?8.8:6.9,p.z-Math.cos(p.yaw)*length);p.pos.lerp(temp,Math.min(1,dt*6));p.cam.position.copy(p.pos);p.cam.lookAt(p.x+Math.sin(p.yaw)*1.7,.65,p.z+Math.cos(p.yaw)*1.7);
     continue;
    }
    if(!p.roof&&p.glide===null&&!p.swimming&&(pressed.has(k.shot)||edge(2)))shot(p);
    if(!p.roof&&p.glide===null&&!p.swimming&&(pressed.has(k.punch)||edge(1)))punch(p);
    const ride=p.ride;
    if(p.roof||p.glide!==null){
     const air=p.glide!==null,thrust=air&&Math.abs(forward)<.08?.62:forward;
     const moving=Math.min(1,Math.hypot(thrust,side)),a=p.yaw-Math.atan2(side,thrust);
     const step=(xx:number,zz:number)=>{if(p.roof&&!roofValid(xx,zz))return;if(p.roof&&Math.abs(xx-hotel.x)<6.9&&Math.abs(zz-hotel.z-10)<5.35)return;p.x=xx;p.z=zz;};
     if(moving>.04){const s=(air?12.8:6.6)*moving*dt;step(p.x+Math.sin(a)*s,p.z);step(p.x,p.z+Math.cos(a)*s);p.angle+=(circ(a-p.angle))*Math.min(1,dt*7);}
     if(p.glide!==null){
      p.glide-=dt*(moving>.04?5.1:6.5);
      const landing=Math.abs(p.x-hotel.x)<roofHalfX&&Math.abs(p.z-hotel.z)<roofHalfZ?roofHeight:map.height(p.x,p.z);
      if(p.glide<=landing+.08){
       if(landing===roofHeight){p.roof=true;p.x=T.MathUtils.clamp(p.x,hotel.x-hotel.w/2+1,hotel.x+hotel.w/2-1);}
       else if(!map.valid(p.x,p.z,.39,'foot')){const s=[3,8,15,26,40,60].flatMap(d=>Array.from({length:16},(_,i)=>({x:p.x+d*Math.sin(i*Math.PI/8),z:p.z+d*Math.cos(i*Math.PI/8)}))).find(q=>map.valid(q.x,q.z,.39,'foot'));if(s)Object.assign(p,s);else Object.assign(p,hotelPlace);}
       p.glide=null;note(p,p.roof?'Aterrizaste en el mirador':'Aterrizaje completo');
      }
     }
     p.ring.visible=false;p.swimming=false;p.animal.root.visible=false;p.model.root.visible=true;if(p.prop)p.prop.visible=false;
     p.model.root.position.set(p.x,p.glide??(p.roof?roofHeight:ground(p.x,p.z)),p.z);p.model.root.rotation.set(0,p.angle,0);animateBody(p.model,time,air?0:moving*5.9);
     p.chute.visible=p.glide!==null;p.chute.position.set(p.x,(p.glide??0)+1.7,p.z);p.chute.rotation.y=p.angle;
    }else if(ride){
     p.chute.visible=false;p.swimming=false;p.ring.visible=false;
     if(p.prop)p.prop.visible=false;
     const boat=isBoat(ride.type);
     const up=edge(5)||pressed.has(k.upshift),down=edge(4)||pressed.has(k.downshift);
     ride.gear=T.MathUtils.clamp(ride.gear+Number(up)-Number(down),1,gearLimits.length) as Gear;
     const max=(ride.type==='lancha'?boatGears[ride.gear-1]!:ride.type==='bici'?Math.min(gearLimits[ride.gear-1]!,30):gearLimits[ride.gear-1]!)/3.6,reverse=(ride.type==='lancha'?5:boat?10:ride.type==='bici'?6:15)/3.6;
     ride.speed=Math.min(ride.speed,max);
     const throttle=T.MathUtils.clamp(forward+((b[7]?.value??0)-(b[6]?.value??0)),-1,1);
     const target=throttle*(throttle>=0?max:reverse);
     ride.speed=T.MathUtils.lerp(ride.speed,target,1-Math.exp(-dt*(target===0?2.4:1.83)));
     const canWheelie=ride.type==='moto'||isJet(ride.type),doing=canWheelie&&(act(k.wheel)||b[10]?.pressed)&&ride.speed>1.15;
     ride.wheelie=T.MathUtils.lerp(ride.wheelie,doing?(isJet(ride.type)?.34:.53):0,1-Math.exp(-dt*8.4));
     const turnRate=ride.type==='lancha'?1.72:boat?T.MathUtils.lerp(1.39,.49,Math.min(1,Math.abs(ride.speed)/50)):T.MathUtils.lerp(1.91,.62,T.MathUtils.clamp((Math.abs(ride.speed)-5.55)/44.45,0,1));
     ride.angle-=T.MathUtils.clamp(side,-1,1)*dt*turnRate*(1-ride.wheelie*.67)*Math.min(1,Math.abs(ride.speed)/2.7)*(ride.speed<0?-1:1);
     // Check the path in short steps so fast vehicles cannot skip over obstacles.
     const steps=Math.max(1,Math.ceil(Math.abs(ride.speed)*dt/.45));
     const dx=Math.sin(ride.angle)*ride.speed*dt/steps,dz=Math.cos(ride.angle)*ride.speed*dt/steps,rad=Math.max(.53,dimensions(ride)[0]*.92);
     for(let step=0;step<steps;step++){
      if(drivePass(ride,ride.x+dx,ride.z+dz,rad)){ride.x+=dx;ride.z+=dz;continue;}
      if(Math.abs(ride.speed)>.13){
       if(drivePass(ride,ride.x+dx,ride.z,rad))ride.x+=dx;
       else if(drivePass(ride,ride.x,ride.z+dz,rad))ride.z+=dz;
       ride.speed*=.58;
      }
      break;
     }
     p.x=ride.x;p.z=ride.z;p.angle=ride.angle;p.speed=Math.abs(ride.speed);if(Math.abs(camSide)<.12&&!mouseDown)p.yaw+=circ(ride.angle-p.yaw)*Math.min(1,dt*5.6);p.model.root.visible=ride.type==='moto'||ride.type==='bici'||ride.type==='lancha'||isJet(ride.type);p.animal.root.visible=false;
     if(ride.type==='moto'||isJet(ride.type)){
      // The seat is behind the bike origin. Rotate that offset with the bike.
      const jet=isJet(ride.type),seat=jet?-.46:-.32,seatY=lift(ride)+Math.sin(ride.wheelie)*seat;
      p.model.root.position.set(ride.x+Math.sin(ride.angle)*seat,seatY+(jet?boatY(ride)-.08:ground(ride.x,ride.z)+(ride.bike==='lima'?.48:.42)),ride.z+Math.cos(ride.angle)*seat);
      p.model.root.rotation.set(-ride.wheelie,ride.angle,0,'YXZ');poseMotorcycle(p.model);
     }else if(ride.type==='bici'||ride.type==='lancha'){
      p.model.root.position.set(p.x-Math.sin(p.angle)*.39,vehicleY(ride)+(ride.type==='lancha'?.09:.38),p.z-Math.cos(p.angle)*.39);p.model.root.rotation.set(0,p.angle,0);poseMotorcycle(p.model);
     }
    }else{
     p.chute.visible=false;
     const moving=Math.min(1,Math.hypot(forward,side)),run=act(k.run)||p.sprint,spd=p.swimming?(run?4.15:2.95):(run?(p.profile.stamina?12.8:9.8):5.6)+(p.boost>time?1.9:0);
     if(moving>.04){
      const angle=p.yaw-Math.atan2(side,forward);const dx=Math.sin(angle)*spd*moving*dt,dz=Math.cos(angle)*spd*moving*dt;
      const can=(x:number,z:number)=>{
       if(!map.valid(x,z,.38,'foot')||(collisions&&blocked(x,z,.42,undefined,p)))return false;
       if(map.isSwimming(x,z))return true;
       if(map.isSwimming(p.x,p.z))return map.height(x,z)-map.waterSurface(p.x,p.z)<.78;
       return Math.abs(map.height(x,z)-map.height(p.x,p.z))<=dist(x,z,p.x,p.z)*1.42+.30;
      };
      const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.26));
      for(let j=0;j<steps;j++){if(can(p.x+dx/steps,p.z))p.x+=dx/steps;if(can(p.x,p.z+dz/steps))p.z+=dz/steps;}
      if(time-p.punchAt>.26&&time-p.shotAt>.16)p.angle+=circ(angle-p.angle)*Math.min(1,dt*13);
     }
     p.swimming=map.isSwimming(p.x,p.z);p.speed=spd*moving;p.model.root.visible=true;p.animal.root.visible=!p.swimming;
     const waterY=map.waterSurface(p.x,p.z),tilt=p.swimming&&moving>.04?.54:0;
     p.model.root.position.set(p.x,p.swimming?waterY-(tilt?1.80:2.02)+.055*Math.sin(time*4.8):ground(p.x,p.z),p.z);
     p.model.root.rotation.set(tilt,p.angle,0,'YXZ');
     p.ring.visible=p.swimming;
     if(p.swimming){poseSwimming(p.model,time,p.speed);p.ring.position.set(p.x+Math.sin(p.angle)*.38,waterY+.023,p.z+Math.cos(p.angle)*.38);p.ring.scale.setScalar(.78+.22*Math.sin(time*5));p.ring.material.opacity=.29+.13*Math.cos(time*5);}
     else animateBody(p.model,time,p.speed);
     const hit=time-p.punchAt,fire=time-p.shotAt;if(p.prop)p.prop.visible=!p.swimming&&fire<.34&&hit>=.29;if(!p.swimming&&hit<.29){const arc=Math.sin(Math.PI*hit/.29);p.model.arms[1]!.rotation.x=-2.05*arc;p.model.upper.rotation.y=-.42*arc;}else if(!p.swimming&&fire<.18)p.model.arms[1]!.rotation.x=-1.55;
     const ax=p.x-Math.sin(p.angle)*1.75+Math.cos(p.angle)*1.16,az=p.z-Math.cos(p.angle)*1.75-Math.sin(p.angle)*1.16,petPos=p.animal.root.position;
     if(dist(petPos.x,petPos.z,p.x,p.z)>12)petPos.set(p.x,p.z>88?.24:.1,p.z);if(dist(petPos.x,petPos.z,ax,az)>.36){const q=T.MathUtils.clamp(dt*4.1,0,1),nx=T.MathUtils.lerp(petPos.x,ax,q),nz=T.MathUtils.lerp(petPos.z,az,q);p.animal.root.rotation.y=Math.atan2(nx-petPos.x,nz-petPos.z);if(map.valid(nx,nz,.2,'land')){petPos.x=nx;petPos.z=nz}else if(map.valid(p.x,p.z,.2,'land')){petPos.x=p.x;petPos.z=p.z}}petPos.y=ground(petPos.x,petPos.z)+.02;p.animal.g.position.y=Math.sin(time*(p.speed?12:3))*(p.speed?.095:.032);
    }
    for(const token of tokens)if(token.showAt<=time&&dist(p.x,p.z,token.x,token.z)<1.37){token.showAt=time+55;if(!config.admin)p.profile.cash+=650;stored=true;note(p,'Ficha de la costa · +$650')}
    if(p.waypoint&&dist(p.x,p.z,p.waypoint.x,p.waypoint.z)<5){note(p,`Llegaste · ${p.waypoint.name}`);p.waypoint=null;}
    const base=p.glide??(p.roof?roofHeight:p.swimming?map.waterSurface(p.x,p.z):map.height(p.x,p.z));
    const first=p.first&&!p.roof&&p.glide===null;const near=first?.075:.40;if(p.cam.near!==near){p.cam.near=near;p.cam.updateProjectionMatrix();}
    if(first){
     if(ride){const grade=gradeFor(ride),tilt=-ride.wheelie-Math.atan(grade*Math.cos(ride.angle)),roll=-Math.atan(grade*Math.sin(ride.angle));
      if(ride.type==='moto'||isJet(ride.type))cockpitEye(ride.x,vehicleY(ride),ride.z,ride.angle,tilt,roll,p.pos);
      else p.pos.set(ride.x+Math.sin(ride.angle)*.28,vehicleY(ride)+(ride.type==='yate'?3.8:ride.type==='bote'?3.05:2.46),ride.z+Math.cos(ride.angle)*.28);
     }else p.pos.set(p.x,base+(p.swimming?.47:2.46),p.z);
     p.cam.position.copy(p.pos);cockpitDirection(p.yaw,p.pitch,ride?.wheelie??0,temp).add(p.pos);p.cam.lookAt(temp);continue;
    }
    const radius=ride?10.8*Math.min(1.5,vehicleScale(ride.type)[2]):8.8,pitch=Math.max(.15,p.pitch)+(n===2?.025:0),height=Math.sin(pitch)*radius+2.5+base;
    temp.set(p.x-Math.sin(p.yaw)*Math.cos(pitch)*radius,height,p.z-Math.cos(p.yaw)*Math.cos(pitch)*radius);
    // Shorten a chase camera blocked by a building instead of drawing its interior.
    for(let r=.84;r>.2;r-=.16){const xx=T.MathUtils.lerp(p.x,temp.x,r),zz=T.MathUtils.lerp(p.z,temp.z,r);if(!p.roof&&p.glide===null&&!map.valid(xx,zz,.27,ride&&(isBoat(ride.type))?'boat':'land')&&zz<85){temp.x=T.MathUtils.lerp(p.x,temp.x,r-.12);temp.z=T.MathUtils.lerp(p.z,temp.z,r-.12)}}
    temp.y=Math.max(temp.y,map.height(temp.x,temp.z)+2.25);p.pos.lerp(temp,1-Math.exp(-dt*7.1));p.pos.y=Math.max(p.pos.y,map.height(p.pos.x,p.pos.z)+1.5);p.cam.position.copy(p.pos);p.cam.lookAt(p.x+Math.sin(p.yaw)*(ride?3.3:3.8),base+(ride?1.3:p.swimming?.31:1.85),p.z+Math.cos(p.yaw)*(ride?3.3:3.8));
   }
   for(const c of cars){c.model.visible=players.some(p=>!p.inside&&dist(p.x,p.z,c.x,c.z)<168);if(!c.model.visible)continue;c.model.position.set(c.x,vehicleY(c),c.z);const grade=gradeFor(c);c.model.rotation.set(-c.wheelie-Math.atan(grade*Math.cos(c.angle)),c.angle,-Math.atan(grade*Math.sin(c.angle)),'YXZ');}
   for(const q of people){q.model.root.visible=q.active&&players.some(p=>!p.inside&&dist(p.x,p.z,q.nowX,q.nowZ)<115);if(!q.model.root.visible)continue;
    q.model.root.position.set(q.nowX,ground(q.nowX,q.nowZ),q.nowZ);q.model.root.rotation.y=q.face;animateBody(q.model,time+q.phase,time-q.hit<.95?0:2.7);
    if(time-q.hit<.72){const a=Math.sin(Math.PI*(time-q.hit)/.72);q.model.upper.rotation.z=q.dodge*a*.30;q.model.arms[0]!.rotation.x=-1.8*a;q.model.arms[1]!.rotation.x=-1.8*a;}
   }
   for(const {p,m} of markers){m.visible=players.some(q=>!q.inside&&dist(q.x,q.z,p.x,p.z)<68);if(m.visible){m.rotation.y=time*1.65;m.position.y=map.height(p.x,p.z)+1.60+Math.sin(time*2.5+p.x)*.25}}
   for(const a of auroras){a.g.visible=a.until>time;a.g.rotation.y=time*.84;}
   for(let i=effects.length-1;i>=0;i--){const f=effects[i]!;if(f.until<time){scene.remove(f.mesh);effects.splice(i,1);}}
   for(const t of tokens){t.mesh.visible=t.showAt<=time&&players.some(p=>!p.inside&&dist(p.x,p.z,t.x,t.z)<96);t.mesh.position.set(t.x,.96+Math.sin(time*2.6+t.x)*.16,t.z);t.mesh.rotation.y=time*1.55;}
   for(let i=droplets.length-1;i>=0;i--){const d=droplets[i]!;d.life-=dt;d.v.y-=dt*8;d.mesh.position.addScaledVector(d.v,dt);if(d.life<0||d.mesh.position.y<.05){scene.remove(d.mesh);droplets.splice(i,1)}}
   aviation.localStep(time,players);
   if(stored&&Math.floor(time/2)!==Math.floor((time-dt)/2))save();
  }
  for(let i=0;i<n;i++)lastPads[i]=(framePads[i]?.buttons??[]).map(b=>b.pressed);
  pressed.clear();
  if(tick<=0){tick=.115;handlers.hud(players.map(p=>{
   const alert=p.until>time?p.notice:'';const air=aviation.hud(p,cash(p),alert);if(air)return air;
   const lift=p.inside?.hotel;
   if(lift)return {x:hotel.x,z:hotel.z,yaw:p.yaw,cash:cash(p),speed:0,near:lift.arrive!==null?'':atDoor(p)?'Salir del hotel':atLift(p)?`Ascensor · ${floorName(lift.target)} · Cambia con ${p===players[0]?'Z/C':'J/K'} o LB/RB`:'',region:`Gran Hotel Mirador · ${floorName(lift.floor)}`,driving:false,gear:null,interior:true,notice:alert};
   if(p.roof||p.glide!==null)return {x:p.x,z:p.z,yaw:p.yaw,cash:cash(p),speed:0,near:p.roof?(atLift(p)?`Ascensor · ${floorName(p.roofTarget)} · Cambia con ${p===players[0]?'Z/C':'J/K'} o LB/RB`:dist(p.x,p.z,roofChest.x,roofChest.z)<2.35?`Cofre · ${chestStock} disponibles`:atLaunchEdge(p)?'Saltar con paracaídas':''):'',region:p.roof?'Gran Hotel Mirador · Mirador':'Ciudad del Faro · Planeando',driving:false,gear:null,interior:false,chutes:p.chutes,gliding:p.glide!==null,notice:alert};
   if(p.inside){const {home,boat}=p.inside;return {x:home.x,z:home.z,yaw:p.yaw,cash:cash(p),speed:0,near:atDoor(p)?(boat?'Volver al timón':home.kind==='casa'?'Salir de la casa':'Salir del local'):atStairs(p)?(p.inside.residence?(atStairs(p)>0?'Subir un piso':'Bajar un piso'):boat?.floor?'Bajar a los camarotes':'Subir a la sala y las cocinas'):atCounter(p)?(home.kind==='restaurante'?'Ver menú':'Ver catálogo / servicio'):'',region:boat?.car.type==='yate'?`${home.name} · Cubierta ${boat.floor+1}`:p.inside.residence?`${home.name} · Piso ${p.inside.residence.floor+1} / ${homeTraits(home.id,home.tier).floors}`:home.name,driving:false,gear:null,interior:true,sprint:p.sprint,notice:p.until>time?p.notice:''};}
   const car=vehicleNear(p),place=placeNear(p);const cabin=!!p.ride&&isCabinBoat(p.ride.type),inBoat=!!p.ride&&isBoat(p.ride.type),bear=!p.ride&&!!bearNear(p);const near=p.ride?(cabin?'Entrar a la cabina':inBoat?'Bajar o lanzarte al agua':'Bajar del vehículo'):car&&(!place||approach(car,p.x,p.z)+.7<dist(p.x,p.z,place.x,place.z))?`${car.flow&&!isBoat(car.type)?'Tomar':'Subir a'} ${kindName(car)}`:bear?'Acariciar al oso':place?.kind==='sendero'?(place.id===mountainStop.id?'Ir a la sierra':place.id.startsWith('base-')?'Volver al paseo':'Activar señal de cumbre'):place&&(place.kind!=='casa'||(p.profile.possessions.includes(place.id)||place.tier==='Cabaña oculta'))?`Entrar · ${place.name}`:place?.name??'';
   const notice=p.until>time?p.notice:p.waypoint?`Destino: ${p.waypoint.name} · ${Math.round(dist(p.x,p.z,p.waypoint.x,p.waypoint.z))} m`:'';
   return{x:p.x,z:p.z,yaw:p.yaw,cash:cash(p),speed:p.ride?Math.round(p.speed*3.6):0,near,region:region(p.x,p.z),driving:!!p.ride,gear:p.ride?.gear??null,gearMax:p.ride?.type==='lancha'?boatGears[p.ride.gear-1]:p.ride?.type==='bici'?Math.min(30,gearLimits[p.ride.gear-1]!):undefined,first:p.first,interior:false,sprint:!p.ride&&p.sprint,exitBoat:cabin,swimming:p.swimming,wheelie:!!p.ride&&(p.ride.type==='moto'||isJet(p.ride.type)),routeKm:onRoute(p.x,p.z)||atIsland(p.x,p.z)?routeProgress(p.z):undefined,notice};
  }))}else tick-=dt;
  if(!renderNeeded)return;renderNeeded=false;
  for(const cell of map.cells)cell.mesh.visible=cell.global||players.some(p=>!p.inside&&dist(p.x,p.z,cell.x,cell.z)<(p.air?.kind==='jet'?1150:cell.z>=150?610:quality>1?239:310));
  renderer.setScissorTest(true);const partH=Math.floor(h/n);
  for(let i=0;i<n;i++){const p=players[i]!, y=h-partH*(i+1);renderer.setViewport(0,y,w,partH);renderer.setScissor(0,y,w,partH);renderer.clear();if(p.inside){p.inside.space.view(p.pos.x,p.pos.z);renderer.render(p.inside.space.scene,p.cam)}else {aviation.beforeView(p);map.sky.position.set(p.cam.position.x,0,p.cam.position.z);(scene.fog as T.FogExp2).density=p.air?.kind==='jet'?.00085:onRoute(p.x,p.z)||atIsland(p.x,p.z)?.00245:.00415;const shown=p.model.root.visible;if(p.first&&!p.roof&&p.glide===null)p.model.root.visible=false;renderer.render(scene,p.cam);p.model.root.visible=shown;}}
 }
 renderer.domElement.focus({preventScroll:true});rid=requestAnimationFrame(frame);
 return {
  setState(s:string){state=s;blur();if(s==='play')renderer.domElement.focus({preventScroll:true});},purchase,
  punch(i:number){const p=players[i];if(state==='play'&&p&&!p.air&&!p.inside&&!p.swimming)punch(p);renderer.domElement.focus({preventScroll:true});},
  setCollisions(value:boolean){collisions=value;},
  portfolio(){return players.map(p=>map.places.filter(s=>p.profile.possessions.includes(s.id)))},
  waypoint(place:{x:number;z:number;name:string}){players.forEach(p=>p.waypoint=place)},
  destroy(){aviation.clear(players);players.forEach(p=>leaveHome(p));alive=false;cancelAnimationFrame(rid);if(stored)save();window.removeEventListener('keydown',press);window.removeEventListener('keyup',release);window.removeEventListener('blur',blur);window.removeEventListener('pointerup',mouseUp);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('webglcontextlost',inputError);const disposed=new Set<object>();scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh){if(o.geometry&&!disposed.has(o.geometry)){o.geometry.dispose();disposed.add(o.geometry)}for(const m of Array.isArray(o.material)?o.material:[o.material]){if(disposed.has(m))continue;m.map?.dispose();m.dispose();disposed.add(m)}}});renderer.dispose();renderer.domElement.remove();}
 };
}
export type Engine=ReturnType<typeof createEngine>;
export {bounds,xs,zs};
