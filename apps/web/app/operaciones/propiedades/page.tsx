import Link from "next/link";
import GestionPropiedades from "@/components/operaciones/GestionPropiedades";
import { obtenerInventarioOperacion } from "@/lib/consultas-operaciones";
import { exigirRol } from "@/lib/autorizacion";

export default async function GestionPropiedadesPage() {
  await exigirRol(["administrador", "administrador_operaciones", "super_administrador"]);
  const propiedades = await obtenerInventarioOperacion();
  return <main className="panel panel-inventario"><header className="barra-panel"><Link className="marca" href="/operaciones">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><GestionPropiedades propiedadesIniciales={propiedades} /></main>;
}
