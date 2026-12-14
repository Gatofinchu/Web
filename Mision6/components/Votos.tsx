'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

// Client Component: botones de voto. Llama al Route Handler propio
// (POST/DELETE /api/misiones/[slug]/votos) y refresca la parte de servidor.
export default function Votos({ slug, inicial }: { slug: string; inicial: number }) {
  const router = useRouter();
  const [votos, setVotos] = useState(inicial);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, empezar] = useTransition();

  async function enviar(metodo: 'POST' | 'DELETE') {
    setError(null);
    try {
      const respuesta = await fetch(`/api/misiones/${slug}/votos`, { method: metodo });
      if (!respuesta.ok) throw new Error();
      const datos: { votos: number } = await respuesta.json();
      setVotos(datos.votos);
      empezar(() => router.refresh());
    } catch {
      setError('No se pudo registrar el voto. Inténtalo de nuevo.');
    }
  }

  return (
    <div className="votos">
      <button type="button" className="boton boton-suave" onClick={() => enviar('DELETE')} disabled={pendiente || votos === 0} aria-label="Quitar un voto">
        −
      </button>
      <output className="votos-numero mono" aria-live="polite">
        ▲ {votos}
      </output>
      <button type="button" className="boton" onClick={() => enviar('POST')} disabled={pendiente} aria-label="Añadir un voto">
        +
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
