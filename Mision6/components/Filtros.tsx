'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { DESTINOS, ESTADOS, ETIQUETA_ESTADO } from '@/lib/misiones';

interface Props {
  q: string;
  estado: string;
  destino: string;
}

// Client Component: necesita estado (texto escrito) y eventos (cambio de selects).
// La URL es la fuente de verdad: al filtrar navegamos y el servidor vuelve a renderizar la lista.
export default function Filtros({ q, estado, destino }: Props) {
  const router = useRouter();
  const [texto, setTexto] = useState(q);
  const [pendiente, empezar] = useTransition();

  function navegar(cambios: Partial<Props>) {
    const siguiente = { q: texto, estado, destino, ...cambios };
    const params = new URLSearchParams();
    if (siguiente.q.trim()) params.set('q', siguiente.q.trim());
    if (siguiente.estado) params.set('estado', siguiente.estado);
    if (siguiente.destino) params.set('destino', siguiente.destino);
    const consulta = params.toString();
    empezar(() => router.push(consulta ? `/misiones?${consulta}` : '/misiones'));
  }

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    navegar({ q: texto });
  }

  return (
    <form className="filtros" onSubmit={alEnviar} role="search" aria-busy={pendiente}>
      <label className="campo campo-grande">
        <span className="mono suave">Buscar</span>
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Nombre, agencia o palabra clave"
        />
      </label>
      <label className="campo">
        <span className="mono suave">Estado</span>
        <select value={estado} onChange={(e) => navegar({ estado: e.target.value })}>
          <option value="">Todos</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {ETIQUETA_ESTADO[e]}
            </option>
          ))}
        </select>
      </label>
      <label className="campo">
        <span className="mono suave">Destino</span>
        <select value={destino} onChange={(e) => navegar({ destino: e.target.value })}>
          <option value="">Todos</option>
          {DESTINOS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="boton">
        {pendiente ? 'Buscando…' : 'Buscar'}
      </button>
    </form>
  );
}
