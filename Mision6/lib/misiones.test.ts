import { describe, expect, it } from 'vitest';
import {
  crearMision,
  diasDesdeLanzamiento,
  esFechaISO,
  filtrarMisiones,
  listarMisiones,
  obtenerMision,
  slugify,
  validarNuevaMision,
  votarMision,
} from './misiones';

const valida = {
  nombre: 'Misión de prueba',
  agencia: 'Agencia Test',
  destino: 'Luna',
  estado: 'activa',
  lanzamiento: '2025-01-31',
  resumen: 'Un resumen lo bastante largo para pasar.',
};

describe('slugify', () => {
  it('quita tildes y signos y separa con guiones', () => {
    expect(slugify('Cassini–Huygens: ¡Saturno!')).toBe('cassini-huygens-saturno');
  });

  it('devuelve cadena vacía si no hay letras ni números', () => {
    expect(slugify('¿¡--!?')).toBe('');
  });
});

describe('esFechaISO', () => {
  it('acepta una fecha real', () => {
    expect(esFechaISO('2024-02-29')).toBe(true); // año bisiesto
  });

  it('rechaza días que no existen aunque el formato sea correcto', () => {
    expect(esFechaISO('2026-02-30')).toBe(false);
    expect(esFechaISO('2025-02-29')).toBe(false); // no bisiesto
  });

  it('rechaza formatos que no son AAAA-MM-DD', () => {
    expect(esFechaISO('31/01/2025')).toBe(false);
  });
});

describe('diasDesdeLanzamiento', () => {
  it('cuenta días completos', () => {
    expect(diasDesdeLanzamiento('2026-01-01', new Date('2026-01-11T12:00:00Z'))).toBe(10);
  });

  it('es negativo si el lanzamiento aún no ha ocurrido', () => {
    expect(diasDesdeLanzamiento('2026-01-11', new Date('2026-01-01T00:00:00Z'))).toBe(-10);
  });
});

describe('filtrarMisiones', () => {
  const lista = listarMisiones();

  it('busca sin distinguir mayúsculas ni tildes', () => {
    // "JUPITER" sin tilde y en mayúsculas encuentra el resumen de Juno, que dice "Júpiter".
    expect(filtrarMisiones(lista, { q: 'JUPITER' }).map((m) => m.slug)).toContain('juno');
    expect(filtrarMisiones(lista, { q: 'cassini' }).map((m) => m.slug)).toEqual(['cassini-huygens']);
  });

  it('combina filtros: solo devuelve lo que cumple todos', () => {
    const resultado = filtrarMisiones(lista, { destino: 'Júpiter', estado: 'en-transito' });
    expect(resultado.length).toBeGreaterThan(0);
    expect(resultado.every((m) => m.destino === 'Júpiter' && m.estado === 'en-transito')).toBe(true);
  });

  it('una búsqueda sin coincidencias devuelve lista vacía, no error', () => {
    expect(filtrarMisiones(lista, { q: 'zzzz-no-existe' })).toEqual([]);
  });
});

describe('validarNuevaMision', () => {
  it('acumula todos los errores en vez de parar en el primero', () => {
    const resultado = validarNuevaMision({ nombre: 'x', agencia: '', destino: 'Plutón', estado: 'rota' });
    expect(resultado.ok).toBe(false);
    if (!resultado.ok) expect(resultado.errores.length).toBeGreaterThanOrEqual(5);
  });

  it('recorta los espacios de los textos', () => {
    const resultado = validarNuevaMision({ ...valida, nombre: '  Misión con espacios  ' });
    expect(resultado.ok).toBe(true);
    if (resultado.ok) expect(resultado.valor.nombre).toBe('Misión con espacios');
  });

  it('rechaza lo que no es un objeto', () => {
    expect(validarNuevaMision(null).ok).toBe(false);
    expect(validarNuevaMision([]).ok).toBe(false);
  });
});

describe('crearMision', () => {
  it('crea una misión nueva con 0 votos y la deja consultable', () => {
    const resultado = crearMision({ ...valida, nombre: 'Alta correcta' });
    expect(resultado.ok).toBe(true);
    expect(obtenerMision('alta-correcta')?.votos).toBe(0);
  });

  it('rechaza un nombre repetido con código "duplicado"', () => {
    crearMision({ ...valida, nombre: 'Repetida' });
    expect(crearMision({ ...valida, nombre: 'Repetida' })).toMatchObject({ ok: false, codigo: 'duplicado' });
  });

  it('no deja crear el slug reservado "nueva", que chocaría con la ruta fija', () => {
    expect(crearMision({ ...valida, nombre: 'Nueva' })).toMatchObject({ ok: false, codigo: 'invalido' });
  });
});

describe('votarMision', () => {
  it('nunca baja de cero', () => {
    crearMision({ ...valida, nombre: 'Votos limite' });
    votarMision('votos-limite', -1);
    expect(votarMision('votos-limite', -1)?.votos).toBe(0);
  });

  it('devuelve undefined si la misión no existe', () => {
    expect(votarMision('no-existe', 1)).toBeUndefined();
  });
});
