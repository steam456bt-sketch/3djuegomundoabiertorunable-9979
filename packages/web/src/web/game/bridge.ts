import * as T from 'three';
import type {Place} from './data';

export const bridge={x:76,approach:76,start:208,length:250_000,height:16,half:8.8,landing:150};
export const bridgeEnd=bridge.start+bridge.length;
export const bridgeAccess:Place={id:'puente-rojo',kind:'puente',name:'Puente Rojo · 250 km',x:bridge.x,z:87,price:0,color:0xec654b};
export function bridgeHeight(x:number,z:number){
 if(Math.abs(x-bridge.x)>54||z<bridge.approach||z>bridgeEnd+bridge.landing)return null;
 if(z<bridge.start)return Math.abs(x-bridge.x)<bridge.half+2?(z-bridge.approach)/(bridge.start-bridge.approach)*bridge.height:null;
 if(z<=bridgeEnd)return Math.abs(x-bridge.x)<bridge.half+2?bridge.height:null;
 const offset=z-bridgeEnd;
 if(offset<112)return Math.abs(x-bridge.x)<bridge.half+2?bridge.height*(1-offset/112):null;
 return 0;
}
export function bridgeLand(x:number,z:number,r:number){
 const offset=z-bridgeEnd, half=offset<112?bridge.half:offset<120?bridge.half+(offset-112)*3.25:40;
 return z>=bridge.approach&&z+r<bridgeEnd+bridge.landing&&Math.abs(x-bridge.x)+r<half;
}
export function bridgeProgress(z:number){return Math.max(0,Math.min(bridge.length,z-bridge.start));}

export function makeBridge(scene:T.Scene){
 const moduleLength=500,red=0xc34734,dark=0x993321,road=0x414652,gold=0xf5cb83,ivory=0xf5e5cc;
 const cube=new T.BoxGeometry(1,1,1), dummy=new T.Object3D();
 type Item={x:number;y:number;z:number;w:number;h:number;d:number;rotation?:T.Quaternion};
 function assembler(group:T.Group){
  const sets=new Map<number,Item[]>();
  function box(color:number,x:number,y:number,z:number,w:number,h:number,d:number,rotation?:T.Quaternion){const list=sets.get(color)??[];list.push({x,y,z,w,h,d,rotation});sets.set(color,list);}
  function bar(color:number,a:[number,number,number],b:[number,number,number],w:number,h=w){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));box(color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,v.length(),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),v.normalize()));
  }
  function build(){for(const [color,items] of sets){const inst=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color}),items.length);items.forEach((a,i)=>{dummy.position.set(a.x,a.y,a.z);dummy.scale.set(a.w,a.h,a.d);dummy.quaternion.copy(a.rotation??identity);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});inst.computeBoundingSphere();group.add(inst);}}
  return {box,bar,build};
 }
 const identity=new T.Quaternion(), span=new T.Group(), s=assembler(span);
 const deck=bridge.height;
 s.box(dark,0,deck-1.25,250,18,1.7,500);
 s.box(road,0,deck-.19,250,17.65,.38,500);
 s.box(gold,0,deck+.014,250,.15,.022,500);
 for(const x of [-5.85,5.85])s.box(ivory,x,deck+.015,250,.10,.024,500);
 for(const x of [-8.78,8.78]){
  s.box(red,x,deck+.98,250,.24,.23,500);s.box(red,x,deck+.36,250,.22,.19,500);
  const cable=(z:number)=>{const phase=((z+125)%250)/250;return deck+5.4+49*(2*phase-1)**2};
  const cuts=[0,...Array.from({length:41},(_,i)=>10+i*12),500,125,375].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){const a=cuts[i-1]!,b=cuts[i]!;s.bar(red,[x,cable(a),a],[x,cable(b),b],.36);}
  for(let z=5;z<500;z+=10){const cy=cable(z);s.box(red,x,(deck+cy)/2,z,.12,cy-deck,.12);s.box(red,x,deck+.5,z,.18,1,.18);s.bar(red,[x,deck-2,z-5],[x,deck-.37,z+5],.14);s.bar(dark,[x,deck-.37,z-5],[x,deck-2,z+5],.14);}
 }
 for(let z=4;z<500;z+=8)for(const x of [-3,3])s.box(ivory,x,deck+.016,z,.12,.025,3.6);
 for(const z of [125,375]){
  for(const x of [-9.6,9.6]){s.box(0x847f76,x,.4,z,7,4.8,8);s.box(red,x,(deck+55)/2,z,2.5,deck+55,4.1);s.box(0xe15e44,x+.68,(deck+54)/2,z,.48,deck+54,4.18);s.box(red,x,deck+56,z,2.85,2.1,4.5);}
  for(const y of [deck-2,deck+11,deck+24,deck+38,deck+51]){s.box(red,0,y,z,19.3,1.9,3.4);s.box(dark,0,y-.85,z,19.3,.33,3.5);}
 }
 s.build();span.visible=false;scene.add(span);
 const active=new Map<number,T.Group>(),spares:T.Group[]=[];
 function update(positions:{z:number}[]){
  const keep=new Set<number>();for(const p of positions){const k=Math.floor((p.z-bridge.start)/moduleLength);for(let i=k-1;i<=k+1;i++)if(i>=0&&i<bridge.length/moduleLength)keep.add(i);}
  for(const [i,g] of active){if(!keep.has(i)){active.delete(i);g.visible=false;spares.push(g);}}
  for(const i of keep){if(active.has(i))continue;const g=spares.pop()??span.clone();g.position.set(bridge.x,0,bridge.start+i*moduleLength);g.visible=true;scene.add(g);active.set(i,g);}
 }
 function endRamp(z:number,length:number,up:boolean){
  const group=new T.Group(),m=assembler(group);group.position.set(bridge.x,0,z);scene.add(group);
  const y=(pos:number)=>deck*(up?pos/length:1-pos/length);
  m.bar(road,[0,y(0)-.23,0],[0,y(length)-.23,length],17.65,.45);
  m.bar(gold,[0,y(0)+.014,0],[0,y(length)+.014,length],.15,.024);
  for(const x of [-8.78,8.78]){m.bar(red,[x,y(0)+.95,0],[x,y(length)+.95,length],.21);for(let p=5;p<length;p+=7)m.box(red,x,y(p)+.48,p,.18,1,.18);}
  for(let p=10;p<length-3;p+=8)for(const x of [-3,3])m.bar(ivory,[x,y(p-1.6)+.015,p-1.6],[x,y(p+1.6)+.015,p+1.6],.12,.022);
  for(let p=18;p<length;p+=28)m.box(dark,0,(y(p)-.6)/2,p,4,y(p)+.7,3.6);
  if(!up){m.box(0x8b7563,0,-.47,length+19,80,1,38);m.box(road,0,-.04,length+20,76,.09,34);for(const x of [-39,39])m.box(red,x,.63,length+19,.55,1.25,38);m.box(red,0,.63,length+37.8,80,1.25,.45);}
  m.build();
 }
 endRamp(bridge.approach,bridge.start-bridge.approach,true);endRamp(bridgeEnd,112,false);
 update([{z:bridge.start},{z:bridgeEnd}]);
 return {update};
}
