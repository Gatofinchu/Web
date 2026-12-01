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
- **Audio generativo.** `src/audio.js` sintetiza la música con Web Audio API (sin archivos): ocho estilos (lo-fi, synthwave, chiptune, jazz, house, drum & bass, trap y lluvia) definidos como datos que se mezclan con unos valores por defecto, un secuenciador de 16 pasos y un `GainNode` por pista para el mezclador. El visualizador lee un `AnalyserNode`.
- **Pomodoro.** `src/timer.js` cuenta con `Date.now()` para no desfasarse en segundo plano y avisa con una campanita.
- **Estados con variantes de Tailwind.** Los botones de ambiente usan `aria-pressed:` y las pistas `has-checked:`, así el estilo sale del estado accesible y no de clases puestas a mano en JS.
- **Accesibilidad.** Enlace "saltar al contenido", `aria-expanded` en el menú, `<details>` nativo para la FAQ y `prefers-reduced-motion`.
- **Mobile-first.** Las clases base son de móvil; `sm:`, `md:` y `lg:` añaden columnas y espaciado. Las comprobaciones son 360, 768 y 1280 px.
- **Flex vs. Grid.** Grid para estructuras de dos dimensiones (hero, funciones, la cuadrícula decorativa); flex para alinear elementos en una sola dirección (navegación, botones, precios).
- **Modo oscuro.** Se activa con la clase `dark` en `<html>`. La preferencia se guarda en `localStorage`; si no hay, se usa la del sistema.
- **Bonus.** `animate-rise` está registrada en `@theme` con su `@keyframes`, y se desactiva con `prefers-reduced-motion`.

## Uso de IA



- Herramienta: Claude
- Partes generadas con IA: Código
- Prompts reales usados: "Metamos más música y mas instrumentos"
- Cómo verifiqué lo generado: He abierto personalmente la página según cada cambio
- Escrito a mano: Cosas del README

## Autopsia



11. **Sonido real generado con Web Audio en vez de solo una animación.** Alternativa descartada: que las barras solo se movieran sin sonar. Era más sencillo, pero la demo no demostraba nada. También descarté usar archivos MP3, porque no se podría cambiar el tempo ni quitar pistas en directo.
2. **Pocos colores en `@theme` (negro, crema y un naranja de acento).** Alternativa descartada: un fondo con más colores. Se saturaba y además había que comprobar el contraste de cada color en los dos temas.
