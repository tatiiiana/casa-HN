"use client";

import { useState } from "react";

export default function GaleriaPropiedad({ imagenes, titulo }: { imagenes: string[]; titulo: string }) {
  const imagenesUnicas = [...new Set(imagenes.filter(Boolean))];
  const [abierta, setAbierta] = useState<number | null>(null);
  const actual = abierta === null ? 0 : abierta;
  function mover(direccion: number) { setAbierta((actual) => (actual === null ? 0 : (actual + direccion + imagenesUnicas.length) % imagenesUnicas.length)); }
  return <>
    <section className="galeria-propiedad" aria-label={`Galería de ${titulo}`}>
      <button type="button" className="galeria-principal" style={{ backgroundImage: `url(${imagenesUnicas[0]})` }} onClick={() => setAbierta(0)} aria-label="Abrir imagen principal" />
      <div className="galeria-secundaria">{imagenesUnicas.slice(1).map((imagen, indice) => <button type="button" key={imagen} className="galeria-miniatura" style={{ backgroundImage: `url(${imagen})` }} onClick={() => setAbierta(indice + 1)} aria-label={`Ver foto ${indice + 2}`} />)}</div>
      {imagenesUnicas.length > 1 && <button type="button" className="boton-ver-todas-fotos" onClick={() => setAbierta(0)}>Ver todas las imágenes · {imagenesUnicas.length}</button>}
    </section>
    {abierta !== null && <div className="visor-fotos" role="dialog" aria-modal="true" aria-label={`Fotos de ${titulo}`} onClick={() => setAbierta(null)}><button type="button" className="visor-cerrar" onClick={() => setAbierta(null)} aria-label="Cerrar galería">×</button><button type="button" className="visor-anterior" onClick={(evento) => { evento.stopPropagation(); mover(-1); }} aria-label="Imagen anterior">‹</button><img src={imagenesUnicas[actual]} alt={`${titulo}, foto ${actual + 1}`} onClick={(evento) => evento.stopPropagation()} /><button type="button" className="visor-siguiente" onClick={(evento) => { evento.stopPropagation(); mover(1); }} aria-label="Imagen siguiente">›</button><div className="visor-contador">{actual + 1} / {imagenesUnicas.length}</div></div>}
  </>;
}
