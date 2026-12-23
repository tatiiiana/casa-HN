"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ReglaFinanciera from "@/components/finanzas/ReglaFinanciera";
import CargadorComprobante from "@/components/finanzas/CargadorComprobante";

type Registro = Record<string, unknown>;
function relacion(valor: unknown): Registro { if (Array.isArray(valor)) return (valor[0] as Registro) || {}; return (valor as Registro) || {}; }

export default function ReportesFinanzas() {
  const [reporte, setReporte] = useState<{ resumen?: Record<string, number>; comisiones?: Registro[]; oportunidades?: Registro[] }>({});
  const [mensaje, setMensaje] = useState("Cargando reporte…");
  useEffect(() => { void fetch("/api/finanzas/reportes", { cache: "no-store" }).then((respuesta) => respuesta.json()).then((resultado) => { setReporte(resultado); setMensaje(resultado.error || ""); }); }, []);
  const resumen = reporte.resumen || {};
  return <main className="panel panel-operativo"><header className="barra-panel"><Link className="marca" href="/finanzas">← Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/finanzas/comisiones">Comisiones ↗</Link></header><div className="cabecera-lista-real"><div><p className="ceja">Análisis financiero</p><h1>Reportes de operación</h1><p className="subtitulo-panel">Consulta cierres ganados, comisiones proyectadas y pagos registrados.</p></div></div>{mensaje && <p className="mensaje-centro">{mensaje}</p>}<ReglaFinanciera /><section className="tarjetas-panel"><div className="tarjeta-metrica"><span>Proyectado</span><strong>HNL {Number(resumen.totalProyectado || 0).toLocaleString("es-HN")}</strong><small>Comisiones registradas</small></div><div className="tarjeta-metrica"><span>Pagado</span><strong>HNL {Number(resumen.totalPagado || 0).toLocaleString("es-HN")}</strong><small>Liquidaciones marcadas</small></div><div className="tarjeta-metrica"><span>Pendientes</span><strong>{Number(resumen.pendientes || 0)}</strong><small>Por revisar o pagar</small></div><div className="tarjeta-metrica"><span>Cierres ganados</span><strong>{Number(resumen.ganadas || 0)}</strong><small>De {Number(resumen.oportunidades || 0)} oportunidades</small></div></section><section className="lista-centro-real"><h2>Comisiones recientes</h2>{(reporte.comisiones || []).length === 0 ? <div className="estado-vacio-real"><p>Aún no hay comisiones registradas.</p></div> : (reporte.comisiones || []).map((comision) => { const propiedad = relacion(comision.propiedades); return <article className="tarjeta-centro-real" key={String(comision.id)}><div className="tarjeta-centro-cabecera"><div><p className="ceja">{String(comision.estado)}</p><h2>{String(propiedad.titulo || "Propiedad")}</h2></div><strong>{String(comision.moneda || "HNL")} {Number(comision.monto_total || 0).toLocaleString("es-HN")}</strong></div><div className="detalle-centro"><p>{String(comision.porcentaje_total || 0)}% · Creada {new Date(String(comision.creado_en)).toLocaleDateString("es-HN")}</p><p>Casa: HNL {Number(comision.monto_casa || 0).toLocaleString("es-HN")} · Captación: HNL {Number(comision.monto_captacion || 0).toLocaleString("es-HN")} · Cierre: HNL {Number(comision.monto_cierre || 0).toLocaleString("es-HN")}</p><CargadorComprobante comisionId={String(comision.id)} /></div></article>; })}</section></main>;
}
