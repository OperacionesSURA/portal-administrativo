# ¿Dónde alojar el portal?

Comparación de tres opciones. **Esto es solo una recomendación: no se migró nada.**
Los límites y condiciones se revisaron en diciembre de 2026; confírmalos en las páginas oficiales antes de decidir, porque cambian.

## Tamaño del portal hoy

- Unos 26 MB en el repositorio, incluidos los 18 PDF optimizados (unos 12 MB).
- Cada visita descarga unos 150 KB en la portada. El PDF se descarga solo si la persona abre un instructivo.

## Las tres opciones

| | **(a) GitHub Pages** (como hoy) | **(b) GitHub + Cloudflare Pages** | **(c) GitHub Pages + Cloudflare Worker para el chat** |
|---|---|---|---|
| Costo | Gratis | Gratis | Gratis el sitio; el chat cuesta lo que consuma Claude (US$1–40/mes) y quizá US$5/mes de Cloudflare con mucho uso |
| Límites | Sitio de hasta 1 GB y unos 100 GB de transferencia al mes (límite flexible) | Transferencia sin límite publicado; hasta 20.000 archivos de máximo 25 MB cada uno | Los de (a) para el sitio; el Worker gratis permite 100.000 solicitudes al día |
| ¿Alcanza? | Sí, de sobra. Unas 50.000 descargas de PDF al mes caben en 100 GB | Sí, de sobra | Sí |
| Condiciones de uso | GitHub Pages no es para negocios en línea ni para “software como servicio”. Un portal informativo para clientes es un uso aceptado, pero conviene que TI lo valide | Permite sitios comerciales | Igual que (a) para el sitio |
| Mantenimiento para la analista | Igual que hoy: editas en GitHub y se publica solo | Igual en GitHub, pero hay que conectar y vigilar una cuenta más | Igual que hoy para el sitio. El chat se actualiza con un comando (ver `worker/README.md`) |
| Dominio propio | Posible (ej. `procesos.arlsura…`), requiere que TI configure el DNS | Posible, más flexible | Posible |
| Enlace actual | Se conserva: `operacionessura.github.io/portal-administrativo/` | Cambia. GitHub Pages no permite redirecciones de servidor: habría que dejar una página que redirija (más lenta y menos clara en buscadores) | Se conserva |
| Cabeceras de seguridad (CSP, etc.) | No se pueden configurar | Sí | No para el sitio; sí para el Worker |

## Recomendación

**Opción (c): seguir en GitHub Pages y, solo si se aprueba el asistente, agregar el Worker de Cloudflare aparte.**

- No cambia nada para la analista ni para los clientes: **el enlace actual sigue funcionando**, sin redirecciones.
- El sitio sigue gratis y muy lejos de los límites.
- El asistente queda separado: si hay un problema o se agota el presupuesto, se apaga sin tocar el portal.
- Si más adelante TI pide un dominio propio o cabeceras de seguridad, migrar a (b) toma una tarde: es el mismo repositorio, sin cambios en el código.

### Cuándo conviene la opción (b)
- Si TI exige cabeceras de seguridad o un dominio propio administrado en Cloudflare.
- Si el portal crece por encima de unos 80 GB de transferencia al mes, sostenido. Por ejemplo, si se agregan videos pesados.

### Si un día se cambia el enlace
1. Publica el portal en la nueva dirección.
2. En GitHub Pages, deja un `index.html` mínimo que lleve automáticamente a la nueva dirección, con un enlace visible por si la redirección automática falla.
3. Mantén esa página al menos 12 meses y actualiza los enlaces en correos, firmas y documentos.
