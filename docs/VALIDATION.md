# Validación del frontend

Fecha: 21 de noviembre de 2026. Navegador integrado de Codex.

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
