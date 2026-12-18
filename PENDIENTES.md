# Pendientes para revisar

Lista de lo que necesita una decisión, una validación o una corrección de diseño. Ordenada por prioridad.

## 🔴 Privacidad: instructivos con datos de personas

Estos PDF **no se publicaron dentro del portal**. Se siguen abriendo desde su enlace de OneDrive (marcado “Enlace externo”) hasta que se corrijan. Cuando tengas la versión corregida, súbela y cambia `"url"` por `"archivo"` (ver COMO-ACTUALIZAR.md, sección 1).

| Instructivo | Qué hay que tapar |
|---|---|
| Estado de cuenta (`estado-de-cuenta`) | **Página 12: nombres completos y cédulas de trabajadores reales.** Este PDF también está publicado hoy en el portal actual (decidiste retirarlo después). |
| Cambiar trabajadores de centro de trabajo | Nombre de una persona en el pantallazo del usuario conectado |
| Certificado de afiliación | Nombre de una funcionaria en un pantallazo |
| Certificado de aportes | Nombre de una funcionaria en un pantallazo |
| Radicar incapacidades masivas | Nombre completo de una persona en el nombre de un archivo de ejemplo |
| Formulario de afiliación de empresas | Nombre de la destinataria en un correo de ejemplo; correo y teléfonos de un funcionario en el RUT de ejemplo |
| Formulario de afiliación de independientes | Nombre de una funcionaria en pantallazos de correo |

## 🟠 Contenido por validar (marcado en el portal como `[PENDIENTE VALIDAR]`)

1. **Pregunta 9 (certificado de afiliación):** la respuesta del documento de preguntas frecuentes está incompleta. Falta explicar cómo se corrige un certificado.
2. **Pregunta 6:** no aparece en el documento de preguntas frecuentes (pasa de la 5 a la 7). ¿Existe?
3. **Glosario:** estas definiciones no salen de los instructivos ni de las preguntas frecuentes. Valídalas o corrígelas:
   - PILA
   - IBC (incluye la fórmula aporte = IBC × tasa / 100)
   - Independiente voluntario
4. **Situación “Tengo una incapacidad o un accidente”:** no tiene una pregunta frecuente de respuesta corta. Hoy muestra los instructivos. Si quieren una respuesta corta, hay que escribirla y validarla.
5. **Ortografía de las preguntas frecuentes:** al pasarlas al portal corregí tildes y puntuación sin cambiar el sentido. Revisa que el texto final sea el aprobado.

## 🟠 Teléfono de atención en los instructivos

Decidiste que la línea vigente es **01 8000 511 414**. Estos **11 instructivos publicados** todavía muestran **01 8000 518 888** en su pie de página:

- Ingresar y retirar trabajadores
- Actualizar el documento de un trabajador
- Actualizar los datos de un trabajador dependiente
- Reportar trabajadores en teletrabajo
- Crear usuarios y consultar los existentes
- Consultar una ODI u OPI
- Reportar un accidente laboral
- Trámites de pagos, mora y devoluciones sin clave
- Recuperar mi clave y actualizar el correo
- Solicitar la clave para la empresa
- Trámites de afiliación sin clave

El portal y el asistente siempre muestran 511 414. Los PDF se deben corregir en el diseño.

## 🟡 Enlaces dentro de los PDF

- El PDF de eventos (84 enlaces) y el de estado de cuenta (3 videos) usan enlaces “envueltos” por el antivirus del correo (`protect.checkpoint.com/…`). Pueden dejar de funcionar y llevan códigos de seguimiento. Hay que rehacerlos con los enlaces originales de Teams y YouTube.
- El documento de preguntas frecuentes (Word) tiene un enlace de Teams de la Mesa de Apoyo **que no es el vigente**. El portal usa el de la página actual, como indicaste. Conviene corregir el Word para que no se vuelva a copiar.

## 🟡 Calendario 2027

- Las fechas de las charlas de 2027 no existen todavía. La página de charlas dice “Fechas 2027 por confirmar”, y hay un aviso en la portada hasta el 31 de marzo de 2027.
- Cuando estén, agrégalas en `sesiones` (COMO-ACTUALIZAR.md, sección 5).
- El calendario de 2025 (“Formaciones en vivo”) y el de 2026 ya vencieron y no se publicaron.

## 🟢 Otros

- **Publicación:** todo está en la rama `rediseno` del repositorio, **sin publicar**. Ver los pasos en el resumen de entrega.
- **Enlaces de OneDrive:** los 7 instructivos externos dependen de que la carpeta compartida siga abierta. Si cambian los permisos, dejan de abrir.
- **Asistente (fase 2):** preparado y apagado. Antes de encenderlo hace falta aprobación, cuentas institucionales y las 25 pruebas de `worker/pruebas.md`.
- **Medición de uso:** no se instaló ninguna analítica. Ver propuesta en PROPUESTAS.md.
