import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {petColors, type Look} from './data';
const cube=new T.BoxGeometry(1,1,1), ico=new T.IcosahedronGeometry(1,0), sphere=new T.IcosahedronGeometry(1,1), tire=new T.CylinderGeometry(1,1,1,10), cone=new T.ConeGeometry(1,1,5);
const materials=new Map<number,T.MeshLambertMaterial>();
function material(color:number){let m=materials.get(color);if(!m){m=new T.MeshLambertMaterial({color,flatShading:true});materials.set(color,m)}return m}
export function part(g:T.Group, color:number,x:number,y:number,z:number,w:number,h:number,d:number, shape='box'){
 const a=new T.Mesh(shape==='ico'?ico:shape==='sphere'?sphere:shape==='tire'?tire:shape==='cone'?cone:cube,material(color));a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a;
}
export function lightBlob(g:T.Group,w:number,d:number){const m=new T.Mesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:0x362d40,transparent:true,opacity:.23,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.y=.025;g.add(m);return m}
export const outfit=[0xf26950,0x58b6aa,0xd1a25b,0x8883d5,0xe76a9e,0x557fcd,0xeed37d];
export function human(look:Look, shade=0, style=0, hair=0){
 const root=new T.Group(),g=new T.Group();root.add(g);const shadow=lightBlob(root,.68,.44);
 const s=[0xffc59d,0xc98665,0xa56243,0xe1a27b][shade%4], dye=[0x602f20,0xe19749,0x422633,0x211e2b][(shade+hair)%4], shirt=outfit[style%outfit.length], trousers=0x356279, boot=0xe5c4a8;
 part(g,shirt,0,1.30,0,.81,.83,.46);part(g,0xf2daca,0,1.33,.239,.29,.7,.042);part(g,0xf2b651,-.21,1.36,.235,.095,.77,.06);part(g,0xf2b651,.21,1.36,.235,.095,.77,.06);
 part(g,s,0,1.88,0,.3,.29,.31);part(g,s,0,2.17,.025,.59,.57,.52);part(g,s,0,2.13,.307,.13,.125,.075);part(g,dye,0,2.46,-.01,.65,.19,.57);part(g,dye,-.077,2.59,-.03,.48,.09,.44);part(g,dye,-.23,2.31,-.23,.19,.29,.22);
 if(look==='Mujer'){part(g,dye,0,2.07,-.285,.61,.69,.17);part(g,dye,.21,1.82,-.29,.16,.38,.20)}else if(hair%2===0){part(g,dye,0,1.996,.267,.40,.18,.056)}
 for(const i of [-1,1]){part(g,0x252338,i*.145,2.218,.294,.17,.105,.061);part(g,0x6956aa,i*.145+.018,2.226,.328,.07,.048,.013);part(g,s,i*.318,2.155,.011,.095,.136,.165)}
 part(g,0x252338,0,2.228,.299,.18,.045,.042);
 const upper=new T.Group();upper.position.y=.92;
 while(g.children.length){const item=g.children[0]!;item.position.y-=.92;upper.add(item)}g.add(upper);
 const arms:T.Group[]=[], legs:T.Group[]=[], knees:T.Group[]=[];
 for(const i of [-1,1]){
  const arm=new T.Group();upper.add(arm);arm.position.set(i*.512,.72,0);part(arm,shirt,0,-.265,0,.226,.53,.29);part(arm,s,0,-.605,.007,.19,.17,.24);arms.push(arm);
  const leg=new T.Group();g.add(leg);leg.position.set(i*.2,.92,0);part(leg,trousers,0,-.184,0,.34,.368,.35);legs.push(leg);
  const knee=new T.Group();leg.add(knee);knee.position.y=-.354;part(knee,trousers,0,-.154,0,.34,.326,.35);part(knee,boot,0,-.436,.098,.34,.20,.48);part(knee,0xce6553,0,-.539,.095,.345,.058,.49);knees.push(knee);
 }
 return {root,g,shadow,upper,arms,legs,knees};
}
export type Human=ReturnType<typeof human>;
export function animateBody(h:Human,t:number,speed:number){
 const swing=Math.sin(t*10)*Math.min(speed/4,1)*.69;h.g.position.y=Math.abs(swing)*.08;h.upper.rotation.set(0,0,0);h.shadow.visible=true;
 for(let i=0;i<2;i++){const sign=i===0?1:-1;h.legs[i]!.rotation.set(sign*swing,0,0);h.knees[i]!.rotation.set(0,0,0);h.arms[i]!.rotation.set(-sign*swing*.63,0,0);}
}
export function poseMotorcycle(h:Human){
 h.g.position.y=0;h.upper.rotation.set(.59,0,0);h.shadow.visible=false;
 for(let i=0;i<2;i++){const side=i===0?-1:1;h.legs[i]!.rotation.set(-.78,0,side*.45);h.knees[i]!.rotation.set(1.59,0,-side*.24);h.arms[i]!.rotation.set(-1.32,0,-side*.24);}
}

