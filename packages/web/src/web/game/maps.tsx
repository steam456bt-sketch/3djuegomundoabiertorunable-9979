import {useMemo,useState} from 'react';
import {MapPin,Navigation} from 'lucide-react';
import type {Hud,Kind,Place} from './data';
import {labels,money} from './data';
import type {MapContent} from './engine';
import {bounds,xs,zs,districts} from './world';
import {bridge,routeProgress} from './bridge';
import {faro,lake,dock,hotelPlace} from './faro';
import {fields,runwayX} from './airfields';
import {trails} from './mountains';
const kinds=Object.entries(labels);
const fmt=(n:number)=>n.toFixed(0);
const entrance={x:bridge.x,z:bridge.start,name:'Entrada al Puente del Pacífico'};
function Geography({data,simple=false}:{data:MapContent;simple?:boolean}){
 return <>
  <rect x={bounds.left} y={bounds.north} width={bounds.right-bounds.left} height={bounds.shore-bounds.north} fill={simple?'#514955':'#53515b'}/>
  <rect x={bounds.left} y={69} width={bounds.right-bounds.left} height={19} fill="#9c7e70"/>
  {zs.map(z=><line key={z} x1={bounds.left} x2={bounds.right} y1={z} y2={z} stroke="#96898c" strokeWidth={simple?10:9}/>)}
  {xs.map(x=><line key={x} y1={-616} y2={76} x1={x} x2={x} stroke="#96898c" strokeWidth={simple?10:9}/>)}
  {trails.map((path,i)=><polyline key={i} points={path.filter((_,j)=>j%3===0).map(p=>`${p.x},${p.z}`).join(' ')} fill="none" stroke="#d8b48e" strokeWidth={simple?2.6:5} strokeLinejoin="round"/>)}
  {fields.map(a=><g key={a.id}><rect x={a.left} y={a.top} width={472-a.left} height={a.bottom-a.top} fill="#657a80"/><rect x={runwayX-20} y={a.north} width={40} height={a.south-a.north} fill="#343d53"/><line x1={runwayX} x2={runwayX} y1={a.north+9} y2={a.south-9} stroke="#b9e2df" strokeWidth="1.4" strokeDasharray="5 5"/></g>)}
  {data.buildings.map((r,i)=><rect key={i} x={r.x-r.w/2} y={r.z-r.d/2} width={r.w} height={r.d} fill={r.h>12?'#c9aaa1':'#837587'} />)}
  <rect x={-12} y={87} width={15} height={21} fill="#bda08b"/>
  <rect x={bridge.x-bridge.half} y={bridge.approach} width={bridge.half*2} height={bridge.end+14-bridge.approach} fill="#ae4e38"/>
  <rect x={faro.left} y={faro.start} width={faro.right-faro.left} height={faro.end-faro.start} fill="#8b8886"/>
  {faro.xs.map(x=><line key={`faro-${x}`} x1={x} x2={x} y1={faro.start} y2={faro.end} stroke="#4f5260" strokeWidth="14"/>)}
  {faro.zs.map(z=><line key={`faro-${z}`} x1={faro.left} x2={faro.right} y1={z} y2={z} stroke="#4f5260" strokeWidth="14"/>)}
  <rect x={lake.x-27} y={lake.z-27} width={54} height={54} rx={6} fill="#8ea354"/>
  <ellipse cx={lake.x} cy={lake.z} rx={lake.w/2} ry={lake.d/2} fill="#4c96a0"/>
  <rect x={dock.x-dock.w/2} y={dock.z-dock.d/2} width={dock.w} height={dock.d} fill="#d5aa82"/>
  {data.buildings.filter(r=>r.z>=faro.start).map((r,i)=><rect key={`farob-${i}`} x={r.x-r.w/2} y={r.z-r.d/2} width={r.w} height={r.d} fill={r.h>60?'#83c1d7':'#afaaa8'}/>)}
  <line x1={bridge.x} x2={bridge.x} y1={bridge.approach} y2={bridge.end+14} stroke="#eed39e" strokeWidth="1.15"/>
 </>;
}
export function MiniMap({data,hud}:{data:MapContent;hud:Hud}){
 const step=60,x=hud.x-step,z=hud.z-step,w=step*2;
 const local=useMemo(()=>({places:[],buildings:data.buildings.filter(r=>Math.abs(r.x-hud.x)<89&&Math.abs(r.z-hud.z)<89)}),[data,hud.x,hud.z]);
 return <div className="hud-map"><svg viewBox={`${x} ${z} ${w} ${w-10}`} aria-hidden="true" style={{background:'#305561'}} preserveAspectRatio="xMidYMid slice">
  <Geography data={local} simple/>
  {data.places.filter(p=>p.tier!=='Cabaña oculta'&&Math.abs(p.x-hud.x)<65&&Math.abs(p.z-hud.z)<65).map(p=><circle key={p.id} cx={p.x} cy={p.z} r={2.28} fill={p.kind==='casa'?'#f6ce92':p.kind==='aeropuerto'?'#72e4f2':'#ffa386'}/>) }
  <path d="M0 -6 L4.3 4 L0 2.7 L-4.3 4 Z" transform={`translate(${hud.x} ${hud.z}) rotate(${180-hud.yaw*180/Math.PI})`} fill="#ff8a70" stroke="#fff0d7" strokeWidth=".9"/>
 </svg><small>{hud.region}</small></div>;
}
export function Atlas({data,hud,onWaypoint}:{data:MapContent;hud:Hud[];onWaypoint:(p:Pick<Place,'x'|'z'|'name'>)=>void}){
 const [showFaro,setShowFaro]=useState((hud[0]?.z??0)>=faro.start);
 const [filter,setFilter]=useState<Kind|'all'>('all'),[id,setId]=useState('');
 const list=useMemo(()=>data.places.filter(p=>p.tier!=='Cabaña oculta'&&(filter==='all'||p.kind===filter)).sort((a,b)=>Number(a.kind==='casa')-Number(b.kind==='casa')||Math.hypot(a.x-(hud[0]?.x??0),a.z-(hud[0]?.z??0))-Math.hypot(b.x-(hud[0]?.x??0),b.z-(hud[0]?.z??0))),[data,filter,hud]);
 const chosen=list.find(p=>p.id===id);const h=hud[0];
 return <div className="map-layout">
  <div className="atlas-views"><div className="atlas-tabs"><button className="secondary-button" aria-pressed={!showFaro} onClick={()=>setShowFaro(false)}>Ciudad 1</button><button className="secondary-button" aria-pressed={showFaro} onClick={()=>setShowFaro(true)}>Ciudad del Faro</button></div>
  {showFaro?<><svg className="atlas-svg" viewBox={`${faro.left-15} ${faro.start-18} ${490-faro.left+15} ${faro.end-faro.start+38}`} aria-label="Plano de Ciudad del Faro"><Geography data={data}/>
   {list.filter(p=>p.z>=faro.start).map(p=><circle key={p.id} fill={p.id===id?'#fff3d7':p.id===hotelPlace.id||p.kind==='aeropuerto'?'#92deed':'#ff917b'} cx={p.x} cy={p.z} r={p.id===id?7:4.1} onClick={()=>setId(p.id)} className="atlas-point"><title>{p.name}</title></circle>)}
   {hud.filter(p=>p.z>=faro.start).map((p,i)=><circle key={i} cx={p.x} cy={p.z} r={4.7} fill="#c9eaa6" stroke="#252735" strokeWidth="1.5"/>)}
   <text x={lake.x} y={lake.z+4} textAnchor="middle" fontSize="6.4" fill="#fff1d9">PARQUE CENTRAL</text>
  </svg><button className="secondary-button" onClick={()=>onWaypoint({x:dock.x,z:dock.z-4,name:'Muelle del Parque Central'})}><Navigation size={13}/> Marcar muelle</button></>:<svg className="atlas-svg" viewBox="-520 -1120 1040 1706" aria-label="Plano de la ciudad y la costa">
   <Geography data={data}/>{districts.filter(d=>d.z<240).map(d=><text key={d.name} x={d.x} y={d.z} stroke="#4a3e50" strokeWidth={6} paintOrder="stroke" fill="#f1d6bd" textAnchor="middle" fontSize="18" fontFamily="IBM Plex Mono,monospace">{d.name}</text>)}
   {list.map(p=><circle key={p.id} fill={p.id===id?'#fff3d7':p.kind==='casa'?'#e6bd96':p.kind==='aeropuerto'?'#72d8eb':'#ff917b'} stroke={p.id===id?'#f17660':'none'} strokeWidth="3" r={p.id===id?12:p.kind==='casa'?3.4:6} onClick={()=>setId(p.id)} cx={p.x} cy={p.z} className="atlas-point"><title>{p.name}</title></circle>)}
   {hud.filter(p=>p.z<580).map((p,i)=><circle key={i} cx={p.x} cy={p.z} r={9} fill={i?'#a7c6fb':'#b9e7ad'} stroke="#252735" strokeWidth="3"/>)}
   <circle cx={bridge.x} cy={bridge.start} r={11} fill="#f18d69" stroke="#f9d7ba" strokeWidth="3"><title>Puente del Pacífico</title></circle>
   <text x="-48" y="180" textAnchor="middle" fontSize="23" fill="#b9c4cb" fontFamily="IBM Plex Mono,monospace" letterSpacing="6">MAR ABIERTO</text>
  </svg>}
  <div className="atlas-route"><div><b>Puente del Pacífico</b><span>250 km · ≈5 min a 300 km/h</span></div>
   <div className="atlas-route-track" role="img" aria-label={h?.routeKm!==undefined?`Kilómetro ${Math.floor(routeProgress(h.z))} de 250`:'Ruta: kilómetro 0 en la costa a kilómetro 250 en la Ciudad del Faro'}>{hud.filter(p=>p.routeKm!==undefined).map((p,i)=><i key={i} style={{left:`${routeProgress(p.z)/bridge.km*100}%`}}/>)}</div>
   <div><small>Costa · KM 0</small><small>Ciudad del Faro · KM 250</small></div>
   <button className="secondary-button" onClick={()=>onWaypoint(entrance)}><Navigation size={13}/> Marcar entrada</button>
  </div></div>
  <div className="map-sidebar"><h3>Lugares de interés</h3><label className="sr-only" htmlFor="map-kind">Categoría</label><select id="map-kind" value={filter} onChange={(e)=>{setFilter(e.target.value as Kind|'all');setId('')}}><option value="all">Todas las categorías</option>{kinds.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  <div className="map-list">{list.map(p=><button className={p.id===id?'active':''} key={p.id} onClick={()=>{setId(p.id);setShowFaro(p.z>=faro.start)}}><span>{p.name} <small>{p.tier??labels[p.kind]}</small></span><small>{h?`${fmt(Math.hypot(p.x-h.x,p.z-h.z))} m`:''}</small></button>)}</div>
  {chosen?<><p className="maps-note"><MapPin size={12} style={{display:'inline'}}/> {chosen.name}{chosen.price>0?` · ${money(chosen.price)}`:''}</p><button className="solid-button" onClick={()=>onWaypoint(chosen)}><Navigation/> Marcar destino</button></>:<p className="maps-note">Elige un lugar para marcar el destino.</p>}
  </div></div>;
}
