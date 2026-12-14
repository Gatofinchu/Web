import Link from 'next/link';

// Se muestra cuando una ruta no existe o cuando una página llama a notFound().
export default function NotFound() {
  return (
    <section>
      <h1>Esta sección no está en el mapa</h1>
      <p>La ruta que buscas no existe en la nave.</p>
      <Link href="/">Volver al inicio</Link>
    </section>
  );
}