export function pet(i:number){
 const root=new T.Group(),g=new T.Group();root.add(g);lightBlob(root,.48,.35);const c=petColors[i]??petColors[0]!, pale=0xf2cf9b, dark=0x312631;
 const bird=[2,7,8,15,16].includes(i), low=[6,19].includes(i), mini=[9,10].includes(i), long=[0,1,4,5,14,17,19].includes(i);
 if(bird){part(g,c,0,.49,0,.37,.48,.36,'sphere');part(g,i===15?0xf0e7d6:pale,0,.47,.22,.27,.35,.21,'sphere');part(g,c,0,.91,.1,.32,.31,.31,'sphere');const beak=part(g,0xfabe55,0,.88,.43,.16,.32,.16,'cone');beak.rotation.x=Math.PI/2;for(const side of [-1,1]){part(g,dark,side*.21,1.01,.307,.08,.095,.04);const wing=part(g,c,side*.28,.49,-.11,.15,.31,.3,'ico');wing.rotation.x=-.34;part(g,0xe89b45,side*.13,.136,.055,.095,.18,.10);part(g,0xe89b45,side*.13,.055,.15,.13,.072,.21)}if(i===2||i===8){part(g,0xe45045,0,1.19,.035,.085,.24,.16,'ico')}if(i===16){for(const side of [-1,1])part(g,c,side*.22,1.16,.078,.105,.28,.105,'cone')}}
 else{
 const y=low?.33:mini?.35:.53;part(g,c,0,y,-.065,.33,low?.24:.33,.48,'sphere');if(i===6)part(g,0x536635,0,.45,-.11,.39,.28,.47,'sphere');if(i===10||i===12)part(g,c,0,y+.11,-.17,.37,.37,.39,'ico');
 part(g,c,0,y+.14,.39,.27,.25,.25,'sphere');part(g,i===13?0xf8b2af:pale,0,y+.05,.58,i===18?.235:.18,.125,.13,'ico');part(g,dark,0,y+.10,.68,.062,.043,.045,'ico');
 for(const side of [-1,1]){part(g,dark,side*.143,y+.194,.575,.056,.072,.029);if(!low){const longEar=i===3;const ear=part(g,i===0?0x925831:c,side*.17,y+(longEar?.49:.34),.35,i===11?.09:.12,longEar?.37:.20,.115,longEar?'sphere':[1,4,11].includes(i)?'cone':'ico');ear.rotation.z=-side*.22}for(const z of [-.31,.19])part(g,c,side*.21,.15,z,.12,low?.23:.29,.14,'ico');}
 if(long||i===13){const tail=part(g,c,0,y+.025,-.53,.12,.16,i===19?.53:.33,'ico');tail.rotation.x=.33;if(i===5)part(g,0x3a3441,0,y+.045,-.73,.108,.137,.106,'ico')}
 if(i===5)for(const side of [-1,1])part(g,0x3a3441,side*.15,y+.184,.559,.13,.062,.025,'ico');
 }
 return {root,g};
}
export const avatarHeight=2.637;
export type VType='nereus'|'auto'|'moto'|'sport'|'bote'|'yate'|'camion'|'jet-duna'|'jet-marea'|'jet-orca';
export const vehicleScale=(type:VType):[number,number,number]=>type==='sport'?[1.16,2.00,1.22]:type==='auto'?[1.16,1.50,1.20]:type==='camion'?[1.25,1.22,1.92162]:type==='moto'?[1.12,1.12,1.12]:type==='yate'?[1.55,1.39,avatarHeight*4/6.72]:type==='bote'?[1.38,1.12,avatarHeight*2/3.65]:type==='nereus'?[1.06,1.05,1.15]:[1,1,1];
export type BikeStyle='cross'|'pista'|'urbana'|'scooter';
export const isJet=(type:VType)=>type.startsWith('jet-');
export const isBoat=(type:VType)=>type==='bote'||type==='yate'||isJet(type);
type Point=[number,number,number];
function loft(g:T.Group,c:number,rings:Point[][]){
 const verts=rings.flat(),center=verts.reduce((a,v)=>a.add(new T.Vector3(...v)),new T.Vector3()).divideScalar(verts.length),width=rings[0]!.length;
 const coords:number[]=[];
 const tri=(a:Point,b:Point,d:Point)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),w=new T.Vector3(...d);const n=v.clone().sub(u).cross(w.clone().sub(u));coords.push(...a,...(n.dot(u.sub(center))>=0?[...b,...d]:[...d,...b]));};
 for(let k=1;k<rings.length;k++)for(let i=0;i<width;i++){
  const j=(i+1)%width,a=rings[k-1]!,b=rings[k]!;tri(a[i]!,a[j]!,b[j]!);tri(a[i]!,b[j]!,b[i]!);
 }
 for(const end of [rings[0]!,rings.at(-1)!])for(let i=1;i<width-1;i++)tri(end[0]!,end[i]!,end[i+1]!);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.computeVertexNormals();const mesh=new T.Mesh(geo,material(c));g.add(mesh);return mesh;
}
function volume(g:T.Group,c:number,levels:[y:number,w:number,aft:number,bow:number,tip:number][],marine=true){
 return loft(g,c,levels.map(([y,w,a,b,t])=>[[-w*.83,y,a],[-w,y,a+.24],[-w,y,b-(b-a)*(marine?.26:.077)],[-w*t,y,b-(marine?.19:.022)],[0,y,b],[w*t,y,b-(marine?.19:.022)],[w,y,b-(b-a)*(marine?.26:.077)],[w,y,a+.24],[w*.83,y,a]]));
}
function cabin(g:T.Group,c:number,y:number,h:number,w:number,a:number,b:number,lean=.32){
 return loft(g,c,[[[-w,y,a],[-w,y,b],[w,y,b],[w,y,a]],[[-w*.88,y+h,a+.12],[-w*.88,y+h,b-lean],[w*.88,y+h,b-lean],[w*.88,y+h,a+.12]]]);
}
function bar(g:T.Group,c:number,a:Point,b:Point,w:number){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);const mesh=part(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,d.length(),w);
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return mesh;
}
// Batch each color within a vehicle to keep the bigger silhouettes cheap in traffic.
function batch(g:T.Group){
 const sets=new Map<T.Material,T.BufferGeometry[]>();
 for(let i=g.children.length-1;i>=0;i--){const child=g.children[i];if(!(child instanceof T.Mesh))continue;
  const m=child.material as T.Material;child.updateMatrix();const source=child.geometry as T.BufferGeometry,geo=source.index?source.toNonIndexed():source.clone();geo.applyMatrix4(child.matrix);
  // All parts use only positions/normals. UVs are unused by these materials.
  geo.deleteAttribute('uv');const list=sets.get(m)??[];list.push(geo);sets.set(m,list);g.remove(child);if(source!==cube&&source!==ico&&source!==sphere&&source!==tire&&source!==cone)source.dispose();
 }
 for(const [m,geos] of sets){const geo=mergeGeometries(geos);if(geo)g.add(new T.Mesh(geo,m));geos.forEach(a=>a.dispose());}
}
export function vehicle(type:VType,c:number,bike:BikeStyle='cross'){
 const root=new T.Group(),g=new T.Group();root.add(g);const glass=0x344d63,trim=0x262833,steel=0xb2b9ba,ivory=0xf5e5d2,red=0xfb6452;
 const p=(col:number,x:number,y:number,z:number,w:number,h:number,d:number,shape?:string)=>part(g,col,x,y,z,w,h,d,shape);
 const [sx,sy,sz]=vehicleScale(type);root.scale.set(sx,sy,sz);
 const wheel=(x:number,y:number,z:number,r:number,w:number,hub:number)=>{
  const wheelScale=type==='camion'?1.22:sz,vertical=wheelScale/sy, growth=type==='moto'||type==='nereus'?1:1.18; r*=growth;y*=growth;w*=growth;
  for(const [col,size,width] of [[trim,1,w],[steel,.70,w+.012],[hub,.50,w+.032],[steel,.23,w+.049]]){
   const radius=r*size;p(col,x,y*vertical,z,radius*vertical,width,radius*wheelScale/sz,'tire').rotation.z=Math.PI/2;
  }
 };
 if(isJet(type)){
  const duo=type==='jet-marea',orca=type==='jet-orca',w=orca?.88:duo?.70:.56,a=duo?-1.82:-1.15,b=orca?1.65:1.38;
  volume(g,trim,[[-.10,w*.77,a+.15,b-.25,.25],[.23,w,a,b,.27]]);
  volume(g,c,[[.23,w,a,b,.27],[.49,w*.90,a+.05,b-.08,.26]]);
  volume(g,duo?ivory:c,[[.47,w*.63,-.05,b-.10,.3],[orca?.92:.77,w*.43,.12,b-.55,.38]]);
  p(trim,0,.65,duo?-.74:-.43,duo?.62:.46,.25,duo?1.52:.77);p(steel,0,.93,.43,.10,.41,.10);p(trim,0,1.15,.43,w*1.22,.08,.10);
  if(duo){p(glass,0,1.03,.72,.63,.34,.075).rotation.x=-.37;p(trim,0,.78,-1.3,.53,.18,.32);}
  for(const side of [-1,1]){p(ivory,side*w*.80,.49,.20,.12,.075,1.37);if(orca){p(c,side*.78,.27,-.04,.39,.30,2.35);p(glass,side*.54,.64,.91,.19,.16,.53);}}
 }else if(type==='bote'||type==='yate'){
  const yacht=type==='yate',w=yacht?1.36:.88,a=yacht?-3.04:-1.58,b=yacht?3.68:2.07,navy=0x285276,deck=yacht?0xb38b71:0xb97648;
  volume(g,navy,[[-.17,w*.62,a+.31,b-.51,.18],[.28,w*.91,a+.06,b-.16,.22]]);
  volume(g,ivory,[[.28,w*.91,a+.06,b-.16,.22],[.65,w,a,b,.23]]);
  volume(g,deck,[[.65,w*.997,a+.024,b-.035,.23],[.70,w*.962,a+.044,b-.065,.23]]);
  const size=yacht?1.56:1,ca=yacht?-2.45:-1.17,cb=yacht?2.18:1.10;
  cabin(g,ivory,.70,.24*size,w*.78,ca,cb,.09);cabin(g,glass,.85,.48*size,w*.76,ca+.08,cb-.03,.38*size);
  cabin(g,ivory,.85+.48*size,.12,w*.85,ca-.08,cb-.24,.07);
  cabin(g,ivory,1.03+.48*size,.16,w*.61,ca+.22,cb-(yacht?.56:.46),.14);
  cabin(g,glass,1.19+.48*size,.33*size,w*.61,ca+.29,cb-(yacht?.66:.49),.23);
  cabin(g,ivory,1.19+.81*size,.10,w*.70,ca+.12,cb-(yacht?.8:.64),.13);
  if(yacht){cabin(g,glass,2.52,.30,w*.41,-1.50,.37,.21);cabin(g,ivory,2.82,.095,w*.49,-1.65,.40,.12);}
  for(const s of [-1,1]){
   const x=s*w*.89, small=s*w*.3;
   const rail:Point[]=[[x,.91,a+.16],[x,.91,b-(b-a)*.30],[small,.91,b-.28],[0,.91,b-.15]];
   for(let i=0;i<rail.length-1;i++)bar(g,navy,rail[i]!,rail[i+1]!,.037);
   for(const [rx,,rz] of rail.slice(0,-1))bar(g,navy,[rx,.69,rz],[rx,.91,rz],.031);
   for(let i=0;i<(yacht?5:2);i++){const z=ca+.45+i*(yacht?.67:.64);p(steel,s*w*.753,.96,z,.045,.35,.061);if(yacht)p(navy,s*w*.98,.54,z,.033,.073,.21);}
  }
  const top=yacht?2.91:2.10;
  p(steel,0,top+.28,-.61,.046,.57,.05);p(0xece8dd,-w*.29,top+.10,-.86,.14,.16,.14,'sphere');p(0xece8dd,w*.29,top+.10,-.86,.14,.16,.14,'sphere');p(c,.12,top+.50,-.61,.24,.13,.027);
 }else if(type==='nereus'){
  const body=0x252932,face=0x141820,tint=0x3b5868;
  lightBlob(root,1.4,2.75);
  const section=(z:number,w:number,y:number,base=.36):Point[]=>[[-w*.94,base,z],[-w,y-.13,z],[-w*.79,y,z],[w*.79,y,z],[w,y-.13,z],[w*.94,base,z]];
  loft(g,body,[section(-2.22,1.03,.91),section(-1.63,1.16,1.04),section(-.20,1.02,.98),section(.75,1.08,.88),section(1.52,1.11,.72),section(2.25,1.03,.47,.29)]);
  cabin(g,tint,.88,.47,.86,-1.38,1.0,.70);cabin(g,body,1.35,.055,.758,-1.25,.30,.10);
  p(face,0,.333,2.24,2.0,.18,.15);p(body,0,.235,2.29,2.03,.086,.20);p(face,0,.775,-2.225,1.94,.33,.085);
  for(const x of [-1,1]){
   p(0xc1d3d8,x*.68,.55,1.94,.47,.055,.23).rotation.x=.22;p(face,x*.68,.625,1.65,.49,.042,.31).rotation.x=.22;
   p(ivory,x*.73,.313,2.30,.18,.09,.075);p(red,x*.67,.82,-2.28,.49,.08,.054);p(0xeca37c,x*.67,.71,-2.279,.46,.055,.04);
   p(face,x*1.03,.80,-.75,.053,.25,.51).rotation.x=.40;p(body,x*1.10,.34,-.32,.17,.12,1.8);p(body,x*1.07,1.03,.34,.28,.12,.22);
   p(body,x*.66,1.095,-1.94,.095,.35,.12);p(face,x*1.035,1.27,-1.96,.055,.11,.37);
   for(const z of [-1.46,1.39]){p(body,x*1.03,.72,z,.27,.22,.92);wheel(x*1.01,.337,z,.367,.29,0x576773);}
   for(let j=0;j<4;j++)p(face,x*.53,.985,-1.35-j*.125,.55,.06,.063).rotation.x=-.18;
  }
  p(body,0,1.266,-1.94,2.14,.075,.34);p(0xc4a56b,0,.57,1.99,.091,.024,.093);
 }else if(type==='moto'&&bike==='scooter'){
  const graphite=0x454b50,lime=c,black=0x242832;lightBlob(root,.62,1.35);
  for(const z of [-.88,.90])wheel(0,.345,z,.365,.19,0x414954);
  p(black,0,.41,.07,.43,.14,1.39);p(graphite,0,.49,.04,.52,.07,.84);
  loft(g,graphite,[[[-.28,.56,-1.12],[-.30,.86,-1.12],[.30,.86,-1.12],[.28,.56,-1.12]],[[-.33,.52,-.61],[-.34,.95,-.61],[.34,.95,-.61],[.33,.52,-.61]],[[-.26,.47,-.04],[-.24,.87,-.04],[.24,.87,-.04],[.26,.47,-.04]]]);
  p(black,0,1.005,-.58,.60,.15,1.05).rotation.x=-.10;p(black,0,1.02,-.96,.49,.13,.38).rotation.x=-.13;
  p(graphite,0,.80,.66,.53,.79,.30).rotation.x=-.34;p(lime,0,1.016,.80,.41,.41,.14).rotation.x=-.48;
  p(graphite,0,1.20,.59,.59,.22,.32).rotation.x=.27;p(ivory,0,1.205,.759,.44,.115,.042);p(black,0,1.30,.52,.77,.062,.07);
  p(graphite,0,.664,.94,.32,.10,.55).rotation.x=.11;p(0xf05c4b,0,.887,-1.14,.28,.093,.038);
  for(const x of [-1,1]){
   bar(g,steel,[x*.10,.36,.90],[x*.14,1.02,.59],.05);
   p(lime,x*.308,.68,-.57,.038,.20,.70).rotation.x=-.34;
   p(black,x*.29,.49,-.81,.10,.14,.48);p(0xdf9250,x*.265,.896,.669,.031,.075,.083);
   bar(g,black,[x*.23,1.29,.53],[x*.35,1.53,.47],.036);p(black,x*.35,1.55,.46,.149,.091,.058);
  }
 }else if(type==='moto'){
  const cross=bike==='cross',urban=bike==='urbana',r=cross?.45:urban?.37:.42;lightBlob(root,.65,1.31);
  for(const z of [-.84,.87]){wheel(0,r,z,r,cross?.19:.25,0x506161);
   if(cross)for(let i=0;i<8;i++){const a=i*Math.PI/4;p(trim,0,r+Math.cos(a)*r,z+Math.sin(a)*r,.213,.049,.103).rotation.x=a;}
  }
  for(const side of [-1,1]){
   bar(g,steel,[side*.105,.41,.88],[side*.15,1.17,.56],.075);
   bar(g,trim,[side*.125,.40,-.85],[side*.185,.63,-.1],.09);
   bar(g,steel,[side*.13,.58,-.60],[side*.16,.92,-.19],.06);
   p(steel,side*.24,.63,-.65,.115,.13,.56);
  }
  p(trim,0,.55,.03,.42,.37,.52);for(let i=0;i<3;i++)p(steel,0,.51+i*.07,.10,.46,.023,.32);
  cabin(g,c,.81,.22,.245,-.17,.63,.17);p(trim,0,1.055,-.31,.33,.105,.61).rotation.x=-.07;
  p(c,0,cross?.94:.86,cross?.89:.83,cross?.30:.34,.10,cross?.69:.46).rotation.x=.13;
  p(c,0,1.01,-.79,.35,.125,.49).rotation.x=-.23;p(red,0,1.014,-1.027,.18,.07,.039);
  p(trim,0,1.24,.61,.83,.07,.075);p(steel,0,1.19,.61,.49,.07,.065);
  if(cross){p(ivory,0,1.10,.686,.38,.29,.063).rotation.x=-.19;p(0xffdf9f,0,1.024,.727,.22,.089,.033);for(const s of [-1,1]){p(c,s*.194,.82,-.52,.12,.30,.56).rotation.x=-.15;p(ivory,s*.258,.86,-.54,.018,.14,.30);}}
  else if(urban){p(trim,0,1.04,-.54,.39,.13,.97);p(ivory,0,1.06,.77,.29,.29,.16,'sphere');p(steel,0,1.07,.69,.35,.35,.16,'sphere');p(c,0,.67,.04,.42,.31,.51);p(c,0,.82,.88,.34,.09,.47);p(trim,0,1.13,-.89,.42,.23,.34);}
  else{cabin(g,c,.59,.47,.29,.06,.76,.06);p(glass,0,1.18,.73,.36,.31,.065).rotation.x=-.52;p(ivory,0,.985,.818,.40,.107,.057);for(const s of [-1,1])p(trim,s*.301,.74,.28,.032,.075,.29).rotation.x=.18;}
 }else if(type==='camion'){
  lightBlob(root,1.51,3.4);p(trim,0,.53,0,1.78,.28,5.10);p(c,0,.93,1.74,2.00,.91,1.75);
  cabin(g,glass,1.36,.56,1.0,.89,2.62,.22);cabin(g,c,1.92,.19,1.03,.91,2.40,.10);
  p(ivory,0,1.73,-.90,2.03,2.05,3.32);p(0xb1bcc8,0,1.77,-2.58,1.86,1.88,.054);p(steel,0,1.77,-2.616,.05,1.85,.06);
  p(ivory,0,.56,2.64,2.09,.19,.21);p(trim,0,.93,2.63,.97,.43,.07);
  for(let j=0;j<4;j++)p(steel,0,.78+j*.081,2.676,.87,.022,.029);
  for(const side of [-1,1]){const x=side*1.04;p(trim,x,1.62,1.21,.043,.48,.097);p(steel,side*1.12,1.58,2.19,.19,.29,.13);p(ivory,side*.74,.93,2.635,.42,.21,.082);p(red,side*.83,.66,-2.62,.31,.16,.05);p(steel,x,.63,.11,.18,.37,.68);for(const z of [1.71,-1.02,-1.73,-2.33])wheel(x,.36,z,.36,.25,0x647580);}
 }else{
  const sport=type==='sport',len=sport?4.32:4.22,w=sport?2.02:1.92,half=len*.50;
  lightBlob(root,w*.72,len*.61);
  volume(g,trim,[[.34,w*.44,-half,half,.76],[.66,w*.50,-half,half,.80]],false);
  volume(g,c,[[.55,w*.50,-half,half,.78],[sport?.89:1.05,w*.49,-half+.02,half-.013,.82]],false);
  if(sport){cabin(g,glass,.85,.46,w*.42,-1.19,.83,.54);cabin(g,c,1.31,.075,w*.38,-1.09,.29,.13);p(trim,0,1.10,-1.95,w*.93,.10,.36);for(const s of [-1,1])p(trim,s*.61,.95,-1.94,.11,.25,.13);}
  else{cabin(g,c,.94,.33,w*.45,-.84,.88,.16);cabin(g,glass,1.24,.48,w*.44,-.83,.73,.39);cabin(g,c,1.72,.12,w*.42,-.73,.33,.06);
   p(trim,0,1.045,-1.42,w*.75,.022,1.15);for(const s of [-1,1])p(c,s*w*.458,1.12,-1.45,.19,.23,1.25);p(c,0,1.11,-2.027,w*.93,.22,.103);p(steel,0,.52,2.133,w*.93,.14,.099);p(trim,0,.80,2.118,.95,.34,.095);for(let i=0;i<3;i++)p(steel,0,.711+i*.091,2.17,.83,.022,.027);
  }
  for(const s of [-1,1]){
   p(c,s*w*.477,sport?1.10:1.34,sport?-.50:-.04,.073,sport?.35:.48,.081);p(c,s*w*.547,sport?1.01:1.32,.52,.23,.15,.24);
   p(ivory,s*w*.343,sport?.76:.92,half*.967,.39,.13,.095);p(red,s*w*.37,sport?.74:.92,-half*.995,.36,.14,.067);
   if(!sport){p(trim,s*w*.51,.44,.02,.15,.095,1.57);for(const z of [-.57,.36])p(steel,s*w*.505,1.00,z,.035,.045,.22);}
   for(const z of [-1,1])wheel(s*w*.495,sport?.36:.42,z*len*.318,sport?.36:.42,sport?.28:.30,0x566776);
  }
 }
 batch(g);return root;
}

export function arcadeProp(style:string,color:number){
 const g=new T.Group(),dark=0x322b47;const index=['chispa','viento','coral','cometa','trueno'].indexOf(style);
 part(g,dark,0,-.12,-.03,.16,.26,.18);
 part(g,color,0,.015,.05,.22,.18,index===3?.57:.32);
 if(index===0)part(g,0xffedb3,0,.03,.245,.145,.145,.145,'ico');
 if(index===1)for(const x of [-.14,0,.14])part(g,color,x,.012,.23,.066,.13,.29,'ico');
 if(index===2)part(g,color,0,.058,.22,.38,.22,.24,'ico');
 if(index===3){part(g,0xe9d9ff,0,.09,.31,.11,.09,.32);part(g,color,0,.02,.47,.12,.12,.15,'ico');}
 if(index===4)for(const x of [-.13,.13])part(g,color,x,.07,.24,.23,.23,.28,'sphere');
 return g;
}
