import { exigirRol } from "@/lib/autorizacion";
import CentroComisiones from "@/components/panel/CentroComisiones";

export default async function ComisionesFinanzasPage() { await exigirRol(["administrador", "administrador_financiero", "super_administrador"]); return <CentroComisiones />; }
