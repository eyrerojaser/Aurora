/* Nació la Reina · Mi Diario 2027 — diario libre fechado: una página por día, láminas de flores, collage, fotos y stickers */
(() => {
'use strict';
const D = window.JD, STK = window.JSTK;
const MESES = D.MESES, Cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const DIAS = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
const COLMES = D.COLOR_MES;
// fondo de la lámina del mes, más clarito (mezclado con blanco)
const claro = (h, k = .55) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');
const TABCOL = ['#E9DDCB', '#F2A9A9', '#F5D77E', '#C9B6EA', '#F4B3CB', '#F7C2A0', '#F5A98F', '#A9D8BE', '#E2C27A', '#EE8FB6', '#D7B5C7', '#C98898'];
const ANIMOS = [['Radiante', '#F7C948'], ['Bien', '#F49AC1'], ['Normal', '#CDB8EC'], ['Bajita', '#9EC9E8'], ['Ansiosa', '#A9D8C0']];
const PW = 612, PH = 792;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ================= guardado en el aparato ================= */
let DB = null; const KV = {}; const pend = new Set(); let tGuardar = null;
function abrirDB() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open('ella-diario-2027', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('fotos'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
  });
}
function cargarKV() {
  return new Promise(ok => {
    const t = DB.transaction('kv'); const cur = t.objectStore('kv').openCursor();
    cur.onsuccess = () => { const c = cur.result; if (c) { KV[c.key] = c.value; c.continue(); } else ok(); };
    cur.onerror = () => ok();
  });
}
const val = (k, d = '') => (k in KV ? KV[k] : d);
function guardar(k, v) {
  KV[k] = v; pend.add(k); clearTimeout(tGuardar); tGuardar = setTimeout(vaciar, 350);
}
function vaciar() {
  if (!DB || !pend.size) return;
  const t = DB.transaction('kv', 'readwrite'); const s = t.objectStore('kv');
  pend.forEach(k => { if (KV[k] === '' || KV[k] === null || KV[k] === undefined) s.delete(k); else s.put(KV[k], k); }); pend.clear();
}
window.addEventListener('pagehide', vaciar);
document.addEventListener('visibilitychange', () => { if (document.hidden) vaciar(); });

const URLS = {};
function fotoURL(id) {
  if (URLS[id]) return Promise.resolve(URLS[id]);
  return new Promise(ok => {
    if (!DB) return ok('');
    const r = DB.transaction('fotos').objectStore('fotos').get(id);
    r.onsuccess = () => { if (r.result) { URLS[id] = URL.createObjectURL(r.result); ok(URLS[id]); } else ok(''); };
    r.onerror = () => ok('');
  });
}
async function guardarFoto(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  let blob = file;
  if (bmp) {
    const s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.86));
  }
  const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  if (DB) await new Promise(ok => { const t = DB.transaction('fotos', 'readwrite'); t.objectStore('fotos').put(blob, id); t.oncomplete = ok; t.onerror = ok; });
  URLS[id] = URL.createObjectURL(blob);
  return { id, ar: bmp ? bmp.width / bmp.height : 1 };
}
function elegirFoto() {
  return new Promise(ok => {
    const inp = $('#in-foto'); inp.value = '';
    inp.onchange = async () => { const f = inp.files[0]; if (!f) return ok(null); aviso('Guardando tu foto…'); ok(await guardarFoto(f)); };
    inp.click();
  });
}

/* ================= las páginas ================= */
const DIAS_N = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const P = [];
const add = (tipo, o = {}) => { const p = Object.assign({ tipo }, o); p.id = [tipo, o.m, o.d, o.n].filter(v => v !== undefined).join('-'); P.push(p); return p; };
const IR = {};
add('portada'); add('bienvenida');
add('pertenece'); add('palabra');
IR.indice = P.length; add('indice'); add('calendario');
IR.metas = P.length; add('metas'); add('propositos');
IR.fechas = P.length; add('fechas'); IR.vision = P.length; add('vision', { n: 1 });
for (let m = 0; m < 12; m++) {
  IR['mes' + m] = P.length;
  add('lamina', { m }); add('planmes', { m }); add('collage', { m });
  const nd = new Date(2027, m + 1, 0).getDate();
  for (let d = 1; d <= nd; d++) { IR[`d${m}-${d}`] = P.length; add('dia', { m, d }); }
  if (P.length % 2) add('notasmes', { m });   // así cada mes empieza en la página de la izquierda
}
IR.notas = P.length; for (let n = 1; n <= 6; n++) add('notas', { n });
add('final'); if (P.length % 2) add('notas', { n: 7 });

