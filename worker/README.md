# Asistente de orientación (fase 2) — guía paso a paso

> **Estado: preparado pero APAGADO.** No está desplegado y el portal no lo muestra (`CHAT_HABILITADO: false` en `js/config.js`).
> Actívalo solo cuando el equipo lo apruebe y después de revisar las pruebas de `pruebas.md`.

## Cómo funciona

```
Portal (GitHub Pages)  ──pregunta──▶  Worker de Cloudflare  ──▶  API de Claude (Anthropic)
                       ◀─respuesta──  (guarda la clave secreta,     modelo claude-haiku-5-5
                                       limita el uso y el gasto)
```

- La **clave de la API nunca está en el repositorio** (que es público). Se guarda como secreto del Worker.
- El asistente responde **solo** con la información del portal: `data/recursos.json` y el texto de los instructivos publicados (archivo `src/base-conocimiento.js`, que se genera solo).
- No pide ni acepta NIT, cédulas ni datos de trabajadores. Si alguien los escribe, el Worker los borra (los reemplaza por “[número omitido]”) antes de enviarlos.
- No decide casos (coberturas, origen de accidentes, incapacidades, prestaciones) y no promete tiempos. Remite a la Mesa de Apoyo, al formulario o al WhatsApp.
- Protecciones:
  - solo responde a la dirección del portal (CORS);
  - permite 8 preguntas por minuto por persona;
  - mensajes de máximo 600 caracteres;
  - conversaciones de máximo 12 mensajes;
  - tiene un tope de gasto diario (US$2 por defecto);
  - sus registros no guardan la IP ni el texto de las preguntas.

## Lo que necesitas (una sola vez)

1. **Cuenta de Cloudflare** (gratis): https://dash.cloudflare.com/sign-up
2. **Cuenta en la consola de Claude** (de Anthropic): https://platform.claude.com, con un medio de pago y un **límite de gasto mensual** configurado en *Settings → Limits* (recomendado: US$10).
3. **Node.js** instalado en tu computador: https://nodejs.org (versión LTS).

> Las cuentas deben ser de SURA o aprobadas por el área de tecnología. No uses cuentas personales.

## Paso a paso

Abre la aplicación **Terminal** (Mac) o **PowerShell** (Windows) y escribe cada línea, una por una.

**1. Entra a la carpeta del asistente**
```bash
cd ruta/al/portal-administrativo/worker
```

**2. Instala las herramientas** (tarda un par de minutos)
```bash
npm install
```

**3. Conecta tu cuenta de Cloudflare** (se abre el navegador para que inicies sesión)
```bash
npx wrangler login
```

**4. Crea el contador de gasto diario**
```bash
npx wrangler kv namespace create USO
```
Copia el `id` que aparece y pégalo en `wrangler.toml`, en la línea `id = "PEGA_AQUI_EL_ID"`.

**5. Guarda la clave de la API como secreto**
En la consola de Claude, ve a *API Keys → Create Key* y copia la clave. Luego escribe:
```bash
npx wrangler secret put ANTHROPIC_API_KEY
```
Pega la clave cuando te la pida y presiona Enter. **No la pegues en ningún archivo ni la envíes por correo o chat.**

**6. Enciende el Worker y publícalo**
En `wrangler.toml` cambia `HABILITADO = "false"` por `HABILITADO = "true"`. Luego:
```bash
npm run publicar
```
Al final aparece una dirección como `https://asistente-procesos-arl.TU-CUENTA.workers.dev`. Cópiala.

**7. Haz las pruebas** de `pruebas.md` (por ejemplo con `npm run local` y el portal abierto en tu computador) y anota los resultados.

**8. Muestra el botón en el portal**
En `js/config.js` del portal:
```js
CHAT_HABILITADO: true,
CHAT_URL: "https://asistente-procesos-arl.TU-CUENTA.workers.dev"
```
Publica el portal como de costumbre.

### Para apagarlo de inmediato
- Rápido: en Cloudflare, *Workers → asistente-procesos-arl → Settings → Variables*, cambia `HABILITADO` a `false`.
- Completo: además pon `CHAT_HABILITADO: false` en `js/config.js`.

### Cuando cambies instructivos o `recursos.json`
```bash
npm run publicar
```
Esto vuelve a generar la base de conocimiento y publica el Worker.

### Ajustes (en `wrangler.toml`)
| Variable | Para qué sirve | Valor inicial |
|---|---|---|
| `MODELO` | Modelo de Claude | `claude-haiku-5-5` |
| `ESFUERZO` | Cuánto razona antes de responder (`low`, `medium`, `high`) | `low` |
| `TOPE_DIARIO_USD` | Gasto máximo por día en dólares | `2` |
| `MAX_CARACTERES_MENSAJE` | Largo máximo de cada pregunta | `600` |
| `MAX_MENSAJES_CONVERSACION` | Mensajes por conversación | `12` |
| `ORIGENES_PERMITIDOS` | Sitios que pueden usar el asistente | `https://operacionessura.github.io` |

### Para revisar el uso
Cloudflare → *Workers → asistente-procesos-arl → Logs*. Cada respuesta deja una línea con tokens y costo estimado, sin datos de la persona.
También puedes ver el gasto real en la consola de Claude → *Usage*.

## Costo estimado

Precios de Claude Haiku 5.5 (diciembre de 2026; confírmalos en https://www.anthropic.com/pricing antes de presupuestar):

| Concepto | Precio por millón de tokens |
|---|---|
| Entrada | US$0,10 |
| Salida | US$0,50 |
| Lectura de caché | US$0,01 |
| Escritura de caché (5 minutos) | US$0,125 |

Supuestos:
- la base de conocimiento ocupa unos 18.000 tokens y queda en caché;
- una conversación tiene 3 preguntas;
- cada respuesta usa unos 500 tokens de salida, contando el razonamiento;
- en el peor caso, cada conversación vuelve a escribir la caché (cuando nadie la usó en 5 minutos).

| Conversaciones al mes | Costo de Claude (aprox.) | Cloudflare |
|---|---|---|
| 500 | US$1 – 2 | Gratis |
| 2.000 | US$3 – 8 | Gratis |
| 10.000 | US$16 – 40 | Puede requerir el plan Workers Paid (US$5/mes) por el contador diario de KV |

Cuenta unos US$0,002 a US$0,004 por conversación. El tope diario y el límite mensual de la consola protegen contra sorpresas.

## Archivos

| Archivo | Qué es |
|---|---|
| `src/index.js` | Código del Worker: instrucciones del asistente, límites y llamada a Claude |
| `src/base-conocimiento.js` | Base de conocimiento generada (no editar a mano) |
| `construir-base.mjs` | Genera la base a partir del portal |
| `wrangler.toml` | Configuración |
| `pruebas.md` | 25 preguntas de prueba para validar antes de encender |
| `pruebas/logica.test.mjs` | Prueba automática de límites y privacidad (sin gastar): `node pruebas/logica.test.mjs` |
