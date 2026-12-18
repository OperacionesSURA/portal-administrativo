// Prueba del buscador sin navegador: node pruebas/buscador.test.mjs
import { readFileSync } from 'node:fs';
import { crearIndice, buscar } from '../js/buscador.js';
const datos = JSON.parse(readFileSync(new URL('../data/recursos.json', import.meta.url)));
const casos = JSON.parse(readFileSync(new URL('./consultas.json', import.meta.url)));
const indice = crearIndice(datos);
let ok = 0;
for (const c of casos) {
  const top = buscar(indice, c.q).slice(0, 3).map(x => x.recurso.id);
  const bien = c.esperado.some(e => top.includes(e));
  if (bien) ok++;
  console.log(`${bien ? '✔' : '✘'} "${c.q}" → ${top.join(', ') || '(sin resultados)'}`);
}
for (const q of ['xyzqwe', 'pizza']) console.log(`  vacío "${q}" →`, buscar(indice, q).map(x => x.recurso.id).join(', ') || '(sin resultados) ✔');
const pct = Math.round(ok / casos.length * 100);
console.log(`\nAciertos en los 3 primeros: ${ok}/${casos.length} (${pct} %)`);
process.exit(pct >= 90 ? 0 : 1);
