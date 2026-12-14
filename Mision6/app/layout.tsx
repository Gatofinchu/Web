import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Órbita · Catálogo de misiones espaciales', template: '%s · Órbita' },
  description: 'Catálogo de misiones espaciales con filtros, votos y una API propia.',
};

// Layout raíz: envuelve toda la app. Es un Server Component, sin JavaScript en el cliente.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="cabecera">
          <Link href="/" className="marca">
            ÓRBITA<span className="marca-barra">/</span>
          </Link>
          <nav className="nav" aria-label="Principal">
            <Link href="/misiones">Misiones</Link>
            <Link href="/misiones/nueva" className="nav-destacado">
              + Nueva misión
            </Link>
          </nav>
        </header>
        <main className="contenido">{children}</main>
        <footer className="pie mono suave">
          <span>Órbita · Boss Final M6 · Next.js 16</span>
          <span>Datos en memoria: se reinician con el servidor</span>
        </footer>
      </body>
    </html>
  );
}
