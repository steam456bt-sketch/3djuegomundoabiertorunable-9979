import * as T from 'three';
import { human,animateBody,poseMotorcycle,pet,vehicle,part, type VType } from './models';
import {world,xs,zs,region,bounds} from './world';
import { gearLimits,getPads,type Config,type Gear,type Hud,type OpenShop,type Place } from './data';

type Car={type:VType; model:T.Group;x:number;z:number;angle:number;speed:number;driver:number;gear:Gear;flow:boolean; lane?:number; axis?:'x'|'z'; dir?:number};
type Profile={cash:number;possessions:string[];style:number;hair:number;stamina:boolean;toy:boolean};
const fresh=():Profile=>({cash:8500,possessions:[],style:0,hair:0,stamina:false,toy:false});
function readProfiles():Profile[]{try{const v=JSON.parse(localStorage.getItem('costa.profile.v1')||'null');if(Array.isArray(v)&&v.length===2&&v.every(p=>Number.isFinite(p?.cash)&&Array.isArray(p?.possessions)))return v}catch{}return [fresh(),fresh()]}
const isBoat=(type:VType)=>type==='bote'||type==='yate';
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
  return {x,z,angle:Math.PI,yaw:Math.PI,pitch:.24,model,look,animal,cam,pos,target,profile,ride:null as Car|null,speed:0,notice:'',until:0,bob:0,viewY:0,waypoint:null as {x:number;z:number;name:string}|null};
 });
 const cars:Car[]=[];
 const colors=[0xf17864,0x60b9a9,0xf1c878,0x858cb9,0xe6ddd0,0xb15a72,0x6f89b3,0xca9b74];
 function addCar(type:VType,x:number,z:number,angle:number,c:number,flow=false):Car{
  const model=vehicle(type,c);model.position.set(x,0,z);model.rotation.y=angle;scene.add(model);const car:Car={type,model,x,z,angle,speed:0,driver:-1,gear:1,flow};cars.push(car);return car;
 }
 addCar('sport',-3.4,28,Math.PI,0xf17b64);addCar('moto',4.25,26.5,0,0x8bccbd);
 addCar('auto',-14.5,7,Math.PI/2,0xeab770); addCar('auto',17.2,-7,Math.PI/2,0x689baf);
 for(let i=0;i<28;i++){
  const horizontal=i%3!==0,dir=i%2===0?1:-1,road=horizontal?zs[i%zs.length]!:xs[(i*5)%xs.length]!,lane=road+dir*3.1,start=(i*127)%810-420;
  const c=addCar(i%7===0?'moto':i%6===0?'sport':'auto',horizontal?start:lane,horizontal?lane:Math.max(-590,Math.min(66,start-183)),horizontal?dir*Math.PI/2:dir===1?0:Math.PI,colors[i%colors.length]!,true);c.axis=horizontal?'x':'z';c.lane=lane;c.dir=dir;c.speed=7+i%6;
 }
 addCar('bote',-14.5,98,Math.PI/2,0x54aab3);addCar('yate',5.5,98,-Math.PI/2,0xeeb373);addCar('bote',-14.3,103,Math.PI/2,0xdc705d);
 for(let i=0;i<10;i++){const c=addCar(i%3===0?'yate':'bote',-440+i*94,149+(i%5)*47,Math.PI/2,colors[i%colors.length]!,true);c.axis='x';c.dir=i%2?1:-1;c.lane=c.z;c.speed=5+i%4;}
 const people=Array.from({length:40},(_,i)=>{
  const x=i<12?-34+(i%6)*13:xs[(i*7)%xs.length]!,z=i<12?i<6?10.3:65.4:zs[(i*3)%zs.length]!+9.8;
  const model=human(i%2?'Mujer':'Hombre',i%4,(i+2)%7,i%3);model.root.scale.setScalar(.83+(i%4)*.041);scene.add(model.root);return{model,x,z,phase:i*.72,span:i<12?10.5:25};
 });
 const markerGeo=new T.OctahedronGeometry(.37), markerMaterial=new T.MeshLambertMaterial({color:0xf9bc84,emissive:0x783f2b});
 const markers=map.places.map(p=>{const m=new T.Mesh(markerGeo,markerMaterial);m.position.set(p.x,1.45,p.z);scene.add(m);return {p,m}});
 const tokens:Array<{x:number;z:number;mesh:T.Group;showAt:number}>=[];
 for(let i=0;i<28;i++){
  const x=i===0?13.4:i===1?-14:i<8?i*34-115:xs[(i*3)%xs.length]!+11,z=i===0?22:i===1?51:i<8?64:zs[(i*7)%zs.length]!-8.6;const mesh=new T.Group();part(mesh,0xffd48a,0,.12,0,.42,.59,.27,'ico');part(mesh,0xffad69,0,-.25,0,.74,.075,.74,'ico');scene.add(mesh);tokens.push({x,z,mesh,showAt:0});
 }
 const droplets:{mesh:T.Mesh;v:T.Vector3;life:number}[]=[];const waterPart=new T.IcosahedronGeometry(.09,0), waterMat=new T.MeshBasicMaterial({color:0x89e7ee});
 function splash(p:typeof players[number]){if(!p.profile.toy||p.ride||droplets.length>80)return;for(let i=0;i<11;i++){const m=new T.Mesh(waterPart,waterMat);m.position.set(p.x+Math.sin(p.angle)*.65,1.45,p.z+Math.cos(p.angle)*.65);scene.add(m);droplets.push({mesh:m,v:new T.Vector3(Math.sin(p.angle)*8+(Math.random()-.5)*2,1+Math.random()*2,Math.cos(p.angle)*8+(Math.random()-.5)*2),life:.55+Math.random()*.24})}}
 let state='play',alive=true,rid=0,prev=performance.now(),time=0,tick=0,dwidth=0,dheight=0,mouseDown=false,stored=false,quality=0,fpsTime=0,frames=0,renderNeeded=true;
 const keys=new Set<string>(),pressed=new Set<string>();const lastPads:boolean[][]=getPads().map(p=>p.buttons.map(b=>b.pressed));
 const blockKeys=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyM','KeyE','KeyF','KeyQ','KeyR','KeyZ','KeyC','KeyJ','KeyK','Enter','ShiftRight','ShiftLeft','Slash','Period','Comma','Escape','KeyP']);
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
  let min=5.3,a:Car|undefined;
  for(const c of cars){const d=dist(p.x,p.z,c.x,c.z);if(c.driver<0&&d<min){min=d;a=c}}return a;
 }
 function placeNear(p:typeof players[number]){
  let min=4.3,a:Place|undefined;for(const c of map.places){const d=dist(p.x,p.z,c.x,c.z);if(d<min){min=d;a=c}}return a;
 }
 const kindName=(v:VType)=>v==='sport'?'deportivo':v;
 function interact(i:number){
  const p=players[i]!;
  if(p.ride){const c=p.ride,boat=c.type==='bote'||c.type==='yate';let exit:{x:number;z:number}|undefined;
   const coords=boat?[{x:Math.max(-11.5,Math.min(1.9,c.x)),z:Math.max(88,Math.min(104.3,c.z))}]:[1,-1,2,-2].map(a=>({x:c.x+Math.cos(c.angle+a*.29)*2.8*Math.sign(a),z:c.z-Math.sin(c.angle+a*.29)*2.8*Math.sign(a)}));
   for(const spot of coords){if((!boat||dist(c.x,c.z,spot.x,spot.z)<5.5)&&map.valid(spot.x,spot.z,.48,'land')){exit=spot;break}}
   if(!exit){note(p,boat?'Acércate a un muelle para desembarcar.':'No hay espacio para bajar.');return}
   c.driver=-1;c.speed=0;p.x=exit.x;p.z=exit.z;p.ride=null;p.model.root.visible=true;p.animal.root.position.set(p.x,0,p.z);return;
  }
  const car=vehicleNear(p), place=placeNear(p);
  if(car&&(!place||dist(p.x,p.z,car.x,car.z)<dist(p.x,p.z,place.x,place.z)-.15)){
   if(car.flow&&car.speed>0&&dist(p.x,p.z,car.x,car.z)>4.6)return;
   if(car.flow&&!['bote','yate'].includes(car.type)){const exiting=human('Hombre',2,3,1);exiting.root.position.set(car.x+Math.cos(car.angle)*2.4,0,car.z-Math.sin(car.angle)*2.4);exiting.root.rotation.y=car.angle+.8;scene.add(exiting.root);setTimeout(()=>scene.remove(exiting.root),3300)}
   car.flow=false;car.driver=i;car.speed=0;car.gear=1;p.ride=car;p.yaw=car.angle;p.animal.root.visible=false;note(p,`Al volante · ${kindName(car.type)}`);return;
  }
  if(place)handlers.shop({place,player:i,owned:p.profile.possessions.includes(place.id),cash:cash(p)});
 }
 function drivePass(c:Car,x:number,z:number,rad:number){
  const mode=c.type==='bote'||c.type==='yate'?'boat':'land';
  if(!map.valid(x,z,rad,mode))return false;
  const offset=c.type==='yate'?2.07:c.type==='moto'?.68:c.type==='sport'?1.02:c.type==='bote'?1.1:.85;
  for(const k of [-1,1])if(!map.valid(x+Math.sin(c.angle)*offset*k,z+Math.cos(c.angle)*offset*k,rad*.84,mode))return false;
  return !cars.some(d=>d!==c&&dist(x,z,d.x,d.z)<rad+(d.type==='moto'?.67:d.type==='yate'?1.65:1.08)&&dist(x,z,d.x,d.z)<dist(c.x,c.z,d.x,d.z)-.001);
 }
 function purchase(s:OpenShop){
  const p=players[s.player];if(!p)return 'Jugador no disponible.';const profile=p.profile,o=s.place;if(o.kind==='casa'&&profile.possessions.includes(o.id))return 'Esta propiedad ya es tuya.';
  if(o.kind==='gimnasio'&&profile.stamina)return 'Ya tienes la mejora de resistencia.';if(o.kind==='armas'&&profile.toy)return 'Ya tienes la pistola de agua.';
  if(cash(p)<o.price)return 'No tienes suficiente dinero. Recoge fichas doradas para ganar más.';
  const type=o.kind==='autos'?'auto':o.kind==='motos'?'moto':o.kind==='deportivos'?'sport':o.kind==='muelle'?'yate':null;
  let delivery:{x:number;z:number}|undefined;
  if(type){const candidates=type==='yate'?[{x:7.7,z:92.8},{x:5.1,z:108.1},{x:-16.4,z:93.2}]:[{x:o.x+5,z:o.z+5},{x:o.x-5,z:o.z+6},{x:o.x,z:o.z+8},{x:o.x+8,z:o.z+4}];delivery=candidates.find(a=>map.valid(a.x,a.z,1.2,type==='yate'?'boat':'land')&&!cars.some(c=>dist(c.x,c.z,a.x,a.z)<3));if(!delivery)return 'No hay lugar para la entrega. Despeja el área primero.'}
  if(!config.admin)profile.cash-=o.price;
  if(o.kind==='casa'){profile.possessions.push(o.id);note(p,`${o.name} ahora te pertenece.`)}
  if(o.kind==='gimnasio'){profile.stamina=true;note(p,'Resistencia mejorada. Puedes correr más rápido.')}
  if(o.kind==='armas'){profile.toy=true;note(p,'Pistola de agua equipada · R / X')}
  if(o.kind==='ropa'||o.kind==='barbería'){
   if(o.kind==='ropa')profile.style=(profile.style+1)%7;else profile.hair=(profile.hair+1)%4;scene.remove(p.model.root);p.model=human(p.look,s.player+1,profile.style,profile.hair);scene.add(p.model.root);note(p,'Tu nuevo estilo está listo.');
  }
  if(type&&delivery){const c=addCar(type,delivery.x,delivery.z,type==='yate'?Math.PI/2:Math.PI/2,coastColor);if(type==='yate'){c.driver=s.player;p.ride=c;p.yaw=c.angle;}note(p,type==='yate'?'Yate alquilado. Explora la bahía.':'Vehículo entregado frente al local.')}
  save();return null;
 }
 const keyboard=(i:number)=>i===0?{u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',a:'KeyE',run:'ShiftLeft',cl:'KeyQ',cr:'KeyF',shot:'KeyR',downshift:'KeyZ',upshift:'KeyC'}:{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',a:'Enter',run:'ShiftRight',cl:'Comma',cr:'Period',shot:'Slash',downshift:'KeyJ',upshift:'KeyK'};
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
   for(const c of cars){if(c.flow){const s=(c.dir??1)*c.speed*dt;if(c.axis==='x'){c.x+=s;if(c.x>486)c.x=-485;if(c.x<-486)c.x=485}else{c.z+=s;if(c.z>71)c.z=-614;if(c.z<-615)c.z=70}c.angle=c.axis==='x'?(c.dir===1?Math.PI/2:-Math.PI/2):c.dir===1?0:Math.PI;}}
   for(let i=0;i<n;i++){
    const p=players[i]!, pad=framePads[i],b=pad?.buttons??[],old=lastPads[i]??[], edge=(s:number)=>!!b[s]?.pressed&&!old[s];
    if(edge(9)){handlers.pause();}else if(edge(8)){handlers.openMap();}
    if(state!=='play')break;
    const k=keyboard(i), act=(key:string)=>Number(keys.has(key));const forward=act(k.u)-act(k.d)-axis(pad?.axes[1]),side=act(k.r)-act(k.l)+axis(pad?.axes[0]);
    const camSide=act(k.cr)-act(k.cl)+axis(pad?.axes[2]);p.yaw-=camSide*dt*2.04;p.pitch=T.MathUtils.clamp(p.pitch-axis(pad?.axes[3])*dt*.75,.15,.83);
    if(pressed.has(k.a)||edge(0)||edge(3))interact(i);if(pressed.has(k.shot)||edge(2))splash(p);
    const ride=p.ride;
    if(ride){
     const boat=isBoat(ride.type);
     if(!boat){
      const up=edge(5)||pressed.has(k.upshift),down=edge(4)||pressed.has(k.downshift);
      ride.gear=T.MathUtils.clamp(ride.gear+Number(up)-Number(down),1,3) as Gear;
     }
     const max=boat?(ride.type==='yate'?16:22):gearLimits[ride.gear-1]!/3.6;
     const reverse=boat?max*.42:15/3.6;
     if(!boat)ride.speed=Math.min(ride.speed,max);
     const throttle=T.MathUtils.clamp(forward+((b[7]?.value??0)-(b[6]?.value??0)),-1,1);
     const target=throttle*(throttle>=0?max:reverse);
     ride.speed=T.MathUtils.lerp(ride.speed,target,1-Math.exp(-dt*(target===0?2.4:1.83)));
     const turnRate=boat?1.39:T.MathUtils.lerp(1.91,.62,T.MathUtils.clamp((Math.abs(ride.speed)-5.55)/44.45,0,1));
     ride.angle-=T.MathUtils.clamp(side,-1,1)*dt*turnRate*Math.min(1,Math.abs(ride.speed)/2.7)*(ride.speed<0?-1:1);
     // Check the path in short steps so fast vehicles cannot skip over obstacles.
     const steps=boat?1:Math.max(1,Math.ceil(Math.abs(ride.speed)*dt/.45));
     const dx=Math.sin(ride.angle)*ride.speed*dt/steps,dz=Math.cos(ride.angle)*ride.speed*dt/steps,rad=ride.type==='moto'?.62:ride.type==='yate'?1.65:1.22;
     for(let step=0;step<steps;step++){
      if(drivePass(ride,ride.x+dx,ride.z+dz,rad)){ride.x+=dx;ride.z+=dz;continue;}
      if(Math.abs(ride.speed)>.13){
       if(drivePass(ride,ride.x+dx,ride.z,rad))ride.x+=dx;
       else if(drivePass(ride,ride.x,ride.z+dz,rad))ride.z+=dz;
       ride.speed*=.58;
      }
      break;
     }
     p.x=ride.x;p.z=ride.z;p.angle=ride.angle;p.speed=Math.abs(ride.speed);if(Math.abs(camSide)<.12&&!mouseDown)p.yaw+=circ(ride.angle-p.yaw)*Math.min(1,dt*5.6);p.model.root.visible=ride.type==='moto';p.animal.root.visible=false;
     if(ride.type==='moto'){
      // The seat is behind the bike origin. Rotate that offset with the bike.
      const seat=-.28;
      p.model.root.position.set(ride.x+Math.sin(ride.angle)*seat,.285,ride.z+Math.cos(ride.angle)*seat);
      p.model.root.rotation.y=ride.angle;poseMotorcycle(p.model);
     }
    }else{
     const moving=Math.min(1,Math.hypot(forward,side)),run=act(k.run)||b[10]?.pressed||b[4]?.pressed,spd=run?(p.profile.stamina?12.8:9.8):5.6;
     if(moving>.04){
      const angle=p.yaw-Math.atan2(side,forward);const dx=Math.sin(angle)*spd*moving*dt,dz=Math.cos(angle)*spd*moving*dt;
      const can=(x:number,z:number)=>map.valid(x,z,.42,'land')&&!cars.some(c=>dist(x,z,c.x,c.z)<(c.type==='moto'?.67:1.05)&&dist(x,z,c.x,c.z)<dist(p.x,p.z,c.x,c.z)-.001);
      if(can(p.x+dx,p.z))p.x+=dx;if(can(p.x,p.z+dz))p.z+=dz;p.angle+=circ(angle-p.angle)*Math.min(1,dt*13);
     }
     p.speed=spd*moving;p.model.root.visible=true;p.animal.root.visible=true;p.model.root.position.set(p.x,p.z>88?.24:.10,p.z);p.model.root.rotation.y=p.angle;animateBody(p.model,time,p.speed);
     const ax=p.x-Math.sin(p.angle)*1.75+Math.cos(p.angle)*1.16,az=p.z-Math.cos(p.angle)*1.75-Math.sin(p.angle)*1.16,petPos=p.animal.root.position;
     if(dist(petPos.x,petPos.z,p.x,p.z)>12)petPos.set(p.x,p.z>88?.24:.1,p.z);if(dist(petPos.x,petPos.z,ax,az)>.36){const q=T.MathUtils.clamp(dt*4.1,0,1),nx=T.MathUtils.lerp(petPos.x,ax,q),nz=T.MathUtils.lerp(petPos.z,az,q);p.animal.root.rotation.y=Math.atan2(nx-petPos.x,nz-petPos.z);if(map.valid(nx,nz,.2,'land')){petPos.x=nx;petPos.z=nz}else if(map.valid(p.x,p.z,.2,'land')){petPos.x=p.x;petPos.z=p.z}}petPos.y=petPos.z>88?.27:.12;p.animal.g.position.y=Math.sin(time*(p.speed?12:3))*(p.speed?.095:.032);
    }
    for(const token of tokens)if(token.showAt<=time&&dist(p.x,p.z,token.x,token.z)<1.37){token.showAt=time+55;if(!config.admin)p.profile.cash+=650;stored=true;note(p,'Ficha de la costa · +$650')}
    if(p.waypoint&&dist(p.x,p.z,p.waypoint.x,p.waypoint.z)<5){note(p,`Llegaste · ${p.waypoint.name}`);p.waypoint=null;}
    const radius=ride?10.8:8.8,pitch=p.pitch+(n===2?.025:0), height=Math.sin(pitch)*radius+2.5;
    temp.set(p.x-Math.sin(p.yaw)*Math.cos(pitch)*radius,height,p.z-Math.cos(p.yaw)*Math.cos(pitch)*radius);
    // Shorten a chase camera blocked by a building instead of drawing its interior.
    for(let r=.84;r>.2;r-=.16){const xx=T.MathUtils.lerp(p.x,temp.x,r),zz=T.MathUtils.lerp(p.z,temp.z,r);if(!map.valid(xx,zz,.27,ride&&(ride.type==='bote'||ride.type==='yate')?'boat':'land')&&zz<85){temp.x=T.MathUtils.lerp(p.x,temp.x,r-.12);temp.z=T.MathUtils.lerp(p.z,temp.z,r-.12)}}
    p.pos.lerp(temp,1-Math.exp(-dt*7.1));p.cam.position.copy(p.pos);p.cam.lookAt(p.x+Math.sin(p.yaw)*(ride?3.3:3.8),ride?1.3:1.85,p.z+Math.cos(p.yaw)*(ride?3.3:3.8));
   }
   for(const c of cars){c.model.visible=players.some(p=>dist(p.x,p.z,c.x,c.z)<168);if(!c.model.visible)continue;c.model.position.set(c.x,c.type==='bote'||c.type==='yate'?-.2+Math.sin(time*1.6+c.z)*.08:.085,c.z);c.model.rotation.y=c.angle;}
   for(const q of people){const f=Math.sin(time*.31+q.phase),x=q.x+f*q.span,z=q.z;q.model.root.visible=players.some(p=>dist(p.x,p.z,x,z)<115)&&map.valid(x,z,.35,'land');if(!q.model.root.visible)continue;q.model.root.position.set(x,.11,z);q.model.root.rotation.y=Math.cos(time*.31+q.phase)>0?Math.PI/2:-Math.PI/2;animateBody(q.model,time+q.phase,2.7);}
   for(const {p,m} of markers){m.visible=players.some(q=>dist(q.x,q.z,p.x,p.z)<68);if(m.visible){m.rotation.y=time*1.65;m.position.y=1.60+Math.sin(time*2.5+p.x)*.25}}
   for(const t of tokens){t.mesh.visible=t.showAt<=time&&players.some(p=>dist(p.x,p.z,t.x,t.z)<96);t.mesh.position.set(t.x,.96+Math.sin(time*2.6+t.x)*.16,t.z);t.mesh.rotation.y=time*1.55;}
   for(let i=droplets.length-1;i>=0;i--){const d=droplets[i]!;d.life-=dt;d.v.y-=dt*8;d.mesh.position.addScaledVector(d.v,dt);if(d.life<0||d.mesh.position.y<.05){scene.remove(d.mesh);droplets.splice(i,1)}}
   if(stored&&Math.floor(time/2)!==Math.floor((time-dt)/2))save();
  }
  for(let i=0;i<n;i++)lastPads[i]=(framePads[i]?.buttons??[]).map(b=>b.pressed);
  pressed.clear();
  if(tick<=0){tick=.115;handlers.hud(players.map(p=>{
   const car=vehicleNear(p),place=placeNear(p);const near=p.ride?'Bajar del vehículo':car&&(!place||dist(p.x,p.z,car.x,car.z)<dist(p.x,p.z,place.x,place.z)-.15)?`${car.flow&&car.type!=='yate'&&car.type!=='bote'?'Tomar':'Subir a'} ${kindName(car.type)}`:place?place.name:'';
   const notice=p.until>time?p.notice:p.waypoint?`Destino: ${p.waypoint.name} · ${Math.round(dist(p.x,p.z,p.waypoint.x,p.waypoint.z))} m`:'';
   return{x:p.x,z:p.z,yaw:p.yaw,cash:cash(p),speed:p.ride?Math.round(p.speed*3.6):0,near,region:region(p.x,p.z),driving:!!p.ride,gear:p.ride&&!isBoat(p.ride.type)?p.ride.gear:null,notice};
  }))}else tick-=dt;
  if(!renderNeeded)return;renderNeeded=false;
  for(const cell of map.cells)cell.mesh.visible=cell.global||players.some(p=>dist(p.x,p.z,cell.x,cell.z)<(quality>1?239:310));
  renderer.setScissorTest(true);const partH=Math.floor(h/n);
  for(let i=0;i<n;i++){const p=players[i]!, y=h-partH*(i+1);renderer.setViewport(0,y,w,partH);renderer.setScissor(0,y,w,partH);renderer.clear();renderer.render(scene,p.cam)}
 }
 renderer.domElement.focus({preventScroll:true});rid=requestAnimationFrame(frame);
 return {
  setState(s:string){state=s;blur();if(s==='play')renderer.domElement.focus({preventScroll:true});},purchase,
  portfolio(){return players.map(p=>map.places.filter(s=>p.profile.possessions.includes(s.id)))},
  waypoint(place:{x:number;z:number;name:string}){players.forEach(p=>p.waypoint=place)},
  destroy(){alive=false;cancelAnimationFrame(rid);if(stored)save();window.removeEventListener('keydown',press);window.removeEventListener('keyup',release);window.removeEventListener('blur',blur);window.removeEventListener('pointerup',mouseUp);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('webglcontextlost',inputError);const disposed=new Set<object>();scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh){if(o.geometry&&!disposed.has(o.geometry)){o.geometry.dispose();disposed.add(o.geometry)}for(const m of Array.isArray(o.material)?o.material:[o.material]){if(disposed.has(m))continue;m.map?.dispose();m.dispose();disposed.add(m)}}});renderer.dispose();renderer.domElement.remove();}
 };
}
export type Engine=ReturnType<typeof createEngine>;
export {bounds,xs,zs};
