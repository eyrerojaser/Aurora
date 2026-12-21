/* Nació la Reina · Mi Journal de Amor Propio 2027 — mini app para escribir, decorar con stickers y fotos, y pasar las hojas */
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
    const r = indexedDB.open('ella-journal-2027', 1);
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
const ABRE_2028 = new Date(2028, 0, 1).getTime();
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
const SEMANAS = [];
{
  let l = new Date(2026, 11, 28); const fin = new Date(2027, 11, 27); let n = 0;
  while (l <= fin) {
    const j = new Date(l); j.setDate(j.getDate() + 3);
    SEMANAS.push({ n: ++n, lunes: new Date(l), mes: j.getFullYear() === 2026 ? 0 : j.getMonth() });
    l.setDate(l.getDate() + 7);
  }
}
const P = [];
const add = (tipo, o = {}) => { const p = Object.assign({ tipo }, o); p.id = [tipo, o.m, o.s && o.s.n, o.n].filter(v => v !== undefined).join('-'); P.push(p); return p; };
add('portada'); add('bienvenida');
add('pertenece'); add('mianio');
add('indice'); add('calendario');
add('vision', { n: 1 }); add('vision', { n: 2 });
add('pasaporte'); add('lecturas');
const IR = {};
for (let m = 0; m < 12; m++) {
  IR['mes' + m] = P.length;
  add('lamina', { m }); add('carta', { m }); add('experiencia', { m }); add('lovivi', { m });
  SEMANAS.filter(s => s.mes === m).forEach(s => { IR['sem' + s.n] = P.length; add('semA', { s, m }); add('semB', { s, m }); });
  add('fotos', { m }); add('collage', { m }); add('cierre', { m }); add('queridayo', { m });
}
IR.resumen = P.length; add('resumen'); add('carta2028'); IR.notas = P.length; add('notas', { n: 1 }); add('final');
IR.indice = 4; IR.vision = 6; IR.pasaporte = 8; IR.lecturas = 9;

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
const semDe = d => { for (const s of SEMANAS) { const f = new Date(s.lunes); f.setDate(f.getDate() + 7); if (d >= s.lunes && d < f) return s; } return SEMANAS[SEMANAS.length - 1]; };

