// Portal de Procesos Administrativos · ARL SURA Regional Norte
// Todo el contenido sale de data/recursos.json (ver COMO-ACTUALIZAR.md).
import { crearIndice, buscar } from './buscador.js';
import { CONFIG } from './config.js';

const $ = (s, c = document) => c.querySelector(s);
const vista = $('#vista'), portada = $('#portada'), panelRes = $('#resultados'), entrada = $('#q');
let datos, indice, porId = {}, primeraCarga = true, relojMesa;

/* ---------- utilidades ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function enriquecer(texto) { // URLs como enlaces y marcadores [PENDIENTE VALIDAR]
  return esc(texto)
    .replace(/(https?:\/\/[^\s<]+[^\s<.,;:)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/\[PENDIENTE VALIDAR[^\]]*\]/g, m => `<span class="pendiente">${m}</span>`);
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
function fechaMes(aaaamm) { const [a, m] = (aaaamm || '').split('-'); return m ? `${MESES[+m - 1]} de ${a}` : ''; }
function fechaLarga(iso) { const [a, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; }
const ext = r => !r.archivo && /^https?:/.test(r.url || '');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const hora = s => `${+s.slice(0, 2)}:${s.slice(3)}`;
const nombreCat = id => (datos.categorias.find(c => c.id === id) || {}).titulo || '';

const ICONOS = {
  empresa: '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-5h4v5"/>',
  edificio: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1"/>',
  persona: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>',
  salud: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M12 9v7M8.5 12.5h7"/>',
  dinero: '<path d="M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6"/>',
  candado: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  documento: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
  pregunta: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>',
  charla: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  formulario: '<path d="M8 3h8l3 3v15H5V3z"/><path d="M9 10h6M9 14h6M9 18h3"/>',
  whatsapp: '<path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/>',
  telefono: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  descargar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  compartir: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  imprimir: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  externo: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const ico = (n, t = 24) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n] || ''}</svg>`;
const icoCanal = r => r.id.includes('whatsapp') ? 'whatsapp' : r.url?.startsWith('tel:') ? 'telefono' : 'formulario';

function enlaceDe(r) {
  if (r.tipo === 'instructivo') return { href: `#/instructivo/${r.id}` };
  if (r.tipo === 'pregunta') return { href: `#/pregunta/${r.id}` };
  if (r.tipo === 'charla') return { href: '#/charlas' };
  const fuera = /^https?:/.test(r.url);
  return { href: r.url, externo: fuera };
}
const attrExt = e => e.externo ? ' target="_blank" rel="noopener"' : '';

/* ---------- piezas reutilizables ---------- */
function itemLista(r) {
  const e = enlaceDe(r);
  const visual = r.miniatura
    ? `<img src="${esc(r.miniatura)}" alt="" width="76" height="48" loading="lazy">`
    : `<span class="ico-res">${ico(r.tipo === 'pregunta' ? 'pregunta' : r.tipo === 'charla' ? 'charla' : icoCanal(r))}</span>`;
  const tipo = { instructivo: 'Instructivo', pregunta: 'Pregunta frecuente', charla: 'Charla', canal: 'Canal de ayuda' }[r.tipo];
  return `<a class="item-res" href="${esc(e.href)}"${attrExt(e)} data-id="${esc(r.id)}">${visual}<span><b>${esc(r.titulo)}</b><small>${tipo} · ${esc(r.descripcion)}</small></span></a>`;
}

function tarjeta(r) {
  const cat = [].concat(r.categoria)[0];
  const accion = r.archivo
    ? `<a class="chip" href="${esc(r.archivo)}" download>${ico('descargar', 16)} Descargar</a>`
    : `<span class="etiqueta-ext">Enlace externo</span>`;
  return `<article class="ins">
    <span class="mini"><img src="${esc(r.miniatura)}" alt="" width="480" height="300" loading="lazy"></span>
    <div class="cuerpo"><span class="cat">${esc(nombreCat(cat))}</span>
      <h3><a href="#/instructivo/${esc(r.id)}">${esc(r.titulo)}</a></h3>
      <p>${esc(r.descripcion)}</p>
      <div class="meta"><span>${r.paginas} ${r.paginas === 1 ? 'página' : 'páginas'}</span><span class="acc">${accion}</span></div></div>
  </article>`;
}

function canalCaja(r) {
  const e = enlaceDe(r);
  return `<div class="canal"><span class="ico">${ico(icoCanal(r))}</span><b>${esc(r.titulo)}</b><p>${esc(r.descripcion)}</p>
    <a class="btn ${r.url.startsWith('tel:') ? 'btn-suave' : 'btn-azul'}" href="${esc(r.url)}"${attrExt(e)}>${esc(r.boton || 'Abrir')}</a></div>`;
}

