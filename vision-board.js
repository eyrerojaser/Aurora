// ============================================================
// EL AÑO DONDE FLOREZCO · tablero de visión
// Se guarda como JSON en /api/vision-board (columna html_content)
// ============================================================
(function () {
    const FONDOS = {
        rosa:      { n: 'Rosa suave', css: 'linear-gradient(160deg,#FFF4F8 0%,#FBE1EC 55%,#F6D3E2 100%)', claro: true },
        crema:     { n: 'Crema',      css: 'linear-gradient(160deg,#FFFBF4 0%,#F8EEDF 60%,#F2E2CB 100%)', claro: true },
        lavanda:   { n: 'Lavanda',    css: 'linear-gradient(160deg,#F8F3FF 0%,#EADFF8 60%,#DCCDF1 100%)', claro: true },
        atardecer: { n: 'Atardecer',  css: 'linear-gradient(170deg,#FFE9D6 0%,#FBD0CF 45%,#E9B8D6 100%)', claro: true },
        salvia:    { n: 'Salvia',     css: 'linear-gradient(160deg,#F5F9F2 0%,#E1ECDD 60%,#CFE0CB 100%)', claro: true },
        noche:     { n: 'Noche',      css: 'radial-gradient(120% 90% at 50% 0%,#6B3B6E 0%,#4A2850 55%,#2E1934 100%)', claro: false },
    };
    // fondos con imagen (los mismos de Mi collage, en formato vertical)
    const FI = '/static/images/collage/fondos/';
    const fImg = (n, nombre, archivo) => ({ n: nombre, img: FI + archivo, css: `url(${FI}${archivo}) center/cover`, mini: `url(${FI}${n}_t.jpg) center/cover`, claro: true });
    Object.assign(FONDOS, {
        floresCorazones: fImg('flores-corazones', 'Flores y corazones', 'flores-corazones-vertical.jpg'),
        papelRasgado:    fImg('papel-rasgado-rosa', 'Papel rasgado', 'papel-rasgado-rosa-vertical.jpg'),
        marcoRosa:       fImg('marco-cuadros-rosa', 'Marco rosa', 'marco-cuadros-rosa-vertical.jpg'),
        cuadrosLila:     fImg('cuadros-lila-flores', 'Cuadros lila', 'cuadros-lila-flores-vertical.jpg'),
        floresLila:      fImg('flores-lila', 'Flores lila', 'flores-lila-vertical.jpg'),
        cuadrosRosaP:    fImg('cuadros-rosa', 'Cuadros rosa', 'cuadros-rosa.jpg'),
        corazones:       fImg('corazones', 'Corazones', 'corazones.jpg'),
        acuarela:        fImg('acuarela', 'Acuarela', 'acuarela.jpg'),
        lunaresOro:      fImg('lunares-oro', 'Lunares oro', 'lunares-oro.jpg'),
        kraft:           fImg('kraft', 'Papel kraft', 'kraft.jpg'),
        cuaderno:        fImg('cuaderno', 'Cuaderno', 'cuaderno.jpg'),
    });
    const GRUPOS_FONDO = { 'Colores': ['rosa', 'crema', 'lavanda', 'atardecer', 'salvia', 'noche'],
        'Flores': ['floresCorazones', 'papelRasgado', 'marcoRosa', 'cuadrosLila', 'floresLila'],
        'Diseños y papeles': ['cuadrosRosaP', 'corazones', 'acuarela', 'lunaresOro', 'kraft', 'cuaderno'] };
    const miniF = f => f.mini || f.css;
    const COLORES_TXT = ['#8B4789', '#B48C3C', '#C2577E', '#4A3740', '#FFFFFF'];
    const FRASES = {
        'Para mí': ['Este es mi año', 'Yo me elijo', 'Soy suficiente', 'Florezco cada día', 'Confío en mí', 'Me trato con amor', 'Brillo a mi manera', 'Soy mi prioridad'],
        'Mi vida': ['Mi casa, mi paz', 'Viajo, descubro, vivo', 'Amo y soy amada', 'Mi cuerpo es mi hogar', 'Vivo con calma', 'Mi familia, mi tesoro', 'Tiempo para mí', 'Una vida que me encanta'],
        'Mis sueños': ['Merezco abundancia', 'Mi proyecto florece', 'Todo es posible', 'Lo hago con miedo y lo hago', 'Mis sueños son válidos', 'Libertad financiera', 'Lo estoy logrando', 'Paso a paso'],
        'Salud y bienestar': ['Me muevo con alegría', 'Duermo en paz', 'Como rico y sano', 'Mi mente en calma', 'Fuerte por dentro y por fuera'],
        'Fe y gratitud': ['Gracias, Dios', 'Todo obra para bien', 'Agradecida y bendecida', 'Lo que es para mí, llega', 'Confío en el proceso'],
    };
    const STICKERS = {
        'Flores': ['🌸', '🌷', '🌹', '🌺', '🪷', '🌻', '🌼', '💐', '🌿', '🦋'],
        'Brillo': ['✨', '💫', '🌟', '⭐', '🌙', '☀️', '🌈', '👑', '💎', '🎀'],
        'Amor': ['💗', '💕', '💖', '🤍', '💜', '🫶', '💌', '🥰', '💝', '🕊️'],
        'Mi vida': ['🏡', '✈️', '🌴', '📚', '🧘‍♀️', '💪', '💰', '🎓', '☕', '🥂'],
    };
    const PALABRAS = ['FLORECER', 'PAZ', 'ABUNDANCIA', 'VALENTÍA', 'AMOR', 'LIBERTAD', 'CONFIANZA', 'ALEGRÍA', 'EQUILIBRIO', 'PLENITUD'];
    const MIRAR = ['Respira. Imagínate ahí.', 'Siente que ya es tuyo.', 'Cada día das un paso hacia esta vida.',
        'Lo que ves con el corazón, florece.', 'Te mereces todo esto.'];

    let datos = { v: 2, fondo: 'rosa', palabra: '', items: [] };
    let sel = null;              // id seleccionado
    let cargado = false;
    let tGuardar = null;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const nuevoId = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));
    const azar = a => a[Math.floor(Math.random() * a.length)];
    const bonita = p => p ? p.charAt(0) + p.slice(1).toLowerCase() : '';

    // ---------- guardar / cargar ----------
    function marcar(texto) { const g = $('vbGuardado'); if (g) g.textContent = texto; }
    function guardar() {
        clearTimeout(tGuardar);
        marcar('Guardando…');
        tGuardar = setTimeout(async () => {
            try {
                const r = await fetch('/api/vision-board', {
                    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ html_content: JSON.stringify(datos) })
                });
                marcar(r.ok ? 'Guardado ✓' : 'No se pudo guardar');
            } catch (e) { marcar('Sin conexión, se guarda luego'); }
            try { localStorage.setItem('vbTablero2027', JSON.stringify(datos)); } catch (e) { }
            setTimeout(() => marcar(''), 2200);
        }, 900);
    }

    function desdeHtmlViejo(html) {
        // convierte el tablero anterior (HTML) en elementos nuevos
        const d = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
        const items = [];
        d.querySelectorAll('img').forEach((img, i) => {
            const src = img.getAttribute('src') || '';
            if (src.startsWith('data:image') || src.startsWith('/')) items.push({ id: nuevoId(), t: 'foto', src, x: 25 + (i % 2) * 50, y: 22 + Math.floor(i / 2) * 30, w: 40, g: (i % 2 ? 4 : -4), ar: 1, cap: '' });
        });
        d.querySelectorAll('.sticker-element').forEach((el, i) => {
            const e = (el.childNodes[0]?.textContent || el.textContent || '').trim().slice(0, 4);
            if (e) items.push({ id: nuevoId(), t: 'sticker', e, x: 15 + (i * 17) % 70, y: 85, tam: 11, g: 0 });
        });
        d.querySelectorAll('.frase-element, [contenteditable]').forEach((el, i) => {
            const txt = (el.innerText || el.textContent || '').replace(/[×+−🗑️]/g, '').trim().slice(0, 80);
            if (txt) items.push({ id: nuevoId(), t: 'frase', txt, x: 50, y: 12 + i * 10, tam: 7, g: 0, est: 'script', color: COLORES_TXT[0] });
        });
        return items;
    }

    async function cargar() {
        let guardado = null;
        try {
            const r = await fetch('/api/vision-board', { credentials: 'include' });
            const j = r.ok ? await r.json() : null;
            guardado = j && j.html_content;
        } catch (e) { }
        if (!guardado) { try { guardado = localStorage.getItem('vbTablero2027'); } catch (e) { } }
        let migrar = false;
        if (guardado && guardado.trim().startsWith('{')) {
            try { const j = JSON.parse(guardado); if (j && Array.isArray(j.items)) datos = { ...datos, ...j }; } catch (e) { }
        } else {
            let viejo = guardado;
            if (!viejo) { try { viejo = (JSON.parse(localStorage.getItem('visionBoard2026') || 'null') || {}).html; } catch (e) { } }
            if (viejo) { datos.items = desdeHtmlViejo(viejo); migrar = datos.items.length > 0; }
        }
        try {
            const p = localStorage.getItem('palabraAño2026');
            if (!datos.palabra && p) { datos.palabra = p; migrar = true; }
        } catch (e) { }
        cargado = true;
        pintar();
        if (migrar) guardar();
        migrarMetasDelAnio();
        window.dispatchEvent(new Event('vb-cargado'));
    }

    async function migrarMetasDelAnio() {
        // las metas que estaban en el año 2027 pasan a Mis metas (una sola vez)
        try {
            if (localStorage.getItem('metasAño2026Movidas')) return;
            const metas = JSON.parse(localStorage.getItem('metasAño2026') || '[]');
            if (!metas.length) { localStorage.setItem('metasAño2026Movidas', '1'); return; }
            for (const m of metas) {
                if (!m || !m.texto) continue;
                await fetch('/api/metas', {
                    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ titulo: m.texto, categoria: 'desarrollo', pasos: [] })
                }).then(async r => {
                    if (r.ok && m.completada) { const n = await r.json(); await fetch(`/api/metas/${n.id}`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ completada: true }) }); }
                });
            }
            localStorage.setItem('metasAño2026Movidas', '1');
        } catch (e) { }
    }

    // ---------- pintar ----------
    function htmlItem(it) {
        const s = it.id === sel;
        const base = `class="vb-item vb-${it.t}${s ? ' sel' : ''}" data-id="${it.id}" style="left:${it.x}%;top:${it.y}%;--g:${it.g || 0}deg;`;
        let cont;
        if (it.t === 'foto') {
            cont = `<div ${base}width:${it.w}%">
                <div class="vb-polaroid"><span class="vb-cinta"></span>
                  <div class="vb-foto-img" style="aspect-ratio:${it.ar || 1}"><img src="${esc(it.src)}" alt="" draggable="false"></div>
                  <p class="vb-cap">${esc(it.cap || '')}</p></div>`;
        } else if (it.t === 'img') {
            cont = `<div ${base}width:${it.w}%"><img class="vb-img-it" src="${esc(it.src)}" alt="" draggable="false">`;
        } else if (it.t === 'sticker') {
            cont = `<div ${base}font-size:${it.tam}cqw">${esc(it.e)}`;
        } else {
            cont = `<div ${base}font-size:${it.tam}cqw;color:${esc(it.color || '#8B4789')}" data-est="${it.est || 'script'}">${esc(it.txt)}`;
        }
        if (s) {
            cont += `<button type="button" class="vb-h vb-h-borrar" data-h="borrar" aria-label="Quitar">×</button>
                <button type="button" class="vb-h vb-h-girar" data-h="girar" aria-label="Girar">↻</button>
                <button type="button" class="vb-h vb-h-tam" data-h="tam" aria-label="Agrandar o achicar">⤡</button>
                ${it.t !== 'sticker' && it.t !== 'img' ? `<button type="button" class="vb-h vb-h-editar" data-h="editar" aria-label="Escribir">✎</button>` : ''}
                <button type="button" class="vb-h vb-h-frente" data-h="frente" aria-label="Traer al frente">⬆</button>`;
        }
        return cont + '</div>';
    }

    function pintar() {
        const t = $('vbTablero'); if (!t) return;
        t.dataset.fondo = datos.fondo in FONDOS ? datos.fondo : 'rosa';
        t.style.background = FONDOS[t.dataset.fondo].css;
        t.style.backgroundSize = 'cover';
        t.innerHTML = datos.items.map(htmlItem).join('') + (datos.items.length ? '' : `<div class="vb-vacio" id="vbVacio">
            <p class="vb-vacio-t">¿Cómo se ve tu 2027?</p>
            <p>Imagina tu hogar, tu cuerpo, tus amores, tus viajes, tu dinero y tu paz. Pon aquí fotos y frases de esa vida.</p></div>`);
        $('vbPalabra').textContent = bonita(datos.palabra) || 'Elige tu palabra';
        $('vbPalabra').classList.toggle('vacia', !datos.palabra);
    }

    // ---------- tocar, mover, agrandar, girar ----------
    const punteros = new Map();
    let gesto = null;
    function rect() { return $('vbTablero').getBoundingClientRect(); }
    function itemDe(id) { return datos.items.find(i => i.id === id); }
    function centroPx(it) { const r = rect(); return { x: r.left + r.width * it.x / 100, y: r.top + r.height * it.y / 100 }; }
    function tamDe(it) { return (it.t === 'foto' || it.t === 'img') ? it.w : it.tam; }
    function ponerTam(it, v) { if (it.t === 'foto') it.w = lim(v, 14, 95); else if (it.t === 'img') it.w = lim(v, 5, 100); else it.tam = lim(v, it.t === 'sticker' ? 5 : 3.5, it.t === 'sticker' ? 40 : 22); }
    function aplicar(it) {
        const el = $('vbTablero').querySelector(`[data-id="${it.id}"]`); if (!el) return;
        el.style.left = it.x + '%'; el.style.top = it.y + '%'; el.style.setProperty('--g', (it.g || 0) + 'deg');
        if (it.t === 'foto' || it.t === 'img') el.style.width = it.w + '%'; else el.style.fontSize = it.tam + 'cqw';
    }

    function alBajar(e) {
        const t = $('vbTablero');
        const h = e.target.closest('.vb-h');
        const el = e.target.closest('.vb-item');
        if (h && el) {
            e.preventDefault();
            const it = itemDe(el.dataset.id); if (!it) return;
            const accion = h.dataset.h;
            if (accion === 'borrar') { datos.items = datos.items.filter(i => i !== it); sel = null; pintar(); guardar(); return; }
            if (accion === 'editar') { vbEditar(it.id); return; }
            if (accion === 'frente') { datos.items = datos.items.filter(i => i !== it).concat(it); pintar(); guardar(); return; }
            const c = centroPx(it);
            gesto = { tipo: accion, it, c, d0: Math.hypot(e.clientX - c.x, e.clientY - c.y), tam0: tamDe(it),
                a0: Math.atan2(e.clientY - c.y, e.clientX - c.x), g0: it.g || 0 };
            t.setPointerCapture(e.pointerId);
            return;
        }
        if (!el) { if (sel) { sel = null; pintar(); } return; }
        e.preventDefault();
        const it = itemDe(el.dataset.id); if (!it) return;
        punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
        t.setPointerCapture(e.pointerId);
        if (sel !== it.id) { sel = it.id; pintar(); }
        if (punteros.size === 2) {
            const [p1, p2] = [...punteros.values()];
            gesto = { tipo: 'pellizco', it, d0: Math.hypot(p2.x - p1.x, p2.y - p1.y), a0: Math.atan2(p2.y - p1.y, p2.x - p1.x), tam0: tamDe(it), g0: it.g || 0 };
        } else {
            const r = rect();
            gesto = { tipo: 'mover', it, sx: e.clientX, sy: e.clientY, x0: it.x, y0: it.y, r, movido: false };
        }
    }
    function alMover(e) {
        if (!gesto) return;
        if (punteros.has(e.pointerId)) punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const it = gesto.it;
        if (gesto.tipo === 'mover' && punteros.size < 2) {
            const dx = e.clientX - gesto.sx, dy = e.clientY - gesto.sy;
            if (Math.abs(dx) + Math.abs(dy) > 3) gesto.movido = true;
            it.x = lim(gesto.x0 + dx / gesto.r.width * 100, 0, 100);
            it.y = lim(gesto.y0 + dy / gesto.r.height * 100, 0, 100);
        } else if (gesto.tipo === 'pellizco' && punteros.size >= 2) {
            const [p1, p2] = [...punteros.values()];
            const d = Math.hypot(p2.x - p1.x, p2.y - p1.y), a = Math.atan2(p2.y - p1.y, p2.x - p1.x);
            ponerTam(it, gesto.tam0 * d / (gesto.d0 || 1));
            it.g = Math.round(gesto.g0 + (a - gesto.a0) * 180 / Math.PI);
        } else if (gesto.tipo === 'tam') {
            const d = Math.hypot(e.clientX - gesto.c.x, e.clientY - gesto.c.y);
            ponerTam(it, gesto.tam0 * d / (gesto.d0 || 1));
        } else if (gesto.tipo === 'girar') {
            const a = Math.atan2(e.clientY - gesto.c.y, e.clientX - gesto.c.x);
            let g = gesto.g0 + (a - gesto.a0) * 180 / Math.PI;
            for (const s of [0, 90, -90, 180, -180]) if (Math.abs(g - s) < 4) g = s;   // se endereza solo cerca de 0°
            it.g = Math.round(g);
        }
        aplicar(it);
    }
    function alSoltar(e) {
        punteros.delete(e.pointerId);
        if (!gesto) return;
        if (punteros.size === 1 && gesto.tipo === 'pellizco') {
            const [p] = [...punteros.values()];
            gesto = { tipo: 'mover', it: gesto.it, sx: p.x, sy: p.y, x0: gesto.it.x, y0: gesto.it.y, r: rect(), movido: true };
            return;
        }
        if (punteros.size === 0) { gesto = null; guardar(); }
    }

    // ---------- agregar ----------
    function agregar(it) {
        it.id = nuevoId();
        datos.items.push(it); sel = it.id; pintar(); guardar();
    }
    window.vbFotos = function (ev) {
        const archivos = [...(ev.target.files || [])].slice(0, 8);
        ev.target.value = '';
        archivos.forEach((f, i) => {
            const usar = (src) => {
                const img = new Image();
                img.onload = () => {
                    const ar = lim(img.width / img.height, 0.6, 1.7);
                    agregar({ t: 'foto', src, x: lim(30 + Math.random() * 40, 20, 80), y: lim(25 + Math.random() * 45 + i * 4, 15, 85), w: 40, ar: +ar.toFixed(3), g: Math.round(Math.random() * 10 - 5), cap: '' });
                };
                img.src = src;
            };
            if (typeof leerFotoReducida === 'function') leerFotoReducida(f, e => usar(e.target.result));
            else { const r = new FileReader(); r.onload = e => usar(e.target.result); r.readAsDataURL(f); }
        });
    };

    // ---------- hojas ----------
    function abrirHoja(html) { $('vbHojaCuerpo').innerHTML = html; $('vbVelo').hidden = false; document.body.classList.add('mt-sin-scroll'); }
    window.vbCerrar = function () { $('vbVelo').hidden = true; document.body.classList.remove('mt-sin-scroll'); };

    let fraseEst = 'script', fraseColor = COLORES_TXT[0];
    window.vbHoja = function (tipo) {
        if (tipo === 'frase') {
            fraseColor = FONDOS[datos.fondo]?.claro === false ? '#FFFFFF' : COLORES_TXT[0];
            abrirHoja(`<h2>Una frase para tu visión</h2>
              <input id="vbFraseTxt" class="vb-campo" maxlength="80" placeholder="Escribe la tuya…" autocomplete="off">
              ${Object.entries(FRASES).map(([g, fs]) => `<p class="vb-etq">${g}</p><div class="vb-chips">${fs.map(f => `<button type="button" onclick="vbFraseRapida(this.textContent)">${esc(f)}</button>`).join('')}</div>`).join('')}
              <p class="vb-etq">Estilo</p>
              <div class="vb-chips" id="vbEstilos">
                <button type="button" class="sel vb-script" data-e="script" onclick="vbEstilo('script')">Cursiva</button>
                <button type="button" class="vb-serif" data-e="serif" onclick="vbEstilo('serif')">Clásica</button>
                <button type="button" class="vb-mayus" data-e="mayus" onclick="vbEstilo('mayus')">MAYÚSCULAS</button>
              </div>
              <p class="vb-etq">Color</p>
              <div class="vb-colores" id="vbColores">${COLORES_TXT.map(c => `<button type="button" style="background:${c}" class="${c === fraseColor ? 'sel' : ''}" data-c="${c}" onclick="vbColor('${c}')" aria-label="Color"></button>`).join('')}</div>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="vbCerrar()">Cerrar</button>
              <button type="button" class="vb-btn-pri" onclick="vbFraseRapida(document.getElementById('vbFraseTxt').value)">Poner en mi tablero</button></div>`);
            fraseEst = 'script';
        } else if (tipo === 'sticker') {
            const ilus = window.EF_STK ? Object.entries(window.EF_STK.grupos).map(([g, ns]) => `<p class="vb-etq">${g}</p><div class="cl-decos">${ns.map(n => `<button type="button" onclick="vbStkImg('${window.EF_STK.base}${n}.webp', 26)"><img src="${window.EF_STK.base}${n}_t.webp" alt="" loading="lazy"></button>`).join('')}</div>`).join('') : '';
            const deco = window.EF_DECO ? Object.entries(window.EF_DECO.grupos).map(([g, ns]) => `<p class="vb-etq">${g}</p><div class="cl-decos">${ns.map(n => `<button type="button" onclick="vbStkImg('${window.EF_DECO.base}${n}.png', ${window.EF_DECO.ancho(n)})"><img src="${window.EF_DECO.base}${n}.png" alt="" loading="lazy"></button>`).join('')}</div>`).join('') : '';
            abrirHoja(`<h2>Stickers y decoración</h2>${ilus}${deco}<p class="vb-etq" style="margin-top:1.2rem">Emojis</p>${Object.entries(STICKERS).map(([g, es]) => `<p class="vb-etq">${g}</p><div class="vb-stickers">${es.map(s => `<button type="button" onclick="vbSticker('${s}')">${s}</button>`).join('')}</div>`).join('')}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="vbCerrar()">Listo</button></div>`);
        } else if (tipo === 'fondo') {
            abrirHoja(`<h2>Fondo de tu tablero</h2>${Object.entries(GRUPOS_FONDO).map(([g, ks]) => `<p class="vb-etq">${g}</p><div class="vb-fondos">${ks.map(k => { const f = FONDOS[k]; return `<button type="button" class="${k === datos.fondo ? 'sel' : ''}" style="background:${miniF(f)}" onclick="vbFondo('${k}')"><span class="${f.img ? 'cl-f-img' : ''}" style="color:${f.claro ? '#5E4452' : '#fff'}">${f.n}</span></button>`; }).join('')}</div>`).join('')}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="vbCerrar()">Listo</button></div>`);
        }
    };
    window.vbEstilo = function (e) { fraseEst = e; document.querySelectorAll('#vbEstilos button').forEach(b => b.classList.toggle('sel', b.dataset.e === e)); };
    window.vbColor = function (c) { fraseColor = c; document.querySelectorAll('#vbColores button').forEach(b => b.classList.toggle('sel', b.dataset.c === c)); };
    window.vbFraseRapida = function (txt) {
        txt = (txt || '').trim(); if (!txt) { $('vbFraseTxt')?.focus(); return; }
        agregar({ t: 'frase', txt, x: 50, y: lim(15 + Math.random() * 70, 10, 90), tam: fraseEst === 'script' ? 9 : 6, g: Math.round(Math.random() * 6 - 3), est: fraseEst, color: fraseColor });
        vbCerrar();
    };
    window.vbSticker = function (s) {
        agregar({ t: 'sticker', e: s, x: lim(15 + Math.random() * 70, 8, 92), y: lim(10 + Math.random() * 80, 8, 92), tam: 12, g: Math.round(Math.random() * 20 - 10) });
        vbCerrar();
    };
    // stickers ilustrados y decoraciones: se ponen en el lugar más libre, con tamaño parejo
    function lugarLibre() {
        let mejor = { x: 50, y: 50 }, dmax = -1;
        for (let k = 0; k < 40; k++) {
            const x = 18 + Math.random() * 64, y = 14 + Math.random() * 72;
            const d = datos.items.length ? Math.min(...datos.items.map(i => Math.hypot(i.x - x, i.y - y))) : 100;
            if (d > dmax) { dmax = d; mejor = { x, y }; }
        }
        return mejor;
    }
    window.vbStkImg = function (src, ancho) {
        const img = new Image();
        img.onload = () => {
            const ar = img.width / img.height, p = lugarLibre();
            agregar({ t: 'img', src, x: p.x, y: p.y, w: ar > 3 ? 70 : +(ar >= 1 ? ancho : ancho * Math.max(0.45, ar)).toFixed(1), ar: +ar.toFixed(3), g: Math.round(Math.random() * 10 - 5) });
            vbCerrar();
        };
        img.src = src;
    };
    window.vbFondo = function (k) {
        const antes = FONDOS[datos.fondo]?.claro !== false;
        datos.fondo = k;
        // si el fondo pasa a oscuro, las frases en ciruela se vuelven blancas (y al revés)
        const ahora = FONDOS[k].claro;
        if (antes !== ahora) datos.items.forEach(i => { if (i.t === 'frase') { if (!ahora && i.color !== '#FFFFFF') i.color = '#FFFFFF'; else if (ahora && i.color === '#FFFFFF') i.color = COLORES_TXT[0]; } });
        pintar(); guardar();
        document.querySelectorAll('.vb-fondos button').forEach(b => b.classList.toggle('sel', b.getAttribute('onclick').includes(`'${k}'`)));
    };
    window.vbEditar = function (id) {
        const it = itemDe(id); if (!it) return;
        const foto = it.t === 'foto';
        abrirHoja(`<h2>${foto ? 'Escribe algo bajo tu foto' : 'Cambia tu frase'}</h2>
          <input id="vbEditTxt" class="vb-campo" maxlength="${foto ? 40 : 80}" value="${esc(foto ? (it.cap || '') : it.txt)}" placeholder="${foto ? 'Ej.: Mi casa soñada' : ''}" autocomplete="off">
          ${foto ? '' : `<p class="vb-etq">Color</p><div class="vb-colores" id="vbColores">${COLORES_TXT.map(c => `<button type="button" style="background:${c}" class="${c === it.color ? 'sel' : ''}" data-c="${c}" onclick="vbColor('${c}')" aria-label="Color"></button>`).join('')}</div>`}
          <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="vbCerrar()">Cancelar</button>
          <button type="button" class="vb-btn-pri" onclick="vbEditarListo('${id}')">Guardar</button></div>`);
        fraseColor = it.color || COLORES_TXT[0];
        setTimeout(() => $('vbEditTxt')?.focus(), 200);
    };
    window.vbEditarListo = function (id) {
        const it = itemDe(id); if (!it) return;
        const v = ($('vbEditTxt')?.value || '').trim();
        if (it.t === 'foto') it.cap = v; else if (v) { it.txt = v; it.color = fraseColor; }
        vbCerrar(); pintar(); guardar();
    };

    // ---------- palabra del año ----------
    window.vbPalabraAbrir = function () {
        abrirHoja(`<h2>Mi palabra del año</h2>
          <p class="vb-ayuda-h">Una sola palabra que te guíe en 2027. Cuando dudes, vuelve a ella.</p>
          <input id="vbPalabraTxt" class="vb-campo vb-campo-grande" maxlength="20" value="${esc(datos.palabra)}" placeholder="FLORECER" autocomplete="off">
          <div class="vb-chips">${PALABRAS.map(p => `<button type="button" onclick="document.getElementById('vbPalabraTxt').value=this.textContent">${p}</button>`).join('')}</div>
          <label class="vb-check"><input type="checkbox" id="vbPalabraEnTablero"> Ponerla también en mi tablero</label>
          <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="vbCerrar()">Cancelar</button>
          <button type="button" class="vb-btn-pri" onclick="vbPalabraListo()">Guardar mi palabra</button></div>`);
    };
    window.vbPalabraListo = function () {
        const p = ($('vbPalabraTxt')?.value || '').trim().toUpperCase().slice(0, 20);
        datos.palabra = p;
        if (p && $('vbPalabraEnTablero')?.checked) {
            datos.items.push({ id: nuevoId(), t: 'frase', txt: p, x: 50, y: 50, tam: 9, g: 0, est: 'mayus', color: FONDOS[datos.fondo]?.claro === false ? '#FFFFFF' : '#B48C3C' });
        }
        vbCerrar(); pintar(); guardar();
        if (p && window.hadaDecir) window.hadaDecir(`${p}: qué palabra tan bonita para tu año ✨`);
    };

    // ---------- dibujar el tablero en una imagen ----------
    async function dibujar(ancho, alto, conMarco) {
        try { await Promise.all([document.fonts.load('40px "Great Vibes"'), document.fonts.load('600 40px Lora'), document.fonts.load('italic 40px Lora')]); } catch (e) { }
        const c = document.createElement('canvas'); c.width = ancho; c.height = alto;
        const x = c.getContext('2d');
        const f = FONDOS[datos.fondo] || FONDOS.rosa;
        // fondo
        const fondoCss = f.css;
        const colores = (fondoCss.match(/#[0-9A-Fa-f]{6}/g) || ['#FFF4F8', '#F6D3E2']);
        const gr = x.createLinearGradient(0, 0, ancho * 0.4, alto);
        colores.forEach((col, i) => gr.addColorStop(i / Math.max(1, colores.length - 1), col));
        x.fillStyle = gr; x.fillRect(0, 0, ancho, alto);
        const cubrir = (im, X, Y, W2, H2) => { const e = Math.max(W2 / im.width, H2 / im.height); x.drawImage(im, X + (W2 - im.width * e) / 2, Y + (H2 - im.height * e) / 2, im.width * e, im.height * e); };
        const bgImg = f.img ? await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = f.img; }) : null;
        if (bgImg && !conMarco) { x.save(); cubrir(bgImg, 0, 0, ancho, alto); x.restore(); }
        let ox = 0, oy = 0, W = ancho, H = alto;
        if (conMarco) {
            // tablero 4:5 centrado en una pantalla de teléfono, con la palabra arriba
            W = ancho * 0.9; H = W * 1.25; ox = (ancho - W) / 2; oy = alto * 0.2;
            x.fillStyle = f.claro ? '#B48C3C' : '#F3D9A6';
            x.textAlign = 'center';
            x.font = `500 ${ancho * 0.032}px "Lora", serif`;
            x.fillText('MI  PALABRA  2027', ancho / 2, alto * 0.105);
            x.fillStyle = f.claro ? '#8B4789' : '#FFFFFF';
            x.font = `${ancho * 0.11}px "Great Vibes", cursive`;
            x.fillText(datos.palabra ? datos.palabra.charAt(0) + datos.palabra.slice(1).toLowerCase() : 'El año donde florezco', ancho / 2, alto * 0.165);
        }
        if (bgImg && conMarco) { x.save(); x.beginPath(); x.rect(ox, oy, W, H); x.clip(); cubrir(bgImg, ox, oy, W, H); x.restore(); }
        const imgs = await Promise.all(datos.items.map(it => (it.t !== 'foto' && it.t !== 'img') ? null : new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = it.src; })));
        datos.items.forEach((it, k) => {
            x.save();
            x.translate(ox + W * it.x / 100, oy + H * it.y / 100);
            x.rotate((it.g || 0) * Math.PI / 180);
            if (it.t === 'img') {
                const dw = W * it.w / 100, dh = dw / (it.ar || 1);
                if (imgs[k]) x.drawImage(imgs[k], -dw / 2, -dh / 2, dw, dh);
            } else if (it.t === 'foto') {
                const pw = W * it.w / 100, pad = pw * 0.05, iw = pw - 2 * pad, ih = iw / (it.ar || 1), ph = ih + pad + pw * 0.16;
                x.shadowColor = 'rgba(80,40,60,.22)'; x.shadowBlur = pw * 0.06; x.shadowOffsetY = pw * 0.02;
                x.fillStyle = '#FFFFFF'; x.fillRect(-pw / 2, -ph / 2, pw, ph);
                x.shadowColor = 'transparent';
                const im = imgs[k];
                if (im) {
                    const s = Math.max(iw / im.width, ih / im.height), sw = iw / s, sh = ih / s;
                    x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, -pw / 2 + pad, -ph / 2 + pad, iw, ih);
                }
                // cinta
                x.fillStyle = 'rgba(246, 201, 218, .75)';
                x.save(); x.rotate(-0.06); x.fillRect(-pw * 0.17, -ph / 2 - pw * 0.04, pw * 0.34, pw * 0.09); x.restore();
                if (it.cap) {
                    x.fillStyle = '#6E4A5E'; x.textAlign = 'center'; x.textBaseline = 'middle';
                    x.font = `${pw * 0.085}px "Great Vibes", cursive`;
                    x.fillText(it.cap, 0, ph / 2 - pw * 0.08, pw * 0.92);
                }
            } else {
                const tam = W * it.tam / 100;
                x.textAlign = 'center'; x.textBaseline = 'middle';
                if (it.t === 'sticker') { x.font = `${tam}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.fillText(it.e, 0, 0); }
                else {
                    x.fillStyle = it.color || '#8B4789';
                    x.font = it.est === 'script' ? `${tam}px "Great Vibes", cursive` : it.est === 'mayus' ? `600 ${tam * 0.8}px "Lora", serif` : `italic ${tam}px "Lora", serif`;
                    const txt = it.est === 'mayus' ? it.txt.toUpperCase() : it.txt;
                    // partir en líneas como en la pantalla (máx. ~90% del tablero)
                    const max = W * 0.86, palabras = txt.split(' '), lineas = [];
                    let l = '';
                    palabras.forEach(p => { const t = l ? l + ' ' + p : p; if (x.measureText(t).width > max && l) { lineas.push(l); l = p; } else l = t; });
                    lineas.push(l);
                    const lh = tam * (it.est === 'script' ? 1.05 : 1.2);
                    lineas.forEach((ln, i) => x.fillText(ln, 0, (i - (lineas.length - 1) / 2) * lh));
                }
            }
            x.restore();
        });
        if (conMarco) {
            x.textAlign = 'center'; x.fillStyle = f.claro ? 'rgba(110,74,94,.7)' : 'rgba(255,255,255,.75)';
            x.font = `italic ${ancho * 0.03}px "Lora", serif`;
            x.fillText('Lo que imagino con el corazón, florece.', ancho / 2, oy + H + alto * 0.055);
            x.font = `500 ${ancho * 0.022}px "Lora", serif`;
            x.fillText('NACIÓ LA REINA', ancho / 2, alto * 0.965);
        }
        return c;
    }

    window.vbFondoPantalla = async function () {
        if (!datos.items.length) { vbHoja('frase'); return; }
        marcar('Creando tu imagen…');
        try {
            const c = await dibujar(1080, 1920, true);
            const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
            const archivo = new File([blob], 'mi-vision-2027.jpg', { type: 'image/jpeg' });
            marcar('');
            if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
                try { await navigator.share({ files: [archivo], title: 'Mi visión 2027' }); return; } catch (e) { if (e.name === 'AbortError') return; }
            }
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = 'mi-vision-2027.jpg';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
        } catch (e) { marcar('No se pudo crear la imagen'); }
    };

    // ---------- mirar mi visión ----------
    let tMirar = null;
    window.vbMirar = function () {
        if (!datos.items.length) { vbHoja('frase'); return; }
        sel = null; pintar();
        const caja = $('vbMirarCaja');
        const copia = $('vbTablero').cloneNode(true); copia.removeAttribute('id'); copia.classList.add('vb-tablero-mirar');
        caja.innerHTML = ''; caja.appendChild(copia);
        $('vbMirarPalabra').textContent = bonita(datos.palabra);
        const fr = $('vbMirarFrase'); let i = 0; fr.textContent = MIRAR[0];
        clearInterval(tMirar);
        tMirar = setInterval(() => { fr.classList.add('cambia'); setTimeout(() => { fr.textContent = MIRAR[++i % MIRAR.length]; fr.classList.remove('cambia'); }, 500); }, 4500);
        $('vbMirar').hidden = false;
        document.body.classList.add('mt-sin-scroll');
    };
    window.vbMirarCerrar = function () { clearInterval(tMirar); $('vbMirar').hidden = true; document.body.classList.remove('mt-sin-scroll'); };

    // ---------- inicio ----------
    document.addEventListener('DOMContentLoaded', () => {
        const t = $('vbTablero'); if (!t) return;
        t.addEventListener('pointerdown', alBajar);
        t.addEventListener('pointermove', alMover);
        t.addEventListener('pointerup', alSoltar);
        t.addEventListener('pointercancel', alSoltar);
        t.addEventListener('dblclick', e => { const el = e.target.closest('.vb-item'); if (el && !el.classList.contains('vb-sticker')) vbEditar(el.dataset.id); });
        pintar();
    });
    // script.js llama a esta función al abrir la sección
    // para las otras partes de la página (anio-extra.js)
    window.vbDatos = () => datos;
    window.vbGuardarDatos = guardar;
    window.cargarVisionBoardDelServidor = function () { if (!cargado) cargar(); else pintar(); };
})();
