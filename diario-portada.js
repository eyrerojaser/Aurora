// 📔 Portada de Mi diario: un librito cerrado con correa y cerradura vintage.
// Se abre con una llave que gira (y con el código si tiene candado). Cada persona
// decora su tapa: color, flor o foto, su nombre, una frase y stickers.
(() => {
  const $ = id => document.getElementById(id);
  const IMG = '/journal/img/';
  const COLORES = {
    rosa:    ['#EBC3CD', '#C98A9C', '#A06D2C', 'Rosa'],
    lavanda: ['#D6C8E8', '#9F86C0', '#8D6A2A', 'Lavanda'],
    salvia:  ['#C6D6BF', '#86A27D', '#7E6326', 'Salvia'],
    crema:   ['#F4EADB', '#C9AE83', '#93702C', 'Crema'],
    cielo:   ['#CBDDEE', '#86A7C8', '#86662A', 'Cielo'],
    durazno: ['#F5CDB9', '#D9937A', '#97622A', 'Durazno'],
    vino:    ['#7B2C46', '#4B1427', '#E6C77E', 'Vino'],
    noche:   ['#2F2730', '#171217', '#E2C47E', 'Noche'],
  };
  const FLORES = [['portada-ramo', 'Rosas'], ['ramo-0', 'Tulipanes'], ['ramo-1', 'Rosas rojas'], ['ramo-2', 'Narcisos'], ['ramo-3', 'Lirios'],
    ['ramo-4', 'Lilas'], ['ramo-5', 'Peonías'], ['ramo-6', 'Delfinios'], ['ramo-7', 'Girasoles'], ['ramo-8', 'Dalias'], ['ramo-9', 'Rosa fucsia']];
  const EMOJIS = ['🌸', '🌷', '🦋', '💕', '✨', '🎀', '👑', '🌙', '💫', '🕊️', '🍓', '🌿'];
  const MAX_STK = 14;

  const nombreCorto = () => { try { const u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || JSON.parse(localStorage.getItem('usuario') || '{}'); return (u.nombre || '').trim().split(' ')[0]; } catch (e) { return ''; } };
  const base = () => ({ color: 'rosa', flor: 'portada-ramo', foto: null, nombre: nombreCorto(), frase: 'Mis pensamientos, mis sueños, mi historia', stk: [] });
  let P = base(), cargada = false, abierto = false, ocupado = false, sel = -1, tGuardar = 0;
  try { const l = JSON.parse(localStorage.getItem('ef-portada') || 'null'); if (l) P = Object.assign(base(), l); } catch (e) { }
  const esc = t => String(t || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------------- sonidos (hechos aquí mismo, sin archivos) ----------------
  let ac;
  const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
  function ruido(dur, f1, f2, vol, q = 0.7) {
    try {
      const a = audio(), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), 1.6) * (0.55 + 0.45 * Math.sin(t * 38)); }
      const s = a.createBufferSource(); s.buffer = buf;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f1, a.currentTime); bp.frequency.linearRampToValueAtTime(f2, a.currentTime + dur);
      const g = a.createGain(); g.gain.value = vol; s.connect(bp); bp.connect(g); g.connect(a.destination); s.start();
    } catch (e) { }
  }
  function clic(cuando = 0, tono = 2600, vol = 0.5) {
    try {
      const a = audio(), t = a.currentTime + cuando, n = Math.floor(a.sampleRate * 0.05), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.12));
      const s = a.createBufferSource(); s.buffer = buf;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = tono; bp.Q.value = 3;
      const o = a.createOscillator(), og = a.createGain(); o.frequency.value = tono * 0.62; og.gain.setValueAtTime(vol * 0.25, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      const g = a.createGain(); g.gain.value = vol; s.connect(bp); bp.connect(g); g.connect(a.destination); o.connect(og); og.connect(a.destination);
      s.start(t); o.start(t); o.stop(t + 0.1);
    } catch (e) { }
  }
  const sonHoja = () => ruido(0.42, 1800, 3800, 0.3);
  const sonLlave = () => { ruido(0.35, 3500, 5200, 0.12, 2); clic(0.55, 2100, 0.55); clic(0.68, 3100, 0.45); };
  window.efSonidos = { hoja: sonHoja, llave: sonLlave, clic };

  // ---------------- dibujos: cerradura, llave, adornos ----------------
  const ORO = `<linearGradient id="dcpOro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBEBB5"/><stop offset=".35" stop-color="#D9AE52"/><stop offset=".62" stop-color="#A97A27"/><stop offset=".85" stop-color="#E7C66F"/><stop offset="1" stop-color="#B98B33"/></linearGradient>`;
  const CERRADURA = `<svg viewBox="0 0 100 132" aria-hidden="true"><defs>${ORO}<radialGradient id="dcpBrillo" cx=".35" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <path d="M50 3C62 3 70 10 72 18C85 18 96 27 96 41V91C96 105 85 113 72 113C70 122 62 129 50 129C38 129 30 122 28 113C15 113 4 105 4 91V41C4 27 15 18 28 18C30 10 38 3 50 3Z" fill="url(#dcpOro)" stroke="#7A5418" stroke-width="1.6"/>
    <path d="M50 11C59 11 64 17 65 24C77 24 88 31 88 43V89C88 100 78 106 66 106C64 114 58 121 50 121C42 121 36 114 34 106C22 106 12 100 12 89V43C12 31 23 24 35 24C36 17 41 11 50 11Z" fill="none" stroke="#8C6420" stroke-width="1.3" stroke-dasharray="2.2 2.4" opacity=".8"/>
    <g fill="#7A5418" opacity=".72"><circle cx="50" cy="19" r="2"/><circle cx="50" cy="114" r="2"/><path d="M43 17c2 0 4 1 5 2-2 1-4 1-5-2Zm14 0c-2 0-4 1-5 2 2 1 4 1 5-2Zm-14 99c2 0 4-1 5-2-2-1-4-1-5 2Zm14 0c-2 0-4-1-5-2 2-1 4-1 5 2Z"/></g>
    <circle cx="20" cy="66" r="3" fill="#8C6420"/><circle cx="80" cy="66" r="3" fill="#8C6420"/><circle cx="19.4" cy="65.2" r="1.1" fill="#FBEBB5"/><circle cx="79.4" cy="65.2" r="1.1" fill="#FBEBB5"/>
    <path d="M50 48a10 10 0 0 1 6 18l4 22H40l4-22a10 10 0 0 1 6-18Z" fill="#2B190C" stroke="#6B4612" stroke-width="1.6"/>
    <path d="M50 51a7 7 0 0 1 4 12.6l2.8 21.4" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="2"/>
    <path d="M50 3C62 3 70 10 72 18C85 18 96 27 96 41V91C96 105 85 113 72 113C70 122 62 129 50 129C38 129 30 122 28 113C15 113 4 105 4 91V41C4 27 15 18 28 18C30 10 38 3 50 3Z" fill="url(#dcpBrillo)"/></svg>`;
  const LLAVE = `<svg viewBox="0 0 50 170" aria-hidden="true"><defs><linearGradient id="dcpOroL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B98B33"/><stop offset=".45" stop-color="#FBEBB5"/><stop offset=".7" stop-color="#D9AE52"/><stop offset="1" stop-color="#9C6E22"/></linearGradient></defs>
    <g fill="none" stroke="url(#dcpOroL)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M25 46C12 38 6 28 9 18 12 8 22 6 25 15 28 6 38 8 41 18 44 28 38 38 25 46Z"/>
      <path d="M25 37C19 32 17 27 19 23 21 19 24 20 25 23 26 20 29 19 31 23 33 27 31 32 25 37Z" stroke-width="2.4"/>
    </g>
    <circle cx="25" cy="4" r="3.2" fill="url(#dcpOroL)"/>
    <rect x="21.5" y="46" width="7" height="110" rx="3" fill="url(#dcpOroL)"/>
    <rect x="17" y="54" width="16" height="5" rx="2.5" fill="url(#dcpOroL)"/><rect x="18.5" y="63" width="13" height="4" rx="2" fill="url(#dcpOroL)"/>
    <path d="M28 132h14v8h-6v5h6v9H28Z" fill="url(#dcpOroL)"/><path d="M21.5 150h7v18h-7z" fill="url(#dcpOroL)"/></svg>`;
  const ESQUINA = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 56V20C4 11 11 4 20 4H56" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 56V24C10 16 16 10 24 10H56" fill="none" stroke="currentColor" stroke-width=".8"/><path d="M14 30c6-2 10-8 8-14-6 2-10 8-8 14Zm16-16c-6 2-12 6-14 8 6 2 12 0 14-8Z" fill="currentColor" opacity=".85"/><circle cx="20" cy="20" r="2.4" fill="currentColor"/></svg>`;
  const ADORNO = `<svg viewBox="0 0 120 14" aria-hidden="true"><path d="M2 7h44M74 7h44" stroke="currentColor" stroke-width=".9"/><path d="M60 1c4 4 4 8 0 12-4-4-4-8 0-12Zm-8 6c2-3 6-3 8 0-2 3-6 3-8 0Zm16 0c-2-3-6-3-8 0 2 3 6 3 8 0Z" fill="currentColor"/></svg>`;

  // ---------------- armar la escena ----------------
  function montar() {
    const form = $('diario-form'); if (!form || $('dcpEscena')) return;
    const e = document.createElement('div'); e.id = 'dcpEscena'; e.className = 'dcp-escena';
    e.innerHTML = `
      <div class="dcp-libro" id="dcpLibro">
        <div class="dcp-papel"><span class="dcp-papel-fecha"></span></div>
        <div class="dcp-tapa" id="dcpTapa">
          <div class="dcp-frente">
            <div class="dcp-lomo"></div>
            <div class="dcp-marco"><i class="e1">${ESQUINA}</i><i class="e2">${ESQUINA}</i><i class="e3">${ESQUINA}</i><i class="e4">${ESQUINA}</i></div>
            <p class="dcp-sup">Mi diario</p>
            <div class="dcp-flor" id="dcpFlor"></div>
            <div class="dcp-adorno">${ADORNO}</div>
            <input class="dcp-nombre" id="dcpNombre" maxlength="24" placeholder="Tu nombre" aria-label="Tu nombre en la portada" autocomplete="off">
            <input class="dcp-frase" id="dcpFrase" maxlength="60" placeholder="Escribe una frase bonita" aria-label="Frase de la portada" autocomplete="off">
            <div class="dcp-stk" id="dcpStk"></div>
            <div class="dcp-cinta"></div>
          </div>
          <div class="dcp-dorso"><p>Este diario pertenece a</p><b id="dcpDueña"></b><span>${ADORNO}</span></div>
        </div>
        <div class="dcp-correa" id="dcpCorrea"><div class="dcp-cerradura" id="dcpCerradura" role="button" tabindex="0" aria-label="Abrir mi diario">${CERRADURA}<div class="dcp-llave" id="dcpLlave">${LLAVE}</div></div></div>
      </div>
      <div class="dcp-sel" id="dcpSelBar" hidden><button type="button" data-a="menos" aria-label="Más pequeño">−</button><button type="button" data-a="mas" aria-label="Más grande">＋</button><button type="button" data-a="girar" aria-label="Girar">↻</button><button type="button" data-a="quitar" aria-label="Quitar">🗑</button><button type="button" data-a="listo">Listo</button></div>
      <button type="button" class="dcp-abrir" id="dcpAbrir"><span>🗝️</span> Abrir mi diario</button>
      <button type="button" class="dcp-deco-btn" id="dcpDecoBtn">🎨 Decorar mi portada</button>
      <div class="dcp-panel" id="dcpPanel" hidden>
        <div class="dcp-tabs"><button type="button" data-t="color" class="on">Color</button><button type="button" data-t="flor">Flor o foto</button><button type="button" data-t="stk">Stickers</button></div>
        <div class="dcp-tab" data-t="color"><div class="dcp-colores">${Object.entries(COLORES).map(([k, c]) => `<button type="button" data-c="${k}" style="--a:${c[0]};--b:${c[1]}"><i></i><span>${c[3]}</span></button>`).join('')}</div>
          <p class="dcp-ayuda">Toca tu nombre o la frase en la portada para escribirlos.</p></div>
        <div class="dcp-tab" data-t="flor" hidden><div class="dcp-flores">
          <button type="button" data-f="foto" class="dcp-f-foto">📷<span>Mi foto</span></button>
          ${FLORES.map(([f, n]) => `<button type="button" data-f="${f}"><img src="${IMG}${f}.webp" alt="" loading="lazy"><span>${n}</span></button>`).join('')}
          <button type="button" data-f="" class="dcp-f-nada">✕<span>Sin flor</span></button></div>
          <input type="file" id="dcpFotoIn" accept="image/*" hidden></div>
        <div class="dcp-tab" data-t="stk" hidden><div class="dcp-stks" id="dcpStks"></div></div>
        <button type="button" class="dcp-listo" id="dcpListo">Listo ✨</button>
      </div>`;
    form.parentNode.insertBefore(e, form);
    // botón para cerrar el diario cuando está abierto
    const cerrarB = document.createElement('button'); cerrarB.type = 'button'; cerrarB.id = 'dcpCerrar'; cerrarB.className = 'dcp-cerrar'; cerrarB.innerHTML = '📕 Cerrar mi diario';
    cerrarB.onclick = () => cerrarLibro(true);
    form.appendChild(cerrarB);

    $('dcpAbrir').onclick = abrir;
    $('dcpCerradura').onclick = abrir;
    $('dcpCerradura').onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(); } };
    $('dcpDecoBtn').onclick = () => panel(true);
    $('dcpListo').onclick = () => panel(false);
    e.querySelectorAll('.dcp-tabs button').forEach(b => b.onclick = () => {
      e.querySelectorAll('.dcp-tabs button').forEach(x => x.classList.toggle('on', x === b));
      e.querySelectorAll('.dcp-tab').forEach(t => t.hidden = t.dataset.t !== b.dataset.t);
      if (b.dataset.t === 'stk') bandeja();
    });
    e.querySelectorAll('.dcp-colores button').forEach(b => b.onclick = () => { P.color = b.dataset.c; pintar(); guardar(); });
    e.querySelectorAll('.dcp-flores button').forEach(b => b.onclick = () => {
      if (b.dataset.f === 'foto') return $('dcpFotoIn').click();
      P.flor = b.dataset.f; P.foto = null; pintar(); guardar();
    });
    $('dcpFotoIn').onchange = ev => {
      const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return;
      reducir(f, url => { P.foto = url; pintar(); guardar(); });
    };
    const nom = $('dcpNombre'), fr = $('dcpFrase');
    nom.oninput = () => { P.nombre = nom.value; ajustarNombre(); $('dcpDueña').textContent = P.nombre || ''; guardar(); };
    fr.oninput = () => { P.frase = fr.value; ajustarFrase(); guardar(); };
    [nom, fr].forEach(i => i.onkeydown = ev => { if (ev.key === 'Enter') i.blur(); });
    $('dcpSelBar').onclick = ev => {
      const a = ev.target.closest('button')?.dataset.a; const s = P.stk[sel]; if (!a) return;
      if (a === 'listo' || !s) { elegir(-1); return; }
      if (a === 'mas') s.w = Math.min(60, s.w * 1.15);
      if (a === 'menos') s.w = Math.max(7, s.w / 1.15);
      if (a === 'girar') s.g = ((s.g || 0) + 15) % 360;
      if (a === 'quitar') { P.stk.splice(sel, 1); sel = -1; }
      pintarStk(); guardar();
    };
    document.addEventListener('pointerdown', ev => { if (sel >= 0 && !ev.target.closest('.dcp-stk-item, #dcpSelBar')) elegir(-1); });
    arrastre();
    pintar();
  }

  function panel(si) {
    $('dcpPanel').hidden = !si; $('dcpDecoBtn').hidden = si; $('dcpAbrir').hidden = si;
    $('dcpEscena').classList.toggle('decorando', si);
    if (si) $('dcpPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); else elegir(-1);
  }

  function bandeja() {
    const b = $('dcpStks'); if (!b || b.dataset.listo) return; b.dataset.listo = '1';
    let html = `<p>Brillitos</p><div class="dcp-emojis">${EMOJIS.map(x => `<button type="button" data-e="${x}">${x}</button>`).join('')}</div>`;
    if (window.EF_STK) {
      const { base: bs, grupos } = window.EF_STK;
      html += Object.entries(grupos).map(([g, ns]) => `<p>${esc(g)}</p><div class="dcp-ilus">${ns.map(n => `<button type="button" data-s="${bs}${n}.webp"><img src="${bs}${n}_t.webp" alt="" loading="lazy"></button>`).join('')}</div>`).join('');
    }
    b.innerHTML = html;
    b.onclick = ev => {
      const btn = ev.target.closest('button'); if (!btn) return;
      if (P.stk.length >= MAX_STK) return aviso(`Puedes poner hasta ${MAX_STK} stickers en la portada`);
      const n = P.stk.length, giros = [-10, 6, -4, 12, -8, 3, 9, -12];
      P.stk.push(btn.dataset.e ? { e: btn.dataset.e, x: 25 + (n * 23) % 55, y: 20 + (n * 17) % 60, w: 13, g: giros[n % 8] } : { s: btn.dataset.s, x: 25 + (n * 23) % 55, y: 20 + (n * 17) % 60, w: 24, g: giros[n % 8] / 2 });
      pintarStk(); elegir(P.stk.length - 1); guardar();
      $('dcpTapa').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  }

  function reducir(archivo, listo) {
    const r = new FileReader();
    r.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 520 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); listo(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => aviso('No se pudo leer esa foto. Prueba con otra.');
      img.src = ev.target.result;
    };
    r.readAsDataURL(archivo);
  }

  // ---------------- pintar la portada ----------------
  function pintar() {
    const t = $('dcpLibro'); if (!t) return;
    const c = COLORES[P.color] || COLORES.rosa;
    t.style.setProperty('--tapa', c[0]); t.style.setProperty('--tapa2', c[1]); t.style.setProperty('--tinta', c[2]);
    t.classList.toggle('oscura', P.color === 'vino' || P.color === 'noche');
    $('dcpFlor').innerHTML = P.foto ? `<div class="dcp-foto"><img src="${P.foto}" alt=""></div>` : (P.flor ? `<img src="${IMG}${P.flor}.webp" alt="">` : '');
    $('dcpFlor').classList.toggle('vacia', !P.foto && !P.flor);
    const nom = $('dcpNombre'), fr = $('dcpFrase');
    if (document.activeElement !== nom) nom.value = P.nombre || '';
    if (document.activeElement !== fr) fr.value = P.frase || '';
    $('dcpDueña').textContent = P.nombre || '';
    ajustarNombre();
    document.querySelectorAll('#dcpEscena .dcp-colores button').forEach(b => b.classList.toggle('on', b.dataset.c === P.color));
    document.querySelectorAll('#dcpEscena .dcp-flores button').forEach(b => b.classList.toggle('on', P.foto ? b.dataset.f === 'foto' : b.dataset.f === (P.flor || '')));
    const fe = document.querySelector('.dcp-papel-fecha'); if (fe) fe.textContent = $('diario-fecha-hoy')?.textContent || '';
    pintarStk();
  }
  function ajustarNombre() {
    const n = $('dcpNombre'); if (!n) return; const largo = (n.value || n.placeholder).length;
    n.style.fontSize = (largo <= 8 ? 15 : largo <= 12 ? 12.5 : largo <= 16 ? 10 : 8) + 'cqw';
    ajustarFrase();
  }
  function ajustarFrase() {   // la frase siempre cabe dentro del marco, sin tocar las orillas
    const f = $('dcpFrase'); if (!f) return; const largo = (f.value || f.placeholder).length;
    let t = largo <= 28 ? 3.6 : largo <= 36 ? 3.2 : largo <= 46 ? 2.8 : 2.4;
    f.style.fontSize = t + 'cqw';
    for (let i = 0; i < 8 && f.clientWidth && f.scrollWidth > f.clientWidth + 1; i++) { t -= .2; f.style.fontSize = t + 'cqw'; }
  }
  function pintarStk() {
    const capa = $('dcpStk'); if (!capa) return;
    capa.innerHTML = P.stk.map((s, i) => `<div class="dcp-stk-item${i === sel ? ' sel' : ''}" data-i="${i}" style="left:${s.x}%;top:${s.y}%;width:${s.w}%;--g:${s.g || 0}deg">${s.e ? `<span style="font-size:${s.w * 0.62}cqw">${s.e}</span>` : `<img src="${esc(s.s)}" alt="" draggable="false">`}</div>`).join('');
    $('dcpSelBar').hidden = sel < 0;
  }
  function elegir(i) {
    sel = i;
    document.querySelectorAll('#dcpStk .dcp-stk-item').forEach(el => el.classList.toggle('sel', +el.dataset.i === i));
    const bar = $('dcpSelBar'); if (bar) bar.hidden = i < 0;
  }

  function arrastre() {
    const capa = $('dcpStk'); let d = null;
    capa.addEventListener('pointerdown', ev => {
      const it = ev.target.closest('.dcp-stk-item'); if (!it || abierto) return;
      ev.preventDefault(); const i = +it.dataset.i; const r = capa.getBoundingClientRect();
      d = { i, r, x0: ev.clientX, y0: ev.clientY, sx: P.stk[i].x, sy: P.stk[i].y, movio: false };
      if (sel !== i) elegir(i);
      try { it.setPointerCapture(ev.pointerId); } catch (e) { }
    });
    capa.addEventListener('pointermove', ev => {
      if (!d) return; const s = P.stk[d.i]; if (!s) return;
      const dx = (ev.clientX - d.x0) / d.r.width * 100, dy = (ev.clientY - d.y0) / d.r.height * 100;
      if (Math.abs(dx) + Math.abs(dy) > 0.6) d.movio = true;
      s.x = Math.max(0, Math.min(100, d.sx + dx)); s.y = Math.max(0, Math.min(100, d.sy + dy));
      const el = capa.querySelector(`[data-i="${d.i}"]`); if (el) { el.style.left = s.x + '%'; el.style.top = s.y + '%'; }
    });
    const fin = () => { if (d && d.movio) guardar(); d = null; };
    capa.addEventListener('pointerup', fin); capa.addEventListener('pointercancel', fin);
  }

  // ---------------- guardar / cargar ----------------
  function guardar() {
    try { localStorage.setItem('ef-portada', JSON.stringify(P)); } catch (e) { }
    clearTimeout(tGuardar);
    tGuardar = setTimeout(() => fetch('/api/diario/portada', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(P) })
      .then(r => r.ok ? null : r.json().then(j => j.error && aviso(j.error))).catch(() => { }), 900);
  }
  async function cargar() {
    if (cargada) return; cargada = true;
    try {
      const r = await fetch('/api/diario/portada', { credentials: 'include' }); if (!r.ok) return;
      const d = await r.json();
      if (d && Object.keys(d).length) { P = Object.assign(base(), d); try { localStorage.setItem('ef-portada', JSON.stringify(P)); } catch (e) { } pintar(); }
    } catch (e) { cargada = false; }
  }

  // ---------------- abrir y cerrar ----------------
  const espera = ms => new Promise(r => setTimeout(r, ms));
  async function abrir() {
    if (ocupado || abierto) return; ocupado = true;
    panel(false); document.activeElement?.blur?.();
    audio();
    try {
      if (window.efCandado && efCandado.activo()) {
        const ok = await efCandado.pedir();
        if (!ok) { ocupado = false; return; }
      }
      const L = $('dcpLibro');
      L.classList.add('llave'); sonLlave();           // la llave entra y gira
      await espera(950);
      L.classList.add('suelta');                       // la correa se suelta
      await espera(520);
      L.classList.add('abriendo'); sonHoja();          // la tapa se abre
      await espera(1150);
      mostrarAbierto(true);
    } finally { ocupado = false; }
  }
  function mostrarAbierto(si) {
    abierto = si;
    const sec = $('seccion-diario'); sec?.classList.toggle('dcp-cerrado', !si); sec?.classList.toggle('dcp-abierto', si);
    if (si) {
      $('dcpLibro')?.classList.remove('llave', 'suelta', 'abriendo', 'cerrando');
      if (typeof dcMostrarHojas === 'function') try { dcMostrarHojas(); } catch (e) { }
      document.dispatchEvent(new Event('dcp-abierto'));
    }
  }
  async function cerrarLibro(animar) {
    if (!$('dcpEscena')) return;
    if (!abierto) { mostrarAbierto(false); return; }
    mostrarAbierto(false);
    if (!animar) return;
    const L = $('dcpLibro');
    L.classList.add('abriendo', 'suelta', 'sinTrans'); void L.offsetWidth; L.classList.remove('sinTrans');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    await espera(30); L.classList.remove('abriendo'); sonHoja();
    await espera(1000); L.classList.remove('suelta'); clic(0.25, 2400, 0.4);
  }
  window.dcpCerrar = cerrarLibro;
  window.dcpCampo = (k, v) => { if (v === undefined) return P[k]; P[k] = v; guardar(); };
  document.addEventListener('ef-candado-cerrar', () => cerrarLibro(false));

  // cada vez que entra al diario lo encuentra cerrado
  const orig = window.mostrarSeccion;
  if (typeof orig === 'function') {
    window.mostrarSeccion = function (id) {
      const r = orig.apply(this, arguments);
      if (id === 'diario') { montar(); cerrarLibro(false); pintar(); cargar(); }
      return r;
    };
  }

  // ---------------- pasar las hojas como un libro de verdad ----------------
  const pasarOrig = window.dcPasar;
  if (typeof pasarOrig === 'function') {
    let volteando = false;
    const copia = el => {
      const c = el.cloneNode(true); const a = el.querySelectorAll('textarea,input'), b = c.querySelectorAll('textarea,input');
      a.forEach((x, i) => { if (b[i]) b[i].value = x.value; });
      c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); c.removeAttribute('id');
      c.querySelectorAll('.sel,.abierta').forEach(x => x.classList.remove('sel', 'abierta'));
      c.classList.remove('visible', 'pasada'); c.classList.add('dcp-copia'); return c;
    };
    window.dcPasar = function (dir) {
      const total = (typeof dcHojas === 'function') ? dcHojas().length : 0;
      const ancho = typeof dcAncho === 'function' && dcAncho();
      const paso = ancho ? 2 : 1, destino = dcHoja + dir * paso;
      if (destino < 1 || destino > total || (ancho && dir > 0 && dcHoja + 2 > total)) return pasarOrig(dir);
      sonHoja();
      if (!ancho || volteando || matchMedia('(prefers-reduced-motion: reduce)').matches) return pasarOrig(dir);
      // pantalla ancha: la hoja de la derecha gira sobre el lomo y cae a la izquierda
      const libro = $('dcLibro'), hojas = dcHojas();
      const L = hojas[dcHoja - 1], R = hojas[dcHoja]; if (!L) return pasarOrig(dir);
      const lomo = libro.querySelector('.dc-lomo'); const mitad = (lomo ? lomo.offsetWidth : 34) / 2;
      const ref = dir > 0 ? (R || L) : L;
      const caraA = dir > 0 ? (R ? copia(R) : null) : copia(L);
      const fija = copia(dir > 0 ? L : (R || L));   // la página del otro lado se queda quieta mientras gira
      const fijaRef = dir > 0 ? L : (R || L);
      const medir = el => ({ offsetLeft: el.offsetLeft, offsetTop: el.offsetTop, offsetWidth: el.offsetWidth, offsetHeight: el.offsetHeight });
      const cajaRef = medir(ref), cajaFija = medir(fijaRef);
      pasarOrig(dir);
      const nuevas = dcHojas(), L2 = nuevas[dcHoja - 1], R2 = nuevas[dcHoja];
      const caraB = dir > 0 ? (L2 ? copia(L2) : null) : (R2 ? copia(R2) : null);
      volteando = true;
      const caja = (el, r) => Object.assign(el.style, { left: r.offsetLeft + 'px', top: r.offsetTop + 'px', width: r.offsetWidth + 'px', height: r.offsetHeight + 'px' });
      const hoja = document.createElement('div'); hoja.className = 'dcp-volteo ' + (dir > 0 ? 'sig' : 'ant'); caja(hoja, cajaRef);
      hoja.style.transformOrigin = dir > 0 ? `${-mitad}px 50%` : `calc(100% + ${mitad}px) 50%`;
      const f = document.createElement('div'); f.className = 'dcp-cara'; if (caraA) f.appendChild(caraA);
      const b = document.createElement('div'); b.className = 'dcp-cara atras'; if (caraB) b.appendChild(caraB);
      hoja.append(f, b);
      const quieta = document.createElement('div'); quieta.className = 'dcp-quieta'; caja(quieta, cajaFija); quieta.appendChild(fija);
      libro.append(quieta, hoja);
      hoja.addEventListener('animationend', () => { hoja.remove(); quieta.remove(); volteando = false; }, { once: true });
      setTimeout(() => { hoja.remove(); quieta.remove(); volteando = false; }, 1400);
    };
  }

  function aviso(t) {
    if (typeof mostrarNotificacion === 'function') return mostrarNotificacion(t);
    const d = document.createElement('div'); d.className = 'cd-aviso'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000);
  }

  // si la app ya abrió en el diario
  if (document.getElementById('seccion-diario')?.classList.contains('activa')) { montar(); cerrarLibro(false); cargar(); }
})();

// =====================================================================
// 📖 Por dentro: recibimiento, fecha bonita, flor del mes y hojas que giran
// =====================================================================
(() => {
  const $ = id => document.getElementById(id);
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const PREGUNTAS = [
    '¿Qué te hizo sonreír hoy, aunque fuera un poquito?', '¿De qué te sientes orgullosa esta semana?', 'Escribe tres cosas por las que hoy das gracias.',
    '¿Qué necesita tu corazón en este momento?', '¿Qué le dirías a la niña que fuiste?', '¿Qué sueño quieres que no se te olvide?',
    '¿Qué te dio paz hoy?', '¿Qué estás aprendiendo de ti últimamente?', '¿A quién quieres agradecerle algo y por qué?',
    '¿Qué cosa pequeña te haría feliz mañana?', '¿Qué te gustaría soltar hoy?', 'Describe un momento bonito que quieras guardar para siempre.',
    '¿Qué palabra quieres que defina este mes?', '¿Qué te hace sentir tú misma?', '¿Qué hiciste hoy por ti?',
    '¿Qué te preocupa, y qué parte de eso sí está en tus manos?', '¿Cómo se vería tu día perfecto?', '¿Qué cualidad tuya admiras?',
    '¿Qué te inspiró esta semana?', 'Escríbete una cartita de amor.', '¿Qué límite quieres cuidar más?',
    '¿Qué te gustaría que pasara este año?', '¿Qué canción describe cómo te sientes hoy?', '¿Qué te enseñó un momento difícil?',
    '¿Con quién te sientes en casa?', '¿Qué agradeces de tu cuerpo hoy?', '¿Qué pequeño paso te acerca a tu meta?',
    '¿Qué te hace reír siempre?', '¿Qué quieres celebrar hoy?', '¿Qué te dirías si fueras tu mejor amiga?', '¿Qué cosa nueva quieres intentar?'];
  const FRASES = ['Lo que sientes merece un lugar bonito.', 'Aquí puedes ser tú, sin filtros.', 'Cada página es un abrazo para ti.', 'Escribir también es cuidarte.', 'Tu historia vale la pena contarla.'];
  const ADORNO = `<svg viewBox="0 0 120 14" aria-hidden="true"><path d="M2 7h44M74 7h44" stroke="currentColor" stroke-width=".9"/><path d="M60 1c4 4 4 8 0 12-4-4-4-8 0-12Zm-8 6c2-3 6-3 8 0-2 3-6 3-8 0Zm16 0c-2-3-6-3-8 0 2 3 6 3 8 0Z" fill="currentColor"/></svg>`;
  const hoy = () => new Date();
  const diaDelAnio = d => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const esqMes = m => `/journal/img/esquina-${m}.webp?v=10`;
  const elegida = () => { const v = window.dcpCampo ? dcpCampo('esq') : null; return (v === 0 || v) ? +v : null; };
  const esq = m => esqMes(elegida() ?? m);
  const NOMBRES_FLOR = ['Tulipanes', 'Rosas', 'Narcisos', 'Lavanda', 'Peonía', 'Hibisco', 'Zinnias', 'Girasoles', 'Lisianthus', 'Lirios', 'Crisantemos', 'Amarilis'];
  const esc = t => String(t || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nombre = () => { try { const p = JSON.parse(localStorage.getItem('ef-portada') || '{}'); if (p.nombre) return p.nombre; } catch (e) { } try { const u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || {}; return (u.nombre || '').trim().split(' ')[0]; } catch (e) { return ''; } };
  const ancho = () => typeof dcAncho === 'function' && dcAncho();
  const sonar = () => window.efSonidos?.hoja();
  let enBien = false, girando = false;

  // ---------- la página doble de bienvenida ----------
  function armarBien() {
    const libro = $('dcLibro'); if (!libro) return null;
    let b = $('dcpBien');
    if (!b) { b = document.createElement('div'); b.id = 'dcpBien'; b.className = 'dcp-bien'; libro.appendChild(b); }
    const d = hoy(), m = d.getMonth(), n = nombre();
    let escritas = 0; try { escritas = (typeof dcPaginas === 'function' ? dcPaginas() : []).length; } catch (e) { }
    b.innerHTML = `
      <div class="dcp-bpag izq">
        <img class="dcp-besq" src="${esq(m)}" alt="">
        <div class="dcp-bdueña">
          <p class="dcp-bpert">Este diario pertenece a</p>
          <b>${esc(n) || 'mí'}</b>
          <span class="dcp-badorno">${ADORNO}</span>
          <p class="dcp-bcita">${FRASES[diaDelAnio(d) % FRASES.length]}</p>
          ${escritas ? `<p class="dcp-bcuenta">Llevas ${escritas} ${escritas === 1 ? 'página escrita' : 'páginas escritas'} 💗</p>` : ''}
        </div>
        ${window.efBucaro ? `<div class="dcp-bq izq-bq">${efBucaro()}</div>` : ''}
      </div>
      <div class="dcp-bpag der">
        <p class="dcp-bmini">Diario de ${esc(n) || 'mí'}</p>
        <p class="dcp-bsem">${DIAS[d.getDay()]}</p>
        <div class="dcp-bnum">${d.getDate()}</div>
        <div class="dcp-bmes">${MESES[m]}</div>
        <span class="dcp-badorno">${ADORNO}</span>
        <p class="dcp-bpt">Para hoy</p>
        <p class="dcp-bpre">${PREGUNTAS[diaDelAnio(d) % PREGUNTAS.length]}</p>
        <button type="button" class="dcp-bescribir" id="dcpEscribir">✍️ Escribir mi página de hoy</button>
        <button type="button" class="dcp-bleer" id="dcpLeer">📖 Leer lo que he escrito</button>
        <img class="dcp-besq2" src="${esq(m)}" alt="">
        ${window.efBucaro ? `<div class="dcp-bq der-bq">${efBucaro()}</div>` : ''}
      </div>
      <button type="button" class="dcp-bflor" id="dcpCambiarFlor">🌸 Cambiar flor</button>`;
    $('dcpEscribir').onclick = irEscribir;
    $('dcpCambiarFlor').onclick = elegirFlor;
    $('dcpLeer').onclick = () => { const a = document.querySelector('#seccion-diario .dc-anteriores'); a && a.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    return b;
  }

  function elegirFlor() {
    let v = $('dcpFlores'); if (v) { v.remove(); return; }
    const actual = elegida(), mes = hoy().getMonth();
    v = document.createElement('div'); v.id = 'dcpFlores'; v.className = 'dcp-flores-mes';
    v.innerHTML = `<p>Escoge la flor de tu diario</p><div>
      <button type="button" data-m="" class="${actual === null ? 'on' : ''}"><img src="${esqMes(mes)}" alt=""><span>La del mes ✨</span></button>
      ${NOMBRES_FLOR.map((n, i) => `<button type="button" data-m="${i}" class="${actual === i ? 'on' : ''}"><img src="${esqMes(i)}" alt="" loading="lazy"><span>${n}</span></button>`).join('')}</div>
      <button type="button" class="dcp-flores-cerrar">Cerrar</button>`;
    $('dcpBien').appendChild(v);
    v.onclick = ev => {
      if (ev.target.closest('.dcp-flores-cerrar')) return v.remove();
      const b = ev.target.closest('[data-m]'); if (!b) return;
      window.dcpCampo && dcpCampo('esq', b.dataset.m === '' ? null : +b.dataset.m);
      v.remove(); window.efSonidos?.clic(0, 2600, .3);
      armarBien(); estadoFlechas();
      const he = document.querySelector('.dcp-hesq'); if (he) he.src = esq(hoy().getMonth());
      $('dcpBien')?.style.setProperty('--dcp-esq', `url(${esq(hoy().getMonth())})`);
    };
  }

  function estadoFlechas() {
    if (!enBien) return;
    const t = $('dcHojaTxt'); if (t) t.textContent = 'Bienvenida';
    $('dcAnterior')?.classList.add('apagada'); $('dcSiguiente')?.classList.remove('apagada');
  }

  function mostrarBien() {
    const b = armarBien(); if (!b) return;
    enBien = true; b.hidden = false; b.className = 'dcp-bien';
    b.style.setProperty('--dcp-esq', `url(${esq(hoy().getMonth())})`);
    if (typeof dcHoja !== 'undefined') { dcHoja = 1; try { dcMostrarHojas(); } catch (e) { } }
    estadoFlechas();
  }

  const copia = el => {
    const c = el.cloneNode(true); const a = el.querySelectorAll('textarea,input'), bb = c.querySelectorAll('textarea,input');
    a.forEach((x, i) => { if (bb[i]) bb[i].value = x.value; });
    c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); c.removeAttribute('id');
    c.classList.remove('visible', 'pasada'); c.classList.add('dcp-copia'); return c;
  };
  function hojaQueGira(clase, origen, frente, atras, caja) {
    const h = document.createElement('div'); h.className = 'dcp-volteo ' + clase;
    Object.assign(h.style, caja, { transformOrigin: origen });
    const f = document.createElement('div'); f.className = 'dcp-cara'; if (frente) f.appendChild(frente);
    const a = document.createElement('div'); a.className = 'dcp-cara atras'; if (atras) a.appendChild(atras);
    h.append(f, a); $('dcLibro').appendChild(h); return h;
  }
  const medir = el => ({ left: el.offsetLeft + 'px', top: el.offsetTop + 'px', width: el.offsetWidth + 'px', height: el.offsetHeight + 'px' });

  function irEscribir() {
    if (!enBien || girando) return; const b = $('dcpBien'); if (!b) return;
    girando = true; sonar(); enBien = false;
    const fin = () => { b.hidden = true; b.className = 'dcp-bien'; girando = false; try { dcMostrarHojas(); } catch (e) { } setTimeout(() => $('diario-texto-entrada')?.focus({ preventScroll: true }), 50); };
    if (ancho()) {
      const der = b.querySelector('.der'), h1 = (typeof dcHojas === 'function' ? dcHojas() : [])[0];
      const lomo = $('dcLibro').querySelector('.dc-lomo'), mitad = (lomo ? lomo.offsetWidth : 34) / 2;
      const s = hojaQueGira('sig', `${-mitad}px 50%`, copia(der), h1 ? copia(h1) : null, medir(der));
      b.classList.add('sin-der');
      s.addEventListener('animationend', () => { s.remove(); fin(); }, { once: true });
    } else {
      b.classList.add('sale');
      setTimeout(fin, 720);
    }
  }
  function volverBien() {
    if (girando) return; const b = armarBien(); if (!b) return;
    girando = true; sonar();
    if (ancho()) {
      b.hidden = false; b.className = 'dcp-bien sin-der'; enBien = true; estadoFlechas();
      const izq = b.querySelector('.izq'), der = b.querySelector('.der'), h1 = dcHojas()[0];
      const lomo = $('dcLibro').querySelector('.dc-lomo'), mitad = (lomo ? lomo.offsetWidth : 34) / 2;
      const s = hojaQueGira('ant', `calc(100% + ${mitad}px) 50%`, h1 ? copia(h1) : null, copia(der), medir(izq));
      s.addEventListener('animationend', () => { s.remove(); b.classList.remove('sin-der'); girando = false; }, { once: true });
    } else {
      b.hidden = false; b.className = 'dcp-bien sale'; enBien = true; estadoFlechas();
      void b.offsetWidth; requestAnimationFrame(() => { b.classList.remove('sale'); setTimeout(() => { girando = false; }, 720); });
    }
  }

  // ---------- flechas, deslizar y esquinita doblada ----------
  const pasar = window.dcPasar;
  if (typeof pasar === 'function') {
    window.dcPasar = function (dir) {
      if (girando) return;
      if (enBien) { if (dir > 0) irEscribir(); return; }
      if (dir < 0 && dcHoja <= 1) return volverBien();
      if (dir > 0) {   // en la última hoja: sale otra hoja en blanco y gira
        const total = dcHojas().length, paso = ancho() ? 2 : 1;
        if (dcHoja + paso > total) {
          if (total - 1 >= DC_MAX_HOJAS_EXTRA) {
            const t = 'Llegaste a la última hoja de hoy 💗 Guarda tu diario y mañana sigues en hojas nuevas.';
            if (typeof mostrarNotificacion === 'function') mostrarNotificacion(t); else alert(t);
            return;
          }
          dcCrearHojaExtra(''); if (ancho() && dcHoja + 2 > dcHojas().length && dcHojas().length - 1 < DC_MAX_HOJAS_EXTRA) dcCrearHojaExtra('');
          try { dcMostrarHojas(); dcPintarDeco(); } catch (e) { }
        }
      }
      return pasar(dir);
    };
  }
  const mostrarOrig = window.dcMostrarHojas;
  if (typeof mostrarOrig === 'function') {
    window.dcMostrarHojas = function () {
      const r = mostrarOrig.apply(this, arguments);
      try {
        if (enBien) estadoFlechas();
        else $('dcSiguiente')?.classList.remove('apagada');
        if (!enBien && dcHoja <= 1) $('dcAnterior')?.classList.remove('apagada');   // atrás vuelve a la bienvenida
      } catch (e) { }
      return r;
    };
  }

  function adornarHojas() {
    const libro = $('dcLibro'); if (!libro) return;
    // fecha bonita en la primera hoja
    const cab = libro.querySelector('.dc-hoja[data-n="1"] .dc-hoja-cab');
    if (cab && !cab.querySelector('.dcp-fecha')) {
      const d = hoy();
      cab.insertAdjacentHTML('afterbegin', `<div class="dcp-fecha"><b>${d.getDate()}</b><span><i>${MESES[d.getMonth()]}</i><small>${DIAS[d.getDay()]}</small></span></div>`);
      cab.insertAdjacentHTML('beforeend', `<img class="dcp-hesq" src="${esq(d.getMonth())}" alt="">`);
      const ta = $('diario-texto-entrada'); if (ta && !ta.dataset.dcp) { ta.dataset.dcp = '1'; ta.placeholder = 'Querido diario…'; }
    }
    if (!$('dcpDoblez')) {
      const dz = document.createElement('button'); dz.type = 'button'; dz.id = 'dcpDoblez'; dz.className = 'dcp-doblez'; dz.setAttribute('aria-label', 'Pasar la hoja');
      dz.onclick = () => window.dcPasar(1); libro.appendChild(dz);
    }
  }

  document.addEventListener('dcp-abierto', () => {
    adornarHojas(); mostrarBien();
    const libro = $('dcLibro');
    if (libro) window.scrollTo({ top: libro.getBoundingClientRect().top + scrollY - (ancho() ? 24 : 70), behavior: 'smooth' });
  });
  document.addEventListener('DOMContentLoaded', adornarHojas);
  if (document.readyState !== 'loading') adornarHojas();
})();
