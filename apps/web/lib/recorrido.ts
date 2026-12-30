import { propiedadesDemostracion, type PropiedadCatalogo } from "./datos-demostracion.ts";

export const perfiles = ["Comprador","Propietario","Asesor","Operaciones","Superadmin","Finanzas"] as const;
export type Perfil = typeof perfiles[number];
export type Casa = PropiedadCatalogo & { estado:string; autor:string };
export type Caso = { id:string; casa:string; mensajes:string[]; fecha:string; paso:number; monto?:number; recibo?:string };
export type Datos = { casas:Casa[]; casos:Caso[] };
export const etapas = ["Consulta recibida","Visita solicitada","Visita confirmada","Visita realizada","Cierre propuesto","Cierre validado","Comisión aprobada","Liquidada"];
export const inicial = ():Datos => ({
 casas:[...propiedadesDemostracion.map(p=>({...p,estado:"Publicada",autor:"Ana Reyes"})),
 {...propiedadesDemostracion[0],id:"local-pinos",slug:"local-pinos",titulo:"Villa Los Pinos",estado:"En revisión",autor:"Ana Reyes"}],
 casos: [0,1,2].map((i)=>({id:"caso-"+i,casa:propiedadesDemostracion[i].id,mensajes:["Sofía · ¿Podemos coordinar una visita?"],fecha:new Date(Date.now()+86400000).toISOString().slice(0,16),paso:[1,5,0][i],monto:i===1?5450000:undefined}))
});
export const clave="casa-hn-recorrido-v1";
export function leer():Datos {return JSON.parse(localStorage.getItem(clave)||"null") ?? inicial()}
export function guardar(d:Datos){localStorage.setItem(clave,JSON.stringify(d))}
export function consultar(d:Datos,casa:string,texto:string,fecha=""){
 if(!d.casas.some(c=>c.id===casa&&c.estado==="Publicada"))throw Error("La propiedad ya no está disponible.");
 d.casos.unshift({id:crypto.randomUUID(),casa,mensajes:["Sofía · "+texto],fecha,paso:fecha?1:0});
}
export function avanzar(c:Caso,rol:Perfil,valor=""){
 const responsable=["Comprador","Asesor","Asesor","Asesor","Operaciones","Finanzas","Finanzas"][c.paso];
 if(!responsable || (rol!==responsable && !(rol==="Superadmin"&&c.paso===4)))throw Error("Acción no disponible.");
 if(c.paso===0){if(!(Date.parse(valor)>Date.now()))throw Error("Elige una fecha futura.");c.fecha=valor}
 if(c.paso===3){if(!(Number(valor)>0&&Number(valor)<=1e10))throw Error("Revisa el importe.");c.monto=Number(valor)}
 if(c.paso===6){if(!valor.trim())throw Error("Indica la referencia.");c.recibo=valor.trim()}
 c.paso++;
}
export function reparto(monto:number){
 const total=Math.round(monto*5), parte=Math.round(total*.30);
 return {total:total/100,casa:(total-2*parte)/100,parte:parte/100};
}
