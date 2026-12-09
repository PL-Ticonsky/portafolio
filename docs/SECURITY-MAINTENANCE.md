# Seguridad y mantenimiento

Revisión: 6 de diciembre de 2026 (America/Bogota). Base auditada: `62c784a`.

## Implementado y comprobado

- Ruleset activo `28900087`, exclusivamente `refs/heads/main`: bloquea eliminación y actualizaciones no fast-forward, sin excepciones. Permite pushes normales; no exige PR, revisiones, firmas ni checks. La API confirmó ambas reglas efectivas. No se hicieron pruebas destructivas. Repositorio público; estas reglas están disponibles en GitHub Free. El plan concreto de la cuenta no fue expuesto por la API.
- Dependabot alerts y security updates habilitados. Consulta inicial tras habilitar: cero alertas. No hay dependencias npm ni lockfile; el sitio usa módulos propios y recursos locales. Dependabot revisa GitHub Actions semanalmente.
- Secret scanning y push protection ya estaban habilitados; cero alertas abiertas al revisar. Los patrones adicionales y validity checks permanecen desactivados.
- Permiso predeterminado de Actions: lectura; no puede aprobar PR. IndexNow conserva únicamente `contents: read` y `actions: read`. Sus tres usos de `actions/github-script` quedan fijados al commit oficial de v7, verificado contra el tag remoto. Dependabot podrá proponer actualizaciones mediante PR, sin fusionarlas automáticamente.
- [`vercel.json`](../vercel.json) declara nosniff, política de referente, XFO DENY, restricciones prudentes de cámara/micrófono/geolocalización. CSP aplicada solo a `frame-ancestors`, `base-uri` y `form-action`. La política de recursos está en **Report-Only**: no bloquea recursos. Incluye hashes de scripts inline actuales, estilos inline necesarios, PDF del mismo origen, audio y fuentes locales, imágenes de GitHub y el recolector de Speed Insights. Sin endpoint de reportes: los avisos se inspeccionan en el navegador; no hay recolección agregada. Al cambiar scripts inline, recalcular hashes antes de endurecerla.
- HSTS de Vercel ya existía (`max-age=63072000`); se conserva. CORS público `*` en recursos estáticos sin credenciales no supone por sí solo una filtración; no se alteró. No hay API autenticada del proyecto.
- CLI: comandos y rutas se escapan o validan contra el árbol conocido; no hay ejecución de shell ni eval. Búsqueda y entradas de CLI con etiquetas maliciosas no ejecutaron código en Chromium.
- Búsqueda local por patrones en los 84 blobs de texto del historial completo disponible (17 commits): sin coincidencias de claves privadas, tokens de proveedores o asignaciones de credenciales. No es una garantía absoluta ni sustituye secret scanning. La clave IndexNow es pública por diseño; no se rotó ninguna credencial.
- Monitor de disponibilidad en Actions: horario, minuto 17, y ejecución manual. Comprueba HTTPS, HTTP 200 sin redirección y contenido identificable. Reintenta errores de transporte/HTTP de curl. Un fallo del contenido produce una ejecución fallida. No es monitorización continua ni tiene SLA; GitHub puede retrasar horarios y deshabilitar schedules por inactividad. No introduce servicios de pago ni credenciales.

## Validación

- Pruebas existentes y comprobación de sintaxis de todos los módulos JavaScript.
- YAML de workflows y configuración JSON revisados.
- Chromium con las cabeceras propuestas: 12 fichas, secciones de perfil, Friendly/CLI, entradas HTML en búsqueda y CLI, apertura de Pong, mascotas, reproducción/pausa de audio, tema y 404 noindex.
- Antes del cambio, Vercel reportó success para `62c784a`; IndexNow run `47726574469` completó la verificación de producción y envío aceptado. Un 200/202 confirma recepción, no indexación.
- DNS público: MX de Lark presentes, SPF con include de Lark y `-all`, DMARC `p=none; rua=mailto:admin@ticonsky.dev`, CNAME de www hacia Vercel y verificación Google presentes. DS y DNSKEY publicados; consulta A mediante 1.1.1.1 devolvió NOERROR y bandera AD (DNSSEC validado). No se modificó DNS.
- El PASS de SPF/DKIM/DMARC de josue el 6 de diciembre procede de la validación previa del usuario en Gmail; no se ha repetido ni extrapolado a los demás buzones. El selector DKIM no se confirmó en esta revisión.

## Pendiente por acceso o evidencia

1. **Cloudflare**: no hubo acceso al panel/API. En DNS → Records, exportar la zona a almacenamiento privado, fuera del repositorio, con permisos solo del usuario y respaldo cifrado. Conservar MX, SPF, DKIM, DMARC, verificación Google y CNAME DNS-only; comprobar proxy y DNSSEC en el panel. Un inventario público parcial no equivale a una exportación completa. No se creó un respaldo ficticio.
2. **Lark/DMARC**: mantener `p=none`. Probar josue, ticonsky, admin, jobs, contact y dev, más cualquier remitente/servicio legítimo: enviar manualmente un mensaje nuevo a Gmail y revisar Mostrar original, con SPF/DKIM/DMARC PASS y alineación del dominio. Si un nombre es alias sin envío, registrarlo como tal. Revisar XML agregados recibidos en admin durante al menos 2–4 semanas representativas, con todas las fuentes legítimas y volúmenes cubiertos; el plazo solo no basta.
3. **Transición DMARC futura**, únicamente tras cubrir remitentes y revisar reportes: quarantine con pct bajo, aumentar gradualmente hasta 100 y después reject. Vigilar falsos positivos tras cada cambio. Algunos receptores no respetan pct; no tratarlo como garantía de entrega. No se cambió la política ni se enviaron correos.
4. **2FA/recuperación**: la API no devolvió estado de 2FA. Confirmar manualmente en GitHub, Cloudflare, Vercel, Lark y el registrador si es distinto; conservar recuperación en gestor/copia cifrada privada y verificar método alternativo. No compartir códigos con el chat ni subirlos al repo.
5. **Alertas**: GitHub → Settings → Notifications → Actions: activar avisos de workflows fallidos para esta cuenta, y comprobar recepción tras una ejecución. Vercel → configuración de notificaciones: comprobar destinatario y avisos de despliegues fallidos. Sin acceso al panel no se afirma activación ni recepción. Para mejor frecuencia/continuidad, elegir después un servicio externo gratuito con autorización para crear cuenta.
6. **Vercel**: panel no conectado durante la auditoría; plan Hobby aportado por el usuario, no confirmado desde panel. Las verificaciones de despliegue se hacen por el estado GitHub de Vercel y HTTP público. Revisar variables y accesos desde el panel sin copiar secretos.

Enlaces: [ruleset](https://github.com/PL-Ticonsky/portafolio/settings/rules/28900087), [seguridad](https://github.com/PL-Ticonsky/portafolio/security), [monitor](https://github.com/PL-Ticonsky/portafolio/actions/workflows/availability.yml), [IndexNow](https://github.com/PL-Ticonsky/portafolio/actions/workflows/indexnow.yml).

No se modifican diseño, SEO, contenido, política de correo ni rendimiento móvil.
