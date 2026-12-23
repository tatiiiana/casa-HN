"use client";

import { useState, type FormEvent } from "react";

export default function FormularioAfiliacionAsesor() {
  const [biografia, setBiografia] = useState("");
  const [zonas, setZonas] = useState("");
  const [documento, setDocumento] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setGuardando(true);
    const respuesta = await fetch("/api/asesor/afiliacion", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ biografiaProfesional: biografia, zonasDeTrabajo: zonas.split(",").map((zona) => zona.trim()).filter(Boolean), documentoIdentidadUrl: documento || undefined, puedeCaptar: true, puedeCerrar: true }) });
    const resultado = await respuesta.json();
    setMensaje(respuesta.ok ? "Solicitud enviada. Operaciones revisará tu perfil." : resultado.error || "No pudimos enviar tu solicitud.");
    setGuardando(false);
  }

  return <form className="formulario-propiedad-real" onSubmit={enviar}><div className="encabezado-formulario-real"><div><p className="ceja">Afiliación comercial</p><h2>Construye tu red inmobiliaria.</h2><p>Completa estos datos para comenzar. Casa Gavrion revisará tu solicitud y te acompañará en el proceso.</p></div><span>01</span></div><label>Zonas donde trabajas<input value={zonas} onChange={(evento) => setZonas(evento.target.value)} placeholder="Tegucigalpa, San Pedro Sula, La Ceiba" required /><small>Separa cada departamento, municipio o zona con comas.</small></label><label>Cuéntanos sobre tu experiencia<textarea value={biografia} onChange={(evento) => setBiografia(evento.target.value)} placeholder="Las zonas que conoces, tu experiencia y cómo te gustaría ayudar a tus clientes." rows={6} required /></label><label>URL del documento de identidad (opcional)<input type="url" value={documento} onChange={(evento) => setDocumento(evento.target.value)} placeholder="https://…" /></label><button className="boton boton-verde" type="submit" disabled={guardando}>{guardando ? "Enviando…" : "Solicitar afiliación"} <span>→</span></button>{mensaje && <p className="mensaje-formulario">{mensaje}</p>}</form>;
}
