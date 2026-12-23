import Link from "next/link";
import { exigirRol } from "@/lib/autorizacion";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

type Registro = Record<string, unknown>;
function relacion(valor: unknown): Registro { if (Array.isArray(valor)) return (valor[0] as Registro) || {}; return (valor as Registro) || {}; }

export default async function PropiedadesAsesorPage() {
  const acceso = await exigirRol(["asesor", "administrador", "administrador_operaciones", "super_administrador"]);
  let propiedades: Registro[] = [];
  if (acceso && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    const supabase = await crearClienteSupabaseServidor();
    const { data } = await supabase.from("propiedades").select("id,slug,titulo,operacion,precio,moneda,estado,habitaciones,banos,area_construccion,regiones(nombre),medios_propiedad(url_publica,es_portada,orden)").eq("asesor_id", acceso.usuario.id).order("creado_en", { ascending: false });
    propiedades = (data || []) as Registro[];
  }
  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href="/asesor">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/asesor/propiedades/nueva">Captar propiedad ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">Asesor inmobiliario</p><h1>Mi inventario captado</h1><p className="subtitulo-panel">Administra fotos, datos y estado de revisión de las propiedades que registraste con autorización.</p></div></div><section className="lista-propiedades-real">{propiedades.map((propiedad) => { const region = relacion(propiedad.regiones); const medios = Array.isArray(propiedad.medios_propiedad) ? propiedad.medios_propiedad as Registro[] : []; const portada = medios.find((medio) => Boolean(medio.es_portada)) || medios[0]; return <article className="fila-propiedad-real" key={String(propiedad.id)}><div className="miniatura-propiedad-real" style={{ backgroundImage: `url(${String(portada?.url_publica || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80")})` }} /><div><span className="estado-inventario">{String(propiedad.estado).replace("_", " ")}</span><h2>{String(propiedad.titulo)}</h2><p>{String(propiedad.operacion)} · {String(region.nombre || "Honduras")} · HNL {Number(propiedad.precio || 0).toLocaleString("es-HN")}</p><small>{String(propiedad.habitaciones || 0)} habitaciones · {String(propiedad.banos || 0)} baños</small></div><div className="acciones-centro"><Link className="boton-pequeno" href={`/asesor/propiedades/${String(propiedad.id)}`}>Editar</Link><Link className="enlace-flecha" href={`/propiedades/${String(propiedad.slug)}`}>Ver ficha ↗</Link></div></article>; })}{!propiedades.length && <div className="estado-vacio-real"><h2>Aún no has captado propiedades.</h2><p>Registra una propiedad autorizada para iniciar el proceso de revisión.</p><Link className="boton boton-verde" href="/asesor/propiedades/nueva">Captar propiedad <span>→</span></Link></div>}</section></main>;
}
