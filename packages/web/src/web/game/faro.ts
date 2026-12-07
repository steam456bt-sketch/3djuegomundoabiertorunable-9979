import * as T from 'three';
import {bridge,deckY} from './bridge';
import {shops,type Place} from './data';
import {human,type VType} from './models';

export const faro={left:-105,right:264,start:bridge.end+10,end:bridge.end+366,y:deckY(bridge.end),xs:[-64,6,76,146,216],zs:[30,98,168,238,308].map(z=>z+bridge.end)};
export const lake={x:41,z:bridge.end+203,w:45,d:42,y:faro.y-.40};
export const dock={x:41,z:bridge.end+187,w:5,d:13,y:faro.y+.10};
export const hotel={x:236,z:bridge.end+334,w:42,d:40,roof:118,final:11};
export const hotelPlace:Place={id:'faro-hotel',kind:'hotel',x:hotel.x,z:hotel.z-hotel.d/2-2.5,name:'Gran Hotel Mirador',price:0,color:0x50bfdc};
export const faroShops=shops.filter(p=>p.kind!=='muelle').map((p,i):Place=>({...p,id:`faro-${p.id}`,x:[-85,-45,-24,26,49,97,121,165,191][i]!,z:bridge.end+(i<5?87:157)}));
export const inFaro=(x:number,z:number,margin=0)=>x>=faro.left+margin&&x<=faro.right-margin&&z>=faro.start&&z<=faro.end-margin;
const edge=(z:number)=>Math.sqrt(Math.max(0,1-((z-lake.z)/(lake.d/2))**2))*lake.w/2;
export const inLake=(x:number,z:number,margin=0)=>((x-lake.x)/(lake.w/2-margin))**2+((z-lake.z)/(lake.d/2-margin))**2<1;
export const onDock=(x:number,z:number,margin=0)=>Math.abs(x-dock.x)<dock.w/2+margin&&Math.abs(z-dock.z)<dock.d/2+margin;
export const roofValid=(x:number,z:number)=>Math.abs(x-hotel.x)<hotel.w/2+2.7&&Math.abs(z-hotel.z)<hotel.d/2+3.7;
export const boatGears=[5,9,13,17,21] as const;
export const lakeBoats=[{x:37,z:bridge.end+189},{x:45,z:bridge.end+191}];
export const trafficTypes:VType[]=['auto','camion','limusina','moto','bici','auto','camion','moto','bici','limusina'];
export const trafficRoutes=faro.zs.flatMap(z=>[-1,1].map(d=>({axis:'x' as const,lane:z-d*3.1,dir:d,min:faro.left+8,max:faro.right-8})));
export const faroWalks=faro.zs.flatMap(z=>[-1,1].flatMap(s=>faro.xs.slice(0,-1).map((x,i)=>({x:x+35,z:z+s*8.2,span:22+(i%2)*2}))));
export function lakeTour(t:number,index:number){const a=t*.30+index*2*Math.PI/3;return{x:lake.x+14.2*Math.cos(a),z:lake.z+13.2*Math.sin(a)+3.2,angle:Math.atan2(-14.2*Math.sin(a),13.2*Math.cos(a))};}