function bloqueMesa() {
  const m = porId['mesa-apoyo'];
  if (!m) return '';
  const h = m.horario;
  return `<div class="mesa" data-mesa>
    <div>
      <span class="estado" data-estado><span class="punto" aria-hidden="true"></span><span data-estado-txt>Próxima sesión</span></span>
      <h2>${esc(m.titulo)}</h2>
      <p>${esc(m.descripcion)}</p>
      <div class="horario"><span>${h.dias.map(d => cap(d.replace('miercoles', 'miércoles'))).join(', ').replace(/, ([^,]*)$/, ' y $1')}</span><span>${hora(h.inicio)} a ${hora(h.fin)}${+h.fin.slice(0, 2) < 12 ? ' a. m.' : ''}</span><span>Hora de Colombia</span></div>
    </div>
    <div class="acciones">
      <p class="prox" data-prox aria-live="polite"></p>
      <a class="btn btn-lima" href="${esc(m.url)}" target="_blank" rel="noopener">${ico('charla', 20)} Unirse en Teams</a>
      <button class="btn btn-linea" type="button" data-ics="mesa-apoyo">${ico('calendario', 20)} Agregar a mi calendario</button>
    </div>
  </div>`;
}

function sirvio() {
  return `<div class="caja no-imprimir"><div class="sirvio" data-sirvio>
    <p id="t-sirvio">¿Te sirvió esta información?</p>
    <div class="acciones-fila" role="group" aria-labelledby="t-sirvio">
      <button class="btn btn-borde btn-peq" type="button" data-sirvio-r="si">Sí</button>
      <button class="btn btn-borde btn-peq" type="button" data-sirvio-r="no">No</button>
    </div></div><div class="sirvio-res" aria-live="polite"></div></div>`;
}

function botonesUtiles(titulo) {
  return `<div class="acciones-fila no-imprimir">
    <button class="btn btn-borde btn-peq" type="button" data-compartir="${esc(titulo)}">${ico('compartir', 18)} Compartir enlace</button>
    <button class="btn btn-borde btn-peq" type="button" data-imprimir>${ico('imprimir', 18)} Imprimir</button></div>`;
}

const migas = (...pasos) => `<nav class="migas no-imprimir" aria-label="Ruta"><a href="#/">Inicio</a>${pasos.map(p => p.href ? ` › <a href="${p.href}">${esc(p.t)}</a>` : ` › <span aria-current="page">${esc(p.t)}</span>`).join('')}</nav>`;
const piePrint = () => `<p class="imprimir-pie">Impreso desde ${esc(location.href)} · Procesos Administrativos ARL SURA Regional Norte</p>`;

/* ---------- Mesa de Apoyo: estado en hora de Colombia (UTC−5, sin horario de verano) ---------- */
const DIA_NUM = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
function relojColombia() { return new Date(Date.now() - 5 * 3600e3); } // campos UTC = hora de Colombia
function estadoMesa() {
  const m = porId['mesa-apoyo']; if (!m) return null;
  const dias = m.horario.dias.map(d => DIA_NUM[d]);
  const [hi, mi] = m.horario.inicio.split(':').map(Number), [hf, mf] = m.horario.fin.split(':').map(Number);
  const ini = hi * 60 + mi, fin = hf * 60 + mf, ahora = relojColombia(), min = ahora.getUTCHours() * 60 + ahora.getUTCMinutes();
  if (dias.includes(ahora.getUTCDay()) && min >= ini && min < fin) return { vivo: true, hasta: m.horario.fin };
  let f = new Date(ahora);
  for (let i = 0; i < 8; i++) { if (dias.includes(f.getUTCDay()) && (i > 0 || min < ini)) break; f = new Date(f.getTime() + 864e5); }
  return { vivo: false, fecha: f, hoy: f.getUTCDate() === ahora.getUTCDate(), inicio: m.horario.inicio };
}
function pintarMesa() {
  document.querySelectorAll('[data-mesa]').forEach(el => {
    const e = estadoMesa(); if (!e) return;
    const est = $('[data-estado]', el), txt = $('[data-estado-txt]', el), prox = $('[data-prox]', el);
    est.classList.toggle('vivo', e.vivo);
    if (e.vivo) { txt.textContent = 'En vivo ahora'; prox.textContent = `Hasta las ${hora(e.hasta)} a. m.`; return; }
    txt.textContent = 'Próxima sesión';
    const f = e.fecha, h = `${hora(e.inicio)} a. m.`;
    const manana = new Date(relojColombia().getTime() + 864e5).getUTCDate() === f.getUTCDate();
    prox.textContent = e.hoy ? `Hoy, ${h}` : manana ? `Mañana, ${h}` : `${cap(DIAS[f.getUTCDay()])} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}, ${h}`;
  });
}

