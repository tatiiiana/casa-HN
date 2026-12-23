"use client";

import Link from "next/link";
import { useState } from "react";
import type { PropiedadCatalogo } from "@/lib/datos-demostracion";

type Guardada = { creadoEn: string; propiedadId: string; propiedad: PropiedadCatalogo };

export default function FavoritosComprador({ iniciales }: { iniciales: Guardada[] }) {
  const [guardadas, setGuardadas] = useState(iniciales);
  const [mensaje, setMensaje] = useState("");
  async function quitar(propiedadId: string) {
    const respuesta = await fetch(`/api/app/guardadas/${propiedadId}`, { method: "DELETE" });
    if (!respuesta.ok) { setMensaje("No pudimos quitar esta propiedad de tus guardadas."); return; }
    setGuardadas((actuales) => actuales.filter((item) => item.propiedadId !== propiedadId));
    setMensaje("Propiedad quitada de tus guardadas.");
  }
  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href="/app">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/propiedades">Explorar propiedades ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">Tu selección</p><h1>Propiedades guardadas</h1><p className="subtitulo-panel">Vuelve a los espacios que te interesan y continúa tu búsqueda cuando quieras.</p></div><Link className="boton boton-verde" href="/app/visitas">Ver agenda <span>→</span></Link></div>{mensaje && <p className="mensaje-centro">{mensaje}</p>}{guardadas.length === 0 ? <section className="estado-vacio-real"><h2>Aún no guardas propiedades.</h2><p>Explora el catálogo y presiona el corazón en los espacios que quieras comparar.</p><Link className="boton boton-verde" href="/propiedades">Explorar propiedades <span>→</span></Link></section> : <section className="rejilla-propiedades rejilla-catalogo">{guardadas.map(({ propiedad }) => <article className="tarjeta-propiedad" key={propiedad.id}><Link href={`/propiedades/${propiedad.slug}`} className="foto-propiedad" style={{ backgroundImage: `url(${propiedad.imagen})` }} /><div className="datos-propiedad"><div><p className="tipo-propiedad">{propiedad.operacion} · {propiedad.zona}</p><h3>{propiedad.titulo}</h3><p className="detalle">{propiedad.detalle}</p></div><strong className="precio">{propiedad.precio}</strong></div><div className="acciones-centro"><Link className="boton-pequeno" href={`/propiedades/${propiedad.slug}`}>Ver detalle</Link><button className="boton-pequeno" type="button" onClick={() => void quitar(propiedad.id)}>Quitar</button></div></article>)}</section>}</main>;
}