type Add=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,rx?:number,ry?:number,rz?:number,key?:'box'|'cone'|'ico'|'spark')=>void;
type Sign=(x:number,y:number,z:number,label:string,c:number,heading?:number)=>void;
type Collider=(x:number,z:number,w:number,d:number,h:number)=>void;
export function buildFaro(scene:T.Scene,add:Add,sign:Sign,solid:Collider){
 const {left,right,start,end,y}=faro,cx=(left+right)/2,cz=(start+end)/2,width=right-left;
 const surface=(x:number,z:number,w:number,d:number,c:number,offset=0)=>add(x,y-.15+offset,z,w,.30,d,c);
 add(cx,5,cz,width,10.9,end-start,0x667073);
 const a=lake.z-lake.d/2,b=lake.z+lake.d/2;
 surface(cx,(start+a)/2,width,a-start,0x939da1);surface(cx,(b+end)/2,width,end-b,0x939da1);
 for(let j=0;j<140;j++){
  const dz=(b-a)/140,z=a+(j+.5)*dz,dx=edge(z);
  surface((left+lake.x-dx)/2,z,lake.x-dx-left,dz+.002,0x939da1);
  surface((right+lake.x+dx)/2,z,right-lake.x-dx,dz+.002,0x939da1);
 }
 const road=0x3f4855,line=0xe4bf83,walk=0xc9c3b7;
 for(const x of faro.xs){surface(x,cz,14,end-start,road,.045);for(const s of [-1,1])surface(x+s*8.2,cz,2.35,end-start,walk,.06);for(let z=start+3;z<end-2;z+=7)if(faro.zs.every(r=>Math.abs(z-r)>9))add(x,y+.055,z,.15,.018,2.8,line);}
 for(const z of faro.zs){surface(cx,z,width,14,road,.048);for(const s of [-1,1])surface(cx,z+s*8.2,width,2.35,walk,.06);for(let x=left+3;x<right-2;x+=7)if(faro.xs.every(r=>Math.abs(r-x)>9))add(x,y+.056,z,2.8,.018,.15,line);}
 for(const x of faro.xs)for(const z of faro.zs){surface(x,z,18.4,18.4,road,.065);for(const s of [-1,1])for(let j=-3;j<=3;j++)add(x+j*1.75,y+.078,z+s*8.3,.67,.012,1.62,0xe4ded1);}
 for(const z of faro.zs)for(const x of faro.xs){add(x+10.7,y+2.2,z+10.7,.14,4.4,.14,0x334750);add(x+10.7,y+4.36,z+10.7,.24,.16,1.03,0xffdea9,0,0,0,'spark');}
 for(const z of [start+14,end-6])for(const x of [left+8,right-8])add(x,y+.57,z,9,.16,.3,0xba7761);
 sign(76,y+3.3,start+6,'CIUDAD DEL FARO',0xf6a066,Math.PI);add(76-9.5,y+1.8,start+6,.23,3.6,.24,0x706b6c);add(76+9.5,y+1.8,start+6,.23,3.6,.24,0x706b6c);
 const lx=114,lz=bridge.end+58;
 for(let j=0;j<7;j++)add(lx,y+2.1+j*4.2,lz,7-j*.45,4.2,7-j*.45,j%2?0xb64133:0xf2dec1);
 add(lx,y+30.5,lz,4.8,2.1,4.8,0xffdb9b,0,0,0,'spark');add(lx,y+33,lz,6.2,2.7,6.2,0xb64133,0,Math.PI/4,0,'cone');solid(lx,lz,7,7,32);
 // The lawn is built in strips to leave the lake open; an instanced mesh adds faceted blades.
 for(let j=0;j<112;j++){
  const z=lake.z-26+(j+.5)*52/112,dz=52/112;
  const dx=edge(z);if(dx===0)surface(lake.x,z,50,dz+.004,0x638b27,.018);
  else for(const d of [-1,1])surface(lake.x+d*(25+dx)/2,z,25-dx,dz+.004,0x638b27,.018);
 }
 for(const side of [-1,1]){surface(lake.x+side*28,lake.z,4.3,53,0xc2bca6,.024);surface(lake.x,lake.z+side*28,59,3.4,0xc2bca6,.024);}
 const waterGeo=new T.CircleGeometry(1,80);const water=new T.Mesh(waterGeo,new T.MeshPhongMaterial({color:0x368c9e,shininess:68,specular:0x96e4e1}));water.rotation.x=-Math.PI/2;water.scale.set(lake.w/2+.08,lake.d/2+.08,1);water.position.set(lake.x,lake.y,lake.z);scene.add(water);
 for(let j=0;j<85;j++){const x=lake.x+Math.cos(j*2.399)*((j%12)/12)*21,z=lake.z+Math.sin(j*2.399)*((j%12)/12)*20;if(!onDock(x,z,1))add(x,lake.y+.008,z,.4+(j%5)*.37,.008,.045,j%3===0?0x84c4bf:0x5aa6ac,0,.16*Math.sin(j));}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute([-.12,0,0,.01,.18,.07,-.19,.66,.04, -.12,0,0,.13,0,.01,.01,.18,.07, .13,0,.01,-.19,.66,.04,.01,.18,.07],3));geom.computeVertexNormals();
 const grass=new T.InstancedMesh(geom,new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true}),6500);const o=new T.Object3D(),c=new T.Color();let seed=781;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);let n=0;
 for(let j=0;j<2100&&n<6495;j++){const x=lake.x+(rnd()-.5)*49,z=lake.z+(rnd()-.5)*51;if(inLake(x,z,-.45)||onDock(x,z,.55))continue;for(let k=0;k<5;k++){o.position.set(x+(rnd()-.5)*.44,y+.019,z+(rnd()-.5)*.44);o.rotation.y=rnd()*6.283;o.scale.set(.65+rnd()*.55,.42+rnd()*.83,.76+rnd()*.4);o.updateMatrix();grass.setMatrixAt(n,o.matrix);grass.setColorAt(n++,c.setHSL(.222+rnd()*.04,.58+rnd()*.14,.19+rnd()*.15));}}grass.count=n;grass.computeBoundingSphere();scene.add(grass);
 for(let j=0;j<26;j++)add(dock.x,dock.y-.08,dock.z-dock.d/2+.25+j*.50,dock.w,.16,.475,0xb48860);
 for(const side of [-1,1])for(let j=0;j<4;j++)add(dock.x+side*2.5,dock.y-.25,dock.z-5.9+j*3.75,.21,1.28,.21,0x775441);
 sign(dock.x,y+2.3,dock.z-7,'MUELLE DEL PARQUE',0x7ccabe,Math.PI);
 for(const s of [-1,1])for(let j=0;j<4;j++){const x=lake.x+s*25,z=lake.z-24+j*16;add(x,y+1.37,z,.42,2.76,.42,0x876952);add(x,y+3.2,z,2.8,2.45,2.6,0x638648,0,j,0,'ico');}
 // Urban blocks leave continuous sidewalks; city-one storefronts share their original builder.
 const towers:Collider=solid;
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const x=-95+i*70,z=bridge.end+59+j*70;
  if((i===2&&j===0)||(i===2&&j===2))continue;
  for(let k=0;k<2;k++){
   const px=x+18+k*19,pz=z+9,w=15+(i+j+k)%4,d=17,h=9+(i*11+j*15+k*7)%29;
   if(Math.abs(px-76)<13||Math.abs(px-lake.x)<29&&Math.abs(pz-lake.z)<33||faroShops.some(s=>Math.abs(s.x-px)<14&&Math.abs(s.z-5-pz)<14)||Math.abs(px-lx)<10&&Math.abs(pz-lz)<12)continue;
   const col=[0xb3a5a1,0x8498aa,0xc8a782,0xa4abac,0x9c8b97][(i+j+k)%5]!;
   add(px,y+h/2,pz,w,h,d,col);add(px,y+h+.2,pz,w+.65,.38,d+.65,0xd5c9b8);towers(px,pz,w,d,h);
   for(let f=1;f<h/3;f++)for(let c=-2;c<=2;c++)for(const s of [-1,1]){const tint=(f+c+i)%4?0x638194:0xddb782;add(px+c*2.67,y+f*3,pz+s*(d/2+.05),1.75,1.52,.11,tint);add(px+s*(w/2+.05),y+f*3,pz+c*2.67,.11,1.52,1.75,tint);}
  }
 }
 buildFacade(scene,add,sign,solid);
}

