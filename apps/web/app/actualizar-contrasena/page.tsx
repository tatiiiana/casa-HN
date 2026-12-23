"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { crearClienteSupabase } from "@/lib/supabase/cliente";

export default function ActualizarContrasenaPage() {
  const [contrasena, setContrasena] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);
  async function actualizar(evento: FormEvent) {
    evento.preventDefault();
    if (contrasena.length < 8 || contrasena !== confirmacion) { setMensaje("Usa al menos 8 caracteres y confirma la misma contraseña."); return; }
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) { setMensaje("Configura Supabase para actualizar tu contraseña."); return; }
    setGuardando(true);
    const { error } = await crearClienteSupabase().auth.updateUser({ password: contrasena });
    setMensaje(error ? error.message : "Contraseña actualizada. Ya puedes volver a tu cuenta.");
    setGuardando(false);
  }
  return <main className="pantalla-autenticacion"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><div className="tarjeta-autenticacion"><p className="ceja">Seguridad de tu cuenta</p><h1>Elige una nueva<br /><em>contraseña.</em></h1><p className="intro-autenticacion">Usa una contraseña única para proteger tus consultas, visitas y propiedades guardadas.</p><form onSubmit={actualizar}><label>Nueva contraseña<input type="password" minLength={8} value={contrasena} onChange={(evento) => setContrasena(evento.target.value)} required /></label><label>Confirmar contraseña<input type="password" minLength={8} value={confirmacion} onChange={(evento) => setConfirmacion(evento.target.value)} required /></label><button className="boton boton-verde" type="submit" disabled={guardando}>{guardando ? "Actualizando…" : "Actualizar contraseña"} <span>→</span></button></form>{mensaje && <p className="mensaje-formulario">{mensaje}</p>}<p className="enlaces-autenticacion"><Link href="/iniciar-sesion">Volver a iniciar sesión</Link></p></div></main>;
}