/* ---------- piezas ---------- */
const campo = (k, ph = '', lbl = '') => `<textarea class="campo" data-k="${k}" data-lbl="${esc(lbl || ph)}" placeholder="${esc(ph)}"></textarea>`;
const linea = (k, ph = '', lbl = '', st = '') => `<input class="campo" data-k="${k}" data-lbl="${esc(lbl || ph)}" placeholder="${esc(ph)}" style="${st}">`;
const chk = k => `<span class="chk" data-chk="${k}" role="checkbox"></span>`;
const marco = (k, txt, st = '') => `<div class="marco" data-foto="${k}" style="${st}">${esc(txt)}</div>`;
const fecha = d => `${d.getDate()} de ${MESES[d.getMonth()]}${d.getFullYear() !== 2027 ? ' ' + d.getFullYear() : ''}`;
function caraSVG(i, col) {
  const boca = ['M5.5 11.3 Q10 16.8 14.5 11.3', 'M6.3 12 Q10 15 13.7 12', 'M6.5 13 L13.5 13', 'M6.5 14.2 Q10 10.8 13.5 14.2', 'M6 13.6 Q8 11.4 10 13.6 T14 13.6'][i];
  const tinta = col ? '#5A3A55' : '#8E6A80';
  return `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="${col || 'none'}"/><circle cx="7" cy="8" r="1.1" fill="${tinta}"/><circle cx="13" cy="8" r="1.1" fill="${tinta}"/><path d="${boca}" stroke="${tinta}" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
}
function miniCal(m) {
  const pri = new Date(2027, m, 1), nd = new Date(2027, m + 1, 0).getDate(); let h = 'LMMJVSD'.split('').map(d => `<b>${d}</b>`).join('');
  for (let i = 0; i < (pri.getDay() + 6) % 7; i++) h += '<span></span>';
  for (let d = 1; d <= nd; d++) h += `<span>${d}</span>`;
  return h;
}

/* ---------- cada tipo de página ---------- */
const R = {
  portada: () => `<div class="portada pd"><div class="pt-marco"></div><span class="pt-esq e1">✦</span><span class="pt-esq e2">✦</span><span class="pt-esq e3">✦</span><span class="pt-esq e4">✦</span>
    <div class="pt-sup">PARA ESCRIBIR, PEGAR Y SOÑAR</div>
    <div class="pt-ovalo"><img src="/static/images/papeleria/rosa-1.webp" alt=""><div class="pt-anio">2027</div></div>
    <div class="gv">Mi Diario</div><div class="frase">Un año para escribir mi historia, a mi manera</div><div class="firma">Nació la Reina</div>${window.CANDADO_LIBRO ? CANDADO_LIBRO.portadaExtra() : ''}</div>`,
  bienvenida: () => `<div class="pg"><div class="sup">Bienvenida</div><div class="tit">Querida amiga,</div>
    <p class="carta-txt">Este diario es tuyo, de principio a fin. Aquí no hay preguntas ni reglas: cada día tiene su página para que escribas lo que viviste, lo que sueñas, tus metas, tus pensamientos y tus momentos bonitos. Pega fotos, haz collages, llénalo de stickers. Que se parezca a ti.</p>
    <div class="eti" style="margin-top:6px">Cómo usarlo</div>
    ${[['✏️', 'Escribe', 'Toca las líneas de cualquier día y escribe. Todo se guarda solito.'], ['🌸', 'Decora', 'Con «Stickers» y «Foto» pon lo que quieras. En «Decorar» los mueves, los agrandas y los giras.'],
       ['📖', 'Pasa las hojas', 'Desliza el dedo o usa las flechas. Las pestañas te llevan a cada mes y el calendario a cada día.'], ['💾', 'Cuídalo', 'En «Más» guarda una copia de vez en cuando.']]
      .map(([i, t, d]) => `<div class="paso"><span style="font-size:20px">${i}</span><div><b style="font-weight:600;color:var(--osc)">${t}</b><br>${d}</div></div>`).join('')}
    <div style="margin-top:auto" class="firma-eyre">Con amor, E.R.</div></div>`,
  pertenece: p => `<div class="pg cen" style="align-items:center"><img src="/static/images/papeleria/rosa-3.webp" style="height:300px;margin-top:6px" alt="">
    <div class="sup" style="margin-top:14px">Este diario pertenece a</div>${linea(p.id + ':nombre', 'tu nombre', 'Mi nombre', "font-family:GV;font-size:38px;height:58px;--lh:58px;text-align:center;color:var(--ciruela);width:380px")}
    <div class="eti" style="margin-top:26px">Empecé a escribirlo el</div>${linea(p.id + ':inicio', '', 'Empecé a escribirlo el', 'width:260px;text-align:center')}
    <div class="sub" style="margin-top:auto;font-size:15px">«Mi historia la escribo yo»</div></div>`,
  palabra: p => `<div class="pg cen" style="align-items:center;justify-content:center"><div class="sup">Mi palabra del año</div>
    ${linea(p.id + ':palabra', 'escríbela aquí', 'Mi palabra del año', "font-family:GV;font-size:52px;height:80px;--lh:80px;text-align:center;color:var(--ciruela);width:420px;margin-top:10px")}
    <div class="eti" style="margin-top:30px">Por qué la elegí</div><div style="width:100%;height:260px;display:flex;flex-direction:column">${campo(p.id + ':porque', '', 'Por qué la elegí')}</div>
    <img src="/static/images/papeleria/rosa-2.webp" style="height:190px;margin-top:20px" alt=""></div>`,
  indice: () => `<div class="pg"><div class="tit cen" style="font-size:54px">Mi 2027</div><div class="sup cen">Toca un mes para ir a él</div>
    <div class="meses-bot">${MESES.map((n, m) => `<button data-ir="${IR['mes' + m]}" style="background:${TABCOL[m]}">${Cap(n)}</button>`).join('')}</div>
    <div class="sup cen" style="margin-top:22px">También</div>
    ${[['Mis metas y propósitos', IR.metas], ['Mis fechas especiales', IR.fechas], ['Mi vision board', IR.vision], ['Mis notas', IR.notas]].map(([t, i]) => `<button class="extra-bot" data-ir="${i}">${t}</button>`).join('')}</div>`,
  calendario: () => `<div class="pg"><div class="sup cen">Toca un día para ir a su página</div>
    <div class="cal-anio">${MESES.map((n, m) => {
      const pri = new Date(2027, m, 1), nd = new Date(2027, m + 1, 0).getDate();
      let g = 'LMMJVSD'.split('').map(d => `<b>${d}</b>`).join(''); for (let i = 0; i < (pri.getDay() + 6) % 7; i++) g += '<i></i>';
      for (let d = 1; d <= nd; d++) g += `<span data-ir="${IR[`d${m}-${d}`]}">${d}</span>`;
      return `<div class="cal-m"><h4>${Cap(n)}</h4><div class="cal-g">${g}</div></div>`;
    }).join('')}</div></div>`,
  metas: p => `<div class="pg"><div class="sup">Mi año</div><div class="tit">Mis metas 2027</div>
    <div class="sub" style="margin-bottom:8px">Lo que quiero lograr este año. Márcalas cuando las cumplas 💗</div>
    ${[...Array(10)].map((_, i) => `<div class="fila meta">${chk(p.id + ':c' + i)}${linea(p.id + ':m' + i, '', 'Meta ' + (i + 1))}</div>`).join('')}
    <div class="eti">Cómo me voy a sentir cuando las cumpla</div>${campo(p.id + ':sentir', '', 'Cómo me voy a sentir')}</div>`,
  propositos: p => `<div class="pg"><div class="sup">Mi año</div><div class="tit">Mis propósitos</div>
    <div class="eti">Lo que quiero vivir</div>${campo(p.id + ':vivir', '', 'Lo que quiero vivir')}
    <div class="eti">Los hábitos que quiero tener</div>${campo(p.id + ':habitos', '', 'Los hábitos que quiero tener')}
    <div class="eti">Lo que suelto para empezar ligera</div>${campo(p.id + ':suelto', '', 'Lo que suelto para empezar ligera')}</div>`,
  fechas: p => `<div class="pg"><div class="sup">Mi año</div><div class="tit">Mis fechas especiales</div>
    <div class="sub" style="margin-bottom:6px">Cumpleaños, aniversarios, viajes y días que no quiero olvidar.</div>
    <div class="fechas-g">${MESES.map((n, m) => `<div class="fecha-m"><div class="ms">${n.slice(0, 3).toUpperCase()}</div>${campo(p.id + ':f' + m, '', 'Fechas especiales de ' + n)}</div>`).join('')}</div></div>`,
  planmes: p => { const nd = new Date(2027, p.m + 1, 0).getDate(); return `<div class="pg"><div class="sup">${MESES[p.m]} 2027</div><div class="tit">Mi plan de ${MESES[p.m]}</div><div class="mini-cal">${miniCal(p.m)}</div>
    <div class="eti" style="margin-top:30px">Mis metas del mes</div>
    ${[...Array(4)].map((_, i) => `<div class="fila meta">${chk(p.id + ':c' + i)}${linea(p.id + ':m' + i, '', 'Meta del mes ' + (i + 1))}</div>`).join('')}
    <div class="eti">Fechas importantes</div><div style="height:96px;display:flex;flex-direction:column">${campo(p.id + ':fechas', '', 'Fechas importantes de ' + MESES[p.m])}</div>
    <div class="eti">Mis hábitos del mes <span style="text-transform:none;letter-spacing:0;font-family:Lora;font-style:italic;font-size:11px">· toca cada día que lo cumplas</span></div>
    ${[...Array(4)].map((_, h) => `<div class="habito">${linea(p.id + ':h' + h, 'hábito', 'Hábito ' + (h + 1), 'width:118px;flex:none')}<div class="puntos">${[...Array(nd)].map((_, d) => `<button data-chk="${p.id}:h${h}d${d}" title="${d + 1}"></button>`).join('')}</div></div>`).join('')}
    <div class="eti">Lo que quiero vivir este mes</div>${campo(p.id + ':vivir', '', 'Lo que quiero vivir este mes')}</div>`; },
  vision: p => `<div class="pg"><div class="sup">Mis sueños</div><div class="tit">Mi vision board${p.n === 2 ? ' · 2' : ''}</div>
    <div class="sub">Pega aquí fotos, frases y stickers de todo lo que sueñas para este año.</div><div class="lienzo">Toca «Stickers» o «Foto» para empezar a llenarla</div></div>`,
  lamina: p => { const cm = COLMES[p.m]; return `<div class="lamina" style="--c:${claro(cm[2], .15)}"><img class="lm-ramo" src="/journal/img/esquina-${p.m}.webp?v=10" alt="">
    <svg class="lm-mari" viewBox="0 0 150 90" aria-hidden="true"><defs><linearGradient id="mg${p.m}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE3EE"/><stop offset=".55" stop-color="#F2A6C6"/><stop offset="1" stop-color="#D2508E"/></linearGradient></defs>
      <path d="M8 62 C 20 76, 38 74, 44 64 C 50 54, 38 46, 32 54 C 28 46, 16 50, 22 60 C 28 70, 44 72, 60 64 S 86 50, 98 46" fill="none" stroke="#E07AA8" stroke-width="1.6" stroke-dasharray="3 4" stroke-linecap="round"/>
      <g transform="translate(96 4)"><path d="M22 38 C 14 18, 18 4, 28 6 C 36 8, 36 26, 24 40 Z" fill="url(#mg${p.m})" opacity=".75"/>
      <path d="M24 38 C 30 10, 46 0, 52 10 C 58 22, 44 36, 26 41 Z" fill="url(#mg${p.m})" stroke="#C94A86" stroke-width=".8"/>
      <path d="M25 41 C 40 42, 50 52, 44 60 C 38 66, 28 56, 24 44 Z" fill="url(#mg${p.m})" stroke="#C94A86" stroke-width=".8"/>
      <path d="M24 34 L 23 52" stroke="#8E3A64" stroke-width="2.2" stroke-linecap="round"/><path d="M24 34 C 20 26, 16 22, 12 21 M24 34 C 22 26, 22 22, 18 18" fill="none" stroke="#8E3A64" stroke-width=".9"/></g></svg>
    <div class="lm-txt"><div class="mes">${Cap(MESES[p.m])}</div>
      <svg class="lm-orn" viewBox="0 0 240 30" aria-hidden="true"><path d="M4 18 C 50 8, 90 26, 112 18 C 104 10, 110 2, 120 9 C 130 2, 136 10, 128 18 C 150 26, 190 8, 236 18" fill="none" stroke="#C9A24A" stroke-width="1.8" stroke-linecap="round"/></svg>
      <div class="fr">«${esc(D.FRASES_MES[p.m])}»</div>
      <div class="cm">COLOR DEL MES · ${cm[0].toUpperCase()}<br>${cm[1].toUpperCase()}</div></div></div>`; },
  collage: p => `<div class="pg"><div class="sup">Mi collage de ${MESES[p.m]}</div><div class="tit">Así quiero mi mes</div><div class="lienzo">Llena esta página con fotos, frases y stickers de lo que sueñas para ${MESES[p.m]}</div></div>`,
  dia: p => { const f = new Date(2027, p.m, p.d); return `<div class="pg pg-dia"><div class="dia-top">
      <div><div class="sup">${DIAS_N[f.getDay()]}</div><div class="dia-fecha"><span class="gvn">${p.d}</span> de ${MESES[p.m]}</div></div>
      <span class="caras" data-cara="${p.id}:a">${[0, 1, 2, 3, 4].map(c => `<button class="cara-b" data-v="${c}" aria-label="${ANIMOS[c][0]}">${caraSVG(c)}</button>`).join('')}</span></div>
      ${campo(p.id + ':t', '', `${DIAS_N[f.getDay()]} ${p.d} de ${MESES[p.m]}`)}</div>`; },
  notasmes: p => `<div class="pg"><div class="sup">${MESES[p.m]}</div><div class="tit">Notas de ${MESES[p.m]}</div>${campo(p.id + ':t', '', 'Notas de ' + MESES[p.m])}</div>`,
  notas: p => `<div class="pg"><div class="sup">Notas</div><div class="tit">Mis notas</div>${campo(p.id + ':t', '', 'Mis notas')}</div>`,
  final: () => `<div class="pg cen" style="align-items:center;justify-content:center"><img src="/static/images/papeleria/rosa-4.webp" style="height:340px" alt="">
    <div class="tit" style="font-size:46px;margin-top:10px">Qué bonito año escribiste</div>
    <p class="carta-txt" style="max-width:420px">Cada página guarda un pedacito de ti. Vuelve a leerlas cuando necesites recordar todo lo que has vivido y todo lo que eres.</p>
    <div class="firma-eyre">E.R.</div><div class="sup" style="margin-top:20px">naciolareina.com</div></div>`,
};

/* ---------- construir una página ---------- */
function crearPagina(idx, clase, viva = true) {
  const el = document.createElement('div'); el.className = 'pagina ' + clase;
  const p = P[idx]; if (!p) { el.classList.add('vacia'); return el; }
  el.dataset.idx = idx;
  el.innerHTML = R[p.tipo](p) + (['portada', 'lamina', 'final'].includes(p.tipo) ? '' : `<div class="num">${idx + 1}</div>`) + '<div class="capa"></div>';
  const fo = ['portada', 'lamina', 'final'].includes(p.tipo) ? '' : val(p.id + ':fondo');
  el.querySelectorAll('.pg > .sup, .pg > .tit, .pg > .sub').forEach((h, i) => {   // títulos que ella puede cambiar o borrar
    if (h.querySelector('input,textarea,button,[data-k],[data-chk]')) return;
    const k = p.id + ':tx' + i; h.dataset.tx = k; h.dataset.orig = h.textContent;
    const v = val(k); if (v === BORRADO) h.classList.add('tx-borrado'); else if (v) h.textContent = v;
  });
  [['.pg .pie', ':pie'], ['.pg .lienzo', ':lz']].forEach(([sel, pre]) => el.querySelectorAll(sel).forEach((h, i) => {   // pies de foto y textos de ayuda
    if (h.querySelector('input,textarea,button,[data-k],[data-chk]')) return;
    const k = p.id + pre + i; h.dataset.tx = k; h.dataset.orig = h.textContent;
    const v = val(k); if (v === BORRADO) h.classList.add('tx-borrado'); else if (v) h.textContent = v;
  }));
  if (fo && window.EF_FONDOS) { el.insertAdjacentHTML('afterbegin', `<div class="fondo-pg" style="${EF_FONDOS.estilo(fo)}"></div>`); el.classList.add('con-fondo'); }
  el.querySelectorAll('[data-k]').forEach(c => { c.value = val(c.dataset.k); if (modoTel) c.readOnly = true; });
  el.querySelectorAll('[data-chk]').forEach(c => { if (val(c.dataset.chk)) { c.classList.add('si'); if (c.classList.contains('chk')) c.textContent = '✓'; } });
  el.querySelectorAll('[data-sello]').forEach(c => c.classList.toggle('si', !!val(c.dataset.sello)));
  el.querySelectorAll('[data-cara]').forEach(pintarCaras);
  el.querySelectorAll('[data-nota]').forEach(pintarNota);
  el.querySelectorAll('[data-animo]').forEach(pintarAnimo);
  el.querySelectorAll('[data-foto]').forEach(pintarMarco);
  pintarCapa(el, p);
  if (!viva) el.querySelectorAll('textarea,input,button').forEach(c => c.tabIndex = -1);
  return el;
}
function pintarCaras(g) { const v = val(g.dataset.cara, -1); g.querySelectorAll('.cara-b').forEach(b => { const i = +b.dataset.v; b.classList.toggle('si', i === v); b.innerHTML = caraSVG(i, i === v ? ANIMOS[i][1] : null); }); }
function pintarNota(g) { const v = val(g.dataset.nota, 0); g.querySelectorAll('button').forEach(b => b.classList.toggle('si', +b.dataset.v <= v)); }
function pintarAnimo(b) { const v = val(b.dataset.animo, -1); b.style.background = v >= 0 ? ANIMOS[v][1] : '#fff'; b.style.color = v >= 0 ? '#5A3A55' : ''; b.style.borderColor = v >= 0 ? 'transparent' : ''; }
async function pintarMarco(m) {
  const id = val(m.dataset.foto);
  if (!m.dataset.txt) m.dataset.txt = m.textContent;
  if (!id) { m.classList.remove('lleno'); m.textContent = m.dataset.txt; return; }
  const u = await fotoURL(id); if (!u) return;
  m.classList.add('lleno'); m.innerHTML = `<img class="foto" src="${u}" alt="">`;
}

/* ---------- capa de stickers y fotos ---------- */
const capaDe = p => val(p.id + ':capa', []);
function pintarCapa(el, p) {
  const capa = el.querySelector('.capa'); capa.innerHTML = '';
  const items = capaDe(p);
  const hint = el.querySelector('.lienzo'); if (hint) { hint.style.visibility = items.length ? 'hidden' : ''; hint.classList.toggle('lleno', items.length > 0); }
  items.forEach((it, i) => {
    const d = document.createElement('div'); d.className = 'item' + (it.t === 'f' ? ' foto mf-caja' : it.t === 'x' ? ' texto' : ''); d.dataset.i = i;
    d.style.cssText = `left:${it.x - it.w / 2}px;top:${it.y}px;width:${it.w}px;transform:translateY(-50%) rotate(${it.r}deg)`;
    let img;
    if (it.t === 's') { img = document.createElement('img'); img.alt = ''; if (it.n.startsWith('u:')) { if (window.MIS_STK) MIS_STK.url(it.n.slice(2)).then(u => { img.src = u || '/journal/stk/rosa-01_t.webp'; }); } else img.src = `/journal/stk/${it.n}.webp`; d.appendChild(img); }
    else if (it.t === 'x') { d.insertAdjacentHTML('beforeend', window.efTexto ? efTexto.html(it) : ''); }   // Aa frase suelta
    else {   // foto con su marco (polaroid, vintage, óvalo…)
      d.insertAdjacentHTML('beforeend', window.efMarcoHTML ? efMarcoHTML('', it.m) : '<img alt="">');
      img = d.querySelector('img'); fotoURL(it.n).then(u => { img.src = u; });
    }
    d.insertAdjacentHTML('beforeend', '<span class="h h-borrar" data-h="borrar">×</span><span class="h h-capa" data-h="capa" title="Traer al frente">⬆</span><span class="h h-atras" data-h="atras" title="Mandar atrás">⬇</span><span class="h h-giro" data-h="giro">⤡</span>' + (it.t === 'f' ? '<span class="h h-marco" data-h="marco" title="Cambiar el marco">🖼</span><span class="h h-cfoto" data-h="cfoto" title="Cambiar la foto">📷</span>' : '') + (it.t === 'x' ? '<span class="h h-cfoto" data-h="editx" title="Editar la frase">✏️</span>' : ''));
    if (img && window.dfFluir) img.addEventListener('load', () => dfFluir(el), { once: true });
    capa.appendChild(d);
  });
  if (window.dfFluir) dfFluir(el, items);
}
function agregarItem(it) {
  const el = paginaActiva(); if (!el) return;
  const p = P[+el.dataset.idx]; const items = capaDe(p).slice();
  it.x = PW / 2 + (Math.random() * 80 - 40); it.y = PH / 2 + (Math.random() * 80 - 40); it.r = Math.round(Math.random() * 10 - 5);
  items.push(it); guardar(p.id + ':capa', items); pintarCapa(el, p);
  ponerModo(true); seleccionar(el.querySelector(`.item[data-i="${items.length - 1}"]`));
}
let sel = null;
function seleccionar(d) { if (sel) sel.classList.remove('sel'); sel = d; if (d) d.classList.add('sel'); }

/* ================= el libro en pantalla ================= */
const libro = $('#libro'), caja = $('#libro-caja'), tabs = $('#pestanas');
let doble = true, esc_ = 1, cur = 0, modoTel = false, activa = null, animando = false;
function medir() {
  const w = innerWidth, h = innerHeight - 76;
  doble = w >= 820 && w > h * 1.1;
  const tabsW = doble || w >= 700 ? 66 : 0;
  const arosW = doble ? 0 : 26;   // en una sola página los aros van a la izquierda
  esc_ = Math.min((h - 28) / PH, (w - 28 - tabsW) / (PW * (doble ? 2 : 1) + arosW));
  modoTel = esc_ < 0.8 || w < 600;
  caja.style.width = PW * (doble ? 2 : 1) * esc_ + 'px'; caja.style.height = PH * esc_ + 'px'; caja.style.marginRight = tabsW + 'px'; caja.style.marginLeft = arosW * esc_ + 'px';
  libro.style.transform = `scale(${esc_})`;
  tabs.style.display = tabsW ? '' : 'none';
  document.body.classList.toggle('tel', modoTel);
  $('#b-lupa').classList.toggle('oculto', !modoTel);
  zoomReset();
}

/* ---------- lupa: agrandar la página para leer cómodo (doble toque, pellizco o el botón 🔍) ---------- */
let zoom = 1, panX = 0, panY = 0, ox = 0, oy = 0;
function zoomAplicar(anim) {
  caja.style.transition = anim ? 'transform .25s ease' : '';
  caja.style.transformOrigin = `${ox}px ${oy}px`;
  caja.style.transform = zoom > 1.01 ? `translate(${panX}px, ${panY}px) scale(${zoom})` : '';
  $('#b-lupa').innerHTML = zoom > 1.01 ? '<span>🔍</span>Achicar' : '<span>🔍</span>Agrandar';
  document.body.classList.toggle('con-zoom', zoom > 1.01);
}
function zoomLimitar() {   // que la página no se salga de la pantalla al moverla
  const w = caja.offsetWidth, h = caja.offsetHeight, extraX = (zoom - 1) * w, extraY = (zoom - 1) * h;
  const minX = -(extraX - (zoom - 1) * ox) - 20, maxX = (zoom - 1) * ox + 20, minY = -(extraY - (zoom - 1) * oy) - 20, maxY = (zoom - 1) * oy + 20;
  panX = Math.max(minX, Math.min(maxX, panX)); panY = Math.max(minY, Math.min(maxY, panY));
}
function zoomEn(clientX, clientY, z) {
  const r = caja.getBoundingClientRect();
  if (zoom <= 1.01) { ox = (clientX - r.left); oy = (clientY - r.top); panX = 0; panY = 0; }
  zoom = z; zoomLimitar(); zoomAplicar(true);
}
function zoomReset() { zoom = 1; panX = 0; panY = 0; zoomAplicar(false); }
$('#b-lupa').onclick = () => {
  if (zoom > 1.01) return zoomReset();
  const r = caja.getBoundingClientRect(); zoomEn(r.left + r.width / 2, r.top + 30, 1.9);
};
{
  const ptrs = new Map(); let pinch = null, arrastre = null, ultimoToque = 0, ultX = 0, ultY = 0;
  const esc = $('#escena');
  esc.addEventListener('pointerdown', e => {
    if (e.target.closest('#pestanas,.item,#b-lupa')) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()]; const r = caja.getBoundingClientRect();
      if (zoom <= 1.01) { ox = (a.x + b.x) / 2 - r.left; oy = (a.y + b.y) / 2 - r.top; panX = 0; panY = 0; }
      pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: zoom }; arrastre = null;
    } else if (zoom > 1.01 && !decorando) {
      arrastre = { x0: e.clientX, y0: e.clientY, px: panX, py: panY, movio: false };
    }
  }, true);
  esc.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      zoom = Math.max(1, Math.min(3, pinch.z0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d0)); zoomLimitar(); zoomAplicar(false);
      e.preventDefault();
    } else if (arrastre) {
      const dx = e.clientX - arrastre.x0, dy = e.clientY - arrastre.y0;
      if (Math.abs(dx) + Math.abs(dy) > 6) arrastre.movio = true;
      if (arrastre.movio) { panX = arrastre.px + dx; panY = arrastre.py + dy; zoomLimitar(); zoomAplicar(false); e.preventDefault(); }
    }
  }, { capture: true, passive: false });
  const fin = e => {
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2 && pinch) { pinch = null; if (zoom < 1.08) zoomReset(); }
    if (arrastre && arrastre.movio) { const qx = e.clientX; esc.dataset.arrastro = '1'; setTimeout(() => delete esc.dataset.arrastro, 50); }
    arrastre = null;
  };
  esc.addEventListener('pointerup', e => {
    // doble toque para agrandar o achicar
    const ahora = Date.now();
    if (!decorando && !e.target.closest('button,#pestanas,.item') && ahora - ultimoToque < 320 && Math.hypot(e.clientX - ultX, e.clientY - ultY) < 30) {
      if (zoom > 1.01) zoomReset(); else zoomEn(e.clientX, e.clientY, 1.9);
      ultimoToque = 0; esc.dataset.arrastro = '1'; setTimeout(() => delete esc.dataset.arrastro, 350);
    } else { ultimoToque = ahora; ultX = e.clientX; ultY = e.clientY; }
    fin(e);
  }, true);
  esc.addEventListener('pointercancel', fin, true);
  // si se estaba moviendo la página, ese toque no cuenta como tocar un campo o un botón
  esc.addEventListener('click', e => { if (esc.dataset.arrastro) { e.stopPropagation(); e.preventDefault(); } }, true);
}
function arosSVG(x = PW) {
  let s = `<svg id="aros" viewBox="0 0 44 ${PH}" width="44" height="${PH}" style="left:${x}px">`; const n = 24, paso = PH / n;
  for (let k = 0; k < n; k++) {
    const y = paso * (k + .5);
    s += `<circle cx="7" cy="${y + 2}" r="3.6" fill="#B89AA8"/><circle cx="37" cy="${y + 2}" r="3.6" fill="#B89AA8"/>
      <path d="M7 ${y + 4} C9 ${y - 12},35 ${y - 12},37 ${y + 4}" stroke="rgba(90,50,80,.18)" stroke-width="5.5" fill="none" stroke-linecap="round" transform="translate(0,2.5)"/>
      <path d="M7 ${y + 2} C9 ${y - 14},35 ${y - 14},37 ${y + 2}" stroke="#C9A24A" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M8.5 ${y} C11 ${y - 12},33 ${y - 12},35.5 ${y}" stroke="#FCE8A4" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  }
  return s + '</svg>';
}
// en la computadora, mientras no se abra con la llave, se ve solo el librito cerrado en el centro
const cerradoDoble = () => doble && cur < 2 && window.CANDADO_LIBRO && !CANDADO_LIBRO.puede(1);
function mostrar() {
  libro.innerHTML = ''; seleccionar(null);
  const estabaCerrado = libro.classList.contains('cerrado');
  if (doble) {
    const cerrado = cerradoDoble();
    libro.classList.toggle('cerrado', !!cerrado);
    caja.style.width = PW * (cerrado ? 1 : 2) * esc_ + 'px'; caja.style.marginLeft = (cerrado ? 26 * esc_ : 0) + 'px';
    if (estabaCerrado && !cerrado) { libro.classList.add('abriendo'); setTimeout(() => libro.classList.remove('abriendo'), 900); }
  }
  if (doble && libro.classList.contains('cerrado')) {
    cur = 0; libro.appendChild(crearPagina(0, 'sola')); libro.insertAdjacentHTML('beforeend', arosSVG(0));
  } else if (doble) {
    cur -= cur % 2;
    libro.appendChild(crearPagina(cur, 'lado-i')); libro.appendChild(crearPagina(cur + 1, 'lado-d'));
    libro.insertAdjacentHTML('beforeend', arosSVG());
  } else { libro.appendChild(crearPagina(cur, 'sola')); libro.insertAdjacentHTML('beforeend', arosSVG(0)); }
  activa = null; pintarTabs();
  try { localStorage.setItem('ed-pagina', cur); } catch (e) {}
}
function paginaActiva() {
  if (activa && activa.isConnected) return activa;
  const ps = libro.querySelectorAll(':scope > .pagina:not(.vacia)');
  return ps[ps.length > 1 && !P[cur] ? 1 : 0] || null;
}
function irA(n, animar = true) {
  if (animando) return; vaciar(); if (zoom > 1.01) zoomReset();
  n = Math.max(0, Math.min(P.length - 1, n));
  if (window.LLAVE && !LLAVE.puede(n)) { LLAVE.bloqueo(); return; }
  if (window.CANDADO_LIBRO && !CANDADO_LIBRO.puede(n)) { CANDADO_LIBRO.abrir(n); return; }
  if (libro.classList.contains('cerrado')) { cur = n; mostrar(); return; }   // se abre el librito cerrado de la computadora   // el librito se abre con la llave   // adelanto: sin comprar solo enero if (doble) n -= n % 2;
  if (n === cur) return;
  const sig = n > cur;
  if (!animar || matchMedia('(prefers-reduced-motion: reduce)').matches) { cur = n; mostrar(); return; }
  if (!doble) {   // cuaderno de espiral: la hoja gira sobre los aros de la izquierda
    animando = true; seleccionar(null);
    const vieja = libro.querySelector(':scope > .pagina');
    const hoja = document.createElement('div'); hoja.className = 'hoja'; hoja.style.left = '0px'; hoja.style.transformOrigin = 'left center';
    const cara = document.createElement('div'); cara.className = 'cara'; hoja.appendChild(cara);
    if (sig) {
      const c = vieja.cloneNode(true); const a = vieja.querySelectorAll('textarea,input'), b = c.querySelectorAll('textarea,input'); a.forEach((x, i) => { b[i].value = x.value; });
      cara.appendChild(c); vieja.replaceWith(crearPagina(n, 'sola'));
      hoja.style.animation = 'voltearSig .6s cubic-bezier(.45,.05,.35,1) forwards';
    } else {
      cara.appendChild(crearPagina(n, 'sola', false));
      hoja.style.animation = 'voltearAnt .6s cubic-bezier(.45,.05,.35,1) forwards';
    }
    libro.insertBefore(hoja, libro.querySelector('#aros'));
    hoja.addEventListener('animationend', () => { cur = n; mostrar(); animando = false; }, { once: true });
    return;
  }
  animando = true; seleccionar(null);
  const [izq, der] = libro.querySelectorAll(':scope > .pagina');
  const hoja = document.createElement('div'); hoja.className = 'hoja';
  const frente = document.createElement('div'); frente.className = 'cara';
  const atras = document.createElement('div'); atras.className = 'cara atras';
  const copia = el => { const c = el.cloneNode(true); const a = el.querySelectorAll('textarea,input'), b = c.querySelectorAll('textarea,input'); a.forEach((x, i) => { b[i].value = x.value; }); c.querySelectorAll('.capa .item').forEach(i => i.classList.remove('sel')); return c; };
  if (sig) {
    frente.appendChild(copia(der)); atras.appendChild(crearPagina(n, 'lado-i', false));
    hoja.style.left = PW + 'px'; hoja.style.transformOrigin = 'left center';
    der.replaceWith(crearPagina(n + 1, 'lado-d'));
  } else {
    frente.appendChild(copia(izq)); atras.appendChild(crearPagina(n + 1, 'lado-d', false));
    hoja.style.left = '0px'; hoja.style.transformOrigin = 'right center';
    izq.replaceWith(crearPagina(n, 'lado-i'));
  }
  hoja.append(frente, atras); libro.appendChild(hoja);
  hoja.style.animation = `${sig ? 'pasarSig' : 'pasarAnt'} .75s cubic-bezier(.45,.05,.35,1) forwards`;
  hoja.addEventListener('animationend', () => { cur = n; mostrar(); animando = false; }, { once: true });
}
const siguiente = () => irA(cur + (doble ? 2 : 1));
const anterior = () => irA(cur - (doble ? 2 : 1));
function mesDe(i) { const p = P[i]; if (!p) return -1; return p.m !== undefined ? p.m : -1; }
function pintarTabs() {
  if (tabs.style.display === 'none') return;
  const h = PH * esc_, th = h / 13 - 3;
  const r = caja.getBoundingClientRect();
  tabs.style.left = r.right + 'px'; tabs.style.top = r.top + 'px';
  const m = Math.max(mesDe(cur), doble ? mesDe(cur + 1) : -1);
  const enIndice = P[cur] && (P[cur].tipo === 'indice' || P[cur].tipo === 'calendario');
  tabs.innerHTML = `<button data-ir="${IR.indice}" style="height:${th}px;width:60px" class="${enIndice ? 'activa' : ''}">ÍNDICE</button>` +
    MESES.map((n, k) => `<button data-ir="${IR['mes' + k]}" style="height:${th}px;width:56px;background:${TABCOL[k]}" class="${k === m ? 'activa' : ''}">${n.slice(0, 3).toUpperCase()}</button>`).join('');
}

