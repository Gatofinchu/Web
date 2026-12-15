# Órbita · Boss Final M6 (Next.js 16)

Catálogo de misiones espaciales hecho con Next.js 16 y App Router. Puedes buscar y filtrar misiones, abrir la ficha de cada una (con su «tiempo de misión» T+ calculado en el servidor), votar tus favoritas y registrar o eliminar misiones. Todo funciona sobre una API propia con Route Handlers.

**URL de producción (bonus):** _pendiente de desplegar en Vercel_

## Cómo arrancarlo

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # tests con Vitest
npm run build    # compilación de producción
```

## Estructura

```
app/
  layout.tsx                  layout raíz (cabecera, pie)
  page.tsx                    portada (Server Component)
  error.tsx / not-found.tsx   error y 404 globales
  misiones/
    layout.tsx                layout anidado (migas de pan)
    loading.tsx               esqueleto mientras carga
    page.tsx                  listado con filtros por URL
    nueva/page.tsx            alta de misión
    [slug]/                   ruta dinámica: page, error y not-found propios
  api/misiones/               Route Handlers (la API propia)
    route.ts                  GET (lista, filtros) y POST (alta)
    [slug]/route.ts           GET y DELETE
    [slug]/votos/route.ts     POST (+1) y DELETE (−1)
components/                   MisionCard, EstadoBadge (servidor) · Filtros, Votos, FormularioMision, BotonEliminar (cliente)
lib/
  misiones.ts                 dominio: tipos, validación, filtros y almacén en memoria
  api.ts                      cliente de la API para Server Components
```

## API

| Método y ruta | Respuestas |
|---|---|
| `GET /api/misiones?q=&estado=&destino=` | 200 lista (puede ir vacía) · 400 filtro inválido |
| `POST /api/misiones` | 201 + `Location` · 400 JSON ilegible · 409 duplicada · 422 datos inválidos |
| `GET /api/misiones/[slug]` | 200 · 404 |
| `DELETE /api/misiones/[slug]` | 204 · 404 |
| `POST /api/misiones/[slug]/votos` | 200 `{ votos }` · 404 |
| `DELETE /api/misiones/[slug]/votos` | 200 `{ votos }` (nunca baja de 0) · 404 |

## Decisiones

- **Servidor por defecto, cliente solo donde hay eventos.** Páginas, tarjetas y badges son Server Components. Solo llevan `'use client'` `Filtros`, `Votos`, `BotonEliminar`, `FormularioMision` y los `error.tsx`, porque usan estado, eventos o `reset()`.
- **La URL es el estado de los filtros.** `Filtros` navega con `router.push` y la página de servidor lee `searchParams`: los filtros se pueden compartir y funcionan al recargar.
- **Los Server Components consumen la API propia.** `lib/api.ts` hace `fetch` a `/api/misiones` en el servidor y traduce errores: un 404 se convierte en `notFound()` y cualquier otro fallo sube a `error.tsx`.
- **Lógica pura aparte.** Validación, filtros, slugs y fechas viven en `lib/misiones.ts` sin importar React ni Next, para poder probarlas con Vitest.

## Tests (U7)

`lib/misiones.test.ts` prueba la lógica con casos límite: fechas que parecen válidas pero no existen (30 de febrero), años bisiestos, tiempo de misión negativo, búsqueda sin tildes ni mayúsculas, acumulación de errores de validación, slug reservado y votos que no bajan de cero.

## Uso de IA

> **Tienes que completar y revisar esta sección con lo que realmente hiciste.** Borrador con lo que consta:

Usé Claude (modelo Sonnet 5.5, dentro de Claude Code) para generar la estructura inicial del proyecto, los Route Handlers, los componentes y los tests a partir del enunciado del M6. Un prompt real fue: «en el mismo github, crea una nueva carpeta que se llame Mision6 y haz este enunciado». Después, al no gustarme el resultado, le pedí rehacer todo el diseño apuntando a la rúbrica.

Cómo lo verifiqué: [completar: qué ejecutaste — `npm run build`, `npm test`, probar a mano el alta, los votos, una URL inexistente…].

Lo que escribí a mano: [completar, o indica que nada].

## Autopsia

> **Revísalas y hazlas tuyas:** son decisiones reales del código.

1. **Temática espacial en vez de cocina.** Mi primera idea fue la cocina, pero mucha gente de clase tenía la misma temática, así que decidí hacer la mía del espacio para que el proyecto fuera distinto. Descarté la cocina aunque era un dominio muy fácil de modelar (recetas, ingredientes, categorías), porque un proyecto igual que los demás me parecía menos memorable.
2. **Almacén en memoria en vez de base de datos.** Los datos se pierden al reiniciar el servidor, y en Vercel cada instancia serverless tiene su propia copia, así que un alta puede no verse en otra petición. Descarté SQLite o una base de datos externa porque añadían configuración que el enunciado no pide, pero es el punto más débil del proyecto.
3. **Los Server Components hacen `fetch` a su propia API.** Es una petición HTTP de la app a sí misma, cuando se podría llamar directamente a `lib/misiones.ts`. Lo hice así para que el Route Handler se consuma de verdad desde la app y el manejo de errores 404/500 sea el mismo que tendría una API externa. Descarté la llamada directa por ser más rápida pero dejar la API sin uso real en el servidor.
