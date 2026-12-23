"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { crearClienteSupabase } from "@/lib/supabase/cliente";

const perfiles = [
  { rol: "comprador", numero: "01", nombre: "Comprador / arrendatario", detalle: "Busca propiedades, guarda tus favoritas y coordina visitas.", color: "#5b806b", destino: "/app" },
  { rol: "propietario", numero: "02", nombre: "Propietario", detalle: "Publica y administra tus inmuebles para vender o alquilar.", color: "#9a7445", destino: "/propietario" },
  { rol: "asesor", numero: "03", nombre: "Asesor inmobiliario", detalle: "Capta, promueve propiedades y acompaña oportunidades hasta el cierre.", color: "#3e6658", destino: "/asesor" },
] as const;

function destinoPorRol(rol: string) {
  if (rol === "propietario") return "/propietario";
  if (rol === "asesor") return "/asesor";
  return "/app";
}

export default function SelectorPerfilPublico() {
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargarPerfil() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
        if (activo) setCargando(false);
        return;
      }
      const supabase = crearClienteSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.assign("/iniciar-sesion");
        return;
      }
      const { data: perfil } = await supabase.from("perfiles").select("rol, perfil_configurado").eq("id", user.id).maybeSingle();
      if (perfil?.perfil_configurado) {
        window.location.assign(destinoPorRol(perfil.rol));
        return;
      }
      if (activo) setCargando(false);
    }
    void cargarPerfil();
    return () => { activo = false; };
  }, []);

  async function elegirPerfil(rol: (typeof perfiles)[number]["rol"]) {
    setGuardando(rol);
    setMensaje("");
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      window.location.assign(destinoPorRol(rol));
      return;
    }
    const respuesta = await fetch("/api/perfil/rol", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rol }) });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      setGuardando("");
      setMensaje(resultado.error || "No pudimos guardar tu selección.");
      return;
    }
    window.location.assign(destinoPorRol(rol));
  }

  return <main className="selector-acceso"><header className="barra-panel-rol"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Volver al sitio ↗</Link></header><section className="selector-acceso-contenido"><p className="ceja">Tu cuenta Casa Gavrion</p><h1>¿Cómo quieres<br /><em>participar?</em></h1><p className="subtitulo-selector">Elige tu perfil para preparar una experiencia hecha para ti. Podrás completar más información después.</p>{cargando ? <p className="estado-selector">Estamos preparando tus opciones…</p> : <div className="opciones-perfil-publico">{perfiles.map((perfil) => <button className="tarjeta-perfil-publico" type="button" key={perfil.rol} onClick={() => elegirPerfil(perfil.rol)} disabled={Boolean(guardando)}><span style={{ background: perfil.color }}>{perfil.numero}</span><strong>{perfil.nombre}</strong><small>{perfil.detalle}</small><b>{guardando === perfil.rol ? "Guardando…" : "Elegir →"}</b></button>)}</div>}{mensaje && <p className="mensaje-selector" role="alert">{mensaje}</p>}<p className="nota-selector">Los perfiles de operaciones, finanzas y superadministración son internos y se asignan por Casa Gavrion.</p></section></main>;
}
