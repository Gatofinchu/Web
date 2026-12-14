import Link from 'next/link';
import { listarTripulantes } from '@/lib/tripulantes';

// Server Component: lee los datos en el servidor y no envía JavaScript al cliente.
export default function Home() {
  const total = listarTripulantes().length;

  return (
    <section>
      <h1>Bienvenida a bordo</h1>
      <p>Hay {total} tripulantes registrados en la nave.</p>
      <Link href="/tripulacion">Ver la tripulación →</Link>
    </section>
  );
}
