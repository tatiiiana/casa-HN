import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { respuestaErrorInterno } from "@/lib/respuestas-api";

const rolesFinanzas = ["administrador", "administrador_financiero", "super_administrador"];
const tiposPermitidos = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const maximoBytes = 10 * 1024 * 1024;
type ComprobanteLista = { ruta_almacenamiento: string; [campo: string]: unknown };

async function contexto() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, autorizado: false };
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  return { supabase, user, autorizado: rolesFinanzas.includes(String(perfil?.rol)) };
}

export async function GET(request: Request) {
  const actual = await contexto();
  if (!actual.user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  if (!actual.autorizado) return NextResponse.json({ error: "No tienes permisos financieros." }, { status: 403 });
  const comisionId = new URL(request.url).searchParams.get("comisionId");
  let consulta = actual.supabase.from("comprobantes_pago").select("id,comision_id,participante_id,nombre_archivo,ruta_almacenamiento,url_publica,mime_type,tamano_bytes,subido_por,creado_en").order("creado_en", { ascending: false });
  if (comisionId) consulta = consulta.eq("comision_id", comisionId);
  const { data, error } = await consulta;
  if (error) return NextResponse.json({ error: "No pudimos cargar los comprobantes." }, { status: 500 });
  const comprobantes = await Promise.all((data || []).map(async (comprobante: ComprobanteLista) => {
    const { data: firmado } = await actual.supabase.storage.from("comprobantes").createSignedUrl(String(comprobante.ruta_almacenamiento), 600);
    const { ruta_almacenamiento: _ruta, ...detalle } = comprobante;
    return { ...detalle, url: firmado?.signedUrl || null };
  }));
  return NextResponse.json({ comprobantes });
}

export async function POST(request: Request) {
  const actual = await contexto();
  if (!actual.user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  if (!actual.autorizado) return NextResponse.json({ error: "No tienes permisos financieros." }, { status: 403 });
  const formulario = await request.formData();
  const archivo = formulario.get("archivo");
  const comisionId = String(formulario.get("comisionId") || "");
  const participanteId = String(formulario.get("participanteId") || "") || null;
  if (!(archivo instanceof File) || !comisionId) return NextResponse.json({ error: "Comisión y comprobante son obligatorios." }, { status: 400 });
  if (!tiposPermitidos.has(archivo.type) || archivo.size > maximoBytes) return NextResponse.json({ error: "El comprobante debe ser PDF o imagen de hasta 10 MB." }, { status: 400 });
  const ruta = `${actual.user.id}/${comisionId}/${crypto.randomUUID()}-${archivo.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const { error: storageError } = await actual.supabase.storage.from("comprobantes").upload(ruta, archivo, { contentType: archivo.type, upsert: false });
  if (storageError) return respuestaErrorInterno(storageError, "subir comprobante de pago", "No pudimos guardar el archivo del comprobante.");
  const { data, error } = await actual.supabase.from("comprobantes_pago").insert({ comision_id: comisionId, participante_id: participanteId, nombre_archivo: archivo.name, ruta_almacenamiento: ruta, mime_type: archivo.type, tamano_bytes: archivo.size, subido_por: actual.user.id }).select("id,comision_id,participante_id,nombre_archivo,mime_type,tamano_bytes,creado_en").single();
  if (error) { await actual.supabase.storage.from("comprobantes").remove([ruta]); return respuestaErrorInterno(error, "relacionar comprobante de pago", "El comprobante se cargó, pero no pudimos relacionarlo."); }
  return NextResponse.json({ comprobante: data }, { status: 201 });
}
