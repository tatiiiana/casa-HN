import { exigirRol } from "@/lib/autorizacion";
import CentroComisiones from "@/components/panel/CentroComisiones";

export default async function ComisionesAsesorPage() {
  await exigirRol(["asesor", "administrador", "administrador_operaciones", "super_administrador"]);
  return <CentroComisiones asesor />;
}
