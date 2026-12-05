import * as T from 'three';
import { arcadeProp,human,animateBody,poseMotorcycle,pet,vehicle,vehicleScale,isBoat,isJet,part, type BikeStyle, type VType } from './models';
import {world,xs,zs,region,bounds} from './world';
import { catalogs,menuFor,gearLimits,getPads,type Config,type Gear,type Hud,type OpenShop,type Place } from './data';
import {altitude,mountainPlaces,mountainStop,peaks} from './mountains';
import {bridge,bridgeHeight,bridgeLand,bridgeProgress} from './bridge';
import {hasCabin,makeCabin} from './cabins';
import {frontDoor,makeInterior,type Interior} from './interior';

type HomeVisit={home:Place;space:Interior;outside:{x:number;z:number;yaw:number;angle:number}};

type CabinVisit={space:ReturnType<typeof makeCabin>;floor:number;car:Car;yaw:number;angle:number};
type Car={type:VType; bike:BikeStyle; model:T.Group;x:number;z:number;angle:number;speed:number;driver:number;gear:Gear;flow:boolean; lane?:number; axis?:'x'|'z'; dir?:number};
type Profile={cash:number;possessions:string[];style:number;hair:number;stamina:boolean;toy:boolean;arcade?:string[];equipped?:string;summits?:string[]};
const fresh=():Profile=>({cash:8500,possessions:[],style:0,hair:0,stamina:false,toy:false});
function readProfiles():Profile[]{try{const v=JSON.parse(localStorage.getItem('costa.profile.v1')||'null');if(Array.isArray(v)&&v.length===2&&v.every(p=>Number.isFinite(p?.cash)&&Array.isArray(p?.possessions)))return v}catch{}return [fresh(),fresh()]}
const temp=new T.Vector3();
const circ=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
const dist=(x:number,z:number,a:number,b:number)=>Math.hypot(x-a,z-b);
const coastColor=0xff795f;
export type MapContent={places:Place[];buildings:{x:number;z:number;w:number;d:number;h:number}[]};
export function createEngine(host:HTMLDivElement,config:Config,handlers:{hud:(h:Hud[])=>void;shop:(s:OpenShop)=>void;pause:()=>void;openMap:()=>void;map:(data:MapContent)=>void;error:(s:string)=>void}){
 const renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.45));renderer.outputColorSpace=T.SRGBColorSpace;renderer.autoClear=false;renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Vista del mundo 3D');host.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0xe0a086);scene.fog=new T.FogExp2(0xdeac94,.00415);scene.add(new T.HemisphereLight(0xffe8d3,0x8c9caa,2.13));const sun=new T.DirectionalLight(0xffd0a1,2.18);sun.position.set(48,36,61);scene.add(sun);const fill=new T.DirectionalLight(0xa4d8dc,.63);fill.position.set(-20,15,-38);scene.add(fill);
 const map=world(scene);handlers.map({places:map.places,buildings:map.buildings});
 const profiles=readProfiles();const n=config.split?2:1;
 const players=Array.from({length:n},(_,i)=>{
  const profile=profiles[i]??fresh(),look=i?config.look2:config.look,index=config.pet;
  const model=human(look,i+1,profile.style,profile.hair),animal=pet(index),target=new T.Group();scene.add(model.root,animal.root,target);
  const x=i?-3:3.7,z=i?32.9:30.2;model.root.position.set(x,0,z);model.root.rotation.y=Math.PI;animal.root.position.set(x-1,0,z+2);
  const cam=new T.PerspectiveCamera(59,1,.40,1400), pos=new T.Vector3(x+4,7.4,z+12);cam.position.copy(pos);
  return {x,z,angle:Math.PI,yaw:Math.PI,pitch:.24,model,look,animal,cam,pos,target,profile,prop:null as T.Group|null,ride:null as Car|null,inside:null as HomeVisit|null,cabin:null as CabinVisit|null,runPad:false,padIndex:null as number|null,speed:0,notice:'',until:0,boost:0,punchAt:-1,shotAt:-1,shotReady:0,waypoint:null as {x:number;z:number;name:string}|null};
 });
 function equipProp(p:typeof players[number]){
  p.prop?.removeFromParent();p.prop=null;const item=catalogs.armas?.find(a=>a.id===p.profile.equipped);if(!item)return;
  const g=arcadeProp(item.id,item.color);g.position.set(0,-.62,.055);g.rotation.x=Math.PI/2;p.model.arms[1]!.add(g);p.prop=g;
 }
 players.forEach(equipProp);
 const cars:Car[]=[];
 const colors=[0xf17864,0x60b9a9,0xf1c878,0x858cb9,0xe6ddd0,0xb15a72,0x6f89b3,0xca9b74];
 function addCar(type:VType,x:number,z:number,angle:number,c:number,flow=false,bike:BikeStyle='cross'):Car{
  const model=vehicle(type,c,bike);model.position.set(x,0,z);model.rotation.y=angle;scene.add(model);const car:Car={type,bike,model,x,z,angle,speed:0,driver:-1,gear:1,flow};cars.push(car);return car;
 }
 addCar('sport',-3.4,28,Math.PI,0xf17b64);addCar('moto',4.25,26.5,0,0x8bccbd);
 addCar('nereus',-3.25,36.8,Math.PI,0x242731);addCar('moto',4.15,33.4,Math.PI,0xc3d635,false,'scooter');
 addCar('nereus',72.5,64,0,0x242731);
 addCar('camion',-14.5,7,Math.PI/2,0x538cd2);addCar('moto',10.9,17.7,Math.PI,0xe36c62,false,'pista'); addCar('auto',17.2,-7,Math.PI/2,0x689baf);
 for(let i=0;i<28;i++){
  const horizontal=i%3!==0,dir=i%2===0?1:-1,road=horizontal?zs[i%zs.length]!:xs[(i*5)%xs.length]!,lane=road+dir*3.1,start=(i*127)%810-420;
  const c=addCar(i%7===0?'moto':i%6===0?'sport':i%8===1?'camion':'auto',horizontal?start:lane,horizontal?lane:Math.max(-590,Math.min(66,start-183)),horizontal?dir*Math.PI/2:dir===1?0:Math.PI,colors[i%colors.length]!,true,i%2?'pista':'cross');c.axis=horizontal?'x':'z';c.lane=lane;c.dir=dir;c.speed=7+i%6;
 }
 addCar('jet-duna',-15,90.8,.04,0xff875f);addCar('jet-marea',5,104,.04,0x59bfd5);addCar('jet-orca',-.6,108.3,.05,0x977ad6);
 addCar('bote',5.05,94,0,0x54aab3);addCar('yate',-15.8,100,0,0xeeb373);addCar('bote',-24.8,106,-.30,0xdc705d);
 for(let i=0;i<10;i++){const c=addCar(i%3===0?'yate':'bote',-440+i*94,149+(i%5)*47,Math.PI/2,colors[i%colors.length]!,true);c.axis='x';c.dir=i%2?1:-1;c.lane=c.z;c.speed=5+i%4;}
 const people=Array.from({length:40},(_,i)=>{
  const x=i<12?-34+(i%6)*13:xs[(i*7)%xs.length]!,z=i<12?i<6?10.3:65.4:zs[(i*3)%zs.length]!+9.8;
  const model=human(i%2?'Mujer':'Hombre',i%4,(i+2)%7,i%3);model.root.scale.setScalar(.83+(i%4)*.041);scene.add(model.root);return{model,x,z,nowX:x,nowZ:z,active:false,hit:-10,dodge:0,face:0,phase:i*.72,span:i<12?10.5:25};
 });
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
 const blockKeys=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyM','KeyE','KeyF','KeyQ','KeyR','KeyG','KeyH','KeyZ','KeyC','KeyJ','KeyK','Enter','ShiftRight','ShiftLeft','Slash','Period','Comma','Escape','KeyP','KeyI','KeyU']);
 const press=(e:KeyboardEvent)=>{if(!blockKeys.has(e.code))return;if(state==='play'&&!e.ctrlKey&&!e.metaKey){if(e.code!=='Escape')e.preventDefault();if(!e.repeat)pressed.add(e.code);keys.add(e.code)}};
 const release=(e:KeyboardEvent)=>{keys.delete(e.code);}; const blur=()=>{keys.clear();pressed.clear();mouseDown=false;};
 const down=(e:PointerEvent)=>{if(state!=='play')return;mouseDown=true;if(e.pointerType==='mouse'&&host.contains(e.target as Node))renderer.domElement.setPointerCapture(e.pointerId);};
 const mouseUp=()=>{mouseDown=false};const move=(e:PointerEvent)=>{const p=players[0];if(p&&state==='play'&&mouseDown){p.yaw-=e.movementX*.0045;p.pitch=T.MathUtils.clamp(p.pitch+e.movementY*.0033,.15,.83)}};
 const inputError=()=>handlers.error('Se perdió el contexto 3D. Vuelve al menú y abre el juego de nuevo.');
 window.addEventListener('keydown',press);window.addEventListener('keyup',release);window.addEventListener('blur',blur);window.addEventListener('pointerup',mouseUp);renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('webglcontextlost',inputError);
 const cash=(p:typeof players[number])=>config.admin?Infinity:p.profile.cash;
 const save=()=>{try{localStorage.setItem('costa.profile.v1',JSON.stringify(profiles));stored=false}catch{}};
 const note=(p:typeof players[number],s:string)=>{p.notice=s;p.until=time+3.8};
 function vehicleNear(p:typeof players[number]){
  let min=5.6,a:Car|undefined;
  for(const c of cars){if(isBoat(c.type)&&bridgeLand(p.x,p.z,.3)&&p.z>104)continue;const d=dist(p.x,p.z,c.x,c.z);if(c.driver<0&&d<min){min=d;a=c}}return a;
 }
 function placeNear(p:typeof players[number]){
  let min=4.3,a:Place|undefined;for(const c of map.places){const d=dist(p.x,p.z,c.x,c.z);if(d<min){min=d;a=c}}return a;
 }
 const kindName=(c:Car)=>isJet(c.type)?catalogs.muelle?.find(a=>a.id===c.type)?.name??'moto acuática':c.type==='nereus'?'Nereus 88':c.type==='moto'&&c.bike==='scooter'?'Scooter Lima':c.type==='sport'?'deportivo':c.type==='camion'?'camión':c.type==='moto'&&c.bike==='pista'?'moto deportiva':c.type==='moto'&&c.bike==='urbana'?'moto urbana':c.type==='auto'?'camioneta':c.type;
 const atDoor=(p:typeof players[number])=>dist(p.x,p.z,frontDoor.x,frontDoor.z)<1.48;
 const atCounter=(p:typeof players[number])=>{const c=p.inside?.space.counter;return !!c&&dist(p.x,p.z,c.x,c.z)<1.42;};
 const elevation=(x:number,z:number)=>bridgeHeight(x,z)??altitude(x,z);
 const ground=(x:number,z:number)=>(bridgeHeight(x,z)??(z>88?.14:altitude(x,z)))+.10;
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
  if(p.ride||time-p.punchAt<.48)return;p.angle=p.yaw;p.punchAt=time;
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
    if(!map.valid(x,z,.06,'land')||elevation(x,z)>elevation(p.x,p.z)+1.25||cars.some(c=>!isBoat(c.type)&&footprint(c,x,z)<0)){length=d;break;}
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
  const space=makeInterior(home);p.inside={home,space,outside:{x:p.x,z:p.z,yaw:p.yaw,angle:p.angle}};
  p.x=frontDoor.x;p.z=frontDoor.z-.55;p.angle=p.yaw=Math.PI;p.pos.set(p.x,6.8,p.z+6.2);
  space.scene.add(p.model.root,p.animal.root);if(p.prop)p.prop.visible=false;p.animal.root.position.set(.8,0,4);note(p,home.name);
 }
 function leaveHome(p:typeof players[number]){
  const visit=p.inside;if(!visit)return;p.inside=null;
  Object.assign(p,visit.outside);p.pos.set(p.x-Math.sin(p.yaw)*7,6,p.z-Math.cos(p.yaw)*7);
  scene.add(p.model.root,p.animal.root);p.animal.root.position.set(p.x,0,p.z);p.notice='';p.until=0;
 }
 function openCabin(p:typeof players[number]){
  const car=p.ride;if(!car||!hasCabin(car.type))return;
  if(Math.abs(car.speed)>1){note(p,'Detén la embarcación para entrar.');return;}
  const space=makeCabin(car.type==='yate');car.speed=0;p.cabin={space,floor:0,car,yaw:p.yaw,angle:p.angle};
  p.x=space.hatch.x;p.z=space.hatch.z-.38;p.angle=p.yaw=Math.PI;p.pos.set(p.x,6.2,p.z+5.4);
  p.model.root.visible=true;p.animal.root.visible=false;if(p.prop)p.prop.visible=false;
  space.scene.add(p.model.root);
 }
 function closeCabin(p:typeof players[number]){
  const visit=p.cabin;if(!visit)return;const {car,yaw,angle}=visit;p.cabin=null;
  Object.assign(p,{x:car.x,z:car.z,yaw,angle});p.pos.set(p.x-Math.sin(yaw)*8,5,p.z-Math.cos(yaw)*8);p.model.root.visible=false;
  scene.add(p.model.root);
 }
 const cabinAction=(p:typeof players[number])=>{const c=p.cabin;if(!c)return '';const {space,floor}=c;
  if(space.yacht&&dist(p.x,p.z,space.stairs.x,space.stairs.z)<1.25)return floor?'Bajar al piso 1':'Subir al piso 2';
  if(!floor&&dist(p.x,p.z,space.hatch.x,space.hatch.z)<1.18)return 'Volver al timón';return '';
 };
 function interact(i:number){
  const p=players[i]!;
  if(p.cabin){const action=cabinAction(p);if(action==='Volver al timón')closeCabin(p);else if(action){const {space,floor}=p.cabin;p.cabin.floor=1-floor;p.pos.y+=space.height(1-floor)-space.height(floor);}return;}
  if(p.inside){if(atDoor(p))leaveHome(p);else if(atCounter(p)){const place=p.inside.home;handlers.shop({place,player:i,owned:false,cash:cash(p),equipped:p.profile.equipped,gearOwned:p.profile.arcade});}return;}
  if(p.ride){const c=p.ride,boat=isBoat(c.type);let exit:{x:number;z:number}|undefined;
   const side=dimensions(c)[0]+1.05;
   const coords=boat?[0,1.2,-1.2,2.4,-2.4].map(a=>({x:Math.max(-11.5,Math.min(1.9,c.x)),z:Math.max(88,Math.min(104.3,c.z+a))})):[1,-1,2,-2].map(a=>({x:c.x+Math.cos(c.angle+a*.29)*side*Math.sign(a),z:c.z-Math.sin(c.angle+a*.29)*side*Math.sign(a)}));
   for(const spot of coords){if((!boat||dist(c.x,c.z,spot.x,spot.z)<5.7)&&map.valid(spot.x,spot.z,.48,'land')&&(!collisions||!blocked(spot.x,spot.z,.42,c))){exit=spot;break}}
   if(!exit){note(p,boat?'Acércate a un muelle para desembarcar.':'No hay espacio para bajar.');return}
   c.driver=-1;c.speed=0;p.x=exit.x;p.z=exit.z;p.ride=null;p.model.root.visible=true;p.animal.root.position.set(p.x,0,p.z);return;
  }
  const car=vehicleNear(p), place=placeNear(p);
  if(car&&(!place||dist(p.x,p.z,car.x,car.z)<dist(p.x,p.z,place.x,place.z)-.15)){
   if(car.flow&&car.speed>0&&dist(p.x,p.z,car.x,car.z)>4.6)return;
   if(car.flow&&!isBoat(car.type)){const exiting=human('Hombre',2,3,1);exiting.root.position.set(car.x+Math.cos(car.angle)*2.4,0,car.z-Math.sin(car.angle)*2.4);exiting.root.rotation.y=car.angle+.8;scene.add(exiting.root);setTimeout(()=>scene.remove(exiting.root),3300)}
   car.flow=false;car.driver=i;car.speed=0;car.gear=1;p.ride=car;p.yaw=car.angle;p.animal.root.visible=false;note(p,`Al volante · ${kindName(car)}`);return;
  }
  if(place?.kind==='puente'){note(p,'Entrada del Puente Rojo · sigue la rampa hacia el mar.');return;}
  if(place?.kind==='sendero'){trailAction(p,place);return;}
  if(place&&(place.kind!=='casa'||p.profile.possessions.includes(place.id))){enterHome(p,place);return;}
  if(place)handlers.shop({place,player:i,owned:p.profile.possessions.includes(place.id),cash:cash(p)});
 }
 function dimensions(c:Car):[number,number]{
  const [sx,,sz]=vehicleScale(c.type);
  if(c.type==='moto')return [.39*sx,1.27*sz];if(c.type==='yate')return [1.36*sx,3.36*sz];if(c.type==='bote')return [.89*sx,1.82*sz];if(isJet(c.type))return [c.type==='jet-orca'?.98:.72,1.62];
  return [(c.type==='camion'?1.25:1.16)*sx,(c.type==='camion'?2.70:2.16)*sz];
 }
 function footprint(c:Car,x:number,z:number,cx=c.x,cz=c.z){
  const [w,l]=dimensions(c),s=Math.sin(c.angle),t=Math.cos(c.angle),dx=x-cx,dz=z-cz;
  return Math.max(Math.abs(dx*t-dz*s)-w,Math.abs(dx*s+dz*t)-l);
 }
 function blocked(x:number,z:number,r:number,skip?:Car,from?:{x:number;z:number}){
  return cars.some(c=>c!==skip&&dist(x,z,c.x,c.z)<11&&(!skip||isBoat(skip.type)===isBoat(c.type))&&!(isBoat(c.type)&&!skip&&z>106&&bridgeLand(x,z,0))&&footprint(c,x,z)<r&&(!from||footprint(c,x,z)<footprint(c,from.x,from.z)-.001))||people.some(q=>q.active&&dist(x,z,q.nowX,q.nowZ)<r+.42&&(!from||dist(x,z,q.nowX,q.nowZ)<dist(from.x,from.z,q.nowX,q.nowZ)-.001));
 }
 function drivePass(c:Car,x:number,z:number,rad:number){
  const boat=isBoat(c.type),mode=boat?'boat':'land';
  if((!boat&&z<-644)||!map.valid(x,z,rad,mode))return false;
  const [w,l]=dimensions(c),s=Math.sin(c.angle),t=Math.cos(c.angle),offset=l-w*.75;
  for(const k of [-1,0,1]){
   const dx=s*offset*k,dz=t*offset*k;
   if(k&&!map.valid(x+dx,z+dz,rad*.82,mode))return false;
   if(collisions&&blocked(x+dx,z+dz,w*.92,c,{x:c.x+dx,z:c.z+dz}))return false;
  }
  return true;
 }
 function purchase(s:OpenShop,id?:string){
  const p=players[s.player];if(!p)return 'Jugador no disponible.';const profile=p.profile,o=s.place;if(o.kind==='casa'&&profile.possessions.includes(o.id))return 'Esta propiedad ya es tuya.';
  const catalog=menuFor(o),item=catalog?.find(a=>a.id===id);if(catalog&&!item)return 'Elige una opción del catálogo.';
  if(o.kind==='gimnasio'&&profile.stamina)return 'Ya tienes la mejora de resistencia.';
  const owned=item&&o.kind==='armas'&&profile.arcade?.includes(item.id),price=owned?0:item?.price??o.price;
  if(cash(p)<price)return 'No tienes suficiente dinero. Recoge fichas doradas para ganar más.';
  const type:VType|null=o.kind==='autos'?'auto':o.kind==='motos'?'moto':o.kind==='deportivos'?(item?.id==='nereus'?'nereus':'sport'):o.kind==='muelle'?item!.id as VType:null;
  let delivery:{x:number;z:number}|undefined;
  if(type){const water=isBoat(type),candidates=water?[{x:8.1,z:93.6},{x:8.2,z:108.4},{x:-18.3,z:92.8},{x:1.6,z:116.4},{x:-9.8,z:115.5},{x:13,z:111.2},{x:-24,z:94}]:[{x:o.x+5,z:o.z+5},{x:o.x-5,z:o.z+6},{x:o.x,z:o.z+8},{x:o.x+8,z:o.z+4}];
   delivery=candidates.find(a=>map.valid(a.x,a.z,1.2,water?'boat':'land')&&!blocked(a.x,a.z,water?2.5:1.65));if(!delivery)return 'No hay lugar para la entrega. Despeja el área primero.';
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
   if(water){c.driver=s.player;p.ride=c;p.yaw=c.angle;}note(p,water?`${kindName(c)} · listo para salir`:'Vehículo entregado frente al local.');}
  save();return null;
 }
 const keyboard=(i:number)=>i===0?{u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',a:'KeyE',run:'ShiftLeft',cabin:'KeyI',cl:'KeyQ',cr:'KeyF',shot:'KeyR',punch:'KeyG',downshift:'KeyZ',upshift:'KeyC'}:{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',a:'Enter',run:'ShiftRight',cabin:'KeyU',cl:'Comma',cr:'Period',shot:'Slash',punch:'KeyH',downshift:'KeyJ',upshift:'KeyK'};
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
   for(const q of people){
    const f=Math.sin(time*.31+q.phase),after=time-q.hit;
    const x=q.x+f*q.span+(after<1.75?q.dodge*Math.sin(Math.PI*after/1.75)*1.34:0),z=q.z;
    q.active=map.valid(x,z,.35,'land');if(q.active&&collisions&&players.some(p=>!p.inside&&!p.cabin&&(p.ride?footprint(p.ride,x,z)<.41&&footprint(p.ride,x,z)<footprint(p.ride,q.nowX,q.nowZ)-.001:dist(x,z,p.x,p.z)<.83&&dist(x,z,p.x,p.z)<dist(q.nowX,q.nowZ,p.x,p.z)-.001)))continue;
    q.nowX=x;q.nowZ=z;q.face=Math.cos(time*.31+q.phase)>0?Math.PI/2:-Math.PI/2;
   }
   for(const c of cars){if(!c.flow)continue;
    const s=(c.dir??1)*c.speed*dt;let x=c.x,z=c.z;
    if(c.axis==='x'){x+=s;if(x>486)x=-485;if(x<-486)x=485;}else{z+=s;if(z>71)z=-614;if(z<-615)z=70;}
    if(collisions&&players.some(p=>{
     if(p.inside||p.cabin||Boolean(p.ride&&isBoat(p.ride.type))!==isBoat(c.type))return false;
     const ride=p.ride,[w,l]=ride?dimensions(ride):[.45,0];
     return [-1,0,1].some(k=>{const a=p.x+(ride?Math.sin(ride.angle)*l*.69*k:0),b=p.z+(ride?Math.cos(ride.angle)*l*.69*k:0);return footprint(c,a,b,x,z)<w&&footprint(c,a,b,x,z)<footprint(c,a,b);});
    }))continue;
    c.x=x;c.z=z;
   }
   for(let i=0;i<n;i++){
    const p=players[i]!, pad=framePads[i],b=pad?.buttons??[],old=lastPads[i]??[], edge=(s:number)=>!!b[s]?.pressed&&!old[s];
    if(edge(9)){handlers.pause();}else if(edge(8)){handlers.openMap();}
    if(state!=='play')break;
    const k=keyboard(i), act=(key:string)=>Number(keys.has(key));const forward=act(k.u)-act(k.d)-axis(pad?.axes[1]),side=act(k.r)-act(k.l)+axis(pad?.axes[0]);
    const camSide=act(k.cr)-act(k.cl)+axis(pad?.axes[2]);p.yaw-=camSide*dt*2.04;p.pitch=T.MathUtils.clamp(p.pitch-axis(pad?.axes[3])*dt*.75,.15,.83);
    if((pad?.index??null)!==p.padIndex){p.runPad=false;p.padIndex=pad?.index??null;}
    else if(!p.ride||p.cabin){if(edge(10))p.runPad=!p.runPad;}
    const running=Boolean(act(k.run)||p.runPad);
    if((pressed.has(k.cabin)||edge(3))&&p.ride&&hasCabin(p.ride.type)&&!p.cabin)openCabin(p);
    else if(pressed.has(k.a)||edge(0)||edge(3))interact(i);
    if(p.cabin){
     const {space,floor}=p.cabin,moving=Math.min(1,Math.hypot(forward,side)),y=space.height(floor);p.speed=moving*(running?6.1:3.6);
     if(moving>.04){const a=p.yaw-Math.atan2(side,forward),dx=Math.sin(a)*p.speed*dt,dz=Math.cos(a)*p.speed*dt,steps=Math.ceil(p.speed*dt/.19);for(let j=0;j<steps;j++){if(space.valid(floor,p.x+dx/steps,p.z))p.x+=dx/steps;if(space.valid(floor,p.x,p.z+dz/steps))p.z+=dz/steps;}p.angle+=circ(a-p.angle)*Math.min(1,dt*13);}
     p.model.root.position.set(p.x,y+.027,p.z);p.model.root.rotation.y=p.angle;animateBody(p.model,time,p.speed);
     const radius=space.yacht?5.7:4.55;temp.set(p.x-Math.sin(p.yaw)*radius,y+(space.yacht?6.6:5.65),p.z-Math.cos(p.yaw)*radius);p.pos.lerp(temp,Math.min(1,dt*6));p.cam.position.copy(p.pos);p.cam.lookAt(p.x+Math.sin(p.yaw)*1.16,y+.62,p.z+Math.cos(p.yaw)*1.16);
     continue;
    }
    if(p.inside){
     const {space}=p.inside,moving=Math.min(1,Math.hypot(forward,side));p.speed=moving*(running?6.1:3.6);
     if(moving>.04){const a=p.yaw-Math.atan2(side,forward),dx=Math.sin(a)*p.speed*dt,dz=Math.cos(a)*p.speed*dt;if(space.valid(p.x+dx,p.z))p.x+=dx;if(space.valid(p.x,p.z+dz))p.z+=dz;p.angle+=circ(a-p.angle)*Math.min(1,dt*13);}
     p.model.root.position.set(p.x,.027,p.z);p.model.root.rotation.y=p.angle;animateBody(p.model,time,p.speed);
     const pet=p.animal.root.position, px=p.x-Math.sin(p.angle)*1.3+.58,pz=p.z-Math.cos(p.angle)*1.3,q=Math.min(1,dt*4);
     const nx=T.MathUtils.lerp(pet.x,px,q),nz=T.MathUtils.lerp(pet.z,pz,q);
     if(space.valid(nx,nz,.21)){p.animal.root.rotation.y=Math.atan2(nx-pet.x,nz-pet.z);pet.set(nx,.03,nz);}
     else if(dist(p.x,p.z,pet.x,pet.z)>5)pet.set(p.x,.03,p.z);
     temp.set(p.x-Math.sin(p.yaw)*5.7,6.9,p.z-Math.cos(p.yaw)*5.7);p.pos.lerp(temp,Math.min(1,dt*6));p.cam.position.copy(p.pos);p.cam.lookAt(p.x+Math.sin(p.yaw)*1.7,.65,p.z+Math.cos(p.yaw)*1.7);
     continue;
    }
    if(pressed.has(k.shot)||edge(2))shot(p);
    if(pressed.has(k.punch)||edge(1))punch(p);
    const ride=p.ride;
    if(ride){
     if(p.prop)p.prop.visible=false;
     const boat=isBoat(ride.type);
     const up=edge(5)||pressed.has(k.upshift),down=edge(4)||pressed.has(k.downshift);
     ride.gear=T.MathUtils.clamp(ride.gear+Number(up)-Number(down),1,gearLimits.length) as Gear;
     const max=gearLimits[ride.gear-1]!/3.6,reverse=(boat?10:15)/3.6;
     ride.speed=Math.min(ride.speed,max);
     const throttle=T.MathUtils.clamp(forward+((b[7]?.value??0)-(b[6]?.value??0)),-1,1);
     const target=throttle*(throttle>=0?max:reverse);
     ride.speed=T.MathUtils.lerp(ride.speed,target,1-Math.exp(-dt*(target===0?2.4:1.83)));
     const turnRate=boat?T.MathUtils.lerp(1.39,.49,Math.min(1,Math.abs(ride.speed)/50)):T.MathUtils.lerp(1.91,.62,T.MathUtils.clamp((Math.abs(ride.speed)-5.55)/44.45,0,1));
     ride.angle-=T.MathUtils.clamp(side,-1,1)*dt*turnRate*Math.min(1,Math.abs(ride.speed)/2.7)*(ride.speed<0?-1:1);
     // Check the path in short steps so fast vehicles cannot skip over obstacles.
     const steps=Math.max(1,Math.ceil(Math.abs(ride.speed)*dt/.45));
     const dx=Math.sin(ride.angle)*ride.speed*dt/steps,dz=Math.cos(ride.angle)*ride.speed*dt/steps,rad=dimensions(ride)[0];
     for(let step=0;step<steps;step++){
      if(drivePass(ride,ride.x+dx,ride.z+dz,rad)){ride.x+=dx;ride.z+=dz;continue;}
      if(Math.abs(ride.speed)>.13){
       if(drivePass(ride,ride.x+dx,ride.z,rad))ride.x+=dx;
       else if(drivePass(ride,ride.x,ride.z+dz,rad))ride.z+=dz;
       ride.speed*=.58;
      }
      break;
     }
     p.x=ride.x;p.z=ride.z;p.angle=ride.angle;p.speed=Math.abs(ride.speed);if(Math.abs(camSide)<.12&&!mouseDown)p.yaw+=circ(ride.angle-p.yaw)*Math.min(1,dt*5.6);p.model.root.visible=ride.type==='moto'||isJet(ride.type);p.animal.root.visible=false;
     if(ride.type==='moto'||isJet(ride.type)){
      // The seat is behind the bike origin. Rotate that offset with the bike.
      const jet=isJet(ride.type),seat=jet?-.46:-.32;
      p.model.root.position.set(ride.x+Math.sin(ride.angle)*seat,jet?-.28+Math.sin(time*1.6+ride.z)*.08:elevation(ride.x,ride.z)+.42,ride.z+Math.cos(ride.angle)*seat);
      p.model.root.rotation.y=ride.angle;poseMotorcycle(p.model);
     }
    }else{
     const moving=Math.min(1,Math.hypot(forward,side)),spd=(running?(p.profile.stamina?12.8:9.8):5.6)+(p.boost>time?1.9:0);
     if(moving>.04){
      const angle=p.yaw-Math.atan2(side,forward);const dx=Math.sin(angle)*spd*moving*dt,dz=Math.cos(angle)*spd*moving*dt;
      const can=(x:number,z:number)=>map.valid(x,z,.42,'land')&&Math.abs(elevation(x,z)-elevation(p.x,p.z))<=dist(x,z,p.x,p.z)*1.42+.04&&(!collisions||!blocked(x,z,.42,undefined,p));
      const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.26));
      for(let j=0;j<steps;j++){if(can(p.x+dx/steps,p.z))p.x+=dx/steps;if(can(p.x,p.z+dz/steps))p.z+=dz/steps;}
      if(time-p.punchAt>.26&&time-p.shotAt>.16)p.angle+=circ(angle-p.angle)*Math.min(1,dt*13);
     }
     p.speed=spd*moving;p.model.root.visible=true;p.animal.root.visible=true;p.model.root.position.set(p.x,ground(p.x,p.z),p.z);p.model.root.rotation.y=p.angle;animateBody(p.model,time,p.speed);
     const hit=time-p.punchAt,fire=time-p.shotAt;if(p.prop)p.prop.visible=fire<.34&&hit>=.29;if(hit<.29){const arc=Math.sin(Math.PI*hit/.29);p.model.arms[1]!.rotation.x=-2.05*arc;p.model.upper.rotation.y=-.42*arc;}else if(fire<.18)p.model.arms[1]!.rotation.x=-1.55;
     const ax=p.x-Math.sin(p.angle)*1.75+Math.cos(p.angle)*1.16,az=p.z-Math.cos(p.angle)*1.75-Math.sin(p.angle)*1.16,petPos=p.animal.root.position;
     if(dist(petPos.x,petPos.z,p.x,p.z)>12)petPos.set(p.x,p.z>88?.24:.1,p.z);if(dist(petPos.x,petPos.z,ax,az)>.36){const q=T.MathUtils.clamp(dt*4.1,0,1),nx=T.MathUtils.lerp(petPos.x,ax,q),nz=T.MathUtils.lerp(petPos.z,az,q);p.animal.root.rotation.y=Math.atan2(nx-petPos.x,nz-petPos.z);if(map.valid(nx,nz,.2,'land')){petPos.x=nx;petPos.z=nz}else if(map.valid(p.x,p.z,.2,'land')){petPos.x=p.x;petPos.z=p.z}}petPos.y=ground(petPos.x,petPos.z)+.02;p.animal.g.position.y=Math.sin(time*(p.speed?12:3))*(p.speed?.095:.032);
    }
    for(const token of tokens)if(token.showAt<=time&&dist(p.x,p.z,token.x,token.z)<1.37){token.showAt=time+55;if(!config.admin)p.profile.cash+=650;stored=true;note(p,'Ficha de la costa · +$650')}
    if(p.waypoint&&dist(p.x,p.z,p.waypoint.x,p.waypoint.z)<5){note(p,`Llegaste · ${p.waypoint.name}`);p.waypoint=null;}
    const radius=ride?10.8*vehicleScale(ride.type)[2]:8.8,pitch=p.pitch+(n===2?.025:0), base=ride&&isBoat(ride.type)?0:elevation(p.x,p.z),height=Math.sin(pitch)*radius+2.5+base;
    temp.set(p.x-Math.sin(p.yaw)*Math.cos(pitch)*radius,height,p.z-Math.cos(p.yaw)*Math.cos(pitch)*radius);
    // Shorten a chase camera blocked by a building instead of drawing its interior.
    for(let r=.84;r>.2;r-=.16){const xx=T.MathUtils.lerp(p.x,temp.x,r),zz=T.MathUtils.lerp(p.z,temp.z,r);if(!map.valid(xx,zz,.27,ride&&(isBoat(ride.type))?'boat':'land')&&zz<85){temp.x=T.MathUtils.lerp(p.x,temp.x,r-.12);temp.z=T.MathUtils.lerp(p.z,temp.z,r-.12)}}
    temp.y=Math.max(temp.y,(ride&&isBoat(ride.type)?0:elevation(temp.x,temp.z))+2.25);p.pos.lerp(temp,1-Math.exp(-dt*7.1));p.pos.y=Math.max(p.pos.y,(ride&&isBoat(ride.type)?0:elevation(p.pos.x,p.pos.z))+1.5);p.cam.position.copy(p.pos);p.cam.lookAt(p.x+Math.sin(p.yaw)*(ride?3.3:3.8),base+(ride?1.3:1.85),p.z+Math.cos(p.yaw)*(ride?3.3:3.8));
   }
   for(const c of cars){c.model.visible=players.some(p=>!p.inside&&!p.cabin&&dist(p.x,p.z,c.x,c.z)<168);if(!c.model.visible)continue;c.model.position.set(c.x,isBoat(c.type)?-.2+Math.sin(time*1.6+c.z)*.08:elevation(c.x,c.z)+.085,c.z);c.model.rotation.y=c.angle;}
   for(const q of people){q.model.root.visible=q.active&&players.some(p=>!p.inside&&!p.cabin&&dist(p.x,p.z,q.nowX,q.nowZ)<115);if(!q.model.root.visible)continue;
    q.model.root.position.set(q.nowX,.11,q.nowZ);q.model.root.rotation.y=q.face;animateBody(q.model,time+q.phase,time-q.hit<.95?0:2.7);
    if(time-q.hit<.72){const a=Math.sin(Math.PI*(time-q.hit)/.72);q.model.upper.rotation.z=q.dodge*a*.30;q.model.arms[0]!.rotation.x=-1.8*a;q.model.arms[1]!.rotation.x=-1.8*a;}
   }
   for(const {p,m} of markers){m.visible=players.some(q=>!q.inside&&!q.cabin&&dist(q.x,q.z,p.x,p.z)<68);if(m.visible){m.rotation.y=time*1.65;m.position.y=elevation(p.x,p.z)+1.60+Math.sin(time*2.5+p.x)*.25}}
   for(const a of auroras){a.g.visible=a.until>time;a.g.rotation.y=time*.84;}
   for(let i=effects.length-1;i>=0;i--){const f=effects[i]!;if(f.until<time){scene.remove(f.mesh);effects.splice(i,1);}}
   for(const t of tokens){t.mesh.visible=t.showAt<=time&&players.some(p=>!p.inside&&!p.cabin&&dist(p.x,p.z,t.x,t.z)<96);t.mesh.position.set(t.x,.96+Math.sin(time*2.6+t.x)*.16,t.z);t.mesh.rotation.y=time*1.55;}
   for(let i=droplets.length-1;i>=0;i--){const d=droplets[i]!;d.life-=dt;d.v.y-=dt*8;d.mesh.position.addScaledVector(d.v,dt);if(d.life<0||d.mesh.position.y<.05){scene.remove(d.mesh);droplets.splice(i,1)}}
   if(stored&&Math.floor(time/2)!==Math.floor((time-dt)/2))save();
  }
  for(let i=0;i<n;i++)lastPads[i]=(framePads[i]?.buttons??[]).map(b=>b.pressed);
  pressed.clear();
  if(tick<=0){tick=.115;handlers.hud(players.map(p=>{
   if(p.cabin){const {car,space,floor}=p.cabin;return {x:car.x,z:car.z,yaw:p.yaw,cash:cash(p),speed:0,near:cabinAction(p),region:space.yacht?`Yate · Piso ${floor+1} de 2`:'Interior del bote',cabin:space.location(floor,p.x,p.z),driving:false,gear:null,interior:true,running:p.runPad,notice:''};}
   if(p.inside){const {home}=p.inside;return {x:home.x,z:home.z,yaw:p.yaw,cash:cash(p),speed:0,near:atDoor(p)?(home.kind==='casa'?'Salir de la casa':'Salir del local'):atCounter(p)?(home.kind==='restaurante'?'Ver menú':'Ver catálogo / servicio'):'',region:home.name,driving:false,gear:null,interior:true,running:p.runPad,notice:p.until>time?p.notice:''};}
   const car=vehicleNear(p),place=placeNear(p);const near=p.ride?(isBoat(p.ride.type)?'Desembarcar en el muelle':'Bajar del vehículo'):car&&(!place||dist(p.x,p.z,car.x,car.z)<dist(p.x,p.z,place.x,place.z)-.15)?`${car.flow&&!isBoat(car.type)?'Tomar':'Subir a'} ${kindName(car)}`:place?.kind==='puente'?'Entrada del Puente Rojo':place?.kind==='sendero'?(place.id===mountainStop.id?'Ir a la sierra':place.id.startsWith('base-')?'Volver al paseo':'Activar señal de cumbre'):place&&(place.kind!=='casa'||p.profile.possessions.includes(place.id))?`Entrar · ${place.name}`:place?.name??'';
   const notice=p.until>time?p.notice:p.waypoint?`Destino: ${p.waypoint.name} · ${Math.round(dist(p.x,p.z,p.waypoint.x,p.waypoint.z))} m`:'';
   return{x:p.x,z:p.z,yaw:p.yaw,cash:cash(p),speed:p.ride?Math.round(p.speed*3.6):0,near,region:region(p.x,p.z),driving:!!p.ride,gear:p.ride?.gear??null,interior:false,notice,cabin:p.ride&&hasCabin(p.ride.type)?'Entrar al interior':undefined,running:!p.ride&&p.runPad,bridgeKm:bridgeLand(p.x,p.z,0)&&p.z>=bridge.approach&&(!p.ride||!isBoat(p.ride.type))?bridgeProgress(p.z)/1000:undefined};
  }))}else tick-=dt;
  if(!renderNeeded)return;renderNeeded=false;
  for(const cell of map.cells)cell.mesh.visible=cell.global||players.some(p=>!p.inside&&!p.cabin&&dist(p.x,p.z,cell.x,cell.z)<(quality>1?239:310));
  map.crossing.update(players.filter(p=>!p.inside&&!p.cabin));
  renderer.setScissorTest(true);const partH=Math.floor(h/n);
  for(let i=0;i<n;i++){const p=players[i]!, y=h-partH*(i+1);renderer.setViewport(0,y,w,partH);renderer.setScissor(0,y,w,partH);renderer.clear();if(p.cabin){const {space,floor}=p.cabin;space.view(floor,p.pos.x,p.pos.z);renderer.render(space.scene,p.cam)}else if(p.inside){p.inside.space.view(p.pos.x,p.pos.z);renderer.render(p.inside.space.scene,p.cam)}else{map.sky.position.copy(p.cam.position);renderer.render(scene,p.cam)}}
 }
 renderer.domElement.focus({preventScroll:true});rid=requestAnimationFrame(frame);
 return {
  setState(s:string){state=s;blur();if(s==='play')renderer.domElement.focus({preventScroll:true});},purchase,
  punch(i:number){const p=players[i];if(state==='play'&&p&&!p.inside&&!p.cabin)punch(p);renderer.domElement.focus({preventScroll:true});},
  setCollisions(value:boolean){collisions=value;},
  portfolio(){return players.map(p=>map.places.filter(s=>p.profile.possessions.includes(s.id)))},
  waypoint(place:{x:number;z:number;name:string}){players.forEach(p=>p.waypoint=place)},
  destroy(){players.forEach(p=>{closeCabin(p);leaveHome(p)});alive=false;cancelAnimationFrame(rid);if(stored)save();window.removeEventListener('keydown',press);window.removeEventListener('keyup',release);window.removeEventListener('blur',blur);window.removeEventListener('pointerup',mouseUp);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('webglcontextlost',inputError);const disposed=new Set<object>();scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh){if(o.geometry&&!disposed.has(o.geometry)){o.geometry.dispose();disposed.add(o.geometry)}for(const m of Array.isArray(o.material)?o.material:[o.material]){if(disposed.has(m))continue;m.map?.dispose();m.dispose();disposed.add(m)}}});renderer.dispose();renderer.domElement.remove();}
 };
}
export type Engine=ReturnType<typeof createEngine>;
export {bounds,xs,zs};
