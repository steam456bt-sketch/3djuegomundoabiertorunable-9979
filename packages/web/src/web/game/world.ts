import {homeTraits} from './homes';
import * as T from 'three';
import {bridge,onRoute,atIsland,routeLand,deckY,buildBridge} from './bridge';
import {buildFaro,faroShops,hotelPlace,faro,lake,dock,inLake,onDock} from './faro';
import {shops,type Place} from './data';
import {fields,fieldAt,secureAt,terminalW,terminalD,terminalHeight} from './airfields';
import {altitude,buildMountains,mountainPlaces,mountainStop,trails,peaks,hiddenCabins} from './mountains';
export const bounds={left:-497,right:497,north:-1100,shore:88,south:560};
export const xs=[-456,-380,-304,-228,-152,-76,0,76,152,228,304,380,456];
export const zs=[76,0,-76,-152,-228,-304,-380,-456,-532,-608];
export const districts=[{name:'Paseo del Sol',x:0,z:45},{name:'Centro Cobalto',x:12,z:-133},{name:'Altos del Faro',x:322,z:-220},{name:'Barrio Brisa',x:-270,z:-146},{name:'Valle Esmeralda',x:20,z:-500},{name:'Mar Abierto',x:0,z:250}];
export const region=(x:number,z:number)=>fieldAt(x,z)?.place.name??(atIsland(x,z)?'Ciudad del Faro':onRoute(x,z)?'Puente del Pacífico':z<-636?'Sierra de las Cumbres':z>104?'Mar Abierto':z>0?'Paseo del Sol':z<-363?'Valle Esmeralda':x<-158?'Barrio Brisa':x>158?'Altos del Faro':'Centro Cobalto');
export type Rect={x:number;z:number;w:number;d:number;h:number};
const pal=[0xcc8b78,0x6cb5b1,0xe2ad80,0xc07876,0xe5c4a1,0x8e9cb7,0xc7a0ad,0xa0bfb0];
export function world(scene:T.Scene){
 let seed=27;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const pick=<X,>(ar:X[])=>ar[Math.floor(rnd()*ar.length)]!;
 type Item={x:number;y:number;z:number;w:number;h:number;d:number;c:number;rx:number;ry:number;rz:number};
 const groups={box:[] as Item[],cone:[] as Item[],ico:[] as Item[],spark:[] as Item[]};
 const add=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,rx=0,ry=0,rz=0,key:keyof typeof groups='box')=>groups[key].push({x,y,z,w,h,d,c,rx,ry,rz});
 const worldAdd=add;
 const cells:{mesh:T.InstancedMesh;x:number;z:number;global:boolean}[]=[];
 const solid=new Map<string,Rect[]>(), buildings:Rect[]=[], places:Place[]=[...shops,mountainStop,...mountainPlaces,...hiddenCabins,...faroShops,hotelPlace];
 const key=(x:number,z:number)=>`${Math.floor(x/20)},${Math.floor(z/20)}`;
 const push=(r:Rect)=>{for(let a=Math.floor((r.x-r.w/2)/20);a<=Math.floor((r.x+r.w/2)/20);a++)for(let b=Math.floor((r.z-r.d/2)/20);b<=Math.floor((r.z+r.d/2)/20);b++){const k=`${a},${b}`;if(!solid.has(k))solid.set(k,[]);solid.get(k)!.push(r)}};
 const collider=(x:number,z:number,w:number,d:number,h:number)=>push({x,z,w,d,h});
 function block(x:number,z:number,w:number,d:number,h:number,c:number,style:number,base=0){
  const add:typeof worldAdd=(xx,y,...rest)=>worldAdd(xx,y+base,...rest);
  const front=z+d/2;add(x,h/2,z,w,h,d,c);const r={x,z,w,d,h};buildings.push(r);push(r);
  add(x,h+.15,z,w+.50,.31,d+.49,0xe5cbb0); add(x,h+.32,z,w-.30,.09,d-.29,0xb59c8c);
  add(x,.29,z,w+.14,.58,d+.14,0xc0a999);
  add(x-w*.11,.01,z-d*.43,w*1.12,.018,d*.54,0x7d836b);
  const tall=h>12, floors=Math.floor((h-1)/2.9), cols=Math.max(1,Math.floor(w/3.45)), side=Math.max(1,Math.floor(d/3.55));
  for(let row=0;row<floors;row++){
   const y=1.62+row*2.9;
   const window=()=>rnd()<.33?0xffca83:rnd()<.5?0x4f7880:0x68959b;
   for(let col=0;col<cols;col++){const px=x+(col-(cols-1)/2)*(w/cols);add(px,y,front+.045,Math.min(2,w/cols*.64),1.45,.094,window());add(px,y-.80,front+.16,Math.min(2.3,w/cols*.71),.15,.33,0xe6c3a9);add(px,y,z-d/2-.044,Math.min(2,w/cols*.64),1.42,.092,window())}
   for(let col=0;col<side;col++){const pz=z+(col-(side-1)/2)*(d/side);add(x+w/2+.05,y,pz,.12,1.43,Math.min(1.85,d/side*.65),window());add(x-w/2-.05,y,pz,.12,1.43,Math.min(1.85,d/side*.65),window())}
   if(tall&&row%2===0)add(x,y+1.26,z,w+.14,.17,d+.14,0xdfbdac);
  }
  if(style===0&&!tall){add(x,h+.4,z,w+.32,.29,d+.26,0xc27b62);add(x,h+.71,z,w*.88,.36,d*.82,0xc27b62);add(x,h+.99,z,w*.68,.25,d*.62,0xc27b62)}
  if(tall){add(x,h+1,z,w*.77,1.85,d*.76,c);add(x,h+2.05,z,w*.80,.27,d*.80,0xe8c8a9);if(h>24){add(x,h+3.1,z,w*.48,1.9,d*.49,c);add(x,h+4.19,z,w*.53,.28,d*.53,0xf1cc91);add(x,h+5.6,z,.19,2.8,.19,0xeac4a9)}}
  add(x,1.02,front+.07,1.4,2.01,.17,0x584e59);
 }
 type Deck={x:number;z:number;w:number;d:number;y:number;pool?:boolean};
 const decks:Deck[]=[], pools:Deck[]=[];
 const contains=(a:Deck,x:number,z:number)=>Math.abs(x-a.x)<a.w/2&&Math.abs(z-a.z)<a.d/2;
 function garage(x:number,z:number,y:number,c:number,w=5.5,d=8.2){
  add(x,y+.025,z,w,.075,d,0xb8aaa2);
  for(const side of [-1,1]){add(x+side*(w*.5-.13),y+1.62,z,.26,3.24,d,c);collider(x+side*(w*.5-.13),z,.26,d,3.24);}
  add(x,y+1.62,z-d*.5,w,3.24,.23,c);collider(x,z-d*.5,w,.23,3.24);
  add(x,y+3.32,z,w+.23,.25,d+.26,c);add(x,y+3.15,z+d*.5,w,.18,.27,0x6b666b);
  for(const side of [-1,1])add(x+side*(w*.5-.49),y+.069,z+1.2,.048,.018,4.68,0xe7c991);
 }
 function terrace(x:number,z:number,y:number,w:number,d:number){
  add(x,y+.038,z,w,.076,d,0xe2c498);
  for(const side of [-1,1]){const xx=x+side*w*.31;add(xx,y+.29,z+.29,.69,.21,1.31,0xaf8262);add(xx,y+.38,z+.29,.65,.08,1.25,0xf8dfad);add(xx,y+.55,z-.20,.64,.12,.61,0xe9b992,-.52);}
 }
 function villa(x:number,z:number,w:number,d:number,y:number,p:Place){
  const {floors,hash}=homeTraits(p.id,p.tier),floating=p.tier==='Flotante',h=3.25*floors,c=floating?0xf4e9dd:p.color;
  const face=z+d/2,emphasis=hash%2===0?1:-1;
  const r={x,z,w,d,h};buildings.push(r);push(r);
  for(let f=0;f<floors;f++){
   const raised=floating&&f>0,inset=raised?(p.id==='flotante-1'?1.07:1.76):0;
   const xx=x+emphasis*inset,zz=z-(raised?.55:0),ww=w-inset*1.84,front=face-(raised?.55:0),yy=y+3.25*f;
   add(xx,yy+1.625,zz,ww,3.25,d,c);
   add(xx,yy+3.20,front+.21,ww+.88,.29,1.05,c);
   if(f===floors-1)add(xx,yy+3.31,zz,ww+.90,.25,d+.74,c);
   add(xx,yy+1.57,front+.040,ww-.69,2.51,.113,0x283840);
   for(let j=0;j<6;j++){const pane=xx+(j-2.5)*(ww-.81)/6;
    add(pane,yy+1.51,front+.113,(ww-.81)/6-.09,2.30,.052,(j+f)%3===0?0x83a8ab:0x546f7a);
    if(floating&&(j+f)%3===0)add(pane+.29,yy+1.67,front+.147,.12,1.83,.017,0x94b1aa);
    if(f>0)add(pane,yy+.51,front+1.03,(ww-.81)/6-.09,.76,.052,0x96b9b3);
   }
   const panel=xx+emphasis*ww*.18;
   add(panel,yy+1.63,front+.267,ww*.11,3.26,.34,0xbaafa3);
   for(let j=0;j<6;j++){add(panel,yy+.28+j*.49,front+.441,ww*.106,.032,.025,0x938a81);add(panel+(j%2===0?.22:-.18),yy+.52+j*.49,front+.44,.025,.45,.019,0xa29890);}
   if(f>0){add(xx,yy+.015,front+.64,ww+.62,.25,1.44,c);add(xx,yy+.92,front+1.08,ww-.78,.049,.069,0xcedbcb);}
   if(floating){add(xx-ww/2+.27,yy+1.62,front+.25,.47,3.25,.70,c);add(xx+ww/2-.27,yy+1.62,front+.25,.47,3.25,.70,c);}
   for(const side of [-1,1])for(let j=-1;j<=1;j++)add(xx+side*(ww/2+.033),yy+1.59,zz+j*d*.29,.071,2.15,d*.19,0x6a9199);
  }
  add(x,y+1.14,face+.27,1.52,2.31,.25,0x35424c);
 }

 function palm(x:number,z:number,h=6.9){
  add(x,.36*h,z,.32,.72*h,.34,0x967254,0,0,-.10);add(x+.29,.78*h,z,.32,.48*h,.31,0xb18a62,0,0,-.17);add(x+.54,h-.08,z,.70,.77,.64,0x52774d,0,0,0,'ico');
  for(let j=0;j<7;j++){const a=j*.9;const l=1.27+rnd()*.52;add(x+.54+Math.sin(a)*l*.64,h-.14,z+Math.cos(a)*l*.64,.65,.27,l*1.18,pick([0x507b53,0x649067,0x3f7050]),-.13,a,0);add(x+.54+Math.sin(a)*l*1.37,h-.56,z+Math.cos(a)*l*1.37,.49,.226,l*.70,0x517b4e,.52,a,0)}
  collider(x+.12,z,.5,.5,h);
 }
 function tree(x:number,z:number){const h=3.3+rnd()*2.5;add(x,h*.32,z,.45,h*.64,.44,0x86664c);add(x,h*.80,z,1.65,h*.44,1.55,pick([0x6c905b,0x77975a,0x608555]),0,rnd()*3,0,'ico');add(x-.67,h*.65,z+.2,1.19,1.09,1.05,0x739863,0,0,0,'ico');collider(x,z,.52,.52,h)}
 function lamp(x:number,z:number){add(x,2.15,z,.16,4.3,.16,0x586169);add(x+.45,4.25,z,1.03,.15,.14,0x586169);add(x+.94,4.19,z,.32,.19,.32,0xffd585,0,0,0,'spark')}
 function sign(x:number,y:number,z:number,name:string,col:number,heading=0){
  const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d')!;ctx.fillStyle='#2d2a35';ctx.fillRect(0,0,512,112);ctx.strokeStyle=`#${col.toString(16).padStart(6,'0')}`;ctx.lineWidth=8;ctx.strokeRect(4,4,504,104);ctx.fillStyle='#fff0db';ctx.font='bold 50px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name.toUpperCase(),256,58,456);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(6.8,1.49),new T.MeshBasicMaterial({map:tx}));mesh.position.set(x,y,z);mesh.rotation.y=heading;scene.add(mesh);
 }
 const ground=new T.Mesh(new T.BoxGeometry(994,.58,1042),new T.MeshLambertMaterial({color:0xa2a580}));ground.position.set(0,-.32,-433);scene.add(ground);
 add(0,-.047,82,994,.11,15,0xe5c79c);add(0,.019,69,994,.15,6.2,0xd8baa1);
 for(const z of zs){const span=z===76?12:14;add(0,.012,z,990,.045,span,0x535762);if(z!==76){for(const side of [-1,1]){add(0,.05,z+side*8,988,.12,2.2,0xc9b3a5);add(0,.052,z+side*6.85,988,.028,.11,0xd4bba1)}}for(let x=-490;x<490;x+=7.5){if(xs.some(r=>Math.abs(x-r)<8))continue;add(x,.052,z,3.2,.023,.122,z===76?0xecd188:0xcda77e)}}
 for(const x of xs){add(x,.016,-267,14,.041,686,0x535762);for(const side of [-1,1]){add(x+side*8,.047,-269,2.2,.119,680,0xc9b3a5);add(x+side*6.86,.052,-266,.12,.028,680,0xd4bba1)}for(let z=-600;z<=72;z+=7.5){if(zs.some(r=>Math.abs(z-r)<8))continue;add(x,.053,z,.12,.021,3.15,0xd1af83)}}
 for(const x of xs)for(const z of zs){add(x,.116,z,18.5,.065,18.5,0x535762);if(Math.abs(x)<165&&z>-230)for(let k=-5.25;k<=5.3;k+=1.52){add(x+k,.16,z+7.8,.69,.018,1.75,0xdcccc0);add(x+k,.16,z-7.8,.69,.018,1.75,0xdcccc0)}}
 for(const p of [...shops,...faroShops]){if(p.kind==='muelle')continue;const base=p.id.startsWith('faro-')?faro.y:0;const add:typeof worldAdd=(xx,y,...rest)=>worldAdd(xx,y+base,...rest);const w=p.kind==='deportivos'?15:11, d=9;const z=p.z-5.1,h=6.8;
  block(p.x,z,w,d,h,p.color,1,base);add(p.x,2.22,z+d/2+.25,w*.87,2.68,.41,0x40616c);add(p.x,1.22,z+d/2+.48,1.65,2.36,.14,0x3d414a);
  for(const s of [-1,1]){add(p.x+s*w*.29,2.13,z+d/2+.47,.16,2.52,.13,0xf7d2ae);add(p.x+s*w*.22,1.54,z+d/2+.49,1.88,.91,.06,0x83adad)}
  add(p.x,3.61,z+d/2+.77,w+.79,.24,1.54,p.color);for(let i=-4;i<=4;i++)add(p.x+i*w*.102,3.745,z+d/2+.77,w*.055,.039,1.53,0xf5d7a8);
  sign(p.x,base+4.84,z+d/2+.184,p.name,p.color);add(p.x,.089,p.z+1,w+2,.12,4.4,0xd7bda9);
  for(const dir of [-1,1]){const xx=p.x+dir*(w*.46);add(xx,.34,p.z+1.9,.79,.57,.77,0xb89077);add(xx,.78,p.z+1.9,.64,.57,.64,0x58806a,0,0,0,'ico');}
  for(let i=0;i<4;i++)add(p.x+(i-1.5)*2.1,.155,p.z+2.15,.049,.014,1.85,0xc1a293);

 }
 // A small starter home within walking distance of the first playground.
 const starter:Place={id:'casita-paseo',name:'Casita del Paseo',kind:'casa',tier:'Económica',price:3900,x:-39,z:37.7,color:0xd6ae87};
 places.push(starter);block(-39,32,10.4,9.5,4.1,starter.color,0);
 add(-39,.12,38,5,.19,3.3,0xc09982);add(-39,2.83,37.1,3.9,.17,1.31,0xa47866);
 garage(-30.1,32,0,starter.color);terrace(-42.5,41.5,0,9,3.9);
 for(const x of [-43.2,-34.8]){add(x,.62,37.1,.8,1.13,.82,0xdcab8d);add(x,1.23,37.1,.53,.63,.55,0x628467,0,0,0,'ico')}
 // Blocks grow outwards from the coast into villages, hillside estates and downtown.
 const names=['Casa Jacaranda','Casa Bugambilia','Casa del Molino','Refugio Salvia','Villa Celeste','Casa Marea','Villa Horizonte','Casa Naranjo','Casa Azucena','Casa del Faro','Finca del Río','Villa Cobalto'];
 for(let ix=0;ix<xs.length-1;ix++)for(let iz=0;iz<zs.length-1;iz++){
  const bx=(xs[ix]!+xs[ix+1]!)/2,bz=(zs[iz]!+zs[iz+1]!)/2;
  if(iz===0&&Math.abs(bx)<115){
   for(let s=0;s<5;s++){const x=bx-26+s*13;palm(x,bz+22,5.5+rnd()*2.5);if(s%2===0)lamp(x,bz+30)}
   for(const dz of [6,18,28]){const x=bx+(dz%8)-4,z=bz+dz;add(x,.42,z,2.24,.16,.54,0xa4775d);add(x,.73,z-.24,2.26,.41,.13,0x966953);for(const a of [-1,1])add(x+a*.85,.2,z,.12,.38,.55,0x625e61);}
   for(let q=0;q<9;q++){const x=bx+(rnd()-.5)*47,z=bz+3+rnd()*26;if(Math.abs(x-bx)>15){add(x,.10,z,.96,.16,.99,0x9e9276);add(x,.36,z,.47,.38,.48,pick([0x758554,0x836e73,0x5f8268]),0,rnd()*6,0,'ico')}}
   if(bx===38||bx===-38){const lx=bx+(bx>0?9:-9);add(lx,.063,bz+11,19,.11,13,0xe0caac);add(lx,.37,bz+11,7.1,.62,7.1,0xc19680);add(lx,.70,bz+11,6.57,.08,6.57,0x68bcb7);add(lx,1.04,bz+11,1.15,.72,1.15,0xe3b49b);add(lx,1.46,bz+11,2.3,.13,2.3,0x74bbba);collider(lx,bz+11,7.1,7.1,.65);}
   continue;
  }
  const downtown=iz>=1&&iz<5&&Math.abs(bx)<168, luxury=bx>160&&iz<6, incl=bz<-350, park=(ix+iz*2)%9===0;
  for(let k=0;k<4;k++){
   const x=bx+(k%2===0?-17:17)+(rnd()-.5)*4,z=bz+(k<2?-16:16)+(rnd()-.5)*3;
   if(shops.some(s=>Math.abs(s.x-x)<17&&Math.abs(s.z-z)<15))continue;
   if(park||(incl&&rnd()<.42)){for(let j=0;j<5;j++)tree(x-9+rnd()*18,z-9+rnd()*18);continue;}
   const sale=!downtown&&(k===0||k===3),ultra=luxury&&(ix+iz)%3===0&&sale,c=ultra?0xe0cbbb:pick(pal), w=downtown?14+rnd()*10:ultra?20:luxury?16+rnd()*3:9+rnd()*7,d=downtown?12+rnd()*10:ultra?15:8+rnd()*7,h=downtown?12+rnd()*31:4+rnd()*2.7;
   const tier=ultra?'Ultramillonaria':luxury?'De lujo':incl?'Rural':'Económica',price=ultra?5400000+iz*67000:luxury?290000+iz*37000:incl?18500+ix*1400:3800+ix*700+iz*560;
   const name=ultra?'Mansión Alta Vista':luxury?pick(['Villa Bahía','Villa Costa de Oro','Villa Miramar']):pick(names), id=`c${ix}-${iz}-${k}`;
   const home:Place={x,z:z+d/2+1.85,name,id,kind:'casa',price,tier,color:c};
   if(luxury&&sale)villa(x,z,w,d,0,home);else block(x,z,w,d,h,c,luxury?1:0);
   if(sale){
    places.push(home);const side=k===0?1:-1;
    garage(x+side*(w*.50+3.22),z+d*.5-3.72,0,c);
    terrace(x-side*w*.22,z+d*.5+3.35,0,w*.53,4.3);
    if(luxury){const px=x+side*w*.24,pz=z+d*.5+5.55;add(px,.10,pz,w*.39,.20,3.8,0xe4d4bf);add(px,.21,pz,w*.36,.04,3.48,0x4dacad);}
   }else if(!downtown)tree(x-w/2-1.7,z+d/2+2.2);

  }
  if(iz<6){lamp(bx-18,bz+29);lamp(bx+19,bz-29)}
 }
 for(let x=-467;x<470;x+=19.5){if(Math.abs(x)>6&&Math.abs(x-bridge.x)>13)palm(x,68,5.9+rnd()*3);if(Math.abs(x)%44<20&&Math.abs(x+3-bridge.x)>13)lamp(x+3,69.5);if(Math.abs(x+4)>12&&Math.abs(x-bridge.x)>12){add(x,1.5,87,.12,2.96,.12,0xb98a62);const a=add(x,2.88,87,2.0,.58,2.0,pick([0xf38d79,0xe7cd82,0x75b5ad]),0,rnd()*Math.PI,0,'cone');void a;}}
 // Public marina and boarding walkways.
 add(-5,.00,96,15,.25,18,0xab805e);add(-5,.06,104,15,.22,3.9,0xb18a65);
 for(let z=90;z<=105;z+=.59)add(-5,.176,z,15,.115,.515,0xc49b74);
 for(const x of [-12,2.1])for(let z=88;z<=104;z+=4){add(x,.54,z,.27,1.2,.27,0x7f6354)}
 sign(-5,2.76,90.1,'Marina Poniente',0x77cabb);add(-8,1.45,90,.15,2.8,.15,0x856950);add(-2,1.45,90,.15,2.8,.15,0x856950);
 for(const [i,fx,fz,name,color] of [[0,-56,145,'Villa flotante Nácar',0xe0cbb8],[1,28,183,'Villa flotante Coral',0xd0b4a6],[2,152,141,'Villa flotante Laguna',0xbccdc0]] as const){
  const y=.32,home:Place={id:`flotante-${i}`,tier:'Flotante',kind:'casa',x:fx,z:fz+7.7,name,price:325000+i*58000,color};
  places.push(home);decks.push({x:fx,z:fz+1.8,w:29,d:30,y});
  add(fx,-.35,fz+1.8,29,1.26,30,0x404e55);
  // A pool opening in the deck, with its own water surface and paving around it.
  const px=fx+3,pz=fz+12.3,pw=11,pd=6;
  const top=(x:number,z:number,w:number,d:number)=>add(x,y-.004,z,w,.082,d,0xe4d0b8);
  top(fx,fz-2.33,29,22.94);top(fx-8.51,pz,12,6.11);top(fx+11.55,pz,6.12,6.11);top(fx,fz+16.05,29,1.5);
  add(px,y+.035,pz,pw,.028,pd,0x40a5af);
  for(const side of [-1,1]){add(px+side*pw*.5,y+.069,pz,.20,.10,pd+.22,0xf8e3cb);add(px,y+.069,pz+side*pd*.5,pw,.10,.19,0xf8e3cb);}
  pools.push({x:px,z:pz,w:pw-.36,d:pd-.36,y:y+.05,pool:true});
  for(let j=0;j<11;j++)add(px-4.9+j*.98,y+.053,pz+Math.sin(i+j)*1.9,.53,.008,.051,0x7ac6c4);
  villa(fx-2,fz-1,17.6,14.2,y+.06,home);
  garage(fx+10.8,fz-1.8,y+.05,color,5.6,10.1);
  terrace(fx-8.45,fz+12.5,y+.055,8,6.5);
  const parasolX=fx-10.25,parasolZ=fz+14.2;
  add(parasolX,y+1.17,parasolZ,.092,2.30,.092,0xb39678);
  add(parasolX,y+2.33,parasolZ,2.38,.38,2.38,[0xe8c0a2,0xd99982,0x93bbc1][i],0,0,0,'cone');
  add(fx,y-.14,fz+18.1,7,.23,2.9,0xb58b68);add(fx,y-.28,fz+19.8,7,.20,.60,0x9b7558);
  decks.push({x:fx,z:fz+18.45,w:7,d:3.9,y:y-.12});
  sign(fx-2,y+2.86,fz+6.37,name,color);
 }
 buildBridge(add,sign);
 buildFaro(scene,add,sign,collider);
 for(const a of fields){places.push(a.place);const r={x:a.x,z:a.z,w:terminalW,d:terminalD,h:terminalHeight};buildings.push(r);push(r);}
 buildMountains(scene);
 sign(mountainStop.x,2.75,mountainStop.z-1,mountainStop.name,0x80d1ac);
 for(const side of [-1,1])add(mountainStop.x+side*2.65,1.3,mountainStop.z-1,.15,2.6,.15,0x806753);
 for(const p of mountainPlaces.filter(a=>a.id.startsWith('base-')))sign(p.x-5.5,2.75,p.z-1,p.name,p.color);
 for(const p of hiddenCabins){
  const y=altitude(p.x,p.z),cx=p.x,cz=p.z-3.72;
  decks.push({x:cx,z:cz+2.9,w:16,d:11.8,y});
  add(cx,y-1.2,cz+2.9,16,2.4,11.8,0x897c63);
  add(cx,y+1.32,cz,7.8,2.64,6.1,0x8d6245);collider(cx,cz,7.8,6.1,2.64);
  for(let j=0;j<8;j++)add(cx,y+.19+j*.31,cz+3.067,7.84,.065,.08,0xa67c57);
  for(const side of [-1,1]){add(cx+side*2.19,y+3.06,cz,4.99,.22,6.75,0x514341,0,0,-side*.42);add(cx+side*2.55,y+1.48,cz+3.15,1.1,.99,.12,0xafc1aa);}
  add(cx,y+1.02,cz+3.13,1.30,2.03,.14,0x503a37);
  add(cx-2.35,y+3.32,cz-.93,.74,2.14,.70,0x827a6e);
  garage(cx+5.85,cz-.02,y,0x87654f,3.25,6.05);
  terrace(cx-3.75,cz+5.2,y,6.4,3.3);
 }
 for(let j=0;j<385;j++){
  const peak=peaks[j%peaks.length]!,x=peak.x+(rnd()-.5)*peak.r*2.3,z=peak.z+(rnd()-.5)*peak.r*2.2,y=altitude(x,z);
  if(y<1||y>98||hiddenCabins.some(p=>Math.hypot(p.x-x,p.z-z)<12)||trails.some(t=>t.some((p,i)=>i%2===0&&Math.hypot(x-p.x,z-p.z)<5)))continue;
  if(y<48&&rnd()>.25){const h=3+rnd()*3;add(x,y+h*.24,z,.29,h*.48,.30,0x806750);add(x,y+h*.65,z,h*.45,h*.91,h*.45,pick([0x526e5b,0x648361,0x718a69]),0,rnd()*6,0,'cone');}
  else{const w=.9+rnd()*2.9;add(x,y+.35,z,w,.8+rnd()*1.5,w*.84,pick([0x9c9b85,0x859783,0x777d78]),0,rnd()*6,0,'ico');}
 }
 // Distant backdrop behind the walkable range.
 for(let j=0;j<46;j++){const x=rnd()*1220-610,z=-991-rnd()*245,h=20+rnd()*62;add(x,-4,z,26+rnd()*84,h,35+rnd()*72,pick([0x718c82,0x7d9188,0x879388]),0,rnd()*6,0,'ico')}
 for(let j=0;j<19;j++){const x=(rnd()<.53?-1:1)*(550+rnd()*720),z=-253+rnd()*746;add(x,-8,z,19+rnd()*77,14+rnd()*40,27+rnd()*70,pick([0x7e8f87,0x87958a,0x9a9b89]),0,rnd()*6,0,'ico')}
 for(let j=0;j<26;j++){const x=rnd()*1280-640,z=rnd()*1380-730,y=64+rnd()*61;const c=pick([0xf5b29b,0xf7c0a5,0xf2aa9b]);for(let k=0;k<5;k++)add(x+k*12,y+rnd()*5,z+rnd()*8,14+rnd()*19,3+rnd()*4,7+rnd()*12,c)}
 const flare=new T.Mesh(new T.SphereGeometry(21,28,16),new T.MeshBasicMaterial({color:0xffd58c,fog:false}));flare.position.set(330,54,630);scene.add(flare);
 const shape={box:new T.BoxGeometry(1,1,1),cone:new T.ConeGeometry(1,1,7),ico:new T.IcosahedronGeometry(1,0),spark:new T.BoxGeometry(1,1,1)};
 const m=new T.MeshLambertMaterial({color:0xffffff,flatShading:true}), glowing=new T.MeshBasicMaterial({color:0xffffff});
 for(const k of Object.keys(groups) as (keyof typeof groups)[]){
  const segments=new Map<string,Item[]>();for(const a of groups[k]){const key=a.w>500||a.d>500?'all':`${Math.floor(a.x/100)},${Math.floor(a.z/100)}`;if(!segments.has(key))segments.set(key,[]);segments.get(key)!.push(a)}
  for(const [cell,queue] of segments){const b=new T.InstancedMesh(shape[k],k==='spark'?glowing:m,queue.length),o=new T.Object3D(),co=new T.Color();queue.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.scale.set(a.w,a.h,a.d);o.rotation.set(a.rx,a.ry,a.rz);o.updateMatrix();b.setMatrixAt(i,o.matrix);b.setColorAt(i,co.setHex(a.c))});b.computeBoundingSphere();scene.add(b);const a=cell.split(',').map(Number);cells.push({mesh:b,x:(a[0]??0)*100+50,z:(a[1]??0)*100+50,global:cell==='all'||queue.every(q=>q.y>53||q.z<-650||Math.abs(q.x)>540)});}
 }
 const water=new T.Mesh(new T.PlaneGeometry(2900,bridge.end+2700),new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec2 p; void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p; uniform float time; void main(){ float v=sin(p.y*1.22+sin(p.x*.19)*1.1+time*1.7)*.5+.5;float line=pow(v,12.)*(sin(p.x*.53+p.y*.06)*.37+.53);float wav=sin(p.x*.06+p.y*.10+time*.69)*.5+.5;float shoal=clamp((p.y-${bridge.end/2}.0+149.)/88.,0.,1.);vec3 c=mix(vec3(.19,.42,.50),vec3(.29,.66,.64),shoal)+vec3(.095,.13,.14)*(line+wav*.20);float sun=exp(-abs(p.x-95.+p.y*.37)*.017);c=mix(c,vec3(.94,.59,.44),sun*(line*.47+.09));gl_FragColor=vec4(c,1.);}` }));water.rotation.x=-Math.PI/2;water.position.set(0,-.17,230+bridge.end/2);scene.add(water);
 const sky=new T.Mesh(new T.SphereGeometry(1200,20,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0},clock:{value:0}},vertexShader:`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 w;uniform float night;uniform float clock;
 float hash(vec2 uv){return fract(sin(dot(uv,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec3 ray=normalize(w);float gradient=smoothstep(-.03,.65,ray.y);
 vec3 day=mix(vec3(.99,.68,.54),vec3(.33,.45,.62),gradient);
 vec3 dark=mix(vec3(.095,.137,.22),vec3(.011,.021,.067),gradient);
 vec2 p=vec2(atan(ray.z,ray.x)*61.,asin(ray.y)*94.);vec2 cell=floor(p);float roll=hash(cell);
 vec2 delta=fract(p)-(.22+.56*vec2(hash(cell+17.4),hash(cell+91.3)));float d=length(delta);
 float star=(exp(-d*d/0.009)*.32+1.-smoothstep(.035,.12,d))*step(.972,roll)*(0.8+.2*sin(clock*2.6+roll*700.))*smoothstep(.055,.22,ray.y);
 gl_FragColor=vec4(mix(day,dark+star*vec3(.85,.91,1.),night),1.);}`}));sky.renderOrder=-10;scene.add(sky);
 const waterSurface=(x:number,z:number)=>inLake(x,z)?lake.y:pools.find(p=>contains(p,x,z))?.y??-.17;
 const isSwimming=(x:number,z:number)=>!fieldAt(x,z)&&(inLake(x,z)&&!onDock(x,z)||pools.some(p=>contains(p,x,z))||z>87.7&&z<bounds.south&&!onRoute(x,z)&&!atIsland(x,z)&&!(x>-12.5&&x<2.5&&z<105.75)&&!decks.some(a=>contains(a,x,z)));
 function valid(x:number,z:number,rad:number,mode:'land'|'boat'|'foot'){
  if(x<bounds.left||x>bounds.right||z<bounds.north)return false;
  const deck=decks.some(a=>contains(a,x,z));
  const a=fieldAt(x,z);
  if(a){if(mode==='boat'||secureAt(a,x,z))return false;}
  else if(atIsland(x,z)){
   if(mode==='boat')return inLake(x,z,rad)&&!onDock(x,z,rad);
   if(mode==='land'&&inLake(x,z,-rad))return false;
  }else if(mode==='boat'){if(z<89||z>bounds.south||(z<105&&x+rad>-12.5&&x-rad<2.5)||decks.some(a=>Math.abs(x-a.x)<a.w/2+rad&&Math.abs(z-a.z)<a.d/2+rad))return false}
  else if(z>87.7&&!routeLand(x,z,rad)&&!(x>-12.5&&x<2.5&&z<105.75)&&!deck&&!(mode==='foot'&&isSwimming(x,z)))return false;
  if(mode==='land'&&pools.some(a=>contains(a,x,z)))return false;
  for(const a of [-1,0,1])for(const b of [-1,0,1])for(const r of solid.get(key(x+a*rad,z+b*rad))??[]){if(Math.abs(x-r.x)<r.w/2+rad&&Math.abs(z-r.z)<r.d/2+rad)return false}
  return true;
 }
 return{places,buildings,valid,water,sky,flare,cells,isSwimming,waterSurface,height:(x:number,z:number)=>fieldAt(x,z)?.y??(atIsland(x,z)&&onDock(x,z)?dock.y:onRoute(x,z)||atIsland(x,z)?deckY(z):decks.find(a=>contains(a,x,z))?.y??altitude(x,z))};
}
