import { NextResponse } from 'next/server';
import { eliminarMision, obtenerMision } from '@/lib/misiones';

type Contexto = { params: Promise<{ slug: string }> };

// GET /api/misiones/voyager-1 -> 200 con la misión o 404.
export async function GET(_request: Request, { params }: Contexto) {
  const { slug } = await params;
  const mision = obtenerMision(slug);
  if (!mision) return NextResponse.json({ error: ['Misión no encontrada.'] }, { status: 404 });
  return NextResponse.json(mision);
}

// DELETE /api/misiones/voyager-1 -> 204 sin cuerpo o 404.
export async function DELETE(_request: Request, { params }: Contexto) {
  const { slug } = await params;
  if (!eliminarMision(slug)) {
    return NextResponse.json({ error: ['Misión no encontrada.'] }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
