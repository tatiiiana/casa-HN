import { exigirRol } from "@/lib/autorizacion";
import BandejaPropietario from "@/components/panel/BandejaPropietario";

export default async function ConsultasPropietarioPage() { await exigirRol(["propietario", "administrador", "super_administrador"]); return <BandejaPropietario />; }
