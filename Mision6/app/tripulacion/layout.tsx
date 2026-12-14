import type { ReactNode } from 'react';
import { listarTripulantes } from '@/lib/tripulantes';

// Layout anidado: envuelve solo las rutas de /tripulacion, dentro del layout raíz.
export default function TripulacionLayout({ children }: { children: ReactNode }) {
  const total = listarTripulantes().length;

  return (
    <div>
      <p className="rol">Tripulación · {total} a bordo</p>
      {children}
    </div>
  );
}
