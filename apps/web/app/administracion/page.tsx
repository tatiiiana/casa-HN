import DashboardAdminGeneral from "@/app/administracion/DashboardAdminGeneral";
import { exigirRol } from "@/lib/autorizacion";

export default async function AdministracionPage() { await exigirRol(["administrador", "super_administrador"]); return <DashboardAdminGeneral />; }
