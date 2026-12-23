import { exigirRol } from "@/lib/autorizacion";
import ReportesFinanzas from "@/components/finanzas/ReportesFinanzas";

export default async function ReportesFinanzasPage() {
  await exigirRol(["administrador", "administrador_financiero", "super_administrador"]);
  return <ReportesFinanzas />;
}