/* ---------- Archivo de calendario (.ics) ---------- */
function descargarIcs(id, sesion) {
  const r = porId[id]; if (!r) return;
  const dos = n => String(n).padStart(2, '0');
  const sello = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  let inicio, fin, regla = '';
  if (sesion) {
    const d = sesion.fecha.replace(/-/g, '');
    inicio = `${d}T${sesion.inicio.replace(':', '')}00`; fin = `${d}T${sesion.fin.replace(':', '')}00`;
  } else {
    const e = estadoMesa(); const f = e.vivo ? relojColombia() : e.fecha;
    const d = `${f.getUTCFullYear()}${dos(f.getUTCMonth() + 1)}${dos(f.getUTCDate())}`;
    inicio = `${d}T${r.horario.inicio.replace(':', '')}00`; fin = `${d}T${r.horario.fin.replace(':', '')}00`;
    const map = { lunes: 'MO', martes: 'TU', miercoles: 'WE', jueves: 'TH', viernes: 'FR', sabado: 'SA', domingo: 'SU' };
    regla = `RRULE:FREQ=WEEKLY;BYDAY=${r.horario.dias.map(d => map[d]).join(',')}\r\n`;
  }
  const url = sesion?.url || r.url;
  const doblar = l => l.match(/.{1,60}/g).join('\r\n ');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ARL SURA Regional Norte//Procesos Administrativos//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:America/Bogota', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0500', 'TZNAME:COT', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT', `UID:${id}-${inicio}@procesos-administrativos-arl`, `DTSTAMP:${sello}`,
    `DTSTART;TZID=America/Bogota:${inicio}`, `DTEND;TZID=America/Bogota:${fin}`, regla.trim(),
    `SUMMARY:${r.titulo.replace(/[,;]/g, '\\$&')} (ARL SURA)`,
    doblar(`DESCRIPTION:${r.descripcion.replace(/[,;]/g, '\\$&')}\\n\\nUnirse en Teams: ${url}`),
    doblar(`URL:${url}`), 'LOCATION:Microsoft Teams', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  a.download = `${id}.ics`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  aviso('Se descargó el archivo. Ábrelo para agregarlo a tu calendario.');
}

/* ---------- avisos breves ---------- */
function aviso(texto) {
  let t = $('#aviso-flotante');
  if (!t) { t = document.createElement('div'); t.id = 'aviso-flotante'; t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#0b1f4d;color:#fff;padding:12px 18px;border-radius:12px;z-index:50;max-width:90vw;box-shadow:0 8px 24px rgba(0,0,0,.25)';
    document.body.append(t); }
  t.textContent = texto; t.hidden = false; clearTimeout(t._t); t._t = setTimeout(() => (t.hidden = true), 3500);
}

/* ---------- Búsqueda ---------- */
function htmlResultados(q) {
  const res = buscar(indice, q).map(x => x.recurso);
  const canales = ['mesa-apoyo', 'formulario-acompanamiento', 'whatsapp-claves'].map(i => porId[i]).filter(Boolean);
  const ayudaFinal = `<div class="res-grupo"><h2>¿No se resolvió?</h2><div class="acciones-fila">
      <a class="btn btn-suave btn-peq" href="#/charlas">${ico('charla', 18)} Mesa de Apoyo</a>
      ${canales.slice(1).map(c => `<a class="btn btn-suave btn-peq" href="${esc(c.url)}" target="_blank" rel="noopener">${ico(icoCanal(c), 18)} ${esc(c.titulo)}</a>`).join('')}
    </div></div>`;
  if (!res.length) {
    return `<div class="panel sin-res"><p class="res-resumen" role="status">No encontramos resultados para “${esc(q)}”.</p>
      <h2>Prueba con otras palabras o elige tu situación</h2>
      <div class="acciones-fila" style="margin:12px 0 22px">${datos.situaciones.map(s => `<a class="btn btn-borde btn-peq" href="#/situacion/${s.id}">${esc(s.titulo)}</a>`).join('')}</div>
      ${ayudaFinal}</div>`;
  }
  const top3 = res.slice(0, 3);
  const pregunta = top3.find(r => r.tipo === 'pregunta');
  const instr = res.filter(r => r.tipo === 'instructivo').slice(0, 5);
  const apoyo = res.filter(r => r.tipo === 'charla' || r.tipo === 'canal').slice(0, 3);
  const otrasP = res.filter(r => r.tipo === 'pregunta' && r !== pregunta).slice(0, 3);
  // Orden de lectura igual al ranking: el primer resultado siempre va primero.
  const grupos = [];
  if (pregunta) grupos.push({ pos: res.indexOf(pregunta), html: `<div class="res-grupo"><h2>Respuesta rápida</h2><div class="respuesta-rapida" data-id="${esc(pregunta.id)}"><h3>${esc(pregunta.titulo)}</h3>
      <div class="respuesta">${pregunta.respuesta.map(p => `<p>${enriquecer(p)}</p>`).join('')}</div>
      <a href="#/pregunta/${esc(pregunta.id)}">Ver respuesta e instructivos relacionados →</a></div></div>` });
  if (instr.length) grupos.push({ pos: res.indexOf(instr[0]), html: `<div class="res-grupo"><h2>Instructivos</h2><ul class="lista-res">${instr.map(r => `<li>${itemLista(r)}</li>`).join('')}</ul></div>` });
  if (apoyo.length) grupos.push({ pos: res.indexOf(apoyo[0]), html: `<div class="res-grupo"><h2>Charlas y acompañamiento</h2><ul class="lista-res">${apoyo.map(r => `<li>${itemLista(r)}</li>`).join('')}</ul></div>` });
  if (otrasP.length) grupos.push({ pos: 90, html: `<div class="res-grupo"><h2>Preguntas relacionadas</h2><ul class="lista-res">${otrasP.map(r => `<li>${itemLista(r)}</li>`).join('')}</ul></div>` });
  grupos.sort((a, b) => a.pos - b.pos);
  return `<div class="panel" data-orden="${esc(res.map(r => r.id).join(' '))}"><p class="res-resumen" role="status">${res.length} ${res.length === 1 ? 'resultado' : 'resultados'} para “${esc(q)}”</p>
    ${grupos.map(g => g.html).join('')}${ayudaFinal}</div>`;
}

