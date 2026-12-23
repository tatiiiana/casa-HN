"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

type Perfil = { nombre_publico?: string; correo?: string; telefono?: string; biografia?: string; rol?: string; esta_activo?: boolean };

export default function PerfilComprador() {
  const [perfil, setPerfil] = useState<Perfil>({});
  const [mensaje, setMensaje] = useState("Cargando perfil…");
  const [guardando, setGuardando] = useState(false);
  useEffect(() => { void fetch("/api/app/perfil", { cache: "no-store" }).then((respuesta) => respuesta.json()).then((resultado) => { if (resultado.perfil) { setPerfil(resultado.perfil); setMensaje(""); } else setMensaje(resultado.error || "No pudimos cargar tu perfil."); }); }, []);
  async function guardar(evento: FormEvent) { evento.preventDefault(); setGuardando(true); const respuesta = await fetch("/api/app/perfil", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombrePublico: perfil.nombre_publico, telefono: perfil.telefono, biografia: perfil.biografia }) }); const resultado = await respuesta.json(); setMensaje(respuesta.ok ? "Perfil actualizado." : resultado.error || "No pudimos guardar tu perfil."); if (respuesta.ok) setPerfil((actual) => ({ ...actual, ...resultado.perfil })); setGuardando(false); }
  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href="/app">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/app/notificaciones">Notificaciones ↗</Link></header><p className="ceja">Tu cuenta</p><h1>Mi perfil</h1><p className="subtitulo-panel">Mantén actualizados tus datos para que Casa Gavrion pueda acompañarte mejor.</p>{mensaje && <p className="mensaje-centro">{mensaje}</p>}<form className="formulario-propiedad-real tarjeta-perfil-comprador" onSubmit={guardar}><label>Nombre público<input value={perfil.nombre_publico || ""} onChange={(evento) => setPerfil((actual) => ({ ...actual, nombre_publico: evento.target.value }))} required /></label><label>Correo electrónico<input value={perfil.correo || ""} readOnly /><small>El correo se administra desde tu cuenta de autenticación.</small></label><label>Teléfono<input value={perfil.telefono || ""} onChange={(evento) => setPerfil((actual) => ({ ...actual, telefono: evento.target.value }))} placeholder="+504 9999-9999" /></label><label>Sobre ti<textarea value={perfil.biografia || ""} onChange={(evento) => setPerfil((actual) => ({ ...actual, biografia: evento.target.value }))} rows={5} placeholder="Cuéntanos cómo podemos ayudarte." /></label><button className="boton boton-verde" type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Guardar perfil"} <span>→</span></button></form><div className="acciones-perfil-comprador"><Link className="boton-pequeno" href="/actualizar-contrasena">Cambiar contraseña</Link><span>Perfil: {perfil.rol || "comprador"}</span></div></main>;
}
