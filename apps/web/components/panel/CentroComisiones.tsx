"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Registro = Record<string, unknown>;
function relacion(valor: unknown): Registro { if (Array.isArray(valor)) return (valor[0] as Registro) || {}; return (valor as Registro) || {}; }

export default function CentroComisiones({ asesor = false }: { asesor?: boolean }) {
  const [comisiones, setComisiones] = useState<Registro[]>([]);
  const [oportunidades, setOportunidades] = useState<Registro[]>([]);
  const [mensaje, setMensaje] = useState("Cargando información…");
  const [monto, setMonto] = useState("");
  const [porcentaje, setPorcentaje] = useState("5");
  const [creando, setCreando] = useState("");
  const [regla, setRegla] = useState({ porcentaje_captacion: 30, porcentaje_cierre: 30 });
  const endpoint = asesor ? "/api/asesor/comisiones" : "/api/finanzas/comisiones";

  async function cargar() {
    const respuesta = await fetch(endpoint, { cache: "no-store" });
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) { setMensaje(resultado.error || "No pudimos cargar las comisiones."); return; }
    setComisiones((resultado.comisiones || []) as Registro[]);
    setMensaje("");
    if (!asesor) {
      const oportunidadesRespuesta = await fetch("/api/finanzas/oportunidades", { cache: "no-store" });
      const oportunidadesResultado = await oportunidadesRespuesta.json().catch(() => ({}));
      if (oportunidadesRespuesta.ok) setOportunidades((oportunidadesResultado.oportunidades || []) as Registro[]);
      const reglaRespuesta = await fetch("/api/finanzas/reglas", { cache: "no-store" });
      const reglaResultado = await reglaRespuesta.json().catch(() => ({}));
      if (reglaRespuesta.ok && reglaResultado.regla) setRegla(reglaResultado.regla);
    }
  }

  useEffect(() => { void cargar(); }, [endpoint]);

  async function crearComision(oportunidad: Registro) {
    const propiedad = relacion(oportunidad.propiedades);
    const valor = Number(monto || oportunidad.valor_estimado || 0);
    const porcentajeTotal = Number(porcentaje || 0);
    if (!valor || !porcentajeTotal) { setMensaje("Indica el monto de la operación y el porcentaje de comisión."); return; }
    setCreando(String(oportunidad.id));
    const montoTotal = valor * porcentajeTotal / 100;
    const montoCaptacion = montoTotal * Number(regla.porcentaje_captacion || 30) / 100;
    const montoCierre = montoTotal * Number(regla.porcentaje_cierre || 30) / 100;
    const respuesta = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propiedadId: oportunidad.propiedad_id, oportunidadId: oportunidad.id, moneda: String(propiedad.moneda || "HNL"), montoTotal, porcentajeTotal, participantes: [{ perfilId: oportunidad.asesor_id, concepto: "Participación por captación", porcentaje: Number(regla.porcentaje_captacion || 30), monto: montoCaptacion }, { perfilId: oportunidad.asesor_id, concepto: "Participación por cierre", porcentaje: Number(regla.porcentaje_cierre || 30), monto: montoCierre }] }) });
    const resultado = await respuesta.json().catch(() => ({}));
    setCreando("");
    setMensaje(respuesta.ok ? "Comisión proyectada correctamente." : (resultado.error || "No pudimos crear la comisión."));
    if (respuesta.ok) await cargar();
  }

  async function actualizar(id: string, estado: string) {
    const respuesta = await fetch(`${endpoint}/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ estado }) });
    const resultado = await respuesta.json().catch(() => ({}));
    setMensaje(respuesta.ok ? "Estado de comisión actualizado." : (resultado.error || "No pudimos actualizar la comisión."));
    if (respuesta.ok) await cargar();
  }

  async function validarCierre(id: string) {
    const respuesta = await fetch(`${endpoint}/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ validarCierre: true }) });
    const resultado = await respuesta.json().catch(() => ({}));
    setMensaje(respuesta.ok ? "Cierre validado. Ya se puede aprobar el pago." : (resultado.error || "No pudimos validar el cierre."));
    if (respuesta.ok) await cargar();
  }

  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href={asesor ? "/asesor" : "/finanzas"}>← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">{asesor ? "Mi participación" : "Administración financiera"}</p><h1>{asesor ? "Mis comisiones" : "Comisiones y pagos"}</h1><p className="subtitulo-panel">{asesor ? "Consulta el porcentaje y el estado de cada participación." : "Proyecta, aprueba y registra los pagos de cada cierre."}</p></div></div>{mensaje && <p className="mensaje-centro">{mensaje}</p>}{!asesor && <section className="bloque-finanzas"><div><p className="ceja">Cierres ganados</p><h2>Preparar una comisión</h2><p>Define el monto de la operación y la tasa total. El asesor de la oportunidad quedará como participante inicial.</p></div><div className="campos-dobles"><label>Monto de operación en HNL<input type="number" min="0" value={monto} onChange={(evento) => setMonto(evento.target.value)} placeholder="1850000" /></label><label>Porcentaje total<input type="number" min="0" max="100" step="0.1" value={porcentaje} onChange={(evento) => setPorcentaje(evento.target.value)} /></label></div>{oportunidades.filter((oportunidad) => oportunidad.estado === "ganada").length === 0 ? <p className="nota-finanzas">Las oportunidades marcadas como ganadas aparecerán aquí.</p> : <div className="lista-oportunidades-finanzas">{oportunidades.filter((oportunidad) => oportunidad.estado === "ganada").map((oportunidad) => { const propiedad = relacion(oportunidad.propiedades); const asesorPerfil = relacion(oportunidad.asesor); return <div className="fila-oportunidad-finanzas" key={String(oportunidad.id)}><span><strong>{String(propiedad.titulo || "Propiedad")}</strong><small>{String(asesorPerfil.nombre_publico || "Asesor sin nombre")}</small></span><button className="boton-pequeno boton-verde" disabled={creando === String(oportunidad.id)} onClick={() => void crearComision(oportunidad)}>{creando === String(oportunidad.id) ? "Creando…" : "Proyectar comisión"}</button></div>; })}</div>}</section>}{comisiones.length === 0 ? <div className="estado-vacio-real"><h2>Aún no hay comisiones.</h2><p>Cuando una oportunidad se registre, sus participaciones aparecerán aquí.</p></div> : <section className="lista-centro-real">{comisiones.map((registro) => { const comision = asesor ? relacion(registro.comisiones) : registro; const propiedad = relacion(comision.propiedades); const estado = String(asesor ? registro.estado : comision.estado); return <article className="tarjeta-centro-real" key={String(asesor ? registro.id : registro.id)}><div className="tarjeta-centro-cabecera"><div><p className="ceja">{String(registro.concepto || "Comisión")}</p><h2>{String(propiedad.titulo || "Propiedad")}</h2><p>{String(comision.moneda || "HNL")} {Number(asesor ? registro.monto : comision.monto_total || 0).toLocaleString("es-HN")}</p></div><span className={`estado-centro estado-${estado}`}>{estado}</span></div><div className="detalle-centro"><strong>{asesor ? `${Number(registro.porcentaje || 0)}% · Tu participación` : `${Number(comision.porcentaje_total || 0)}% · Total de operación`}</strong><p>{String(comision.notas || "Sin notas")}</p></div>{!asesor && <div className="acciones-centro">{!comision.cierre_validado && <button className="boton-pequeno boton-verde" type="button" onClick={() => void validarCierre(String(comision.id))}>Validar cierre</button>}<select value={estado} onChange={(evento) => void actualizar(String(comision.id), evento.target.value)}><option value="proyectada">Proyectada</option><option value="generada">Generada</option><option value="aprobada">Aprobada</option><option value="pagada">Pagada</option><option value="cancelada">Cancelada</option></select></div>}</article>; })}</section>}</main>;
}
