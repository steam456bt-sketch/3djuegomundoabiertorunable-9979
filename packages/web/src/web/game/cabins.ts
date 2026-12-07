import * as T from 'three';
import {part} from './models';

export function makeCabin(yacht:boolean,floor:0|1){
 const scene=new T.Scene(),g=new T.Group();scene.add(g);scene.background=new T.Color(0x294854);
 scene.add(new T.HemisphereLight(0xfff3e3,0xa6b9c4,2.25));const sun=new T.DirectionalLight(0xffe3bd,2.15);sun.position.set(-3,8,4);scene.add(sun);
 const w=yacht?4.5:3.4,d=yacht?9.9:4.8, wood=0xab7654,cream=0xffedd4,navy=0x315968,teal=0x4d807b,ink=0x333e49,metal=0x9baeb3;
 const water=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShaderMaterial({
  vertexShader:'varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;void main(){float ripple=pow(.5+.5*sin(p.y*10.0+sin(p.x*1.6)*1.1),12.0)*(.58+.42*sin(p.x*3.8-p.y*.7));float fade=1.0-smoothstep(5.,26.,length(p));gl_FragColor=vec4(vec3(.153,.281,.331)+fade*(vec3(.026,.052,.061)+ripple*vec3(.075,.112,.121)),1.);}`,
 }));water.rotation.x=-Math.PI/2;water.position.y=-.79;scene.add(water);
 const outline=new T.Shape();outline.moveTo(-w*.48,-d/2-.13);outline.lineTo(w*.48,-d/2-.13);
 outline.quadraticCurveTo(w*.56,-d/2+.49,w*.53,-d/4);outline.lineTo(w*.49,d/2-.84);outline.quadraticCurveTo(w*.37,d/2+.24,0,d/2+.69);
 outline.quadraticCurveTo(-w*.37,d/2+.24,-w*.49,d/2-.84);outline.lineTo(-w*.53,-d/4);outline.quadraticCurveTo(-w*.56,-d/2+.49,-w*.48,-d/2-.13);
 const hull=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.60,bevelEnabled:true,bevelThickness:.09,bevelSize:.07,bevelSegments:1,curveSegments:5}),new T.MeshLambertMaterial({color:navy,flatShading:true}));hull.rotation.x=-Math.PI/2;hull.position.y=-.84;scene.add(hull);
 const solids:{x:number;z:number;w:number;d:number}[]=[],labels:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[];
 const box=(c:number,x:number,y:number,z:number,a:number,h:number,b:number,solid=false)=>{if(solid)solids.push({x,z,w:a,d:b});return part(g,c,x,y,z,a,h,b);};
 function label(text:string,x:number,z:number,width=1.55){
  const c=document.createElement('canvas');c.width=256;c.height=52;const ctx=c.getContext('2d')!;ctx.fillStyle='#24434c';ctx.fillRect(0,0,256,52);ctx.strokeStyle='#dca87c';ctx.lineWidth=4;ctx.strokeRect(2,2,252,48);ctx.font='bold 28px sans-serif';ctx.fillStyle='#ffeacf';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,27,226);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(width,.32),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,.035,z);scene.add(m);labels.push(m);
 }
 for(let i=0;i<(yacht?14:10);i++){const n=yacht?14:10;box(i%2?0xc0916b:0xd2a37f,-w/2+(i+.5)*w/n,-.115,0,w/n-.009,.22,d);}
 // Cutaway hull: lowered near edge, with taller porthole walls port and starboard.
 const sides=[new T.Group(),new T.Group()];g.add(...sides);
 for(const [i,s] of [-1,1].entries()){
  const side=sides[i]!;part(side,cream,s*w/2,.61,0,.16,1.32,d);part(side,navy,s*w/2,.12,0,.17,.22,d);
  for(let z=-d/2+.72;z<d/2-.4;z+=1.37){part(side,cream,s*w/2,1.69,z,.16,.81,1.33);const port=part(side,navy,s*(w/2-.087),1.67,z,.046,.49,.49,'tire');port.rotation.z=Math.PI/2;const glass=part(side,0x77bdc5,s*(w/2-.117),1.67,z,.038,.38,.38,'tire');glass.rotation.z=Math.PI/2;}
 }
 box(cream,0,.45,-d/2,w,.92,.16);box(cream,0,.18,d/2,w,.36,.16);
 const spawn={x:yacht?-1.35:.5,z:d/2-.67};
 const door=yacht&&floor===1?null:{...spawn};
 const stairs=yacht?{x:-1.36,z:-d/2+.73}:null;
 if(door){box(navy,door.x,.023,door.z,1.13,.038,.70);label('TIMÓN',door.x,door.z+.18,1.06);}
 if(stairs){for(let i=0;i<4;i++)box(i%2?cream:wood,stairs.x,.12+i*.145,-d/2+.06+i*.13,1.04,.26+i*.29,.20);label(floor===0?'SUBIR ↑':'BAJAR ↓',stairs.x,stairs.z+.27,1.23);}
 const bed=(x:number,z:number,index:number)=>{
  const col=[0x6186a4,0x699488,0xba795f][index%3]!;
  box(wood,x,.21,z,1.08,.43,1.62,true);box(cream,x,.49,z,1.07,.18,1.60);box(col,x,.60,z+.18,1.075,.07,1.12);box(cream,x,.62,z-.59,.73,.16,.33);box(navy,x,.57,z-.83,1.10,.63,.12);
  box(wood,x+.75,.34,z-.52,.39,.68,.52,true);part(g,0xffca82,x+.75,.79,z-.49,.18,.24,.17,'cone');
 };
 const kitchen=(x:number,z:number,s:number)=>{
  for(const a of [-.54,0,.54]){box(teal,x,.46,z+a,.55,.92,.54,true);box(cream,x,.964,z+a,.57,.08,.55);box(metal,x-s*.29,.77,z+a,.035,.042,.24);}
  box(0x7797a0,x,1.015,z,.40,.023,.39);box(metal,x+s*.15,1.11,z,.052,.20,.052);
  box(ink,x,1.017,z-.54,.41,.024,.4);for(const a of [-.09,.10])for(const b of [-.10,.10])part(g,0x5b6370,x+a,1.039,z-.54+b,.075,.016,.075,'tire');
  box(0xd1d8db,x,.80,z+.99,.55,1.6,.33,true);box(ink,x-s*.291,1.13,z+.98,.032,.20,.027);
 };
 const sofa=(x:number,z:number,s:number)=>{
  box(0xdabab0,x+s*.18,.37,z,.68,.45,1.65,true);box(navy,x+s*.44,.68,z,.21,.84,1.65);box(teal,x+s*.15,.66,z-.30,.54,.16,.68);box(teal,x+s*.15,.66,z+.40,.54,.16,.68);
  box(cream,x+s*.25,.80,z-.57,.31,.25,.32).rotation.x=.15;
 };
 if(!yacht){
  sofa(-.98,-.47,-1);kitchen(1.33,-.62,1);
  box(0xbb7766,.03,.012,.54,1.28,.024,1.40);label('BOTE COSTERO',.03,1.03,1.40);
  box(wood,-1.11,.36,1.28,.54,.72,.49,true);part(g,0x70a272,-1.11,.86,1.28,.31,.36,.29,'ico');
 }else if(floor===0){
  for(const [i,z] of [-3.18,-.26,2.66].entries()){
   bed(1.17,z-.54,i);
   label(`CAMAROTE 0${i+1}`,-.63,z+.24,1.42);
   if(i<2)box(cream,1.25,.77,z+1.47,2.00,1.54,.14,true);
   // Doorway between the two short dividers, clear for the player.
   for(const off of [-1.37,1.37])box(cream,.27,.76,z+off,.15,1.52,.35,true);
  }
 }else{
  kitchen(1.89,-3.14,1);label('COCINA 01',.88,-3.30,1.35);
  kitchen(-1.89,2.83,-1);label('COCINA 02',-1.0,3.10,1.36);
  box(0xbb7766,.18,.013,-.08,2.75,.026,2.32);label('SALA',-.26,-.72,1.12);
  sofa(1.42,-.22,1);sofa(-1.55,-.10,-1);
  box(wood,.13,.44,.20,.74,.15,.94,true);for(const s of [-1,1])box(ink,.13+s*.23,.20,.20,.09,.40,.65);box(cream,.14,.537,.16,.39,.038,.28);
  box(wood,1.32,.46,3.43,.78,.16,1.42,true);box(navy,1.32,.22,3.43,.26,.44,.86);
  box(wood,-.47,.32,-3.61,.54,.62,.54,true);part(g,0x6e9f73,-.47,.88,-3.61,.43,.57,.43,'ico');
 }
 const valid=(x:number,z:number,r=.32)=>Math.abs(x)<w/2-r&&Math.abs(z)<d/2-r&&!solids.some(a=>Math.abs(x-a.x)<a.w/2+r&&Math.abs(z-a.z)<a.d/2+r);
 const scale=2;
 g.scale.setScalar(scale);hull.scale.setScalar(scale);hull.position.y*=scale;
 for(const m of labels){m.position.multiplyScalar(scale);m.scale.setScalar(scale);}
 const expand=<P extends {x:number;z:number}|null>(p:P)=>p?{x:p.x*scale,z:p.z*scale}:null;
 return {scene,valid:(x:number,z:number,r=.32)=>valid(x/scale,z/scale,r/scale),counter:null,door:expand(door),stairs:expand(stairs),spawn:expand(spawn)!,view:(x:number,z:number)=>{sides[0]!.visible=x/scale>-w/2+.48;sides[1]!.visible=x/scale<w/2-.48;for(const m of labels)m.rotation.z=z<m.position.z?Math.PI:0;},dispose:()=>{water.geometry.dispose();water.material.dispose();hull.geometry.dispose();hull.material.dispose();for(const m of labels){m.geometry.dispose();m.material.map?.dispose();m.material.dispose();}}};
}
export type Cabin=ReturnType<typeof makeCabin>;
