import { NextResponse } from 'next/server';
import { obtenerTripulante } from '@/lib/tripulantes';

// GET /api/tripulantes/ana-ruiz  -> un tripulante, o 404 si no existe
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tripulante = obtenerTripulante(slug);

  if (!tripulante) {
    return NextResponse.json({ error: 'Tripulante no encontrado' }, { status: 404 });
  }
  return NextResponse.json(tripulante);
}
