export const bridge={x:76,start:88,end:25088,approach:78,rampEnd:180,half:10.5,arrival:366,meters:25000,km:250} as const;
export const routeProgress=(z:number)=>Math.max(0,Math.min(bridge.km,(z-bridge.start)*bridge.km/bridge.meters));
export const onRoute=(x:number,z:number)=>Math.abs(x-bridge.x)<bridge.half+.6&&z>=bridge.approach&&z<=bridge.end+12;
export const atIsland=(x:number,z:number)=>x>=-105&&x<=264&&z>=bridge.end+10&&z<=bridge.end+bridge.arrival;
export const deckY=(z:number)=>.15+Math.max(0,Math.min(1,(z-bridge.approach)/(bridge.rampEnd-bridge.approach)))*12;
export function routeLand(x:number,z:number,r:number){
 return (Math.abs(x-bridge.x)+r<bridge.half&&z>=bridge.approach&&z<=bridge.end+14)||
  (x-r>=-105&&x+r<=264&&z>=bridge.end+10&&z+r<bridge.end+bridge.arrival);
}
type Add=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,rx?:number,ry?:number,rz?:number,key?:'box'|'cone'|'ico'|'spark')=>void;
type Sign=(x:number,y:number,z:number,label:string,c:number,heading?:number)=>void;
export function buildBridge(add:Add,sign:Sign){
 const red=0xbb3b24,light=0xf56842,shade=0x823128,road=0x414956,walk=0x8d5148,paint=0xf1d8a7;
 const {x,start,end,approach,rampEnd,half,arrival}=bridge;
 const line=(px:number,y:number,z:number,yy:number,zz:number,w:number,c:number)=>add(px,(y+yy)/2,(z+zz)/2,w,w,Math.hypot(zz-z,yy-y),c,-Math.atan2(yy-y,zz-z));
 const roadStrip=(px:number,w:number,h:number,color:number,a:number,b:number,offset=0)=>{
  const ya=deckY(a)+offset,yb=deckY(b)+offset;
  add(px,(ya+yb)/2-h/2,(a+b)/2,w,h,Math.hypot(b-a,yb-ya)+.02,color,-Math.atan2(yb-ya,b-a));
 };
 const finish=end+12;
 const buildDeck=(a:number,b:number)=>{
  roadStrip(x,half*2,.54,road,a,b);
  for(const side of [-1,1]){
   const edge=x+side*(half-.08);
   roadStrip(x+side*9.6,1.65,.17,walk,a,b,.09);
   roadStrip(x+side*8.6,.11,.019,paint,a,b,.021);
   roadStrip(edge,.24,.21,light,a,b,1.4);
   roadStrip(edge,.18,.13,red,a,b,.84);
   roadStrip(edge,.33,.28,red,a,b,-.58);
   roadStrip(edge,.27,.24,shade,a,b,-2.92);
   for(let z=a;z<b-.2;z+=7){
    const next=Math.min(z+7,b),yy=deckY(z);
    add(edge,yy+.73,z,.16,1.48,.16,red);
    line(edge,yy-.50,z,deckY(next)-2.7,next,.18,red);
    line(edge,yy-2.7,z,deckY(next)-.50,next,.15,light);
   }
  }
  for(let z=a+2;z<b-3;z+=12)roadStrip(x,.17,.025,paint,z,z+4.6,.024);
 };
 buildDeck(approach,rampEnd);
 const span=250,towerStart=rampEnd+52;
 for(let z=rampEnd;z<finish;z+=50)buildDeck(z,Math.min(z+50,finish));
 const tower=(z:number)=>{
  const y=deckY(z);
  for(const s of [-1,1]){
   const px=x+s*11.1;
   add(px,2.8,z,5,9,8,0x877772);add(px,(y+45)/2,z,2.35,y+45,3.5,red);
   add(px-s*.72,(y+45)/2,z,.40,y+45,3.75,light);add(px,y+45,z,2.83,1.4,3.99,shade);
   add(px,y+46,z,.34,.25,.35,0xffb674,0,0,0,'spark');
  }
  for(const [level,h] of [[-4,2.1],[13,2.4],[25,2.65],[36,2.7],[44,1.6]]){
   add(x,y+level!,z,23.5,h!,2.6,red);add(x,y+level!+h!*.28,z-1.37,22,.34,.24,light);
  }
 };
 for(let peak=towerStart;peak<end-60;peak+=span)tower(peak);
 const lastTower=towerStart+Math.floor((end-61-towerStart)/span)*span;
 const cableY=(z:number)=>{
  if(z<towerStart)return deckY(z)+4+41*((z-rampEnd)/(towerStart-rampEnd))**2;
  if(z>lastTower)return deckY(z)+4+41*((finish-z)/(finish-lastTower))**2;
  const t=((z-towerStart)%span)/span;return deckY(z)+5+40*(2*t-1)**2;
 };
 for(let z=rampEnd;z<finish;){
  // Split exactly at each peak so each cable meets its tower.
  const nextPeak=z<towerStart?towerStart:towerStart+(Math.floor((z-towerStart)/span)+1)*span;
  const next=Math.min(z+10,nextPeak,finish),y=cableY(z);
  for(const s of [-1,1]){const px=x+s*10.96;line(px,y,z,cableY(next),next,.49,light);add(px,(deckY(z)+y)/2,z,.10,y-deckY(z),.10,red);}
  z=next;
 }
 for(let z=205;z<end;z+=83){
  for(const s of [-1,1]){const px=x+s*9.4,y=deckY(z);add(px,y+3.2,z,.12,6.4,.13,shade);add(px-s*.45,y+6.35,z,.94,.15,.24,shade);add(px-s*.8,y+6.27,z,.28,.14,.27,0xffd79a,0,0,0,'spark');}
 }
 for(const [z,label] of [[approach+25,'Puente del Pacífico · 250 km'],[end+20,'Ciudad del Faro · KM 250']] as const){
  const y=deckY(z);sign(x,y+7.3,z,label,0xf36f4d,Math.PI);for(const s of [-1,1])add(x+s*9.65,y+3.8,z,.25,7.6,.31,red);
  add(x,y+6.5,z,19.5,.24,.28,red);
 }
}
