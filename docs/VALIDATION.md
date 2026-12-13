# Validación del frontend

## Reestructuración del 13 de diciembre de 2026

Se ejecutaron diez pruebas con `node --test` y cuatro recorridos en Edge con `scripts/check-browser.cjs`. El script combina anchos de 390 y 1280 píxeles con movimiento normal y reducido. Comprueba mascotas, guía, proyectos guardados, búsqueda rápida, galería, lector, marcos de los cuatro retratos y la vista ampliada, panorama desde la portada y el comando `bogota`, desplazamiento horizontal, cambio de iluminación, fondos de tinta, ayuda con un comando a medio escribir, apertura de pestañas, reinicio de la terminal en la raíz incluso con el perfil fijado en Friendly, comandos, cambios de sección, apertura de la carta y conservación del borrador entre modos y controles de Pong.

Para repetir el recorrido en Windows, inicia `Iniciar.cmd`. Con Playwright disponible en el entorno de Node, ejecuta desde PowerShell

```powershell
$env:BROWSER_CHANNEL = 'msedge'
node scripts/check-browser.cjs
```

Además se probó el arrastre del panorama con ratón, un deslizamiento táctil simulado y la entrada y salida de pantalla completa. Tras ampliar la cola del servidor local se abrieron seis pestañas de Edge simultáneamente. Las seis cargaron la terminal, el fondo de tinta y el catálogo de doce proyectos sin solicitudes fallidas.

La prueba no envía correos ni valida la entrega de mensajes. Los tamaños móviles se simulan en el navegador de escritorio.

## Primera revisión del 13 de diciembre de 2026

Validación local en Windows con Edge en modo sin interfaz y Node.js 24.

- Las siete pruebas de `node --test` cubren navegación virtual, búsquedas, traducciones y filtros.
- Se abrieron las 12 fichas y se comprobó la decodificación de sus portadas y capturas.
- Se revisó el ancho del documento, la cabecera y el catálogo en español, inglés y chino simplificado a 320, 375, 390, 414, 600, 740, 768, 851, 1024, 1280 y 1536 píxeles. No se detectó desbordamiento horizontal.
- A 390 y 1366 píxeles se recorrieron las seis pistas de la guía, el atajo de búsqueda, el restablecimiento de filtros, la vista de lista tras recargar, la galería circular, el cambio a CLI con `ls` y la vista ampliada de certificados.
- La prueba de copia verificó la URL generada mediante un portapapeles simulado. Las pruebas de viewport no sustituyen una prueba táctil en un teléfono físico.

## Registro anterior del 21 de noviembre de 2026

Las siguientes comprobaciones corresponden al prototipo en el navegador integrado de Codex.

## Comprobaciones realizadas

- Catálogo inicial: cuatro proyectos de muestra; ambas interfaces leen el mismo archivo.
- Filtro Datos: muestra únicamente Data Science Lab.
- Búsqueda inexistente: contador en cero, mensaje vacío y restablecimiento del catálogo.
- CLI: `ls` en raíz lista los cuatro proyectos; dentro de un proyecto lista tres nombres de archivos ilustrativos.
- `pwd`: muestra `/projects` o la carpeta seleccionada.
- `help`: muestra los seis comandos y sus argumentos.
- `cd`: rutas relativas, absolutas y retorno al catálogo. Carpeta inexistente muestra error y conserva la selección.
- Comando desconocido: mensaje de ayuda, sin ejecución.
- `clear`: vacía la salida visible.
- `run`: abre la vista previa del proyecto seleccionado con aviso de mockup.
- Fichas: descripción, tecnologías, alcance ilustrativo, vista previa y regreso a CLI.
- Teclado: flecha derecha cambia la pestaña activa; Escape cierra y devuelve el foco a la tarjeta.
- Navegación: abrir una ficha añade ruta; atrás vuelve al catálogo y cierra el diálogo.
- Consola: sin errores ni advertencias al recargar la vista final.

## Responsive

Se midieron los anchos efectivos del documento (el navegador aplica escala sobre el tamaño solicitado):

| Viewport efectivo | Ancho del documento | Catálogo |
| --- | --- | --- |
| 325 px | 312 px | Una columna |
| 390 px | 377 px | Una columna |
| 768 px | 756 px | Dos columnas; perfil arriba |
| 1440 px | 1427 px | Dos columnas; perfil a la izquierda |

La diferencia corresponde al espacio de la barra de desplazamiento; no se observó desbordamiento horizontal. En 325 px el diálogo tuvo 260 px de ancho útil y 260 px de contenido, sin desbordamiento interno horizontal. El contenido largo de los diálogos se desplaza verticalmente.

Se revisaron visualmente Friendly de escritorio y vista previa móvil. Captura de escritorio: [Friendly de escritorio](screenshots/friendly-desktop.jpg).

## Comprobaciones locales

`npm run check` y `npm test` completaron correctamente. Las pruebas en [`tests/navigation.test.js`](../tests/navigation.test.js) comprueban el catálogo compartido y la resolución/rechazo de rutas virtuales.

Los siete recursos descargados (tres fuentes y cuatro licencias) están presentes y sus huellas se registran en [`assets/SHA256SUMS`](../assets/SHA256SUMS).

## Límites

No se ha realizado una auditoría exhaustiva WCAG ni pruebas en todos los navegadores. No hay demos funcionales, integraciones, persistencia o despliegue; la validación se limita al frontend y sus estados. Los datos de contacto y URLs de repositorios definitivos están pendientes.
