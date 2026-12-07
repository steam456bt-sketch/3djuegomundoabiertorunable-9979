import * as T from 'three';
import type {Place} from './data';
import {part} from './models';
export const peaks=[
 {x:-152,z:-779,r:131,h:86,name:'Pico del Vigía',color:0x88d3b4},
 {x:152,z:-797,r:147,h:105,name:'Cumbre de Jade',color:0x76bcea},
 {x:-362,z:-826,r:115,h:76,name:'Cerro del Oso',color:0xd8b279},
 {x:357,z:-868,r:123,h:92,name:'Pico de las Águilas',color:0xe5ac90},
 {x:3,z:-950,r:137,h:123,name:'Cumbre de los Pinos',color:0xa8c98d},
];
export const hiddenCabins:Place[]=[
 {id:'cabana-abeto',x:-407,z:-750,kind:'casa',tier:'Cabaña oculta',name:'Refugio del Abeto',price:0,color:0x8f694b},
 {id:'cabana-niebla',x:422,z:-782,kind:'casa',tier:'Cabaña oculta',name:'Cabaña de la Niebla',price:0,color:0x9f6c50},
];
const grid=3;
function relief(x:number,z:number){return Math.max(0,...peaks.map(p=>{
 const r=Math.hypot((x-p.x)*.92,z-p.z),q=T.MathUtils.clamp((p.r-r)/(p.r-13),0,1);
 return p.h*(q*q*(3-2*q))+(q<.99?Math.sin(x*.21+z*.13)*1.45*Math.sin(q*Math.PI)**2:0);
}));}
const clearings=hiddenCabins.map(p=>({x:p.x,z:p.z,y:relief(p.x,p.z)}));
function raw(x:number,z:number){
 let y=relief(x,z);
 for(const spot of clearings){const d=Math.hypot(x-spot.x,z-spot.z);if(d<24)y=T.MathUtils.lerp(spot.y,y,T.MathUtils.smoothstep(d,10.5,24));}
 return y;
}
export function altitude(x:number,z:number){
 if(z>=-645)return 0;
 const a=Math.floor(x/grid)*grid,b=Math.floor(z/grid)*grid,u=(x-a)/grid,v=(z-b)/grid;
 const y=raw(a,b),dx=raw(a+grid,b),dz=raw(a,b+grid);
 return u+v<=1?y+(dx-y)*u+(dz-y)*v:dx*(1-v)+dz*(1-u)+raw(a+grid,b+grid)*(u+v-1);
}
export const trails=peaks.map(p=>Array.from({length:241},(_,i)=>{
 const t=i/240,r=(p.r+5)*(1-t),a=t*Math.PI*2.55;
 return {x:p.x+Math.sin(a)*r/.92,z:p.z+Math.cos(a)*r};
}));
export const mountainStop:Place={id:'montanas',kind:'sendero',name:'Ruta de las Cumbres',x:0,z:49,price:0,color:0x80d1ac};
export const mountainPlaces:Place[]=peaks.flatMap((p,i)=>[
 {id:`base-${i}`,kind:'sendero',name:`Sendero · ${p.name}`,x:p.x,z:p.z+p.r+5,price:0,color:p.color},
 {id:`cima-${i}`,kind:'sendero',name:p.name,x:p.x,z:p.z,price:0,color:p.color},
]);
export function buildMountains(scene:T.Scene){
 const positions:number[]=[],colors:number[]=[];const color=new T.Color();
 for(let x=-495;x<498;x+=grid)for(let z=-1101;z<-645;z+=grid){
  const a=raw(x,z),b=raw(x+grid,z),c=raw(x,z+grid),d=raw(x+grid,z+grid);
  if(!(a||b||c||d))continue;
  positions.push(x,a,z,x,c,z+grid,x+grid,b,z,x+grid,b,z,x,c,z+grid,x+grid,d,z+grid);
  const y=(a+b+c+d)/4;
  for(let i=0;i<2;i++){color.setHex(y>71?0x828d81:y>38?0x6c8877:0x85966d).multiplyScalar(.91+.13*(.5+.5*Math.sin(x*7.78+z*2.6+i)));for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})));
 const details=new T.Group();scene.add(details);
 trails.forEach((trail,k)=>{
  const p=peaks[k]!,v:number[]=[],indices:number[]=[];
  trail.forEach((q,i)=>{const next=trail[Math.min(i+1,trail.length-1)]!,prev=trail[Math.max(0,i-1)]!;const a=Math.atan2(next.x-prev.x,next.z-prev.z);
   for(const side of [-1,0,1]){const x=q.x+Math.cos(a)*2.15*side,z=q.z-Math.sin(a)*2.15*side;v.push(x,altitude(x,z)+.14,z);}
   if(i)for(let j=0;j<2;j++){const n=(i-1)*3+j;indices.push(n,n+1,n+3,n+1,n+4,n+3);}
   if(i%44===0){const x=q.x+Math.cos(a)*2.9,z=q.z-Math.sin(a)*2.9,y=altitude(x,z);part(details,0x755d50,x,y+.65,z,.17,1.3,.17);part(details,p.color,x,y+1.24,z,.57,.26,.22);}
  });
  const path=new T.BufferGeometry();path.setAttribute('position',new T.Float32BufferAttribute(v,3));path.setIndex(indices);path.computeVertexNormals();scene.add(new T.Mesh(path,new T.MeshLambertMaterial({color:0xc8a077,side:T.DoubleSide})));
  part(details,0x685b61,p.x,p.h+.30,p.z,6,.65,6,'tire');part(details,p.color,p.x,p.h+1.1,p.z,.75,1.3,.73,'ico');
 });
}
