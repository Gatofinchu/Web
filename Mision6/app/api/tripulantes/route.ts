import { NextResponse } from 'next/server';
import { crearTripulante, esRol, listarTripulantes, type Rol } from '@/lib/tripulantes';

// GET /api/tripulantes?rol=Capitán  -> lista (filtrable)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rolParam = searchParams.get('rol');

  let filtro: { rol: Rol } | undefined;
  if (rolParam !== null) {
    if (!esRol(rolParam)) {
      return NextResponse.json({ error: 'Rol no válido' }, { status: 400 });
    }
    filtro = { rol: rolParam };
  }

  return NextResponse.json(listarTripulantes(filtro));
}

// POST /api/tripulantes  -> alta. 201 si se crea, 400 si el JSON no se lee,
// 422 si los datos no pasan la validación y 409 si el tripulante ya existe.
export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ error: 'El cuerpo debe ser JSON válido' }, { status: 400 });
  }

  const resultado = crearTripulante(cuerpo);
  if (!resultado.ok) {
    const status = resultado.codigo === 'duplicado' ? 409 : 422;
    return NextResponse.json({ error: resultado.errores }, { status });
  }

  return NextResponse.json(resultado.tripulante, {
    status: 201,
    headers: { Location: `/api/tripulantes/${resultado.tripulante.slug}` },
  });
}
