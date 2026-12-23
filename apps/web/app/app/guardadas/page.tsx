import { exigirRol } from "@/lib/autorizacion";
import { obtenerPropiedadesGuardadas } from "@/lib/consultas-comprador";
import FavoritosComprador from "@/components/comprador/FavoritosComprador";

export default async function GuardadasPage() {
  const acceso = await exigirRol(["comprador", "arrendatario", "propietario", "asesor"]);
  const guardadas = acceso ? await obtenerPropiedadesGuardadas(acceso.usuario.id) : [];
  return <FavoritosComprador iniciales={guardadas} />;
}
