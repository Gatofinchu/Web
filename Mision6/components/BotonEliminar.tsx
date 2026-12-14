'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Client Component: confirmación en dos pasos (sin diálogos del navegador) y DELETE a la API.
export default function BotonEliminar({ slug }: { slug: string }) {
  const router = useRouter();
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function eliminar() {
    setError(null);
    const respuesta = await fetch(`/api/misiones/${slug}`, { method: 'DELETE' });
    if (respuesta.status === 204 || respuesta.status === 404) {
      router.push('/misiones');
      router.refresh();
      return;
    }
    setError('No se pudo eliminar la misión.');
  }

  if (!confirmando) {
    return (
      <button type="button" className="boton boton-peligro-suave" onClick={() => setConfirmando(true)}>
        Eliminar misión
      </button>
    );
  }

  return (
    <div className="confirmar">
      <span>¿Seguro? No se puede deshacer.</span>
      <button type="button" className="boton boton-peligro" onClick={eliminar}>
        Sí, eliminar
      </button>
      <button type="button" className="boton boton-suave" onClick={() => setConfirmando(false)}>
        Cancelar
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