/* ================= tocar, escribir, decorar ================= */
let decorando = false;
function ponerModo(d) {
  decorando = d; document.body.classList.toggle('decorando', d);
  $('#b-escribir').classList.toggle('activo', !d); $('#b-decorar').classList.toggle('activo', d);
  if (!d) seleccionar(null);
}
libro.addEventListener('input', e => { const c = e.target; if (c.dataset && c.dataset.k) guardar(c.dataset.k, c.value); });
libro.addEventListener('pointerdown', e => { const pg = e.target.closest('.pagina'); if (pg && !pg.classList.contains('vacia') && pg.parentElement === libro) activa = pg; }, true);
libro.addEventListener('click', async e => {
  const t = e.target;
  const ir = t.closest('[data-ir]'); if (ir && !decorando) return irA(+ir.dataset.ir);
  if (decorando) return;
  const tx = t.closest('[data-tx]'); if (tx) return editarTitulo(tx);
  if (modoTel && t.dataset && t.dataset.k) return abrirEditor(t);
  const c = t.closest('[data-chk]');
  if (c) { const v = !val(c.dataset.chk); guardar(c.dataset.chk, v); c.classList.toggle('si', v); if (c.classList.contains('chk')) c.textContent = v ? '✓' : ''; return; }
  const se = t.closest('[data-sello]');
  if (se) { const v = !val(se.dataset.sello); guardar(se.dataset.sello, v); se.classList.toggle('si', v);
    const f = se.parentElement.querySelector('input'); if (v && f && !f.value) { const h = new Date(); f.value = `${h.getDate()}/${h.getMonth() + 1}`; guardar(f.dataset.k, f.value); } return; }
  const cb = t.closest('.cara-b'); if (cb) { const g = cb.parentElement, v = +cb.dataset.v; guardar(g.dataset.cara, val(g.dataset.cara, -1) === v ? -1 : v); return pintarCaras(g); }
  const nb = t.closest('[data-nota] button'); if (nb) { const g = nb.parentElement, v = +nb.dataset.v; guardar(g.dataset.nota, val(g.dataset.nota, 0) === v ? 0 : v); return pintarNota(g); }
  const an = t.closest('[data-animo]'); if (an) { const v = val(an.dataset.animo, -1) + 1; guardar(an.dataset.animo, v >= ANIMOS.length ? -1 : v); return pintarAnimo(an); }
  const mf = t.closest('[data-foto]');
  if (mf) {
    if (val(mf.dataset.foto) && !confirmarCambio()) return;
    const f = await elegirFoto(); if (!f) return; guardar(mf.dataset.foto, f.id); pintarMarco(mf); aviso('¡Foto guardada!');
  }
});
let ultimoAviso = 0;
function confirmarCambio() { return window.confirm('¿Quieres cambiar esta foto por otra?'); }

