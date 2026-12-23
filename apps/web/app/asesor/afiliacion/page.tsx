import Link from "next/link";
import { exigirRol } from "@/lib/autorizacion";
import FormularioAfiliacionAsesor from "@/components/autenticacion/FormularioAfiliacionAsesor";

export default async function AfiliacionAsesorPage() {
  await exigirRol(["asesor", "administrador", "administrador_operaciones", "super_administrador"]);
  return <main className="panel"><header className="barra-panel"><Link className="marca" href="/asesor">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><p className="ceja">Afiliación comercial</p><h1>Tu perfil puede abrir más puertas.</h1><p className="subtitulo-panel">Solicita tu afiliación como asesor para captar propiedades, promover inventario y participar en cierres dentro de Honduras.</p><FormularioAfiliacionAsesor /></main>;
}
