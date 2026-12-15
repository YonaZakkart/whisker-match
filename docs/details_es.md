# Detalles del proyecto

Detalles extra que no hacen falta en la portada del README.

## Scripts

| Comando           | Descripción                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Inicia el servidor de desarrollo     |
| `npm run build`   | Comprueba tipos y compila producción |
| `npm run preview` | Previsualiza el build de producción  |
| `npm run test`    | Ejecuta los tests                    |
| `npm run check`   | Ejecuta las comprobaciones de Biome  |
| `npm run format`  | Formatea el código con Biome         |

## Datos locales

El guardado vive bajo la clave `whisker-match:save` en `localStorage`. Contiene:

- el tamaño de tablero, modo, nivel, jugadores y rival seleccionados, más las cartas ocultas;
- el dorso y el pack de fondos seleccionados;
- el idioma de la interfaz;
- récords por modo (partidas, victorias, derrotas, mejores movimientos y tiempo, totales de
  movimientos, fallos y tiempo);
- la colección: cartas poseídas y saldo de Huellas perdidas;
- las partidas completadas recientes (historial acotado);
- los logros desbloqueados y el contador de canjes;
- una partida sin terminar con su temporizador.

Los guardados v1–v9 migran en el sitio al esquema `v10`. Los datos malformados o incompatibles
se descartan y se reemplazan por valores seguros. La vista previa de hora del día no se
guarda.

## Pruebas en navegadores y dispositivos

La auditoría de la v1.0.0 registra lo que realmente se ha probado; no afirma una suite
automatizada en navegador real (no hay runner E2E en el stack aprobado).

| Área | Cobertura |
| ---- | --------- |
| Escritorio | Chrome, Edge, Firefox y Safari evergreen son los navegadores objetivo; el build de producción se juega en PC. |
| Móvil | Los navegadores móviles evergreen son el objetivo; el juego se juega en dispositivos móviles con viewports de 320–480 px. |
| Viewports | 320, 360, 480, 768 y anchos de escritorio; los tableros mantienen 4 cartas por fila en el teléfono, con cartas ≥44 px. |
| Automatizado | Vitest + jsdom cubren reglas, persistencia/migraciones, store e i18n. El E2E en navegador real no forma parte de la v1.0.0. |
| Accesibilidad | Teclado, foco visible, estado `aria-live` y `prefers-reduced-motion` forman parte de la revisión manual. |
| Rendimiento | El payload JS/CSS de producción ronda 32 kB / 6 kB gzip; el arte de los listados carga de forma diferida y la app nunca carga la imagen social grande. |

## Despliegue

Vercel es el primer host recomendado para esta app Vite:

1. Importa el repositorio de GitHub en Vercel.
2. Mantén el preset de framework detectado como **Vite**.
3. Comando de build: `npm run build`.
4. Directorio de salida: `dist`.

`public/` es el directorio estándar de assets estáticos de Vite. Vercel copia su contenido a
`dist/` durante el build, así que no hay que renombrar la carpeta. Cualquier archivo en
`public/` se sirve desde la raíz del sitio; por ejemplo, `public/cards/cats/Kotaro.png` pasa a
`/cards/cats/Kotaro.png`.

Netlify y Cloudflare Pages usan el mismo comando y la misma salida `dist`. GitHub Pages también
puede alojar el build, pero hay que ajustar la opción `base` de Vite a la ruta del repositorio
y el workflow de despliegue debe publicar `dist/`.