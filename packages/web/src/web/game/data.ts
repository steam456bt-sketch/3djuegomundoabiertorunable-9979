export const pets = ['Perro','Gato','Loro','Conejo','Zorro','Mapache','Tortuga','Pato','Gallina','Hámster','Erizo','Cabra','Oveja','Cerdito','Mono','Pingüino','Lechuza','Nutria','Capibara','Iguana'];
export const petColors = [0xc7884d,0x717e9b,0xfa5a42,0xf4dfd6,0xd66533,0x848188,0x789446,0xf5d150,0xf3ece1,0xe4aa81,0x8c614b,0xc0a88d,0xece1ca,0xffa7ab,0x845239,0x293a50,0xaa795d,0x955937,0xc59266,0x84b168];
export type Look = 'Hombre'|'Mujer';
export type Config={ look: Look; look2: Look; admin: boolean; pet: number; split: boolean; collisions: boolean };
export const initial:Config={look:'Hombre',look2:'Mujer',admin:false,pet:0,split:false,collisions:true};
export type Kind='ropa'|'barbería'|'autos'|'motos'|'deportivos'|'gimnasio'|'casa'|'muelle'|'armas'|'restaurante'|'sendero'|'hotel'|'aeropuerto';
export type Place={id:string; kind:Kind; name:string; price:number; tier?:string; x:number; z:number; color:number};
export const labels:Record<Kind,string>={ropa:'Ropa',barbería:'Barbería',autos:'Autos',motos:'Motos',deportivos:'Deportivos',gimnasio:'Gimnasio',casa:'Propiedad',muelle:'Marina',armas:'Armería',restaurante:'Restaurante',sendero:'Senderismo',hotel:'Hotel',aeropuerto:'Aeropuerto'};
export const actions:Record<Kind,string>={ropa:'Comprar otro atuendo',barbería:'Cambiar de peinado',autos:'Comprar auto',motos:'Comprar moto',deportivos:'Comprar superdeportivo',gimnasio:'Entrenar resistencia',casa:'Comprar propiedad',muelle:'Alquilar un yate',armas:'Equipar',restaurante:'Pedir',sendero:'Visitar',hotel:'Entrar',aeropuerto:'Recepción'};
export const shops:Place[]=[
 {id:'ropa',kind:'ropa',name:'Distrito Textil',price:180,x:24,z:18,color:0xf4827b},
 {id:'barberia',kind:'barbería',name:'La Navaja',price:120,x:24,z:-19,color:0xf3c267},
 {id:'autos',kind:'autos',name:'Costa Motors',price:5600,x:-23,z:18,color:0x65c5bb},
 {id:'motos',kind:'motos',name:'Dos Ruedas',price:1800,x:-26,z:-19,color:0xe68f66},
 {id:'gym',kind:'gimnasio',name:'Hierro & Mar',price:240,x:16,z:-41,color:0x87b99e},
 {id:'sport',kind:'deportivos',name:'Vértice GT',price:24000,x:52,z:18,color:0xa997d0},
 {id:'agua',kind:'armas',name:'Punto de Impacto',price:250,x:52,z:-19,color:0x6faacb},
 {id:'brasa',kind:'restaurante',name:'Brasa del Mar',price:75,x:40,z:49,color:0xe28061},
 {id:'lima',kind:'restaurante',name:'Lima y Sal',price:55,x:-30,z:60,color:0x91bf8f},
 {id:'muelle',kind:'muelle',name:'Marina Poniente',price:450,x:-5,z:90,color:0x55c3be},
];
export const money=(n:number)=> n===Infinity?'∞':n.toLocaleString('es-MX',{style:'currency',currency:'USD',maximumFractionDigits:0});
export const gearLimits = [20,80,180,200,300] as const;
export type Gear = 1|2|3|4|5;
export type Hud={x:number;z:number;yaw:number;cash:number;speed:number;near:string;region:string;driving:boolean;gear:Gear|null;interior:boolean;notice:string;sprint?:boolean;routeKm?:number;exitBoat?:boolean;swimming?:boolean;wheelie?:boolean;gearMax?:number;first?:boolean;chutes?:number;gliding?:boolean;airAction?:'Y';flight?:{stage:string;altitude:number;route:string;guidance:string;canLand:boolean;manual:boolean}};
export type OpenShop={place:Place;player:number;owned:boolean;cash:number;equipped?:string;gearOwned?:string[];pilotLicense?:boolean;airTicket?:boolean;airParty?:boolean};

