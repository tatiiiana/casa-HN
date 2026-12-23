import { exigirRol } from "@/lib/autorizacion";
import PoliticaComisiones from "@/components/finanzas/PoliticaComisiones";

export default async function PoliticaComisionesPage() {
  await exigirRol(["asesor", "administrador", "administrador_operaciones", "administrador_financiero", "super_administrador"]);
  return <PoliticaComisiones />;
}
