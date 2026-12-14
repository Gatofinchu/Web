import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nave Hécate · Tripulación',
  description: 'Fichas de la tripulación de la nave Hécate.',
};

// Layout raíz: se aplica a todas las rutas. Es un Server Component por defecto.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="cabecera">
          <Link href="/" className="marca">
            Nave Hécate
          </Link>
          <nav>
            <Link href="/tripulacion">Tripulación</Link>
          </nav>
        </header>
        <main className="contenido">{children}</main>
      </body>
    </html>
  );
}
