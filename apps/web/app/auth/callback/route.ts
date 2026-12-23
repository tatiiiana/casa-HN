import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET(request: Request) { const url = new URL(request.url); const code = url.searchParams.get("code"); if (code) { const supabase = await crearClienteSupabaseServidor(); await supabase.auth.exchangeCodeForSession(code); } const siguiente = url.searchParams.get("next"); const destino = siguiente && siguiente.startsWith("/") && !siguiente.startsWith("//") ? siguiente : "/seleccionar-perfil"; return NextResponse.redirect(new URL(destino, request.url)); }
