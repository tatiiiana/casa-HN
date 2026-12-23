import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    aplicacion: "casa-gavrion",
    estado: "ok",
    entorno: process.env.NODE_ENV,
    fecha: new Date().toISOString(),
  });
}
