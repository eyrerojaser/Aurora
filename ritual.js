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
    // Ritual de la mañana con voz: [emoji, energía, [saludo, mensaje, decreto 1, decreto 2, decreto 3, cierre], pregunta de la intención]
    // {n} es el nombre de la usuaria. El panel /admin/voz lee este bloque para hacer los audios.
    const RITUAL_VOZ = {
        rtcalm: ['🌸', 'Tranquila', ['{n}, respira.',
            'Despacio… una vez más. Hoy no hay prisa. Siente tu cuerpo, suelta los hombros, afloja la cara. Repite conmigo:',
            'Yo tengo el control de mi energía.', 'Mi paz es mía.', 'Hoy fluyo con calma y seguridad.',
            'Llévate esta calma contigo: lo que hoy venga, lo vas a manejar con gracia.'], '¿Cómo vas a cuidar tu paz hoy?'],
        rtenfo: ['🎯', 'Enfocada', ['Hola, {n}.',
            'Antes de mirar el teléfono, antes de los mensajes y de las prisas, piensa: ¿qué es lo más importante para ti hoy? Tenlo claro. Repite conmigo:',
            'Yo sé lo que quiero.', 'Hoy voy por mi propósito, paso a paso.', 'Mi energía define mi progreso.',
            'Anótalo, ponte en marcha, y que nada te saque de tu camino.'], '¿Qué es lo más importante que vas a lograr hoy?'],
        rtvali: ['🔥', 'Valiente', ['{n}, arriba.',
            'Ponte de pie, pies firmes, espalda derecha, barbilla en alto. Así se para una mujer que sabe lo que vale. Repite conmigo:',
            'Mi voz vale y hoy la uso.', 'Ocupo mi lugar con orgullo.', 'Pido lo que merezco, sin disculparme.',
            'Sal con la frente en alto. Eres una reina, no lo olvides.'], '¿Qué vas a conquistar hoy?'],
        rtaleg: ['😊', 'Alegre', ['Buenos días, {n}.',
            'Hoy es un día para que salgas a brillar. Estírate, relájate, sonríe… conéctate un poquito contigo. Mírate al espejo: ¿cómo quieres verte hoy? Píntate, anímate, arréglate. Ponte linda para ti y para el mundo. Repite conmigo:',
            'Hoy elijo la alegría.', 'Me pongo linda para mí.', 'Mi luz se nota por donde paso.',
            'Ahora sí: camina sin miedo, confía en ti y en el poder que llevas dentro.'], '¿Qué vas a disfrutar hoy?'],
        rtamor: ['💗', 'Amorosa', ['Buen día, {n}.',
            'Hoy empiezas con un abrazo, el tuyo. Rodéate con tus brazos y quédate así un momento… te lo mereces. Repite conmigo:',
            'Me amo primero a mí.', 'Me hablo con cariño.', 'Desde mi amor, doy amor.',
            'Prepárate un desayuno rico, ponte algo que te guste, y trátate hoy como tratas a quien más quieres.'], '¿Cómo te vas a consentir hoy?'],
        rtcrea: ['✨', 'Creativa', ['¡{n}!',
            'Hoy tu mente está llena de ideas, déjalas salir. Pon música, abre la ventana, deja que entre la luz. Enciende una vela y conecta contigo misma. Repite conmigo:',
            'Mis ideas tienen magia.', 'Creo en mí y en mi talento.', 'Hoy brillo a mi manera.',
            'Haz algo con tus manos, escribe, dibuja, inventa. Lo que hagas hoy lleva tu sello.'], '¿Qué vas a crear hoy?'],
    };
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
            if (!hecho || rm.editar) { t.innerHTML = h + pasoManana(); t.className = 'rt-tarjeta rt-manana'; return; }
            const e = RITUAL_VOZ[hecho.energia];
            h += `<div class="rm-hecho">${e ? `<p class="rm-ancla"><small>Tu palabra de hoy</small><b>${e[0]} ${e[1]}</b></p>` : (hecho.sentir ? `<p class="rm-ancla"><small>Hoy me quiero sentir</small><b>${esc(hecho.sentir)}</b></p>` : '')}
              ${hecho.intencion ? `<p class="rm-int">«${esc(hecho.intencion)}»</p>` : ''}
              <div class="rm-btns">${e ? `<button type="button" class="ef-btn" onclick="rmOtraVez()">🔊 Escuchar mi mensaje otra vez</button>` : ''}<button type="button" class="rm-link" onclick="rmEditar()">Volver a hacer mi ritual</button></div></div>`;
            t.innerHTML = h; t.className = 'rt-tarjeta rt-manana'; return;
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
    window.rtMom = k => { mom = k; clearInterval(respT); if (typeof callar === 'function') { callar(); musicaFin(); rm.editar = false; rm.paso = 'inicio'; } pintar(); };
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

    // ================= RITUAL DE LA MAÑANA (respira · elige · escucha y repite · intención) =================
    const rm = { paso: 'inicio', e: null, sesion: 0, audio: null, musica: null, respT: null, linea: -1, editar: false };
    const huella = t => { let h = 5381; for (const c of t) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
    let locutora = null;
    const cargarLocutora = async () => { if (locutora) return locutora; try { const r = await fetch('/api/locutora'); locutora = r.ok ? await r.json() : {}; } catch (e) { locutora = {}; } return locutora; };
    const nombreCorto = () => { let n = ''; try { const u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || {}; n = (u.nombre || '').trim().split(' ')[0]; } catch (e) { } return n; };
    const mayus = t => { const i = t.search(/[A-Za-zÁÉÍÓÚáéíóú]/); return i < 0 ? t : t.slice(0, i) + t[i].toUpperCase() + t.slice(i + 1); };
    const saludoTxt = (k, nombre) => mayus(RITUAL_VOZ[k][2][0].replace('{n}', nombre || 'hermosa'));
    function pasoManana() {
        if (rm.paso === 'inicio') return `<div class="rm-paso rm-inicio">
            <p class="rm-grande">Tu ritual de la mañana</p>
            <p class="rm-sub">3 minutos solo para ti. Busca un lugar tranquilo y sube el volumen.</p>
            <button type="button" class="ef-btn rt-btn" onclick="rmEmpezar()">☀️ Empezar mi ritual</button>
            <button type="button" class="rm-link" onclick="rmIr('sentir')">Saltar la respiración</button></div>`;
        if (rm.paso === 'respira') return `<div class="rm-paso">
            <p class="rm-sub">Primero, llega a este momento.</p>
            <div class="rt-resp"><div class="rt-circulo" id="rtCirculo"><span id="rtRespTxt">Inhala…</span></div></div>
            <button type="button" class="rm-link" onclick="rmIr('sentir')">Seguir ›</button></div>`;
        if (rm.paso === 'sentir') return `<div class="rm-paso">
            <p class="rm-grande">¿Cómo te quieres sentir hoy?</p>
            <div class="rm-energias">${Object.entries(RITUAL_VOZ).map(([k, v]) => `<button type="button" onclick="rmElegir('${k}')"><span>${v[0]}</span>${v[1]}</button>`).join('')}</div></div>`;
        const v = RITUAL_VOZ[rm.e];
        if (rm.paso === 'escucha') {
            const lineas = [saludoTxt(rm.e, nombreCorto()), ...v[2].slice(1)];
            return `<div class="rm-paso rm-escucha">
              <p class="rm-energia">${v[0]} ${v[1]}</p>
              <div class="rm-texto" id="rmTexto">${lineas.map((l, i) => i >= 2 && i <= 4
                ? `<p class="rm-decreto${i === rm.linea ? ' ahora' : ''}${i < rm.linea ? ' dicho' : ''}" data-i="${i}">«${esc(l)}»<small>Repítelo en voz alta 💬</small></p>`
                : `<p class="${i === rm.linea ? 'ahora' : ''}${i < rm.linea ? ' dicho' : ''}" data-i="${i}">${esc(l)}</p>`).join('')}</div>
              <div class="rm-btns"><button type="button" class="rm-link" onclick="rmParar(true)">Saltar ›</button></div></div>`;
        }
        // intención
        const prev = ((d.dias[hoy()] || {}).manana || {}).intencion || '';
        return `<div class="rm-paso">
            <p class="rm-energia">${v[0]} Hoy me siento ${v[1].toLowerCase()}</p>
            <p class="rm-grande">${esc(v[3])}</p>
            <textarea id="rtIntencion" class="vb-campo" rows="3" maxlength="200" placeholder="Escríbelo aquí…">${esc(prev)}</textarea>
            <button type="button" class="ef-btn rt-btn" onclick="rmGuardar()">☀️ Empezar mi día</button></div>`;
    }
    function repintarTexto() {
        document.querySelectorAll('#rmTexto [data-i]').forEach(p => { const i = +p.dataset.i; p.classList.toggle('ahora', i === rm.linea); p.classList.toggle('dicho', i < rm.linea); });
        const a = document.querySelector('#rmTexto .ahora'); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    // música suave de fondo (de las pistas de «Música para el alma»), si la usuaria no tiene otra sonando
    async function musicaInicio() {
        if (rm.musica || document.getElementById('muBarra')) return;
        try {
            const l = await (await fetch('/api/musica')).json();
            const p = l.find(x => x.categoria === 'meditar') || l.find(x => x.categoria === 'calma'); if (!p) return;
            rm.musica = new Audio(`/api/musica/${p.id}.mp3`); rm.musica.loop = true; rm.musica.volume = 0.22; rm.musica.play().catch(() => { });
        } catch (e) { }
    }
    function musicaFin() {
        const m = rm.musica; rm.musica = null; if (!m) return;
        let v = m.volume; const t = setInterval(() => { v -= 0.03; if (v <= 0) { clearInterval(t); m.pause(); } else m.volume = v; }, 120);
    }
    function sonar(url, sesion) {
        return new Promise(ok => {
            if (sesion !== rm.sesion) return ok(false);
            const a = new Audio(url); rm.audio = a;
            a.onended = () => ok(true); a.onerror = () => ok(false);
            a.play().catch(() => ok(false));
        });
    }
    function robot(texto, sesion) {
        return new Promise(ok => {
            if (sesion !== rm.sesion || !window.ellaHabla) return ok(false);
            let listo = false; const fin = r => { if (!listo) { listo = true; ok(r); } };
            setTimeout(() => fin(true), 2500 + texto.length * 85);   // por si el teléfono no avisa que terminó
            ellaHabla(texto, { rapidez: 0.88, alTerminar: () => fin(true) });
        });
    }
    const espera = (ms, sesion) => new Promise(ok => setTimeout(() => ok(sesion === rm.sesion), ms));
    async function decir(i, texto, sesion) {
        const k = rm.e, L = await cargarLocutora(), clave = `l-${k}-${i}`;
        if (i === 0) {   // saludo con su nombre (si hay voz de locutora), si no el saludo general
            if (nombreCorto() && L[`l-${k}-1`] && await sonar(`/api/locutora/saludo/${k}.mp3`, sesion)) return;
            texto = saludoTxt(k, '');
        }
        if (L[clave] && L[clave] === huella(texto) && await sonar(`/api/locutora/${clave}.mp3?h=${L[clave]}`, sesion)) return;
        if (sesion === rm.sesion) await robot(i === 0 ? saludoTxt(k, nombreCorto()) : texto, sesion);
    }
    async function escuchar() {
        const sesion = ++rm.sesion, v = RITUAL_VOZ[rm.e][2];
        for (let i = 0; i < v.length; i++) {
            if (sesion !== rm.sesion) return;
            rm.linea = i; repintarTexto();
            await decir(i, v[i], sesion);
            if (!await espera(i >= 2 && i <= 4 ? 4800 : 700, sesion)) return;   // tiempo para repetir el decreto
        }
        if (sesion === rm.sesion) { rm.linea = 99; repintarTexto(); await espera(900, sesion); if (sesion === rm.sesion) rmIr('intencion'); }
    }
    function callar() { rm.sesion++; if (rm.audio) { rm.audio.pause(); rm.audio = null; } if (window.ellaCallar) ellaCallar(); clearInterval(rm.respT); }
    window.rmIr = function (p) {
        callar(); rm.paso = p; pintarTarjeta();
        if (p === 'intencion') { musicaFin(); setTimeout(() => $('rtIntencion')?.focus(), 200); }
    };
    window.rmEmpezar = function () {
        cargarLocutora(); musicaInicio(); rmIr('respira');
        let paso = 0; const fases = ['Inhala…', 'Sostén…', 'Exhala…'];
        const ciclo = () => {
            const c = $('rtCirculo'), t = $('rtRespTxt'); if (!c || rm.paso !== 'respira') return clearInterval(rm.respT);
            if (paso >= 9) { clearInterval(rm.respT); t.textContent = 'Muy bien 🤍'; c.className = 'rt-circulo'; setTimeout(() => rm.paso === 'respira' && rmIr('sentir'), 1400); return; }
            const f = paso % 3; t.textContent = fases[f]; c.className = 'rt-circulo ' + ['crece', 'quieto', 'baja'][f]; paso++;
        };
        ciclo(); rm.respT = setInterval(ciclo, 3500);
    };
    window.rmElegir = function (k) { rm.e = k; rm.linea = -1; musicaInicio(); rmIr('escucha'); escuchar(); };
    window.rmParar = () => rmIr('intencion');
    window.rmGuardar = function () {
        const v = RITUAL_VOZ[rm.e], intencion = ($('rtIntencion').value || '').trim();
        const nuevo = !(d.dias[hoy()] || {}).manana;
        dia().manana = { energia: rm.e, sentir: `${v[0]} ${v[1]}`, intencion };
        rm.editar = false; rm.paso = 'inicio'; musicaFin();
        if (nuevo && typeof window.jardinRegar === 'function') window.jardinRegar('ritual');
        guardar(); chispas($('rtTarjeta'), ['☀️', '🌸', '✨']);
        aviso(nuevo ? '¡Que tengas un día precioso! ☀️' : 'Guardado 💗');
        pintar();
    };
    window.rmEditar = () => { rm.editar = true; rm.paso = 'inicio'; pintarTarjeta(); };
    window.rmOtraVez = function () { const h = (d.dias[hoy()] || {}).manana; if (!h || !RITUAL_VOZ[h.energia]) return; rm.editar = true; rm.e = h.energia; rm.linea = -1; rmIr('escucha'); escuchar(); };
    window.rtCargar = function () { mom = momentoAhora(); if (!cargado) cargar(); else pintar(); };
})();
