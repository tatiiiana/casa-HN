import { exigirRol } from "@/lib/autorizacion";
import GestionUsuarios from "@/components/administracion/GestionUsuarios";

export default async function UsuariosAdministracionPage() {
  await exigirRol(["administrador", "super_administrador"]);
  return <GestionUsuarios />;
}
