import test from "node:test";
import assert from "node:assert/strict";
import { propiedadesDemostracion } from "../lib/datos-demostracion.ts";

test("el catálogo de demostración contiene propiedades válidas", () => {
  assert.ok(propiedadesDemostracion.length > 0);
  assert.ok(propiedadesDemostracion.every((propiedad) => propiedad.titulo.length > 0));
  assert.ok(propiedadesDemostracion.every((propiedad) => ["Venta", "Alquiler"].includes(propiedad.operacion)));
});
