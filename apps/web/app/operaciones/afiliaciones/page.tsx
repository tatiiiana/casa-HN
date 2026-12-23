import { exigirRol } from "@/lib/autorizacion";
import GestionAfiliaciones from "@/components/operaciones/GestionAfiliaciones";

export default async function AfiliacionesOperacionesPage() {
  await exigirRol(["administrador", "administrador_operaciones", "super_administrador"]);
  return <GestionAfiliaciones />;
}
