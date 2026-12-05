export const pets = ['Perro','Gato','Loro','Conejo','Zorro','Mapache','Tortuga','Pato','Gallina','Hámster','Erizo','Cabra','Oveja','Cerdito','Mono','Pingüino','Lechuza','Nutria','Capibara','Iguana'];
export const petColors = [0xc7884d,0x717e9b,0xfa5a42,0xf4dfd6,0xd66533,0x848188,0x789446,0xf5d150,0xf3ece1,0xe4aa81,0x8c614b,0xc0a88d,0xece1ca,0xffa7ab,0x845239,0x293a50,0xaa795d,0x955937,0xc59266,0x84b168];
export type Look = 'Hombre'|'Mujer';
export type Config={ look: Look; look2: Look; admin: boolean; pet: number; split: boolean };
export const initial:Config={look:'Hombre',look2:'Mujer',admin:false,pet:0,split:false};
export type Kind='ropa'|'barbería'|'autos'|'motos'|'deportivos'|'gimnasio'|'casa'|'muelle'|'armas';
export type Place={id:string; kind:Kind; name:string; price:number; tier?:string; x:number; z:number; color:number};
export const labels:Record<Kind,string>={ropa:'Ropa',barbería:'Barbería',autos:'Autos',motos:'Motos',deportivos:'Deportivos',gimnasio:'Gimnasio',casa:'Propiedad',muelle:'Marina',armas:'Armería'};
export const actions:Record<Kind,string>={ropa:'Comprar otro atuendo',barbería:'Cambiar de peinado',autos:'Comprar auto',motos:'Comprar moto',deportivos:'Comprar superdeportivo',gimnasio:'Entrenar resistencia',casa:'Comprar propiedad',muelle:'Alquilar un yate',armas:'Comprar pistola de agua'};
export const shops:Place[]=[
 {id:'ropa',kind:'ropa',name:'Distrito Textil',price:180,x:24,z:18,color:0xf4827b},
 {id:'barberia',kind:'barbería',name:'La Navaja',price:120,x:24,z:-19,color:0xf3c267},
 {id:'autos',kind:'autos',name:'Costa Motors',price:5600,x:-23,z:18,color:0x65c5bb},
 {id:'motos',kind:'motos',name:'Dos Ruedas',price:1800,x:-26,z:-19,color:0xe68f66},
 {id:'gym',kind:'gimnasio',name:'Hierro & Mar',price:240,x:16,z:-41,color:0x87b99e},
 {id:'sport',kind:'deportivos',name:'Vértice GT',price:24000,x:52,z:18,color:0xa997d0},
 {id:'agua',kind:'armas',name:'Punto de Agua',price:250,x:52,z:-19,color:0x6faacb},
 {id:'muelle',kind:'muelle',name:'Marina Poniente',price:450,x:-5,z:90,color:0x55c3be},
];
export const money=(n:number)=> n===Infinity?'∞':n.toLocaleString('es-MX',{style:'currency',currency:'USD',maximumFractionDigits:0});
export const gearLimits = [20,80,180] as const;
export type Gear = 1|2|3;
export type Hud={x:number;z:number;yaw:number;cash:number;speed:number;near:string;region:string;driving:boolean;gear:Gear|null;notice:string};
export type OpenShop={place:Place;player:number;owned:boolean;cash:number};

export function getPads():Gamepad[]{try{return Array.from(navigator.getGamepads?.()??[]).filter((pad):pad is Gamepad=>Boolean(pad?.connected));}catch{return [];}}
