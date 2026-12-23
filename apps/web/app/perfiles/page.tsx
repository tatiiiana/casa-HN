import Link from "next/link";

const perfiles = [
  ["01", "Comprador / arrendatario", "Busca, guarda propiedades y coordina visitas.", "/registrarse", "#5b806b"],
  ["02", "Propietario", "Publica y administra tus inmuebles.", "/registrarse", "#9a7445"],
  ["03", "Asesor inmobiliario", "Capta, promueve propiedades y acompaña cierres.", "/registrarse", "#3e6658"],
] as const;

export default function PerfilesPage() {
  return <main className="selector-perfiles"><header className="barra-panel-rol"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Volver al sitio ↗</Link></header><p className="ceja">Perfiles abiertos al público</p><h1>Elige cómo quieres<br /><em>participar.</em></h1><p className="subtitulo-selector">Primero crea tu cuenta o inicia sesión. Después podrás elegir entre comprador, propietario o asesor inmobiliario.</p><section className="rejilla-selector-perfiles">{perfiles.map(([numero, nombre, detalle, href, color]) => <Link className="tarjeta-selector-perfil" href={href} key={href + numero}><span style={{ background: color }}>{numero}</span><strong>{nombre}</strong><small>{detalle}</small><b>Crear cuenta ↗</b></Link>)}</section><p className="nota-selector">Los perfiles de operaciones, finanzas y superadministración son internos y se asignan por Casa Gavrion.</p></main>;
}
