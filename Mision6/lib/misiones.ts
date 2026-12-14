// Dominio de la app: misiones espaciales. Este archivo no importa React ni Next,
// así que la lógica se puede probar con Vitest sin montar nada.

export const ESTADOS = ['activa', 'en-transito', 'completada'] as const;
export type Estado = (typeof ESTADOS)[number];

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  activa: 'Activa',
  'en-transito': 'En tránsito',
  completada: 'Completada',
};

export const DESTINOS = ['Luna', 'Marte', 'Júpiter', 'Saturno', 'Sol', 'Espacio profundo'] as const;
export type Destino = (typeof DESTINOS)[number];

export interface Mision {
  slug: string;
  nombre: string;
  agencia: string;
  destino: Destino;
  estado: Estado;
  /** Fecha de lanzamiento en formato AAAA-MM-DD. */
  lanzamiento: string;
  resumen: string;
  votos: number;
}

export type NuevaMision = Omit<Mision, 'slug' | 'votos'>;

export interface Filtros {
  q?: string;
  estado?: Estado;
  destino?: Destino;
}

// /misiones/nueva es una ruta fija: ninguna misión puede tener ese slug.
const SLUGS_RESERVADOS = ['nueva'];

// ---------- utilidades puras ----------

export function esEstado(valor: unknown): valor is Estado {
  return typeof valor === 'string' && (ESTADOS as readonly string[]).includes(valor);
}

export function esDestino(valor: unknown): valor is Destino {
  return typeof valor === 'string' && (DESTINOS as readonly string[]).includes(valor);
}

