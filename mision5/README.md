# Zumbido · M5 Pixel Perfect

Landing page ficticia de un producto de música para programar, hecha con Tailwind CSS v4 (configuración CSS-first, sin `tailwind.config.js`).

## Cómo arrancarlo

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # build de producción en dist/
```

## Decisiones

- **Tailwind v4 CSS-first.** Toda la configuración vive en `src/styles.css`: `@import "tailwindcss"`, `@custom-variant dark` y `@theme` con los tokens de color, tipografía y animación.
- **Tokens propios.** Los colores (`ink`, `paper`, `night`, `accent`…), la anchura `max-w-page` y las sombras `shadow-pixel` son nombres de marca, no valores sueltos. Así `bg-accent` cambia en un solo sitio.
- **Dirección visual.** Estética "terminal/pixel": bordes duros de 2px, sombras sin difuminado, tipografía mono para etiquetas y un equalizador interactivo (el tempo cambia la velocidad de las barras).
- **Accesibilidad.** Enlace "saltar al contenido", `aria-expanded` en el menú, `<details>` nativo para la FAQ y `prefers-reduced-motion`.
- **Mobile-first.** Las clases base son de móvil; `sm:`, `md:` y `lg:` añaden columnas y espaciado. Las comprobaciones son 360, 768 y 1280 px.
- **Flex vs. Grid.** Grid para estructuras de dos dimensiones (hero, funciones, la cuadrícula decorativa); flex para alinear elementos en una sola dirección (navegación, botones, precios).
- **Modo oscuro.** Se activa con la clase `dark` en `<html>`. La preferencia se guarda en `localStorage`; si no hay, se usa la del sistema.
- **Bonus.** `animate-rise` está registrada en `@theme` con su `@keyframes`, y se desactiva con `prefers-reduced-motion`.

## Uso de IA

<!-- COMPLETAR A MANO: esta sección debe reflejar lo que TÚ hiciste. -->

- Herramienta: [completar]
- Partes generadas con IA: [completar]
- Prompts reales usados: [completar]
- Cómo verifiqué lo generado: [completar]
- Qué escribí a mano: [completar]

## Autopsia

<!-- COMPLETAR: las 2 decisiones más discutibles de tu código y la alternativa que descartaste. -->

1. [Decisión 1] · Alternativa descartada: [completar]
2. [Decisión 2] · Alternativa descartada: [completar]