/* ---------- cada tipo de página ---------- */
const R = {
  portada: () => `<div class="portada"><div class="pt-marco"></div><span class="pt-esq e1">✦</span><span class="pt-esq e2">✦</span><span class="pt-esq e3">✦</span><span class="pt-esq e4">✦</span>
    <div class="pt-sup">MI JOURNAL DE AMOR PROPIO</div>
    <div class="pt-ovalo"><img src="/journal/img/portada-ramo.webp" alt=""><div class="pt-anio">2027</div></div>
    <div class="gv">Nació la Reina</div><div class="frase">Un año para quererte, cuidarte y florecer</div>${linea('pertenece:nombre', 'Toca y escribe tu nombre', 'Mi nombre').replace('class="campo"', 'class="campo firma"')}${window.CANDADO_LIBRO ? CANDADO_LIBRO.portadaExtra() : ''}</div>`,
  bienvenida: () => `<div class="pg"><div class="sup">Bienvenida</div><div class="tit">Querida amiga,</div>
    <p class="carta-txt">Este journal es tu rincón. Un lugar para escribir lo que sientes, guardar tus momentos bonitos y recordarte cada semana que tú también importas. No tienes que llenarlo perfecto ni todos los días. Solo vuelve a él cuando necesites encontrarte.</p>
    <div class="eti" style="margin-top:6px">Cómo usarlo</div>
    ${[['✏️', 'Escribe', 'Toca cualquier línea y escribe. Todo se guarda solito.'], ['🌸', 'Decora', 'Con «Stickers» y «Foto» pon lo que quieras. En «Decorar» los mueves, los agrandas y los giras.'],
       ['📖', 'Pasa las hojas', 'Desliza el dedo o usa las flechas. Las pestañas te llevan a cada mes.'], ['💾', 'Cuídalo', 'En «Más» guarda una copia de vez en cuando.']]
      .map(([i, t, d]) => `<div class="paso"><span style="font-size:20px">${i}</span><div><b style="font-weight:600;color:var(--osc)">${t}</b><br>${d}</div></div>`).join('')}
    <div style="margin-top:auto" class="firma-eyre">Con amor, E.R.</div></div>`,
  pertenece: p => `<div class="pg cen" style="align-items:center"><img src="/journal/img/ramo-0.webp" style="width:330px;margin-top:6px" alt="">
    <div class="sup" style="margin-top:6px">Este journal pertenece a</div>${linea(p.id + ':nombre', 'tu nombre', 'Mi nombre', "font-family:GV;font-size:38px;height:58px;--lh:58px;text-align:center;color:var(--ciruela);width:380px")}
    <div class="eti" style="margin-top:26px">Empecé a escribirlo el</div>${linea(p.id + ':inicio', '', 'Empecé a escribirlo el', 'width:260px;text-align:center')}
    <div class="eti" style="margin-top:20px">Mi palabra del año</div>${linea(p.id + ':palabra', '', 'Mi palabra del año', 'width:260px;text-align:center')}
    <div class="sub" style="margin-top:auto;font-size:15px">«Que este año florezcas a tu ritmo»</div></div>`,
  mianio: p => `<div class="pg"><div class="sup">Mi año</div><div class="tit">Mi 2027</div>
    <div class="eti">Cómo quiero sentirme este año</div>${campo(p.id + ':sentir', '', 'Cómo quiero sentirme este año')}
    <div class="eti">Lo que quiero vivir</div>${campo(p.id + ':vivir', '', 'Lo que quiero vivir')}
    <div class="eti">Lo que suelto para empezar ligera</div>${campo(p.id + ':suelto', '', 'Lo que suelto para empezar ligera')}</div>`,
  indice: () => `<div class="pg"><div class="tit cen" style="font-size:54px">Mi 2027</div><div class="sup cen">Toca un mes para ir a él</div>
    <div class="meses-bot">${MESES.map((n, m) => `<button data-ir="${IR['mes' + m]}" style="background:${TABCOL[m]}">${Cap(n)}</button>`).join('')}</div>
    <div class="sup cen" style="margin-top:22px">También</div>
    ${[['Mi vision board', IR.vision], ['Pasaporte de autocuidado', IR.pasaporte], ['Mis lecturas', IR.lecturas], ['Mi 2027 en resumen', IR.resumen], ['Mis notas', IR.notas]]
      .map(([t, i]) => `<button class="extra-bot" data-ir="${i}">${t}</button>`).join('')}</div>`,
  calendario: () => `<div class="pg"><div class="sup cen">Toca un día para ir a su semana</div>
    <div class="cal-anio">${MESES.map((n, m) => {
      const pri = new Date(2027, m, 1), nd = new Date(2027, m + 1, 0).getDate();
      let g = 'LMMJVSD'.split('').map(d => `<b>${d}</b>`).join(''); for (let i = 0; i < (pri.getDay() + 6) % 7; i++) g += '<i></i>';
      for (let d = 1; d <= nd; d++) g += `<span data-ir="${IR['sem' + semDe(new Date(2027, m, d)).n]}">${d}</span>`;
      return `<div class="cal-m"><h4>${Cap(n)}</h4><div class="cal-g">${g}</div></div>`;
    }).join('')}</div></div>`,
  vision: p => `<div class="pg"><div class="sup">Mis sueños</div><div class="tit">Mi vision board${p.n === 2 ? ' · 2' : ''}</div>
    <div class="sub">Pega aquí fotos, frases y stickers de todo lo que sueñas para este año.</div><div class="lienzo">Toca «Stickers» o «Foto» para empezar a llenarla</div></div>`,
  pasaporte: p => `<div class="pg"><div class="sup">Tiempo para mí</div><div class="tit">Mi pasaporte de autocuidado</div>
    <div class="sub">Cada vez que vivas uno, toca el sello y escribe la fecha. ¿Cuántos llenarás este año?</div>
    <div class="sellos">${D.SELLOS.map((s, k) => `<div class="sello"><button data-sello="${p.id}:s${k}">${esc(s)}</button>${linea(p.id + ':f' + k, 'fecha', s)}</div>`).join('')}</div></div>`,
  lecturas: p => `<div class="pg"><div class="sup">Tiempo para mí</div><div class="tit">Mis lecturas del año</div>
    <div class="sub" style="margin-bottom:8px">Leer es regalarte un viaje sin salir de casa. Meta: un libro al mes.</div>
    <div class="libro-fila libro-cab"><span></span><span>Libro</span><span>Lo que me enseñó</span></div>
    ${MESES.map((n, m) => `<div class="libro-fila"><span class="ms">${n.slice(0, 3).toUpperCase()}</span>${linea(p.id + ':l' + m, '', 'Libro de ' + n)}${linea(p.id + ':d' + m, '', 'Lo que me enseñó')}</div>`).join('')}</div>`,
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
  carta: p => `<div class="pg"><div class="sup">${MESES[p.m]} 2027</div><div class="tit">Querida amiga,</div><div class="mini-cal">${miniCal(p.m)}</div>
    <p class="carta-txt" style="margin-top:84px">${esc(D.CARTAS_EYRE[p.m])}</p><div class="firma-eyre">Con amor ✿</div>
    <div class="caja-oro" style="margin-top:auto"><div class="fila"><span class="lbl" style="font:500 10px Pop;letter-spacing:1.4px;color:var(--oroT)">MI PALABRA DEL MES</span>${linea(p.id + ':palabra', '', 'Mi palabra del mes')}</div>
    <div class="fila" style="margin-top:6px"><span class="lbl">Este mes me regalo tiempo para:</span>${linea(p.id + ':tiempo', '', 'Este mes me regalo tiempo para')}</div></div></div>`,
  experiencia: p => { const [tit, porque, pasos, nec] = D.EXPERIENCIAS[p.m]; return `<div class="pg"><div class="sup">Experiencia de ${MESES[p.m]}</div><div class="tit">${esc(tit)}</div>
    <div class="sub">${esc(porque)}</div><div class="eti" style="margin-top:16px">Paso a paso</div>
    ${pasos.map((t, k) => `<div class="paso">${chk(p.id + ':p' + k)}<span>${esc(t)}</span></div>`).join('')}
    <div class="eti">Lo que necesito</div><div class="chips">${nec.map(n => `<span class="chip">${esc(n)}</span>`).join('')}</div>
    <div class="fila" style="margin-top:14px"><span class="lbl">La viví el día</span>${linea(p.id + ':fecha', '', 'La viví el día')}</div>
    <div class="eti">Mis notas</div>${campo(p.id + ':notas', '', 'Mis notas')}</div>`; },
  lovivi: p => {
    const [tit, , , , e] = D.EXPERIENCIAS[p.m]; const k = p.id + ':'; let h = '';
    if (e === 'beso') h = `<div class="eti">Mi carta de amor para mí</div>${campo(k + 'carta', 'Querida yo…', 'Mi carta de amor para mí')}${marco(k + 'foto', 'Pon aquí una foto tuya o un sticker de beso', 'height:170px;margin-top:10px')}`;
    else if (e === 'flor') h = `${marco(k + 'foto', 'Foto de la flor o la hoja que encontraste', 'height:280px')}<div class="fila" style="margin-top:10px"><span class="lbl">La encontré en</span>${linea(k + 'lugar', '', 'La encontré en')}</div><div class="eti">Cómo me sentí</div>${campo(k + 'sentir', '', 'Cómo me sentí')}`;
    else if (e === 'antes') h = `<div style="display:flex;gap:16px;flex:1;min-height:0"><div style="flex:1;display:flex;flex-direction:column"><div class="eti">Antes me sentía</div>${campo(k + 'antes', '', 'Antes me sentía')}</div><div style="flex:1;display:flex;flex-direction:column"><div class="eti">Después me sentí</div>${campo(k + 'despues', '', 'Después me sentí')}</div></div>${marco(k + 'foto', 'Una foto de lo que hiciste en esas horas', 'height:200px;margin-top:10px')}`;
    else if (e === 'playlist') h = `<div class="eti">Mi playlist de poder</div>${[...Array(10)].map((_, i) => `<div class="fila"><span class="lbl" style="font:500 11px/var(--lh) Pop;color:var(--oroT);width:18px">${i + 1}</span>${linea(k + 'c' + i, 'canción', 'Canción ' + (i + 1))}</div>`).join('')}<div class="eti">Cómo me sentí bailando</div>${campo(k + 'sentir', '', 'Cómo me sentí bailando')}`;
    else if (e === 'siete') h = `<div class="eti">Un día, una flor</div><div style="display:flex;justify-content:space-between;margin:8px 0 14px">${[...Array(7)].map((_, i) => `<div style="text-align:center;font:500 10px Pop;color:var(--oroT)"><button data-chk="${k}d${i}" class="flor-b">✿</button><div style="margin-top:4px">DÍA ${i + 1}</div></div>`).join('')}</div><div class="eti">Mi movimiento fue</div>${linea(k + 'mov', '', 'Mi movimiento fue')}<div class="eti">Cómo se siente mi cuerpo ahora</div>${campo(k + 'cuerpo', '', 'Cómo se siente mi cuerpo ahora')}`;
    else if (e === 'certificado') h = `<div class="caja-oro cen" style="padding:22px 30px;border:1.5px solid var(--oro)"><div class="sup" style="font-size:12px;letter-spacing:4px">Certificado de logro</div><div class="sub" style="margin-top:12px;color:var(--txt)">Este certificado se otorga a</div>${linea(k + 'nombre', '', 'Se otorga a', 'text-align:center;font-family:GV;font-size:28px;height:44px;--lh:44px')}<div class="sub" style="margin-top:10px;color:var(--txt)">por haber logrado</div>${campo(k + 'logro', '', 'Por haber logrado').replace('<textarea', '<textarea style="height:75px;flex:none;text-align:center"')}<div class="firma-eyre" style="font-size:24px;margin-top:10px">Firmado con orgullo por mí misma</div></div>${marco(k + 'foto', 'Una foto de tu celebración', 'flex:1;margin-top:14px')}`;
    else if (e === 'salud') h = `<div class="fila"><span class="lbl">Mi cita es el</span>${linea(k + 'cita', '', 'Mi cita es el')}</div><div class="eti">Mis preguntas para el doctor</div>${campo(k + 'preg', '', 'Mis preguntas')}<div class="eti">Lo que me dijeron</div>${campo(k + 'resp', '', 'Lo que me dijeron')}<div class="fila" style="margin-top:8px"><span class="lbl">Mi premio fue</span>${linea(k + 'premio', '', 'Mi premio fue')}</div>`;
    else if (e === 'tiras') h = `<div class="sub" style="margin-bottom:6px">Cada día escribe algo que agradeces. En diciembre vuelve a leerlas.</div>${[...Array(14)].map((_, i) => `<div class="fila" style="background:${i % 2 ? '#fff' : 'var(--rosa3)'};border-radius:10px;padding:2px 12px;margin-top:4px"><span class="lbl" style="font-family:GV;font-size:19px;color:var(--ciruela)">Gracias por</span>${linea(k + 't' + i, '', 'Gracias por')}</div>`).join('')}`;
    else if (e === 'soltar') h = `<div class="eti">Hoy suelto</div>${campo(k + 'suelto', '', 'Hoy suelto')}<div class="eti">Brindo por todo lo que florecí</div>${campo(k + 'brindo', '', 'Brindo por')}${marco(k + 'foto', 'Una foto de tu cena especial', 'height:170px;margin-top:10px')}`;
    else h = `${marco(k + 'foto', 'Toca aquí para poner la foto de este momento', 'height:300px')}<div class="eti">Cómo me sentí</div>${campo(k + 'sentir', '', 'Cómo me sentí')}`;
    return `<div class="pg"><div class="sup">${esc(tit)}</div><div class="tit">Lo viví</div>${h}</div>`;
  },
  semA: p => semana(p, [0, 1, 2, 3], true),
  semB: p => semana(p, [4, 5, 6], false),
  fotos: p => `<div class="pg"><div class="sup">${MESES[p.m]} en fotos</div><div class="tit">Mis hábitos en fotos</div>
    <div class="sub">Fotos de los momentos en que te cuidaste: tu caminata, tu libro, tu café, tu clase…</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:26px 28px;flex:1;padding:22px 8px 6px">${D.HABITOS_FOTO.map((t, k) => `<div class="polaroid" style="transform:rotate(${[-2, 2, 1.5, -1.5, -1, 2][k]}deg)">${marco(p.id + ':f' + k, 'Toca para poner tu foto')}<div class="pie">${esc(t)}</div></div>`).join('')}</div></div>`,
  collage: p => `<div class="pg"><div class="sup">Mi collage de ${MESES[p.m]}</div><div class="tit">Así fue mi mes</div><div class="lienzo">Llena esta página con tus fotos y stickers del mes</div></div>`,
  cierre: p => { const nd = new Date(2027, p.m + 1, 0).getDate(); return `<div class="pg"><div class="sup">Cierre de ${MESES[p.m]}</div><div class="tit">Cómo me sentí</div>
    <div class="animos">${ANIMOS.map(([n, c]) => `<span class="animo"><i style="background:${c}"></i>${n}</span>`).join('')}</div>
    <div class="sub cen" style="color:var(--suave)">Toca cada día para elegir cómo te sentiste.</div>
    <div class="dias-mes">${[...Array(nd)].map((_, d) => `<button class="dm" data-animo="${p.id}:d${d}">${d + 1}</button>`).join('')}</div>
    <div class="eti">Lo que aprendí este mes</div>${campo(p.id + ':aprendi', '', 'Lo que aprendí este mes')}
    <div class="eti">Me celebro por</div>${campo(p.id + ':celebro', '', 'Me celebro por')}
    <div class="eti">El mes que viene quiero</div>${campo(p.id + ':quiero', '', 'El mes que viene quiero')}</div>`; },
  queridayo: p => `<div class="pg"><div class="sup">Cierre de ${MESES[p.m]}</div><div class="tit">Querida yo</div>
    <div class="sub" style="margin-bottom:6px">${esc(D.CARTAS_MES[p.m])}</div>${campo(p.id + ':carta', '', D.CARTAS_MES[p.m])}
    <div style="display:flex;gap:18px;align-items:flex-end;margin-top:14px"><div style="flex:1;display:flex;flex-direction:column;height:150px"><div class="eti">Un momento valiente de este mes</div>${campo(p.id + ':valiente', '', 'Un momento valiente de este mes')}</div>
    <div style="text-align:center"><div class="frasco">${[...Array(24)].map((_, i) => `<button data-chk="${p.id}:v${i}"></button>`).join('')}</div>
    <div class="sub" style="font-size:11px;margin-top:5px">Mi frasco de valentía</div></div></div></div>`,
  resumen: p => `<div class="pg"><div class="sup">Mi 2027 en resumen</div><div class="tit">Todo lo que florecí</div>${campo(p.id + ':florecí', '', 'Todo lo que florecí')}
    <div class="eti">Mis palabras del año</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:4px">${MESES.map((n, m) => `<div class="caja cen" style="padding:7px 4px"><div style="font:600 11px Lora;color:var(--ciruela)">${Cap(n)}</div><div style="font-style:italic;font-size:12.5px;min-height:18px">${esc(val('carta-' + m + ':palabra'))}</div></div>`).join('')}</div>
    <div class="eti cen" style="margin-top:16px">Mi palabra para 2028</div>${linea(p.id + ':palabra', '', 'Mi palabra para 2028', 'text-align:center;width:300px;align-self:center')}
    ${window.EF_MIANIO && EF_MIANIO.disponible() ? '<button class="ma-abrir" data-mianio style="align-self:center;margin-top:16px">✨ Ver mi año en resumen</button>' : ''}</div>`,
  carta2028: p => {   // 💌 se puede sellar y queda cerrada hasta el 1 de enero de 2028
    const sellada = val(p.id + ':sellada'), ya = Date.now() >= ABRE_2028, abierta = val(p.id + ':abierta');
    const cab = `<div class="sup">Para el año que viene</div><div class="tit">Querida yo de 2028</div>`;
    if (sellada && !(ya && abierta)) {
      const dias = Math.max(1, Math.ceil((ABRE_2028 - Date.now()) / 864e5));
      return `<div class="pg">${cab}<div class="sobre28"><div class="sb-sobre"><div class="sb-tapa"></div><div class="sb-sello">👑</div></div>
        ${ya ? `<div class="sb-tx"><b>¡Llegó el día!</b><br>Tu carta te está esperando.</div><button class="sb-btn" data-carta="abrir">💌 Abrir mi carta</button>`
             : `<div class="sb-tx">Tu carta está sellada.<br>Se abre el <b>1 de enero de 2028</b>.</div><div class="sb-dias">Faltan <b>${dias}</b> ${dias === 1 ? 'día' : 'días'}</div><button class="sb-rom" data-carta="romper">¿La sellaste por error? Abrirla ahora</button>`}</div></div>`;
    }
    return `<div class="pg">${cab}${campo(p.id + ':carta', 'Querida yo…', 'Querida yo de 2028')}<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">${sellada ? '<span></span>' : '<button class="sb-btn chico" data-carta="sellar">💌 Sellar hasta 2028</button>'}<div class="firma-eyre" style="font-size:30px">Con amor, yo</div></div></div>`;
  },
  notas: p => `<div class="pg"><div class="sup">Notas</div><div class="tit">Mis notas</div>${campo(p.id + ':t', '', 'Mis notas')}</div>`,
  final: () => `<div class="pg cen" style="align-items:center;justify-content:center"><img src="/journal/img/ramo-9.webp" style="width:380px" alt="">
    <div class="tit" style="font-size:46px;margin-top:10px">Gracias por florecer conmigo</div>
    <p class="carta-txt" style="max-width:420px">Este año te elegiste muchas veces. Ojalá cada página te recuerde lo valiosa que eres y todo lo que todavía está por florecer en ti.</p>
    <div class="firma-eyre">E.R.</div><div class="sup" style="margin-top:20px">naciolareina.com</div></div>`,
};

