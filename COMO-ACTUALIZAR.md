# Cómo actualizar el portal

Guía para la analista. Casi todo el contenido del portal está en **un solo archivo**: `data/recursos.json`.
No necesitas programar. Solo edita ese archivo con cuidado y publica.

## Antes de empezar

- Edita desde GitHub (botón del lápiz ✏️ sobre el archivo) o con un editor de texto como Visual Studio Code.
- El archivo usa formato **JSON**. Reglas básicas:
  - Los textos van **entre comillas dobles**: `"así"`.
  - Entre un elemento y otro va una **coma**, pero **no después del último**.
  - Las listas van entre corchetes `[ ]` y cada recurso entre llaves `{ }`.
- Si te equivocas en una coma, el portal muestra “No pudimos cargar el contenido”. Para revisarlo, pega el archivo completo en https://jsonlint.com: te dice en qué línea está el error. (No contiene datos personales, así que puedes pegarlo sin problema).
- Cada cambio queda guardado en el historial de GitHub y se puede deshacer.

## 1. Cambiar un instructivo (subir una nueva versión del PDF)

1. Revisa el PDF antes de subirlo. Si muestra datos de personas reales, confirma que tienes autorización para publicarlos.
2. Ponle al archivo un nombre corto, en minúsculas y con guiones, sin tildes ni espacios. Ejemplo: `crear-centro-de-trabajo.pdf`.
3. Súbelo a la carpeta `assets/instructivos/`. Si es una nueva versión, usa **el mismo nombre** del anterior para reemplazarlo.
4. En `recursos.json`, busca el instructivo y actualiza:
   - `"actualizado": "2027-02"`: año y mes de la nueva versión;
   - `"paginas": 4`: si cambió el número de páginas.
5. Si cambió la portada, pide que regeneren la miniatura (o súbela tú en `assets/miniaturas/`, en formato WebP o JPG, de 480 × 300 píxeles y menos de 40 KB).

## 2. Agregar un instructivo nuevo

Copia un instructivo existente dentro de `"recursos"` y cambia sus datos:

```json
{
  "id": "nombre-corto-sin-tildes",
  "tipo": "instructivo",
  "titulo": "Lo que la persona quiere hacer, en pocas palabras",
  "categoria": ["trabajadores"],
  "descripcion": "Una sola frase que explica para qué sirve.",
  "palabras_clave": ["palabras", "que", "usaría", "la gente"],
  "sinonimos": ["otras formas de decirlo", "errores comunes"],
  "antes_de_empezar": ["Tu usuario y clave de empresa en sura.co/arl."],
  "relacionados": ["id-de-otro-recurso"],
  "archivo": "assets/instructivos/nombre-corto-sin-tildes.pdf",
  "paginas": 3,
  "miniatura": "assets/miniaturas/nombre-corto-sin-tildes.webp",
  "actualizado": "2027-02"
}
```

- **`id`**: único y sin espacios. Es la dirección del instructivo (`…/#/instructivo/id`). Si lo cambias, los enlaces compartidos dejan de funcionar.
- **`categoria`**: una o varias de: `afiliacion`, `trabajadores`, `empresa`, `incapacidades`, `pagos`, `certificados`, `claves`. La primera es la principal.
- **`palabras_clave` y `sinonimos`**: es lo que hace que el buscador lo encuentre. Escribe cómo preguntan los clientes de verdad (“me cambio de ARL”, “no puedo entrar”). Las tildes y mayúsculas no importan.
- **`antes_de_empezar`** (opcional): solo lo que diga el instructivo. No inventes requisitos.
- **`relacionados`**: ids de otros recursos que conviene ver después.
- **`destacado`: true** (opcional): lo muestra en “Los más consultados” de la portada. Úsalo en máximo 4.
- Si el instructivo todavía está en OneDrive, usa `"url": "https://…"` en lugar de `"archivo"`.

## 3. Preguntas frecuentes

Son recursos con `"tipo": "pregunta"`. La respuesta va en `"respuesta"`, un párrafo por elemento:

```json
"respuesta": [
  "Primer párrafo.",
  "Segundo párrafo con un enlace: https://www.sura.co/arl"
]
```

Los enlaces que empiezan por `https://` se vuelven clicables solos.

## 4. Avisos de la portada

En `"avisos"`:

```json
{
  "id": "aviso-corto",
  "titulo": "Título del aviso",
  "texto": "Una o dos frases.",
  "fecha": "2027-01-15",
  "mostrar_hasta": "2027-02-15",
  "enlace": "#/charlas",
  "texto_enlace": "Ver charlas"
}
```

El aviso desaparece solo después de `mostrar_hasta`. `enlace` y `texto_enlace` son opcionales.

## 5. Calendario de charlas

Cada charla (`"tipo": "charla"`) tiene una lista `"sesiones"`. Para publicar una fecha:

```json
"sesiones": [
  { "fecha": "2027-02-10", "inicio": "09:00", "fin": "10:30", "url": "https://teams.microsoft.com/…" }
]
```

- Fechas en formato año-mes-día y horas en formato de 24 horas, hora de Colombia.
- Las sesiones pasadas se ocultan solas.
- Cada sesión tiene su botón “Agregar a mi calendario”.
- Cuando estén las fechas, cambia también el texto de `"calendario"` → `"estado"`.
- **Usa los enlaces originales de Teams**, no los que empiezan por `protect.checkpoint.com` (los cambia el antivirus del correo y pueden dejar de funcionar).

### Mesa de Apoyo

Está en el recurso `mesa-apoyo`:
- `url` es el enlace de Teams;
- `horario` tiene los días (`lunes`, `martes`, `miercoles`, `jueves`, `viernes`, sin tildes) y las horas.

El indicador “En vivo ahora / Próxima sesión” y el archivo de calendario se calculan solos con esos datos.

## 6. Glosario

En `"glosario"`:

```json
{ "termino": "ODI", "definicion": "Texto sencillo.", "fuente": "Instructivo de ODI/OPI" }
```

Publica solo definiciones revisadas por el equipo. El portal no muestra textos entre corchetes como `[PENDIENTE VALIDAR]`: si escribes uno, se oculta automáticamente.

## 7. Situaciones (“¿Qué necesitas hoy?”)

Son los 6 botones de la portada, en `"situaciones"`. Cada una tiene:
- `respuestas`: preguntas frecuentes que se muestran primero;
- `pasos`: los instructivos en orden;
- `ayuda`: los canales si no se resuelve.

Todos se escriben con los `id` de los recursos.

## 8. Publicar

1. Guarda el cambio (*Commit changes* en GitHub).
2. Espera 1 o 2 minutos. GitHub Pages publica solo.
3. Abre el portal y recarga con Ctrl + F5 (Windows) o Cmd + Shift + R (Mac).

### Prueba rápida después de cada cambio

- [ ] La portada carga sin el mensaje “No pudimos cargar el contenido”.
- [ ] Buscas el tema que cambiaste y aparece.
- [ ] El instructivo se ve y el botón Descargar funciona.

## 9. Lo que NO se debe hacer

- No subas PDF con datos reales de personas o empresas sin autorización.
- No pongas claves, contraseñas ni tokens en ningún archivo: el repositorio es público.
- No agregues herramientas de analítica con cookies ni códigos de terceros.
- No cambies los `id` existentes, porque rompen los enlaces que la gente ya compartió.
