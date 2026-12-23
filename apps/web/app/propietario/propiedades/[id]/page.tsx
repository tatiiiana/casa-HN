import { exigirRol } from "@/lib/autorizacion";
import EditorPropiedad from "@/components/propiedades/EditorPropiedad";

type Contexto = { params: Promise<{ id: string }> };
export default async function EditarPropiedadPropietarioPage({ params }: Contexto) { const { id } = await params; await exigirRol(["propietario", "administrador", "super_administrador"]); return <EditorPropiedad propiedadId={id} regreso="/propietario/propiedades" />; }
