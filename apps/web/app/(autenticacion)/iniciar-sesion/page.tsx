"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { crearClienteSupabase } from "@/lib/supabase/cliente";

const destinosAdministrativos: Record<string, string> = { administrador: "/administracion", administrador_operaciones: "/operaciones", administrador_financiero: "/finanzas", super_administrador: "/administracion" };

async function destinoDeSesion(supabase: ReturnType<typeof crearClienteSupabase>, userId: string) {
  const { data: perfil } = await supabase.from("perfiles").select("rol, perfil_configurado").eq("id", userId).maybeSingle();
  if (!perfil || !perfil.perfil_configurado) return "/seleccionar-perfil";
  if (destinosAdministrativos[perfil.rol]) return destinosAdministrativos[perfil.rol];
  if (perfil.rol === "propietario") return "/propietario";
  if (perfil.rol === "asesor") return "/asesor";
  return "/app";
}

export default function IniciarSesionPage() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargandoGoogle, setCargandoGoogle] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      setMensaje("Configura Supabase en .env.local para activar el acceso.");
      return;
    }
    const supabase = crearClienteSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
    if (error) {
      setMensaje(error.message);
      return;
    }
    setMensaje("Sesión iniciada. Redirigiendo…");
    const siguiente = new URLSearchParams(window.location.search).get("next");
    window.location.assign(siguiente && siguiente.startsWith("/") && !siguiente.startsWith("//") ? siguiente : await destinoDeSesion(supabase, data.user.id));
  }

  async function continuarConGoogle() {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      setMensaje("Configura Supabase en .env.local para activar Google.");
      return;
    }
    setCargandoGoogle(true);
    const { error } = await crearClienteSupabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=/seleccionar-perfil` } });
    if (error) {
      setCargandoGoogle(false);
      setMensaje(error.message);
    }
  }

  return <main className="pantalla-autenticacion"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><div className="tarjeta-autenticacion"><p className="ceja">Bienvenido de vuelta</p><h1>Continúa tu<br /><em>búsqueda.</em></h1><form onSubmit={enviar}><label>Correo electrónico<input type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} required /></label><label>Contraseña<input type="password" value={contrasena} onChange={(evento) => setContrasena(evento.target.value)} required /></label><button className="boton boton-verde" type="submit">Ingresar <span>→</span></button></form><div className="separador-autenticacion"><span>o continúa con</span></div><button className="boton boton-google" type="button" onClick={continuarConGoogle} disabled={cargandoGoogle}>{cargandoGoogle ? "Conectando…" : "Continuar con Google"}</button>{mensaje && <p className="mensaje-formulario">{mensaje}</p>}<p className="enlaces-autenticacion"><Link href="/registrarse">Crear cuenta</Link><Link href="/recuperar-acceso">Olvidé mi contraseña</Link></p></div></main>;
}
