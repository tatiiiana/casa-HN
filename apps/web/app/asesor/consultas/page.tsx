import { exigirRol } from "@/lib/autorizacion";
import CentroCierres from "@/components/panel/CentroCierres";

export default async function ConsultasAsesorPage() { await exigirRol(["asesor", "administrador", "administrador_operaciones", "super_administrador"]); return <CentroCierres vista="consultas" />; }
