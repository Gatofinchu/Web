import Link from 'next/link';
import type { Tripulante } from '@/lib/tripulantes';

// Server Component reutilizable: no tiene estado ni eventos, así que no necesita 'use client'.
export default function TripulanteCard({ tripulante: t }: { tripulante: Tripulante }) {
  return (
    <article className="ficha">
      <p className="rol">
        {t.rol} · {t.turno}
      </p>
      <h2>{t.nombre}</h2>
      <p>{t.bio}</p>
      <Link href={`/tripulacion/${t.slug}`}>Ver ficha</Link>
    </article>
  );
}