function semana(p, dias, primera) {
  const s = p.s, k = p.id + ':';
  const dom = new Date(s.lunes); dom.setDate(dom.getDate() + 6);
  const rango = s.lunes.getMonth() === dom.getMonth() ? `${s.lunes.getDate()} al ${dom.getDate()} de ${MESES[dom.getMonth()]}` : `${fecha(s.lunes)} al ${fecha(dom)}`;
  const bloques = dias.map(i => {
    const d = new Date(s.lunes); d.setDate(d.getDate() + i);
    const mom = i === 1 || i === 3 || i === 5;
    const texto = mom ? D.MOMENTOS[((s.n - 1) * 3 + Math.floor(i / 2)) % D.MOMENTOS.length] : D.PREGUNTAS[((s.n - 1) * 4 + [0, 0, 1, 1, 2, 2, 3][i]) % D.PREGUNTAS.length];
    const kd = 'sem-' + s.n + ':d' + i;
    return `<div class="dia"><div class="dia-cab"><span class="dn">${DIAS[d.getDay()]}</span><span class="df">${fecha(d)}</span>
      <span class="caras" data-cara="${kd}a">${[0, 1, 2, 3, 4].map(c => `<button class="cara-b" data-v="${c}" aria-label="${ANIMOS[c][0]}">${caraSVG(c)}</button>`).join('')}</span></div>
      <div class="dia-cuerpo"><div class="preg">${mom ? `<span class="momento">MI MOMENTO</span>${chk(kd + 'm')}` : '<span style="color:var(--rosa)">✿</span>'}<span>${esc(texto)}</span></div>${campo(kd + 't', '', texto)}</div></div>`;
  }).join('');
  if (primera) return `<div class="pg"><div class="sem-cab"><div style="width:230px"><div class="sup">Semana ${s.n}</div><div style="font:600 17px Lora;color:var(--osc);margin-top:4px">${Cap(rango)}</div></div>
    <div class="afirm"><div class="eti">Afirmación de la semana</div>«${esc(D.AFIRM[(s.n - 1) % D.AFIRM.length])}»</div></div>
    <div class="fila" style="margin-top:8px"><span class="lbl">☀ Esta semana me regalo tiempo para</span>${linea('sem-' + s.n + ':regalo', '', 'Esta semana me regalo tiempo para')}</div>${bloques}</div>`;
  return `<div class="pg">${bloques}<div class="mi-semana"><div style="display:flex;align-items:center;gap:14px"><span class="gvt">Mi semana</span>
    <div class="tiempos"><span style="font:500 9px Pop;letter-spacing:1px;color:var(--oroT)">ME DI TIEMPO PARA:</span>${['descansar', 'moverme', 'leer', 'consentirme', 'disfrutar'].map(t => `<label>${chk('sem-' + s.n + ':t-' + t)}${t}</label>`).join('')}</div></div>
    <div style="display:flex;gap:14px;margin-top:6px;height:150px"><div style="flex:1;display:flex;flex-direction:column"><div class="eti" style="margin-top:0">Esta semana agradezco</div>${campo('sem-' + s.n + ':gracias', '', 'Esta semana agradezco')}</div>
    ${marco('sem-' + s.n + ':foto', 'La foto de tu momento favorito', 'width:200px')}</div></div></div>`;
}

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
    capa.appendChild(d);
  });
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
  try { localStorage.setItem('ej-pagina', cur); } catch (e) {}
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
  const ca = t.closest('[data-carta]');
  if (ca) { const pid = P[+ca.closest('.pagina').dataset.idx].id, acc = ca.dataset.carta;
    if (acc === 'sellar') { if (!String(val(pid + ':carta')).trim()) return aviso('Primero escríbele algo a tu yo de 2028 💗');
      if (!confirm('¿Sellar tu carta? No la podrás leer hasta el 1 de enero de 2028.')) return; guardar(pid + ':sellada', new Date().toISOString()); aviso('💌 Carta sellada. Nos vemos en 2028'); }
    else if (acc === 'romper') { if (!confirm('¿Seguro que quieres abrirla antes de tiempo?')) return; guardar(pid + ':sellada', ''); }
    else if (acc === 'abrir') guardar(pid + ':abierta', true);
    return mostrar(); }
  const mf = t.closest('[data-foto]');
  if (mf) {
    if (val(mf.dataset.foto) && !confirmarCambio()) return;
    const f = await elegirFoto(); if (!f) return; guardar(mf.dataset.foto, f.id); pintarMarco(mf); aviso('¡Foto guardada!');
  }
});
/* 🌸 «Hace un mes escribiste…»: al abrir, una vez al día, te muestra lo que escribiste un mes atrás (el día más cercano que tenga algo). */
function recuerdo(forzar) {
  if (window.CANDADO_LIBRO && !CANDADO_LIBRO.puede(5)) return setTimeout(() => recuerdo(forzar), 1500);   // primero que abra su libro (y su código, si tiene)
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const marca = hoy.toISOString().slice(0, 10);
  try { if (!forzar && localStorage.getItem('ej-recuerdo') === marca) return; } catch (e) {}
  const atras = new Date(hoy); atras.setMonth(atras.getMonth() - 1);
  let mejor = null;
  for (const dlt of [0, -1, 1, -2, 2, -3, 3]) {
    const d = new Date(atras); d.setDate(d.getDate() + dlt);
    const s = SEMANAS.find(x => { const f = new Date(x.lunes); f.setDate(f.getDate() + 7); return d >= x.lunes && d < f; });
    if (!s) continue;
    const i = Math.round((d - s.lunes) / 864e5), kd = 'sem-' + s.n + ':d' + i, t = String(val(kd + 't')).trim();
    if (t.length >= 8) { mejor = { d, s, i, kd, t }; break; }
  }
  if (!mejor) return;
  try { localStorage.setItem('ej-recuerdo', marca); } catch (e) {}
  const { d, s, i, kd, t } = mejor;
  const idx = P.findIndex(x => (x.tipo === 'semA' && i <= 3 || x.tipo === 'semB' && i >= 4) && x.s && x.s.n === s.n);
  const cara = val(kd + 'a', -1);
  const v = document.createElement('div'); v.id = 'recuerdo';
  v.innerHTML = `<div class="rc-caja"><div class="rc-sup">Un recuerdo para ti</div><div class="rc-tit">Hace un mes escribiste…</div>
    <div class="rc-papel"><div class="rc-fecha">${Cap(DIAS[d.getDay()].toLowerCase())}, ${fecha(d)}${cara >= 0 ? ` · <span style="color:${ANIMOS[cara][1]}">●</span> ${ANIMOS[cara][0]}` : ''}</div>
    <div class="rc-txt">${esc(t.length > 420 ? t.slice(0, 420) + '…' : t)}</div></div>
    <div class="rc-pie">Mira todo lo que has caminado desde entonces 💗</div>
    <div class="rc-btns"><button class="rc-ir">Ir a esa página</button><button class="rc-ok">Gracias</button></div></div>`;
  document.body.appendChild(v);
  const cerrar = () => { v.classList.add('fuera'); setTimeout(() => v.remove(), 250); };
  v.onclick = e => { if (e.target === v || e.target.closest('.rc-ok')) cerrar(); else if (e.target.closest('.rc-ir')) { cerrar(); if (idx >= 0) irA(idx); } };
}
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
  if (edCampo) { edCampo.value = $('#ed-texto').value; guardar(edCampo.dataset.k, edCampo.value); }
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
  return { app: 'ella-journal-2027', fecha: new Date().toISOString(), kv: KV, fotos, misStk };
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
  a.download = `mi-journal-2027-copia-${h.getFullYear()}-${h.getMonth() + 1}-${h.getDate()}.json`; document.body.appendChild(a); a.click(); a.remove();
  aviso('¡Copia guardada en tus descargas!'); $('#menu-mas').classList.add('oculto');
};
$('#mm-recuperar').onclick = () => { const i = $('#in-copia'); i.value = ''; i.click(); };
$('#in-copia').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (d.app !== 'ella-journal-2027') throw new Error('archivo');
    if (!confirm('Esto reemplaza lo que tienes ahora en este aparato por lo que hay en la copia. ¿Seguimos?')) return;
    await aplicarCopia(d); aviso('¡Tu journal está de vuelta!'); $('#menu-mas').classList.add('oculto');
  } catch (err) { aviso('Ese archivo no es una copia de tu journal'); }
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
  const v = ventanaPase('<h3>Pasar a otro aparato</h3><p>Preparando tu journal…</p>');
  try {
    const cuerpo = await comprimir(JSON.stringify(await armarCopia()));
    if (cuerpo.size > 19.5 * 1024 * 1024) { ventanaPase('<h3>Es muy grande</h3><p>Tu journal tiene muchas fotos para pasarlo con código. Usa «Guardar una copia» y mándate el archivo.</p><button class="pase-btn" data-cerrar>Entendido</button>'); }
    else {
      const r = await fetch('/api/pase?app=journal', { method: 'POST', body: cuerpo, headers: { 'Content-Type': 'application/octet-stream' } });
      const j = await r.json(); if (!r.ok) throw new Error(j.error || 'error');
      ventanaPase(`<h3>Tu código</h3><div class="pase-codigo">${j.codigo.slice(0, 3)} ${j.codigo.slice(3)}</div>
        <p>En tu otro aparato abre tu journal, toca <b>Más → Recibir de otro aparato</b> y escribe este código.</p>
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
      const r = await fetch('/api/pase/' + cod + '?app=journal');
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'error'); }
      const d = JSON.parse(await descomprimir(await r.arrayBuffer())); if (d.app !== 'ella-journal-2027') throw new Error('Ese código no es de un journal');
      await aplicarCopia(d); $('#pase').remove(); aviso('¡Listo! Ya tienes aquí tu journal', 3200);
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
  try { cur = +localStorage.getItem('ej-pagina') || 0; } catch (e) { cur = 0; }
  if (window.LLAVE && !LLAVE.abierto && cur > LLAVE.limite()) cur = 0;
  if (window.CANDADO_LIBRO) cur = CANDADO_LIBRO.inicio(cur);   // siempre empieza cerrado, en la portada
  medir(); mostrar();
  { const pc = P.find(x => x.tipo === 'carta2028');   // 💌 el día que llega, te avisa al abrir el journal
    if (pc && val(pc.id + ':sellada') && Date.now() >= ABRE_2028 && !val(pc.id + ':abierta') && !val(pc.id + ':avisada')) {
      guardar(pc.id + ':avisada', true); setTimeout(() => { if (confirm('💌 Tienes una carta de ti misma. La escribiste en 2027 y hoy ya la puedes abrir. ¿Ir a leerla?')) irA(P.indexOf(pc)); }, 1500); } }
  setTimeout(recuerdo, 1200);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/journal/sw.js', { scope: '/journal/' }).catch(() => {});
})();
window.EJ = { P, IR, irA, KV, mostrar, cur: () => cur, recuerdo, SEMANAS, fotoURL };
})();