/* arrastrar, agrandar y girar stickers */
libro.addEventListener('pointerdown', e => {
  if (!decorando) return;
  const it = e.target.closest('.item');
  if (!it) { if (!e.target.closest('.h')) seleccionar(null); return; }
  e.preventDefault(); e.stopPropagation();
  const pg = it.closest('.pagina'), p = P[+pg.dataset.idx], items = capaDe(p).slice(), i = +it.dataset.i, o = Object.assign({}, items[i]);
  const h = e.target.dataset.h;
  if (h === 'borrar') { items.splice(i, 1); guardar(p.id + ':capa', items); pintarCapa(pg, p); seleccionar(null); return; }
  if (h === 'editx' && window.efTexto) {
    efTexto.componer(items[i]).then(r => { if (!r) return; Object.assign(items[i], r); guardar(p.id + ':capa', items); pintarCapa(pg, p); seleccionar(pg.querySelector(`.item[data-i="${i}"]`)); });
    return;
  }
  if (h === 'cfoto') {   // otra foto en el mismo marco, mismo lugar, tamaño y giro
    elegirFoto().then(f => { if (!f) return; items[i].n = f.id; guardar(p.id + ':capa', items); pintarCapa(pg, p); seleccionar(pg.querySelector(`.item[data-i="${i}"]`)); aviso('¡Foto cambiada!'); });
    return;
  }
  if (h === 'marco' && window.efElegirMarco) {
    efElegirMarco(it.querySelector('img')?.src, items[i].m).then(m => { if (!m) return; items[i].m = m; guardar(p.id + ':capa', items); pintarCapa(pg, p); seleccionar(pg.querySelector(`.item[data-i="${i}"]`)); });
    return;
  }
  if (h === 'atras') { items.unshift(items.splice(i, 1)[0]); guardar(p.id + ':capa', items); pintarCapa(pg, p); seleccionar(pg.querySelector('.item[data-i="0"]')); return; }
  if (h === 'capa') { items.push(items.splice(i, 1)[0]); guardar(p.id + ':capa', items); pintarCapa(pg, p); seleccionar(pg.querySelector(`.item[data-i="${items.length - 1}"]`)); return; }
  seleccionar(it); it.setPointerCapture(e.pointerId);
  const x0 = e.clientX, y0 = e.clientY;
  const rc = pg.getBoundingClientRect(); const cx = rc.left + o.x * esc_, cy = rc.top + o.y * esc_;
  const d0 = Math.hypot(x0 - cx, y0 - cy) || 1, a0 = Math.atan2(y0 - cy, x0 - cx);
  const mover = ev => {
    if (h === 'giro') {
      const d = Math.hypot(ev.clientX - cx, ev.clientY - cy), a = Math.atan2(ev.clientY - cy, ev.clientX - cx);
      items[i].w = Math.max(40, Math.min(PW * 1.2, o.w * d / d0)); items[i].r = Math.round(o.r + (a - a0) * 180 / Math.PI);
    } else { items[i].x = o.x + (ev.clientX - x0) / esc_; items[i].y = o.y + (ev.clientY - y0) / esc_; }
    const n = items[i]; it.style.left = (n.x - n.w / 2) + 'px'; it.style.top = n.y + 'px'; it.style.width = n.w + 'px'; it.style.transform = `translateY(-50%) rotate(${n.r}deg)`;
    if (window.dfFluir) dfFluir(pg, items);
  };
  const soltar = () => { it.removeEventListener('pointermove', mover); it.removeEventListener('pointerup', soltar); it.removeEventListener('pointercancel', soltar); guardar(p.id + ':capa', items); };
  it.addEventListener('pointermove', mover); it.addEventListener('pointerup', soltar); it.addEventListener('pointercancel', soltar);
}, true);