function mostrarResultados(q) {
  const enInicio = rutaActual().nombre === 'inicio';
  const sit = $('#bloque-situaciones');
  if (!q.trim()) { panelRes.hidden = true; panelRes.innerHTML = ''; if (sit) sit.hidden = false; return; }
  panelRes.innerHTML = `<div class="wrap">${htmlResultados(q)}</div>`;
  panelRes.hidden = false;
  if (sit && enInicio) sit.hidden = true;
}

let tempo;
entrada.addEventListener('input', () => {
  clearTimeout(tempo);
  tempo = setTimeout(() => {
    if (rutaActual().nombre !== 'inicio') return;
    mostrarResultados(entrada.value);
    const q = entrada.value.trim();
    history.replaceState(null, '', q ? `#/buscar?q=${encodeURIComponent(q)}` : '#/');
  }, 160);
});
$('#form-buscar').addEventListener('submit', e => {
  e.preventDefault();
  const q = entrada.value.trim(); if (!q) { entrada.focus(); return; }
  history.replaceState(null, '', `#/buscar?q=${encodeURIComponent(q)}`);
  mostrarResultados(q);
  const primero = panelRes.querySelector('.res-resumen');
  if (primero) panelRes.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
$('#ejemplos').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  entrada.value = b.textContent; entrada.dispatchEvent(new Event('input'));
  clearTimeout(tempo); mostrarResultados(b.textContent);
  history.replaceState(null, '', `#/buscar?q=${encodeURIComponent(b.textContent)}`);
});

/* ---------- Vistas ---------- */
function vInicio() {
  const destacados = datos.recursos.filter(r => r.destacado);
  const hoy = new Date().toISOString().slice(0, 10);
  const avisos = (datos.avisos || []).filter(a => !a.mostrar_hasta || a.mostrar_hasta >= hoy);
  const nInstr = datos.recursos.filter(r => r.tipo === 'instructivo').length;
  return {
    titulo: null,
    html: `
  <section class="situaciones" id="bloque-situaciones" aria-label="Accesos rápidos por situación">
    <div class="wrap grid-sit">${datos.situaciones.map(s => `<a class="sit" href="#/situacion/${esc(s.id)}"><span class="ico">${ico(s.icono)}</span><span><b>${esc(s.titulo)}</b><small>${esc(s.descripcion)}</small></span></a>`).join('')}</div>
  </section>
  <section class="bloque" aria-labelledby="t-mesa"><div class="wrap">${bloqueMesa().replace('<h2>', '<h2 id="t-mesa">')}</div></section>
  <section class="bloque" aria-labelledby="t-temas"><div class="wrap">
    <div class="cab"><div><h2 id="t-temas">Instructivos por tema</h2><p>${nInstr} guías paso a paso para hacer tus trámites en sura.co/arl.</p></div><a href="#/temas">Ver todos →</a></div>
    <div class="grid-temas">${datos.categorias.map(c => { const n = datos.recursos.filter(r => r.tipo === 'instructivo' && [].concat(r.categoria).includes(c.id)).length;
      return `<a class="tema" href="#/tema/${c.id}"><span class="num">${n} ${n === 1 ? 'instructivo' : 'instructivos'}</span><b>${esc(c.titulo)}</b><small>${esc(c.descripcion)}</small></a>`; }).join('')}
      <a class="tema charlas" href="#/charlas"><span class="num">Charlas</span><b>Charlas y calendario ${datos.calendario?.anio || ''}</b><small>Capacitaciones gratuitas por Teams</small></a></div>
  </div></section>
  ${destacados.length ? `<section class="bloque" aria-labelledby="t-mas"><div class="wrap">
    <div class="cab"><h2 id="t-mas">Los más consultados</h2><a href="#/temas">Ver todos los instructivos →</a></div>
    <div class="grid-ins">${destacados.map(tarjeta).join('')}</div></div></section>` : ''}
  ${avisos.length ? `<section class="bloque" aria-labelledby="t-avisos"><div class="wrap"><div class="cab"><h2 id="t-avisos">Avisos</h2></div>
    <div class="avisos">${avisos.map(a => `<div class="aviso"><div><time datetime="${esc(a.fecha)}">${fechaLarga(a.fecha)}</time><b>${esc(a.titulo)}</b><p>${enriquecer(a.texto)}</p></div>${a.enlace ? `<a class="btn btn-suave btn-peq" href="${esc(a.enlace)}">${esc(a.texto_enlace || 'Ver más')}</a>` : ''}</div>`).join('')}</div></div></section>` : ''}
  ${seccionAyuda('t-ayuda')}`
  };
}

