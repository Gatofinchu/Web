import Link from 'next/link';
import MisionCard from '@/components/MisionCard';
import { getMisiones } from '@/lib/api';

// Server Component: pide los datos a la API propia en el servidor.
// Si la API falla, la excepción sube hasta app/error.tsx.
export default async function Home() {
  const misiones = await getMisiones();

  const activas = misiones.filter((m) => m.estado === 'activa').length;
  const enTransito = misiones.filter((m) => m.estado === 'en-transito').length;
  const votosTotales = misiones.reduce((suma, m) => suma + m.votos, 0);
  const destacadas = [...misiones].sort((a, b) => b.votos - a.votos).slice(0, 3);
  // La cinta se duplica para que el bucle de la animación no tenga saltos.
  const cinta = [...misiones, ...misiones];

  return (
    <>
      <section className="hero">
        <p className="mono etiqueta">// CENTRO DE CONTROL</p>
        <h1>
          Todas las misiones.
          <br />
          Un solo panel.
        </h1>
        <p className="lead">
          Sondas, rovers y naves que están ahora mismo ahí fuera, y las que ya cumplieron. Busca, filtra, vota tus
          favoritas y registra misiones nuevas.
        </p>
        <div className="hero-acciones">
          <Link href="/misiones" className="boton">
            Explorar el catálogo
          </Link>
          <Link href="/misiones/nueva" className="boton boton-suave">
            Registrar misión
          </Link>
        </div>
      </section>

      <div className="cinta mono suave" aria-hidden="true">
        <div className="cinta-pista">
          {cinta.map((m, i) => (
            <span key={`${m.slug}-${i}`}>{m.nombre}</span>
          ))}
        </div>
      </div>

      <dl className="cifras">
        <div className="cifra">
          <dd className="cifra-valor">{misiones.length}</dd>
          <dt className="mono suave">Misiones</dt>
        </div>
        <div className="cifra">
          <dd className="cifra-valor">{activas}</dd>
          <dt className="mono suave">Activas</dt>
        </div>
        <div className="cifra">
          <dd className="cifra-valor">{enTransito}</dd>
          <dt className="mono suave">En tránsito</dt>
        </div>
        <div className="cifra">
          <dd className="cifra-valor">{votosTotales}</dd>
          <dt className="mono suave">Votos</dt>
        </div>
      </dl>

      <section className="seccion">
        <div className="seccion-cabecera">
          <h2>Las más votadas</h2>
          <Link href="/misiones" className="mono suave">
            Ver todas →
          </Link>
        </div>
        <div className="rejilla">
          {destacadas.map((m) => (
            <MisionCard key={m.slug} mision={m} />
          ))}
        </div>
      </section>
    </>
  );
}
