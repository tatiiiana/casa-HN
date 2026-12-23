"use client";

import { useState, type ChangeEvent } from "react";

export default function CargadorComprobante({ comisionId }: { comisionId: string }) {
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  async function subir(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const formulario = new FormData(); formulario.append("comisionId", comisionId); formulario.append("archivo", archivo);
    setCargando(true);
    const respuesta = await fetch("/api/finanzas/comprobantes", { method: "POST", body: formulario });
    const resultado = await respuesta.json().catch(() => ({}));
    setCargando(false); evento.target.value = "";
    setMensaje(respuesta.ok ? "Comprobante registrado." : String(resultado.error || "No pudimos cargar el comprobante."));
  }
  return <label className="cargador-comprobante">{cargando ? "Cargando…" : "Adjuntar comprobante"}<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={subir} disabled={cargando} />{mensaje && <small>{mensaje}</small>}</label>;
}
