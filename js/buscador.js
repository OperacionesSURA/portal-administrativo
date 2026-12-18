// Buscador local: ignora tildes y mayúsculas, tolera errores de escritura
// y usa las palabras clave y sinónimos de cada recurso (data/recursos.json).
// No usa servidor ni inteligencia artificial.

const VACIAS = new Set(('a al ante con de del desde el en entre es esta este esto la las le les lo los me mi mis o para por que se sea ser si sin su sus te tu tus un una uno unos unas y ya yo ' +
  'como cual cuando donde hago hacer hay puedo puede quiero quisiera necesito necesita tengo tiene tener debo deben favor hola buenas buenos dias tardes ' +
  'no ayuda ayudar saber informacion sobre algo alguien nos nuestro nuestra empresa').split(' '));
// "empresa" es casi universal en las consultas; se ignora como palabra suelta pero cuenta dentro de frases.

export function normalizar(t) {
  return (t || '').toString().toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ñ/g, 'n').replace(/[^a-z0-9]+/g, ' ').trim();
}

function raiz(p) { // plural simple
  if (p.length > 4 && p.endsWith('es') && !p.endsWith('ces')) return p.slice(0, -2);
  if (p.length > 4 && p.endsWith('ces')) return p.slice(0, -3) + 'z';
  if (p.length > 3 && p.endsWith('s')) return p.slice(0, -1);
  return p;
}

export function palabras(t, conVacias = false) {
  return normalizar(t).split(' ').filter(p => p && (conVacias || !VACIAS.has(p))).map(raiz);
}

function distancia(a, b, max) { // Damerau-Levenshtein con corte
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let minFila = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      minFila = Math.min(minFila, d[i][j]);
    }
    if (minFila > max) return max + 1;
  }
  return d[a.length][b.length];
}

function parecido(q, w) {
  if (q === w) return 1;
  if (q.length >= 3 && w.startsWith(q)) return 0.85;          // "certif" → "certificado"
  if (w.length >= 4 && q.startsWith(w)) return 0.75;
  if (q.length >= 4 && w.length >= 4) {
    const max = q.length >= 7 ? 2 : 1;
    if (distancia(q, w, max) <= max) return 0.7;                // "incapasidad" → "incapacidad"
  }
  return 0;
}

const PESOS = { titulo: 4, claves: 3, desc: 1.4, cat: 1, extra: 0.6 };

export function crearIndice(datos) {
  const cats = Object.fromEntries((datos.categorias || []).map(c => [c.id, c.titulo]));
  const docs = (datos.recursos || []).map(r => {
    const frases = [...(r.palabras_clave || []), ...(r.sinonimos || [])].map(normalizar).filter(Boolean);
    const campos = {
      titulo: palabras(r.titulo),
      claves: frases.flatMap(f => palabras(f)),
      desc: palabras(r.descripcion),
      cat: [].concat(r.categoria || []).flatMap(c => palabras(cats[c] || '')),
      extra: palabras([].concat(r.respuesta || [], r.antes_de_empezar || []).join(' '))
    };
    return { r, campos, frases, tituloN: normalizar(r.titulo), vocab: new Set(Object.values(campos).flat()) };
  });
  const sinonimos = {};
  for (const [k, v] of Object.entries(datos.sinonimos_generales || {})) sinonimos[normalizar(k)] = v.map(normalizar);
  return { docs, sinonimos };
}

export function buscar(indice, consulta, limite = 12) {
  const qN = normalizar(consulta);
  if (!qN) return [];
  let toks = palabras(consulta);
  if (!toks.length) toks = palabras(consulta, true); // la consulta solo tenía palabras vacías ("no puedo")
  const extra = toks.flatMap(t => (indice.sinonimos[t] || []).flatMap(s => palabras(s)));
  const resultados = [];
  for (const doc of indice.docs) {
    let total = 0, encontradas = 0;
    for (const t of toks) {
      let mejor = 0;
      for (const [campo, lista] of Object.entries(doc.campos)) {
        for (const w of lista) {
          const p = parecido(t, w);
          if (p) mejor = Math.max(mejor, p * PESOS[campo]);
        }
      }
      if (!mejor) { // probar sinónimos generales del término
        for (const s of (indice.sinonimos[t] || [])) for (const w of doc.vocab) if (parecido(raiz(s), w) === 1) mejor = Math.max(mejor, 2);
      }
      if (mejor) { total += mejor; encontradas++; }
    }
    for (const s of extra) if (doc.vocab.has(s)) total += 0.5;
    // Frases completas: "no puedo entrar", "centro de trabajo"…
    for (const f of doc.frases) {
      if (f.length >= 4 && (qN.includes(f) || (f.includes(qN) && qN.length >= 5))) total += f.includes(' ') ? 4 : 1.5;
    }
    if (doc.tituloN.includes(qN) && qN.length >= 4) total += 4;
    if (!total) continue;
    const cobertura = toks.length ? encontradas / toks.length : 1;
    let puntaje = total * (0.35 + 0.65 * cobertura);
    if (doc.r.tipo === 'instructivo') puntaje *= 1.08;
    if (doc.r.tipo === 'canal') puntaje *= 0.8;
    resultados.push({ recurso: doc.r, puntaje: Math.round(puntaje * 100) / 100 });
  }
  resultados.sort((a, b) => b.puntaje - a.puntaje);
  if (!resultados.length) return [];
  const umbral = Math.max(1.6, resultados[0].puntaje * 0.22);
  return resultados.filter(x => x.puntaje >= umbral).slice(0, limite);
}
