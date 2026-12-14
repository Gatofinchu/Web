import Link from 'next/link';
import EstadoBadge from './EstadoBadge';
import { formatearFecha, type Mision } from '@/lib/misiones';

// Server Component: tarjeta de una misión. Todo el bloque es un enlace a su ficha.
export default function MisionCard({ mision: m }: { mision: Mision }) {
  return (
    <Link href={`/misiones/${m.slug}`} className="tarjeta">
      <div className="tarjeta-cabecera">
        <EstadoBadge estado={m.estado} />
        <span className="mono suave">{m.destino}</span>
      </div>
      <h3 className="tarjeta-titulo">{m.nombre}</h3>
      <p className="suave">{m.resumen}</p>
      <div className="tarjeta-pie mono suave">
        <span>{m.agencia}</span>
        <span>{formatearFecha(m.lanzamiento)}</span>
        <span>▲ {m.votos}</span>
      </div>
    </Link>
  );
}
