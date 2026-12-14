// Capa de datos de la nave. Vive en memoria: se reinicia al parar el servidor.
// Es pura (sin React ni Next), así que sirve tanto en servidor como en cliente.

export const ROLES = ['Capitán', 'Ingeniería', 'Navegación', 'Ciencias', 'Comunicaciones'] as const;
export type Rol = (typeof ROLES)[number];

export const TURNOS = ['Mañana', 'Tarde', 'Noche'] as const;
export type Turno = (typeof TURNOS)[number];

export interface Tripulante {
  slug: string;
  nombre: string;
  rol: Rol;
  turno: Turno;
  bio: string;
}

export type ResultadoAlta =
  | { ok: true; tripulante: Tripulante }
  | { ok: false; codigo: 'invalido' | 'duplicado'; errores: string[] };

const tripulacion: Tripulante[] = [
  {
    slug: 'ana-ruiz',
    nombre: 'Ana Ruiz',
    rol: 'Capitán',
    turno: 'Mañana',
    bio: 'Lleva diez años cruzando el sector Hécate sin perder una sola carga.',
  },
  {
    slug: 'tomas-vidal',
    nombre: 'Tomás Vidal',
    rol: 'Ingeniería',
    turno: 'Noche',
    bio: 'Mantiene vivos los motores de fusión y desconfía de cualquier ruido nuevo.',
  },
  {
    slug: 'lucia-park',
    nombre: 'Lucía Park',
    rol: 'Navegación',
    turno: 'Tarde',
    bio: 'Traza rutas entre tormentas de plasma y siempre encuentra un atajo.',
  },
  {
    slug: 'iker-mendez',
    nombre: 'Iker Méndez',
    rol: 'Comunicaciones',
    turno: 'Mañana',
    bio: 'Mantiene el enlace con la base aunque la antena tenga que apuntar a Marte.',
  },
];

/** Convierte un nombre en un slug válido para la URL: sin tildes, en minúsculas y con guiones. */
export function slugify(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function esRol(valor: string): valor is Rol {
  return (ROLES as readonly string[]).includes(valor);
}

export function listarTripulantes(filtro?: { rol?: Rol }): Tripulante[] {
  return tripulacion.filter((t) => !filtro?.rol || t.rol === filtro.rol);
}

export function obtenerTripulante(slug: string): Tripulante | undefined {
  return tripulacion.find((t) => t.slug === slug);
}

/** Valida y da de alta un tripulante. Acepta datos sin tipar porque llegan de una petición HTTP. */
export function crearTripulante(datos: unknown): ResultadoAlta {
  if (typeof datos !== 'object' || datos === null) {
    return { ok: false, codigo: 'invalido', errores: ['Se esperaba un objeto JSON.'] };
  }

  const { nombre, rol, turno, bio } = datos as Record<string, unknown>;
  const errores: string[] = [];

  if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.trim().length > 40) {
    errores.push('El nombre debe tener entre 2 y 40 caracteres.');
  }
  if (typeof rol !== 'string' || !esRol(rol)) {
    errores.push('El rol no es válido.');
  }
  if (typeof turno !== 'string' || !(TURNOS as readonly string[]).includes(turno)) {
    errores.push('El turno no es válido.');
  }
  if (typeof bio !== 'string' || bio.trim().length < 10 || bio.trim().length > 200) {
    errores.push('La bio debe tener entre 10 y 200 caracteres.');
  }
  if (errores.length > 0) {
    return { ok: false, codigo: 'invalido', errores };
  }

  // Aquí ya sabemos que los tipos son correctos: los casts son seguros.
  const limpio = {
    nombre: (nombre as string).trim(),
    rol: rol as Rol,
    turno: turno as Turno,
    bio: (bio as string).trim(),
  };

  const slug = slugify(limpio.nombre);
  if (!slug) {
    return { ok: false, codigo: 'invalido', errores: ['El nombre debe contener letras o números.'] };
  }
  if (tripulacion.some((t) => t.slug === slug)) {
    return { ok: false, codigo: 'duplicado', errores: [`Ya existe un tripulante con el slug "${slug}".`] };
  }

  const nuevo: Tripulante = { slug, ...limpio };
  tripulacion.push(nuevo);
  return { ok: true, tripulante: nuevo };
}