/* deslizar para pasar la hoja */
let sx = null, sy = 0;
$('#escena').addEventListener('pointerdown', e => {
  if (zoom > 1.01) { sx = null; return; }
  if (decorando || e.target.closest('textarea,input,button,.marco,[data-chk],.item,#pestanas')) { sx = null; return; }
  sx = e.clientX; sy = e.clientY;
});
$('#escena').addEventListener('pointerup', e => {
  if (sx === null || zoom > 1.01) { sx = null; return; } const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.abs(dx) > 50 && Math.abs(dy) < 70) (dx < 0 ? siguiente : anterior)();
});
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('textarea,input')) return;
  if (e.key === 'ArrowRight') siguiente(); if (e.key === 'ArrowLeft') anterior();
});
tabs.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) irA(+b.dataset.ir); });

/* títulos fijos que ella puede cambiar o borrar */
const BORRADO = '\u2063';
function editarTitulo(h) {
  const k = h.dataset.tx, orig = h.dataset.orig;
  abrirEditor({
    dataset: { k, lbl: 'Cambia este título o bórralo' },
    get value() { const t = h.classList.contains('tx-borrado') ? '' : h.textContent; return t.trim() === '' ? BORRADO : t === orig ? '' : t; },
    set value(t) { const borrar = !t.trim(); h.classList.toggle('tx-borrado', borrar); h.textContent = borrar ? orig : t; }
  }, h.classList.contains('tx-borrado') ? '' : h.textContent);
}
/* editor grande para el teléfono */
let edCampo = null;
function abrirEditor(c, inicial) {
  edCampo = c; $('#ed-titulo').textContent = c.dataset.lbl || 'Escribe aquí';
  const t = $('#ed-texto'); t.value = inicial !== undefined ? inicial : c.value; $('#editor').classList.remove('oculto'); t.focus();
}
function cerrarEditor() {
  if (edCampo) { edCampo.value = $('#ed-texto').value; guardar(edCampo.dataset.k, edCampo.value); const pgE = edCampo.closest('.pagina'); if (pgE && window.dfFluir) setTimeout(() => dfFluir(pgE), 60); }
  edCampo = null; $('#editor').classList.add('oculto'); vaciar();
}
$('#ed-listo').onclick = cerrarEditor;
$('#ed-texto').addEventListener('input', e => { if (edCampo) { if (/:(tx|pie|lz)\d/.test(edCampo.dataset.k)) { edCampo.value = e.target.value; guardar(edCampo.dataset.k, edCampo.value); } else guardar(edCampo.dataset.k, e.target.value); } });