/** Quita tildes, pasa a minúsculas y deja solo letras, números y guiones. */
export function slugify(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** Comprueba que sea AAAA-MM-DD y una fecha real (rechaza 2026-02-30). */
export function esFechaISO(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

/** Días completos desde el lanzamiento. Es negativo si la fecha aún no ha llegado. */
export function diasDesdeLanzamiento(lanzamiento: string, ahora: Date = new Date()): number {
  const inicio = Date.parse(`${lanzamiento}T00:00:00Z`);
  return Math.floor((ahora.getTime() - inicio) / 86_400_000);
}

export function formatearFecha(lanzamiento: string): string {
  return new Date(`${lanzamiento}T00:00:00Z`).toLocaleDateString('es-ES', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function filtrarMisiones(lista: Mision[], filtros: Filtros): Mision[] {
  const consulta = filtros.q ? normalizar(filtros.q.trim()) : '';
  return lista.filter((m) => {
    if (filtros.estado && m.estado !== filtros.estado) return false;
    if (filtros.destino && m.destino !== filtros.destino) return false;
    if (!consulta) return true;
    return normalizar(`${m.nombre} ${m.agencia} ${m.resumen}`).includes(consulta);
  });
}

export type Validacion = { ok: true; valor: NuevaMision } | { ok: false; errores: string[] };

/** Valida datos sin tipar (llegan de una petición HTTP) y devuelve todos los errores a la vez. */
export function validarNuevaMision(datos: unknown): Validacion {
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) {
    return { ok: false, errores: ['Se esperaba un objeto JSON.'] };
  }

  const d = datos as Record<string, unknown>;
  const limpio = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const nombre = limpio(d.nombre);
  const agencia = limpio(d.agencia);
  const resumen = limpio(d.resumen);
  const lanzamiento = limpio(d.lanzamiento);
  const errores: string[] = [];

  if (nombre.length < 2 || nombre.length > 60) errores.push('El nombre debe tener entre 2 y 60 caracteres.');
  if (agencia.length < 2 || agencia.length > 40) errores.push('La agencia debe tener entre 2 y 40 caracteres.');
  if (!esDestino(d.destino)) errores.push('El destino no es válido.');
  if (!esEstado(d.estado)) errores.push('El estado no es válido.');
  if (!esFechaISO(lanzamiento)) errores.push('El lanzamiento debe ser una fecha real con formato AAAA-MM-DD.');
  if (resumen.length < 20 || resumen.length > 300) errores.push('El resumen debe tener entre 20 y 300 caracteres.');

  if (errores.length > 0 || !esDestino(d.destino) || !esEstado(d.estado)) {
    return { ok: false, errores };
  }
  return { ok: true, valor: { nombre, agencia, destino: d.destino, estado: d.estado, lanzamiento, resumen } };
}

// ---------- almacén en memoria ----------

const SEMILLA: Mision[] = [
  {
    slug: 'voyager-1',
    nombre: 'Voyager 1',
    agencia: 'NASA',
    destino: 'Espacio profundo',
    estado: 'activa',
    lanzamiento: '1977-09-05',
    resumen: 'El objeto fabricado por humanos más lejano de la Tierra. Cruzó la heliopausa y sigue enviando datos.',
    votos: 42,
  },
  {
    slug: 'apolo-11',
    nombre: 'Apolo 11',
    agencia: 'NASA',
    destino: 'Luna',
    estado: 'completada',
    lanzamiento: '1969-07-16',
    resumen: 'Primera misión tripulada que aterrizó en la Luna. Neil Armstrong y Buzz Aldrin caminaron sobre su superficie.',
    votos: 57,
  },
  {
    slug: 'cassini-huygens',
    nombre: 'Cassini–Huygens',
    agencia: 'NASA / ESA / ASI',
    destino: 'Saturno',
    estado: 'completada',
    lanzamiento: '1997-10-15',
    resumen: 'Orbitó Saturno durante trece años y soltó la sonda Huygens sobre la superficie de Titán.',
    votos: 38,
  },
  {
    slug: 'perseverance',
    nombre: 'Perseverance',
    agencia: 'NASA',
    destino: 'Marte',
    estado: 'activa',
    lanzamiento: '2020-07-30',
    resumen: 'Rover que busca signos de vida antigua en el cráter Jezero y guarda muestras de roca para traerlas a la Tierra.',
    votos: 31,
  },
  {
    slug: 'mars-express',
    nombre: 'Mars Express',
    agencia: 'ESA',
    destino: 'Marte',
    estado: 'activa',
    lanzamiento: '2003-06-02',
    resumen: 'Primera misión planetaria de la ESA. Lleva más de veinte años cartografiando Marte desde su órbita.',
    votos: 17,
  },
  {
    slug: 'juno',
    nombre: 'Juno',
    agencia: 'NASA',
    destino: 'Júpiter',
    estado: 'activa',
    lanzamiento: '2011-08-05',
    resumen: 'Estudia la atmósfera, el campo magnético y el interior de Júpiter desde una órbita polar muy elíptica.',
    votos: 24,
  },
  {
    slug: 'parker-solar-probe',
    nombre: 'Parker Solar Probe',
    agencia: 'NASA',
    destino: 'Sol',
    estado: 'activa',
    lanzamiento: '2018-08-12',
    resumen: 'La sonda que más se ha acercado al Sol. Atraviesa la corona solar para estudiar el viento solar.',
    votos: 29,
  },
  {
    slug: 'soho',
    nombre: 'SOHO',
    agencia: 'ESA / NASA',
    destino: 'Sol',
    estado: 'activa',
    lanzamiento: '1995-12-02',
    resumen: 'Observatorio solar que vigila el Sol sin parar y ha descubierto miles de cometas.',
    votos: 12,
  },
  {
    slug: 'europa-clipper',
    nombre: 'Europa Clipper',
    agencia: 'NASA',
    destino: 'Júpiter',
    estado: 'en-transito',
    lanzamiento: '2024-10-14',
    resumen: 'Viaja hacia Júpiter para sobrevolar Europa en decenas de pasadas y estudiar su océano bajo el hielo.',
    votos: 26,
  },
  {
    slug: 'juice',
    nombre: 'JUICE',
    agencia: 'ESA',
    destino: 'Júpiter',
    estado: 'en-transito',
    lanzamiento: '2023-04-14',
    resumen: 'Se dirige a Júpiter para estudiar sus lunas heladas Ganímedes, Calisto y Europa.',
    votos: 19,
  },
];

// En desarrollo, el recargado en caliente reevalúa el módulo. Guardar el almacén en
// globalThis evita que las altas y los votos se pierdan en cada guardado de archivo.
const global = globalThis as unknown as { __misiones?: Mision[] };

function almacen(): Mision[] {
  return (global.__misiones ??= SEMILLA.map((m) => ({ ...m })));
}

export function listarMisiones(filtros: Filtros = {}): Mision[] {
  return filtrarMisiones(almacen(), filtros).map((m) => ({ ...m }));
}

export function obtenerMision(slug: string): Mision | undefined {
  const encontrada = almacen().find((m) => m.slug === slug);
  return encontrada ? { ...encontrada } : undefined;
}

export type ResultadoAlta =
  | { ok: true; mision: Mision }
  | { ok: false; codigo: 'invalido' | 'duplicado'; errores: string[] };

export function crearMision(datos: unknown): ResultadoAlta {
  const validacion = validarNuevaMision(datos);
  if (!validacion.ok) return { ok: false, codigo: 'invalido', errores: validacion.errores };

  const slug = slugify(validacion.valor.nombre);
  if (!slug || SLUGS_RESERVADOS.includes(slug)) {
    return { ok: false, codigo: 'invalido', errores: ['Ese nombre no genera una dirección válida.'] };
  }
  if (almacen().some((m) => m.slug === slug)) {
    return { ok: false, codigo: 'duplicado', errores: [`Ya existe una misión con la dirección "${slug}".`] };
  }

  const mision: Mision = { slug, votos: 0, ...validacion.valor };
  almacen().push(mision);
  return { ok: true, mision: { ...mision } };
}

export function eliminarMision(slug: string): boolean {
  const lista = almacen();
  const indice = lista.findIndex((m) => m.slug === slug);
  if (indice === -1) return false;
  lista.splice(indice, 1);
  return true;
}

/** Suma o resta un voto. Nunca baja de cero. Devuelve undefined si la misión no existe. */
export function votarMision(slug: string, delta: 1 | -1): Mision | undefined {
  const encontrada = almacen().find((m) => m.slug === slug);
  if (!encontrada) return undefined;
  encontrada.votos = Math.max(0, encontrada.votos + delta);
  return { ...encontrada };
}
