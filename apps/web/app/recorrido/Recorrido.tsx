"use client";
import Link from "next/link";
import {useState,useEffect} from "react";
import {perfiles,leer,guardar,consultar,avanzar,reparto,etapas,inicial,type Datos,type Perfil} from "@/lib/recorrido";

const moneda=(n:number)=>"HNL "+n.toLocaleString("es-HN",{maximumFractionDigits:2});
const nombres=["Sofía Cruz","Ana Reyes","Luis Paz","Elena Díaz","Diego López","Laura Flores"];
const acciones=["Solicitar visita","Confirmar visita","Registrar visita realizada","Proponer cierre","Validar cierre","Aprobar comisión","Registrar liquidación"];

export default function Recorrido({perfil}:{perfil?:string}){
 const [rol,cambiar]=useState<Perfil>(perfiles.find(p=>p===perfil)||"Comprador");
 const [datos,set]=useState<Datos>();
 const [aviso,decir]=useState("");
 useEffect(()=>{function cargar(){try{set(leer())}catch{decir("No se pudo abrir el almacenamiento local.")}}
 cargar();window.addEventListener("storage",cargar);return ()=>window.removeEventListener("storage",cargar)},[]);
 function editar(fn:(d:Datos)=>void){
 try{const d=leer();fn(d);guardar(d);set(d);decir("Cambios guardados en este navegador.");return true}
 catch(e){decir(e instanceof Error?e.message:"No se pudo guardar.");return false}
 }
 const comprador=rol==="Comprador", asesor=rol==="Asesor", admin=rol==="Superadmin", operaciones=rol==="Operaciones"||admin, finanzas=rol==="Finanzas";
 const casos=datos?.casos.filter(c=>admin||comprador||asesor||(finanzas?c.paso>=5:operaciones?c.paso>=4:false))||[];
 return <main className="recorrido">
 <header><Link href="/">⌂ Casa <b>HN</b></Link><Link href="/propiedades">Catálogo ↗</Link></header>
 <p className="ceja">Mi espacio · {nombres[perfiles.indexOf(rol)]}</p><h1>{rol}</h1>
 <p>Cambia de perfil para continuar la misma operación. Todo se guarda solo en este navegador. Usa información ficticia. No se envían mensajes ni se mueve dinero real.</p>
 <nav>{perfiles.map(p=><button key={p} aria-pressed={p===rol} onClick={()=>{cambiar(p);decir("")}}>{p}</button>)}</nav>
 <p role="status">{aviso}</p>
 {datos&&<div key={rol}>
 {(asesor||rol==="Propietario")&&<details open={ !asesor }><summary>Publicar inmueble</summary>
 <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const campo=(k:string)=>String(f.get(k)).trim();
 if(editar(d=>{const id="local-"+crypto.randomUUID(),precio=Number(campo("precio"));
 if(!campo("titulo")||!campo("zona")||d.casas.some(c=>c.titulo.toLowerCase()===campo("titulo").toLowerCase()))throw Error("Indica un título único y la zona.");
 const foto=d.casas[Number(campo("foto"))].imagen;
 d.casas.unshift({id,slug:id,autor:asesor?"Luis Paz":"Ana Reyes",estado:asesor?"Por autorizar":"En revisión",titulo:campo("titulo"),zona:campo("zona"),tipoPropiedad:campo("tipo"),operacion:campo("operacion")==="Venta"?"Venta":"Alquiler",precio:moneda(precio),precioNumerico:precio,detalle:campo("detalle"),descripcion:campo("detalle"),imagen:foto,imagenes:[foto]})}))form.reset()}}>
 <label>Título<input required maxLength={90} name="titulo"/></label><label>Zona y ciudad<input required name="zona" maxLength={120}/></label>
 <label>Tipo<select name="tipo"><option>Casa</option><option>Apartamento</option></select></label>
 <label>Operación<select name="operacion"><option>Venta</option><option>Alquiler</option></select></label>
 <label>Precio en lempiras<input required type="number" min="1" max="1000000000" name="precio"/></label>
 <label>Descripción<input name="detalle" required maxLength={350}/></label>
 <label>Fotografía de referencia<select name="foto">{datos.casas.map((c,i)=><option key={c.id} value={i}>{c.titulo}</option>)}</select></label>
 <button>Enviar a {asesor?"autorización":"revisión"}</button></form></details>}
 {!finanzas&&<><h2>{comprador?"Explorar propiedades":"Inventario"}</h2><div className="lista-hn">
 {datos.casas.filter(c=>!comprador||c.estado==="Publicada").map(c=>{
 const estado=(s:string)=>editar(d=>{d.casas.find(x=>x.id===c.id)!.estado=s});
 return <article key={c.id}><div className="foto-hn" style={{backgroundImage:"url("+c.imagen+")"}}/>
 <small>{c.estado} · {c.operacion}</small><h3>{c.titulo}</h3><strong>{c.precio}</strong><p>{c.zona} · {c.detalle}</p>
 {!comprador&&<p>Publicó {c.autor} · Propietaria Ana Reyes</p>}
 {c.estado==="Por autorizar"&&rol==="Propietario"&&<button onClick={()=>estado("En revisión")}>Autorizar a Luis Paz</button>}
 {c.estado==="En revisión"&&operaciones&&<>{admin&&<button onClick={()=>estado("Publicada")}>Aprobar y publicar</button>}<button onClick={()=>estado("Rechazada")}>Rechazar</button></>}
 {c.estado==="Rechazada"&&rol==="Propietario"&&<button onClick={()=>estado("En revisión")}>Volver a enviar</button>}
 {c.estado==="Publicada"&&<Link href={"/propiedades/"+c.slug}>Ver propiedad →</Link>}
 {comprador&&<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);editar(d=>consultar(d,c.id,String(f.get("texto"))))}}>
 <input aria-label="Consulta" required name="texto" defaultValue="¿Sigue disponible?" maxLength={500}/><button>Consultar a Luis Paz</button></form>}
 </article>})}</div></>}
 {rol!=="Propietario"&&<><h2>{finanzas?"Comisiones y pagos":"Seguimiento"}</h2>
 {(asesor||finanzas)&&<p>Comisión del 5% sobre el cierre. Casa HN recibe 40%, captación 30% y cierre 30%. Luis Paz participa en ambas etapas.</p>}
 <div className="lista-hn">{casos.map(c=>{
 const casa=datos.casas.find(x=>x.id===c.casa)!;
 const r=reparto(c.monto||0);
 const puede=comprador&&c.paso===0||asesor&&[1,2,3].includes(c.paso)||operaciones&&c.paso===4||finanzas&&[5,6].includes(c.paso);
 return <article key={c.id}><small>{etapas[c.paso]}</small><h3>{casa.titulo}</h3>
 <p>Sofía Cruz · Luis Paz</p>{c.fecha&&<p>Visita · {c.fecha.replace("T"," ")}</p>}
 {(asesor||comprador)&&<>{c.mensajes.map((m,i)=><p key={i}>{m}</p>)}<form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;const texto=String(new FormData(form).get("texto")).trim();if(texto&&editar(d=>d.casos.find(x=>x.id===c.id)!.mensajes.push((asesor?"Luis":"Sofía")+" · "+texto)))form.reset()}}>
 <input name="texto" aria-label="Mensaje" placeholder="Escribe tu mensaje" required maxLength={500}/><button>Responder</button></form></>}
 {c.monto&&<p>Cierre · {moneda(c.monto)}</p>}
 {c.paso>=5&&!comprador&&<p>Comisión {moneda(r.total)}<br/>Casa HN {moneda(r.casa)}<br/>Captación {moneda(r.parte)}<br/>Cierre {moneda(r.parte)}<br/>Luis Paz {moneda(2*r.parte)}<br/>{c.recibo&&"Referencia "+c.recibo}</p>}
 {puede&&<form key={c.paso} onSubmit={e=>{e.preventDefault();const valor=String(new FormData(e.currentTarget).get("valor")||"");editar(d=>{const actual=d.casos.find(x=>x.id===c.id)!;if(actual.paso!==c.paso)throw Error("Actualiza el expediente.");avanzar(actual,rol,valor)})}}>
 {c.paso===0&&<label>Fecha y hora<input type="datetime-local" name="valor" required/></label>}
 {c.paso===3&&<label>Importe del cierre (HNL)<input type="number" min="1" name="valor" required defaultValue={casa.precioNumerico}/></label>}
 {c.paso===6&&<label>Referencia de pago<input name="valor" required maxLength={60}/></label>}
 <button>{acciones[c.paso]}</button></form>}
 {comprador&&[1,2].includes(c.paso)&&<button onClick={()=>editar(d=>{const a=d.casos.find(x=>x.id===c.id)!;a.fecha="";a.paso=0})}>Cancelar o cambiar fecha</button>}
 </article>})}</div></>}
 <button onClick={()=>{if(confirm("¿Reiniciar las operaciones de este navegador? Se perderán los cambios del recorrido."))editar(d=>Object.assign(d,inicial()))}}>Restablecer recorrido</button>
 </div>}</main>
}
