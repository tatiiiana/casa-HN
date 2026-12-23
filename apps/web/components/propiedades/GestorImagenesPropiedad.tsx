"use client";

import { useState, type ChangeEvent } from "react";
import { optimizarImagen, type ImagenOptimizada } from "@/lib/imagenes-cliente";

export type Imagen = { id: string; url_publica?: string; orden?: number; es_portada?: boolean; tamano_bytes?: number; ancho?: number; alto?: number };

export default function GestorImagenesPropiedad({ propiedadId, iniciales }: { propiedadId: string; iniciales: Imagen[] }) {
  const [imagenes, setImagenes] = useState(() => [...iniciales].sort((a, b) => Number(a.orden || 0) - Number(b.orden || 0)));
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  async function subir(evento: ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(evento.target.files || []).slice(0, 12 - imagenes.length);
    if (!archivos.length) return;
    setCargando(true);
    let subidas: Imagen[] = [];
    try {
      for (const archivo of archivos) {
        const preparada: ImagenOptimizada = await optimizarImagen(archivo);
        const formulario = new FormData();
        formulario.append("propiedadId", propiedadId);
        formulario.append("archivo", preparada.archivo);
        formulario.append("orden", String(imagenes.length + subidas.length));
        formulario.append("ancho", String(preparada.ancho));
        formulario.append("alto", String(preparada.alto));
        const respuesta = await fetch("/api/propietario/imagenes", { method: "POST", body: formulario });
        const resultado = await respuesta.json().catch(() => ({}));
        if (!respuesta.ok) throw new Error(String(resultado.error || "No pudimos subir una de las imágenes."));
        subidas = [...subidas, { id: String(resultado.id || crypto.randomUUID()), url_publica: resultado.url, orden: imagenes.length + subidas.length, es_portada: imagenes.length === 0 && subidas.length === 0 }];
      }
      setImagenes((actuales) => [...actuales, ...subidas]);
      setMensaje(`${subidas.length} imagen${subidas.length === 1 ? "" : "es"} optimizada${subidas.length === 1 ? "" : "s"} y guardada${subidas.length === 1 ? "" : "s"}.`);
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : "La carga se detuvo. Las imágenes ya guardadas permanecen intactas.");
    } finally {
      setCargando(false);
      evento.target.value = "";
    }
  }
  async function actualizar(id: string, cambios: Record<string, unknown>) {
    const respuesta = await fetch(`/api/propietario/imagenes/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cambios) });
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) { setMensaje(String(resultado.error || "No pudimos actualizar la imagen.")); return; }
    setImagenes((actuales) => actuales.map((imagen) => imagen.id === id ? { ...imagen, ...resultado.medio } : cambios.portada ? { ...imagen, es_portada: false } : imagen));
  }
  async function eliminar(id: string) {
    if (!window.confirm("¿Quieres retirar esta imagen de la propiedad?")) return;
    const respuesta = await fetch(`/api/propietario/imagenes/${id}`, { method: "DELETE" });
    if (!respuesta.ok) { const resultado = await respuesta.json().catch(() => ({})); setMensaje(String(resultado.error || "No pudimos eliminar la imagen.")); return; }
    const resultado = await respuesta.json().catch(() => ({}));
    setImagenes((actuales) => actuales.filter((imagen) => imagen.id !== id).map((imagen, indice) => ({ ...imagen, orden: indice })));
    if (resultado.advertencia) setMensaje(String(resultado.advertencia));
  }
  async function mover(indice: number, direccion: -1 | 1) {
    const destino = indice + direccion;
    if (destino < 0 || destino >= imagenes.length) return;
    const anteriores = imagenes;
    const siguientes = [...imagenes];
    [siguientes[indice], siguientes[destino]] = [siguientes[destino], siguientes[indice]];
    setImagenes(siguientes.map((imagen, orden) => ({ ...imagen, orden })));
    const respuesta = await fetch("/api/propietario/imagenes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propiedadId, ordenes: siguientes.map((imagen, orden) => ({ id: imagen.id, orden })) }) });
    if (!respuesta.ok) {
      setImagenes(anteriores);
      const resultado = await respuesta.json().catch(() => ({}));
      setMensaje(String(resultado.error || "No pudimos guardar el nuevo orden. Conservamos el orden anterior."));
    }
  }
  return <section className="gestor-imagenes-propiedad"><div className="titulo-gestor"><div><p className="ceja">Galería del inmueble</p><h2>Fotografías</h2></div><span>{imagenes.length}/12</span></div><p className="ayuda-gestor">Se comprimen a WebP, se redimensionan hasta 1800 px y se valida su hash antes de guardarlas.</p><label className="carga-imagenes-real">Agregar fotografías<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={subir} disabled={cargando || imagenes.length >= 12} /><small>{cargando ? "Optimizando y guardando…" : "Hasta 12 imágenes por propiedad · máximo 8 MB después de comprimir."}</small></label>{mensaje && <p className="mensaje-centro">{mensaje}</p>}<div className="rejilla-gestor-imagenes">{imagenes.map((imagen, indice) => <article className={`tarjeta-imagen-gestor ${imagen.es_portada ? "portada" : ""}`} key={imagen.id}><div className="vista-imagen-gestor" style={{ backgroundImage: `url(${imagen.url_publica || ""})` }} /><div className="acciones-imagen-gestor"><strong>{imagen.es_portada ? "Portada" : `Imagen ${indice + 1}`}</strong><button type="button" onClick={() => void actualizar(imagen.id, { portada: true })} disabled={Boolean(imagen.es_portada)}>Hacer portada</button><button type="button" onClick={() => void mover(indice, -1)} disabled={indice === 0}>↑</button><button type="button" onClick={() => void mover(indice, 1)} disabled={indice === imagenes.length - 1}>↓</button><button type="button" className="peligro" onClick={() => void eliminar(imagen.id)}>Eliminar</button></div></article>)}</div></section>;
}
