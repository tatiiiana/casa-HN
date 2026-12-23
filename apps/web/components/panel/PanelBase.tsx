import Link from "next/link";

type TarjetaPanel = { titulo: string; valor: string; texto: string };

export default function PanelBase({ titulo, subtitulo, tarjetas, enlaces }: { titulo: string; subtitulo: string; tarjetas: TarjetaPanel[]; enlaces: { href: string; titulo: string; texto: string }[] }) {
  return <main className="panel"><header className="barra-panel"><Link className="marca" href="/">⌂ Casa <b>Gavrion</b></Link><Link className="enlace-flecha" href="/">Salir al sitio ↗</Link></header><p className="ceja">Espacio privado Casa Gavrion</p><h1>{titulo}</h1><p className="subtitulo-panel">{subtitulo}</p><div className="tarjetas-panel">{tarjetas.map((tarjeta) => <div className="tarjeta-metrica" key={tarjeta.titulo}><span>{tarjeta.titulo}</span><strong>{tarjeta.valor}</strong><small>{tarjeta.texto}</small></div>)}</div><div className="enlaces-panel">{enlaces.map((enlace) => <Link href={enlace.href} key={enlace.href}><span>↗</span><strong>{enlace.titulo}</strong><small>{enlace.texto}</small></Link>)}</div></main>;
}