/* barra */
$('#b-sig').onclick = siguiente; $('#b-ant').onclick = anterior;
$('#b-escribir').onclick = () => ponerModo(false);
$('#b-decorar').onclick = () => {   // abre las decoraciones y deja mover lo que hay en la hoja
  ponerModo(true);
  if (window.JDECO) { if (fuente !== JDECO) grupo = 0; fuente = JDECO; pintarBandeja(); $('#bandeja').classList.remove('oculto'); }
  if (!window._avisoDeco) { window._avisoDeco = 1; aviso('Toca lo que pongas para moverlo o agrandarlo', 2800); }
};
$('#b-texto').onclick = async () => { if (!window.efTexto) return; const r = await efTexto.componer(); if (r) agregarItem(Object.assign({ t: 'x', w: 300 }, r)); };
$('#b-indice').onclick = () => irA(IR.indice);
$('#b-foto').onclick = async () => {
  const f = await elegirFoto(); if (!f) return;
  const m = window.efElegirMarco ? await efElegirMarco(await fotoURL(f.id), 'polaroid') : null;   // escoge el marco de una vez
  agregarItem({ t: 'f', n: f.id, w: f.ar > 1 ? 250 : 190, m: m || 'polaroid' });
};
let grupo = 0, fuente = STK;
const MIS = ['⭐ Mis stickers', null];   // los que cada quien sube (se guardan en este aparato)
const gruposDe = () => fuente === STK && window.MIS_STK ? [MIS, ...STK] : fuente;
async function pintarMios() {
  const l = await MIS_STK.listar();
  $('#band-lista').innerHTML = `<button class="mis-subir" data-subir="1"><b>+</b><span>Subir mis stickers</span></button>` +
    (l.length ? l.map(x => `<button class="mio" data-n="u:${x.id}" data-ar="${x.ar}"><img alt="" data-u="${x.id}"><i data-quitar="${x.id}" title="Quitar">×</i></button>`).join('')
      : '<p class="mis-ayuda">Sube aquí tus stickers en PNG o en un ZIP.</p>');
  $('#band-lista').querySelectorAll('img[data-u]').forEach(i => MIS_STK.url(i.dataset.u).then(u => { i.src = u; }));
}
function pintarBandeja() {
  const G = gruposDe(); if (grupo >= G.length) grupo = 0;
  $('#band-grupos').innerHTML = G.map(([g], i) => `<button data-g="${i}" class="${i === grupo ? 'activo' : ''}">${g}</button>`).join('');
  if (G[grupo] === MIS) { pintarMios(); return; }
  $('#band-lista').innerHTML = G[grupo][1].map(([n, ar]) => `<button data-n="${n}" data-ar="${ar}"><img src="/journal/stk/${n}_t.webp" alt="" loading="lazy"></button>`).join('');
}
$('#b-fondo').onclick = () => {
  const el = paginaActiva(); if (!el || !window.EF_FONDOS) return;
  const p = P[+el.dataset.idx];
  if (['portada', 'lamina', 'final'].includes(p.tipo)) { aviso('Pasa a una hoja para ponerle fondo'); return; }
  EF_FONDOS.abrir(val(p.id + ':fondo'), id => { guardar(p.id + ':fondo', id); mostrar(); });
};
$('#b-stickers').onclick = () => { if (fuente !== STK) { fuente = STK; grupo = 0; } pintarBandeja(); $('#bandeja').classList.toggle('oculto'); };
$('#band-cerrar').onclick = () => $('#bandeja').classList.add('oculto');
$('#band-grupos').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { grupo = +b.dataset.g; pintarBandeja(); } };
$('#band-lista').onclick = async e => {
  if (e.target.closest('[data-subir]')) {
    const n = await MIS_STK.subir(t => aviso(t, 4000));
    if (n) aviso(n === 1 ? '¡Tu sticker está listo!' : `¡${n} stickers listos para usar!`, 3000);
    pintarMios(); return;
  }
  const q = e.target.closest('[data-quitar]');
  if (q) { if (confirm('¿Quitar este sticker de tu colección? Donde ya lo pegaste se queda.')) { await MIS_STK.quitar(q.dataset.quitar).catch(() => { }); pintarMios(); } return; }
  const b = e.target.closest('[data-n]'); if (!b) return; const ar = +b.dataset.ar;
  if (b.dataset.n.startsWith('u:')) { agregarItem({ t: 's', n: b.dataset.n, w: ar > 2.5 ? 240 : ar > 1.5 ? 190 : 140 }); $('#bandeja').classList.add('oculto'); return; }
  agregarItem({ t: 's', n: b.dataset.n, w: b.dataset.n.startsWith('dc-fon') ? 430 : b.dataset.n.startsWith('dc-mar') ? 230 : b.dataset.n.startsWith('dc-clip') ? (ar > 3 ? 210 : 110) : b.dataset.n.startsWith('dc-') ? (ar > 4 ? 320 : ar > 1.6 ? 240 : 170) : ar > 3 ? 280 : ar > 1.6 ? 200 : b.dataset.n.startsWith('rosa') ? 190 : 110 });
  $('#bandeja').classList.add('oculto');
};

