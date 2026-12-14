import Link from 'next/link';
import type { Metadata } from 'next';
import Filtros from '@/components/Filtros';
import MisionCard from '@/components/MisionCard';
import { getMisiones } from '@/lib/api';
import { esDestino, esEstado, type Filtros as FiltrosMision } from '@/lib/misiones';

export const metadata: Metadata = { title: 'Misiones' };

type Busqueda = Promise<Record<string, string | string[] | undefined>>;

function primero(valor: string | string[] | undefined): string {
  return (Array.isArray(valor) ? valor[0] : valor) ?? '';
}

// Server Component: lee la URL (searchParams), pide la lista filtrada a la API y la renderiza.
// Solo el panel de filtros es cliente.
export default async function MisionesPage({ searchParams }: { searchParams: Busqueda }) {
  const busqueda = await searchParams;
  const q = primero(busqueda.q).trim();
  const estado = primero(busqueda.estado);
  const destino = primero(busqueda.destino);

  // Un valor inventado en la URL se ignora en vez de romper la página.
  const filtros: FiltrosMision = {};
  if (q) filtros.q = q;
  if (esEstado(estado)) filtros.estado = estado;
  if (esDestino(destino)) filtros.destino = destino;

  const misiones = await getMisiones(filtros);

  return (
    <>
      <h1>Misiones</h1>
      <p className="suave" style={{ margin: '1rem 0 2rem' }}>
        {misiones.length} {misiones.length === 1 ? 'misión' : 'misiones'}
        {Object.keys(filtros).length > 0 && ' con estos filtros'}
      </p>

      <Filtros q={q} estado={filtros.estado ?? ''} destino={filtros.destino ?? ''} />

      <div style={{ marginTop: '1.5rem' }}>
        {misiones.length === 0 ? (
          <div className="aviso">
            <h2>Ninguna misión coincide</h2>
            <p className="suave">Prueba con otra palabra o quita algún filtro.</p>
            <Link href="/misiones" className="boton">
              Quitar filtros
            </Link>
          </div>
        ) : (
          <div className="rejilla">
            {misiones.map((m) => (
              <MisionCard key={m.slug} mision={m} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
