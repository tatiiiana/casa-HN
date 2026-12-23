import { exigirRol } from "@/lib/autorizacion";
import PerfilComprador from "@/components/comprador/PerfilComprador";

export default async function PerfilCompradorPage() {
  await exigirRol(["comprador", "arrendatario", "propietario", "asesor"]);
  return <PerfilComprador />;
}
