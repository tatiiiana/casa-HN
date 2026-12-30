"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PropiedadCatalogo } from "@/lib/datos-demostracion";

import {useInventario} from "@/components/InventarioLocal";
export default function CatalogoPropiedades({ propiedades:base, zona = "" }: { zona?: string; propiedades: PropiedadCatalogo[] }) {
  const propiedades=useInventario(base);
  const [busqueda, setBusqueda] = useState(zona);
  const [operacion, setOperacion] = useState("todas");
  const [tipo, setTipo] = useState("todos");
  const [precioMaximo, setPrecioMaximo] = useState(10000000);
  const resultados = useMemo(() => propiedades.filter((propiedad) => {
    const texto = `${propiedad.titulo} ${propiedad.zona} ${propiedad.ubicacion || ""}`.toLowerCase();
    return (!busqueda || texto.includes(busqueda.toLowerCase())) && (operacion === "todas" || propiedad.operacion.toLowerCase() === operacion) && (tipo === "todos" || propiedad.tipoPropiedad?.toLowerCase() === tipo) && (propiedad.precioNumerico || 0) <= precioMaximo;
  }), [busqueda, operacion, tipo, precioMaximo, propiedades]);

  return <>
    <div className="filtros-catalogo">
      <input value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Busca por ciudad o zona" aria-label="Buscar propiedades" />
      <select value={operacion} onChange={(evento) => setOperacion(evento.target.value)} aria-label="Filtrar por operación"><option value="todas">Todas las operaciones</option><option value="venta">Venta</option><option value="alquiler">Alquiler</option></select>
      <select value={tipo} onChange={(evento) => setTipo(evento.target.value)} aria-label="Filtrar por tipo"><option value="todos">Todos los tipos</option><option value="casa">Casas</option><option value="apartamento">Apartamentos</option></select>
      <label>Hasta HNL {precioMaximo.toLocaleString("es-HN")}<input type="range" min="10000" max="50000000" step="10000" value={precioMaximo} onChange={(evento) => setPrecioMaximo(Number(evento.target.value))} /></label>
    </div>
    <p className="resultado-catalogo">{resultados.length === 1 ? "1 propiedad encontrada" : resultados.length + " propiedades encontradas"}</p>
    {!resultados.length && <Link href="/propiedades" className="enlace-flecha" onClick={() => { setBusqueda(""); setOperacion("todas"); setTipo("todos"); setPrecioMaximo(50000000); }}>Ver todas las propiedades →</Link>}
    <div className="rejilla-propiedades rejilla-catalogo">{resultados.map((propiedad) => <Link className="tarjeta-propiedad" href={`/propiedades/${propiedad.slug || propiedad.id}`} key={propiedad.id} aria-label={`Ver detalles de ${propiedad.titulo}`}><div className="foto-propiedad" style={{ backgroundImage: `url(${propiedad.imagen})` }}>{propiedad.destacada && <span className="etiqueta">Destacada</span>}</div><div className="datos-propiedad"><div><p className="tipo-propiedad">{propiedad.operacion} · {propiedad.zona}</p><h3>{propiedad.titulo}</h3><p className="detalle">{propiedad.detalle}</p></div><strong className="precio">{propiedad.precio}</strong></div><span className="ver-propiedad">Ver propiedad <span>→</span></span></Link>)}</div>
  </>;
}
