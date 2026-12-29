"use client";

import { useEffect, useState } from "react";

export default function GuardarPropiedad({ propiedadId, titulo }: { propiedadId: string; titulo: string }) {
  const [guardada, setGuardada] = useState(false);

  useEffect(() => {
    try {
      const guardadas = JSON.parse(window.localStorage.getItem("casa-hn-guardadas") || "[]");
      setGuardada(Array.isArray(guardadas) && guardadas.includes(propiedadId));
    } catch {
      setGuardada(false);
    }
  }, [propiedadId]);

  function alternar() {
    let guardadas: string[] = [];
    try {
      const valor = JSON.parse(window.localStorage.getItem("casa-hn-guardadas") || "[]");
      guardadas = Array.isArray(valor) ? valor.filter((item): item is string => typeof item === "string") : [];
    } catch {
      guardadas = [];
    }
    const siguientes = guardada ? guardadas.filter((id) => id !== propiedadId) : [...guardadas, propiedadId];
    window.localStorage.setItem("casa-hn-guardadas", JSON.stringify(siguientes));
    setGuardada(!guardada);
  }

  return <button className={`guardar guardar-detalle ${guardada ? "guardada" : ""}`} type="button" aria-label={`${guardada ? "Quitar de" : "Guardar"} favoritos: ${titulo}`} aria-pressed={guardada} onClick={alternar}>{guardada ? "♥" : "♡"}</button>;
}