/* más: copia y pantalla de inicio */
$('#b-mas').onclick = () => $('#menu-mas').classList.remove('oculto');
$('#mm-cerrar').onclick = () => $('#menu-mas').classList.add('oculto');
$('#menu-mas').onclick = e => { if (e.target.id === 'menu-mas') $('#menu-mas').classList.add('oculto'); };
async function armarCopia() {
  const fotos = {};
  if (DB) await new Promise(ok => {
    const cur = DB.transaction('fotos').objectStore('fotos').openCursor(); const lect = [];
    cur.onsuccess = () => { const c = cur.result; if (c) { const k = c.key; lect.push(new Promise(r => { const fr = new FileReader(); fr.onload = () => { fotos[k] = fr.result; r(); }; fr.readAsDataURL(c.value); })); c.continue(); } else Promise.all(lect).then(ok); };
    cur.onerror = ok;
  });
  const misStk = window.MIS_STK ? await MIS_STK.exportar().catch(() => []) : [];
  return { app: 'ella-diario-2027', fecha: new Date().toISOString(), kv: KV, fotos, misStk };
}
async function aplicarCopia(d) {
  const t = DB.transaction(['kv', 'fotos'], 'readwrite'); t.objectStore('kv').clear(); t.objectStore('fotos').clear();
  const blobs = {}; for (const k in d.fotos) blobs[k] = await (await fetch(d.fotos[k])).blob();
  const t2 = DB.transaction(['kv', 'fotos'], 'readwrite');
  for (const k in d.kv) t2.objectStore('kv').put(d.kv[k], k);
  for (const k in blobs) t2.objectStore('fotos').put(blobs[k], k);
  await new Promise(ok => { t2.oncomplete = ok; });
  if (d.misStk && window.MIS_STK) await MIS_STK.importarDatos(d.misStk);
  for (const k in KV) delete KV[k]; Object.assign(KV, d.kv); for (const k in URLS) delete URLS[k];
  mostrar();
}
$('#mm-copia').onclick = async () => {
  vaciar(); aviso('Preparando tu copia…');
  const blob = new Blob([JSON.stringify(await armarCopia())], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); const h = new Date();
  a.download = `mi-diario-2027-copia-${h.getFullYear()}-${h.getMonth() + 1}-${h.getDate()}.json`; document.body.appendChild(a); a.click(); a.remove();
  aviso('¡Copia guardada en tus descargas!'); $('#menu-mas').classList.add('oculto');
};
$('#mm-recuperar').onclick = () => { const i = $('#in-copia'); i.value = ''; i.click(); };
$('#in-copia').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (d.app !== 'ella-diario-2027') throw new Error('archivo');
    if (!confirm('Esto reemplaza lo que tienes ahora en este aparato por lo que hay en la copia. ¿Seguimos?')) return;
    await aplicarCopia(d); aviso('¡Tu diario está de vuelta!'); $('#menu-mas').classList.add('oculto');
  } catch (err) { aviso('Ese archivo no es una copia de tu diario'); }
};