function buildFacade(scene:T.Scene,add:Add,sign:Sign,solid:Collider){
 const {x,z,w,d,roof}=hotel,y=faro.y,front=z-d/2;
 const ring=(width:number,depth:number,r:number)=>{
  const pts:T.Vector2[]=[];
  for(let i=0;i<4;i++)for(let j=0;j<=8;j++){const a=(i*8+j)*Math.PI/16;const xx=(i===0||i===3?1:-1)*(width/2-r),zz=(i<2?1:-1)*(depth/2-r);pts.push(new T.Vector2(xx+r*Math.cos(a),zz+r*Math.sin(a)));}return pts;
 };
 const outline=ring(w,d,6);const panels: {x:number;z:number;angle:number;width:number}[]=[];
 for(let i=0;i<outline.length;i++){const a=outline[i]!,b=outline[(i+1)%outline.length]!,count=Math.max(1,Math.round(a.distanceTo(b)/2.4));for(let j=0;j<count;j++){const p=a.clone().lerp(b,(j+.5)/count);panels.push({x:p.x,z:p.y,angle:-Math.atan2(b.y-a.y,b.x-a.x),width:a.distanceTo(b)/count});}}
 const glass=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshPhongMaterial({color:0xffffff,shininess:84,specular:0x85cae4}),panels.length*32);const o=new T.Object3D(),c=new T.Color();let id=0;
 for(const [i,p] of panels.entries())for(let f=0;f<32;f++){o.position.set(x+p.x,y+2.6+f*(roof-1.1)/32,z+p.z);o.rotation.y=p.angle;o.scale.set(p.width-.07,(roof-1.1)/32-.12,.30);o.updateMatrix();glass.setMatrixAt(id,o.matrix);glass.setColorAt(id++,c.setHex([0x266887,0x327e9e,0x418eac,0x57a1bb,0x76acbe][(i*7+f*3+(f%3))%5]!));}glass.computeBoundingSphere();scene.add(glass);
 function slab(width:number,depth:number,r:number,y0:number,h:number,color:number){const s=new T.Shape(ring(width,depth,r));const m=new T.Mesh(new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:h,steps:1}),new T.MeshLambertMaterial({color}));m.rotation.x=Math.PI/2;m.position.set(x,y0+h,z);scene.add(m);}
 slab(w-.3,d-.3,6,y,roof,0x203c52);slab(w+6,d+8,7,y+roof-.3,.8,0xf0e7db);
 for(const h of [6.5,roof*.48,roof-3.0])slab(w+.45,d+.45,6,y+h,.65,0xe4e4df);
 add(x,y+3.38,front-2.5,15,.45,7.2,0xd0bba5);add(x,y+.05,front-4.35,4.25,.10,8.1,0xa4273f);
 for(const s of [-1,1]){add(x+s*6.8,y+1.67,front-4.6,.27,3.34,.27,0xa58358);const g=human('Hombre',2,1,1);g.root.position.set(x+s*2.75,y+.08,front-2.85);g.root.rotation.y=Math.PI;scene.add(g.root);}
 add(x,y+1.57,front-.18,3.9,3.14,.23,0x183144);for(const s of [-1,0,1])add(x+s*1.74,y+1.57,front-.35,.075,3.14,.15,0xb79a61);
 sign(x,y+4.45,front-2.0,'GRAN HOTEL MIRADOR',0xe5c085,Math.PI);solid(x,z,w,d,roof);
 for(const s of [-1,1]){add(x+s*(w+3)/2,y+roof+1,z,.2,.16,d-3,0x9eafb0);add(x,y+roof+1,z+s*(d+5)/2,w-2,.16,.2,0x9eafb0);for(let j=-3;j<=3;j++){add(x+s*(w+3)/2,y+roof+.54,z+j*4.6,.1,1.08,.1,0x8aa2aa);add(x+j*5.2,y+roof+.54,z+s*(d+5)/2,.1,1.08,.1,0x8aa2aa);}}
 add(x,y+roof+1.7,z+10,13,3.4,10,0x3b5367);add(x,y+roof+3.55,z+10,16,.38,12,0xe2d1bb);sign(x,y+roof+2.45,z+4.82,'MIRADOR · 11',0xe6c38c,Math.PI);
}
