import { NextResponse } from 'next/server';
import { votarMision } from '@/lib/misiones';

type Contexto = { params: Promise<{ slug: string }> };

function responder(slug: string, delta: 1 | -1) {
  const mision = votarMision(slug, delta);
  if (!mision) return NextResponse.json({ error: ['Misión no encontrada.'] }, { status: 404 });
  return NextResponse.json({ votos: mision.votos });
}

// POST /api/misiones/voyager-1/votos -> suma un voto (200) o 404.
export async function POST(_request: Request, { params }: Contexto) {
  return responder((await params).slug, 1);
}

// DELETE /api/misiones/voyager-1/votos -> resta un voto, sin bajar de 0 (200) o 404.
export async function DELETE(_request: Request, { params }: Contexto) {
  return responder((await params).slug, -1);
}
