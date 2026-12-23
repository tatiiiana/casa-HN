import { NextResponse } from "next/server";

export function respuestaError(mensaje: string, status = 500, codigo = "ERROR_API") {
  return NextResponse.json({ error: mensaje, codigo }, { status });
}

export function respuestaErrorInterno(error: unknown, contexto: string, mensaje = "Ocurrió un error inesperado. Intenta de nuevo.") {
  console.error(`[Casa Gavrion] ${contexto}`, error);
  return respuestaError(mensaje, 500, "ERROR_INTERNO");
}
