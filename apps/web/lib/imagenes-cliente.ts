export type ImagenOptimizada = { archivo: File; ancho: number; alto: number; hash: string };

function convertirHexadecimal(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function obtenerHashSha256(archivo: Blob) {
  return convertirHexadecimal(await crypto.subtle.digest("SHA-256", await archivo.arrayBuffer()));
}

export async function optimizarImagen(archivo: File): Promise<ImagenOptimizada> {
  const imagen = await createImageBitmap(archivo);
  const maximo = 1800;
  const escala = Math.min(1, maximo / Math.max(imagen.width, imagen.height));
  const ancho = Math.max(1, Math.round(imagen.width * escala));
  const alto = Math.max(1, Math.round(imagen.height * escala));
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const contexto = lienzo.getContext("2d");
  if (!contexto) throw new Error("No pudimos preparar la imagen.");
  contexto.drawImage(imagen, 0, 0, ancho, alto);
  imagen.close();
  const blob = await new Promise<Blob | null>((resolve) => lienzo.toBlob(resolve, "image/webp", 0.82));
  const salida = blob || archivo;
  const optimizada = blob ? new File([blob], `${archivo.name.replace(/\.[^.]+$/, "")}.webp`, { type: "image/webp" }) : archivo;
  return { archivo: optimizada, ancho, alto, hash: await obtenerHashSha256(salida) };
}
