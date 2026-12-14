import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BotonEliminar from '@/components/BotonEliminar';
import EstadoBadge from '@/components/EstadoBadge';
import MisionCard from '@/components/MisionCard';
import Votos from '@/components/Votos';
import { ApiError, getMision, getMisiones } from '@/lib/api';
import { diasDesdeLanzamiento, formatearFecha, type Mision } from '@/lib/misiones';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const mision = await getMision(slug);
    return { title: mision.nombre, description: mision.resumen };
  } catch {
    return { title: 'Misión no encontrada' };
  }
}

// Ruta dinámica. En Next 16, params es una Promise y hay que esperarla.
export default async function MisionPage({ params }: Props) {
  const { slug } = await params;

  // 404 de la API -> notFound() (pantalla not-found.tsx). Cualquier otro fallo -> error.tsx.
  let mision: Mision;
  try {
    mision = await getMision(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const relacionadas = (await getMisiones({ destino: mision.destino })).filter((m) => m.slug !== mision.slug);
  const dias = diasDesdeLanzamiento(mision.lanzamiento);
  const reloj = dias >= 0 ? `T+ ${dias.toLocaleString('es-ES')} días` : `T− ${Math.abs(dias).toLocaleString('es-ES')} días`;

  return (
    <article>
      <EstadoBadge estado={mision.estado} />
      <h1 className="ficha-titulo">{mision.nombre}</h1>
      <p className="ficha-resumen">{mision.resumen}</p>

      <dl className="ficha-datos">
        <div className="dato">
          <dt className="mono suave">Agencia</dt>
          <dd>{mision.agencia}</dd>
        </div>
        <div className="dato">
          <dt className="mono suave">Destino</dt>
          <dd>{mision.destino}</dd>
        </div>
        <div className="dato">
          <dt className="mono suave">Lanzamiento</dt>
          <dd>{formatearFecha(mision.lanzamiento)}</dd>
        </div>
        <div className="dato">
          <dt className="mono suave">Tiempo de misión</dt>
          <dd className="reloj">{reloj}</dd>
        </div>
      </dl>

      <div className="ficha-acciones">
        <Votos slug={mision.slug} inicial={mision.votos} />
        <BotonEliminar slug={mision.slug} />
      </div>

      {relacionadas.length > 0 && (
        <section className="seccion">
          <div className="seccion-cabecera">
            <h2>También viajan a {mision.destino}</h2>
            <Link href={`/misiones?destino=${encodeURIComponent(mision.destino)}`} className="mono suave">
              Ver todas →
            </Link>
          </div>
          <div className="rejilla">
            {relacionadas.slice(0, 3).map((m) => (
              <MisionCard key={m.slug} mision={m} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
