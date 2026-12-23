import Link from "next/link";
import { exigirRol } from "@/lib/autorizacion";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

type Registro = Record<string, unknown>;
function relacion(valor: unknown): Registro { if (Array.isArray(valor)) return (valor[0] as Registro) || {}; return (valor as Registro) || {}; }

export default async function PropiedadesPropietarioPage() {
  const acceso = await exigirRol(["propietario", "administrador", "super_administrador"]);
  let propiedades: Registro[] = [];
  if (acceso && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    const supabase = await crearClienteSupabaseServidor();
    const { data } = await supabase.from("propiedades").select("id,slug,titulo,operacion,precio,moneda,estado,habitaciones,banos,area_construccion,regiones(nombre),medios_propiedad(url_publica,es_portada,orden)").eq("propietario_id", acceso.usuario.id).order("creado_en", { ascending: false });
    propiedades = (data || []) as Registro[];
  }
  return <main className="panel"><header className="barra-panel"><Link className="marca" href="/propietario">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">Propietario</p><h1>Mis propiedades</h1><p className="subtitulo-panel">Consulta el estado de cada publicación y mantén tu inventario actualizado.</p></div><Link className="boton boton-verde" href="/propietario/propiedades/nueva">Publicar propiedad <span>→</span></Link></div><section className="lista-propiedades-real">{propiedades.map((propiedad) => { const region = relacion(propiedad.regiones); const medios = Array.isArray(propiedad.medios_propiedad) ? propiedad.medios_propiedad as Registro[] : []; const portada = medios.find((medio) => Boolean(medio.es_portada)) || medios[0]; return <article className="fila-propiedad-real" key={String(propiedad.id)}><div className="miniatura-propiedad-real" style={{ backgroundImage: `url(${String(portada?.url_publica || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80")})` }} /><div><span className="estado-inventario">{String(propiedad.estado).replace("_", " ")}</span><h2>{String(propiedad.titulo)}</h2><p>{String(propiedad.operacion)} · {String(region.nombre || "Honduras")} · {String(propiedad.moneda || "HNL")} {Number(propiedad.precio || 0).toLocaleString("es-HN")}</p><small>{String(propiedad.habitaciones || 0)} habitaciones · {String(propiedad.banos || 0)} baños · {String(propiedad.area_construccion || 0)} m²</small></div><div className="acciones-centro"><Link className="boton-pequeno" href={`/propietario/propiedades/${String(propiedad.id)}`}>Editar</Link><Link className="enlace-flecha" href={`/propiedades/${String(propiedad.slug)}`}>Ver detalle ↗</Link></div></article>; })}{!propiedades.length && <div className="estado-vacio-real"><h2>Aún no tienes propiedades.</h2><p>Comienza con una publicación y nosotros te acompañaremos en la revisión.</p><Link className="boton boton-verde" href="/propietario/propiedades/nueva">Publicar mi propiedad <span>→</span></Link></div>}</section></main>;
}
