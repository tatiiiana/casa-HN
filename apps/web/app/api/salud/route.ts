import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    aplicacion: "casa-hn",
    estado: "ok",
    entorno: process.env.NODE_ENV,
    fecha: new Date().toISOString(),
  });
}
