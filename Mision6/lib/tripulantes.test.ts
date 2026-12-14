import { describe, expect, it } from 'vitest';
import { crearTripulante, listarTripulantes, slugify } from './tripulantes';

describe('slugify', () => {
  it('quita tildes, pasa a minúsculas y separa las palabras con guiones', () => {
    expect(slugify('María Ángeles  Núñez')).toBe('maria-angeles-nunez');
  });

  it('devuelve cadena vacía si el texto no tiene letras ni números', () => {
    expect(slugify('¡¡??')).toBe('');
  });
});

describe('crearTripulante', () => {
  it('rechaza un rol que no existe', () => {
    const resultado = crearTripulante({
      nombre: 'Test Rol',
      rol: 'Pirata',
      turno: 'Mañana',
      bio: 'Bio suficientemente larga',
    });
    expect(resultado).toMatchObject({ ok: false, codigo: 'invalido' });
  });

  it('rechaza un nombre que ya existe con código "duplicado"', () => {
    const datos = {
      nombre: 'Duplicado Test',
      rol: 'Ciencias',
      turno: 'Tarde',
      bio: 'Bio suficientemente larga',
    };
    expect(crearTripulante(datos).ok).toBe(true);
    expect(crearTripulante(datos)).toMatchObject({ ok: false, codigo: 'duplicado' });
  });
});

describe('listarTripulantes', () => {
  it('filtra por rol y devuelve solo tripulantes de ese rol', () => {
    const capitanes = listarTripulantes({ rol: 'Capitán' });
    expect(capitanes.length).toBeGreaterThan(0);
    expect(capitanes.every((t) => t.rol === 'Capitán')).toBe(true);
  });
});
