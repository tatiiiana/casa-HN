import { redirect } from "next/navigation";
import { exigirRol } from "@/lib/autorizacion";

export default async function VerificacionPropiedadesPage() { await exigirRol(["administrador", "administrador_operaciones", "super_administrador"]); redirect("/operaciones/propiedades"); }
