// Prueba de los 15 recorridos en navegador (Playwright). Requiere el portal servido en http://127.0.0.1:8766/

import { chromium } from 'playwright'; import fs from 'node:fs';
const BASE='http://127.0.0.1:8766/';
const R=[["quiero crear un centro de trabajo",["crear-centro-de-trabajo"]],["tengo mora",["estado-de-cuenta","mesa-apoyo","p2-mora-si-pague"]],["no puedo entrar",["p4-no-puedo-ingresar","recuperar-clave"]],["afiliar trabajador nuevo",["ingreso-y-retiro"]],["retirar un trabajador",["ingreso-y-retiro","p5-retirar-trabajador"]],["corregir fecha de ingreso",["p1-corregir-fecha-ingreso"]],["certificado de afiliacion",["certificado-afiliacion"]],["certificado de aportes",["certificado-aportes"]],["radicar incapasidad",["radicar-incapacidad-individual"]],["odi",["consultar-odi-opi"]],["accidente de trabajo",["reportar-accidente"]],["cambiar clase de riesgo",["p8-corregir-centro-riesgo","cambiar-centro-de-trabajo"]],["olvide la contraseña",["recuperar-clave"]],["teletrabajo",["reportar-teletrabajo"]],["me cambio de ARL",["desafiliacion-traslado"]]];
const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})).newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',x=>{if(x.type()==='error')errs.push(x.text())});
let ok=0, abre=0; const filas=[];
for (const [q,esp] of R) {
  await p.goto(BASE,{waitUntil:'networkidle'}); await p.fill('#q',q); await p.press('#q','Enter'); await p.waitForTimeout(350);
  const orden=(await p.getAttribute('#resultados .panel','data-orden')||'').split(' ').filter(Boolean);
  const top3=orden.slice(0,3); const hit=esp.find(e=>top3.includes(e)); if(hit) ok++;
  // abrir el recurso esperado desde los resultados
  let abierto='—';
  const link=p.locator(`#resultados a[data-id="${hit}"], #resultados a[href="#/pregunta/${hit}"]`).first();
  if (hit && await link.count()) {
    const href=await link.getAttribute('href');
    if (href.startsWith('#/')) { await link.click(); await p.waitForTimeout(500);
      const h1=await p.textContent('#vista h1'); abierto=h1.trim();
      if (href.startsWith('#/instructivo/')) {
        const pdf=(await p.locator('#visor').count())?await p.getAttribute('#visor','data-pdf'):null;
        if (pdf) { await p.waitForSelector('.visor-pag canvas',{timeout:10000}); const d=await p.getAttribute('a[download]','href'); const st=(await p.request.get(BASE+d)).status(); abierto+=` · visor OK · descarga ${st}`; }
        else abierto+=' · enlace externo';
      }
      abre++;
    } else { abierto='canal externo '+href.slice(0,30); abre++; }
  }
  filas.push({consulta:q, top3:top3.join(', '), acierto:hit?'sí':'NO', abre:abierto});
}
console.table(filas); console.log(`Top-3: ${ok}/15 (${Math.round(ok/15*100)} %) · abren bien: ${abre}/15 · errores consola:`, errs);
await b.close();
