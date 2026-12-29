import test from "node:test";
import assert from "node:assert/strict";
import { propiedadesDemostracion } from "../lib/datos-demostracion.ts";
import { readFileSync } from "node:fs";

test("la portada carga sus estilos base antes de los ajustes móviles", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@import ".\/estilos-base.css";[\s\S]*@import ".\/estilos-responsive.css";/);
  const base = readFileSync(new URL("../app/estilos-base.css", import.meta.url), "utf8");
  for (const selector of [":root", ".zona-1", ".foto-propiedad", ".publicar", ".pie"]) assert.ok(base.includes(selector + "{"));
});

test("las fichas tienen URL única, ubicación y galería sin repeticiones", () => {
  const slugs = new Set();
  for (const casa of propiedadesDemostracion) {
    assert.ok(casa.slug && !slugs.has(casa.slug));
    slugs.add(casa.slug);
    assert.ok(casa.ubicacion && casa.descripcion && casa.amenidades?.length);
    const fotos = casa.imagenes || [];
    assert.ok(fotos.length > 1);
    assert.equal(new Set(fotos.map(url => new URL(url).pathname)).size, fotos.length);
  }
});

test("el catálogo de demostración contiene propiedades válidas", () => {
  assert.ok(propiedadesDemostracion.length > 0);
  assert.ok(propiedadesDemostracion.every((propiedad) => propiedad.titulo.length > 0));
  assert.ok(propiedadesDemostracion.every((propiedad) => ["Venta", "Alquiler"].includes(propiedad.operacion)));
});
