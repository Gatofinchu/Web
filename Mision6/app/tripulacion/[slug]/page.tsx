import Link from 'next/link';
import { notFound } from 'next/navigation';
import { listarTripulantes, obtenerTripulante } from '@/lib/tripulantes';

// Pre-renderiza las fichas que existen al compilar. Las altas nuevas se
// renderizan bajo demanda (dynamicParams viene activado por defecto).
export function generateStaticParams() {
  return listarTripulantes().map((t) => ({ slug: t.slug }));
}

// En Next 16, params es una Promise y hay que esperarla.
export default async function FichaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tripulante = obtenerTripulante(slug);

  // notFound() devuelve never: después de esta línea TypeScript sabe que existe.
  if (!tripulante) {
    notFound();
  }

  return (
    <article className="ficha">
      <p className="rol">
        {tripulante.rol} · {tripulante.turno}
      </p>
      <h1>{tripulante.nombre}</h1>
      <p>{tripulante.bio}</p>
      <Link href="/tripulacion">← Volver a la tripulación</Link>
    </article>
  );
}
