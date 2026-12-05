import {useCallback,useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {ArrowRight,ChevronRight,ChevronUp,Compass,Gamepad2,House,Keyboard,Layers3,LoaderCircle,Map,MapPin,Pause,PawPrint,Play,Settings2,Sunset,UserRound,X} from 'lucide-react';
import {actions,menuFor,gearLimits,getPads,initial,labels,money,petColors,pets,type Config,type Hud,type OpenShop} from '../game/data';
import {createEngine,type Engine,type MapContent} from '../game/engine';
import {Atlas,MiniMap} from '../game/maps';
import {Preview} from '../game/previews';
import '../game/costa.css';

type Panel='config'|'controls'|'pause'|'shop'|'map'|'homes'|null;
const blank:MapContent={places:[],buildings:[]};
function saved():Config {try{const from=JSON.parse(localStorage.getItem('costa.config.v1')||'{}');return {...initial,...from,pet:Math.max(0,Math.min(pets.length-1,Number(from.pet)||0))}}catch{return initial}}
const formatT=(x:number)=>x===Infinity?'Dinero infinito':money(x);
function Modal({title,eyebrow,children,close,size=''}:{title:string;eyebrow:string;children:ReactNode;close:()=>void;size?:string}){
 const host=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const last=document.activeElement as HTMLElement|null;const dialog=host.current;dialog?.showModal();return()=>{dialog?.close();last?.focus({preventScroll:true})}},[]);
 return <dialog aria-label={title} ref={host} className={`modal ${size}`} onCancel={e=>{e.preventDefault();close()}}>
  <div className="modal-top"><div><div className="eyebrow"><i className="dash"/>{eyebrow}</div><h2>{title}</h2></div><button className="modal-close" aria-label="Cerrar" onClick={close}><X/></button></div>{children}
 </dialog>;
}
const controls=[['Moverse / acelerar y girar','W A S D','Stick izquierdo'],['Correr','Mayús (mantener)','LS / L3 (activar o desactivar)'],['Girar la cámara','Q / F o arrastrar','Stick derecho'],['Interactuar / subir / bajar','E','A'],['Entrar al interior de la embarcación','I','Y'],['Acelerar / retroceder','W / S','RT / LT'],['Bajar / subir marcha','Z / C','LB / RB'],['Disparo arcade','R','X'],['Puñetazo','G','B'],['Mapa y pausa','M / Esc','Vista / Menú']];
const p2=[['Moverse / conducir','↑ ↓ ← →'],['Correr','Mayús derecha'],['Girar cámara',', / .'],['Interactuar / subir / bajar','Enter'],['Interior de la embarcación','U'],['Bajar / subir marcha','J / K'],['Disparo arcade','/'],['Puñetazo','H']];
const shopDesc:Record<string,string>={ropa:'Renueva tu atuendo. Verás el cambio al salir de la tienda.', 'barbería':'Cambia el pelo y el color de tu personaje.', autos:'Compra una camioneta. Estará estacionada junto a la tienda.', motos:'Elige una moto. Se entregará estacionada frente al local.', deportivos:'Tu superdeportivo aparecerá frente al local.', gimnasio:'Aumenta tu velocidad al correr. La mejora se guarda en tu partida local.', casa:'Compra la propiedad para entrar desde el marcador de la puerta. Incluye sala, cocina, cama y ducha.', muelle:'Alquila una embarcación y arranca en primera. Acércate al muelle para bajar.', armas:'Compra o equipa uno de los cinco estilos arcade. Dispara con R o X del mando.', restaurante:'Elige algo de la carta. Comer o beber aumenta temporalmente tu velocidad a pie.'};
export default function Index(){
 const [config,setConfig]=useState<Config>(saved),[session,setSession]=useState<Config|null>(null),[panel,setPanel]=useState<Panel>(null),[backToPause,setBackToPause]=useState(false),[ready,setReady]=useState(false),[error,setError]=useState(''),[hud,setHud]=useState<Hud[]>([]),[map,setMap]=useState<MapContent>(blank),[shop,setShop]=useState<OpenShop|null>(null),[message,setMessage]=useState(''),[menuIndex,setMenuIndex]=useState(-1),[padCount,setPadCount]=useState(0);
 const connected=padCount>0;
 const stage=useRef<HTMLDivElement>(null),engine=useRef<Engine|null>(null),menuNodes=useRef<(HTMLButtonElement|null)[]>([]),state=useRef({session,panel,index:menuIndex,backToPause});
 state.current={session,panel,index:menuIndex,backToPause};
 useEffect(()=>{try{localStorage.setItem('costa.config.v1',JSON.stringify(config))}catch{}},[config]);
 const change=(value:Partial<Config>)=>setConfig(c=>({...c,...value}));
 const start=useCallback((c:Config)=>{setPanel(null);setReady(false);setError('');setHud([]);setSession({...c})},[]);
 const backMenu=useCallback(()=>{setPanel(null);setSession(null);setReady(false);setError('');setHud([]);setMap(blank);setMenuIndex(-1)},[]);
 const close=useCallback(()=>{const x=state.current;setPanel((x.panel==='controls'||x.panel==='map'||x.panel==='homes')&&x.backToPause?'pause':null);setBackToPause(false);setMessage('')},[]);
 const open=useCallback((p:Panel)=>{setBackToPause(state.current.panel==='pause');setPanel(p);setMessage('')},[]);
 useEffect(()=>{if(!session||!stage.current)return;let mounted=true;const id=requestAnimationFrame(()=>{if(!mounted||!stage.current)return;
  try{const e=createEngine(stage.current,session,{hud:setHud,map:setMap,error:setError,pause:()=>{if(!state.current.panel){engine.current?.setState('pause');setPanel('pause')}},openMap:()=>{if(!state.current.panel){engine.current?.setState('map');open('map')}},shop:s=>{engine.current?.setState('shop');setShop(s);setMessage('');setPanel('shop')}});engine.current=e;setReady(true)}catch(e){console.error(e);setError('Tu navegador no pudo iniciar WebGL 2. Activa la aceleración gráfica y vuelve a intentarlo.')}
 });return()=>{mounted=false;cancelAnimationFrame(id);engine.current?.destroy();engine.current=null}},[session,open]);
 useEffect(()=>{if(ready)engine.current?.setState(panel??'play')},[panel,ready]);
 useEffect(()=>{
  const handle=(e:KeyboardEvent)=>{const s=state.current;if(e.code==='Escape'&&s.panel){e.preventDefault();close();return}if((e.code==='KeyM')&&s.session&&!s.panel){e.preventDefault();open('map');return}
   if(!s.session&&!s.panel&&['ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();const next=s.index<0?0:(s.index+(e.code==='ArrowUp'?2:1))%3;setMenuIndex(next);menuNodes.current[next]?.focus()}else if(!s.session&&!s.panel&&e.code==='Enter'&&document.activeElement===document.body)menuNodes.current[Math.max(0,s.index)]?.click();};
  window.addEventListener('keydown',handle);
  let frame=0,prior:boolean[]=[],count=0,focus=-1,lastContext:Panel=null;
  const loop=()=>{frame=requestAnimationFrame(loop);const pads=getPads(),pad=pads[0];if(pads.length!==count){count=pads.length;setPadCount(count)}if(!pad){prior=[];return}const s=state.current,b=pad.buttons.map(a=>a.pressed),up=!!b[12]||(pad.axes[1]??0)<-.65,down=!!b[13]||(pad.axes[1]??0)>.65;b[20]=up;b[21]=down;const just=(i:number)=>b[i]&&!prior[i];if(lastContext!==s.panel){focus=-1;lastContext=s.panel}
   if(s.panel){if(just(1)||just(9))close();else if(just(20)||just(21)||just(14)||just(15)){const buttons=[...document.querySelectorAll<HTMLElement>('.modal button:not(:disabled), .modal select')];if(buttons.length){focus=(focus+(just(20)||just(14)?buttons.length-1:1))%buttons.length;buttons[Math.max(0,focus)]?.focus()}}else if(just(0)){const active=document.activeElement;if(focus<0&&s.panel==='shop'){(document.querySelector<HTMLButtonElement>('.modal .solid-button:not(:disabled)')??document.querySelector<HTMLButtonElement>('.modal .catalog-option:not(:disabled)'))?.click()}else if(focus<0&&s.panel==='pause')close();else if(active instanceof HTMLElement&&active.matches('.modal button:not(:disabled)'))active.click();}}
   else if(!s.session){if(just(20)||just(21)){const i=s.index<0?0:(s.index+(just(20)?2:1))%3;menuNodes.current[i]?.focus();setMenuIndex(i)}else if(just(0))menuNodes.current[Math.max(0,s.index)]?.click()}
   prior=b;
  };frame=requestAnimationFrame(loop);
  return()=>{window.removeEventListener('keydown',handle);cancelAnimationFrame(frame)};
 },[close,open]);
 const catalog=shop?menuFor(shop.place):undefined;
 const buy=(id?:string)=>{if(!shop)return;const response=engine.current?.purchase(shop,id);if(response)setMessage(response);else close()};
 const toggleRow=(title:string,desc:string,key:'admin'|'split'|'collisions')=><div className="switch-row"><span><b>{title}</b><small>{desc}</small></span><button className="switch" role="switch" aria-label={title} aria-checked={config[key]} onClick={()=>change({[key]:!config[key]})}/></div>;
 return <main className={`costa ${session?'game-shell':'cover'}`}>
 {!session?<>
  <div className="cover-art"/><div className="cover-shade"/><div className="cover-grain"/>
  <header className="topbar frame-width"><div className="wordmark" aria-label="Costa Libre"><i className="brand-symbol"><Sunset/></i><div className="brand-name">COSTA LIBRE<small>EXPLORA SIN LÍMITES</small></div></div><div className="top-meta"><span className="meta-dot"/>Juego local<span className="top-line"/><span className="game-build">V. 0.1</span></div></header>
  <section className="hero frame-width" aria-label="Menú principal">
   <div className="hero-inner"><div className="eyebrow"><span className="dash"/> Mundo abierto 3D</div><h1><span>COSTA</span><span>LIBRE</span></h1><p className="hero-summary">De las calles de Paseo del Sol a mar abierto. Recorre la costa a tu manera, solo o con un amigo.</p>
    <nav className="main-menu" aria-label="Opciones de juego">
     <button className="primary" data-pad={menuIndex===0} ref={e=>{menuNodes.current[0]=e}} onClick={()=>start(config)}><Play/><span>Jugar</span><ArrowRight/></button>
     <button data-pad={menuIndex===1} ref={e=>{menuNodes.current[1]=e}} onClick={()=>open('config')}><Settings2/><span>Configurar partida</span><ChevronRight/></button>
     <button data-pad={menuIndex===2} ref={e=>{menuNodes.current[2]=e}} onClick={()=>open('controls')}><Gamepad2/><span>Controles</span><ChevronRight/></button>
    </nav>
    <div className="config-summary"><UserRound/><span>{config.look}</span><PawPrint/><span>{pets[config.pet]}</span><span>{config.split?'2 jugadores':'1 jugador'}</span>{config.admin&&<span>Admin</span>}</div>
   </div>
   <div className="screen-index">01 / LA COSTA</div>
   <aside className="location-card"><div className="loc-icon"><MapPin/></div><div><small>PUNTO DE PARTIDA</small><strong>Paseo del Sol</strong><em>05 DISTRITOS / MAR ABIERTO</em></div></aside>
  </section>
  <footer className="footer frame-width"><div className="footer-controls"><span className="footer-control"><Keyboard/> Teclado y ratón</span><span className="footer-control"><Gamepad2/> {connected?'Mando conectado':'Mando Xbox'}</span><span className="footer-control"><Layers3/> Pantalla dividida</span></div><div className="footer-end"><kbd><ChevronUp/></kbd><kbd style={{rotate:'180deg'}}><ChevronUp/></kbd> Navegar <kbd>Enter</kbd> Seleccionar</div></footer>
 </>:<>
  <div className="stage" ref={stage}/>
  {!ready&&<div className="loading-world">{error?<><p>{error}</p><button className="secondary-button" onClick={backMenu}>Volver al menú</button></>:<><LoaderCircle size={26}/>Preparando la costa</>}</div>}
  {ready&&<div className={`panels ${session.split?'split':''}`}>
   {hud.map((h,i)=><section className="hud" key={i} aria-label={`Vista jugador ${i+1}`}>
    <div className="hud-top"><div className="hud-brand"><Sunset/><div><b>{session.split?`JUGADOR ${i+1}`:'COSTA LIBRE'}</b><small>{h.region}</small></div></div>{i===0&&<div className="game-tools"><button onClick={()=>open('map')}><Map/> Mapa <kbd>M</kbd></button><button onClick={()=>open('pause')}><Pause/> Pausa <kbd>Esc</kbd></button></div>}</div>
    <div className="game-wallet"><span className="hud-label">{session.admin?'Modo admin':'Efectivo'}</span><b>{money(h.cash)}</b></div>
    {!h.interior&&<MiniMap data={map} hud={h}/>}
    {(h.near||h.notice||h.cabin||h.running||h.bridgeKm!==undefined)&&<div className="play-hint">{h.notice&&<div className="notice">{h.notice}</div>}{h.bridgeKm!==undefined&&<div>Puente Rojo · {h.bridgeKm.toLocaleString('es',{minimumFractionDigits:2,maximumFractionDigits:2})} / 250 km</div>}{h.running&&<div>Carrera activada · LS</div>}{h.cabin&&(h.interior?<div>{h.cabin}</div>:<div><kbd>{i<padCount?'Y':i?'U':'I'}</kbd>{h.cabin}</div>)}{h.near&&<div><kbd>{i<padCount?'A':i?'Enter':'E'}</kbd>{h.near}</div>}</div>}
    {!h.driving&&!h.interior&&<button className="punch-button" onClick={()=>engine.current?.punch(i)}><kbd>{i<padCount?'B':i?'H':'G'}</kbd> Puñetazo</button>}
    {h.driving&&<div className="hud-speed">{h.gear!==null&&<div className="hud-gear"><strong>Marcha {h.gear}</strong><span>Máx. {gearLimits[h.gear-1]} km/h</span></div>}<b>{h.speed}</b><span className="hud-label">km/h</span></div>}
   </section>)}
  </div>}
  {ready&&error&&<div className="loading-world"><p>{error}</p><button className="secondary-button" onClick={backMenu}>Volver al menú</button></div>}
 </>}
 {panel==='config'&&<Modal title="Configurar partida" eyebrow="Antes de salir" close={close}>
  <div className="customize-top"><div className="custom-controls"><div className="config-grid">
   <div className="form-group"><h3>Jugador 1</h3><div className="choice-row">{(['Hombre','Mujer'] as const).map(l=><button className="choice" aria-pressed={config.look===l} key={l} onClick={()=>change({look:l})}>{l}</button>)}</div></div>
   {config.split&&<div className="form-group"><h3>Jugador 2</h3><div className="choice-row">{(['Hombre','Mujer'] as const).map(l=><button className="choice" aria-pressed={config.look2===l} key={l} onClick={()=>change({look2:l})}>{l}</button>)}</div></div>}
  </div>{toggleRow('Pantalla dividida','Dos jugadores, una pantalla horizontal.','split')}{toggleRow('Colisión con vehículos y NPCs','Impide atravesarlos al caminar o conducir.','collisions')}{toggleRow('Modo admin','Dinero infinito en esta partida.','admin')}</div><div className="model-card"><Preview look={config.look} petIndex={config.pet}/><span>{config.look} + {pets[config.pet]}</span></div></div>
  <div className="pets-section"><h3>Mascota · elige 1 de 20</h3><div className="pets-grid">{pets.map((name,i)=><button className="pet-choice" aria-pressed={config.pet===i} key={name} onClick={()=>change({pet:i})} style={{'--pet':`#${petColors[i]?.toString(16)}`} as CSSProperties}><i/>{name}</button>)}</div></div>
  <div className="modal-footer"><button className="secondary-button" onClick={close}>Guardar y volver</button><button className="solid-button" onClick={()=>start(config)}><Play/> Entrar al mundo</button></div>
 </Modal>}
 {panel==='controls'&&<Modal title="Controles" eyebrow="Guía de la costa" close={close}>
  <div className="columns"><div><h3><Keyboard size={15} style={{display:'inline',marginRight:5}}/>Teclado · J1</h3>{controls.map(([label,key])=><div className="control-row" key={label}><strong>{label}</strong><kbd>{key}</kbd></div>)}</div><div><h3><Gamepad2 size={15} style={{display:'inline',marginRight:5}}/>Mando Xbox</h3>{controls.map(([label,,key])=><div className="control-row" key={label}><strong>{label}</strong><kbd>{key}</kbd></div>)}</div></div>
  <p className="control-foot">Conecta el mando por USB o Bluetooth y pulsa un botón. Con dos mandos, se asignan por orden de conexión. Los dos jugadores también pueden compartir un teclado.</p>
  <p className="control-foot">Autos, motos, barcos, yates y motos acuáticas: arrancas en 1.ª. Las velocidades máximas son {gearLimits.map((limit,i)=>`${i+1}.ª: ${limit} km/h`).join(' · ')}.</p>
  <p className="control-foot">Para visitar una casa comprada, interactúa en el marcador de la entrada. Entra también a los comercios y camina al mostrador. Para salir, vuelve a la puerta.</p>
  <h3>Pantalla dividida · teclado J2</h3>{p2.map(([label,key])=><div className="control-row" key={label}><strong>{label}</strong><kbd>{key}</kbd></div>)}
  <div className="modal-footer"><button className="solid-button" onClick={close}>Entendido</button></div>
 </Modal>}
 {panel==='pause'&&<Modal title="En pausa" eyebrow="Costa Libre" close={close} size="narrow">
  <p>La ciudad te espera. Tu efectivo, propiedades y mejoras se guardan automáticamente en este navegador.</p>
  <div className="switch-row"><span><b>Colisión con vehículos y NPCs</b><small>Se aplica sin reiniciar la partida.</small></span><button role="switch" className="switch" aria-label="Colisión con vehículos y NPCs" aria-checked={config.collisions} onClick={()=>{engine.current?.setCollisions(!config.collisions);change({collisions:!config.collisions})}}/></div>
  <div className="main-menu" style={{width:'100%',marginTop:12}}><button className="primary" onClick={close}><Play/><span>Continuar</span><ArrowRight/></button><button onClick={()=>open('map')}><Map/><span>Mapa de la costa</span><ChevronRight/></button><button onClick={()=>open('controls')}><Gamepad2/><span>Controles</span><ChevronRight/></button><button onClick={()=>open('homes')}><House/><span>Mis propiedades</span><ChevronRight/></button><button onClick={backMenu}><Compass/><span>Volver al menú principal</span><ChevronRight/></button></div>
 </Modal>}
 {panel==='map'&&<Modal title="Mapa de la costa" eyebrow="Atlas de Costa Libre" close={close} size="wide"><Atlas data={map} hud={hud} onWaypoint={p=>{engine.current?.waypoint(p);setBackToPause(false);setPanel(null)}}/></Modal>}
 {panel==='homes'&&<Modal title="Propiedades" eyebrow="Tu patrimonio" close={close} size="narrow">
  {engine.current?.portfolio().map((places,i)=><section key={i} className="estate-list"><h3>Jugador {i+1}</h3>{places.length?<div className="map-list">{places.map(home=><button key={home.id} onClick={()=>{engine.current?.waypoint(home);setBackToPause(false);setPanel(null)}}><span>{home.name} <small>{home.tier}</small></span><MapPin size={13}/></button>)}</div>:<p>Aún no tienes propiedades. Busca el marcador dorado frente a una casa en venta.</p>}</section>)}
 </Modal>}
 {panel==='shop'&&shop&&<Modal title={shop.place.name} eyebrow={shop.place.tier??labels[shop.place.kind]} close={close} size="narrow">
  <p>{shopDesc[shop.place.kind]}</p><div className="shop-card">{!catalog&&<div className="shop-line"><span>{shop.owned?'Estado':'Precio'}</span><b>{shop.owned?'En propiedad':money(shop.place.price)}</b></div>}<div className="shop-line"><span>Efectivo del jugador {shop.player+1}</span><b>{formatT(shop.cash)}</b></div></div>
  {catalog&&<div className="shop-catalog" aria-label={shop.place.kind==='restaurante'?'Carta':'Catálogo'}>{catalog.map(item=>{const equipped=shop.equipped===item.id,owned=shop.gearOwned?.includes(item.id);return <button key={item.id} className="catalog-option" onClick={()=>buy(item.id)} disabled={equipped} style={{'--item':`#${item.color.toString(16).padStart(6,'0')}`} as CSSProperties}><i/><span><b>{item.name}</b><small>{item.detail}</small></span><strong>{equipped?'Equipada':owned?'Equipar':money(item.price)}</strong></button>})}</div>}
  {message&&<output className="warning">{message}</output>}<div className="modal-footer"><button className="secondary-button" onClick={close}>{shop.owned?'Cerrar':'Volver'}</button>{!shop.owned&&!catalog&&<button className="solid-button" onClick={()=>buy()}>{actions[shop.place.kind]} <ArrowRight/></button>}</div>
 </Modal>}
 </main>;
}
