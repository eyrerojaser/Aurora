// ============================================================
// AMOR PROPIO · tratarte con el amor que das a los demás
// Corazón de la semana, pausa de amor guiada, menú de mimos,
// «hoy me celebro por…» y cartas «Querida yo».
// Se guarda en /api/seccion/amorpropio.
// ============================================================
(function () {
    const MIMOS = {
        cuerpo: ['🛁', 'Cuerpo', ['Un baño sin prisa', 'Crema con amor', 'Caminar al aire libre', 'Estirarme 5 minutos', 'Tomar agua', 'Dormir temprano', 'Comer algo rico y nutritivo', 'Una siesta']],
        mente: ['📖', 'Mente', ['Leer 10 páginas', 'Apagar el teléfono 1 hora', 'Escribir en mi diario', 'Aprender algo nuevo', 'Ordenar un rincón', 'Respirar 5 minutos']],
        alma: ['🕯️', 'Alma', ['Encender una vela', 'Orar o meditar', 'Escuchar música bonita', 'Mirar el cielo', 'Llamar a alguien que quiero', 'Estar en silencio']],
        placer: ['🍓', 'Placer', ['Una taza de té o café', 'Bailar una canción', 'Arreglarme para mí', 'Un postre sin culpa', 'Comprarme flores', 'Ver algo que me hace reír']],
    };
    const CARTAS = [
        ['Querida yo de hoy', 'Querida yo:\nHoy quiero decirte que '],
        ['A la niña que fui', 'Querida niña:\nSi pudiera abrazarte hoy, te diría que '],
        ['A la mujer que seré', 'Querida yo del futuro:\nEspero que sigas '],
        ['Te pido perdón', 'Querida yo:\nTe pido perdón por las veces que '],
        ['Gracias, cuerpo', 'Querido cuerpo:\nGracias por '],
    ];
    const PAUSA = [
        'Pon una mano sobre tu corazón y siente su calor.',
        'Respira despacio. Toma aire… y suéltalo poco a poco.',
        'Si hoy estás pasando por algo difícil, está bien sentirlo. No tienes que fingir que todo está bien.',
        'No eres la única. A todas nos tocan días así, y también pasan.',
        'Ahora háblate con cariño, como le hablarías a alguien que quieres mucho.',
        'Dite en silencio: estoy aquí para mí. Me cuido. Me quiero.',
        'Respira una vez más. Te mereces tu propio amor.',
    ];
    let d = { v: 1, mimos: {}, propios: [], celebro: [], cartas: [], pausas: 0, migrado: 0 };
    let cargado = false, tG = null, pausaT = null, pausando = false;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fecha = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const hoy = () => fecha();
    const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const bonita = f => { if (!f) return ''; const [a, m, dd] = f.split('-').map(Number); return new Date(a, m - 1, dd).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); };
    const regar = () => { if (typeof window.jardinRegar === 'function') window.jardinRegar('amor'); };
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function corazones(el) {
        const r = (el || document.body).getBoundingClientRect();
        for (let i = 0; i < 12; i++) {
            const s = document.createElement('span'); s.className = 'pd-chispa'; s.textContent = ['💗', '💕', '🌸', '💖'][i % 4];
            const ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, dist = 60 + Math.random() * 90;
            s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
            s.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
            document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
        }
    }
    function guardar() {
        try { localStorage.setItem('amorPropioDatos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tG);
        tG = setTimeout(() => fetch('/api/seccion/amorpropio', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { }), 700);
    }
    function isoDe(t) { const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : hoy(); }
    function migrar() {
        if (d.migrado) return false;
        try {
            const r = JSON.parse(localStorage.getItem('reflexionesAmorPropio') || '{}');
            if (r.carta && r.carta.contenido) d.cartas.push({ id: nid(), titulo: 'Querida yo', t: r.carta.contenido.slice(0, 3000), f: isoDe(r.carta.fecha) });
            if (r.amor && r.amor.contenido) d.celebro.push({ id: nid(), t: 'Amo de mí: ' + r.amor.contenido.replace(/\s+/g, ' ').slice(0, 180), f: isoDe(r.amor.fecha) });
            JSON.parse(localStorage.getItem('misVictorias') || '[]').slice(-40).forEach(v => d.celebro.push({ id: nid(), t: String(v.texto || v.victoria || '').slice(0, 180), f: isoDe(v.fecha) }));
            d.celebro = d.celebro.filter(c => c.t.trim());
        } catch (e) { }
        d.migrado = 1; return true;
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('amorPropioDatos') || 'null'); if (l && l.v) d = Object.assign(d, l); } catch (e) { }
        try { const r = await fetch('/api/seccion/amorpropio', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = Object.assign({ v: 1, mimos: {}, propios: [], celebro: [], cartas: [], pausas: 0, migrado: 1 }, j); } catch (e) { }
        cargado = true; if (migrar()) guardar(); pintar();
    }

    // ---------- corazón de la semana ----------
    function semana() {
        const dias = []; for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); dias.push(fecha(x)); }
        return dias;
    }
    function actos(f) { return (d.mimos[f] || []).length + d.celebro.filter(c => c.f === f).length; }
    function pintarCorazon() {
        const dias = semana();
        const conAmor = dias.filter(f => actos(f) > 0).length;
        const nivel = conAmor / 7;
        const y = 92 - nivel * 78;
        const L = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
        $('apCorazon').innerHTML = `
            <div class="ap-corazon-fila">
              <svg viewBox="0 0 100 100" class="ap-corazon" aria-hidden="true">
                <defs><clipPath id="apClip"><path d="M50 88 C20 68 6 52 6 33 C6 19 17 9 30 9 C39 9 46 14 50 21 C54 14 61 9 70 9 C83 9 94 19 94 33 C94 52 80 68 50 88 Z"/></clipPath>
                <linearGradient id="apGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F28DB2"/><stop offset="1" stop-color="#C2577E"/></linearGradient></defs>
                <path d="M50 88 C20 68 6 52 6 33 C6 19 17 9 30 9 C39 9 46 14 50 21 C54 14 61 9 70 9 C83 9 94 19 94 33 C94 52 80 68 50 88 Z" fill="#FFFFFF" stroke="#F1C6D7" stroke-width="3"/>
                <g clip-path="url(#apClip)"><path class="ap-agua" d="M-10 ${y} Q 15 ${y - 5} 40 ${y} T 90 ${y} T 140 ${y} V 110 H -10 Z" fill="url(#apGrad)"/></g>
                <path d="M30 22 Q22 26 22 36" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>
              </svg>
              <div class="ap-corazon-info">
                <small>Esta semana</small>
                <b>${conAmor} de 7 días</b>
                <p>${conAmor === 0 ? 'Regálate un mimo hoy y mira cómo se llena tu corazón.' : conAmor < 4 ? 'Vas bien. Cada gesto de cariño contigo cuenta.' : conAmor < 7 ? '¡Qué bonito te estás cuidando!' : '¡Corazón lleno! Así se ama una mujer.'}</p>
              </div>
            </div>
            <div class="ap-dias">${dias.map(f => { const x = new Date(f + 'T12:00'); return `<span class="${actos(f) ? 'si' : ''}${f === hoy() ? ' hoy' : ''}"><i>${actos(f) ? '💗' : '♡'}</i>${L[x.getDay()]}</span>`; }).join('')}</div>`;
    }

    // ---------- pausa de amor ----------
    function pintarPausa() {
        $('apPausa').innerHTML = `
            <div class="ap-pausa-cab"><span class="ap-etq">Pausa de amor</span><small>1 minuto · para cuando te duele algo</small></div>
            <div class="ap-pausa-centro">
              <button type="button" class="ap-respira${pausando ? ' activa' : ''}" onclick="apPausa()" aria-label="${pausando ? 'Detener' : 'Empezar'}"><span>${pausando ? '■' : '🤍'}</span></button>
              <p class="ap-pausa-txt" id="apPausaTxt">${pausando ? '' : 'Toca el corazón y déjate guiar. Ponte cómoda y, si quieres, cierra los ojos.'}</p>
            </div>
            ${d.pausas ? `<p class="ap-pausa-cuenta">Te has regalado ${d.pausas} ${d.pausas === 1 ? 'pausa' : 'pausas'} de amor</p>` : ''}`;
    }
    window.apPausa = function () {
        if (pausando) { pausando = false; clearTimeout(pausaT); window.ellaCallar && ellaCallar(); pintarPausa(); return; }
        pausando = true; pintarPausa();
        let i = 0;
        const paso = () => {
            if (!pausando) return;
            if (i >= PAUSA.length) {
                pausando = false; d.pausas = (d.pausas || 0) + 1;
                const f = hoy(); d.mimos[f] = d.mimos[f] || []; if (!d.mimos[f].includes('Pausa de amor')) { d.mimos[f].push('Pausa de amor'); regar(); }
                guardar(); pintarPausa(); pintarCorazon(); corazones($('apPausa')); aviso('Gracias por darte este momento 💗'); return;
            }
            const t = $('apPausaTxt'); if (t) { t.classList.remove('pd-aparece'); void t.offsetWidth; t.textContent = PAUSA[i]; t.classList.add('pd-aparece'); }
            const sig = () => { i++; pausaT = setTimeout(paso, 2600); };
            if (window.ellaHabla) ellaHabla(PAUSA[i], { rapidez: 0.82, alTerminar: ok => ok === false ? (pausaT = setTimeout(() => { i++; paso(); }, 7000)) : sig() });
            else pausaT = setTimeout(() => { i++; paso(); }, 8000);
        };
        paso();
    };

    // ---------- menú de mimos ----------
    let cat = 'cuerpo';
    function pintarMimos() {
        const hechos = d.mimos[hoy()] || [];
        const lista = [...MIMOS[cat][2], ...d.propios.filter(p => p.c === cat).map(p => p.t)];
        $('apMimos').innerHTML = `
            <p class="ae-intro">Elige algo bonito para ti hoy. Cuando lo hagas, márcalo y tu corazón se llena.</p>
            <div class="ap-cats">${Object.entries(MIMOS).map(([k, c]) => `<button type="button" class="${k === cat ? 'sel' : ''}" onclick="apCat('${k}')">${c[0]} ${c[1]}</button>`).join('')}</div>
            <div class="ap-mimos">${lista.map(m => `<button type="button" class="ap-mimo${hechos.includes(m) ? ' hecho' : ''}" onclick="apMimo(this)" data-m="${esc(m)}"><span>${hechos.includes(m) ? '💗' : '♡'}</span>${esc(m)}</button>`).join('')}
              <button type="button" class="ap-mimo ap-mimo-nuevo" onclick="apNuevoMimo()"><span>＋</span>Otro mimo</button></div>
            ${hechos.length ? `<p class="ap-hoy">Hoy te regalaste: <b>${hechos.map(esc).join(' · ')}</b></p>` : ''}`;
    }
    window.apCat = k => { cat = k; pintarMimos(); };
    window.apMimo = function (b) {
        const m = b.dataset.m, f = hoy(); d.mimos[f] = d.mimos[f] || [];
        if (d.mimos[f].includes(m)) d.mimos[f] = d.mimos[f].filter(x => x !== m);
        else { const primero = !actos(f); d.mimos[f].push(m); if (primero) regar(); corazones(b); }
        Object.keys(d.mimos).sort().slice(0, -90).forEach(k => delete d.mimos[k]);
        guardar(); pintarMimos(); pintarCorazon();
    };
    window.apNuevoMimo = function () {
        abrir(`<h2>Otro mimo para ti</h2><p class="vb-ayuda-h">¿Qué te hace sentir querida? Se quedará en tu menú de ${MIMOS[cat][1].toLowerCase()}.</p>
          <input id="apMimoTxt" class="vb-campo" maxlength="40" placeholder="Ej.: Pintarme las uñas">
          <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="apCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="apGuardarMimo()">Agregar</button></div>`);
        setTimeout(() => $('apMimoTxt')?.focus(), 250);
    };
    window.apGuardarMimo = function () { const t = ($('apMimoTxt').value || '').trim(); if (!t) return; d.propios.push({ c: cat, t }); guardar(); apCerrar(); };

    // ---------- hoy me celebro ----------
    function pintarCelebro() {
        const ult = d.celebro.slice(-5).reverse();
        const yaHoy = d.celebro.some(c => c.f === hoy());
        $('apCelebro').innerHTML = `
            <div class="ap-celebro-in"><input id="apCelTxt" class="vb-campo" maxlength="180" placeholder="${yaHoy ? 'Otra cosa más por la que te celebras…' : 'Hoy me celebro por…'}" onkeydown="if(event.key==='Enter')apCelebrar()"><button type="button" class="ae-btn-pri" onclick="apCelebrar()" aria-label="Celebrar">🎉</button></div>
            <div class="vb-chips ap-ideas">${['…levantarme aunque estaba cansada', '…cuidar de mí', '…pedir ayuda', '…intentarlo'].map(s => `<button type="button" onclick="document.getElementById('apCelTxt').value=this.textContent.slice(1);document.getElementById('apCelTxt').focus()">${s}</button>`).join('')}</div>
            <ul class="ap-celebros">${ult.map(c => `<li><span>🎉</span><p>${esc(c.t)}</p><small>${bonita(c.f)}</small></li>`).join('')}</ul>
            ${d.celebro.length > 5 ? `<button type="button" class="ae-link" onclick="apHoja('celebros')">Ver todas (${d.celebro.length})</button>` : ''}`;
    }
    window.apCelebrar = function () {
        const i = $('apCelTxt'), t = (i.value || '').trim(); if (!t) return i.focus();
        const f = hoy(), primero = !actos(f);
        d.celebro.push({ id: nid(), t, f }); d.celebro = d.celebro.slice(-200);
        if (primero) regar(); guardar(); corazones(i); pintarCelebro(); pintarCorazon();
        aviso('¡Celebrada! Te lo mereces 🎉');
    };

    // ---------- cartas ----------
    function pintarCartas() {
        $('apCartas').innerHTML = `
            <p class="ae-intro">Escríbete como le escribirías a alguien que amas profundamente. Puedes leértelas o escucharlas cuando las necesites.</p>
            <div class="ap-sobres">${d.cartas.slice().reverse().map(c => `<button type="button" class="ap-sobre" onclick="apLeer('${c.id}')"><span>💌</span><b>${esc(c.titulo)}</b><small>${bonita(c.f)}</small></button>`).join('')}
              <button type="button" class="ap-sobre ap-sobre-nuevo" onclick="apHoja('nueva')"><span>✍️</span><b>Escribir una carta</b></button></div>`;
    }

    function pintar() { if (!$('apCorazon')) return; pintarCorazon(); if (!pausando) pintarPausa(); pintarMimos(); pintarCelebro(); pintarCartas(); }

    // ---------- hojas ----------
    function abrir(h) { $('apHojaCuerpo').innerHTML = h; $('apVelo').hidden = false; document.body.classList.add('mt-sin-scroll'); }
    window.apCerrar = function () { $('apVelo').hidden = true; document.body.classList.remove('mt-sin-scroll'); if (window.ellaCallar) ellaCallar(); if (window.miVoz) miVoz.detener(); pintar(); };
    window.apHoja = function (t, extra) {
        if (t === 'nueva') {
            abrir(`<h2>Querida yo…</h2><p class="vb-etq">¿A quién le escribes?</p>
              <div class="vb-chips" id="apTipos">${CARTAS.map((c, i) => `<button type="button" onclick="apTipo(${i})">${c[0]}</button>`).join('')}</div>
              <textarea id="apCarta" class="vb-campo ap-papel" rows="10" maxlength="3000" placeholder="Querida yo:"></textarea>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="apCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="apGuardarCarta()">Guardar mi carta</button></div>`);
            apTipo(0);
        } else if (t === 'celebros') {
            abrir(`<h2>Todo lo que celebré</h2><ul class="ap-celebros">${d.celebro.slice().reverse().map(c => `<li><span>🎉</span><p>${esc(c.t)}</p><small>${bonita(c.f)}</small><button type="button" class="ae-x" onclick="apBorrar('celebro','${c.id}',this)" aria-label="Borrar">🗑</button></li>`).join('')}</ul>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="apCerrar()">Cerrar</button></div>`);
        }
    };
    let tituloCarta = CARTAS[0][0];
    window.apTipo = function (i) {
        const ta = $('apCarta'); tituloCarta = CARTAS[i][0];
        document.querySelectorAll('#apTipos button').forEach((b, k) => b.classList.toggle('sel', k === i));
        if (!ta.value.trim() || CARTAS.some(c => ta.value === c[1])) ta.value = CARTAS[i][1];
        ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    };
    window.apGuardarCarta = function () {
        const t = ($('apCarta').value || '').trim();
        if (t.length < 20 || CARTAS.some(c => t === c[1].trim())) { aviso('Escribe un poquito más, con el corazón 💌'); return; }
        d.cartas.push({ id: nid(), titulo: tituloCarta, t, f: hoy() }); regar(); guardar(); apCerrar(); aviso('Tu carta quedó guardada 💌');
    };
    window.apLeer = function (id) {
        const c = d.cartas.find(x => x.id === id); if (!c) return;
        const clave = 'ap-' + c.id.slice(0, 30).replace(/[^a-z0-9]/g, '');
        const mia = window.miVoz && miVoz.tiene(clave);
        abrir(`<div class="ap-carta-leer"><small>${esc(c.titulo)} · ${bonita(c.f)}</small><p>${esc(c.t).replace(/\n/g, '<br>')}</p></div>
          <div class="ap-carta-btns">
            ${mia || window.ellaHabla ? `<button type="button" class="ae-btn-pri" id="apOir" onclick="apOirCarta('${id}')">${mia ? '🎙️ Escucharla con mi voz' : '🔊 Léemela'}</button>` : ''}
            ${window.miVozPuedeGrabar && miVozPuedeGrabar() ? `<button type="button" class="ae-btn-sec" onclick="apGrabarCarta('${id}')">🎙️ ${mia ? 'Volver a grabar' : 'Grabarla con mi voz'}</button>` : ''}
          </div>
          <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec ap-borrar" onclick="apBorrar('cartas','${id}',this)">🗑 Borrar</button><button type="button" class="vb-btn-pri" onclick="apCerrar()">Cerrar</button></div>`);
    };
    window.apOirCarta = async function (id) {
        const c = d.cartas.find(x => x.id === id), b = $('apOir'); if (!c) return;
        const clave = 'ap-' + c.id.slice(0, 30).replace(/[^a-z0-9]/g, '');
        if (b && b.dataset.sonando) { window.ellaCallar && ellaCallar(); window.miVoz && miVoz.detener(); b.dataset.sonando = ''; b.textContent = '▶ Escuchar'; return; }
        if (b) { b.dataset.sonando = '1'; b.textContent = '■ Detener'; }
        const fin = () => { if (b && b.isConnected) { b.dataset.sonando = ''; b.textContent = '▶ Escuchar otra vez'; } };
        if (window.miVoz && miVoz.tiene(clave) && await miVoz.reproducir(clave, { alTerminar: fin })) return;
        window.ellaHabla ? ellaHabla(c.t, { alTerminar: fin, pausa: 550 }) : fin();
    };
    window.apGrabarCarta = function (id) {
        const c = d.cartas.find(x => x.id === id); if (!c) return;
        miVoz.grabar({ clave: 'ap-' + c.id.slice(0, 30).replace(/[^a-z0-9]/g, ''), titulo: '💌 ' + c.titulo, texto: c.t, alGuardar: () => { apLeer(id); aviso('¡Guardada con tu voz! 🎙️'); } });
    };
    window.apBorrar = async function (lista, id, b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Toca otra vez'; return; }
        if (lista === 'cartas' && window.miVoz) { const k = 'ap-' + id.slice(0, 30).replace(/[^a-z0-9]/g, ''); if (miVoz.tiene(k)) await miVoz.borrar(k); }
        d[lista] = d[lista].filter(x => x.id !== id); guardar();
        if (lista === 'celebro') apHoja('celebros'); else apCerrar();
    };

    window.apCargar = function () {
        if (!cargado) { cargar(); if (window.miVoz) miVoz.cargar(); }
        else pintar();
    };
})();
