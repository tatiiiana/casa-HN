"use client";

export default function ErrorGlobal({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="estado-error-real">
      <p className="ceja">Casa Gavrion</p>
      <h1>Algo no salió como esperábamos.</h1>
      <p>Conservamos tu sesión y tus datos. Puedes intentar cargar esta sección nuevamente.</p>
      <button className="boton-principal" type="button" onClick={() => reset()}>Intentar de nuevo</button>
    </main>
  );
}