function seccionAyuda(idT, titulo = '¿No encontraste lo que buscabas?') {
  const canales = datos.recursos.filter(r => r.tipo === 'canal');
  return `<section class="bloque" aria-labelledby="${idT}"><div class="wrap">
    <div class="cab"><div><h2 id="${idT}">${titulo}</h2><p>Elige el canal según tu caso.</p></div></div>
    <div class="grid-ayuda">${canales.map(canalCaja).join('')}</div></div></section>`;
}

function vSituacion(id) {
  const s = datos.situaciones.find(x => x.id === id); if (!s) return null;
  const resp = s.respuestas.map(i => porId[i]).filter(Boolean);
  const respHtml = resp.map((r, n) => r.tipo === 'pregunta'
    ? `<details class="acordeon"${n === 0 ? ' open' : ''}><summary>${esc(r.titulo)}</summary><div class="respuesta">${r.respuesta.map(p => `<p>${enriquecer(p)}</p>`).join('')}</div></details>`
    : `<p>${esc(r.descripcion)} <a href="#/instructivo/${r.id}">${esc(r.titulo)}</a></p>`).join('');
  return {
    titulo: s.titulo,
    html: `<div class="wrap pagina">${migas({ t: s.titulo })}
    <div class="encab"><div><span class="ico">${ico(s.icono)}</span><h1 tabindex="-1">${esc(s.titulo)}</h1><p class="desc">${esc(s.descripcion)}</p></div>${botonesUtiles(s.titulo)}</div>
    <div class="columnas"><div>
      <div class="caja"><h2>Lo que debes saber</h2>${respHtml || '<p><span class="pendiente">[PENDIENTE VALIDAR: falta una respuesta corta para esta situación en las preguntas frecuentes.]</span></p>'}</div>
      <div class="caja"><h2>Sigue estos pasos</h2><ol class="pasos">${s.pasos.map(i => porId[i]).filter(Boolean).map(r => `<li>${itemLista(r)}</li>`).join('')}</ol></div>
    </div><aside>
      <div class="caja"><h2>Si no se resuelve</h2><ul class="lista-res">${s.ayuda.map(i => porId[i]).filter(Boolean).map(r => `<li>${itemLista(r)}</li>`).join('')}</ul></div>
      ${sirvio()}
    </aside></div>${piePrint()}</div>`
  };
}

