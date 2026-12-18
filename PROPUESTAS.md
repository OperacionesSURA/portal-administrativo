# Propuestas de mejora

Ordenadas de mayor a menor impacto, con el esfuerzo aproximado. Ninguna está implementada; todas necesitan aprobación.

| # | Propuesta | Impacto | Esfuerzo |
|---|---|---|---|
| 1 | Corregir los 7 PDF con datos de personas y publicarlos dentro del portal | Alto | Bajo (diseño) |
| 2 | Corregir el teléfono en los pies de página de 11 instructivos | Alto | Bajo (diseño) |
| 3 | Revisar las búsquedas sin resultado cada mes | Alto | Bajo |
| 4 | Medir el uso sin cookies | Alto | Bajo |
| 5 | Encender el asistente con un piloto controlado | Alto | Medio |
| 6 | Instructivos en video corto (1–2 min) | Alto | Medio |
| 7 | Rehacer los enlaces de los PDF de eventos y estado de cuenta | Medio | Bajo |
| 8 | Dominio propio o subdominio de SURA | Medio | Medio (depende de TI) |
| 9 | Versión en texto (HTML) de cada instructivo | Medio | Medio |
| 10 | Avisos por correo de charlas nuevas | Medio | Medio |
| 11 | Modo oscuro | Bajo | Bajo |
| 12 | Instalar el portal como app en el celular (sin conexión) | Bajo | Medio |

## Detalle

**1. Corregir los PDF con datos personales.** Es la principal brecha de privacidad (ver PENDIENTES.md). Además, al publicarlos en el portal dejan de depender de OneDrive y se pueden ver dentro del sitio.

**2. Teléfono en los instructivos.** Hoy hay dos líneas distintas en los PDF. Unificarlas evita llamadas a un número que no es el vigente.

**3. Búsquedas sin resultado.** Cada mes, anota lo que preguntan en la Mesa de Apoyo y en el formulario, y agrega esas palabras en `palabras_clave` o `sinonimos`. Es la forma más barata de mejorar el buscador. Hoy acierta en el 100 % de las 25 consultas de prueba.

**4. Medición sin cookies.** Se puede contar visitas, búsquedas sin resultado y respuestas a “¿Te sirvió?” sin cookies ni datos personales. Opciones:
- Cloudflare Web Analytics, que es gratis y sin cookies;
- un contador propio en el Worker del asistente.

El portal ya tiene el botón “¿Te sirvió?”, pero hoy no envía nada. Requiere aprobación de privacidad.

**5. Asistente.** Ya está listo en `worker/` y cuesta entre US$1 y US$40 al mes según el uso. Sugerencia: un piloto de un mes con un grupo de empresas, tope diario de US$2 y revisión semanal de los registros.

**6. Videos cortos.** Para los 5 trámites más consultados: ingreso/retiro, mora, clave, incapacidad y certificado. Se pueden incrustar en la página de cada instructivo sin cambiar la estructura.

**7. Enlaces “envueltos” en los PDF.** Los de `protect.checkpoint.com` pueden fallar fuera de la red de SURA.

**8. Dominio propio.** Por ejemplo, `procesos-arl.sura…`. Da más confianza a los clientes que un enlace de github.io. Depende de TI. Ver HOSPEDAJE.md.

**9. Instructivos en texto.** Los PDF son imágenes con texto y algunos lectores de pantalla no los leen bien. El portal ya ofrece “Ver el texto del instructivo”, pero una versión escrita paso a paso, con capturas y textos alternativos, sería totalmente accesible.

**10. Avisos por correo.** Una lista voluntaria, por ejemplo con Microsoft Forms + Outlook, para avisar de charlas nuevas. Requiere autorización de tratamiento de datos.

**11. Modo oscuro.** Se dejó por fuera para no duplicar el mantenimiento de colores. Es fácil de agregar más adelante.

**12. App sin conexión.** El portal ya tiene manifiesto e íconos. Faltaría un “service worker” para guardar los instructivos en el celular.
