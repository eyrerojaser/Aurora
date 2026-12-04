// ============================================================
// MI RITUAL DIARIO · mañana, pausa y noche
// Tres momentos cortitos al día. Se elige solo según la hora.
// Se guarda en /api/seccion/ritual.
// ============================================================
(function () {
    const MOMENTOS = {
        manana: ['☀️', 'Mañana', 'Empieza tu día con intención'],
        pausa: ['🌤️', 'Pausa', 'Un respiro en medio del día'],
        noche: ['🌙', 'Noche', 'Cierra tu día con gratitud'],
    };
    const SENTIR_MANANA = ['🌸 Tranquila', '🎯 Enfocada', '🔥 Valiente', '😊 Alegre', '💗 Amorosa', '✨ Creativa'];
    const SENTIR_PAUSA = ['😌 En paz', '😊 Bien', '😐 Normal', '😩 Cansada', '😟 Preocupada', '😤 Estresada'];
    const AFIRMACIONES = ['Hoy elijo empezar con calma y confianza', 'Soy capaz de todo lo que me proponga hoy', 'Merezco un día bonito y lo voy a crear', 'Hoy me trato con amor y paciencia', 'Confío en mí y en mi camino', 'Hoy doy lo mejor de mí, y eso es suficiente', 'Mi energía es valiosa y la cuido', 'Estoy abierta a todo lo bueno que llega hoy'];
    const NOCHE_VOZ = 'Lo hiciste bien hoy. Suelta lo que no pudiste controlar, agradece lo que sí, y descansa. Mañana vuelves a florecer.';
    let d = { v: 1, dias: {} };
    let cargado = false, tG = null, mom = null, sel = {}, respT = null;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fecha = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const hoy = () => fecha();
    const dia = () => (d.dias[hoy()] = d.dias[hoy()] || {});
    function momentoAhora() { const h = new Date().getHours(); return h < 12 ? 'manana' : h < 18 ? 'pausa' : 'noche'; }
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function chispas(el, emojis) {
        const r = (el || document.body).getBoundingClientRect();
        for (let i = 0; i < 16; i++) {
            const s = document.createElement('span'); s.className = 'pd-chispa'; s.textContent = emojis[i % emojis.length];
            const a = Math.random() * Math.PI * 2, k = 60 + Math.random() * 90;
            s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
            s.style.setProperty('--dx', Math.cos(a) * k + 'px'); s.style.setProperty('--dy', Math.sin(a) * k + 'px');
            document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
        }
    }
    function guardar() {
        Object.keys(d.dias).sort().slice(0, -120).forEach(k => delete d.dias[k]);
        try { localStorage.setItem('ritualDatos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tG);
        tG = setTimeout(() => fetch('/api/seccion/ritual', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { }), 600);
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('ritualDatos') || 'null'); if (l && l.v) d = l; } catch (e) { }
        try { const r = await fetch('/api/seccion/ritual', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = j; } catch (e) { }
        cargado = true; if (!mom) mom = momentoAhora(); pintar();
    }
    function racha() {
        let n = 0; const x = new Date(); if (!Object.keys(d.dias[fecha(x)] || {}).length) x.setDate(x.getDate() - 1);
        for (;;) { if (!Object.keys(d.dias[fecha(x)] || {}).length) break; n++; x.setDate(x.getDate() - 1); }
        return n;
    }
    function afDelDia() { const n = Math.floor(new Date(hoy() + 'T12:00').getTime() / 864e5); return AFIRMACIONES[n % AFIRMACIONES.length]; }

    function pintar() {
        const c = $('rtCuerpo'); if (!c || !cargado) return;
        const hd = d.dias[hoy()] || {}, r = racha();
        const sem = []; for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); sem.push(x); }
        const L = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
        c.innerHTML = `
          <div class="rt-hoy">
            <div class="rt-tres">${Object.entries(MOMENTOS).map(([k, m]) => `<button type="button" class="rt-mom${k === mom ? ' sel' : ''}${hd[k] ? ' hecho' : ''}" onclick="rtMom('${k}')"><span>${hd[k] ? '✓' : m[0]}</span><b>${m[1]}</b></button>`).join('<i class="rt-linea"></i>')}</div>
            <div class="rt-semana">${sem.map(x => { const n = Object.keys(d.dias[fecha(x)] || {}).length; return `<span class="${fecha(x) === hoy() ? 'hoy' : ''}"><i class="n${n}"></i>${L[x.getDay()]}</span>`; }).join('')}</div>
            ${r ? `<p class="rt-racha">🔥 ${r} ${r === 1 ? 'día' : 'días'} seguidos cuidando tus rituales</p>` : '<p class="rt-racha">Unos minutos al día para ti. Empieza con el de ahora.</p>'}
          </div>
          <div class="rt-tarjeta rt-${mom}" id="rtTarjeta"></div>
          ${historial()}`;
        pintarTarjeta();
    }
    function chips(lista, clave, val) {
        return `<div class="rt-chips">${lista.map(s => `<button type="button" class="${val === s ? 'sel' : ''}" onclick="rtChip('${clave}', this)">${s}</button>`).join('')}</div>`;
    }
    function pintarTarjeta() {
        const t = $('rtTarjeta'); if (!t) return;
        const m = MOMENTOS[mom], hecho = (d.dias[hoy()] || {})[mom], v = hecho || sel[mom] || {};
        let h = `<div class="rt-cab"><span class="rt-ico">${m[0]}</span><div><b>Ritual de ${m[1].toLowerCase()}</b><small>${m[2]}</small></div>${hecho ? '<em>✓ Hecho hoy</em>' : ''}</div>`;
        if (mom === 'manana') {
            const af = afDelDia();
            h += `<div class="rt-af"><small>Tu afirmación de hoy</small><p>«${af}»</p>${window.ellaHabla ? `<button type="button" onclick="ellaHabla('${af}',{rapidez:.85})" aria-label="Escuchar">🔊</button>` : ''}</div>
              <p class="rt-preg">¿Cómo te quieres sentir hoy?</p>${chips(SENTIR_MANANA, 'sentir', v.sentir)}
              <p class="rt-preg">Mi intención para hoy</p>
              <textarea id="rtIntencion" class="vb-campo" rows="2" maxlength="200" placeholder="Ej.: Hoy voy a ir con calma y a terminar lo importante">${esc(v.intencion || '')}</textarea>`;
        } else if (mom === 'pausa') {
            h += `<div class="rt-resp"><button type="button" class="rt-circulo" id="rtCirculo" onclick="rtRespirar()"><span id="rtRespTxt">Toca para respirar</span></button><small>Tres respiraciones lentas, unos 30 segundos</small></div>
              <p class="rt-preg">¿Cómo te sientes ahora?</p>${chips(SENTIR_PAUSA, 'sentir', v.sentir)}
              <p class="rt-preg">Algo bonito o un pensamiento amable para ti</p>
              <textarea id="rtPositivo" class="vb-campo" rows="2" maxlength="200" placeholder="Ej.: Estoy haciendo lo mejor que puedo">${esc(v.positivo || '')}</textarea>`;
        } else {
            const g = v.gratitud || ['', '', ''];
            h += `<p class="rt-preg">Hoy agradezco…</p>
              ${[0, 1, 2].map(i => `<input id="rtG${i}" class="vb-campo rt-g" maxlength="120" placeholder="${['Una persona…', 'Un momento…', 'Algo de mí…'][i]}" value="${esc(g[i] || '')}">`).join('')}
              <p class="rt-preg">Lo mejor de hoy fue</p>
              <textarea id="rtMejor" class="vb-campo" rows="2" maxlength="200" placeholder="El momento más bonito de tu día…">${esc(v.mejor || '')}</textarea>
              <p class="rt-preg">Suelto y dejo ir… <small>(opcional)</small></p>
              <input id="rtSuelto" class="vb-campo" maxlength="160" placeholder="Algo que hoy ya no quiero cargar" value="${esc(v.suelto || '')}">`;
        }
        h += `<button type="button" class="ef-btn rt-btn" onclick="rtCompletar()">${hecho ? 'Guardar cambios' : mom === 'noche' ? '🌙 Cerrar mi día' : mom === 'pausa' ? '🌤️ Guardar mi pausa' : '☀️ Empezar mi día'}</button>`;
        t.innerHTML = h; t.className = 'rt-tarjeta rt-' + mom;
    }
    function historial() {
        const ks = Object.keys(d.dias).filter(k => k !== hoy() && Object.keys(d.dias[k]).length).sort().reverse().slice(0, 7);
        if (!ks.length) return '';
        return `<details class="ae-caja rt-hist"><summary>📖 Mis rituales de los últimos días</summary>${ks.map(k => {
            const x = d.dias[k], f = new Date(k + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
            const lineas = [];
            if (x.manana) lineas.push(`☀️ ${esc(x.manana.sentir || '')}${x.manana.intencion ? ' · ' + esc(x.manana.intencion) : ''}`);
            if (x.pausa) lineas.push(`🌤️ ${esc(x.pausa.sentir || '')}${x.pausa.positivo ? ' · ' + esc(x.pausa.positivo) : ''}`);
            if (x.noche) lineas.push(`🌙 ${esc((x.noche.gratitud || []).filter(Boolean).join(', '))}${x.noche.mejor ? ' · Lo mejor: ' + esc(x.noche.mejor) : ''}`);
            return `<div class="rt-dia"><b>${f}</b>${lineas.map(l => `<p>${l}</p>`).join('')}</div>`;
        }).join('')}</details>`;
    }
    window.rtMom = k => { mom = k; clearInterval(respT); pintar(); };
    window.rtChip = function (clave, b) {
        sel[mom] = sel[mom] || Object.assign({}, (d.dias[hoy()] || {})[mom] || {});
        sel[mom][clave] = b.textContent;
        b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b));
    };
    window.rtRespirar = function () {
        const c = $('rtCirculo'), t = $('rtRespTxt'); if (!c || c.dataset.activo) return;
        c.dataset.activo = '1'; let paso = 0; const fases = ['Inhala…', 'Sostén…', 'Exhala…'];
        const ciclo = () => {
            if (!$('rtCirculo')) return clearInterval(respT);
            if (paso >= 9) { clearInterval(respT); t.textContent = 'Muy bien 🤍'; c.className = 'rt-circulo'; delete c.dataset.activo; return; }
            const f = paso % 3; t.textContent = fases[f]; c.className = 'rt-circulo ' + ['crece', 'quieto', 'baja'][f]; paso++;
        };
        ciclo(); respT = setInterval(ciclo, 3500);
    };
    window.rtCompletar = function () {
        const v = Object.assign({}, (d.dias[hoy()] || {})[mom] || {}, sel[mom] || {});
        if (mom === 'manana') { v.intencion = ($('rtIntencion').value || '').trim(); v.af = afDelDia(); if (!v.sentir && !v.intencion) return aviso('Elige cómo te quieres sentir o escribe tu intención 🌸'); }
        if (mom === 'pausa') { v.positivo = ($('rtPositivo').value || '').trim(); if (!v.sentir && !v.positivo) return aviso('Cuéntanos cómo te sientes 🌤️'); }
        if (mom === 'noche') { v.gratitud = [0, 1, 2].map(i => ($('rtG' + i).value || '').trim()); v.mejor = ($('rtMejor').value || '').trim(); v.suelto = ($('rtSuelto').value || '').trim(); if (!v.gratitud.some(Boolean) && !v.mejor) return aviso('Escribe al menos una cosa que agradeces 🌙'); }
        const nuevo = !(d.dias[hoy()] || {})[mom];
        dia()[mom] = v; delete sel[mom];
        if (nuevo && typeof window.jardinRegar === 'function') window.jardinRegar('ritual');
        guardar();
        chispas($('rtTarjeta'), mom === 'noche' ? ['🌙', '✨', '⭐'] : mom === 'pausa' ? ['🤍', '🌿', '✨'] : ['☀️', '🌸', '✨']);
        aviso(nuevo ? (mom === 'noche' ? 'Buenas noches, hermosa 🌙' : mom === 'pausa' ? 'Gracias por darte esta pausa 🤍' : '¡Que tengas un día precioso! ☀️') : 'Guardado 💗');
        if (nuevo && mom === 'noche' && window.ellaHabla) setTimeout(() => ellaHabla(NOCHE_VOZ, { rapidez: 0.85 }), 600);
        pintar();
    };
    window.rtCargar = function () { mom = momentoAhora(); if (!cargado) cargar(); else pintar(); };
})();
