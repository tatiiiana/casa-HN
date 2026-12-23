import { exigirRol } from "@/lib/autorizacion";
import EditorPropiedad from "@/components/propiedades/EditorPropiedad";

type Contexto = { params: Promise<{ id: string }> };
export default async function EditarPropiedadAsesorPage({ params }: Contexto) { const { id } = await params; await exigirRol(["asesor", "administrador", "administrador_operaciones", "super_administrador"]); return <EditorPropiedad propiedadId={id} regreso="/asesor" />; }