export function getPads():Gamepad[]{try{return Array.from(navigator.getGamepads?.()??[]).filter((pad):pad is Gamepad=>Boolean(pad?.connected));}catch{return [];}}

export type CatalogItem={id:string;name:string;detail:string;price:number;color:number;range?:number;rest?:number;count?:number};
export const catalogs:Partial<Record<Kind,CatalogItem[]>>={
 autos:[{id:'auto',name:'Camioneta Costa XL',detail:'Carrocería más ancha y larga',price:5600,color:0x65c5bb},{id:'limusina',name:'Limusina Aurora',detail:'Carrocería extendida y cinco ventanillas',price:12300,color:0x343c4e},{id:'trailer',name:'Tráiler Sierra',detail:'Tractocamión con caja de carga',price:18900,color:0xb67752}],
 armas:[
  {id:'chispa',name:'Chispa',detail:'Compacta · pulso dorado',price:250,color:0xffbf64,range:14,rest:.32,count:1},
  {id:'viento',name:'Viento',detail:'Ráfaga turquesa · tres destellos',price:490,color:0x64e9dd,range:20,rest:.42,count:3},
  {id:'coral',name:'Coral',detail:'Pulso rosa · abanico cercano',price:650,color:0xff80b1,range:10,rest:.58,count:5},
  {id:'cometa',name:'Cometa',detail:'Rayo violeta · alcance largo',price:990,color:0xb48aff,range:34,rest:.85,count:1},
  {id:'trueno',name:'Trueno',detail:'Onda azul · reacción de área',price:1200,color:0x71aeff,range:17,rest:1.02,count:7},
 ],
 deportivos:[{id:'sport',name:'Vértice GT',detail:'El deportivo clásico de Costa Cobalto',price:24000,color:0xf17b64},{id:'cuña',name:'Cuña Nocturna',detail:'Coupé negro retro · faros bajos y alerón',price:24000,color:0x13161b}],
 motos:[{id:'lima',name:'Lima 125',detail:'Scooter grafito con detalles verde lima',price:2100,color:0xc3d72b},{id:'cross',name:'Duna Cross',detail:'Guardabarros alto y llantas de tacos',price:1800,color:0xf19162},{id:'pista',name:'Flecha GT',detail:'Carenado deportivo y parabrisas',price:2450,color:0x77aacd},{id:'urbana',name:'Brisa Urbana',detail:'Asiento doble y faro redondo',price:1950,color:0x84c1a3}],
 muelle:[{id:'yate',name:'Yate Poniente',detail:'Dos pisos · 3 camarotes · 2 cocinas',price:450,color:0xeeb373},{id:'bote',name:'Bote Costero',detail:'Cabina amueblada',price:180,color:0x54aab3},{id:'jet-duna',name:'Duna Sprint',detail:'Moto acuática corta · asiento individual',price:140,color:0xff875f},{id:'jet-marea',name:'Marea Dúo',detail:'Moto acuática larga · asiento doble',price:190,color:0x59bfd5},{id:'jet-orca',name:'Orca X',detail:'Moto acuática ancha · casco doble',price:240,color:0x977ad6}],
 restaurante:[{id:'tacos',name:'Tacos de costa',detail:'Pescado y lima · 60 s de energía',price:75,color:0xf39855,rest:60},{id:'tazon',name:'Tazón tropical',detail:'Arroz, aguacate y mango · 90 s de energía',price:95,color:0x8bbb76,rest:90},{id:'jugo',name:'Agua de piña',detail:'Piña y hierbabuena · 35 s de energía',price:55,color:0xf3cd6d,rest:35}],
};
export const menuFor=(place:Place)=>place.id==='lima'?catalogs.restaurante?.slice(1):catalogs[place.kind];
