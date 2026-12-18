// Arma la base de conocimiento del asistente a partir de data/recursos.json
// y del texto de los instructivos publicados en assets/instructivos/.
// Uso (desde la carpeta worker): node construir-base.mjs
// Vuelve a ejecutarlo cada vez que cambies recursos.json o un PDF.
import { readFileSync, writeFileSync } from 'node:fs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

const raiz = new URL('../', import.meta.url);
const SITIO = 'https://operacionessura.github.io/portal-administrativo/';
const datos = JSON.parse(readFileSync(new URL('data/recursos.json', raiz)));
const partes = [];
const enlace = r => r.tipo === 'instructivo' ? `${SITIO}#/instructivo/${r.id}` : r.tipo === 'pregunta' ? `${SITIO}#/pregunta/${r.id}` : r.tipo === 'charla' ? `${SITIO}#/charlas` : r.url;

partes.push('# RECURSOS DEL PORTAL');
for (const r of datos.recursos) {
  partes.push(`## [${r.tipo}] ${r.titulo}\nEnlace: ${enlace(r)}\n${r.descripcion}` +
    (r.respuesta ? `\nRespuesta: ${r.respuesta.join(' ')}` : '') +
    (r.antes_de_empezar ? `\nAntes de empezar: ${r.antes_de_empezar.join(' / ')}` : '') +
    (r.horario ? `\nHorario: ${r.horario.dias.join(', ')} de ${r.horario.inicio} a ${r.horario.fin} (hora de Colombia)` : ''));
}
partes.push('# GLOSARIO');
for (const g of datos.glosario || []) partes.push(`- ${g.termino}: ${g.definicion}`);
partes.push('# TEXTO DE LOS INSTRUCTIVOS');
for (const r of datos.recursos.filter(r => r.tipo === 'instructivo' && r.archivo)) {
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(readFileSync(new URL(r.archivo, raiz))), isEvalSupported: false }).promise;
  let texto = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const tc = await (await pdf.getPage(i)).getTextContent();
    texto += tc.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n';
  }
  texto = texto.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  partes.push(`## ${r.titulo}\nEnlace: ${enlace(r)}\n${texto}`);
}
const salida = partes.join('\n\n');
writeFileSync(new URL('src/base-conocimiento.js', import.meta.url), `// Archivo generado por construir-base.mjs. No lo edites a mano.\nexport const BASE = ${JSON.stringify(salida)};\n`);
console.log(`Base generada: ${salida.length} caracteres (~${Math.round(salida.length / 3.2)} tokens aprox.)`);
