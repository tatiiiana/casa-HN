import test from "node:test";
import assert from "node:assert/strict";
import {inicial,consultar,avanzar,reparto} from "../lib/recorrido.ts";

test("consulta, visita, cierre, validación, aprobación y liquidación",()=>{
 const d=inicial();
 assert.throws(()=>consultar(d,"local-pinos","Visita"));
 consultar(d,"casa-encino","Visita");
 const c=d.casos[0];
 avanzar(c,"Comprador","2099-06-01T12:00");
 avanzar(c,"Asesor");
 avanzar(c,"Asesor");
 avanzar(c,"Asesor","2000000");
 assert.throws(()=>avanzar(c,"Finanzas"));
 avanzar(c,"Operaciones");
 avanzar(c,"Finanzas");
 assert.throws(()=>avanzar(c,"Finanzas",""));
 avanzar(c,"Finanzas","HN-01");
 assert.equal(c.paso,7);
 assert.throws(()=>avanzar(c,"Finanzas","HN-02"));
 assert.deepEqual(reparto(c.monto!),{total:100000,casa:40000,parte:30000});
});
