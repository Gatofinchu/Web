'use client';

// Error boundary global. Tiene que ser Client Component: usa reset() para reintentar.
export default function ErrorGlobal({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="aviso" role="alert">
      <p className="mono suave">FALLO DE ENLACE</p>
      <h1>No se pudieron cargar los datos</h1>
      <p className="error">{error.message}</p>
      <button type="button" className="boton" onClick={() => reset()}>
        Reintentar
      </button>
    </div>
  );
}
