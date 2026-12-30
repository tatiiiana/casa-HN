"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {leer,guardar,consultar} from "@/lib/recorrido";
import { usePathname } from "next/navigation";

type ContactoPropiedadProps = { propiedadId: string; titulo: string; precio: string };

export default function ContactoPropiedad({ propiedadId, titulo, precio }: ContactoPropiedadProps) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [mensaje, setMensaje] = useState(`Me interesa ${titulo}. Quiero conocer disponibilidad y agendar una visita.`);
  const [fecha, setFecha] = useState("");
  const [estado, setEstado] = useState("");
  const [sitioWeb, setSitioWeb] = useState("");
  const [requiereAcceso, setRequiereAcceso] = useState(false);
  const ruta = usePathname();
  const [enviando, setEnviando] = useState(false);

  if(!process.env.NEXT_PUBLIC_SUPABASE_URL)return <aside className="tarjeta-contacto" id="contacto-propiedad">
    <p className="ceja">Sofía Cruz · Compradora</p>
    <strong className="detalle-precio">{precio}</strong>
    <p>Consulta a Luis Paz. La conversación solo se guarda en este navegador.</p>
    <form className="formulario-contacto" onSubmit={enviarConsulta}>
      <label>Mensaje<textarea required maxLength={500} value={mensaje} onChange={e=>setMensaje(e.target.value)}/></label>
      <label>Visita opcional<input type="datetime-local" value={fecha} onChange={e=>setFecha(e.target.value)}/></label>
      <button className="boton boton-verde">Enviar consulta →</button>
      <p role="status">{estado}</p>
    </form>
    <Link href="/recorrido">Mis consultas y visitas →</Link>
  </aside>;

  async function enviarConsulta(evento: FormEvent) {
    evento.preventDefault();
    if(!process.env.NEXT_PUBLIC_SUPABASE_URL){
      try{
        if(fecha&&Date.parse(fecha)<=Date.now()){setEstado("Elige una fecha futura.");return}
        const d=leer();
        consultar(d,propiedadId,mensaje,fecha);
        guardar(d);
        window.location.assign("/recorrido?perfil=Comprador");
      }catch{setEstado("No se pudo guardar en este navegador.")}
      return;
    }
    setEnviando(true);
    setRequiereAcceso(false);
    setEstado("Enviando tu consulta…");
    const respuesta = await fetch("/api/consultas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propiedadId, nombre, correo, telefono, mensaje, website: sitioWeb }) });
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) { setEstado(resultado.error || "No pudimos enviar la consulta."); setRequiereAcceso(respuesta.status === 401 || respuesta.status === 503); setEnviando(false); return; }
    if (fecha) {
      const visita = await fetch("/api/visitas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propiedadId, fechaSolicitada: new Date(fecha).toISOString(), notas: `Solicitud creada junto con la consulta sobre ${titulo}.` }) });
      if (!visita.ok) { const visitaResultado = await visita.json().catch(() => ({})); setEstado(visitaResultado.error || "La consulta quedó registrada, pero no pudimos solicitar la visita."); setRequiereAcceso(visita.status === 401); setEnviando(false); return; }
    }
    setEstado(fecha ? "Listo. Recibimos tu consulta y tu solicitud de visita." : "Listo. Recibimos tu consulta; un asesor te contactará pronto.");
    setEnviando(false);
  }

  return <aside className="tarjeta-contacto" id="contacto-propiedad"><p className="ceja">¿Te interesa esta propiedad?</p><h2>Hablemos<br /><em>de tu próximo hogar.</em></h2><strong className="detalle-precio">{precio}</strong><p>Déjanos tus datos y un asesor de Casa HN te contactará para resolver tus preguntas.</p><form className="formulario-contacto" onSubmit={enviarConsulta}><label>Tu nombre<input name="nombre" value={nombre} onChange={(evento) => setNombre(evento.target.value)} placeholder="Nombre completo" required /></label><label>Correo electrónico<input name="correo" type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} placeholder="tu@correo.com" required /></label><label>Teléfono <span>(opcional)</span><input name="telefono" value={telefono} onChange={(evento) => setTelefono(evento.target.value)} placeholder="+504 9999-9999" /></label><label>Mensaje<textarea name="mensaje" value={mensaje} onChange={(evento) => setMensaje(evento.target.value)} /></label><label className="campo-visita">¿Quieres solicitar una visita?<input name="fecha" type="datetime-local" value={fecha} onChange={(evento) => setFecha(evento.target.value)} min={new Date(Date.now() + 86400000).toISOString().slice(0, 16)} /></label><button className="boton boton-verde" type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Solicitar información"} <span>→</span></button>{estado && <p className="mensaje-formulario">{estado}</p>}{requiereAcceso && <Link className="enlace-flecha" href={`/iniciar-sesion?next=${encodeURIComponent(ruta || "/propiedades")}`}>Crear cuenta o iniciar sesión ↗</Link>}</form><div className="asesor-detalle"><span className="avatar-asesor">CG</span><div><strong>Acompañamiento Casa HN</strong><small>Te respondemos con claridad y sin presión.</small></div></div></aside>;
}