function vInstructivo(id) {
  const r = porId[id]; if (!r || r.tipo !== 'instructivo') return null;
  const cat = [].concat(r.categoria)[0];
  const rel = (r.relacionados || []).map(i => porId[i]).filter(Boolean);
  const acciones = r.archivo
    ? `<a class="btn btn-azul" href="${esc(r.archivo)}" download>${ico('descargar', 20)} Descargar PDF</a>
       <a class="btn btn-borde" href="${esc(r.archivo)}" target="_blank" rel="noopener">${ico('externo', 20)} Abrir en otra pestaña</a>`
    : `<a class="btn btn-azul" href="${esc(r.url)}" target="_blank" rel="noopener">${ico('externo', 20)} Abrir instructivo</a>`;
  return {
    titulo: r.titulo,
    html: `<div class="wrap pagina">${migas({ t: nombreCat(cat), href: `#/tema/${cat}` }, { t: r.titulo })}
    <div class="encab con-mini"><div>
      <a class="num" href="#/tema/${esc(cat)}" style="text-decoration:none">${esc(nombreCat(cat))}</a>
      <h1 tabindex="-1">${esc(r.titulo)}</h1><p class="desc">${esc(r.descripcion)}</p>
      <div class="datos"><span>${ico('documento', 18)} PDF · ${r.paginas} ${r.paginas === 1 ? 'página' : 'páginas'}</span><span>${ico('calendario', 18)} Actualizado en ${fechaMes(r.actualizado)}</span></div>
      <div class="acciones-fila">${acciones}</div>
      ${ext(r) ? '<p class="nota" style="margin-top:14px">Este instructivo se abre en una página externa mientras preparamos su versión dentro del portal.</p>' : ''}
      <div style="margin-top:12px">${botonesUtiles(r.titulo)}</div>
    </div><div class="mini-grande"><img src="${esc(r.miniatura)}" alt="Portada del instructivo ${esc(r.titulo)}" width="480" height="300"></div></div>
    ${r.antes_de_empezar?.length ? `<div class="caja" style="margin-top:20px"><h2>Antes de empezar, ten a la mano</h2><ul class="checklist">${r.antes_de_empezar.map(x => `<li>${enriquecer(x)}</li>`).join('')}</ul></div>` : ''}
    ${r.archivo ? `<div class="visor" id="visor" data-pdf="${esc(r.archivo)}" data-titulo="${esc(r.titulo)}" data-paginas="${r.paginas}">
        <div class="visor-estado"><span class="cargando" aria-hidden="true"></span>Cargando el instructivo…</div></div>` : ''}
    <div class="columnas"><div>${sirvio()}</div><aside>
      ${rel.length ? `<div class="caja"><h2>Relacionado</h2><ul class="lista-res">${rel.map(x => `<li>${itemLista(x)}</li>`).join('')}</ul></div>` : ''}
    </aside></div>${piePrint()}</div>`,
    alMontar: () => r.archivo && import('./visor.js').then(m => m.montarVisor($('#visor'))).catch(() => {
      const v = $('#visor'); if (v) v.innerHTML = `<div class="visor-estado">No pudimos mostrar el instructivo aquí. <a href="${esc(r.archivo)}" download>Descárgalo</a> o <a href="${esc(r.archivo)}" target="_blank" rel="noopener">ábrelo en otra pestaña</a>.</div>`;
    })
  };
}

function vPregunta(id) {
  const r = porId[id]; if (!r || r.tipo !== 'pregunta') return null;
  const cat = [].concat(r.categoria)[0];
  const rel = (r.relacionados || []).map(i => porId[i]).filter(Boolean);
  return {
    titulo: r.titulo,
    html: `<div class="wrap pagina">${migas({ t: 'Preguntas frecuentes', href: `#/tema/${cat}` }, { t: r.titulo })}
    <div class="encab"><div><span class="num">Pregunta frecuente · ${esc(nombreCat(cat))}</span><h1 tabindex="-1">${esc(r.titulo)}</h1></div>${botonesUtiles(r.titulo)}</div>
    <div class="columnas"><div><div class="caja respuesta">${r.respuesta.map(p => `<p>${enriquecer(p)}</p>`).join('')}</div>${sirvio()}</div>
    <aside>${rel.length ? `<div class="caja"><h2>Te puede servir</h2><ul class="lista-res">${rel.map(x => `<li>${itemLista(x)}</li>`).join('')}</ul></div>` : ''}</aside></div>${piePrint()}</div>`
  };
}

function vTema(id) {
  const c = datos.categorias.find(x => x.id === id); if (!c) return null;
  const de = t => datos.recursos.filter(r => r.tipo === t && [].concat(r.categoria).includes(id));
  const ins = de('instructivo'), pre = de('pregunta'), cha = de('charla');
  return {
    titulo: c.titulo,
    html: `<div class="wrap pagina">${migas({ t: 'Instructivos', href: '#/temas' }, { t: c.titulo })}
    <div class="encab"><div><span class="ico">${ico(c.icono)}</span><h1 tabindex="-1">${esc(c.titulo)}</h1><p class="desc">${esc(c.descripcion)}</p></div></div>
    <section class="bloque" style="padding-top:28px" aria-labelledby="t-ins"><h2 id="t-ins" class="sr">Instructivos</h2><div class="grid-ins tres">${ins.map(tarjeta).join('')}</div></section>
    ${pre.length ? `<section class="bloque" style="padding-top:32px" aria-labelledby="t-pre"><div class="cab"><h2 id="t-pre">Preguntas frecuentes</h2></div><ul class="lista-res">${pre.map(r => `<li>${itemLista(r)}</li>`).join('')}</ul></section>` : ''}
    ${cha.length ? `<section class="bloque" style="padding-top:32px" aria-labelledby="t-cha"><div class="cab"><h2 id="t-cha">Charlas sobre este tema</h2></div><ul class="lista-res">${cha.map(r => `<li>${itemLista(r)}</li>`).join('')}</ul></section>` : ''}
    </div>`
  };
}

function vTemas() {
  return {
    titulo: 'Todos los instructivos',
    html: `<div class="wrap pagina">${migas({ t: 'Instructivos' })}
    <div class="encab"><div><h1 tabindex="-1">Todos los instructivos</h1><p class="desc">Guías paso a paso, ordenadas por tema. Puedes verlas aquí mismo o descargarlas.</p></div></div>
    ${datos.categorias.map(c => { const ins = datos.recursos.filter(r => r.tipo === 'instructivo' && [].concat(r.categoria)[0] === c.id);
      return ins.length ? `<section class="bloque" style="padding-top:36px" aria-labelledby="t-${c.id}"><div class="cab"><h2 id="t-${c.id}">${esc(c.titulo)}</h2><a href="#/tema/${c.id}">Ver tema →</a></div><div class="grid-ins tres">${ins.map(tarjeta).join('')}</div></section>` : ''; }).join('')}
    </div>`
  };
}

function vCharlas() {
  const cal = datos.calendario || {};
  const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
  const charlas = datos.recursos.filter(r => r.tipo === 'charla' && r.id !== 'mesa-apoyo');
  return {
    titulo: 'Charlas y calendario',
    html: `<div class="wrap pagina">${migas({ t: 'Charlas' })}
    <div class="encab"><div><h1 tabindex="-1">Charlas y acompañamiento</h1><p class="desc">Espacios gratuitos por Microsoft Teams para resolver tus dudas y aprender a usar las herramientas de ARL SURA.</p></div></div>
    <section class="bloque" style="padding-top:24px" aria-label="Mesa de Apoyo">${bloqueMesa()}</section>
    <section class="bloque" aria-labelledby="t-cal"><div class="cab"><div><h2 id="t-cal">Calendario de capacitaciones ${esc(cal.anio || '')}</h2><p>${esc(cal.estado || '')}</p></div></div>
      <div class="grid-ayuda">${charlas.map(c => { const prox = (c.sesiones || []).filter(s => s.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha));
        return `<div class="charla" id="${esc(c.id)}"><h3>${esc(c.titulo)}</h3><p>${esc(c.descripcion)}</p>
        ${prox.length ? `<ul class="sesiones">${prox.slice(0, 4).map((s, i) => `<li><span><b>${fechaLarga(s.fecha)}</b><br>${esc(s.inicio)} a ${esc(s.fin)}</span><span class="acciones-fila">${s.url ? `<a class="btn btn-azul btn-peq" href="${esc(s.url)}" target="_blank" rel="noopener">Unirse</a>` : ''}<button class="btn btn-borde btn-peq" type="button" data-ics="${esc(c.id)}" data-sesion="${(c.sesiones || []).indexOf(s)}" aria-label="Agregar al calendario la sesión del ${fechaLarga(s.fecha)}">${ico('calendario', 16)}</button></span></li>`).join('')}</ul>`
          : `<p><span class="num">Fechas ${esc(cal.anio || '')} por confirmar</span></p>`}</div>`; }).join('')}</div>
    </section></div>`
  };
}

function vGlosario() {
  const g = [...(datos.glosario || [])].sort((a, b) => a.termino.localeCompare(b.termino, 'es'));
  return {
    titulo: 'Glosario',
    html: `<div class="wrap pagina glosario">${migas({ t: 'Glosario' })}
    <div class="encab"><div><h1 tabindex="-1">Glosario</h1><p class="desc">Las palabras que más vas a encontrar en los trámites de la ARL, explicadas en lenguaje sencillo.</p></div></div>
    <div style="margin-top:20px"><label class="filtro"><span class="sr">Filtrar el glosario</span>${ico('documento', 20)}<input type="search" id="filtro-glosario" placeholder="Busca un término, por ejemplo: ODI" autocomplete="off"></label>
    <p class="sr" role="status" id="glosario-estado"></p>
    <dl>${g.map(t => `<div class="termino" data-t="${esc((t.termino + ' ' + t.definicion).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''))}"><dt>${esc(t.termino)}</dt><dd>${enriquecer(t.definicion)}${t.fuente ? `<span class="fuente">Fuente: ${esc(t.fuente)}</span>` : ''}</dd></div>`).join('')}</dl></div></div>`,
    alMontar: () => {
      const f = $('#filtro-glosario');
      f.addEventListener('input', () => {
        const v = f.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); let n = 0;
        document.querySelectorAll('.termino').forEach(el => { const ok = !v || el.dataset.t.includes(v); el.hidden = !ok; if (ok) n++; });
        $('#glosario-estado').textContent = v ? `${n} ${n === 1 ? 'término' : 'términos'}` : '';
      });
    }
  };
}

function vAyuda() {
  return {
    titulo: 'Ayuda y contacto',
    html: `<div class="wrap pagina">${migas({ t: 'Ayuda' })}
    <div class="encab"><div><h1 tabindex="-1">Ayuda y contacto</h1><p class="desc">Si un instructivo no resolvió tu caso, estos son los canales de acompañamiento.</p></div></div>
    <section class="bloque" style="padding-top:24px" aria-label="Mesa de Apoyo">${bloqueMesa()}</section></div>
    ${seccionAyuda('t-canales', 'Canales de atención')}`
  };
}

function vNoEncontrada() {
  return { titulo: 'Página no encontrada', html: `<div class="wrap pagina"><div class="encab"><div><h1 tabindex="-1">No encontramos esa página</h1><p class="desc">Puede que el enlace haya cambiado. Busca tu trámite arriba o vuelve al inicio.</p></div><div class="acciones-fila"><a class="btn btn-azul" href="#/">Ir al inicio</a><a class="btn btn-borde" href="#/temas">Ver instructivos</a></div></div></div>` };
}

/* ---------- Enrutador ---------- */
const ANTIGUAS = { '#instructivos': '#/temas', '#charlas': '#/charlas', '#contacto': '#/ayuda' };
function rutaActual() {
  const h = location.hash || '#/';
  if (!h.startsWith('#/')) return { nombre: 'inicio', partes: [], q: '' };
  const [ruta, qs] = h.slice(2).split('?');
  const partes = ruta.split('/').filter(Boolean).map(decodeURIComponent);
  const q = new URLSearchParams(qs || '').get('q') || '';
  return { nombre: partes[0] === 'buscar' || !partes.length ? 'inicio' : partes[0], partes, q };
}

function mostrar() {
  if (ANTIGUAS[location.hash]) { location.replace(ANTIGUAS[location.hash]); return; }
  if (location.hash && !location.hash.startsWith('#/')) return; // anclas internas (#contenido)
  const { nombre, partes, q } = rutaActual();
  const v = ({ inicio: vInicio, situacion: () => vSituacion(partes[1]), instructivo: () => vInstructivo(partes[1]), pregunta: () => vPregunta(partes[1]),
    tema: () => vTema(partes[1]), temas: vTemas, charlas: vCharlas, glosario: vGlosario, ayuda: vAyuda }[nombre] || (() => null))() || vNoEncontrada();
  const esInicio = nombre === 'inicio';
  portada.hidden = !esInicio;
  vista.innerHTML = v.html;
  document.title = v.titulo ? `${v.titulo} | Procesos Administrativos ARL SURA` : 'Procesos Administrativos | ARL SURA Regional Norte';
  document.querySelectorAll('nav.menu a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === `#/${nombre}` || (nombre === 'tema' && a.getAttribute('href') === '#/temas')));
  if (esInicio) { entrada.value = q; mostrarResultados(q); } else { panelRes.hidden = true; panelRes.innerHTML = ''; }
  v.alMontar?.();
  pintarMesa();
  if (!primeraCarga) {
    window.scrollTo(0, 0);
    const h1 = esInicio ? null : vista.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
  }
  primeraCarga = false;
}

