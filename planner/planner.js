// Mi Planner 2027: el día de hoy (citas con aviso, hábitos que se pintan con un toque, pendientes)
// y los hábitos del mes. Todo se guarda en el aparato de ella; los avisos de las citas los manda el servidor.
(() => {
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CLAVE = 'ef-planner';
  const COLORES = ['#E9A3BD', '#C79AD8', '#8FBCE6', '#86CBB3', '#F2C46D', '#F4A98A', '#B8924A', '#8B4789'];
  // íconos de línea finita (sin dibujitos de juguete): se pintan con el color del mes
  const IC = {
    gota: '<path d="M12 3.5c3.4 4.4 5.8 7.6 5.8 10.6a5.8 5.8 0 0 1-11.6 0c0-3 2.4-6.2 5.8-10.6Z"/>',
    hoja: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
    libro: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5Z"/><path d="M12 6v13"/>',
    luna: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5Z"/>',
    corazon: '<path d="M12 19.5s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.2-7 9.6-7 9.6Z"/>',
    estrella: '<path d="M12 4l2.2 5 5.3.5-4 3.6 1.2 5.3L12 15.7 7.3 18.4l1.2-5.3-4-3.6 5.3-.5Z"/>',
    pesa: '<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>',
    taza: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    manzana: '<path d="M12 7.5c-1.5-1-5.5-1.3-6.5 2.5-1 3.6 1.3 9.5 4.3 9.5 1 0 1.3-.5 2.2-.5s1.2.5 2.2.5c3 0 5.3-5.9 4.3-9.5-1-3.8-5-3.5-6.5-2.5Z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
    pluma: '<path d="M4 20l3.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10Z"/><path d="M13.5 7.5l3 3"/>',
    flor: '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c-1.6-3.5 1.6-3.5 0-6.3M12 14.2c1.6 3.5-1.6 3.5 0 6.3M9.8 12c-3.5 1.6-3.5-1.6-6.3 0M14.2 12c3.5-1.6 3.5 1.6 6.3 0"/>',
    telefono: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    campana: '<path d="M6 16.5h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v4.5Z"/><path d="M10.5 19a1.5 1.5 0 0 0 3 0"/>',
    nota: '<path d="M6 3.5h8.5L18 7v13.5H6Z"/><path d="M14.5 3.5V7H18M9 11h6M9 14.5h6M9 18h4"/>',
    dinero: '<rect x="3.5" y="6.5" width="17" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
    bolsa: '<path d="M5.5 8h13l-1 12.5h-11Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    meta: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
    brillo: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z"/><path d="M18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5Z"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.2l2.5 2.5 5-5"/>',
    bajar: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    carpeta: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/>',
    corona: '<path d="M4 17.5 5 8l4.5 4 2.5-6 2.5 6L19 8l1 9.5Z"/><path d="M4.5 20h15"/>',
  };
  const ic = (k, extra = '') => `<svg class="ic${extra ? ' ' + extra : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || IC.estrella}</svg>`;
  const EMOJIS = ['gota', 'hoja', 'libro', 'luna', 'manzana', 'corazon', 'pesa', 'taza', 'pluma', 'flor', 'sol', 'telefono'];
  const DE_EMOJI = { '💧': 'gota', '🧘': 'hoja', '📖': 'libro', '🌙': 'luna', '🥗': 'manzana', '🙏': 'corazon', '🚶': 'pesa', '💊': 'taza', '✍️': 'pluma', '🌸': 'flor', '💄': 'estrella', '📵': 'telefono' };
  const icHab = h => IC[h.emoji] ? h.emoji : (DE_EMOJI[h.emoji] || 'estrella');
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const FRASES = [
    'Hoy elijo tratarme con cariño.', 'Un pasito a la vez también es avanzar.', 'Me merezco el tiempo que me dedico.',
    'Mi calma también es productiva.', 'Hoy celebro lo que ya logré.', 'Puedo con esto, y si no, pido ayuda.',
    'Soy suficiente tal como soy hoy.', 'Mis límites me cuidan.', 'Hoy hago espacio para lo que me hace bien.',
    'Lo que siembro hoy florece mañana.', 'No tengo que hacerlo todo, solo lo importante.', 'Me hablo bonito, como a quien más quiero.',
    'Descansar también es parte del plan.', 'Mi bienestar es una prioridad, no un premio.', 'Hoy confío en mis decisiones.',
    'Cada día es una página nueva.', 'Soy constante, no perfecta.', 'Me doy permiso de ir a mi ritmo.',
    'Lo pequeño, hecho con amor, es grande.', 'Hoy me escojo a mí.', 'Mi energía es valiosa: la cuido.',
    'Agradezco lo que tengo mientras voy por más.', 'Hoy suelto lo que no depende de mí.', 'Merezco cosas bonitas.',
    'Mi historia la escribo yo.', 'Estoy creciendo, aunque no lo vea todavía.', 'Hoy me sostengo con amor.',
    'Paso a paso, nací para florecer.', 'Mi paz no se negocia.', 'Soy la reina de mi propia vida.', 'Hoy también cuenta.',
  ];

  // ---------- datos ----------
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let S;
  try { S = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { S = null; }
  if (!S) S = { habitos: [{ id: nuevoId(), nombre: 'Tomar agua', emoji: 'gota', color: '#8FBCE6' }, { id: nuevoId(), nombre: 'Moverme', emoji: 'hoja', color: '#C79AD8' }], marcas: {}, citas: {}, pend: {} };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { aviso('No se pudo guardar: tu teléfono está sin espacio'); } };
  const completo = () => !window.LLAVE || LLAVE.abierto;
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const hoyYmd = () => ymd(new Date());
  let dia = hoyYmd(), mesVista = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })();

  function aviso(t) { const d = document.createElement('div'); d.className = 'aviso'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }
  const horaTexto = (h, m) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`;
  const ampm = h => h < 12 ? 'AM' : 'PM';

  // cada mes con su color, igual que el planner impreso (fondo pastel, tono medio, acento)
  const MES_COLOR = [['#FDEEF4', '#F6C9DA', '#B5527F'], ['#FBE9EC', '#F2B8C6', '#A8456B'], ['#F1F5EA', '#CFDDBB', '#6E8A52'], ['#FDF1E7', '#F6D2B4', '#B8733B'],
    ['#F3EDF8', '#D9C7EA', '#7E5AA6'], ['#FDF6E3', '#F1DCA0', '#A9812A'], ['#FDEEE9', '#F5C4B5', '#B4583F'], ['#EAF4F4', '#BEDDDD', '#4F8A8B'],
    ['#F7EFE6', '#E2CBB0', '#8E6B45'], ['#F6EAEF', '#DDB8C8', '#8B4789'], ['#FBF1E4', '#EFCFA3', '#A8702F'], ['#FCECEF', '#F3BFCB', '#A23E5C']];
  function ponerColorMes(m) {
    const [f, md, o] = MES_COLOR[m], r = document.documentElement.style;
    r.setProperty('--mf', f); r.setProperty('--mm', md); r.setProperty('--mo', o);
    const t = document.querySelector('meta[name=theme-color]'); if (t) t.content = '#FFFFFF';
  }

  // ---------- HOY ----------
  function pintarFecha() {
    const d = deYmd(dia);
    $('diaSem').textContent = DIAS[d.getDay()];
    $('diaNum').textContent = `${d.getDate()} de ${MESES[d.getMonth()]}`;
    $('bHoy').hidden = dia === hoyYmd();
    ponerColorMes(d.getMonth());
    const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
    $('frase').textContent = '“' + FRASES[n % FRASES.length] + '”';
  }
  function pintarCitas() {
    const lista = (S.citas[dia] || []).slice().sort((a, b) => a.h * 60 + a.m - (b.h * 60 + b.m));
    const ahora = new Date();
    $('citas').innerHTML = lista.length ? lista.map(c => {
      const cuando = deYmd(dia); cuando.setHours(c.h, c.m);
      return `<button type="button" class="cita${cuando < ahora ? ' pasada' : ''}" data-cita="${c.id}">
        <div class="hora">${horaTexto(c.h, c.m)}<small>${ampm(c.h)}</small></div><div class="tit">${esc(c.titulo)}</div>${c.aviso != null ? `<span class="campana" title="Te aviso">${ic('campana')}</span>` : ''}</button>`;
    }).join('') : '<p class="vacio">No tienes citas este día. Toca «＋ Cita» para agregar una.</p>';
  }
  function pintarHabHoy() {
    const hechos = S.marcas[dia] || [];
    $('habHoy').innerHTML = S.habitos.length ? S.habitos.map(h => `<button type="button" class="hab${hechos.includes(h.id) ? ' hecho' : ''}" data-hab="${h.id}" style="--c:${h.color}">
      <span class="bola">${ic(icHab(h))}</span><span class="nom">${esc(h.nombre)}</span></button>`).join('') : '<p class="vacio">Agrega tu primer hábito con «＋ Hábito».</p>';
  }
  function pintarPend() {
    const lista = S.pend[dia] || [];
    $('pend').innerHTML = lista.map(p => `<div class="pend${p.ok ? ' ok' : ''}" data-pend="${p.id}" role="button" tabindex="0"><span class="caja">${p.ok ? '✓' : ''}</span><span class="tx">${esc(p.t)}</span><button type="button" class="x" data-quitar="${p.id}" aria-label="Quitar">×</button></div>`).join('')
      || '<p class="vacio">Nada pendiente. ¡Qué rico!</p>';
  }
  // ---------- cómo me siento y mi agua ----------
  const ANIMOS = [['😊', 'Feliz', '#F7D36B'], ['😌', 'En calma', '#9FD3C0'], ['🥰', 'Amada', '#F3A6C4'], ['😴', 'Cansada', '#B9B0E6'], ['😟', 'Preocupada', '#9DC3E8'], ['😢', 'Triste', '#C9B8C2']];
  function pintarAnimo() {
    const a = (S.animo || {})[dia];
    $('animo').innerHTML = ANIMOS.map(([e, n, c], i) => `<button type="button" class="animo${a === i ? ' on' : ''}" data-an="${i}" style="--c:${c}"><i></i>${n}</button>`).join('');
  }
  $('animo').onclick = e => {
    const b = e.target.closest('[data-an]'); if (!b) return; S.animo = S.animo || {};
    const i = +b.dataset.an; if (S.animo[dia] === i) delete S.animo[dia]; else S.animo[dia] = i;
    guardar(); pintarAnimo(); const n = $('animo').querySelector('.on'); if (n) { n.classList.add('pop'); setTimeout(() => n.classList.remove('pop'), 450); }
  };
  const VASO = '<svg viewBox="0 0 40 52" aria-hidden="true"><defs><clipPath id="cv"><path d="M5 4h30l-4 44H9z"/></clipPath></defs><g clip-path="url(#cv)"><rect class="agua-l" x="0" y="14" width="40" height="40"/><path class="ola" d="M0 14q5-3 10 0t10 0 10 0 10 0v6H0z"/></g><path d="M5 4h30l-4 44H9z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  function pintarAgua() {
    const n = (S.agua || {})[dia] || 0;
    $('agua').innerHTML = Array.from({ length: 8 }, (_, i) => `<button type="button" class="vaso${i < n ? ' lleno' : ''}" data-v="${i + 1}" aria-label="Vaso ${i + 1}">${VASO}</button>`).join('');
    $('aguaTxt').textContent = n >= 8 ? '¡Lo lograste!' : `${n} de 8 vasos`;
  }
  $('agua').onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b) return; S.agua = S.agua || {};
    const v = +b.dataset.v, n = S.agua[dia] || 0; S.agua[dia] = v === n ? v - 1 : v;
    if (navigator.vibrate) navigator.vibrate(12); guardar(); pintarAgua();
    if (S.agua[dia] === 8) aviso('¡Tus 8 vasos de hoy! Qué bien te cuidas');
  };

  function pintarNotas() { $('notas').value = (S.notas || {})[dia] || ''; }
  let tNotas = 0;
  $('notas').oninput = () => { clearTimeout(tNotas); tNotas = setTimeout(() => { S.notas = S.notas || {}; const v = $('notas').value; if (v.trim()) S.notas[dia] = v; else delete S.notas[dia]; guardar(); }, 400); };
  function pintarHoy() { pintarFecha(); pintarAnimo(); pintarCitas(); pintarHabHoy(); pintarAgua(); pintarPend(); pintarNotas(); }
  function moverDia(n) { const d = deYmd(dia); d.setDate(d.getDate() + n); dia = ymd(d); pintarHoy(); }
  $('bAntDia').onclick = () => moverDia(-1);
  $('bSigDia').onclick = () => moverDia(1);
  $('bHoy').onclick = () => { dia = hoyYmd(); pintarHoy(); };
  // deslizar el dedo para cambiar de día
  let tx0 = null, ty0 = 0;
  $('vHoy').addEventListener('touchstart', e => { if ($('velo').hidden) { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; } }, { passive: true });
  $('vHoy').addEventListener('touchend', e => {
    if (tx0 === null) return; const dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0; tx0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 45) moverDia(dx < 0 ? 1 : -1);
  }, { passive: true });

  $('habHoy').onclick = e => {
    const b = e.target.closest('[data-hab]'); if (!b) return;
    const lista = S.marcas[dia] || (S.marcas[dia] = []), id = b.dataset.hab, i = lista.indexOf(id);
    if (i >= 0) lista.splice(i, 1); else { lista.push(id); if (navigator.vibrate) navigator.vibrate(15); }
    guardar(); b.classList.toggle('hecho', i < 0); if (i < 0) { b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 500); }
  };
  $('pend').onclick = e => {
    const q = e.target.closest('[data-quitar]');
    if (q) { S.pend[dia] = (S.pend[dia] || []).filter(p => p.id !== q.dataset.quitar); guardar(); pintarPend(); return; }
    const p = e.target.closest('[data-pend]'); if (!p) return;
    const it = (S.pend[dia] || []).find(x => x.id === p.dataset.pend); if (!it) return;
    it.ok = !it.ok; guardar(); pintarPend();
  };
  $('fPend').onsubmit = e => {
    e.preventDefault(); const t = $('iPend').value.trim(); if (!t) return;
    (S.pend[dia] || (S.pend[dia] = [])).push({ id: nuevoId(), t, ok: false }); $('iPend').value = ''; guardar(); pintarPend();
  };

  // ---------- hojas ----------
  const abrirHoja = html => { $('hoja').innerHTML = html; $('velo').hidden = false; };
  const cerrarHoja = () => { $('velo').hidden = true; $('hoja').innerHTML = ''; };
  $('velo').onclick = e => { if (e.target === $('velo')) cerrarHoja(); };

  // ---------- CITA con el reloj grande ----------
  function totalCitas() { return Object.values(S.citas).reduce((n, l) => n + l.length, 0); }
  function hojaCita(id) {
    const lista = S.citas[dia] || [], c = lista.find(x => x.id === id);
    if (!c && !completo() && totalCitas() >= 3) { LLAVE.bloqueo(); return; }
    const ahora = new Date();
    let h = c ? c.h : Math.min(ahora.getHours() + 1, 23), m = c ? c.m : 0, modo = 'h', avisoMin = c ? c.aviso : 0;
    abrirHoja(`<h3>${c ? 'Tu cita' : 'Nueva cita'}</h3>
      <input class="txt" id="cTit" maxlength="60" placeholder="¿Qué tienes? Ej.: Cita con la doctora" value="${esc(c ? c.titulo : '')}">
      <label class="et">¿A qué hora?</label>
      <div class="reloj-hora"><button type="button" class="seg on" id="rH"></button><span class="dos">:</span><button type="button" class="seg" id="rM"></button>
        <div class="ampm"><button type="button" id="rAm">AM</button><button type="button" id="rPm">PM</button></div></div>
      <svg class="dial" id="dial" viewBox="0 0 300 300" aria-label="Reloj para escoger la hora"></svg>
      <label class="et">Avisarme</label>
      <div class="chips" id="cAviso">
        <button type="button" data-a="0">A la hora</button><button type="button" data-a="15">15 min antes</button><button type="button" data-a="60">1 hora antes</button><button type="button" data-a="">No avisar</button></div>
      <div class="acciones">${c ? '<button type="button" class="btn borrar" id="cBorrar">Borrar</button>' : '<button type="button" class="btn sec" id="cCancelar">Cancelar</button>'}<button type="button" class="btn" id="cOk">Guardar</button></div>`);
    const dial = $('dial');
    const pintar = () => {
      $('rH').textContent = ((h + 11) % 12) + 1; $('rM').textContent = String(m).padStart(2, '0');
      $('rH').classList.toggle('on', modo === 'h'); $('rM').classList.toggle('on', modo === 'm');
      $('rAm').classList.toggle('on', h < 12); $('rPm').classList.toggle('on', h >= 12);
      const val = modo === 'h' ? (h % 12) : m / 5, ang = (val * 30 - 90) * Math.PI / 180;
      const hx = 150 + 108 * Math.cos(ang), hy = 150 + 108 * Math.sin(ang);
      let s = `<circle cx="150" cy="150" r="146" fill="var(--mf)" stroke="var(--mm)" stroke-width="2"/><line x1="150" y1="150" x2="${hx}" y2="${hy}" stroke="var(--mo)" stroke-width="2.5"/>
        <circle cx="150" cy="150" r="5" fill="var(--mo)"/><circle cx="${hx}" cy="${hy}" r="22" fill="var(--mo)"/>`;
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 - 90) * Math.PI / 180, x = 150 + 108 * Math.cos(a), y = 150 + 108 * Math.sin(a);
        const t = modo === 'h' ? (i === 0 ? 12 : i) : String(i * 5).padStart(2, '0'), on = Math.abs(i - val) < .01;
        s += `<text x="${x}" y="${y + 5}" text-anchor="middle" class="${on ? 'on' : ''}">${t}</text>`;
      }
      dial.innerHTML = s;
    };
    const desdePunto = (ev, soltar) => {
      const r = dial.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 300 - 150, y = (ev.clientY - r.top) / r.height * 300 - 150;
      let ang = Math.atan2(y, x) * 180 / Math.PI + 90; if (ang < 0) ang += 360;
      if (modo === 'h') { let v = Math.round(ang / 30) % 12; h = (h >= 12 ? 12 : 0) + v; }
      else { m = (Math.round(ang / 6) % 60); m = Math.round(m / 5) * 5 % 60; }
      pintar();
      if (soltar && modo === 'h') { modo = 'm'; setTimeout(pintar, 150); }
    };
    let arrastrando = false;
    dial.onpointerdown = e => { arrastrando = true; dial.setPointerCapture(e.pointerId); desdePunto(e); };
    dial.onpointermove = e => { if (arrastrando) desdePunto(e); };
    dial.onpointerup = e => { if (!arrastrando) return; arrastrando = false; desdePunto(e, true); };
    $('rH').onclick = () => { modo = 'h'; pintar(); };
    $('rM').onclick = () => { modo = 'm'; pintar(); };
    $('rAm').onclick = () => { if (h >= 12) h -= 12; pintar(); };
    $('rPm').onclick = () => { if (h < 12) h += 12; pintar(); };
    const pintarAviso = () => $('cAviso').querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.a === '' ? null : +b.dataset.a) === avisoMin));
    $('cAviso').onclick = e => { const b = e.target.closest('button'); if (!b) return; avisoMin = b.dataset.a === '' ? null : +b.dataset.a; pintarAviso(); };
    pintar(); pintarAviso();
    if ($('cCancelar')) $('cCancelar').onclick = cerrarHoja;
    if ($('cBorrar')) $('cBorrar').onclick = () => {
      S.citas[dia] = lista.filter(x => x.id !== id); guardar(); quitarAviso(id); cerrarHoja(); pintarCitas();
    };
    $('cOk').onclick = async () => {
      const titulo = $('cTit').value.trim(); if (!titulo) { $('cTit').focus(); $('cTit').placeholder = 'Escribe qué cita es'; return; }
      const nueva = { id: c ? c.id : nuevoId(), titulo, h, m, aviso: avisoMin };
      const l = S.citas[dia] || (S.citas[dia] = []);
      if (c) l[l.indexOf(c)] = nueva; else l.push(nueva);
      guardar(); cerrarHoja(); pintarCitas();
      if (avisoMin != null) programarAviso(dia, nueva); else quitarAviso(nueva.id);
    };
    if (!c) setTimeout(() => $('cTit') && $('cTit').focus(), 250);
  }
  $('bNuevaCita').onclick = () => hojaCita(null);
  $('citas').onclick = e => { const b = e.target.closest('[data-cita]'); if (b) hojaCita(b.dataset.cita); };

  // ---------- avisos en el teléfono ----------
  const disp = () => { try { return localStorage.getItem('ef-aparato') || ''; } catch (e) { return ''; } };
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(ch => ch.charCodeAt(0))); };
  async function suscripcion(pedir) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return { error: 'sin_soporte' };
    if (Notification.permission === 'denied') return { error: 'negado' };
    if (Notification.permission !== 'granted') { if (!pedir) return { error: 'sin_permiso' }; if (await Notification.requestPermission() !== 'granted') return { error: 'negado' }; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const j = await (await fetch('/api/vapid-public-key')).json();
      if (!j.publicKey) return { error: 'servidor' };
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(j.publicKey) });
    }
    return { sub: sub.toJSON() };
  }
  const enPantalla = () => window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  function explicarAviso(error) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    if (error === 'sin_soporte' && ios && !enPantalla()) aviso('Para que te avise, agrega el planner a tu pantalla de inicio (Compartir → Agregar a pantalla de inicio)');
    else if (error === 'negado') aviso('Las notificaciones están apagadas. Actívalas en Ajustes para que te avise');
    else aviso('Tu cita quedó guardada, pero este teléfono no puede avisarte');
  }
  async function programarAviso(fecha, c) {
    const cuando = deYmd(fecha); cuando.setHours(c.h, c.m - (c.aviso || 0), 0, 0);
    if (cuando <= new Date()) return;
    try {
      const s = await suscripcion(true);
      if (s.error) { explicarAviso(s.error); return; }
      const r = await fetch('/api/planner/aviso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        disp: disp(), id: c.id, cuando: cuando.toISOString(), titulo: c.titulo,
        texto: (c.aviso ? (c.aviso === 60 ? 'En 1 hora' : `En ${c.aviso} minutos`) : 'Ahora') + ` · ${horaTexto(c.h, c.m)} ${ampm(c.h)}`, sub: s.sub }) });
      if (r.ok) aviso('Te aviso ' + (c.aviso ? (c.aviso === 60 ? '1 hora antes' : `${c.aviso} minutos antes`) : 'a la hora'));
    } catch (e) { aviso('Tu cita quedó guardada; el aviso no se pudo programar sin internet'); }
  }
  function quitarAviso(id) { fetch('/api/planner/aviso', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ disp: disp(), id }) }).catch(() => { }); }

  // ---------- HÁBITO ----------
  function hojaHabito(id) {
    const h = S.habitos.find(x => x.id === id);
    if (!h && !completo() && S.habitos.length >= 2) { LLAVE.bloqueo(); return; }
    let emoji = h ? icHab(h) : EMOJIS[0], color = h ? h.color : COLORES[S.habitos.length % COLORES.length];
    abrirHoja(`<h3>${h ? 'Tu hábito' : 'Nuevo hábito'}</h3>
      <input class="txt" id="hNom" maxlength="24" placeholder="Ej.: Tomar agua" value="${esc(h ? h.nombre : '')}">
      <label class="et">Su ícono</label><div class="emojis" id="hEm">${EMOJIS.map(e => `<button type="button" data-e="${e}">${ic(e)}</button>`).join('')}</div>
      <label class="et">Su color</label><div class="colores" id="hCol">${COLORES.map(c => `<button type="button" data-c="${c}" style="background:${c}" aria-label="Color"></button>`).join('')}</div>
      <div class="acciones">${h ? '<button type="button" class="btn borrar" id="hBorrar">Borrar</button>' : '<button type="button" class="btn sec" id="hCancelar">Cancelar</button>'}<button type="button" class="btn" id="hOk">Guardar</button></div>`);
    const marcar = () => { $('hEm').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.e === emoji)); $('hCol').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === color)); };
    $('hEm').onclick = e => { const b = e.target.closest('button'); if (b) { emoji = b.dataset.e; marcar(); } };
    $('hCol').onclick = e => { const b = e.target.closest('button'); if (b) { color = b.dataset.c; marcar(); } };
    marcar();
    if ($('hCancelar')) $('hCancelar').onclick = cerrarHoja;
    if ($('hBorrar')) $('hBorrar').onclick = () => {
      if (!confirm('¿Borrar este hábito y lo que marcaste?')) return;
      S.habitos = S.habitos.filter(x => x.id !== id); for (const k in S.marcas) S.marcas[k] = S.marcas[k].filter(x => x !== id);
      guardar(); cerrarHoja(); pintarTodo();
    };
    $('hOk').onclick = () => {
      const nombre = $('hNom').value.trim(); if (!nombre) { $('hNom').focus(); return; }
      if (h) Object.assign(h, { nombre, emoji, color }); else S.habitos.push({ id: nuevoId(), nombre, emoji, color });
      guardar(); cerrarHoja(); pintarTodo();
    };
  }
  $('bNuevoHab').onclick = () => hojaHabito(null);
  $('bNuevoHab2').onclick = () => hojaHabito(null);

  // ---------- HÁBITOS DEL MES ----------
  function racha(hid) {
    let n = 0; const d = new Date(); if (!(S.marcas[ymd(d)] || []).includes(hid)) d.setDate(d.getDate() - 1);
    while ((S.marcas[ymd(d)] || []).includes(hid)) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function pintarMes() {
    const y = mesVista.getFullYear(), mo = mesVista.getMonth(), dias = new Date(y, mo + 1, 0).getDate();
    const ini = (new Date(y, mo, 1).getDay() + 6) % 7, hoy = hoyYmd();
    $('mesTit').textContent = MESES[mo][0].toUpperCase() + MESES[mo].slice(1) + ' ' + y; ponerColorMes(mo);
    $('habMes').innerHTML = S.habitos.map(h => {
      let hechos = 0, cel = '';
      for (let i = 0; i < ini; i++) cel += '<button type="button" disabled></button>';
      for (let d = 1; d <= dias; d++) {
        const k = `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, si = (S.marcas[k] || []).includes(h.id); if (si) hechos++;
        cel += `<button type="button" class="${si ? 'si' : ''}${k === hoy ? ' hoy' : ''}" data-d="${k}" data-h="${h.id}">${d}</button>`;
      }
      const r = racha(h.id);
      return `<div class="hmes" style="--c:${h.color}"><button type="button" class="hmes-cab" data-editar="${h.id}"><span class="em">${ic(icHab(h))}</span><span class="n">${esc(h.nombre)}</span>
        <span class="cuenta"><b>${hechos}</b> de ${dias} días${r > 1 ? `<br>${r} días seguidos` : ''}</span></button>
        <div class="semana-et"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="cal">${cel}</div></div>`;
    }).join('') || '<p class="vacio">Todavía no tienes hábitos. Agrega el primero.</p>';
  }
  $('habMes').onclick = e => {
    const ed = e.target.closest('[data-editar]'); if (ed) { hojaHabito(ed.dataset.editar); return; }
    const b = e.target.closest('[data-d]'); if (!b) return;
    const l = S.marcas[b.dataset.d] || (S.marcas[b.dataset.d] = []), i = l.indexOf(b.dataset.h);
    if (i >= 0) l.splice(i, 1); else l.push(b.dataset.h);
    guardar(); pintarMes(); if (b.dataset.d === dia) pintarHabHoy();
  };
  $('bAntMes').onclick = () => { mesVista = new Date(mesVista.getFullYear(), mesVista.getMonth() - 1, 1); pintarMes(); };
  $('bSigMes').onclick = () => { mesVista = new Date(mesVista.getFullYear(), mesVista.getMonth() + 1, 1); pintarMes(); };

  // ---------- menú de abajo ----------
  document.querySelector('.menu').onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    document.querySelectorAll('.menu button').forEach(x => x.classList.toggle('on', x === b));
    $('vHoy').hidden = b.dataset.v !== 'vHoy'; $('vHab').hidden = b.dataset.v !== 'vHab'; $('vEsc').hidden = b.dataset.v !== 'vEsc';
    if (b.dataset.v === 'vEsc') { $('escInicio').hidden = false; $('escPagina').hidden = true; }
    $('fechaFila').hidden = b.dataset.v !== 'vHoy'; $('bHoy').hidden = b.dataset.v !== 'vHoy' || dia === hoyYmd();
    if (b.dataset.v === 'vHab') pintarMes(); else ponerColorMes(deYmd(dia).getMonth());
    window.scrollTo(0, 0);
  };

  // ---------- ESCRIBIR: notas, finanzas, compras, metas y sueños ----------
  const PAGS = { notas: ['nota', 'Notas'], finanzas: ['dinero', 'Finanzas'], compras: ['bolsa', 'Compras'], metas: ['meta', 'Metas'], suenos: ['brillo', 'Mis sueños'] };
  let pagAbierta = null, mesFin = hoyYmd().slice(0, 7);
  const dinero = n => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('es-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function abrirPag(p) {
    pagAbierta = p; S.pag = S.pag || {}; $('escInicio').hidden = true; $('escPagina').hidden = false;
    const [em, tit] = PAGS[p], volver = `<button type="button" class="volver" id="escVolver">‹ Mis páginas</button>`;
    if (p === 'notas' || p === 'suenos') {
      $('escPagina').innerHTML = `${volver}<section class="tarjeta"><div class="t-cab"><h2>${tit}</h2></div>
        <textarea class="notas alta" id="escTexto" placeholder="${p === 'suenos' ? 'Escribe tus sueños como si ya fueran tuyos…' : 'Escribe aquí…'}"></textarea></section>`;
      const ta = $('escTexto'); ta.value = S.pag[p] || ''; let t = 0;
      ta.oninput = () => { clearTimeout(t); t = setTimeout(() => { S.pag[p] = ta.value; guardar(); }, 400); };
    } else if (p === 'compras' || p === 'metas') {
      const l = S.pag[p] || (S.pag[p] = []), hechos = l.filter(x => x.ok).length;
      $('escPagina').innerHTML = `${volver}<section class="tarjeta"><div class="t-cab"><h2>${tit}</h2>${l.length ? `<span class="cuenta-agua" style="color:var(--suave)">${hechos} de ${l.length}</span>` : ''}</div>
        ${p === 'metas' && l.length ? `<div class="barra"><span style="width:${Math.round(hechos / l.length * 100)}%"></span></div>` : ''}
        <div id="escLista">${l.map(x => `<div class="pend${x.ok ? ' ok' : ''}" data-it="${x.id}"><span class="caja">${x.ok ? '✓' : ''}</span><span class="tx">${esc(x.t)}</span><button type="button" class="x" data-borrar="${x.id}" aria-label="Quitar">×</button></div>`).join('') || `<p class="vacio">${p === 'compras' ? 'Tu lista está vacía.' : 'Escribe tu primera meta'}</p>`}</div>
        <form class="nuevo-pend" id="escForm"><input id="escNuevo" maxlength="90" placeholder="${p === 'compras' ? 'Ej.: Leche, flores, pañales…' : 'Ej.: Ahorrar para mi viaje'}" autocomplete="off"><button type="submit" aria-label="Agregar">＋</button></form>
        ${p === 'compras' && hechos ? '<button type="button" class="btn sec ancho" id="escLimpiar" style="margin-top:12px">Quitar lo ya comprado</button>' : ''}</section>`;
      $('escLista').onclick = e => {
        const bo = e.target.closest('[data-borrar]'); if (bo) { S.pag[p] = l.filter(x => x.id !== bo.dataset.borrar); guardar(); abrirPag(p); return; }
        const it = e.target.closest('[data-it]'); if (!it) return; const x = l.find(y => y.id === it.dataset.it); x.ok = !x.ok; guardar(); abrirPag(p);
        if (p === 'metas' && x.ok) aviso('¡Una meta menos! Estás creciendo');
      };
      $('escForm').onsubmit = e => { e.preventDefault(); const t = $('escNuevo').value.trim(); if (!t) return; l.push({ id: nuevoId(), t, ok: false }); guardar(); abrirPag(p); setTimeout(() => $('escNuevo') && $('escNuevo').focus(), 50); };
      if ($('escLimpiar')) $('escLimpiar').onclick = () => { S.pag[p] = l.filter(x => !x.ok); guardar(); abrirPag(p); };
    } else if (p === 'finanzas') {
      S.fin = S.fin || {}; const l = S.fin[mesFin] || (S.fin[mesFin] = []);
      const entra = l.filter(x => x.tipo === '+').reduce((n, x) => n + x.m, 0), sale = l.filter(x => x.tipo === '-').reduce((n, x) => n + x.m, 0);
      const [yy, mm] = mesFin.split('-').map(Number);
      $('escPagina').innerHTML = `${volver}<div class="mes-fila"><button type="button" class="flecha" id="finAnt" aria-label="Mes anterior">‹</button><h2>${MESES[mm - 1][0].toUpperCase() + MESES[mm - 1].slice(1)} ${yy}</h2><button type="button" class="flecha" id="finSig" aria-label="Mes siguiente">›</button></div>
        <section class="tarjeta" style="margin-top:12px"><div class="resumen"><div><small>Entró</small><b class="verde">${dinero(entra)}</b></div><div><small>Salió</small><b class="rojo">${dinero(sale)}</b></div><div><small>Me queda</small><b>${dinero(entra - sale)}</b></div></div></section>
        <section class="tarjeta"><div class="t-cab"><h2>Movimientos</h2></div>
        <div id="finLista">${l.map(x => `<div class="mov"><span class="tx">${esc(x.t)}</span><b class="${x.tipo === '+' ? 'verde' : 'rojo'}">${x.tipo === '+' ? '+' : '−'}${dinero(x.m)}</b><button type="button" class="x" data-borrar="${x.id}" aria-label="Quitar">×</button></div>`).join('') || '<p class="vacio">Anota lo que entra y lo que sale este mes.</p>'}</div>
        <form class="fin-form" id="finForm"><input id="finTxt" maxlength="40" placeholder="Ej.: Renta, sueldo, uñas…" autocomplete="off"><input id="finM" inputmode="decimal" placeholder="$0" autocomplete="off">
          <div class="tipo"><button type="button" data-t="-" class="on">Salió</button><button type="button" data-t="+">Entró</button></div><button type="submit" class="btn">Anotar</button></form></section>`;
      let tipo = '-';
      $('finForm').querySelector('.tipo').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tipo = b.dataset.t; $('finForm').querySelectorAll('.tipo button').forEach(x => x.classList.toggle('on', x === b)); };
      $('finForm').onsubmit = e => {
        e.preventDefault(); const t = $('finTxt').value.trim(), m = parseFloat(String($('finM').value).replace(/[^\d.,]/g, '').replace(',', '.'));
        if (!t || !(m > 0)) { aviso('Escribe qué fue y cuánto'); return; }
        l.push({ id: nuevoId(), t, m: Math.round(m * 100) / 100, tipo }); guardar(); abrirPag('finanzas');
      };
      $('finLista').onclick = e => { const bo = e.target.closest('[data-borrar]'); if (!bo) return; S.fin[mesFin] = l.filter(x => x.id !== bo.dataset.borrar); guardar(); abrirPag('finanzas'); };
      const mover = n => { const d = new Date(yy, mm - 1 + n, 1); mesFin = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; abrirPag('finanzas'); };
      $('finAnt').onclick = () => mover(-1); $('finSig').onclick = () => mover(1);
    }
    $('escVolver').onclick = () => { pagAbierta = null; $('escInicio').hidden = false; $('escPagina').hidden = true; window.scrollTo(0, 0); };
  }
  document.querySelector('.paginas').onclick = e => { const b = e.target.closest('[data-pag]'); if (b) { abrirPag(b.dataset.pag); window.scrollTo(0, 0); } };

  // ---------- más opciones ----------
  $('bMas').onclick = () => {
    abrirHoja(`<h3>Mi planner</h3><div class="opciones">
      <button type="button" id="oAvisos">${ic('campana')}Activar los avisos de mis citas</button>
      <button type="button" id="oCopia">${ic('bajar')}Guardar una copia</button>
      <button type="button" id="oRecuperar">${ic('carpeta')}Recuperar una copia</button>
      <button type="button" id="oPantalla">${ic('telefono')}Ponerlo en mi pantalla de inicio</button>
      ${completo() ? '' : `<button type="button" id="oComprar">${ic('corona')}Conseguir el planner completo</button>`}</div>
      <p class="nota">Tu planner se guarda en este teléfono. Guarda una copia de vez en cuando para no perder nada.</p>`);
    $('oAvisos').onclick = async () => { const s = await suscripcion(true).catch(() => ({ error: 'x' })); if (s.error) explicarAviso(s.error); else aviso('¡Listo! Te aviso de tus citas'); };
    $('oCopia').onclick = () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
      a.download = `mi-planner-copia-${hoyYmd()}.json`; document.body.appendChild(a); a.click(); a.remove(); aviso('Copia guardada en tus descargas');
    };
    $('oRecuperar').onclick = () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
      i.onchange = async () => {
        try { const d = JSON.parse(await i.files[0].text()); if (!d || !Array.isArray(d.habitos)) throw 0; S = Object.assign({ marcas: {}, citas: {}, pend: {}, animo: {}, agua: {}, notas: {}, pag: {}, fin: {} }, d); guardar(); cerrarHoja(); pintarTodo(); aviso('¡Tu planner volvió!'); }
        catch (e) { aviso('Ese archivo no es una copia del planner'); }
      };
      i.click();
    };
    $('oPantalla').onclick = () => abrirHoja(`<h3>En tu pantalla</h3><p class="nota" style="font-size:.95rem;text-align:left">
      <b>iPhone:</b> en Safari toca <b>Compartir</b> (el cuadrito con la flecha) → <b>Agregar a pantalla de inicio</b>.<br><br>
      <b>Android:</b> en Chrome toca los <b>tres puntitos</b> → <b>Agregar a la pantalla principal</b>.<br><br>
      Así se abre como una app y te puede avisar de tus citas.</p><div class="acciones"><button type="button" class="btn" id="oVolver">Entendido</button></div>`) || ($('oVolver').onclick = cerrarHoja);
    if ($('oComprar')) $('oComprar').onclick = () => { cerrarHoja(); LLAVE.bloqueo(); };
  };

  document.querySelectorAll('[data-ic]').forEach(s => { s.innerHTML = ic(s.dataset.ic); });
  function pintarTodo() { pintarHoy(); if (!$('vHab').hidden) pintarMes(); }
  // al volver a la app al día siguiente, se pasa sola a hoy
  let ultimoHoy = hoyYmd();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && hoyYmd() !== ultimoHoy) { if (dia === ultimoHoy) dia = hoyYmd(); ultimoHoy = hoyYmd(); pintarTodo(); } });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/planner/sw.js', { scope: '/planner/' }).catch(() => { });
  pintarTodo();
})();
