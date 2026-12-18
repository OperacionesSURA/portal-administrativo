// Visor de instructivos con PDF.js (copiado en vendor/pdfjs, sin CDN).
// Muestra todas las páginas, también en iPhone, y solo dibuja las que están cerca de la pantalla.
import * as pdfjs from '../vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;

const ZOOMS = [0.75, 1, 1.25, 1.5, 2, 2.5];

export async function montarVisor(cont) {
  if (!cont) return;
  const url = cont.dataset.pdf, titulo = cont.dataset.titulo;
  let pdf;
  try {
    pdf = await pdfjs.getDocument({ url, isEvalSupported: false }).promise;
  } catch (e) {
    cont.innerHTML = `<div class="visor-estado" role="alert">No pudimos mostrar el instructivo aquí. <a href="${url}" download>Descárgalo</a> o <a href="${url}" target="_blank" rel="noopener">ábrelo en otra pestaña</a>.</div>`;
    return;
  }
  const n = pdf.numPages;
  cont.innerHTML = `
    <div class="visor-barra">
      <output aria-live="off">Página <span data-actual>1</span> de ${n}</output>
      <div class="grupo" role="group" aria-label="Tamaño">
        <button class="btn btn-borde btn-peq" type="button" data-z="-1" aria-label="Reducir">−</button>
        <button class="btn btn-borde btn-peq" type="button" data-z="0">Ajustar</button>
        <button class="btn btn-borde btn-peq" type="button" data-z="1" aria-label="Ampliar">+</button>
      </div>
    </div>
    <div class="visor-paginas" data-paginas></div>
    <details class="texto-pdf"><summary>Ver el texto del instructivo</summary><div data-texto>Cargando…</div></details>`;
  const zona = cont.querySelector('[data-paginas]'), actual = cont.querySelector('[data-actual]');
  let zoom = 1, anchoBase = 0;
  const primera = await pdf.getPage(1);
  const v1 = primera.getViewport({ scale: 1 });
  const proporcion = v1.height / v1.width;

  const medir = () => Math.min(zona.clientWidth - 24, 900);
  anchoBase = medir();

  const hojas = [];
  for (let i = 1; i <= n; i++) {
    const h = document.createElement('div');
    h.className = 'visor-pag esqueleto';
    h.dataset.p = i;
    h.setAttribute('role', 'img');
    h.setAttribute('aria-label', `Página ${i} de ${n} del instructivo ${titulo}`);
    zona.append(h); hojas.push(h);
  }
  const dimensionar = () => hojas.forEach(h => {
    const w = Math.round(anchoBase * zoom);
    h.style.width = w + 'px';
    if (!h.dataset.alto) h.style.height = Math.round(w * proporcion) + 'px';
    else h.style.height = Math.round(w * +h.dataset.alto) + 'px';
  });
  dimensionar();

  const tareas = new Map();
  async function dibujar(h) {
    const i = +h.dataset.p, clave = `${i}@${zoom}@${anchoBase}`;
    if (h.dataset.hecho === clave) return;
    tareas.get(h)?.cancel?.();
    const pag = i === 1 ? primera : await pdf.getPage(i);
    const vp0 = pag.getViewport({ scale: 1 });
    h.dataset.alto = vp0.height / vp0.width;
    const ancho = Math.round(anchoBase * zoom);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vp = pag.getViewport({ scale: (ancho / vp0.width) * dpr });
    const c = document.createElement('canvas');
    c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
    const tarea = pag.render({ canvasContext: c.getContext('2d'), viewport: vp });
    tareas.set(h, tarea);
    try { await tarea.promise; } catch { return; }
    h.style.height = Math.round(ancho * vp0.height / vp0.width) + 'px';
    h.replaceChildren(c); h.classList.remove('esqueleto'); h.dataset.hecho = clave;
  }
  function limpiar(h) { // libera memoria de páginas lejanas (importante en celulares)
    if (!h.dataset.hecho) return;
    h.replaceChildren(); h.classList.add('esqueleto'); delete h.dataset.hecho;
  }
  const visibles = new Set();
  const obs = new IntersectionObserver(ents => ents.forEach(e => {
    if (e.isIntersecting) { visibles.add(e.target); dibujar(e.target); } else { visibles.delete(e.target); if (n > 6) limpiar(e.target); }
  }), { rootMargin: '800px 0px' });
  hojas.forEach(h => obs.observe(h));
  const obsActual = new IntersectionObserver(ents => ents.forEach(e => { if (e.isIntersecting) actual.textContent = e.target.dataset.p; }), { rootMargin: '-45% 0px -45% 0px' });
  hojas.forEach(h => obsActual.observe(h));

  const redibujar = () => { dimensionar(); visibles.forEach(dibujar); };
  cont.querySelector('.visor-barra').addEventListener('click', e => {
    const b = e.target.closest('[data-z]'); if (!b) return;
    const d = +b.dataset.z, idx = ZOOMS.indexOf(zoom);
    zoom = d === 0 ? 1 : ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, idx + d))];
    redibujar();
  });
  let t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { const w = medir(); if (Math.abs(w - anchoBase) > 30) { anchoBase = w; redibujar(); } }, 200); }).observe(zona);

  // Texto del PDF para lectores de pantalla y para copiar rutas del portal
  const det = cont.querySelector('details');
  det.addEventListener('toggle', async () => {
    if (!det.open || det.dataset.listo) return;
    det.dataset.listo = 1;
    const partes = [];
    for (let i = 1; i <= n; i++) {
      const tc = await (await pdf.getPage(i)).getTextContent();
      partes.push(`Página ${i}\n` + tc.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+/g, ' ').trim());
    }
    det.querySelector('[data-texto]').textContent = partes.join('\n\n');
  });
}
