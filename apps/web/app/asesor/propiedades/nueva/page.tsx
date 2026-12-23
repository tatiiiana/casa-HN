import Link from "next/link";
import { exigirRol } from "@/lib/autorizacion";
import FormularioPropiedad from "@/components/propiedades/FormularioPropiedad";

export default async function NuevaPropiedadAsesorPage() {
  await exigirRol(["asesor", "administrador", "administrador_operaciones", "super_administrador"]);
  return <main className="panel"><header className="barra-panel"><Link className="marca" href="/asesor">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><p className="ceja">Captar una propiedad</p><h1>Registra un inmueble con autorización.</h1><p className="subtitulo-panel">El asesor puede iniciar la publicación, pero la propiedad pasará por autorización del propietario y revisión de operaciones antes de hacerse pública.</p><FormularioPropiedad endpoint="/api/asesor/propiedades" titulo="Captura con confianza" descripcion="Agrega los datos, la ubicación y las fotografías del inmueble autorizado." etiquetaEnviar="Enviar a revisión" redireccion="/asesor" /></main>;
}
