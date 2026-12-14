import { listarTripulantes } from '@/lib/tripulantes';
import TripulanteCard from '@/components/TripulanteCard';
import AltaTripulante from '@/components/AltaTripulante';

// Server Component: la lista se renderiza en el servidor.
// Solo el formulario de alta es cliente, porque necesita interactividad.
export default function TripulacionPage() {
  const lista = listarTripulantes();

  return (
    <>
      <h1>Tripulación</h1>
      <ul className="grid">
        {lista.map((tripulante) => (
          <li key={tripulante.slug}>
            <TripulanteCard tripulante={tripulante} />
          </li>
        ))}
      </ul>
      <AltaTripulante />
    </>
  );
}
