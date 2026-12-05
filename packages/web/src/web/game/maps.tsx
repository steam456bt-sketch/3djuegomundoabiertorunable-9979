import {useMemo,useState} from 'react';
import {MapPin,Navigation} from 'lucide-react';
import type {Hud,Kind,Place} from './data';
import {labels,money} from './data';
import type {MapContent} from './engine';
import {bounds,xs,zs,districts} from './world';
import {bridge,bridgeEnd} from './bridge';
import {trails} from './mountains';
const kinds=Object.entries(labels);
const fmt=(n:number)=>n.toFixed(0);
function Geography({data,simple=false}:{data:MapContent;simple?:boolean}){
 return <>
  <rect x={bounds.left} y={bounds.north} width={bounds.right-bounds.left} height={bounds.shore-bounds.north} fill={simple?'#514955':'#53515b'}/>
  <rect x={bounds.left} y={69} width={bounds.right-bounds.left} height={19} fill="#9c7e70"/>
  {zs.map(z=><line key={z} x1={bounds.left} x2={bounds.right} y1={z} y2={z} stroke="#96898c" strokeWidth={simple?10:9}/>)}
  {xs.map(x=><line key={x} y1={-616} y2={76} x1={x} x2={x} stroke="#96898c" strokeWidth={simple?10:9}/>)}
  {trails.map((path,i)=><polyline key={i} points={path.filter((_,j)=>j%3===0).map(p=>`${p.x},${p.z}`).join(' ')} fill="none" stroke="#d8b48e" strokeWidth={simple?2.6:5} strokeLinejoin="round"/>)}
  {data.buildings.map((r,i)=><rect key={i} x={r.x-r.w/2} y={r.z-r.d/2} width={r.w} height={r.d} fill={r.h>12?'#c9aaa1':'#837587'} />)}
  <line x1={bridge.x} x2={bridge.x} y1={bridge.approach} y2={bridgeEnd+120} stroke="#eb7059" strokeWidth={simple?14:13}/>
  <rect x={-12} y={87} width={15} height={21} fill="#bda08b"/>
 </>;
}
export function MiniMap({data,hud}:{data:MapContent;hud:Hud}){
 const step=60,x=hud.x-step,z=hud.z-step,w=step*2;
 const local=useMemo(()=>({places:[],buildings:data.buildings.filter(r=>Math.abs(r.x-hud.x)<89&&Math.abs(r.z-hud.z)<89)}),[data,hud.x,hud.z]);
 return <div className="hud-map"><svg viewBox={`${x} ${z} ${w} ${w-10}`} aria-hidden="true" style={{background:'#305561'}} preserveAspectRatio="xMidYMid slice">
  <Geography data={local} simple/>
  {data.places.filter(p=>Math.abs(p.x-hud.x)<65&&Math.abs(p.z-hud.z)<65).map(p=><circle key={p.id} cx={p.x} cy={p.z} r={2.28} fill={p.kind==='casa'?'#f6ce92':'#ffa386'}/>) }
  <path d="M0 -6 L4.3 4 L0 2.7 L-4.3 4 Z" transform={`translate(${hud.x} ${hud.z}) rotate(${180-hud.yaw*180/Math.PI})`} fill="#ff8a70" stroke="#fff0d7" strokeWidth=".9"/>
 </svg><small>{hud.region}</small></div>;
}
export function Atlas({data,hud,onWaypoint}:{data:MapContent;hud:Hud[];onWaypoint:(p:Place)=>void}){
 const [filter,setFilter]=useState<Kind|'all'>('all'),[id,setId]=useState('');
 const list=useMemo(()=>data.places.filter(p=>filter==='all'||p.kind===filter).sort((a,b)=>Number(a.kind==='casa')-Number(b.kind==='casa')||Math.hypot(a.x-(hud[0]?.x??0),a.z-(hud[0]?.z??0))-Math.hypot(b.x-(hud[0]?.x??0),b.z-(hud[0]?.z??0))),[data,filter,hud]);
 const chosen=list.find(p=>p.id===id);const h=hud[0];
 return <div className="map-layout">
  <svg className="atlas-svg" viewBox="-520 -973 1040 1226" aria-label="Plano de la ciudad y la costa">
   <Geography data={data}/>{districts.filter(d=>d.z<240).map(d=><text key={d.name} x={d.x} y={d.z} stroke="#4a3e50" strokeWidth={6} paintOrder="stroke" fill="#f1d6bd" textAnchor="middle" fontSize="18" fontFamily="IBM Plex Mono,monospace">{d.name}</text>)}
   {list.map(p=><circle key={p.id} fill={p.id===id?'#fff3d7':p.kind==='casa'?'#e6bd96':'#ff917b'} stroke={p.id===id?'#f17660':'none'} strokeWidth="3" r={p.id===id?12:p.kind==='casa'?3.4:6} onClick={()=>setId(p.id)} cx={p.x} cy={p.z} className="atlas-point"><title>{p.name}</title></circle>)}
   {hud.map((p,i)=><circle key={i} cx={p.x} cy={p.z} r={9} fill={i?'#a7c6fb':'#b9e7ad'} stroke="#252735" strokeWidth="3"/>)}
   <text x="105" y="157" fill="#ffd0b0" fontSize="16">Puente Rojo → 250 km</text>
   <text x="-175" y="180" textAnchor="middle" fontSize="23" fill="#b9c4cb" fontFamily="IBM Plex Mono,monospace" letterSpacing="6">MAR ABIERTO</text>
  </svg>
  <div className="map-sidebar"><h3>Lugares de interés</h3><label className="sr-only" htmlFor="map-kind">Categoría</label><select id="map-kind" value={filter} onChange={(e)=>{setFilter(e.target.value as Kind|'all');setId('')}}><option value="all">Todas las categorías</option>{kinds.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  <div className="map-list">{list.map(p=><button className={p.id===id?'active':''} key={p.id} onClick={()=>setId(p.id)}><span>{p.name} <small>{p.tier??labels[p.kind]}</small></span><small>{h?`${fmt(Math.hypot(p.x-h.x,p.z-h.z))} m`:''}</small></button>)}</div>
  {chosen?<><p className="maps-note"><MapPin size={12} style={{display:'inline'}}/> {chosen.name}{chosen.price>0?` · ${money(chosen.price)}`:''}</p><button className="solid-button" onClick={()=>onWaypoint(chosen)}><Navigation/> Marcar destino</button></>:<p className="maps-note">Elige un lugar para marcar el destino.</p>}
  </div></div>;
}
