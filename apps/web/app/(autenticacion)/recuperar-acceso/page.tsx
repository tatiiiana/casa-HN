"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { crearClienteSupabase } from "@/lib/supabase/cliente";

export default function RecuperarAccesoPage() { const [correo, setCorreo] = useState(""); const [mensaje, setMensaje] = useState(""); async function enviar(evento: FormEvent) { evento.preventDefault(); if (!process.env.NEXT_PUBLIC_SUPABASE_URL) { setMensaje("Configura Supabase en .env.local para activar la recuperación."); return; } const { error } = await crearClienteSupabase().auth.resetPasswordForEmail(correo, { redirectTo: `${window.location.origin}/actualizar-contrasena` }); setMensaje(error ? error.message : "Te enviamos un enlace para recuperar tu acceso."); } return <main className="pantalla-autenticacion"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><div className="tarjeta-autenticacion"><p className="ceja">Recupera tu acceso</p><h1>Vuelve a tu<br /><em>búsqueda.</em></h1><form onSubmit={enviar}><label>Correo electrónico<input type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} required /></label><button className="boton boton-verde" type="submit">Enviar enlace <span>→</span></button></form>{mensaje && <p className="mensaje-formulario">{mensaje}</p>}<p className="enlaces-autenticacion"><Link href="/iniciar-sesion">Volver a ingresar</Link></p></div></main>; }
