import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaAfiliacionAsesor } from "@/lib/validaciones";

export async function POST(request: Request) {
  const resultado = esquemaAfiliacionAsesor.safeParse(await request.json());
  if (!resultado.success) return NextResponse.json({ error: "Revisa los datos de afiliación.", detalles: resultado.error.flatten() }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const datos = resultado.data;
  const { error } = await supabase.from("afiliaciones_asesor").upsert({ perfil_id: user.id, biografia_profesional: datos.biografiaProfesional, zonas_de_trabajo: datos.zonasDeTrabajo, documento_identidad_url: datos.documentoIdentidadUrl, puede_captar: datos.puedeCaptar, puede_cerrar: datos.puedeCerrar, estado: "solicitud" }, { onConflict: "perfil_id" });
  if (error) return NextResponse.json({ error: "No pudimos registrar la solicitud de afiliación." }, { status: 500 });
  return NextResponse.json({ ok: true, mensaje: "Solicitud enviada a operaciones." }, { status: 201 });
}
