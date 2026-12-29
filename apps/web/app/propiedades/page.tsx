import Link from "next/link";
import CatalogoPropiedades from "@/components/catalogo/CatalogoPropiedades";
import { obtenerPropiedadesPublicas } from "@/lib/consultas-propiedades";

type Parametros = Promise<Record<string, string | string[] | undefined>>;

export default async function PropiedadesPage({ searchParams }: { searchParams: Parametros }) {
  const parametros = await searchParams;
  const valor = (nombre: string) => {
    const valorActual = parametros[nombre];
    return Array.isArray(valorActual) ? valorActual[0] : valorActual;
  };
  const propiedades = await obtenerPropiedadesPublicas({
    busqueda: valor("busqueda"),
    operacion: valor("operacion") === "alquiler" ? "alquiler" : valor("operacion") === "venta" ? "venta" : undefined,
    tipoPropiedad: valor("tipo"),
    regionId: valor("regionId"),
    precioMaximo: valor("precioMaximo") ? Number(valor("precioMaximo")) : undefined,
  });
  return (
    <main className="pagina-catalogo">
      <div className="barra-catalogo"><Link className="marca" href="/">⌂ Casa <b>HN</b></Link><Link className="enlace-flecha" href="/">Volver al inicio ↗</Link></div>
      <p className="ceja">Catálogo Casa HN</p>
      <h1>Encuentra tu próximo lugar.</h1>
      <p className="subtitulo-catalogo">Explora propiedades verificadas y filtra los espacios que hacen sentido para tu vida.</p>
      <CatalogoPropiedades key={valor("zona")} zona={valor("zona")} propiedades={propiedades} />
    </main>
  );
}
