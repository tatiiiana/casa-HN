import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {FichaLocal} from "@/components/InventarioLocal";
import { obtenerPropiedadPorSlug } from "@/lib/consultas-propiedades";
import GaleriaPropiedad from "@/components/propiedades/GaleriaPropiedad";
import PreguntasPropiedad from "@/components/propiedades/PreguntasPropiedad";
import GuardarPropiedad from "@/components/propiedades/GuardarPropiedad";
import ContactoPropiedad from "./ContactoPropiedad";

type PropiedadesPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PropiedadesPageProps): Promise<Metadata> {
  const propiedad = await obtenerPropiedadPorSlug((await params).slug);
  return propiedad ? { title: propiedad.titulo, description: `${propiedad.operacion} en ${propiedad.zona} · ${propiedad.detalle}` } : { title: "Propiedad no encontrada" };
}

export default async function DetallePropiedad({ params }: PropiedadesPageProps) {
  const propiedad = await obtenerPropiedadPorSlug((await params).slug);
  if (!propiedad && !process.env.NEXT_PUBLIC_SUPABASE_URL && (await params).slug.startsWith("local-")) return <FichaLocal slug={(await params).slug}/>;
  if (!propiedad) notFound();
  const galeria = propiedad.imagenes?.length ? propiedad.imagenes : [propiedad.imagen];
  const amenidades = propiedad.amenidades?.length ? propiedad.amenidades : ["Cocina equipada", "Estacionamiento", "Terraza", "Áreas verdes", "Seguridad 24/7", "Acceso controlado"];
  return <main className="detalle-propiedad">
    <div className="barra-catalogo"><Link className="marca" href="/">⌂ Casa <b>HN</b></Link><Link className="enlace-flecha" href="/propiedades">← Volver al catálogo</Link></div>
    <div className="detalle-encabezado"><div><p className="ceja">{propiedad.operacion} · {propiedad.zona}</p><h1>{propiedad.titulo}</h1><p className="detalle-ubicacion">⌖ {propiedad.zona}, Honduras</p></div><div className="acciones-detalle"><GuardarPropiedad propiedadId={propiedad.id} titulo={propiedad.titulo} /><a className="boton boton-verde boton-ver-detalle" href="#contacto-propiedad">Solicitar información <span>→</span></a></div></div>
    <GaleriaPropiedad imagenes={galeria} titulo={propiedad.titulo} />
    <div className="detalle-grid">
      <div className="detalle-cuerpo-columna">
        <div className="resumen-propiedad"><div><span>Recámaras</span><strong>{propiedad.detalle.split(" ")[0]}</strong></div><div><span>Baños</span><strong>{propiedad.detalle.includes("3.5") ? "3.5" : propiedad.detalle.includes("2.5") ? "2.5" : "2"}</strong></div><div><span>Superficie</span><strong>{propiedad.detalle.match(/[0-9]+ m²/)?.[0] || "—"}</strong></div><div><span>Estacionamientos</span><strong>{propiedad.estacionamientos ?? "—"}</strong></div></div>
        <section className="bloque-detalle"><p className="ceja">Descripción</p><h2>Un espacio para vivir<br /><em>lo que imaginas.</em></h2><p>{propiedad.descripcion || "Una propiedad seleccionada por Casa HN para quienes buscan información clara, una ubicación que hace sentido y acompañamiento durante cada paso. Solicita disponibilidad, conoce los detalles y agenda una visita con un asesor."}</p></section>
        <section className="bloque-detalle"><p className="ceja">Amenidades</p><div className="rejilla-amenidades">{amenidades.map((amenidad) => <span key={amenidad}>✦ {amenidad}</span>)}</div></section>
        <section className="bloque-detalle ubicacion-detalle"><p className="ceja">Ubicación</p><h2>Tu próxima historia<br /><em>empieza aquí.</em></h2><div className="mapa-simulado"><span>⌖</span><strong>{propiedad.zona}</strong><small>Honduras · Ver ubicación aproximada</small>{propiedad.urlMapa && <a href={propiedad.urlMapa} target="_blank" rel="noreferrer">Abrir en Google Maps ↗</a>}</div></section>
        <PreguntasPropiedad titulo={propiedad.titulo} />
      </div>
      <ContactoPropiedad propiedadId={propiedad.id} titulo={propiedad.titulo} precio={propiedad.precio} />
    </div>
  </main>;
}
