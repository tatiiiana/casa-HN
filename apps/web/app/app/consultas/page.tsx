import { exigirRol } from "@/lib/autorizacion";
import { obtenerConsultasComprador } from "@/lib/consultas-comprador";
import ConsultasComprador from "@/components/comprador/ConsultasComprador";

export default async function ConsultasCompradorPage() {
  const acceso = await exigirRol(["comprador", "arrendatario", "propietario", "asesor"]);
  const consultas = acceso ? await obtenerConsultasComprador(acceso.usuario.id) : [];
  return <ConsultasComprador iniciales={consultas} />;
}
