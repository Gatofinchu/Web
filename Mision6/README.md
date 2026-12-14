# Mision6 · Boss Final: Next.js

Aplicación de la nave Hécate hecha con Next.js 16 y App Router. Muestra la tripulación, permite dar de alta nuevos tripulantes y expone una API propia.

**URL de producción (bonus):** [pendiente de desplegar en Vercel]

## Cómo arrancarlo

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # tests con Vitest
npm run build      # compilación de producción
```

## Rutas

| Ruta | Tipo | Qué hace |
|---|---|---|
| `/` | Server Component | Portada con el número de tripulantes |
| `/tripulacion` | Server Component + cliente | Lista de tripulantes y formulario de alta |
| `/tripulacion/[slug]` | Ruta dinámica | Ficha de un tripulante; `notFound()` si no existe |
| `GET /api/tripulantes?rol=…` | Route Handler | Lista, filtrable por rol (400 si el rol no existe) |
| `POST /api/tripulantes` | Route Handler | Alta: 201, 400 (JSON inválido), 409 (duplicado), 422 (validación) |
| `GET /api/tripulantes/[slug]` | Route Handler | Un tripulante o 404 |

## Decisiones

- **Datos en memoria.** `lib/tripulantes.ts` guarda la tripulación en un array. Es suficiente para el enunciado, pero las altas se pierden al reiniciar el servidor.
- **Server Components por defecto.** Solo `AltaTripulante` lleva `'use client'`, porque necesita estado y eventos. El resto de la página se renderiza en el servidor.
- **Route Handler consumido desde la app.** El formulario hace `fetch` a `POST /api/tripulantes` y después llama a `router.refresh()` para que la lista del servidor se actualice.
- **Errores.** `notFound()` para fichas inexistentes, `error.tsx` en la ruta dinámica para fallos inesperados y `not-found.tsx` global.
- **Lógica separada de la UI.** La validación vive en `lib/` y no en los componentes, así se puede testear sin renderizar nada.

## Uso de IA

> [completar] Esta sección la escribes tú. Debe explicar qué partes hiciste con IA y con qué herramienta, uno o dos prompts reales, cómo verificaste lo generado y qué escribiste a mano. Si no usaste IA, dilo.

## Autopsia

> [completar] Las dos decisiones más discutibles de tu código y qué alternativa descartaste en cada una.
