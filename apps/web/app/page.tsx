import PaginaInicio from "@/components/inicio/PaginaInicio";
import { obtenerPropiedadesPublicas } from "@/lib/consultas-propiedades";

export default async function HomePage() {
  const propiedades = await obtenerPropiedadesPublicas();
  return <PaginaInicio propiedadesIniciales={propiedades} />;
}
