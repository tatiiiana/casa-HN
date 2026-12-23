"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Vista = "consultas" | "visitas" | "oportunidades";
type Registro = Record<string, unknown>;

function relacion(valor: unknown): Registro {
  if (Array.isArray(valor)) return (valor[0] as Registro) || {};
  return (valor as Registro) || {};
}

const etiquetas: Record<Vista, { titulo: string; descripcion: string; endpoint: string }> = {
  consultas: { titulo: "Consultas de interesados", descripcion: "Responde, asigna y califica a quienes preguntan por el inventario.", endpoint: "/api/asesor/consultas" },
  visitas: { titulo: "Visitas por coordinar", descripcion: "Toma solicitudes, propone horarios y confirma recorridos.", endpoint: "/api/asesor/visitas" },
  oportunidades: { titulo: "Oportunidades en seguimiento", descripcion: "Convierte una consulta en una negociación y acompáñala hasta el cierre.", endpoint: "/api/asesor/oportunidades" },
};

export default function CentroCierres({ vista }: { vista: Vista }) {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [mensaje, setMensaje] = useState("Cargando información…");
  const [cargando, setCargando] = useState(true);
  const [conversacionId, setConversacionId] = useState<string | null>(null);
  const [mensajes, setMensajes] = useState<Registro[]>([]);
  const [nuevoMensaje, setNuevoMensaje] = useState("");

  async function cargar() {
    setCargando(true);
    const respuesta = await fetch(etiquetas[vista].endpoint, { cache: "no-store" });
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      setMensaje(String(resultado.error || "No pudimos cargar la información."));
      setRegistros([]);
      setCargando(false);
      return;
    }
    const clave = vista === "consultas" ? "consultas" : vista === "visitas" ? "visitas" : "oportunidades";
    setRegistros((resultado[clave] || []) as Registro[]);
    setMensaje("");
    setCargando(false);
  }

  useEffect(() => { void cargar(); }, [vista]);

  async function actualizar(id: string, cambios: Record<string, unknown>) {
    const respuesta = await fetch(`${etiquetas[vista].endpoint}/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cambios) });
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      setMensaje(String(resultado.error || "No pudimos guardar el cambio."));
      return;
    }
    setMensaje("Cambio guardado.");
    await cargar();
  }

  async function convertirEnOportunidad(registro: Registro) {
    const propiedad = relacion(registro.propiedades);
    const respuesta = await fetch("/api/asesor/oportunidades", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propiedadId: registro.propiedad_id, consultaId: registro.id, notas: "Creada desde una consulta del marketplace." }) });
    const resultado = await respuesta.json().catch(() => ({}));
    setMensaje(respuesta.ok ? `Oportunidad creada para ${String(propiedad.titulo || "la propiedad")}.` : String(resultado.error || "No pudimos crear la oportunidad."));
  }

  async function abrirConversacion(id: string) {
    setConversacionId(id);
    const respuesta = await fetch(`/api/app/consultas/${id}/mensajes`, { cache: "no-store" });
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) { setMensaje(String(resultado.error || "No pudimos cargar la conversación.")); return; }
    setMensajes((resultado.mensajes || []) as Registro[]);
  }

  async function enviarMensaje() {
    if (!conversacionId || !nuevoMensaje.trim()) return;
    const respuesta = await fetch(`/api/app/consultas/${conversacionId}/mensajes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mensaje: nuevoMensaje }) });
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) { setMensaje(String(resultado.error || "No pudimos enviar el mensaje.")); return; }
    setMensajes((actuales) => [...actuales, resultado.mensaje as Registro]);
    setNuevoMensaje("");
    setMensaje("Mensaje enviado al interesado.");
  }

  function tarjeta(registro: Registro) {
    const propiedad = relacion(registro.propiedades);
    const estado = String(registro.estado || "");
    return <article className="tarjeta-centro-real" key={String(registro.id)}>
      <div className="tarjeta-centro-cabecera"><div><p className="ceja">{vista === "consultas" ? String(registro.nombre || "Interesado") : vista === "visitas" ? "Solicitud de visita" : "Oportunidad"}</p><h2>{String(propiedad.titulo || "Propiedad sin título")}</h2><p>{String(propiedad.operacion || "")} · {String(propiedad.moneda || "HNL")} {Number(propiedad.precio || 0).toLocaleString("es-HN")}</p></div><span className={`estado-centro estado-${estado}`}>{estado.replace("_", " ")}</span></div>
      {vista === "consultas" && <div className="detalle-centro"><strong>{String(registro.nombre)} · {String(registro.correo)}</strong><p>{String(registro.mensaje || "Sin mensaje adicional")}</p>{Boolean(registro.telefono) && <small>{String(registro.telefono)}</small>}</div>}
      {vista === "visitas" && <div className="detalle-centro"><strong>{registro.fecha_confirmada ? `Confirmada: ${new Date(String(registro.fecha_confirmada)).toLocaleString("es-HN")}` : `Solicitada: ${registro.fecha_solicitada ? new Date(String(registro.fecha_solicitada)).toLocaleString("es-HN") : "sin fecha"}`}</strong><p>{String(registro.notas || "Sin notas")}</p></div>}
      {vista === "oportunidades" && <div className="detalle-centro"><strong>Valor estimado: {Number(registro.valor_estimado || 0).toLocaleString("es-HN")} · Comisión: {Number(registro.porcentaje_comision || 0)}%</strong><p>{String(registro.notas || "Sin notas")}</p></div>}
      <div className="acciones-centro">
        {(vista === "consultas" || vista === "visitas") && !registro.asesor_asignado_id && !registro.asesor_id && <button className="boton-pequeno boton-verde" onClick={() => void actualizar(String(registro.id), { asignar: true })}>Tomar seguimiento</button>}
        {vista === "consultas" && <button className="boton-pequeno" onClick={() => void abrirConversacion(String(registro.id))}>{conversacionId === String(registro.id) ? "Conversación abierta" : "Responder"}</button>}
        {vista === "consultas" && <button className="boton-pequeno" onClick={() => void convertirEnOportunidad(registro)}>Convertir en oportunidad</button>}
        {vista === "consultas" && <select value={estado} onChange={(evento) => void actualizar(String(registro.id), { estado: evento.target.value })}><option value="nueva">Nueva</option><option value="asignada">Asignada</option><option value="contactada">Contactada</option><option value="calificada">Calificada</option><option value="cerrada">Cerrada</option><option value="descartada">Descartada</option></select>}
        {vista === "visitas" && <select value={estado} onChange={(evento) => void actualizar(String(registro.id), { estado: evento.target.value })}><option value="solicitada">Solicitada</option><option value="propuesta">Propuesta</option><option value="confirmada">Confirmada</option><option value="completada">Completada</option><option value="cancelada">Cancelada</option></select>}
        {vista === "oportunidades" && <select value={estado} onChange={(evento) => void actualizar(String(registro.id), { estado: evento.target.value })}><option value="abierta">Abierta</option><option value="negociacion">Negociación</option><option value="ganada">Ganada</option><option value="perdida">Perdida</option></select>}
      </div>
      {vista === "consultas" && conversacionId === String(registro.id) && <div className="conversacion-comprador"><div className="mensajes-comprador">{mensajes.length === 0 ? <small>Aún no hay mensajes. Escribe para iniciar el seguimiento.</small> : mensajes.map((item) => { const autor = relacion(item.perfiles); return <div className="mensaje-comprador" key={String(item.id)}><strong>{String(autor.nombre_publico || "Casa Gavrion")}</strong><p>{String(item.mensaje)}</p><small>{new Date(String(item.creado_en)).toLocaleString("es-HN")}</small></div>; })}</div><div className="formulario-mensaje-comprador"><textarea value={nuevoMensaje} onChange={(evento) => setNuevoMensaje(evento.target.value)} placeholder="Escribe una respuesta al interesado…" rows={3} /><button className="boton boton-verde" type="button" onClick={() => void enviarMensaje()}>Enviar respuesta <span>→</span></button></div></div>}
    </article>;
  }

  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href="/asesor">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">Centro de cierres</p><h1>{etiquetas[vista].titulo}</h1><p className="subtitulo-panel">{etiquetas[vista].descripcion}</p></div><div className="navegacion-centro"><Link className={vista === "consultas" ? "activo" : ""} href="/asesor/consultas">Consultas</Link><Link className={vista === "visitas" ? "activo" : ""} href="/asesor/visitas">Visitas</Link><Link className={vista === "oportunidades" ? "activo" : ""} href="/asesor/oportunidades">Oportunidades</Link></div></div>{mensaje && <p className="mensaje-centro">{mensaje}</p>}{cargando ? <div className="estado-vacio-real">Cargando…</div> : registros.length === 0 ? <div className="estado-vacio-real"><h2>Aún no hay registros.</h2><p>Cuando llegue una consulta o visita, aparecerá aquí para darle seguimiento.</p>{vista === "oportunidades" && <Link className="boton boton-verde" href="/asesor/consultas">Revisar consultas <span>→</span></Link>}</div> : <section className="lista-centro-real">{registros.map(tarjeta)}</section>}</main>;
}
