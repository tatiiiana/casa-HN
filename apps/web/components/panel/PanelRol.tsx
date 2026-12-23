import Link from "next/link";
import type { CSSProperties } from "react";

export type MetricaRol = { etiqueta: string; valor: string; detalle: string };
export type AccionRol = { href: string; etiqueta: string; titulo: string; detalle: string };
export type ActividadRol = { estado: string; titulo: string; detalle: string };

type PanelRolProps = {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  avatar: string;
  color: string;
  metricas: MetricaRol[];
  acciones: AccionRol[];
  actividad: ActividadRol[];
};

export default function PanelRol({ etiqueta, titulo, subtitulo, avatar, color, metricas, acciones, actividad }: PanelRolProps) {
  return <main className="panel-rol" style={{ "--color-rol": color } as CSSProperties}>
    <header className="barra-panel-rol"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><div className="acciones-panel-rol"><span className="estado-entorno">Entorno Casa Gavrion</span><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link><span className="avatar-panel">{avatar}</span></div></header>
    <div className="panel-rol-contenido"><aside className="navegacion-rol"><p className="ceja">Espacio privado</p><div className="perfil-rol-mini"><span>{avatar}</span><div><strong>{etiqueta}</strong><small>Perfil activo</small></div></div><nav><Link className="activo" href="#resumen">Resumen</Link><Link href="#acciones">Acciones</Link><Link href="#actividad">Actividad</Link><Link href="/">Volver al marketplace</Link></nav></aside><section className="contenido-rol"><div className="encabezado-rol"><div><p className="ceja">{etiqueta}</p><h1>{titulo}</h1><p className="subtitulo-rol">{subtitulo}</p></div><span className="insignia-rol" style={{ background: color }}>{avatar}</span></div><section className="metricas-rol" id="resumen">{metricas.map((metrica) => <article className="metrica-rol" key={metrica.etiqueta}><span>{metrica.etiqueta}</span><strong>{metrica.valor}</strong><small>{metrica.detalle}</small></article>)}</section><section className="acciones-rol" id="acciones"><div className="titulo-seccion-rol"><div><p className="ceja">Accesos rápidos</p><h2>¿Qué quieres hacer?</h2></div><span>Hoy</span></div><div className="rejilla-acciones-rol">{acciones.map((accion) => <Link className="accion-rol" href={accion.href} key={accion.href}><span>{accion.etiqueta}</span><strong>{accion.titulo}</strong><small>{accion.detalle}</small><b>↗</b></Link>)}</div></section><section className="actividad-rol" id="actividad"><div className="titulo-seccion-rol"><div><p className="ceja">Seguimiento</p><h2>Actividad reciente</h2></div><span>{actividad.length} elementos</span></div><div className="lista-actividad-rol">{actividad.map((item) => <article key={item.titulo}><span className="punto-actividad" /><div><small>{item.estado}</small><strong>{item.titulo}</strong><p>{item.detalle}</p></div></article>)}</div></section></section></div>
  </main>;
}
