import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const rutasProtegidas = ["/app", "/propietario", "/asesor", "/administracion", "/operaciones", "/finanzas", "/seleccionar-perfil"];

export async function middleware(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (request.nextUrl.pathname.startsWith("/api/")) {
    if (url && clave) return respuesta;
    return NextResponse.json({ error: "Servicio temporalmente no disponible. Inténtalo más tarde." }, { status: 503 });
  }
  if (!url) {
    const perfil:Record<string,string>={app:"Comprador",asesor:"Asesor",propietario:"Propietario",operaciones:"Operaciones",administracion:"Superadmin",finanzas:"Finanzas","registrarse":"Propietario","iniciar-sesion":"Comprador","seleccionar-perfil":"Comprador"};
    const destino=perfil[request.nextUrl.pathname.slice(1)];
    if(destino)return NextResponse.redirect(new URL("/recorrido?perfil="+destino,request.url));
    return respuesta;
  }
  if (!clave) return respuesta;
  const supabase = createServerClient(url, clave, { cookies: { getAll: () => request.cookies.getAll(), setAll(cookiesToSet) { cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value)); respuesta = NextResponse.next({ request }); cookiesToSet.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options)); } } });
  const { data: { user } } = await supabase.auth.getUser();
  const requiereAcceso = rutasProtegidas.some((ruta) => request.nextUrl.pathname.startsWith(ruta));
  if (!requiereAcceso) return respuesta;
  if (!user) return NextResponse.redirect(new URL("/iniciar-sesion", request.url));
  return respuesta;
}

export const config = { matcher: ["/iniciar-sesion","/registrarse","/app/:path*", "/propietario/:path*", "/asesor/:path*", "/administracion/:path*", "/seleccionar-perfil", "/operaciones/:path*", "/finanzas/:path*", "/api/administracion/:path*", "/api/finanzas/:path*", "/api/operaciones/:path*", "/api/asesor/:path*", "/api/propietario/:path*"] };
