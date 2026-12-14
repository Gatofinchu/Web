'use client';

// Error boundary de la ruta dinámica: captura fallos inesperados al renderizar una ficha.
// Tiene que ser Client Component porque usa el botón de reintento.
export default function ErrorFicha({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section role="alert">
      <h1>No se pudo cargar esta ficha</h1>
      <p className="error">{error.message || 'Ha ocurrido un error inesperado.'}</p>
      <button type="button" onClick={() => reset()}>
        Reintentar
      </button>
    </section>
  );
}
