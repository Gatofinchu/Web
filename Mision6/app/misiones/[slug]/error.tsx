'use client';

import Link from 'next/link';

// Error boundary de la ficha: fallos inesperados (la API no responde, 500…).
// Un 404 no llega aquí: se gestiona con notFound().
export default function ErrorFicha({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="aviso" role="alert">
      <p className="mono suave">FALLO DE ENLACE</p>
      <h1>No se pudo cargar la ficha</h1>
      <p className="error">{error.message}</p>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="boton" onClick={() => reset()}>
          Reintentar
        </button>
        <Link href="/misiones" className="boton boton-suave">
          Volver al catálogo
        </Link>
      </div>
    </div>
  );
}
