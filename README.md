# Ticonsky Portfolio

**Español** · [English](README.en.md) · [简体中文](README.zh-Hans.md)

Portafolio de Josué Urrego López (Ticonsky) con un panel personal, un catálogo Friendly y una terminal CLI simulada. El sitio está hecho en HTML, CSS y JavaScript nativos. [Ver el portafolio publicado](https://www.ticonsky.dev/).

## Ejecutar

En Windows, haz doble clic en `Iniciar.cmd`. Se abrirá el portafolio en el navegador. Mantén la consola abierta mientras lo usas y pulsa Ctrl+C para detenerlo. El lanzador busca el Python incluido con Codex o una instalación de Python 3 disponible como `py`, `python` o `python3`.

En Linux o macOS, ejecuta desde esta carpeta con Python 3:

```sh
python3 scripts/dev-server.py
```

Abrir http://127.0.0.1:5173. Alternativamente, con Node/npm disponible: `npm run dev`. Detener con Ctrl+C. Usar HTTP local (los módulos JavaScript no se cargan abriendo index.html directamente).

## Navegación y atajos

- Abre la lupa o pulsa `Ctrl+K` o `Cmd+K` para saltar a una sección, buscar una tecnología, cambiar el tema o iniciar Pong. Usa las flechas y Enter para elegir.
- La estrella guarda proyectos en este navegador. En Friendly puedes filtrarlos y en CLI puedes listarlos con `saved`. Si el navegador bloquea el almacenamiento, la selección dura hasta la siguiente recarga.
- Usa las flechas izquierda y derecha para pasar de una ficha a otra dentro de los resultados actuales. Al ampliar una imagen, las flechas recorren su galería.
- En **Sobre mí**, intercambia los retratos y amplía las fotos de Palo y Triton. Las cuatro imágenes conservan sus marcos de pixel art al abrir la galería. En **Certificaciones**, selecciona un curso para ampliar o descargar su diploma.
- En **Conversemos**, pulsa **Nuevo mensaje** debajo de los contactos. El borrador se comparte entre ambos modos en memoria. Se descarta al recargar. Abrir el correo requiere un cliente configurado y el envío lo hace el visitante.
- La terminal inicia en la raíz virtual `~/ticonsky`. Al volver desde Friendly o recargar la página se cierran las pestañas y se limpia la salida. Usa `help` o `?` para descubrir los comandos. Prueba `cd portafolio`, `run pulso`, `find python`, `history`, `theme`, `pet palo`, `pet ticon` y `game`. Pulsa `Ctrl+L` para limpiar la salida.
- En la terminal, pulsa el fondo para escribir y usa `wallpaper` para alternar entre los kanji animados y la versión clásica. El botón **Ayuda** conserva el comando que estés escribiendo.
- Pulsa el paisaje de la portada o escribe `bogota` para abrir una vista panorámica independiente. Mueve el ratón para recorrer la ciudad sin hacer clic. Al volver al centro, la vista se estabiliza. También puedes arrastrar, deslizar el dedo o usar ← y →. Si prefieres movimiento reducido, el seguimiento automático se desactiva. El sol y la luna cambian la iluminación del panorama sin modificar el tema del sitio. El control de pantalla completa oculta la interfaz del navegador si está disponible. Sal con Escape o ×.

## Recorrido

- En la portada, **Ver guía** inicia el recorrido del ratoncito. La primera pista ofrece **Ver la UD** para visitar la sede de Ingeniería de la calle 40. Al cerrar el panorama, la guía continúa con los proyectos. También puedes abrirla con `?guia=1`.
- En Friendly, combina palabras en cualquier orden con un filtro por tecnología. Por ejemplo, busca `grafos busquedas` y elige JavaScript. El control de lista guarda tu vista preferida en el navegador.
- **Copiar enlace** genera una URL de la ficha en el idioma actual y en el servidor que estés usando. Para compartirla fuera del equipo, cópiala desde el sitio publicado.
- Recorre las capturas ampliadas con las flechas del teclado, los botones o un gesto horizontal.
- Cada tarjeta abre la ficha del proyecto. El control `×` sirve para regresar o cerrar una vista. Escape también cierra los diálogos. Los diálogos tienen foco contenido y devuelven el foco al cerrarse.
- CLI: `ls`, `tree`, `cd`, `pwd`, `help`, `clear`, `run` y `game`. Por ejemplo, `cd ~/ticonsky/portafolio/pulso` entra a Pulso, `cd ..` sube un nivel y `cd ~` vuelve a `ticonsky`.
- `ls` lista las subcarpetas del directorio actual. Dentro de una ficha indica cómo abrirla.
- La terminal sugiere comandos, proyectos y secciones mientras escribes. Tab acepta la sugerencia visible o avanza el foco si no hay una. Las flechas arriba/abajo recorren los comandos previos. `/` enfoca la búsqueda fuera de campos y diálogos.
- En CLI, `ls` lista carpetas dentro de la terminal y `cd` muestra el resumen y tecnologías del proyecto. Cambiar de modo conserva la búsqueda y el historial de comandos durante la sesión.
- La URL guarda el modo y la ficha de Friendly, por ejemplo `/#mode=friendly&project=pulso`.
- El selector de la cabecera permite elegir español, inglés o chino simplificado. La elección se guarda en el navegador. Para compartir un idioma, usa `?lang=en` o `?lang=zh-Hans` antes de la ruta.
- La búsqueda y el historial se reinician al recargar la página, incluido el cambio de idioma. Los comandos de la terminal son simulados.

## Contenido pendiente de personalizar

El catálogo comparte los proyectos de `src/projects/github-projects.js` y usa `src/projects/projects.js` para resolver las rutas de la terminal. Los datos de contacto y la información personal y académica se pueden completar en el perfil.

`run` abre la ficha del repositorio en una pestaña interna.

## Referencias visuales y licencias

Se recuperaron las dos imágenes adjuntas de “Ejemplos de portafolios”: captura del panel personal de Dhruv Bhanushali y maqueta Ticonsky con terminal. Se conserva la composición, saludo y papel del acento melocotón; el catálogo y sus mockups son una adaptación propia. No se copió código del portafolio de referencia ni se incorporaron sus datos de contacto.

Fuentes descargadas desde sus repositorios oficiales y servidas localmente. Licencias completas incluidas en `licenses/`:

| Recurso | Origen | Licencia | Uso |
| --- | --- | --- | --- |
| Inter Variable | https://github.com/rsms/inter | SIL OFL 1.1 | Cuerpo, navegación |
| Space Grotesk Variable | https://github.com/google/fonts/tree/main/ofl/spacegrotesk | SIL OFL 1.1 | Títulos |
| JetBrains Mono Regular | https://github.com/JetBrains/JetBrainsMono | SIL OFL 1.1 | Terminal, metadatos |
| Pixelify Sans Variable | https://github.com/google/fonts/tree/main/ofl/pixelifysans | SIL OFL 1.1 | Nubes de las mascotas |
| Catppuccin | https://github.com/catppuccin/catppuccin | MIT | Paleta Mocha |

Los archivos originales no se modificaron; `assets/SHA256SUMS` registra sus huellas y las de las licencias. No hay paquetes ni fuentes de CDN en tiempo de ejecución. Los gráficos son composiciones propias en HTML/CSS, sin iconos ni imágenes externos.

Tokens principales: base `#1e1e2e`, mantle `#181825`, crust `#11111b`, surface0 `#313244`, surface1 `#45475a`, subtext0 `#a6adc8`, text `#cdd6f4`, peach `#fab387`, blue `#89b4fa`, green `#a6e3a1`, red `#f38ba8`, lavender `#b4befe`.

## Validación

Con Node.js 22 o posterior, desde la carpeta del proyecto:

```sh
node --check src/app.js
node --test
```

Las pruebas cubren el catálogo, los filtros, los guardados y las rutas. La prueba opcional `node scripts/check-browser.cjs` requiere que el servidor esté activo en el puerto 5173, Playwright y Chromium disponibles. Con Edge, define `BROWSER_CHANNEL=msedge`. Ver [la guía de validación](docs/VALIDATION.md) para las comprobaciones interactivas y responsive. No se necesita compilar: los archivos actuales constituyen la app completa.

## Estructura

- `index.html` y `404.html` contienen la portada y la página de error. Los archivos de rastreo y verificación también están en la raíz.
- `src/app.js` conecta Friendly y CLI. `src/styles.css` contiene los estilos generales y `src/catalog.css` los de portada, catálogo y galería. `src/studio.css` y `src/workbench.css` definen las secciones, la terminal y el lector de proyectos. `src/panorama.css` controla la vista ampliada de Bogotá y los detalles del tema claro.
- `src/projects/` contiene el catálogo, las fichas y las rutas virtuales de la terminal.
- `src/profile/` contiene los datos del perfil y su panel lateral.
- `src/art/` y `src/pets/` contienen las ilustraciones y las mascotas.
- `src/ui/` contiene el tema, la guía opcional y el control de música.
- `src/i18n/` contiene la selección de idioma y las traducciones.
- `assets/` contiene los recursos públicos y `licenses/` los avisos de licencia.
- `scripts/` contiene el servidor local y `tests/` las pruebas de navegación.
- `docs/` reúne las [notas de validación](docs/VALIDATION.md), [seguridad y mantenimiento](docs/SECURITY-MAINTENANCE.md), [IndexNow](docs/INDEXNOW.md) y [analítica de Vercel](docs/VERCEL-ANALYTICS.md).
- `.github/workflows/` contiene los flujos de disponibilidad e IndexNow.

## Sobre mí y Certificaciones

En CLI, edita la ruta en la barra, pulsa Tab para completar la sugerencia y Enter para abrir la carpeta. El botón Friendly abre el catálogo de proyectos. En CLI, `tree` muestra el árbol, `ls` lista la carpeta actual y `cd` cambia de carpeta. Abre una ficha con `run ticonsky/sobre-mi`, `run ticonsky/certificaciones` o `run` desde su carpeta. La pestaña Terminal conserva los comandos y su historial. Puedes cambiar de pestaña con las flechas o cerrarla con Supr.

Edita `src/profile/profile.js` para añadir contenido:

- `intro`: personaliza los párrafos de Sobre mí.
- `credentials`: usa `type: 'course'` para cursos y `type: 'official'` para certificados oficiales. Indica `title`, `issuer` y, si los tienes, `date`, `hours` y `description`. Guarda la vista previa como imagen en `assets/certifications/` y apunta a ella con `preview`. Los registros se muestran en el orden en que los añadas.

Los enlaces se muestran al añadir sus direcciones. Las listas vacías indican que el contenido está pendiente.

## Repositorios públicos de GitHub

`src/projects/github-projects.js` contiene el catálogo local de proyectos públicos de [PL-Ticonsky](https://github.com/PL-Ticonsky). El repositorio que funciona como perfil de GitHub se excluye de la lista de proyectos. Cada ficha enlaza al repositorio y muestra su descripción y lenguaje principal cuando están disponibles.

En la carpeta `ticonsky/portafolio`, usa `ls` para ver los proyectos y `run pulso` para abrir su ficha dentro de la terminal. Los enlaces de GitHub abren el repositorio cuando se pulsan. Para incorporar un nuevo repositorio, actualiza la lista local con sus metadatos públicos.

## Fichas ampliadas

`src/projects/project-cases.js` reúne los objetivos, resultados, capturas, diagramas, manuales y enlaces de demo de cada caso. La ficha de Friendly y la pestaña de CLI leen los mismos datos. Los proyectos sin ficha ampliada muestran su descripción y ofrecen el enlace a su README. Para añadir un caso, usa el identificador de `src/projects/github-projects.js`. Añade un enlace de demo solo si ya está publicado y funciona.

Las capturas de MemLab y del Laboratorio de Grafos vienen de sus README. En `assets/project-cases/` se conservan las licencias de origen junto a las capturas (MIT y GPL v3, respectivamente). Los manuales y las demos están enlazados a su fuente.

Las capturas de CareerOS se tomaron en una copia local con vacantes y candidaturas ficticias. Las de Cóndor SGA provienen de una instancia local con una base de prueba y una cuenta creada para la galería. En Friendly, el campo `cover` de `src/projects/project-cases.js` define la carátula gráfica de la tarjeta. Las capturas de cada proyecto están en `gallery` dentro de su ficha. Las imágenes se pueden ampliar en Friendly y dentro de la terminal.
