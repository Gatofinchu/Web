import { NextResponse } from 'next/server';
import { crearMision, esDestino, esEstado, listarMisiones, type Filtros } from '@/lib/misiones';

// GET /api/misiones?q=…&estado=…&destino=…
// 200 con la lista (puede estar vacía) o 400 si un filtro tiene un valor inválido.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filtros: Filtros = {};

  const q = searchParams.get('q');
  if (q) filtros.q = q;

  const estado = searchParams.get('estado');
  if (estado) {
    if (!esEstado(estado)) return NextResponse.json({ error: ['Estado no válido.'] }, { status: 400 });
    filtros.estado = estado;
  }

  const destino = searchParams.get('destino');
  if (destino) {
    if (!esDestino(destino)) return NextResponse.json({ error: ['Destino no válido.'] }, { status: 400 });
    filtros.destino = destino;
  }

  return NextResponse.json(listarMisiones(filtros));
}

// POST /api/misiones
// 201 + Location si se crea · 400 JSON ilegible · 409 ya existe · 422 datos inválidos.
export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ error: ['El cuerpo debe ser JSON válido.'] }, { status: 400 });
  }

  const resultado = crearMision(cuerpo);
  if (!resultado.ok) {
    const status = resultado.codigo === 'duplicado' ? 409 : 422;
    return NextResponse.json({ error: resultado.errores }, { status });
  }

  return NextResponse.json(resultado.mision, {
    status: 201,
    headers: { Location: `/api/misiones/${resultado.mision.slug}` },
  });
}
