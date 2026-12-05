import * as T from 'three';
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
export type VType='auto'|'moto'|'sport'|'bote'|'yate';
export function vehicle(type:VType,c:number){
 const root=new T.Group(),g=new T.Group();root.add(g);const glass=0x395969, trim=0x282933;
 if(type==='bote'||type==='yate'){
  const large=type==='yate',w=large?3.1:1.72,d=large?7:3.9;const hull=new T.Mesh(new T.CylinderGeometry(1,1,.55,6,1),material(0xf7e7d3));hull.position.y=.34;hull.scale.set(w/2,1,d*.55);g.add(hull);part(g,c,0,.68,-.22,w*.84,.16,d*.74);part(g,0x925b43,0,.78,.075,w*.66,.08,d*.62);part(g,0xf5e9d8,0,1.03,-.68,w*.7,.48,d*.32);part(g,glass,0,1.34,-.68,w*.66,.19,d*.306);if(large){part(g,0xf6e9d9,0,1.53,-.68,w*.79,.16,d*.399);part(g,0xe4a878,0,1.78,-.95,.09,.52,.09);part(g,0xe28165,.20,1.99,-.95,.36,.18,.025)}return root;
 }
 if(type==='moto'){
  lightBlob(root,.8,1.31);for(const z of [-.81,.81]){const wheel=part(g,trim,0,.38,z,.38,.24,.38,'tire');wheel.rotation.z=Math.PI/2;const hub=part(g,0x8ea5a8,0,.38,z,.22,.267,.22,'tire');hub.rotation.z=Math.PI/2;}
  part(g,c,0,.71,.08,.42,.43,1.3);part(g,trim,0,1,-.28,.37,.12,.74);const fork=part(g,0xb0b0a1,0,.77,.72,.13,.82,.13);fork.rotation.x=.32;part(g,trim,0,1.17,.65,.77,.088,.11);part(g,0xffdf8b,0,.92,.81,.28,.20,.13);part(g,0xff513e,0,.78,-.91,.29,.14,.10);return root;
 }
 const sport=type==='sport', len=sport?4.32:3.76,w=sport?2.02:1.75;lightBlob(root,w*.74,len*.61);
 part(g,trim,0,.44,0,w*.96,.30,len*.99);part(g,c,0,.72,0,w,.52,len);part(g,c,0,.92,len*.28,w*.91,.22,len*.39);part(g,glass,0,1.12,-.235,w*.79,sport?.39:.58,len*.49);part(g,c,0,sport?1.36:1.46,-.28,w*.79,.094,len*.37);
 if(sport){part(g,trim,0,1.15,-len*.42,w*.95,.104,.36);for(const i of [-1,1])part(g,trim,i*.61,.99,-len*.42,.11,.26,.12)}
 for(const x of [-1,1]){
  part(g,c,x*w*.397,1.18,-.42,.075,.47,.1);part(g,c,x*w*.552,1.02,.35,.2,.15,.26);part(g,0xffe7a8,x*w*.335,.79,len*.503,.42,.16,.055);part(g,0xff543d,x*w*.36,.76,-len*.506,.39,.15,.06);
  for(const z of [-1,1]){const a=part(g,trim,x*w*.497,.38,z*len*.326,.39,.26,.39,'tire');a.rotation.z=Math.PI/2;const b=part(g,0x9d9da3,x*w*.568,.38,z*len*.326,.215,.045,.215,'tire');b.rotation.z=Math.PI/2;}
 }
 return root;
}
