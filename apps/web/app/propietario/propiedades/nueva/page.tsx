import Link from "next/link";
import FormularioPropiedad from "@/components/propiedades/FormularioPropiedad";
import { exigirRol } from "@/lib/autorizacion";

export default async function NuevaPropiedadPage() {
  await exigirRol(["propietario", "administrador", "super_administrador"]);
  return <main className="panel"><header className="barra-panel"><Link className="marca" href="/propietario">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><p className="ceja">Nueva publicación</p><h1>Cuéntanos sobre tu propiedad.</h1><p className="subtitulo-panel">Registra tu inmueble. Quedará en revisión antes de publicarse en el marketplace.</p><FormularioPropiedad endpoint="/api/propietario/propiedades" titulo="Publica con claridad" descripcion="Agrega los datos básicos y las fotografías que ayudarán a encontrar tu propiedad." etiquetaEnviar="Enviar a revisión" redireccion="/propietario/propiedades" /></main>;
}
