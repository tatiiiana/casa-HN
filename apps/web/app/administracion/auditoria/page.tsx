import { exigirRol } from "@/lib/autorizacion";
import AuditoriaAdmin from "@/components/administracion/AuditoriaAdmin";

export default async function AuditoriaPage() {
  await exigirRol(["administrador", "administrador_operaciones", "administrador_financiero", "super_administrador"]);
  return <AuditoriaAdmin />;
}
