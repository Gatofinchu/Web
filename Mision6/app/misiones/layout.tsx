import type { ReactNode } from 'react';
import Link from 'next/link';

// Layout anidado: envuelve solo las rutas de /misiones, dentro del layout raíz.
// Pone las migas de pan y el marco común de listado, ficha y alta.
export default function MisionesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className="migas mono suave" aria-label="Migas de pan">
        <Link href="/">Inicio</Link> / <Link href="/misiones">Misiones</Link>
      </nav>
      {children}
    </>
  );
}
