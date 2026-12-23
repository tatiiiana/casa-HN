import { exigirRol } from "@/lib/autorizacion";
import GestionAsignaciones from "@/components/operaciones/GestionAsignaciones";

export default async function AsignacionesOperacionesPage() {
  await exigirRol(["administrador", "administrador_operaciones", "super_administrador"]);
  return <GestionAsignaciones />;
}
