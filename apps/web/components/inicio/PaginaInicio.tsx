"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { propiedadesDemostracion, type PropiedadCatalogo } from "@/lib/datos-demostracion";
import {useInventario} from "@/components/InventarioLocal";

const zonas = [
  ["Francisco Morazán", "Distrito Central · Tegucigalpa"],
  ["Cortés", "San Pedro Sula · Valle de Sula"],
  ["Atlántida", "La Ceiba · Costa Caribe"],
];

type RolAfiliacion = "propietario" | "asesor";

function leerGuardadasLocales() {
  if (typeof window === "undefined") return [];
  try {
    const valor = JSON.parse(window.localStorage.getItem("casa-hn-guardadas") || "[]");
    return Array.isArray(valor) ? valor.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export default function PaginaInicio({ propiedadesIniciales: base = propiedadesDemostracion }: { propiedadesIniciales?: PropiedadCatalogo[] }) {
  const propiedadesIniciales=useInventario(base);
  const [busqueda, setBusqueda] = useState("");
  const [operacion, setOperacion] = useState("Comprar");
  const [filtro, setFiltro] = useState("Destacadas");
  const [guardadas, setGuardadas] = useState<string[]>([]);
  const [mensaje, setMensaje] = useState("");
  const [modalAfiliacion, setModalAfiliacion] = useState(false);
  const [pasoAfiliacion, setPasoAfiliacion] = useState(1);
  const [rolAfiliacion, setRolAfiliacion] = useState<RolAfiliacion>("propietario");
  const [aceptaPoliticas, setAceptaPoliticas] = useState(false);
  const [mostrarPoliticas, setMostrarPoliticas] = useState(false);
  const [fotosAfiliacion, setFotosAfiliacion] = useState<string[]>([]);

  useEffect(() => {
    let activo = true;
    void fetch("/api/app/guardadas", { cache: "no-store" }).then(async (respuesta) => {
      const resultado = await respuesta.json().catch(() => ({}));
      if (respuesta.ok && activo) setGuardadas(process.env.NEXT_PUBLIC_SUPABASE_URL ? (resultado.guardadas || []).map((item: { propiedad_id: string }) => item.propiedad_id) : leerGuardadasLocales());
      if (!respuesta.ok && activo) setGuardadas(leerGuardadasLocales());
    }).catch(() => {
      if (activo) setGuardadas(leerGuardadasLocales());
    });
    return () => { activo = false; };
  }, []);

  const propiedades = useMemo(() => propiedadesIniciales.filter((propiedad) => {
    const texto = `${propiedad.titulo} ${propiedad.zona} ${propiedad.ubicacion || ""}`.toLowerCase();
    const coincideTexto = !busqueda || texto.includes(busqueda.toLowerCase());
    const coincideFiltro = filtro === "Casas" || filtro === "Apartamentos"
      ? propiedad.tipoPropiedad?.toLowerCase().includes(filtro.slice(0, -1).toLowerCase())
      : filtro === "Destacadas" ? Boolean(propiedad.destacada)
        : filtro === "Recién llegadas" ? !propiedad.destacada
          : filtro === "Para invertir" ? propiedad.operacion === "Venta"
            : true;
    const coincideOperacion = operacion === "Comprar" ? propiedad.operacion === "Venta" : propiedad.operacion === "Alquiler";
    return coincideTexto && coincideFiltro && coincideOperacion;
  }), [busqueda, filtro, operacion, propiedadesIniciales]);

  function notificar(texto: string) {
    setMensaje(texto);
    window.setTimeout(() => setMensaje(""), 2800);
  }

  async function alternarGuardada(id: string) {
    const estabaGuardada = guardadas.includes(id);
    const siguientes = estabaGuardada ? guardadas.filter((actual) => actual !== id) : [...guardadas, id];
    setGuardadas(siguientes);
    window.localStorage.setItem("casa-hn-guardadas", JSON.stringify(siguientes));
    const respuesta = await fetch(estabaGuardada ? `/api/app/guardadas/${id}` : "/api/app/guardadas", { method: estabaGuardada ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: estabaGuardada ? undefined : JSON.stringify({ propiedadId: id }) });
    if (respuesta.status === 401) { notificar("Inicia sesión para conservar tus propiedades guardadas."); return; }
    if (!respuesta.ok && !estabaGuardada) notificar("La propiedad quedó guardada en este dispositivo.");
    else notificar(estabaGuardada ? "Propiedad eliminada" : "Propiedad guardada");
  }

  function abrirAfiliacion(rol: RolAfiliacion) {
    if(!process.env.NEXT_PUBLIC_SUPABASE_URL){window.location.assign("/recorrido?perfil="+(rol==="asesor"?"Asesor":"Propietario"));return}
    setRolAfiliacion(rol);
    setPasoAfiliacion(2);
    setAceptaPoliticas(false);
    setMostrarPoliticas(false);
    setFotosAfiliacion([]);
    setModalAfiliacion(true);
  }

  function crearPerfilAfiliado(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!aceptaPoliticas) {
      notificar("Lee y acepta las políticas para continuar.");
      return;
    }
    setPasoAfiliacion(3);
    notificar("Perfil listo para comenzar.");
  }

  return <>
    <header className="barra-navegacion" id="inicio">
      <Link className="marca" href="/" aria-label="Casa HN inicio"><span className="marca-simbolo">⌂</span><span>Casa <b>HN</b></span></Link>
      <nav className="navegacion" aria-label="Navegación principal"><a href="#propiedades">Propiedades</a><a href="#zonas">Zonas</a><a href="#participar">Participa</a><a href="#proceso">Cómo funciona</a></nav>
      <div className="acciones-navegacion"><Link className="enlace-sutil" href="/registrarse">Publicar propiedad</Link><Link className="boton boton-oscuro boton-pequeno" href="/iniciar-sesion">Ingresar</Link></div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-contenido"><p className="ceja"><span className="punto-verde" /> Compra · alquila · publica en Honduras</p><h1>El lugar donde<br /><em>empieza tu próxima historia.</em></h1><p className="hero-descripcion">Encuentra, vende o alquila propiedades en Honduras, con información clara y personas que realmente te acompañan.</p>
          <form className="buscador" role="search" onSubmit={(evento) => { evento.preventDefault(); setFiltro("Todas"); document.getElementById("propiedades")?.scrollIntoView({ behavior: "smooth" }); }}><div className="campo-busqueda campo-principal"><span className="icono">⌕</span><div><label htmlFor="busqueda">¿Dónde quieres vivir?</label><input id="busqueda" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Ciudad, zona o palabra clave" /></div></div><div className="separador" /><div className="campo-busqueda"><span className="icono">⌂</span><div><label htmlFor="operacion">Operación</label><select id="operacion" value={operacion} onChange={(evento) => setOperacion(evento.target.value)}><option>Comprar</option><option>Alquilar</option></select></div></div><button className="boton boton-verde boton-buscar" type="submit">Buscar propiedades <span>→</span></button></form>
          <div className="hero-nota"><span>✦</span> Marketplace inmobiliario · Propiedades verificadas · Asesores de confianza</div>
        </div>
        <div className="hero-imagen"><div className="imagen-casa" /><div className="tarjeta-flotante tarjeta-ubicacion"><span className="pin">⌖</span><div><strong>Lomas del Guijarro, Honduras</strong><small>Una selección para comenzar</small></div></div><div className="tarjeta-flotante tarjeta-cita"><span className="cita-icono">↗</span><div><strong>Tu próxima visita</strong><small>Se agenda en minutos</small></div><span className="flecha">→</span></div></div>
      </section>

      <section className="confianza"><div><strong>12k+</strong><span>propiedades en catálogo</span></div><div><strong>98%</strong><span>de clientes satisfechos</span></div><div><strong>24/7</strong><span>acompañamiento digital</span></div><p>Construimos confianza<br /><em>en cada búsqueda.</em></p></section>

      <section className="seccion propiedades" id="propiedades"><div className="encabezado-seccion"><div><p className="ceja">Selección Casa HN</p><h2>Espacios que se<br /><em>sienten como tú.</em></h2></div><Link href="/propiedades" className="enlace-flecha">Ver todas las propiedades <span>↗</span></Link></div><div className="filtros">{["Destacadas", "Recién llegadas", "Para invertir", "Casas", "Apartamentos"].map((nombre) => <button key={nombre} className={`filtro ${filtro === nombre ? "activo" : ""}`} onClick={() => setFiltro(nombre)}>{nombre}</button>)}</div><div className="rejilla-propiedades">{propiedades.map((propiedad) => <article className={`tarjeta-propiedad ${propiedad.destacada ? "grande" : ""}`} key={propiedad.id}><Link href={`/propiedades/${propiedad.slug || propiedad.id}`} className="tarjeta-propiedad-enlace"><div className="foto-propiedad" style={{ backgroundImage: `url(${propiedad.imagen})` }}>{propiedad.destacada && <span className="etiqueta">Destacada</span>}</div><div className="datos-propiedad"><div><p className="tipo-propiedad">{propiedad.operacion} · {propiedad.zona}</p><h3>{propiedad.titulo}</h3><p className="detalle">{propiedad.detalle}</p></div><strong className="precio">{propiedad.precio}</strong></div><span className="ver-propiedad">Ver propiedad <span>→</span></span></Link><button className={`guardar ${guardadas.includes(propiedad.id) ? "guardada" : ""}`} aria-label={`Guardar ${propiedad.titulo}`} onClick={() => void alternarGuardada(propiedad.id)}>{guardadas.includes(propiedad.id) ? "♥" : "♡"}</button></article>)}</div>{propiedades.length === 0 && <p className="sin-resultados">No encontramos propiedades con esa búsqueda todavía.</p>}</section>

      <section className="seccion zonas" id="zonas"><div className="encabezado-seccion"><div><p className="ceja">Explora por ubicación</p><h2>Conoce los lugares<br /><em>que te están esperando.</em></h2></div><p className="texto-lateral">Desde departamentos y municipios hasta colonias y zonas, encuentra el lugar que se parece a tu forma de vivir.</p></div><div className="rejilla-zonas">{zonas.map(([zona, detalle], indice) => <a className={`zona zona-${indice + 1}`} href={`/propiedades?zona=${encodeURIComponent(zona)}`} key={zona}><span>0{indice + 1}</span><div><h3>{zona}</h3><small>{detalle}</small></div><b>↗</b></a>)}</div></section>

      <section className="seccion red-casa" id="participar"><div className="encabezado-seccion"><div><p className="ceja">Marketplace Casa HN</p><h2>Compra, alquila o<br /><em>publica tu propiedad.</em></h2></div><p className="texto-lateral">Una red para encontrar hogar, mover inventario y generar oportunidades en Honduras.</p></div><div className="rejilla-roles"><article><span>01</span><h3>Comprar</h3><p>Encuentra propiedades verificadas y solicita una visita.</p></article><article><span>02</span><h3>Alquilar</h3><p>Busca espacios para vivir con información clara.</p></article><article><span>03</span><h3>Vender o alquilar</h3><p>Publica tu inmueble y llega a compradores e inquilinos.</p></article><article><span>04</span><h3>Asesor inmobiliario</h3><p>Capta propiedades, promueve inventario, atiende clientes y participa en cierres.</p></article></div><button className="boton boton-oscuro" onClick={() => abrirAfiliacion("asesor")}>Quiero ser asesor <span>→</span></button></section>

      <section className="seccion proceso" id="proceso"><div className="proceso-intro"><p className="ceja">La experiencia Casa HN</p><h2>Encontrar hogar<br /><em>puede sentirse bien.</em></h2><p>De la primera búsqueda a las llaves en tu mano, hacemos que cada paso sea claro, acompañado y tuyo.</p><a className="boton boton-oscuro" href="#propiedades">Comenzar a explorar <span>→</span></a></div><div className="pasos">{[["01", "Descubre", "Filtra lo que buscas y encuentra espacios que encajan con tu vida."], ["02", "Conecta", "Habla con un asesor que conoce la propiedad y tu zona."], ["03", "Decide", "Visita, pregunta y elige con toda la información a tu alcance."]].map(([numero, titulo, texto]) => <div className="paso" key={numero}><span>{numero}</span><div><h3>{titulo}</h3><p>{texto}</p></div></div>)}</div></section>

      <section className="seccion publicar" id="publicar"><div className="publicar-forma" /><div><p className="ceja">Vende o alquila tu propiedad</p><h2>Tu espacio merece<br /><em>ser encontrado.</em></h2><p>Publica tu propiedad con Casa HN y llega a compradores e inquilinos que están buscando exactamente lo que tú ofreces.</p><button className="boton boton-verde" onClick={() => abrirAfiliacion("propietario")}>Quiero vender o alquilar <span>→</span></button></div><div className="sello">Casa<br /><b>HN</b><small>Marketplace Honduras</small></div></section>
    </main>

    <footer className="pie"><div className="marca"><span className="marca-simbolo">⌂</span><span>Casa <b>HN</b></span></div><p>Encuentra tu lugar.<br />Vive tu historia.</p><div><a href="#propiedades">Propiedades</a><a href="#zonas">Zonas</a><button onClick={() => abrirAfiliacion("propietario")}>Publicar</button><Link href="/registrarse">Crear cuenta</Link><a href="#inicio">Volver arriba ↑</a></div><small>© 2026 Casa HN · Marketplace inmobiliario de Honduras</small></footer>

    {modalAfiliacion && <div className="modal-afiliacion-local" role="dialog" aria-modal="true" aria-labelledby="titulo-afiliacion"><button className="cerrar-modal-local" aria-label="Cerrar" onClick={() => setModalAfiliacion(false)}>×</button>{pasoAfiliacion === 2 && <div><p className="ceja">Únete a Casa HN</p><h2 id="titulo-afiliacion">{rolAfiliacion === "asesor" ? <>Empieza como<br /><em>asesor.</em></> : <>Publica tu<br /><em>propiedad.</em></>}</h2><p className="modal-intro-local">Solo necesitamos lo esencial para abrir tu perfil. Después podrás completar más información cuando quieras.</p><form onSubmit={crearPerfilAfiliado} className="formulario-afiliacion-local"><label>Tu nombre<input name="nombre" placeholder="Nombre completo" required /></label><label>Correo electrónico<input name="correo" type="email" placeholder="tu@correo.com" required /></label><label>WhatsApp (opcional)<input name="telefono" type="tel" placeholder="+504 0000-0000" /></label><label>{rolAfiliacion === "asesor" ? "¿Dónde trabajas?" : "Zona o municipio"}<input name="zona" placeholder="Departamento, municipio o zona" /></label>{rolAfiliacion === "asesor" && <label>Cuéntanos brevemente sobre ti<textarea name="perfil" placeholder="Tu experiencia o las zonas que conoces" /></label>}{rolAfiliacion === "propietario" && <label>¿Qué quieres hacer?<select name="operacion"><option>Vender</option><option>Alquilar</option></select></label>}<label className="carga-fotos-afiliacion-local">Fotos para comenzar (opcional)<input type="file" accept="image/*" multiple onChange={(evento) => setFotosAfiliacion(Array.from(evento.target.files ?? []).map((foto) => foto.name))} /><small>Podrás subir más fotos después desde tu perfil.</small></label><label className="check-politicas-local"><input type="checkbox" checked={aceptaPoliticas} onChange={(evento) => setAceptaPoliticas(evento.target.checked)} /> <span>He leído y acepto las <button type="button" className="enlace-politicas-local" onClick={() => setMostrarPoliticas(true)}>políticas de Casa HN</button>.</span></label><button className="boton boton-verde" type="submit">Crear mi perfil <span>→</span></button></form>{mostrarPoliticas && <div className="politicas-inline-local"><p className="ceja">Antes de publicar</p><h3>Políticas claras para participar.</h3><p>Publica inmuebles propios o autorizados, utiliza fotos y datos reales y acepta que Casa HN pueda verificar la información antes de mostrarla.</p><button type="button" className="boton boton-oscuro" onClick={() => setMostrarPoliticas(false)}>Entendido</button></div>}</div>}{pasoAfiliacion === 3 && <div><p className="ceja">Perfil creado</p><h2 id="titulo-afiliacion">Ya puedes<br /><em>empezar.</em></h2><p className="modal-intro-local">Tu perfil está listo. Ya puedes comenzar a cargar propiedades, subir fotos y construir tus oportunidades.</p><div className="lista-siguiente-local"><div><b>01</b><span>Perfil activo para comenzar</span></div><div><b>02</b><span>Sube fotos de tus propiedades</span></div><div><b>03</b><span>Completa los datos cuando quieras</span></div></div><label className="boton boton-verde boton-cargar-fotos-local">Subir fotos ahora<input type="file" accept="image/*" multiple onChange={(evento) => setFotosAfiliacion(Array.from(evento.target.files ?? []).map((foto) => foto.name))} /></label><p className="fotos-seleccionadas-local">{fotosAfiliacion.length ? `${fotosAfiliacion.length} foto${fotosAfiliacion.length === 1 ? "" : "s"} lista${fotosAfiliacion.length === 1 ? "" : "s"} para subir.` : "Sin fotos seleccionadas todavía."}</p><button type="button" className="boton boton-oscuro boton-continuar-local" onClick={() => setModalAfiliacion(false)}>Volver al catálogo <span>→</span></button></div>}</div>}
    <div className={`toast ${mensaje ? "visible" : ""}`} role="status">{mensaje}</div>
  </>;
}
