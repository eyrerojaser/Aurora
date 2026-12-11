// ============================================================
// MI COLLAGE · un espacio libre para crear, decorar y compartir
// Varios collages, formatos para Instagram / historias / fondo de pantalla.
// Se guarda como JSON en /api/collage (columna html_content).
// Usa los estilos del tablero de visión (vision.css: vb-item, vb-h, vb-hoja…)
// ============================================================
(function () {
    const FORMATOS = {
        cuadrado: { n: 'Post cuadrado', ar: 1, ico: '⬜', px: [1080, 1080] },
        vertical: { n: 'Post vertical', ar: 4 / 5, ico: '🖼️', px: [1080, 1350] },
        historia: { n: 'Historia', ar: 9 / 16, ico: '📱', px: [1080, 1920] },
    };
    const IMG = '/static/images/collage/';
    const foto = (n, nombre, claro = true) => ({ n: nombre, css: `url(${IMG}fondos/${n}.jpg) center/cover`, mini: `url(${IMG}fondos/${n}_t.jpg) center/cover`, img: `${IMG}fondos/${n}.jpg`, claro });
    // fondos de Eyre: una imagen para cada formato (cuadrado, vertical, historia)
    const fotoF = (n, nombre) => ({ n: nombre, porFormato: true, base: `${IMG}fondos/${n}`, mini: `url(${IMG}fondos/${n}_t.jpg) center/cover`, claro: true,
        css: `url(${IMG}fondos/${n}-cuadrado.jpg) center/cover` });
    const FONDOS = {
        rosa:      { n: 'Rosa',      css: 'linear-gradient(160deg,#FFF4F8,#F6D3E2)', claro: true },
        crema:     { n: 'Crema',     css: 'linear-gradient(160deg,#FFFBF4,#F2E2CB)', claro: true },
        lavanda:   { n: 'Lavanda',   css: 'linear-gradient(160deg,#F8F3FF,#DCCDF1)', claro: true },
        durazno:   { n: 'Durazno',   css: 'linear-gradient(170deg,#FFF1E6,#F9C9B6)', claro: true },
        menta:     { n: 'Menta',     css: 'linear-gradient(160deg,#F2FBF7,#CBEBDD)', claro: true },
        cielo:     { n: 'Cielo',     css: 'linear-gradient(160deg,#F2F8FF,#C9DDF5)', claro: true },
        rojito:    { n: 'Rojito',    css: 'linear-gradient(160deg,#FFF1F1,#F4BDBD)', claro: true },
        coral:     { n: 'Coral',     css: 'linear-gradient(160deg,#FFF3EE,#F7B8A6)', claro: true },
        amarillo:  { n: 'Amarillo',  css: 'linear-gradient(160deg,#FFFCEB,#F8E3A0)', claro: true },
        salvia:    { n: 'Salvia',    css: 'linear-gradient(160deg,#F4F8F1,#C9D8C1)', claro: true },
        dorado:    { n: 'Dorado',    css: 'linear-gradient(160deg,#FBF4E4,#E4C989)', claro: true },
        blanco:    { n: 'Blanco',    css: 'linear-gradient(160deg,#FFFFFF,#F6F3F4)', claro: true },
        floresCorazones:   fotoF('flores-corazones', 'Flores y corazones'),
        papelRasgadoRosa:  fotoF('papel-rasgado-rosa', 'Papel rasgado'),
        marcoCuadrosRosa:  fotoF('marco-cuadros-rosa', 'Marco rosa'),
        cuadrosLilaFlores: fotoF('cuadros-lila-flores', 'Cuadros lila'),
        floresLila:        fotoF('flores-lila', 'Flores lila'),
        corazones:     foto('corazones', 'Corazones'),
        acuarela:      foto('acuarela', 'Acuarela'),
        cuadrosRosa:   foto('cuadros-rosa', 'Cuadros rosa'),
        cuadrosRojo:   foto('cuadros-rojo', 'Cuadros rojo'),
        cuadrosLila:   foto('cuadros-lila', 'Cuadros lila'),
        lunaresOro:    foto('lunares-oro', 'Lunares oro'),
        kraft:         foto('kraft', 'Papel kraft'),
        cuaderno:      foto('cuaderno', 'Cuaderno'),
        cuadricula:    foto('cuadricula', 'Cuadrícula'),
        puntos:    { n: 'Puntitos',  css: 'radial-gradient(#F2B8CB 1.6px, transparent 1.8px) 0 0/22px 22px, #FFF6F9', claro: true },
        rayas:     { n: 'Rayas',     css: 'repeating-linear-gradient(90deg,#FFF6F9 0 18px,#FBE3EC 18px 36px)', claro: true },
        cuadros:   { n: 'Cuadritos', css: 'linear-gradient(#F4D9E3 1px, transparent 1px) 0 0/24px 24px, linear-gradient(90deg,#F4D9E3 1px, #FFFAFC 1px) 0 0/24px 24px', claro: true },
        ciruela:   { n: 'Ciruela',   css: 'radial-gradient(120% 90% at 50% 0%,#6B3B6E,#2E1934)', claro: false },
        negro:     { n: 'Negro',     css: 'linear-gradient(160deg,#2B2529,#121012)', claro: false },
    };
    // collages guardados con los fondos de flores anteriores
    Object.assign(FONDOS, { rosas: FONDOS.floresCorazones, rosasRosa: FONDOS.marcoCuadrosRosa, rosasLila: FONDOS.floresLila, florecitas: FONDOS.floresCorazones, florecitasMenta: FONDOS.floresLila });
    const GRUPOS_FONDO = { 'Colores': ['rosa', 'crema', 'lavanda', 'durazno', 'menta', 'cielo', 'rojito', 'coral', 'amarillo', 'salvia', 'dorado', 'blanco', 'ciruela', 'negro'],
        'Flores': ['floresCorazones', 'papelRasgadoRosa', 'marcoCuadrosRosa', 'cuadrosLilaFlores', 'floresLila'],
        'Diseños': ['cuadrosRosa', 'cuadrosRojo', 'cuadrosLila', 'lunaresOro', 'corazones', 'acuarela', 'puntos', 'rayas', 'cuadros'],
        'Papeles': ['kraft', 'cuaderno', 'cuadricula'] };
    const miniFondo = f => f.mini || f.css;
    const fmtImg = formato => formato === 'cuadrado' ? 'cuadrado' : formato === 'historia' ? 'historia' : 'vertical';
    const cssFondo = (f, formato) => f.porFormato ? `url(${f.base}-${fmtImg(formato)}.jpg) center/cover` : f.css;
    const imgFondo = (f, formato) => f.porFormato ? `${f.base}-${fmtImg(formato)}.jpg` : f.img;
    // decoraciones tipo scrapbook (PNG transparentes): [archivo, ancho inicial %, proporción ancho/alto]
    const DECOS = {
        'Papel rasgado': ['papel-blanco', 'papel-crema', 'papel-rosa', 'papel-lila', 'papel-cuaderno', 'papel-cuadricula', 'papel-kraft'],
        'Washi tape': ['washi-flores', 'washi-rayas', 'washi-cuadros', 'washi-puntos', 'washi-corazones', 'washi-menta', 'washi-rojo', 'washi-oro'],
        'Sobres y notas': ['sobre-abierto', 'sobre-abierto-lila', 'sobre-abierto-kraft', 'sobre', 'nota-amarilla', 'nota-rosa', 'boleto', 'etiqueta-kraft'],
        'Detalles': ['blonda-oro', 'blonda-blanca', 'clip-oro'],
    };
    // stickers ilustrados de Nació la Reina (webp con su miniatura _t)
    const STK = {"Mis hábitos": ["habitos-01", "habitos-02", "habitos-03", "habitos-04", "habitos-05", "habitos-06", "habitos-07", "habitos-08", "habitos-09", "habitos-10", "habitos-11", "habitos-12", "habitos-13", "habitos-14", "habitos-15", "habitos-16", "habitos-17", "habitos-18", "habitos-19", "habitos-20", "habitos-21", "habitos-22", "habitos-23", "habitos-24", "habitos-25", "habitos-26", "habitos-27", "habitos-28", "habitos-29"], "Encajes": ["encaje-01", "encaje-02", "encaje-03", "encaje-04", "encaje-05", "encaje-06", "encaje-07", "encaje-08", "encaje-09", "encaje-10", "encaje-11", "encaje-12", "encaje-13"], "Rosas vintage": ["rosas-01", "rosas-02", "rosas-03", "rosas-04", "rosas-05", "rosas-06", "rosas-07", "rosas-08", "rosas-09", "rosas-10", "rosas-11", "rosas-12", "rosas-13", "rosas-14", "rosas-15", "rosas-16", "rosas-17", "rosas-18", "rosas-19", "rosas-20"], "Café y dulzura": ["cafe-01", "cafe-02", "cafe-03", "cafe-04", "cafe-05", "cafe-06", "cafe-07", "cafe-08", "cafe-09", "cafe-10", "cafe-11", "cafe-12", "cafe-13", "cafe-14", "cafe-15", "cafe-16", "cafe-17", "cafe-18", "cafe-19", "cafe-20", "cafe-21", "cafe-22", "cafe-23", "cafe-24"], "Mi vida soñada": ["vida-01", "vida-02", "vida-03", "vida-04", "vida-05", "vida-06", "vida-07", "vida-08", "vida-09", "vida-10", "vida-11", "vida-12", "vida-14", "vida-15", "vida-16", "vida-17", "vida-18", "vida-19", "vida-20", "vida-21", "vida-22", "vida-23", "vida-24", "vida-26", "vida-28", "vida-29", "vida-30", "vida-31", "vida-33", "vida-34", "vida-35", "vida-36", "vida-37"]};
    window.EF_STK = { base: IMG + 'stk/', grupos: STK };
    window.EF_DECO = { base: IMG + 'deco/', grupos: DECOS, ancho: n => decoAncho(n) };   // el diario usa los mismos stickers
    const decoAncho = n => n.startsWith('washi') ? 38 : n.startsWith('papel') ? 40 : n.startsWith('blonda') ? 30 : n === 'clip-oro' ? 24 : n === 'etiqueta-kraft' ? 30 : n.startsWith('nota') ? 28 : 34;
    const MARCOS = { polaroid: 'Polaroid', simple: 'Borde blanco', redondo: 'Redondeada', circulo: 'Círculo', libre: 'Sin marco' };
    const COLORES_TXT = ['#8B4789', '#C2577E', '#B48C3C', '#4A3740', '#2F7F8C', '#FFFFFF'];
    const ESTILOS = { script: 'Cursiva', serif: 'Clásica', mayus: 'MAYÚSCULAS', manos: 'Moderna' };
    const FRASES = ['Mi momento', 'Amo mi vida', 'Gracias', 'Hoy elijo ser feliz', 'Sueña en grande', 'Mis favoritos', 'Recuerdos bonitos', 'Mi lugar feliz', 'Paso a paso', 'Florezco'];
    const STICKERS = {
        'Flores': ['🌸', '🌷', '🌹', '🌺', '🪷', '🌻', '🌼', '💐', '🌿', '🍀', '🦋', '🍃'],
        'Amor': ['💗', '💕', '💖', '🤍', '💜', '🩷', '🫶', '💌', '🥰', '💝', '😍', '💋'],
        'Brillo': ['✨', '💫', '🌟', '⭐', '🌙', '☀️', '🌈', '👑', '💎', '🎀', '🔮', '🪩'],
        'Dulce': ['🧸', '🍭', '🍰', '🧁', '🍓', '🍒', '🍑', '🍦', '🍩', '🍪', '🥐', '🧋'],
        'Mi vida': ['🏡', '✈️', '🌴', '📚', '🧘‍♀️', '💪', '💰', '🎓', '☕', '🥂', '📸', '🎨'],
        'Poder': ['🏆', '🎯', '🔥', '⚡', '🚀', '💯', '🙌', '👏', '🥇', '✅', '📈', '🦄'],
    };

    let todo = { v: 2, actual: null, collages: [] };
    let sel = null, cargado = false, tGuardar = null;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const nuevoId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));
    const actual = () => todo.collages.find(c => c.id === todo.actual) || todo.collages[0];

    // ---------- guardar / cargar ----------
    function marcar(t) { const g = $('clGuardado'); if (g) g.textContent = t; }
    function guardar() {
        clearTimeout(tGuardar); marcar('Guardando…');
        tGuardar = setTimeout(async () => {
            const c = actual(); if (c) c.fecha = new Date().toISOString();
            try {
                const r = await fetch('/api/collage', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ html_content: JSON.stringify(todo) }) });
                marcar(r.ok ? 'Guardado ✓' : 'No se pudo guardar');
            } catch (e) { marcar('Sin conexión'); }
            setTimeout(() => marcar(''), 2000);
        }, 900);
    }
    function nuevoCollage(formato = 'vertical', nombre) {
        const c = { id: nuevoId(), nombre: nombre || `Collage ${todo.collages.length + 1}`, formato, fondo: 'rosa', items: [], fecha: new Date().toISOString() };
        todo.collages.unshift(c); todo.actual = c.id; return c;
    }
    function desdeHtmlViejo(html) {
        const d = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
        const items = [];
        d.querySelectorAll('img').forEach((img, i) => {
            const src = img.getAttribute('src') || '';
            if (src.startsWith('data:image') || src.startsWith('/')) items.push({ id: nuevoId(), t: 'foto', src, x: 28 + (i % 2) * 44, y: 25 + Math.floor(i / 2) * 28, w: 40, ar: 1, g: i % 2 ? 4 : -4, marco: 'polaroid', cap: '' });
        });
        d.querySelectorAll('.sticker-element').forEach((el, i) => {
            const e = (el.childNodes[0]?.textContent || '').trim().slice(0, 4);
            if (e) items.push({ id: nuevoId(), t: 'sticker', e, x: 12 + (i * 15) % 76, y: 88, tam: 11, g: 0 });
        });
        d.querySelectorAll('[contenteditable]').forEach((el, i) => {
            const txt = (el.textContent || '').trim().slice(0, 80);
            if (txt) items.push({ id: nuevoId(), t: 'frase', txt, x: 50, y: 10 + i * 9, tam: 8, g: 0, est: 'script', color: COLORES_TXT[0] });
        });
        return items;
    }
    async function cargar() {
        let g = null;
        try { const r = await fetch('/api/collage', { credentials: 'include' }); const j = r.ok ? await r.json() : null; g = j && j.html_content; } catch (e) { }
        let migrar = false;
        if (g && g.trim().startsWith('{')) {
            try { const j = JSON.parse(g); if (Array.isArray(j.collages)) todo = j; } catch (e) { }
        } else if (g) {
            const items = desdeHtmlViejo(g);
            if (items.length) { const c = nuevoCollage('vertical', 'Mi primer collage'); c.items = items; migrar = true; }
        }
        if (!todo.collages.length) nuevoCollage('vertical', 'Mi collage');
        if (!actual()) todo.actual = todo.collages[0].id;
        cargado = true; pintar();
        if (migrar) guardar();
    }

    // ---------- pintar ----------
    function htmlItem(it) {
        const s = it.id === sel;
        const base = `class="vb-item vb-${it.t}${it.t === 'foto' ? ' cl-m-' + (it.marco || 'polaroid') : ''}${s ? ' sel' : ''}" data-id="${it.id}" style="left:${it.x}%;top:${it.y}%;--g:${it.g || 0}deg;`;
        let h;
        if (it.t === 'foto') {
            const m = it.marco || 'polaroid';
            const ar = m === 'circulo' ? 1 : (it.ar || 1);
            h = `<div ${base}width:${it.w}%"><div class="vb-polaroid">${m === 'polaroid' ? '<span class="vb-cinta"></span>' : ''}
                <div class="vb-foto-img" style="aspect-ratio:${ar}"><img src="${esc(it.src)}" alt="" draggable="false"></div>
                ${m === 'polaroid' ? `<p class="vb-cap">${esc(it.cap || '')}</p>` : ''}</div>`;
        } else if (it.t === 'deco') {
            h = `<div ${base}width:${it.w}%"><img class="cl-deco-img" src="${esc(it.src)}" alt="" draggable="false">`;
        } else if (it.t === 'sticker') {
            h = `<div ${base}font-size:${it.tam}cqw">${esc(it.e)}`;
        } else {
            h = `<div ${base}font-size:${it.tam}cqw;color:${esc(it.color)}" data-est="${it.est || 'script'}">${esc(it.txt)}`;
        }
        if (s) h += `<button type="button" class="vb-h vb-h-borrar" data-h="borrar" aria-label="Quitar">×</button>
            <button type="button" class="vb-h vb-h-girar" data-h="girar" aria-label="Girar">↻</button>
            <button type="button" class="vb-h vb-h-tam" data-h="tam" aria-label="Tamaño">⤡</button>
            ${it.t !== 'sticker' && it.t !== 'deco' ? `<button type="button" class="vb-h vb-h-editar" data-h="editar" aria-label="Editar">✎</button>` : ''}
            <button type="button" class="vb-h vb-h-frente" data-h="frente" aria-label="Al frente">⬆</button>`;
        return h + '</div>';
    }
    function pintar() {
        const c = actual(); if (!c || !$('clTablero')) return;
        const t = $('clTablero');
        const f = FORMATOS[c.formato] || FORMATOS.vertical;
        t.style.aspectRatio = String(f.ar);
        t.style.maxWidth = c.formato === 'historia' ? '360px' : '';
        t.style.background = cssFondo(FONDOS[c.fondo] || FONDOS.rosa, c.formato);
        t.dataset.fondo = c.fondo;
        t.innerHTML = c.items.map(htmlItem).join('') || `<div class="vb-vacio"><p class="vb-vacio-t">Crea algo bonito</p><p>Agrega fotos, frases y stickers. Muévelos, agrándalos y gíralos a tu gusto.</p></div>`;
        $('clNombre').textContent = c.nombre;
        $('clFormato').textContent = `${f.ico} ${f.n}`;
        $('clLista').innerHTML = todo.collages.map(x => {
            const fx = FORMATOS[x.formato] || FORMATOS.vertical;
            const foto = x.items.find(i => i.t === 'foto');
            return `<button type="button" class="cl-mini${x.id === c.id ? ' sel' : ''}" onclick="clAbrir('${x.id}')" style="background:${miniFondo(FONDOS[x.fondo] || FONDOS.rosa)}">
                <span class="cl-mini-cuadro" style="aspect-ratio:${fx.ar}">${foto ? `<img src="${esc(foto.src)}" alt="">` : (x.items.find(i => i.t === 'sticker')?.e || '🌸')}</span>
                <small>${esc(x.nombre)}</small></button>`;
        }).join('') + `<button type="button" class="cl-mini cl-mini-nuevo" onclick="clNuevo()"><span>＋</span><small>Nuevo</small></button>`;
    }

    // ---------- gestos (igual que el tablero de visión) ----------
    const punteros = new Map(); let gesto = null;
    const rect = () => $('clTablero').getBoundingClientRect();
    const itemDe = id => actual().items.find(i => i.id === id);
    const centroPx = it => { const r = rect(); return { x: r.left + r.width * it.x / 100, y: r.top + r.height * it.y / 100 }; };
    const tamDe = it => (it.t === 'foto' || it.t === 'deco') ? it.w : it.tam;
    const ponerTam = (it, v) => { if (it.t === 'foto') it.w = lim(v, 12, 98); else if (it.t === 'deco') it.w = lim(v, 5, 100); else it.tam = lim(v, it.t === 'sticker' ? 5 : 3.5, it.t === 'sticker' ? 45 : 26); };
    function aplicar(it) {
        const el = $('clTablero').querySelector(`[data-id="${it.id}"]`); if (!el) return;
        el.style.left = it.x + '%'; el.style.top = it.y + '%'; el.style.setProperty('--g', (it.g || 0) + 'deg');
        if (it.t === 'foto' || it.t === 'deco') el.style.width = it.w + '%'; else el.style.fontSize = it.tam + 'cqw';
    }
    function alBajar(e) {
        const t = $('clTablero'), h = e.target.closest('.vb-h'), el = e.target.closest('.vb-item');
        if (h && el) {
            e.preventDefault();
            const it = itemDe(el.dataset.id); if (!it) return;
            const a = h.dataset.h, c = actual();
            if (a === 'borrar') { c.items = c.items.filter(i => i !== it); sel = null; pintar(); guardar(); return; }
            if (a === 'editar') { clEditar(it.id); return; }
            if (a === 'frente') { c.items = c.items.filter(i => i !== it).concat(it); pintar(); guardar(); return; }
            const p = centroPx(it);
            gesto = { tipo: a, it, c: p, d0: Math.hypot(e.clientX - p.x, e.clientY - p.y), tam0: tamDe(it), a0: Math.atan2(e.clientY - p.y, e.clientX - p.x), g0: it.g || 0 };
            t.setPointerCapture(e.pointerId); return;
        }
        if (!el) { if (sel) { sel = null; pintar(); } return; }
        e.preventDefault();
        const it = itemDe(el.dataset.id); if (!it) return;
        punteros.set(e.pointerId, { x: e.clientX, y: e.clientY }); t.setPointerCapture(e.pointerId);
        if (sel !== it.id) { sel = it.id; pintar(); }
        if (punteros.size === 2) {
            const [p1, p2] = [...punteros.values()];
            gesto = { tipo: 'pellizco', it, d0: Math.hypot(p2.x - p1.x, p2.y - p1.y), a0: Math.atan2(p2.y - p1.y, p2.x - p1.x), tam0: tamDe(it), g0: it.g || 0 };
        } else gesto = { tipo: 'mover', it, sx: e.clientX, sy: e.clientY, x0: it.x, y0: it.y, r: rect() };
    }
    function alMover(e) {
        if (!gesto) return;
        if (punteros.has(e.pointerId)) punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const it = gesto.it;
        if (gesto.tipo === 'mover' && punteros.size < 2) {
            it.x = lim(gesto.x0 + (e.clientX - gesto.sx) / gesto.r.width * 100, 0, 100);
            it.y = lim(gesto.y0 + (e.clientY - gesto.sy) / gesto.r.height * 100, 0, 100);
        } else if (gesto.tipo === 'pellizco' && punteros.size >= 2) {
            const [p1, p2] = [...punteros.values()];
            ponerTam(it, gesto.tam0 * Math.hypot(p2.x - p1.x, p2.y - p1.y) / (gesto.d0 || 1));
            it.g = Math.round(gesto.g0 + (Math.atan2(p2.y - p1.y, p2.x - p1.x) - gesto.a0) * 180 / Math.PI);
        } else if (gesto.tipo === 'tam') {
            ponerTam(it, gesto.tam0 * Math.hypot(e.clientX - gesto.c.x, e.clientY - gesto.c.y) / (gesto.d0 || 1));
        } else if (gesto.tipo === 'girar') {
            let g = gesto.g0 + (Math.atan2(e.clientY - gesto.c.y, e.clientX - gesto.c.x) - gesto.a0) * 180 / Math.PI;
            for (const s of [0, 90, -90, 180, -180]) if (Math.abs(g - s) < 4) g = s;
            it.g = Math.round(g);
        }
        aplicar(it);
    }
    function alSoltar(e) {
        punteros.delete(e.pointerId);
        if (!gesto) return;
        if (punteros.size === 1 && gesto.tipo === 'pellizco') { const [p] = [...punteros.values()]; gesto = { tipo: 'mover', it: gesto.it, sx: p.x, sy: p.y, x0: gesto.it.x, y0: gesto.it.y, r: rect() }; return; }
        if (punteros.size === 0) { gesto = null; guardar(); }
    }

    // ---------- agregar ----------
    function agregar(it) { it.id = nuevoId(); actual().items.push(it); sel = it.id; pintar(); guardar(); }
    let marcoFoto = 'polaroid';
    window.clFotos = function (ev) {
        const archivos = [...(ev.target.files || [])].slice(0, 10); ev.target.value = '';
        archivos.forEach((f, i) => {
            const usar = src => { const img = new Image(); img.onload = () => {
                agregar({ t: 'foto', src, x: lim(28 + Math.random() * 44, 18, 82), y: lim(22 + Math.random() * 50 + i * 3, 15, 85), w: 42, ar: +lim(img.width / img.height, 0.6, 1.7).toFixed(3), g: Math.round(Math.random() * 10 - 5), marco: marcoFoto, cap: '' });
            }; img.src = src; };
            if (typeof leerFotoReducida === 'function') leerFotoReducida(f, e => usar(e.target.result));
            else { const r = new FileReader(); r.onload = e => usar(e.target.result); r.readAsDataURL(f); }
        });
    };
    function abrirHoja(html) { $('clHojaCuerpo').innerHTML = html; $('clVelo').hidden = false; document.body.classList.add('mt-sin-scroll'); }
    window.clCerrar = function () { $('clVelo').hidden = true; document.body.classList.remove('mt-sin-scroll'); };

    let est = 'script', color = COLORES_TXT[0];
    const chipsColor = (sel) => `<div class="vb-colores" id="clColores">${COLORES_TXT.map(c => `<button type="button" style="background:${c}" class="${c === sel ? 'sel' : ''}" data-c="${c}" onclick="clColor('${c}')" aria-label="Color"></button>`).join('')}</div>`;
    window.clColor = c => { color = c; document.querySelectorAll('#clColores button').forEach(b => b.classList.toggle('sel', b.dataset.c === c)); };
    window.clEstilo = e => { est = e; document.querySelectorAll('#clEstilos button').forEach(b => b.classList.toggle('sel', b.dataset.e === e)); };
    window.clHoja = function (tipo) {
        const c = actual();
        if (tipo === 'foto') {
            abrirHoja(`<h2>Tus fotos</h2><p class="vb-etq">Estilo de marco</p>
              <div class="vb-chips" id="clMarcos">${Object.entries(MARCOS).map(([k, n]) => `<button type="button" class="${k === marcoFoto ? 'sel' : ''}" onclick="clMarco('${k}')" data-m="${k}">${n}</button>`).join('')}</div>
              <label class="vb-btn-pri cl-subir"><input type="file" accept="image/*" multiple onchange="clCerrar();clFotos(event)" hidden>📷 Elegir fotos</label>
              <p class="vb-ayuda-h">Puedes elegir varias a la vez.</p>`);
        } else if (tipo === 'frase') {
            color = FONDOS[c.fondo]?.claro === false ? '#FFFFFF' : COLORES_TXT[0]; est = 'script';
            abrirHoja(`<h2>Escribe algo</h2><input id="clTxt" class="vb-campo" maxlength="80" placeholder="Escribe aquí…" autocomplete="off">
              <div class="vb-chips">${FRASES.map(f => `<button type="button" onclick="document.getElementById('clTxt').value=this.textContent">${f}</button>`).join('')}</div>
              <p class="vb-etq">Estilo</p><div class="vb-chips" id="clEstilos">${Object.entries(ESTILOS).map(([k, n]) => `<button type="button" class="${k === est ? 'sel' : ''} vb-${k === 'manos' ? 'mayus' : k}" data-e="${k}" onclick="clEstilo('${k}')">${n}</button>`).join('')}</div>
              <p class="vb-etq">Color</p>${chipsColor(color)}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="clCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="clTexto()">Poner</button></div>`);
            setTimeout(() => $('clTxt')?.focus(), 200);
        } else if (tipo === 'sticker') {
            abrirHoja(`<h2>Stickers</h2>${Object.entries(STK).map(([g, ns]) => `<p class="vb-etq">${g}</p><div class="cl-decos cl-stk">${ns.map(n => `<button type="button" onclick="clStk('${n}')"><img src="${IMG}stk/${n}_t.webp" alt="" loading="lazy"></button>`).join('')}</div>`).join('')}<p class="vb-etq" style="margin-top:1.2rem">Emojis</p>${Object.entries(STICKERS).map(([g, es]) => `<p class="vb-etq">${g}</p><div class="vb-stickers cl-stickers">${es.map(s => `<button type="button" onclick="clSticker('${s}')">${s}</button>`).join('')}</div>`).join('')}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="clCerrar()">Listo</button></div>`);
        } else if (tipo === 'deco') {
            abrirHoja(`<h2>Decorar</h2><p class="vb-ayuda-h">Para meter una foto en el sobre: pon la foto, luego toca el sobre y su botón ⬆ para pasarlo al frente.</p>${Object.entries(DECOS).map(([g, ns]) => `<p class="vb-etq">${g}</p><div class="cl-decos">${ns.map(n => `<button type="button" onclick="clDeco('${n}')"><img src="${IMG}deco/${n}.png" alt="" loading="lazy"></button>`).join('')}</div>`).join('')}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="clCerrar()">Listo</button></div>`);
        } else if (tipo === 'fondo') {
            abrirHoja(`<h2>Fondo</h2>${Object.entries(GRUPOS_FONDO).map(([g, ks]) => `<p class="vb-etq">${g}</p><div class="vb-fondos cl-fondos">${ks.map(k => { const f = FONDOS[k]; return `<button type="button" class="${k === c.fondo ? 'sel' : ''}" style="background:${miniFondo(f)}" onclick="clFondo('${k}')"><span class="${f.img || f.porFormato ? 'cl-f-img' : ''}" style="color:${f.claro ? '#5E4452' : '#fff'}">${f.n}</span></button>`; }).join('')}</div>`).join('')}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="clCerrar()">Listo</button></div>`);
        } else if (tipo === 'ajustes') {
            abrirHoja(`<h2>Mi collage</h2><p class="vb-etq">Nombre</p><input id="clNom" class="vb-campo" maxlength="30" value="${esc(c.nombre)}">
              <p class="vb-etq">Formato</p><div class="vb-chips" id="clFormatos">${Object.entries(FORMATOS).map(([k, f]) => `<button type="button" class="${k === c.formato ? 'sel' : ''}" data-f="${k}" onclick="clFormatoSel('${k}')">${f.ico} ${f.n}</button>`).join('')}</div>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec cl-borrar" onclick="clBorrarCollage()">🗑 Borrar</button><button type="button" class="vb-btn-pri" onclick="clAjustesListo()">Guardar</button></div>`);
        }
    };
    window.clMarco = m => { marcoFoto = m; document.querySelectorAll('#clMarcos button').forEach(b => b.classList.toggle('sel', b.dataset.m === m)); };
    window.clTexto = function () {
        const t = ($('clTxt')?.value || '').trim(); if (!t) { $('clTxt')?.focus(); return; }
        agregar({ t: 'frase', txt: t, x: 50, y: lim(15 + Math.random() * 70, 10, 90), tam: est === 'script' ? 10 : 7, g: Math.round(Math.random() * 6 - 3), est, color }); clCerrar();
    };
    window.clSticker = s => { const p = lugarLibre(); agregar({ t: 'sticker', e: s, x: p.x, y: p.y, tam: 13, g: Math.round(Math.random() * 20 - 10) }); clCerrar(); };
    function lugarLibre() {
        const items = actual().items; let mejor = null, dmax = -1;
        for (let k = 0; k < 40; k++) {
            const x = 18 + Math.random() * 64, y = 14 + Math.random() * 72;
            const d = items.length ? Math.min(...items.map(i => Math.hypot(i.x - x, i.y - y))) : 100;
            if (d > dmax) { dmax = d; mejor = { x, y }; }
        }
        return mejor;
    }
    // tamaño parejo: el lado más largo del sticker mide más o menos lo mismo, sea alto o ancho
    const anchoParejo = (ar, base) => +(ar >= 1 ? base : base * Math.max(0.45, ar)).toFixed(1);
    window.clStk = function (n) {
        const src = `${IMG}stk/${n}.webp`, img = new Image();
        img.onload = () => { const ar = img.width / img.height, p = lugarLibre(); agregar({ t: 'deco', src, x: p.x, y: p.y, w: ar > 3 ? 70 : anchoParejo(ar, 24), ar: +ar.toFixed(3), g: Math.round(Math.random() * 10 - 5) }); clCerrar(); };
        img.src = src;
    };
    window.clDeco = function (n) {
        const src = `${IMG}deco/${n}.png`, img = new Image();
        img.onload = () => { const ar = img.width / img.height, p = lugarLibre(); agregar({ t: 'deco', src, x: p.x, y: p.y, w: anchoParejo(ar, decoAncho(n)), ar: +ar.toFixed(3), g: 0 }); clCerrar(); };
        img.src = src;
    };
    window.clFondo = function (k) {
        const c = actual(), antes = FONDOS[c.fondo]?.claro !== false, ahora = FONDOS[k].claro;
        c.fondo = k;
        if (antes !== ahora) c.items.forEach(i => { if (i.t === 'frase') { if (!ahora && i.color !== '#FFFFFF') i.color = '#FFFFFF'; else if (ahora && i.color === '#FFFFFF') i.color = COLORES_TXT[0]; } });
        pintar(); guardar();
        document.querySelectorAll('.cl-fondos button').forEach(b => b.classList.toggle('sel', b.getAttribute('onclick').includes(`'${k}'`)));
    };
    let formatoSel = null;
    window.clFormatoSel = f => { formatoSel = f; document.querySelectorAll('#clFormatos button').forEach(b => b.classList.toggle('sel', b.dataset.f === f)); };
    window.clAjustesListo = function () {
        const c = actual(); c.nombre = ($('clNom').value || '').trim().slice(0, 30) || c.nombre;
        if (formatoSel) c.formato = formatoSel; formatoSel = null;
        clCerrar(); pintar(); guardar();
    };
    window.clBorrarCollage = function () {
        const b = document.querySelector('.cl-borrar');
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Toca otra vez'; return; }
        todo.collages = todo.collages.filter(x => x.id !== todo.actual);
        if (!todo.collages.length) nuevoCollage('vertical', 'Mi collage');
        todo.actual = todo.collages[0].id; sel = null; clCerrar(); pintar(); guardar();
    };
    window.clEditar = function (id) {
        const it = itemDe(id); if (!it) return;
        if (it.t === 'foto') {
            abrirHoja(`<h2>Tu foto</h2><p class="vb-etq">Marco</p>
              <div class="vb-chips" id="clMarcos">${Object.entries(MARCOS).map(([k, n]) => `<button type="button" class="${k === (it.marco || 'polaroid') ? 'sel' : ''}" data-m="${k}" onclick="clMarco('${k}')">${n}</button>`).join('')}</div>
              <p class="vb-etq">Texto debajo (solo polaroid)</p><input id="clEdit" class="vb-campo" maxlength="40" value="${esc(it.cap || '')}" placeholder="Ej.: Mi lugar feliz">
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="clCerrar()">Cancelar</button><button type="button" class="vb-btn-pri" onclick="clEditarListo('${id}')">Guardar</button></div>`);
            marcoFoto = it.marco || 'polaroid';
        } else {
            color = it.color; est = it.est || 'script';
            abrirHoja(`<h2>Tu texto</h2><input id="clEdit" class="vb-campo" maxlength="80" value="${esc(it.txt)}">
              <p class="vb-etq">Estilo</p><div class="vb-chips" id="clEstilos">${Object.entries(ESTILOS).map(([k, n]) => `<button type="button" class="${k === est ? 'sel' : ''}" data-e="${k}" onclick="clEstilo('${k}')">${n}</button>`).join('')}</div>
              <p class="vb-etq">Color</p>${chipsColor(color)}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="clCerrar()">Cancelar</button><button type="button" class="vb-btn-pri" onclick="clEditarListo('${id}')">Guardar</button></div>`);
        }
    };
    window.clEditarListo = function (id) {
        const it = itemDe(id); if (!it) return;
        const v = ($('clEdit')?.value || '').trim();
        if (it.t === 'foto') { it.cap = v; it.marco = marcoFoto; } else { if (v) it.txt = v; it.color = color; it.est = est; }
        clCerrar(); pintar(); guardar();
    };
    window.clAbrir = id => { todo.actual = id; sel = null; pintar(); guardar(); };
    window.clNuevo = function () {
        abrirHoja(`<h2>Nuevo collage</h2><p class="vb-ayuda-h">¿Para qué lo quieres?</p>
          <div class="cl-formatos">${Object.entries(FORMATOS).map(([k, f]) => `<button type="button" onclick="clCrear('${k}')"><span style="aspect-ratio:${f.ar}"></span><b>${f.n}</b><small>${k === 'historia' ? 'Historias y fondo de pantalla' : k === 'cuadrado' ? 'Instagram y Facebook' : 'Instagram'}</small></button>`).join('')}</div>`);
    };
    window.clCrear = f => { nuevoCollage(f); sel = null; clCerrar(); pintar(); guardar(); };

    // ---------- descargar como imagen ----------
    window.clDescargar = async function () {
        const c = actual(); if (!c.items.length) { clHoja('foto'); return; }
        sel = null; pintar(); marcar('Creando tu imagen…');
        try {
            try { await Promise.all([document.fonts.load('40px "Great Vibes"'), document.fonts.load('600 40px Lora'), document.fonts.load('italic 40px Lora'), document.fonts.load('600 40px Poppins')]); } catch (e) { }
            const [W, H] = (FORMATOS[c.formato] || FORMATOS.vertical).px;
            const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
            const f = FONDOS[c.fondo] || FONDOS.rosa;
            const cols = f.css.match(/#[0-9A-Fa-f]{6}/g) || ['#FFF4F8', '#F6D3E2'];
            const base = cols[cols.length - 1];
            if (imgFondo(f, c.formato)) {
                const bg = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = imgFondo(f, c.formato); });
                if (bg) { const e = Math.max(W / bg.width, H / bg.height); x.drawImage(bg, (W - bg.width * e) / 2, (H - bg.height * e) / 2, bg.width * e, bg.height * e); }
                else { x.fillStyle = '#FFF6F9'; x.fillRect(0, 0, W, H); }
            } else if (['puntos', 'rayas', 'cuadros'].includes(c.fondo)) {
                x.fillStyle = c.fondo === 'cuadros' ? '#FFFAFC' : '#FFF6F9'; x.fillRect(0, 0, W, H);
                const k = W / ($('clTablero').getBoundingClientRect().width || 360);
                if (c.fondo === 'puntos') { x.fillStyle = '#F2B8CB'; for (let yy = 0; yy < H; yy += 22 * k) for (let xx = 0; xx < W; xx += 22 * k) { x.beginPath(); x.arc(xx + 11 * k, yy + 11 * k, 1.7 * k, 0, 7); x.fill(); } }
                if (c.fondo === 'rayas') { x.fillStyle = '#FBE3EC'; for (let xx = 18 * k; xx < W; xx += 36 * k) x.fillRect(xx, 0, 18 * k, H); }
                if (c.fondo === 'cuadros') { x.fillStyle = '#F4D9E3'; for (let xx = 0; xx < W; xx += 24 * k) x.fillRect(xx, 0, Math.max(1, k), H); for (let yy = 0; yy < H; yy += 24 * k) x.fillRect(0, yy, W, Math.max(1, k)); }
            } else {
                const gr = x.createLinearGradient(0, 0, W * 0.4, H); cols.forEach((col, i) => gr.addColorStop(i / Math.max(1, cols.length - 1), col)); x.fillStyle = gr; x.fillRect(0, 0, W, H);
            }
            const imgs = await Promise.all(c.items.map(it => (it.t !== 'foto' && it.t !== 'deco') ? null : new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = it.src; })));
            c.items.forEach((it, k) => {
                x.save(); x.translate(W * it.x / 100, H * it.y / 100); x.rotate((it.g || 0) * Math.PI / 180);
                if (it.t === 'deco') {
                    const im = imgs[k], dw = W * it.w / 100, dh = dw / (it.ar || 1);
                    if (im) x.drawImage(im, -dw / 2, -dh / 2, dw, dh);
                } else if (it.t === 'foto') {
                    const m = it.marco || 'polaroid', pw = W * it.w / 100;
                    const pad = m === 'polaroid' ? pw * 0.05 : m === 'simple' ? pw * 0.035 : 0;
                    const iw = pw - 2 * pad, ih = m === 'circulo' ? iw : iw / (it.ar || 1);
                    const ph = ih + 2 * pad + (m === 'polaroid' ? pw * 0.13 : 0);
                    const im = imgs[k];
                    x.shadowColor = 'rgba(60,30,50,.22)'; x.shadowBlur = pw * 0.06; x.shadowOffsetY = pw * 0.02;
                    if (m === 'polaroid' || m === 'simple') { x.fillStyle = '#fff'; x.fillRect(-pw / 2, -ph / 2, pw, ph); x.shadowColor = 'transparent'; }
                    x.save();
                    const ix = -pw / 2 + pad, iy = -ph / 2 + pad;
                    x.beginPath();
                    if (m === 'circulo') x.arc(0, iy + ih / 2, iw / 2, 0, Math.PI * 2);
                    else if (m === 'redondo') { const r = pw * 0.08; x.roundRect ? x.roundRect(ix, iy, iw, ih, r) : x.rect(ix, iy, iw, ih); }
                    else x.rect(ix, iy, iw, ih);
                    if (m === 'circulo' || m === 'redondo' || m === 'libre') { x.fillStyle = '#fff'; x.fill(); x.shadowColor = 'transparent'; }
                    x.clip();
                    if (im) { const s = Math.max(iw / im.width, ih / im.height), sw = iw / s, sh = ih / s; x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, ix, iy, iw, ih); }
                    x.restore();
                    if (m === 'polaroid') {
                        x.fillStyle = 'rgba(246,201,218,.78)'; x.save(); x.rotate(-0.05); x.fillRect(-pw * 0.17, -ph / 2 - pw * 0.04, pw * 0.34, pw * 0.09); x.restore();
                        if (it.cap) { x.fillStyle = '#6E4A5E'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${pw * 0.085}px "Great Vibes", cursive`; x.fillText(it.cap, 0, ph / 2 - pw * 0.07, pw * 0.92); }
                    }
                } else {
                    const tam = W * it.tam / 100; x.textAlign = 'center'; x.textBaseline = 'middle';
                    if (it.t === 'sticker') { x.font = `${tam}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.fillText(it.e, 0, 0); }
                    else {
                        x.fillStyle = it.color;
                        x.font = it.est === 'script' ? `${tam}px "Great Vibes", cursive` : it.est === 'mayus' ? `600 ${tam * 0.8}px "Lora", serif` : it.est === 'manos' ? `600 ${tam * 0.85}px "Poppins", sans-serif` : `italic ${tam}px "Lora", serif`;
                        const txt = it.est === 'mayus' ? it.txt.toUpperCase() : it.txt;
                        const max = W * 0.86, lineas = []; let l = '';
                        txt.split(' ').forEach(p => { const t = l ? l + ' ' + p : p; if (x.measureText(t).width > max && l) { lineas.push(l); l = p; } else l = t; }); lineas.push(l);
                        const lh = tam * (it.est === 'script' ? 1.05 : 1.2);
                        lineas.forEach((ln, i) => x.fillText(ln, 0, (i - (lineas.length - 1) / 2) * lh));
                    }
                }
                x.restore();
            });
            const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.93));
            const nombre = (c.nombre || 'collage').replace(/[^\w\-áéíóúñ ]/gi, '').trim().replace(/\s+/g, '-') + '.jpg';
            const archivo = new File([blob], nombre, { type: 'image/jpeg' });
            marcar('');
            if (navigator.canShare && navigator.canShare({ files: [archivo] })) { try { await navigator.share({ files: [archivo], title: c.nombre }); return; } catch (e) { if (e.name === 'AbortError') return; } }
            const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
        } catch (e) { marcar('No se pudo crear la imagen'); }
    };

    document.addEventListener('DOMContentLoaded', () => {
        const t = $('clTablero'); if (!t) return;
        t.addEventListener('pointerdown', alBajar); t.addEventListener('pointermove', alMover);
        t.addEventListener('pointerup', alSoltar); t.addEventListener('pointercancel', alSoltar);
        t.addEventListener('dblclick', e => { const el = e.target.closest('.vb-item'); if (el && !el.classList.contains('vb-sticker')) clEditar(el.dataset.id); });
    });
    // script.js la llama al abrir la sección
    window.cargarCollageDelServidor = function () { if (!cargado) cargar(); else pintar(); };
})();
