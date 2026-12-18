// Asistente de orientación (fase 2). Solo se carga si CHAT_HABILITADO = true en js/config.js.
// No guarda la conversación: al recargar la página se borra.
const AVISO = 'Respuestas automáticas de orientación; pueden contener errores. Verifica en el instructivo o con un asesor.';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enlaces = s => esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');

export function iniciarChat(config) {
  if (!config.CHAT_URL) return;
  const css = document.createElement('style');
  css.textContent = `
  .chat-flotante{position:fixed;right:16px;bottom:16px;z-index:40}
  .chat-boton{box-shadow:0 10px 30px rgba(11,31,77,.3)}
  .chat-panel{position:fixed;right:16px;bottom:84px;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 120px));background:#fff;border-radius:20px;box-shadow:0 20px 50px rgba(11,31,77,.3);display:flex;flex-direction:column;overflow:hidden;z-index:41}
  .chat-cab{background:var(--noche);color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px}
  .chat-cab b{font-size:16px}.chat-cab button{background:none;border:0;color:#fff;font-size:24px;cursor:pointer;min-width:44px;min-height:44px}
  .chat-aviso{font-size:13px;background:#fff8e1;color:#4a3b00;padding:8px 14px;margin:0}
  .chat-msgs{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
  .chat-msg{max-width:88%;padding:10px 12px;border-radius:14px;font-size:15px;line-height:1.45;overflow-wrap:anywhere}
  .chat-msg.yo{align-self:flex-end;background:var(--azul-osc);color:#fff}
  .chat-msg.bot{align-self:flex-start;background:var(--fondo)}
  .chat-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--linea)}
  .chat-form textarea{flex:1;font:inherit;font-size:16px;border:1px solid var(--linea);border-radius:12px;padding:10px;resize:none;min-height:48px}`;
  document.head.append(css);
  const raiz = document.createElement('div');
  raiz.className = 'chat-flotante';
  raiz.innerHTML = `<button class="btn btn-lima chat-boton" type="button" aria-expanded="false" aria-controls="chat-panel">Pregúntale al asistente</button>
    <section class="chat-panel" id="chat-panel" role="dialog" aria-label="Asistente de orientación" hidden>
      <div class="chat-cab"><b>Asistente de orientación</b><button type="button" aria-label="Cerrar asistente">×</button></div>
      <p class="chat-aviso">${AVISO} No escribas NIT, cédulas ni datos de trabajadores.</p>
      <div class="chat-msgs" aria-live="polite"><div class="chat-msg bot">Hola. Soy el asistente automático de la Regional Norte. Cuéntame qué trámite necesitas hacer.</div></div>
      <form class="chat-form"><label class="sr" for="chat-texto">Tu pregunta</label><textarea id="chat-texto" maxlength="600" rows="1" placeholder="Escribe tu pregunta"></textarea><button class="btn btn-azul" type="submit">Enviar</button></form>
    </section>`;
  document.body.append(raiz);
  const [boton, panel] = [raiz.querySelector('.chat-boton'), raiz.querySelector('.chat-panel')];
  const lista = raiz.querySelector('.chat-msgs'), form = raiz.querySelector('form'), texto = raiz.querySelector('textarea');
  const historial = [];
  const abrir = v => { panel.hidden = !v; boton.setAttribute('aria-expanded', v); if (v) texto.focus(); else boton.focus(); };
  boton.addEventListener('click', () => abrir(panel.hidden));
  raiz.querySelector('.chat-cab button').addEventListener('click', () => abrir(false));
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });
  texto.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  const agregar = (t, quien) => { const d = document.createElement('div'); d.className = `chat-msg ${quien}`; d.innerHTML = enlaces(t); lista.append(d); lista.scrollTop = lista.scrollHeight; return d; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const q = texto.value.trim(); if (!q) return;
    texto.value = ''; agregar(q, 'yo'); historial.push({ rol: 'usuario', texto: q });
    const espera = agregar('Buscando en los instructivos…', 'bot');
    form.querySelector('button').disabled = true;
    try {
      const r = await fetch(config.CHAT_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mensajes: historial }) });
      const d = await r.json();
      const resp = d.respuesta || d.error || 'No pude responder. Intenta de nuevo.';
      espera.innerHTML = enlaces(resp);
      if (d.respuesta) historial.push({ rol: 'asistente', texto: resp }); else historial.pop();
    } catch { espera.textContent = 'No hay conexión con el asistente. Usa la Mesa de Apoyo o el formulario de acompañamiento.'; historial.pop(); }
    form.querySelector('button').disabled = false; texto.focus();
  });
}
