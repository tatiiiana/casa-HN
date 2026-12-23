"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Evento = Record<string, unknown>;
function relacion(valor: unknown): Evento { if (Array.isArray(valor)) return (valor[0] as Evento) || {}; return (valor as Evento) || {}; }

export default function AuditoriaAdmin() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [mensaje, setMensaje] = useState("Cargando eventos…");
  useEffect(() => { void fetch("/api/administracion/auditoria", { cache: "no-store" }).then((respuesta) => respuesta.json()).then((resultado) => { setEventos((resultado.eventos || []) as Evento[]); setMensaje(resultado.error || ""); }); }, []);
  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href="/administracion">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/administracion/usuarios">Usuarios ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">Seguridad y trazabilidad</p><h1>Auditoría</h1><p className="subtitulo-panel">Registra quién cambió estados, publicaciones y decisiones importantes del marketplace.</p></div></div>{mensaje && <p className="mensaje-centro">{mensaje}</p>}<section className="lista-centro-real">{eventos.length === 0 ? <div className="estado-vacio-real"><h2>Aún no hay eventos.</h2><p>Los cambios administrativos aparecerán aquí después de aplicar la migración de auditoría.</p></div> : eventos.map((evento) => { const actor = relacion(evento.perfiles); return <article className="tarjeta-centro-real" key={String(evento.id)}><div className="tarjeta-centro-cabecera"><div><p className="ceja">{String(evento.tipo_entidad)} · {String(evento.accion)}</p><h2>{String(actor.nombre_publico || "Sistema")}</h2></div><small>{new Date(String(evento.creado_en)).toLocaleString("es-HN")}</small></div><div className="detalle-centro"><p>ID de entidad: {String(evento.entidad_id)}</p><pre className="auditoria-metadatos">{JSON.stringify(evento.metadatos || {}, null, 2)}</pre></div></article>; })}</section></main>;
}
