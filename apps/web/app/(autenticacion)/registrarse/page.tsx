"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { crearClienteSupabase } from "@/lib/supabase/cliente";

export default function RegistrarsePage() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargandoGoogle, setCargandoGoogle] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      setMensaje("Configura Supabase en .env.local para activar el registro.");
      return;
    }
    const { data, error } = await crearClienteSupabase().auth.signUp({ email: correo, password: contrasena, options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/seleccionar-perfil`, data: { nombre_publico: nombre } } });
    if (error) {
      setMensaje(error.message);
      return;
    }
    if (data.session) {
      window.location.assign("/seleccionar-perfil");
      return;
    }
    setMensaje("Cuenta creada. Confirma tu correo y después elige tu perfil.");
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

  return <main className="pantalla-autenticacion"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><div className="tarjeta-autenticacion"><p className="ceja">Únete a Casa Gavrion</p><h1>Regístrate con nosotros.<br /><em>Forma parte de nuestra comunidad.</em></h1><p className="intro-autenticacion">Crea tu cuenta en pocos pasos y elige cómo quieres participar en nuestro marketplace.</p><form onSubmit={enviar}><label>Nombre<input value={nombre} onChange={(evento) => setNombre(evento.target.value)} required /></label><label>Correo electrónico<input type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} required /></label><label>Contraseña<input type="password" minLength={8} value={contrasena} onChange={(evento) => setContrasena(evento.target.value)} required /></label><button className="boton boton-verde" type="submit">Crear cuenta <span>→</span></button></form><div className="separador-autenticacion"><span>o continúa con</span></div><button className="boton boton-google" type="button" onClick={continuarConGoogle} disabled={cargandoGoogle}>{cargandoGoogle ? "Conectando…" : "Continuar con Google"}</button>{mensaje && <p className="mensaje-formulario">{mensaje}</p>}<p className="enlaces-autenticacion"><Link href="/iniciar-sesion">Ya tengo cuenta</Link></p></div></main>;
}
