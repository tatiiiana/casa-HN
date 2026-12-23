import { exigirRol } from "@/lib/autorizacion";
import { obtenerVisitasComprador } from "@/lib/consultas-comprador";
import AgendaComprador from "@/components/comprador/AgendaComprador";

export default async function VisitasCompradorPage() {
  const acceso = await exigirRol(["comprador", "arrendatario", "propietario", "asesor"]);
  const visitas = acceso ? await obtenerVisitasComprador(acceso.usuario.id) : [];
  return <AgendaComprador iniciales={visitas} />;
}
