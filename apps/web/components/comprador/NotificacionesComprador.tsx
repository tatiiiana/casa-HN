"use client";

import Link from "next/link";
import { useState } from "react";

type Notificacion = Record<string, unknown>;

export default function NotificacionesComprador({ iniciales }: { iniciales: Notificacion[] }) {
  const [notificaciones, setNotificaciones] = useState(iniciales);
  const [mensaje, setMensaje] = useState("");
  async function marcar(id?: string) { const respuesta = await fetch("/api/app/notificaciones", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(id ? { id } : {}) }); if (!respuesta.ok) { setMensaje("No pudimos actualizar las notificaciones."); return; } setNotificaciones((actuales) => id ? actuales.map((item) => String(item.id) === id ? { ...item, leida: true } : item) : actuales.map((item) => ({ ...item, leida: true }))); }
  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href="/app">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/app/perfil">Mi perfil ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">Casa Gavrion</p><h1>Notificaciones</h1><p className="subtitulo-panel">Mantente al tanto de tus consultas, visitas y mensajes.</p></div><button className="boton boton-verde" type="button" onClick={() => void marcar()}>Marcar todas como leídas</button></div>{mensaje && <p className="mensaje-centro">{mensaje}</p>}<section className="lista-centro-real">{notificaciones.length === 0 ? <div className="estado-vacio-real"><h2>Todo está tranquilo.</h2><p>Cuando haya actividad en tus propiedades o consultas, la verás aquí.</p></div> : notificaciones.map((notificacion) => { const estaLeida = Boolean(notificacion.leida); const enlace = String(notificacion.enlace || ""); return <article className={`tarjeta-centro-real ${estaLeida ? "" : "tarjeta-no-leida"}`} key={String(notificacion.id)}><div className="tarjeta-centro-cabecera"><div><p className="ceja">{String(notificacion.tipo || "Actualización")}</p><h2>{String(notificacion.titulo)}</h2></div>{!estaLeida && <button className="boton-pequeno" type="button" onClick={() => void marcar(String(notificacion.id))}>Marcar leída</button>}</div><div className="detalle-centro"><p>{String(notificacion.mensaje)}</p><small>{new Date(String(notificacion.creada_en)).toLocaleString("es-HN")}</small></div>{enlace && <Link className="enlace-flecha" href={enlace}>Ver actividad ↗</Link>}</article>; })}</section></main>;
}
