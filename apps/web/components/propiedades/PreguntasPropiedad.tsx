"use client";

import { FormEvent, useState } from "react";

const preguntas = ["¿Cuáles son los requisitos?", "¿Aceptan mascotas?", "¿Tiene estacionamiento?"];

export default function PreguntasPropiedad({ titulo }: { titulo: string }) {
  const [consulta, setConsulta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  function enviar(evento: FormEvent) { evento.preventDefault(); if (!consulta.trim()) return; setRespuesta(`Estamos preparando una respuesta sobre ${titulo}. En la versión conectada a IA, Casa Gavrion consultará los datos verificados de esta propiedad y responderá con información específica.`); }
  return <section className="preguntas-propiedad"><p className="ceja">Asistente Casa Gavrion</p><h2>Preguntas sobre<br /><em>esta propiedad.</em></h2><p className="subtitulo-preguntas">Selecciona una pregunta o escribe tu consulta. Esta sección quedará conectada a IA para responder usando la información verificada del inmueble.</p><div className="sugerencias-preguntas">{preguntas.map((pregunta) => <button type="button" key={pregunta} onClick={() => setConsulta(pregunta)}>{pregunta}</button>)}</div><form className="formulario-preguntas" onSubmit={enviar}><input value={consulta} onChange={(evento) => setConsulta(evento.target.value)} placeholder="Escribe aquí" aria-label="Pregunta sobre la propiedad" /><button className="boton boton-dorado" type="submit">➤ <span>Enviar</span></button></form>{respuesta && <p className="respuesta-pregunta">{respuesta}</p>}</section>;
}