/* ---------- Eventos globales ---------- */
document.addEventListener('click', e => {
  const ics = e.target.closest('[data-ics]');
  if (ics) { const r = porId[ics.dataset.ics]; descargarIcs(ics.dataset.ics, ics.dataset.sesion != null ? r.sesiones[+ics.dataset.sesion] : null); return; }
  if (e.target.closest('[data-imprimir]')) { window.print(); return; }
  const comp = e.target.closest('[data-compartir]');
  if (comp) {
    const url = location.href;
    if (navigator.share) navigator.share({ title: comp.dataset.compartir, url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => aviso('Enlace copiado. Ya lo puedes pegar en un correo o en WhatsApp.'), () => aviso(url));
    return;
  }
  const s = e.target.closest('[data-sirvio-r]');
  if (s) {
    const caja = s.closest('.caja'), res = $('.sirvio-res', caja);
    $('[data-sirvio]', caja).hidden = true;
    const form = porId['formulario-acompanamiento'];
    res.innerHTML = s.dataset.sirvioR === 'si'
      ? '<p><b>¡Gracias!</b> Nos alegra que te haya servido.</p>'
      : `<p><b>Lamentamos que no te haya servido.</b> Un asesor puede ayudarte:</p><div class="acciones-fila">
          ${form ? `<a class="btn btn-azul btn-peq" href="${esc(form.url)}" target="_blank" rel="noopener">${ico('formulario', 18)} Pedir acompañamiento</a>` : ''}
          <a class="btn btn-borde btn-peq" href="#/charlas">${ico('charla', 18)} Mesa de Apoyo</a></div>`;
    return;
  }
});
window.addEventListener('hashchange', mostrar);

/* ---------- Arranque ---------- */
vista.innerHTML = `<div class="wrap" style="padding-top:24px" aria-hidden="true"><div class="grid-sit">${'<div class="esqueleto" style="height:96px"></div>'.repeat(6)}</div></div>`;
fetch('data/recursos.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(d => {
    datos = d; indice = crearIndice(d);
    porId = Object.fromEntries(d.recursos.map(r => [r.id, r]));
    mostrar();
    clearInterval(relojMesa); relojMesa = setInterval(pintarMesa, 60000);
    if (CONFIG.CHAT_HABILITADO) import('./chat.js').then(m => m.iniciarChat(CONFIG)).catch(() => {});
  })
  .catch(() => {
    vista.innerHTML = `<div class="wrap error-carga"><h2>No pudimos cargar el contenido</h2>
      <p>Revisa tu conexión y vuelve a intentarlo. Si el problema sigue, usa estos canales:</p>
      <div class="acciones-fila" style="justify-content:center"><button class="btn btn-azul" type="button" onclick="location.reload()">Reintentar</button>
      <a class="btn btn-borde" href="https://forms.office.com/r/cBBVEayL07" target="_blank" rel="noopener">Formulario de acompañamiento</a>
      <a class="btn btn-borde" href="https://wa.link/04vq2v" target="_blank" rel="noopener">WhatsApp de claves</a></div></div>`;
  });
