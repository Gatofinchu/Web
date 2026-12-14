import { headers } from 'next/headers';
import type { Filtros, Mision } from './misiones';

// Cliente de la API propia para usarlo desde Server Components.
// Un Server Component no tiene URL relativa, así que reconstruimos el origen
// de la petición actual a partir de las cabeceras.

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = 'ApiError';
  }
}

async function origen(): Promise<string> {
  const cabeceras = await headers();
  const host = cabeceras.get('x-forwarded-host') ?? cabeceras.get('host') ?? 'localhost:3000';
  const protocolo = cabeceras.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${protocolo}://${host}`;
}

async function pedir<T>(ruta: string): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${await origen()}${ruta}`, { cache: 'no-store' });
  } catch {
    throw new ApiError(503, 'No se pudo contactar con la API.');
  }
  if (!respuesta.ok) {
    throw new ApiError(respuesta.status, `La API respondió ${respuesta.status}.`);
  }
  return (await respuesta.json()) as T;
}

export function getMisiones(filtros: Filtros = {}): Promise<Mision[]> {
  const params = new URLSearchParams();
  if (filtros.q) params.set('q', filtros.q);
  if (filtros.estado) params.set('estado', filtros.estado);
  if (filtros.destino) params.set('destino', filtros.destino);
  const consulta = params.toString();
  return pedir<Mision[]>(`/api/misiones${consulta ? `?${consulta}` : ''}`);
}

export function getMision(slug: string): Promise<Mision> {
  return pedir<Mision>(`/api/misiones/${encodeURIComponent(slug)}`);
}
