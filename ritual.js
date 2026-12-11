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
    // Ritual de la mañana con voz: [emoji, energía, [mensajes que se turnan: [saludo, mensaje, decreto 1, decreto 2, decreto 3, cierre]], pregunta de la intención]
    // {n} es el nombre de la usuaria. El panel /admin/voz lee este bloque para hacer los audios.
    const RITUAL_VOZ = {
        rtcalm: ['🌸', 'Tranquila', [['{n}, respira.',
            'Despacio… una vez más. Hoy no hay prisa. Siente tu cuerpo, suelta los hombros, afloja la cara. Repite conmigo:',
            'Yo tengo el control de mi energía.', 'Mi paz es mía.', 'Hoy fluyo con calma y seguridad.',
            'Llévate esta calma contigo: lo que hoy venga, lo vas a manejar con gracia.'],
            ['Buenos días, {n}.', 'Antes de levantarte, quédate un momentito más. Escucha los sonidos de tu casa, siente la cama, siente tu respiración. Todo está bien. Repite conmigo:', 'Empiezo mi día en paz.', 'Voy a mi ritmo.', 'Lo que no depende de mí, lo suelto.', 'Levántate despacio. Hoy nada te apura.'],
            ['{n}, hoy hazlo todo un poquito más lento.', 'Prepárate un té o un café, y tómatelo sentada, mirando por la ventana. Repite conmigo:', 'Merezco momentos de calma.', 'Mi tranquilidad es mi fuerza.', 'Hoy elijo la paz antes que la prisa.', 'Disfruta ese primer sorbo. Así empieza un buen día.'],
            ['Hola, {n}.', 'Pon una mano en el pecho y otra en la barriga. Respira y siente cómo suben y bajan. Repite conmigo:', 'Mi cuerpo está tranquilo.', 'Mi mente está clara.', 'Hoy respondo con calma, no con prisa.', 'Cuando el día se ponga movido, vuelve a esta respiración. Aquí estás segura.']], '¿Cómo vas a cuidar tu paz hoy?'],
        rtenfo: ['🎯', 'Enfocada', [['Hola, {n}.',
            'Antes de mirar el teléfono, antes de los mensajes y de las prisas, piensa: ¿qué es lo más importante para ti hoy? Tenlo claro. Repite conmigo:',
            'Yo sé lo que quiero.', 'Hoy voy por mi propósito, paso a paso.', 'Mi energía define mi progreso.',
            'Anótalo, ponte en marcha, y que nada te saque de tu camino.'],
            ['Buenos días, {n}.', 'Hoy no tienes que hacerlo todo, solo lo importante. Piensa en tres cosas que, si las haces, vas a sentir que ganaste el día. Repite conmigo:', 'Hoy hago lo que más importa.', 'Termino lo que empiezo.', 'Cada paso me acerca a mi meta.', 'Escribe esas tres cosas y empieza por la primera.'],
            ['{n}, ¿te acuerdas de ese sueño que tienes?', 'Hoy le vas a dar un pasito, aunque sea chiquito. Repite conmigo:', 'Mis sueños son mis metas.', 'Soy constante y disciplinada.', 'Hoy avanzo, aunque sea un poquito.', 'Un pasito cada día es lo que hace los grandes logros.'],
            ['Arriba, {n}.', 'Organiza tu espacio, ponte cómoda y prepárate para un día productivo. Repite conmigo:', 'Mi mente está clara y despierta.', 'Pongo mi atención donde quiero resultados.', 'Hoy soy imparable.', 'Silencia lo que te distrae y dale con todo.']], '¿Qué es lo más importante que vas a lograr hoy?'],
        rtvali: ['🔥', 'Valiente', [['{n}, arriba.',
            'Ponte de pie, pies firmes, espalda derecha, barbilla en alto. Así se para una mujer que sabe lo que vale. Repite conmigo:',
            'Mi voz vale y hoy la uso.', 'Ocupo mi lugar con orgullo.', 'Pido lo que merezco, sin disculparme.',
            'Sal con la frente en alto. Eres una reina, no lo olvides.'],
            ['Buenos días, {n}.', 'Hoy es un buen día para hacer eso que llevas tiempo pensando. Esa llamada, ese mensaje, esa decisión. Repite conmigo:', 'Hoy me atrevo.', 'Confío en mis decisiones.', 'Soy más fuerte de lo que creo.', 'Hazlo hoy, y verás qué bien se siente.'],
            ['{n}, mírate al espejo y sostente la mirada.', 'Esa mujer que ves es capaz de mucho. Repite conmigo:', 'Creo en mí.', 'Puedo con lo que venga.', 'Mi seguridad viene de adentro.', 'Sal hoy sabiendo exactamente quién eres.'],
            ['Hola, {n}.', 'Hoy vas a decir que sí a lo que te hace crecer, y no a lo que no te suma. Repite conmigo:', 'Pongo límites con amor.', 'Mi tiempo y mi energía son valiosos.', 'Elijo lo que es bueno para mí.', 'Decir que no también es un acto de valentía. Hoy te pones primero.']], '¿Qué vas a conquistar hoy?'],
        rtaleg: ['😊', 'Alegre', [['Buenos días, {n}.',
            'Hoy es un día para que salgas a brillar. Estírate, relájate, sonríe… conéctate un poquito contigo. Mírate al espejo: ¿cómo quieres verte hoy? Píntate, anímate, arréglate. Ponte linda para ti y para el mundo. Repite conmigo:',
            'Hoy elijo la alegría.', 'Me pongo linda para mí.', 'Mi luz se nota por donde paso.',
            'Ahora sí: camina sin miedo, confía en ti y en el poder que llevas dentro.'],
            ['¡Buenos días, {n}!', 'Pon tu canción favorita y muévete un poquito, aunque sea en pijama. Baila, canta, despierta ese cuerpo. Repite conmigo:', 'Hoy me divierto.', 'La vida es para disfrutarla.', 'Mi energía es alegre y contagiosa.', '¡Así se empieza un día bonito!'],
            ['{n}, hoy busca las cosas bonitas.', 'Una flor, una sonrisa, un mensaje de alguien que quieres. Están por todas partes. Repite conmigo:', 'Veo lo bueno de mi día.', 'Agradezco lo que tengo.', 'Hoy sonrío más.', 'Y cuando encuentres algo bonito, detente a disfrutarlo.'],
            ['Hola, {n}.', 'Hoy date un gustito. Algo que te ponga feliz: tu postre favorito, una llamada a tu amiga, un paseo. Repite conmigo:', 'Merezco disfrutar.', 'Me regalo momentos felices.', 'Mi alegría es mi prioridad.', 'Haz hoy algo solo porque te hace feliz.']], '¿Qué vas a disfrutar hoy?'],
        rtamor: ['💗', 'Amorosa', [['Buen día, {n}.',
            'Hoy empiezas con un abrazo, el tuyo. Rodéate con tus brazos y quédate así un momento… te lo mereces. Repite conmigo:',
            'Me amo primero a mí.', 'Me hablo con cariño.', 'Desde mi amor, doy amor.',
            'Prepárate un desayuno rico, ponte algo que te guste, y trátate hoy como tratas a quien más quieres.'],
            ['Buenos días, {n}.', 'Pon tus manos en tu cara con cariño, como acaricias a alguien que quieres mucho. Repite conmigo:', 'Me quiero tal como soy.', 'Cuido mi cuerpo con amor.', 'Soy suficiente.', 'Hoy háblate bonito, como le hablarías a tu mejor amiga.'],
            ['{n}, hoy piensa en alguien que quieres y mándale un mensaje bonito.', 'El amor que das, regresa. Repite conmigo:', 'Mi corazón está abierto.', 'Doy y recibo amor con facilidad.', 'Estoy rodeada de amor.', 'Y no te olvides de incluirte a ti en ese amor.'],
            ['Hola, {n}.', 'Hoy hazte un ratito de cuidado: tu crema favorita, tu perfume, un baño rico. Repite conmigo:', 'Me consiento porque me lo merezco.', 'Cuidarme es amarme.', 'Hoy me trato como una princesa.', 'Ponte linda, huele rico, y siente lo bien que se siente quererte.']], '¿Cómo te vas a consentir hoy?'],
        rtcrea: ['✨', 'Creativa', [['¡{n}!',
            'Hoy tu mente está llena de ideas, déjalas salir. Pon música, abre la ventana, deja que entre la luz. Enciende una vela y conecta contigo misma. Repite conmigo:',
            'Mis ideas tienen magia.', 'Creo en mí y en mi talento.', 'Hoy brillo a mi manera.',
            'Haz algo con tus manos, escribe, dibuja, inventa. Lo que hagas hoy lleva tu sello.'],
            ['Buenos días, {n}.', 'Hoy mira todo con ojos nuevos, como si fuera la primera vez. Hay inspiración en todas partes. Repite conmigo:', 'Estoy llena de ideas.', 'La inspiración me encuentra.', 'Hoy veo posibilidades en todo.', 'Ten a mano una libreta: hoy van a llegar ideas buenas.'],
            ['{n}, hoy cambia algo de tu rutina.', 'Otro camino, otra música, otro look. Lo nuevo despierta tu creatividad. Repite conmigo:', 'Me atrevo a probar cosas nuevas.', 'Mi creatividad no tiene límites.', 'Hoy hago las cosas a mi estilo.', 'Sorpréndete a ti misma.'],
            ['Hola, {n}.', 'Esa idea que tienes guardada, hoy es el día de empezarla. No tiene que salir perfecta, solo tiene que empezar. Repite conmigo:', 'Mis ideas merecen existir.', 'Empiezo sin esperar el momento perfecto.', 'Lo que creo tiene valor.', 'Dale vida a tu idea hoy.']], '¿Qué vas a crear hoy?'],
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
            if (window.nlAbrir) h += `<button type="button" class="rt-noches" onclick="nlAbrir()"><span>📖</span><b>Noches para crecer</b><small>Tu lectura para antes de dormir, con narradora</small></button>`;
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

        pintar();
    };

    // ================= RITUAL DE LA MAÑANA (respira · elige · escucha y repite · intención) =================
    const rm = { paso: 'inicio', e: null, v: 0, sesion: 0, audio: null, musica: null, respT: null, linea: -1, editar: false };
    const huella = t => { let h = 5381; for (const c of t) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
    let locutora = null;
    const cargarLocutora = async () => { if (locutora) return locutora; try { const r = await fetch('/api/locutora'); locutora = r.ok ? await r.json() : {}; } catch (e) { locutora = {}; } return locutora; };
    const nombreCorto = () => { let n = ''; try { const u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || {}; n = (u.nombre || '').trim().split(' ')[0]; } catch (e) { } return n; };
    const mayus = t => { const i = t.search(/[A-Za-zÁÉÍÓÚáéíóú]/); return i < 0 ? t : t.slice(0, i) + t[i].toUpperCase() + t.slice(i + 1); };
    const msj = () => RITUAL_VOZ[rm.e][2][rm.v % RITUAL_VOZ[rm.e][2].length];
    const saludoTxt = (k, nombre, v = rm.v) => mayus(RITUAL_VOZ[k][2][v % RITUAL_VOZ[k][2].length][0].replace('{n}', nombre || 'hermosa'));
    // cada vez que elige la misma energía, escucha el siguiente mensaje
    const turno = k => Object.keys(d.dias).filter(f => f !== hoy() && (d.dias[f].manana || {}).energia === k).length;
    function pasoManana() {
        if (rm.paso === 'inicio') return `<div class="rm-paso rm-inicio">
            <p class="rm-grande">Tu ritual de la mañana</p>
            <p class="rm-sub">3 minutos solo para ti. Busca un lugar tranquilo y sube el volumen.</p>
            <button type="button" class="ef-btn rt-btn" onclick="rmEmpezar()">☀️ Empezar mi ritual</button>
            <button type="button" class="rm-link" onclick="rmIr('sentir')">Saltar la respiración</button></div>`;
        if (rm.paso === 'respira') return `<div class="rm-paso">
            <p class="rm-sub">Primero, llega a este momento.</p>
            <div class="rt-resp"><div class="rt-circulo" id="rtCirculo"><span id="rtRespTxt">Inhala…</span></div></div>
            ${barraVol()}
            <button type="button" class="rm-link" onclick="rmIr('sentir')">Seguir ›</button></div>`;
        if (rm.paso === 'sentir') return `<div class="rm-paso">
            <p class="rm-grande">¿Cómo te quieres sentir hoy?</p>
            <div class="rm-energias">${Object.entries(RITUAL_VOZ).map(([k, v]) => `<button type="button" onclick="rmElegir('${k}')"><span>${v[0]}</span>${v[1]}</button>`).join('')}</div></div>`;
        const v = RITUAL_VOZ[rm.e];
        if (rm.paso === 'escucha') {
            const lineas = [saludoTxt(rm.e, nombreCorto()), ...msj().slice(1)];
            return `<div class="rm-paso rm-escucha">
              <p class="rm-energia">${v[0]} ${v[1]}</p>
              <div class="rm-texto" id="rmTexto">${lineas.map((l, i) => i >= 2 && i <= 4
                ? `<p class="rm-decreto${i === rm.linea ? ' ahora' : ''}${i < rm.linea ? ' dicho' : ''}" data-i="${i}">«${esc(l)}»<small>Repítelo en voz alta 💬</small></p>`
                : `<p class="${i === rm.linea ? 'ahora' : ''}${i < rm.linea ? ' dicho' : ''}" data-i="${i}">${esc(l)}</p>`).join('')}</div>
              ${barraVol()}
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
        if (!window.ellaFondo || ellaFondo.activo() || document.getElementById('muBarra')) return;
        ellaFondo.despertar();
        try {
            const l = await (await fetch('/api/musica')).json();
            const p = l.find(x => x.categoria === 'meditar') || l.find(x => x.categoria === 'calma'); if (!p) return;
            ellaFondo.iniciar(`/api/musica/${p.id}.mp3`);
        } catch (e) { }
    }
    function musicaFin() { if (window.ellaFondo) ellaFondo.parar(); }
    const barraVol = () => window.ellaFondo ? `<label class="vol-musica">🎵 Música <input type="range" min="0" max="100" value="${Math.round(ellaFondo.volumen() * 100)}" oninput="ellaFondo.vol(this.value / 100)" aria-label="Volumen de la música"><span>🔊</span></label>` : '';
    function sonar(url, sesion) {
        return new Promise(ok => {
            if (sesion !== rm.sesion) return ok(false);
            rm.audio = true; window.ellaSonar(url).then(b => { rm.audio = null; ok(b); });
        });
    }
    function robot(texto, sesion) {
        return new Promise(ok => {
            if (sesion !== rm.sesion || !window.ellaHabla) return ok(false);
            // sin voz natural para esta frase: se deja el tiempo de leerla
            if (!(window.ellaTieneVoz && ellaTieneVoz(texto))) return setTimeout(() => ok(true), 1800 + texto.length * 55);
            let listo = false; const fin = r => { if (!listo) { listo = true; ok(r); } };
            setTimeout(() => fin(true), 2500 + texto.length * 85);   // por si el teléfono no avisa que terminó
            ellaHabla(texto, { rapidez: 0.88, alTerminar: () => fin(true) });
        });
    }
    const espera = (ms, sesion) => new Promise(ok => setTimeout(() => ok(sesion === rm.sesion), ms));
    async function decir(i, texto, sesion) {
        const k = rm.e, L = await cargarLocutora(), clave = `l-${k}-${(rm.v % RITUAL_VOZ[k][2].length) * 10 + i}`;
        if (i === 0) {   // saludo con su nombre (si hay voz de locutora), si no el saludo general
            if (nombreCorto() && L[`l-${k}-1`] && await sonar(`/api/locutora/saludo/${k}/${rm.v % RITUAL_VOZ[k][2].length}.mp3?n=${encodeURIComponent(nombreCorto())}`, sesion)) return;
            texto = saludoTxt(k, '');
        }
        if (L[clave] && L[clave] === huella(texto) && await sonar(`/api/locutora/${clave}.mp3?h=${L[clave]}`, sesion)) return;
        if (sesion === rm.sesion) await robot(i === 0 ? saludoTxt(k, nombreCorto()) : texto, sesion);
    }
    async function escuchar() {
        const sesion = ++rm.sesion, v = msj();
        for (let i = 0; i < v.length; i++) {
            if (sesion !== rm.sesion) return;
            rm.linea = i; repintarTexto();
            await decir(i, v[i], sesion);
            if (!await espera(i >= 2 && i <= 4 ? 4800 : 700, sesion)) return;   // tiempo para repetir el decreto
        }
        if (sesion === rm.sesion) { rm.linea = 99; repintarTexto(); await espera(900, sesion); if (sesion === rm.sesion) rmIr('intencion'); }
    }
    function callar() { rm.sesion++; if (rm.audio) { window.ellaPausar(); rm.audio = null; } if (window.ellaCallar) ellaCallar(); clearInterval(rm.respT); }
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
    window.rmElegir = function (k) { rm.e = k; rm.v = turno(k); rm.linea = -1; musicaInicio(); rmIr('escucha'); escuchar(); };
    window.rmParar = () => rmIr('intencion');
    window.rmGuardar = function () {
        const v = RITUAL_VOZ[rm.e], intencion = ($('rtIntencion').value || '').trim();
        const nuevo = !(d.dias[hoy()] || {}).manana;
        dia().manana = { energia: rm.e, v: rm.v, sentir: `${v[0]} ${v[1]}`, intencion };
        rm.editar = false; rm.paso = 'inicio'; musicaFin();
        if (nuevo && typeof window.jardinRegar === 'function') window.jardinRegar('ritual');
        guardar(); chispas($('rtTarjeta'), ['☀️', '🌸', '✨']);
        aviso(nuevo ? '¡Que tengas un día precioso! ☀️' : 'Guardado 💗');
        pintar();
    };
    window.rmEditar = () => { rm.editar = true; rm.paso = 'inicio'; pintarTarjeta(); };
    window.rmOtraVez = function () { const h = (d.dias[hoy()] || {}).manana; if (!h || !RITUAL_VOZ[h.energia]) return; rm.editar = true; rm.e = h.energia; rm.v = h.v || 0; rm.linea = -1; rmIr('escucha'); escuchar(); };
    window.rtCargar = function () { mom = momentoAhora(); if (!cargado) cargar(); else pintar(); };
})();
