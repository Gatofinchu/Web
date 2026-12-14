import { ETIQUETA_ESTADO, type Estado } from '@/lib/misiones';

// Server Component sin estado: solo pinta la etiqueta de estado.
export default function EstadoBadge({ estado }: { estado: Estado }) {
  return (
    <span className={`estado estado-${estado}`}>
      <span className="estado-punto" aria-hidden="true" />
      {ETIQUETA_ESTADO[estado]}
    </span>
  );
}