/* pasar a otro aparato con un código (la copia vive 15 minutos en el servidor y se borra al recibirla) */
async function comprimir(txt) {
  if (!window.CompressionStream) return new Blob([txt]);
  return await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
async function descomprimir(buf) {
  const u = new Uint8Array(buf);
  if (u[0] === 0x1f && u[1] === 0x8b) return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return new TextDecoder().decode(u);
}
function ventanaPase(html) {
  let v = $('#pase'); if (!v) { v = document.createElement('div'); v.id = 'pase'; document.body.appendChild(v); v.onclick = e => { if (e.target === v) v.remove(); }; }
  v.innerHTML = `<div class="pase-caja">${html}</div>`; return v;
}
$('#mm-pasar').onclick = async () => {
  vaciar(); $('#menu-mas').classList.add('oculto');
  const v = ventanaPase('<h3>Pasar a otro aparato</h3><p>Preparando tu diario…</p>');
  try {
    const cuerpo = await comprimir(JSON.stringify(await armarCopia()));
    if (cuerpo.size > 19.5 * 1024 * 1024) { ventanaPase('<h3>Es muy grande</h3><p>Tu diario tiene muchas fotos para pasarlo con código. Usa «Guardar una copia» y mándate el archivo.</p><button class="pase-btn" data-cerrar>Entendido</button>'); }
    else {
      const r = await fetch('/api/pase?app=diario', { method: 'POST', body: cuerpo, headers: { 'Content-Type': 'application/octet-stream' } });
      const j = await r.json(); if (!r.ok) throw new Error(j.error || 'error');
      ventanaPase(`<h3>Tu código</h3><div class="pase-codigo">${j.codigo.slice(0, 3)} ${j.codigo.slice(3)}</div>
        <p>En tu otro aparato abre tu diario, toca <b>Más → Recibir de otro aparato</b> y escribe este código.</p>
        <p class="pase-nota">Sirve por 15 minutos y una sola vez. Después se borra solo.</p><button class="pase-btn" data-cerrar>Listo</button>`);
    }
  } catch (err) { ventanaPase('<h3>No se pudo</h3><p>Revisa que tengas internet e inténtalo otra vez.</p><button class="pase-btn" data-cerrar>Cerrar</button>'); }
  const c = $('#pase [data-cerrar]'); if (c) c.onclick = () => $('#pase').remove();
};
$('#mm-recibir').onclick = () => {
  $('#menu-mas').classList.add('oculto');
  ventanaPase(`<h3>Recibir de otro aparato</h3><p>Escribe el código que te salió en el otro aparato.</p>
    <input id="pase-in" class="pase-in" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="ABC 123">
    <p class="pase-nota">Lo que tienes en este aparato se cambia por lo que viene del otro.</p>
    <div class="pase-fila"><button class="pase-btn sec" data-cerrar>Cancelar</button><button class="pase-btn" id="pase-ok">Recibir</button></div>`);
  $('#pase [data-cerrar]').onclick = () => $('#pase').remove();
  const inp = $('#pase-in'); setTimeout(() => inp.focus(), 50);
  $('#pase-ok').onclick = async () => {
    const cod = inp.value.replace(/[^a-z0-9]/gi, '').toUpperCase(); if (cod.length !== 6) { aviso('El código tiene 6 letras y números'); return; }
    $('#pase-ok').disabled = true; $('#pase-ok').textContent = 'Recibiendo…';
    try {
      const r = await fetch('/api/pase/' + cod + '?app=diario');
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'error'); }
      const d = JSON.parse(await descomprimir(await r.arrayBuffer())); if (d.app !== 'ella-diario-2027') throw new Error('Ese código no es de un diario');
      await aplicarCopia(d); $('#pase').remove(); aviso('¡Listo! Ya tienes aquí tu diario', 3200);
    } catch (err) { $('#pase-ok').disabled = false; $('#pase-ok').textContent = 'Recibir'; aviso(err.message && err.message !== 'error' ? err.message : 'No se pudo. Revisa el código y tu internet', 3200); }
  };
  inp.onkeydown = e => { if (e.key === 'Enter') $('#pase-ok').click(); };
};
let promptInstalar = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalar = e; });
$('#mm-instalar').onclick = () => {
  if (promptInstalar) { promptInstalar.prompt(); promptInstalar = null; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  aviso(ios ? 'En Safari toca Compartir ⬆ y luego «Agregar a inicio»' : 'En el menú del navegador elige «Instalar» o «Agregar a pantalla de inicio»', 6000);
};

function aviso(t, ms = 2400) { const a = $('#aviso'); a.textContent = t; a.classList.remove('oculto'); clearTimeout(ultimoAviso); ultimoAviso = setTimeout(() => a.classList.add('oculto'), ms); }

/* ================= empezar ================= */
let tRes = null;
window.addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(() => { const antes = doble; medir(); if (antes !== doble || true) mostrar(); }, 150); });
(async () => {
  try { DB = await abrirDB(); await cargarKV(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); }
  catch (e) { aviso('Este navegador no deja guardar. Abre el journal en Safari o Chrome normal.', 6000); }
  try { cur = +localStorage.getItem('ed-pagina') || 0; } catch (e) { cur = 0; }
  if (window.LLAVE && !LLAVE.abierto && cur > LLAVE.limite()) cur = 0;
  if (window.CANDADO_LIBRO) cur = CANDADO_LIBRO.inicio(cur);   // siempre empieza cerrado, en la portada
  medir(); mostrar();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/diario/sw.js', { scope: '/diario/' }).catch(() => {});
})();
window.EJ = { P, IR, irA, KV, cur: () => cur };
})();
