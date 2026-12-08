// ============================================================
// AUTOESTIMA · cómo te ves y cómo te hablas
// Check-in del día, cambia tu voz interior, mi espejo, ejercicio del día
// y mis pruebas. Se guarda en /api/seccion/autoestima.
// ============================================================
(function () {
    const ANIMO = [
        ['🥀', 'Bajita', 'Hoy te toca tratarte con mucha ternura. No tienes que arreglar nada; solo acompañarte.', 'voz'],
        ['🌧️', 'Insegura', 'Las dudas no dicen la verdad sobre ti. Mira tus pruebas: ya has podido antes.', 'pruebas'],
        ['🌤️', 'Normal', 'Un día tranquilo también es bueno. Regálate un pequeño gesto de cariño.', 'ejercicio'],
        ['🌸', 'Bien', 'Qué bonito sentirte así. Guarda este momento en tus pruebas para los días grises.', 'pruebas'],
        ['✨', 'Radiante', '¡Brillas! Mírate al espejo y dite lo que ves. Te lo mereces.', 'espejo'],
    ];
    const CUALIDADES = ['amorosa', 'valiente', 'creativa', 'fuerte', 'inteligente', 'generosa', 'divertida', 'leal', 'trabajadora', 'paciente', 'sensible', 'luchadora', 'honesta', 'alegre', 'resiliente', 'bonita por dentro y por fuera', 'buena amiga', 'buena madre', 'capaz', 'única'];
    const PENSAMIENTOS = [
        ['No soy suficiente', 'Estoy aprendiendo y creciendo. Lo que soy hoy ya tiene valor.'],
        ['Todo me sale mal', 'Algo no salió como quería. Eso no borra todo lo que sí me sale bien.'],
        ['Me veo horrible', 'Mi cuerpo me cuida todos los días. Hoy elijo mirarlo con cariño.'],
        ['Los demás son mejores que yo', 'Cada una tiene su camino. El mío es único y va a su ritmo.'],
        ['No puedo con esto', 'Es difícil, pero he salido de cosas difíciles antes. Un paso a la vez.'],
        ['Soy un desastre', 'Soy humana. Me equivoco, aprendo y sigo. Eso no me hace un desastre.'],
    ];
    const EJERCICIOS = [
        ['🪞', 'Espejo de 30 segundos', 'Mírate a los ojos en el espejo durante 30 segundos y di despacio: «te quiero, estoy aquí para ti».', 30],
        ['💗', 'Tres cosas de tu cuerpo', 'Escribe tres cosas que te gustan de tu cuerpo o que le agradeces. Pueden ser pequeñas.', 0],
        ['🎁', 'Recibe un cumplido', 'Hoy, cuando alguien te diga algo bonito, responde solo «gracias». Sin quitarle valor.', 0],
        ['📝', 'Lo que sé hacer bien', 'Haz una lista rápida de cinco cosas que sabes hacer bien. Todo cuenta: cocinar, escuchar, organizar.', 0],
        ['👗', 'Vístete para ti', 'Ponte algo que te haga sentir linda, aunque no vayas a salir. Es para ti.', 0],
        ['🫶', 'Abrazo de mariposa', 'Cruza los brazos sobre el pecho y date palmaditas suaves, alternando, durante un minuto mientras respiras.', 60],
        ['🌟', 'Alguien que te admira', 'Piensa en alguien que te admira o te quiere. ¿Qué ve en ti? Escríbelo.', 0],
        ['🚫', 'Un día sin compararte', 'Hoy, cada vez que te compares con alguien, di en tu mente: «yo voy a mi ritmo».', 0],
        ['🎶', 'Tu canción de poder', 'Pon una canción que te haga sentir poderosa y báilala o cántala completa.', 0],
        ['💌', 'Notita para ti', 'Escríbete una notita bonita y déjala donde la veas mañana: el espejo, la cartera, la nevera.', 0],
    ];
    let d = { v: 1, animo: {}, voz: [], cualidades: [], pruebas: [], ejercicios: {}, migrado: 0 };
    let cargado = false, tG = null;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fecha = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const hoy = () => fecha();
    const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const regar = a => { if (typeof window.jardinRegar === 'function') window.jardinRegar(a); };
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function guardar() {
        try { localStorage.setItem('autoestimaDatos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tG);
        tG = setTimeout(() => fetch('/api/seccion/autoestima', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { }), 700);
    }
    function migrar() {
        if (d.migrado) return false;
        try {
            JSON.parse(localStorage.getItem('misCualidades') || '[]').forEach(c => { c = String(c).replace(/^\s*(\d+[.)-]?\s*)?(soy\s+)?/i, '').trim(); if (c && !d.cualidades.includes(c)) d.cualidades.push(c.slice(0, 40)); });
            JSON.parse(localStorage.getItem('misFortalezas') || '[]').forEach(f => { const c = String(f.texto || '').replace(/^\s*(soy\s+)?/i, '').trim(); if (c && !d.cualidades.includes(c)) d.cualidades.push(c.slice(0, 40)); });
            const l = localStorage.getItem('logrosOrgullosa');
            if (l) l.split('\n').map(s => s.replace(/^\s*[-•\d.)]+\s*/, '').trim()).filter(Boolean).slice(0, 15).forEach(t => d.pruebas.push({ id: nid(), t: t.slice(0, 200), f: hoy() }));
            JSON.parse(localStorage.getItem('registrosAutoestima') || '[]').forEach(r => {
                const m = String(r.fecha || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) return;
                // los registros viejos eran del 1 al 10; aquí van del 1 al 5
                d.animo[`${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`] = Math.max(1, Math.min(5, Math.round(r.valor / 2)));
            });
        } catch (e) { }
        d.migrado = 1; return true;
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('autoestimaDatos') || 'null'); if (l && l.v) d = Object.assign(d, l); } catch (e) { }
        try { const r = await fetch('/api/seccion/autoestima', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = Object.assign({ v: 1, animo: {}, voz: [], cualidades: [], pruebas: [], ejercicios: {}, migrado: 1 }, j); } catch (e) { }
        cargado = true; if (migrar()) guardar(); pintar();
    }

    // ---------- check-in ----------
    function pintarAnimo() {
        const n = d.animo[hoy()];
        const dias = []; for (let i = 13; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); dias.push(fecha(x)); }
        const pts = dias.map((f, i) => ({ i, v: d.animo[f] })).filter(p => p.v);
        const X = i => 12 + i * (276 / 13), Y = v => 60 - (v - 1) * 12;
        const LET = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
        const base = dias.map((f, i) => { const dd = new Date(f + 'T12:00:00'); return `<circle cx="${X(i).toFixed(1)}" cy="60" r="2" class="ae-punto${d.animo[f] ? ' si' : ''}"/><text x="${X(i).toFixed(1)}" y="80" text-anchor="middle" class="ae-dia${i === 13 ? ' hoy' : ''}">${i === 13 ? 'Hoy' : LET[dd.getDay()]}</text>`; }).join('');
        const linea = pts.map((p, k) => `${k ? 'L' : 'M'}${X(p.i).toFixed(1)} ${Y(p.v)}`).join(' ');
        $('aeAnimo').innerHTML = `
            <p class="ae-pregunta">¿Cómo te sientes contigo hoy?</p>
            <div class="ae-caritas">${ANIMO.map((a, i) => `<button type="button" class="${n === i + 1 ? 'sel' : ''}" onclick="aeAnimo(${i + 1})" aria-label="${a[1]}"><span>${a[0]}</span><small>${a[1]}</small></button>`).join('')}</div>
            ${n ? `<div class="ae-respuesta"><p>${ANIMO[n - 1][2]}</p><button type="button" onclick="aeIr('${ANIMO[n - 1][3]}')">${{ voz: '💬 Cambia tu voz interior', pruebas: '📜 Ver mis pruebas', ejercicio: '🌷 Hacer el ejercicio de hoy', espejo: '🪞 Ir a mi espejo' }[ANIMO[n - 1][3]]} ›</button></div>` : ''}
            ${pts.length > 1 ? `<button type="button" class="ae-ver-camino" onclick="aeVerCamino()">${aeCaminoAbierto ? 'Ocultar mi camino ⌃' : '📈 Ver cómo me he sentido estas dos semanas'}</button>` : ''}
            ${pts.length > 1 && aeCaminoAbierto ? `<div class="ae-semana"><small>Cómo me he sentido estas dos semanas</small>
              <div class="ae-dias">${dias.map((f, i) => { const v = d.animo[f], dd = new Date(f + 'T12:00:00'); return `<div class="ae-diab${v ? ' si' : ''}${i === 13 ? ' hoy' : ''}"><span>${v ? ANIMO[v - 1][0] : ''}</span><i>${i === 13 ? 'Hoy' : ['D', 'L', 'M', 'X', 'J', 'V', 'S'][dd.getDay()] + ' ' + dd.getDate()}</i></div>`; }).join('')}</div>
              ${pts.length < 5 ? '<p class="ae-semana-pista">Cada día que marcas cómo te sientes aparece aquí 🌸</p>' : ''}</div>` : ''}`;
    }
    // la gráfica queda guardada: solo se ve si la persona la abre
    let aeCaminoAbierto = false;
    window.aeVerCamino = function () { aeCaminoAbierto = !aeCaminoAbierto; pintarAnimo(); };
    window.aeAnimo = function (n) {
        const primera = !d.animo[hoy()]; d.animo[hoy()] = n;
        const ks = Object.keys(d.animo).sort(); ks.slice(0, -120).forEach(k => delete d.animo[k]);
        if (primera) regar('autoestima');
        guardar(); pintarAnimo();
    };
    window.aeIr = function (k) {
        const el = { voz: 'aeVozCaja', pruebas: 'aePruebasCaja', ejercicio: 'aeEjercicio', espejo: 'aeEspejoCaja' }[k];
        $(el)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        $(el)?.classList.add('ae-brilla'); setTimeout(() => $(el)?.classList.remove('ae-brilla'), 1600);
    };

    // ---------- cambia tu voz interior ----------
    function pintarVoz() {
        const ult = d.voz.slice(-4).reverse();
        $('aeVoz').innerHTML = `
            <p class="ae-intro">Esa voz que te critica no siempre dice la verdad. Escribe lo que te dices y conviértelo en algo que le dirías a tu mejor amiga.</p>
            <button type="button" class="ae-btn-pri" onclick="aeHoja('voz')">💬 Transformar un pensamiento</button>
            ${d.voz.length ? `<p class="ae-cuenta"><b>${d.voz.length}</b> ${d.voz.length === 1 ? 'pensamiento transformado' : 'pensamientos transformados'}</p>` : ''}
            <div class="ae-voces">${ult.map(v => `<div class="ae-voz"><s>${esc(v.antes)}</s><p>${esc(v.ahora)}</p></div>`).join('')}</div>
            ${d.voz.length > 4 ? `<button type="button" class="ae-link" onclick="aeHoja('voces')">Ver todos</button>` : ''}`;
    }
    // ---------- el espejo del alma ----------
    // Una frase al día, como si el espejo te hablara. La primera siempre es la de la casa.
    const FRASES_ESPEJO = [
        'Eres una reina, no lo olvides.',
        'Mírate bien: esa mujer que ves tiene todo lo que necesita para brillar hoy.',
        'Tu sonrisa ilumina más de lo que imaginas. Regálatela primero a ti.',
        'Eres la mujer que un día soñaste ser. Siéntete orgullosa de ti.',
        'Tus ojos tienen luz propia. Mírate con el amor que mereces.',
        'No te compares: nadie más puede ser tú, y ese es tu poder.',
        'Eres hermosa por dentro y por fuera. Créetelo, porque es verdad.',
        'Hoy te ves preciosa, y no es por la ropa: es por la mujer que eres.',
        'Lo que te propongas, lo logras. Ya lo has hecho antes.',
        'Eres suficiente tal como eres, hoy y siempre.',
        'Ámate tanto que se te note al caminar.',
        'Tu valor no se negocia. Camina con la frente en alto.',
        'Eres luz, eres fuerza y eres amor. No lo dudes nunca.',
        'La mujer del espejo merece tu mejor trato. Háblale bonito.',
        'Hoy elige verte con los ojos del amor. Eres un regalo.',
    ];
    let espExtra = 0, leyendo = false;
    const diaNum = f => Math.floor(new Date(f + 'T12:00').getTime() / 864e5);
    function espIdx() {
        if (!d.espIni) { d.espIni = hoy(); guardar(); }
        return (diaNum(hoy()) - diaNum(d.espIni) + espExtra) % FRASES_ESPEJO.length;
    }
    const claveEsp = i => 'ae-esp-' + i;
    function pintarEspejo() {
        const i = espIdx(), f = FRASES_ESPEJO[i];
        const mia = window.miVoz && miVoz.tiene(claveEsp(i)), natural = window.ellaTieneVoz && ellaTieneVoz(f);
        $('aeEspejo').innerHTML = `
            <p class="ae-esp-intro">Mírate un momento a los ojos y escucha lo que tu alma te dice hoy.</p>
            <div class="ae-espejo-marco"><div class="ae-espejo-vidrio">
              <p class="ae-esp-frase pd-aparece">${esc(f)}</p>
            </div></div>
            <div class="ae-espejo-btns">
              ${mia || natural ? `<button type="button" class="ae-btn-pri" id="aeLeer" onclick="aeLeerEspejo()">${leyendo ? '■ Detener' : mia ? '🎙️ Escucharla con mi voz' : '🔊 Escúchala'}</button>` : ''}
              <button type="button" class="ae-btn-sec" onclick="aeOtraEspejo()">🔄 Otra frase</button>
            </div>
            ${window.miVozPuedeGrabar && miVozPuedeGrabar() ? `<button type="button" class="ae-link" onclick="aeGrabarEspejo()">${mia ? 'Volver a grabarla con mi voz' : '🎙️ Grabarla con mi propia voz'}</button>` : ''}`;
    }
    window.addEventListener('ella-voz-lista', () => { if (cargado && $('aeEspejo')) pintarEspejo(); });
    window.aeOtraEspejo = function () { if (leyendo) aeLeerEspejo(); espExtra++; pintarEspejo(); };
    window.aeLeerEspejo = async function () {
        const i = espIdx(), f = FRASES_ESPEJO[i];
        if (leyendo) { leyendo = false; window.ellaCallar && ellaCallar(); window.miVoz && miVoz.detener(); pintarEspejo(); return; }
        leyendo = true; pintarEspejo();
        const fin = () => { leyendo = false; pintarEspejo(); };
        if (window.miVoz && miVoz.tiene(claveEsp(i)) && await miVoz.reproducir(claveEsp(i), { alTerminar: fin })) return;
        window.ellaHabla ? ellaHabla(f, { alTerminar: fin }) : fin();
    };
    window.aeGrabarEspejo = () => { const i = espIdx(); miVoz.grabar({ clave: claveEsp(i), titulo: '🪞 El espejo del alma', texto: FRASES_ESPEJO[i], alGuardar: () => { pintarEspejo(); aviso('¡Guardada con tu voz! 🎙️'); } }); };

    // ---------- ejercicio del día ----------
    function ejercicioDeHoy() {
        const base = Math.floor(new Date(hoy() + 'T12:00').getTime() / 864e5);
        const extra = (d.ejercicios[hoy()] && d.ejercicios[hoy()].salto) || 0;
        return (base + extra) % EJERCICIOS.length;
    }
    let tEj = null;
    function pintarEjercicio() {
        const i = ejercicioDeHoy(), e = EJERCICIOS[i], reg = d.ejercicios[hoy()] || {};
        const total = Object.values(d.ejercicios).filter(x => x.hecho).length;
        $('aeEjercicio').innerHTML = `
            <div class="ae-ej-cab"><span class="ae-etq">Ejercicio de hoy</span>${total ? `<span class="ae-ej-total">${total} hechos 🌷</span>` : ''}</div>
            <div class="ae-ej-cuerpo"><span class="ae-ej-ico">${e[0]}</span><div><b>${e[1]}</b><p>${e[2]}</p></div></div>
            ${reg.hecho ? '<p class="ae-ej-ok">✓ ¡Hecho! Te estás cuidando. Mañana hay otro.</p>' : `
            <div class="ae-ej-btns">
              ${e[3] ? `<button type="button" class="ae-btn-sec" id="aeEjT" onclick="aeTemporizador(${e[3]})">⏱ ${e[3]} segundos</button>` : ''}
              <button type="button" class="ae-btn-pri" onclick="aeEjHecho()">✓ Lo hice</button>
              <button type="button" class="ae-link" onclick="aeEjOtro()">Otro</button>
            </div>`}`;
    }
    window.aeTemporizador = function (s) {
        clearInterval(tEj); let f = s; const b = $('aeEjT'); if (!b) return;
        b.disabled = true; b.textContent = `⏱ ${f}`;
        tEj = setInterval(() => { f--; const bb = $('aeEjT'); if (!bb) return clearInterval(tEj); bb.textContent = f > 0 ? `⏱ ${f}` : '¡Listo! 💗'; if (f <= 0) { clearInterval(tEj); if (navigator.vibrate) navigator.vibrate(200); } }, 1000);
    };
    window.aeEjHecho = function () {
        const r = d.ejercicios[hoy()] || {}; if (r.hecho) return;
        r.hecho = 1; r.i = ejercicioDeHoy(); d.ejercicios[hoy()] = r;
        Object.keys(d.ejercicios).sort().slice(0, -120).forEach(k => delete d.ejercicios[k]);
        regar('autoestima'); guardar(); pintarEjercicio(); aviso('¡Bien hecho! Una gota para tu jardín 💧');
    };
    window.aeEjOtro = function () { const r = d.ejercicios[hoy()] || {}; r.salto = (r.salto || 0) + 1; d.ejercicios[hoy()] = r; guardar(); pintarEjercicio(); };

    // ---------- mis pruebas ----------
    let pruebaI = 0;
    function pintarPruebas() {
        const p = d.pruebas;
        $('aePruebas').innerHTML = `
            <p class="ae-intro">Cuando dudes de ti, aquí están las pruebas de lo que eres capaz: logros, momentos difíciles que superaste, cosas bonitas que te dijeron.</p>
            ${p.length ? `<div class="ae-prueba-carta" id="aeCarta" onclick="aeOtraPrueba()"><small>Prueba ${pruebaI % p.length + 1} de ${p.length}</small><p>${esc(p[pruebaI % p.length].t)}</p><span>Toca para ver otra</span></div>` : ''}
            <button type="button" class="ae-btn-pri" onclick="aeHoja('prueba')">＋ Agregar una prueba</button>
            ${p.length ? `<button type="button" class="ae-link" onclick="aeHoja('pruebas')">Ver todas</button>` : ''}`;
    }
    window.aeOtraPrueba = function () {
        if (d.pruebas.length < 2) return;
        pruebaI = (pruebaI + 1 + Math.floor(Math.random() * (d.pruebas.length - 1))) % d.pruebas.length;
        const c = $('aeCarta'); c.classList.remove('ae-voltea'); void c.offsetWidth; c.classList.add('ae-voltea');
        setTimeout(pintarPruebas, 180);
    };

    function pintar() { if (!$('aeAnimo')) return; pintarAnimo(); pintarVoz(); pintarEspejo(); pintarEjercicio(); pintarPruebas(); }

    // ---------- hojas ----------
    function abrir(h) { $('aeHojaCuerpo').innerHTML = h; $('aeVelo').hidden = false; document.body.classList.add('mt-sin-scroll'); }
    window.aeCerrar = function () { $('aeVelo').hidden = true; document.body.classList.remove('mt-sin-scroll'); pintar(); };
    const val = id => ($(id)?.value || '').trim();
    window.aeHoja = function (t) {
        if (t === 'voz') {
            abrir(`<h2>Cambia tu voz interior</h2>
              <p class="vb-etq">1. ¿Qué te estás diciendo?</p>
              <input id="aeAntes" class="vb-campo" maxlength="120" placeholder="Ej.: No soy suficiente">
              <div class="vb-chips">${PENSAMIENTOS.map((p, i) => `<button type="button" onclick="aeUsar(${i})">${p[0]}</button>`).join('')}</div>
              <div class="ae-pausa"><p>2. Respira. ¿Se lo dirías así a tu mejor amiga? ¿Qué le dirías a ella?</p></div>
              <p class="vb-etq">3. Ahora dítelo a ti, con cariño</p>
              <textarea id="aeAhora" class="vb-campo" rows="3" maxlength="200" placeholder="Ej.: Estoy aprendiendo, y lo que soy ya vale mucho"></textarea>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="aeCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="aeVozGuardar()">Guardar</button></div>`);
            setTimeout(() => $('aeAntes')?.focus(), 250);
        } else if (t === 'voces') {
            abrir(`<h2>Mis pensamientos transformados</h2><div class="ae-voces">${d.voz.slice().reverse().map(v => `<div class="ae-voz"><s>${esc(v.antes)}</s><p>${esc(v.ahora)}</p><button type="button" class="ae-x" onclick="aeBorrar('voz','${v.id}',this)" aria-label="Borrar">🗑</button></div>`).join('')}</div>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="aeCerrar()">Cerrar</button></div>`);
        } else if (t === 'cualidades') {
            const todas = [...new Set([...CUALIDADES, ...d.cualidades])];
            abrir(`<h2>Mis cualidades</h2><p class="vb-ayuda-h">Toca las que son tuyas. Sí, aunque te cueste creerlo.</p>
              <div class="vb-chips ae-cualidades" id="aeCual">${todas.map(q => `<button type="button" class="${d.cualidades.includes(q) ? 'sel' : ''}" onclick="aeCualidad(this)">${esc(q)}</button>`).join('')}</div>
              <div class="ae-fila"><input id="aeNuevaQ" class="vb-campo" maxlength="40" placeholder="Otra cualidad: Soy…"><button type="button" class="vb-btn-sec" onclick="aeAgregarQ()">Agregar</button></div>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-pri" onclick="aeCerrar()">Listo</button></div>`);
        } else if (t === 'prueba') {
            abrir(`<h2>Una prueba de lo que eres</h2>
              <div class="vb-chips">${['Lo logré cuando…', 'Superé…', 'Alguien me dijo que…', 'Me sentí orgullosa cuando…'].map(s => `<button type="button" onclick="document.getElementById('aePrueba').value=this.textContent.replace('…',' ');document.getElementById('aePrueba').focus()">${s}</button>`).join('')}</div>
              <textarea id="aePrueba" class="vb-campo" rows="4" maxlength="200" placeholder="Ej.: Terminé mi primer planner y lo publiqué en Amazon"></textarea>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="aeCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="aePruebaGuardar()">Guardar</button></div>`);
            setTimeout(() => $('aePrueba')?.focus(), 250);
        } else if (t === 'pruebas') {
            abrir(`<h2>Mis pruebas</h2><div class="ae-lista">${d.pruebas.slice().reverse().map(p => `<div class="ae-item"><p>${esc(p.t)}</p><button type="button" class="ae-x" onclick="aeBorrar('pruebas','${p.id}',this)" aria-label="Borrar">🗑</button></div>`).join('')}</div>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="aeCerrar()">Cerrar</button></div>`);
        }
    };
    window.aeUsar = function (i) { $('aeAntes').value = PENSAMIENTOS[i][0]; $('aeAhora').value = PENSAMIENTOS[i][1]; $('aeAhora').focus(); };
    window.aeVozGuardar = function () {
        const antes = val('aeAntes'), ahora = val('aeAhora');
        if (!antes) return $('aeAntes').focus(); if (!ahora) return $('aeAhora').focus();
        d.voz.push({ id: nid(), antes, ahora, f: hoy() }); d.voz = d.voz.slice(-60);
        regar('autoestima'); guardar(); aeCerrar(); aviso('Así se habla una mujer que se quiere 💗');
        // (antes lo leía la voz del teléfono)
    };
    window.aeCualidad = function (b) {
        const q = b.textContent; b.classList.toggle('sel');
        if (b.classList.contains('sel')) { if (!d.cualidades.includes(q)) d.cualidades.push(q); } else d.cualidades = d.cualidades.filter(x => x !== q);
        guardar();
    };
    window.aeAgregarQ = function () {
        const q = val('aeNuevaQ').replace(/^soy\s+/i, ''); if (!q) return;
        if (!d.cualidades.includes(q)) d.cualidades.push(q.slice(0, 40));
        guardar(); aeHoja('cualidades');
    };
    window.aePruebaGuardar = function () {
        const t = val('aePrueba'); if (!t) return $('aePrueba').focus();
        d.pruebas.push({ id: nid(), t, f: hoy() }); pruebaI = d.pruebas.length - 1;
        regar('autoestima'); guardar(); aeCerrar(); aviso('Guardada. Nunca lo olvides 📜');
    };
    window.aeBorrar = function (lista, id, b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Borrar?'; setTimeout(() => { if (b.isConnected) { b.dataset.seguro = ''; b.textContent = '🗑'; } }, 3000); return; }
        d[lista] = d[lista].filter(x => x.id !== id); guardar(); aeHoja(lista === 'voz' ? 'voces' : 'pruebas');
    };

    window.aeCargar = function () {
        if (!cargado) { cargar(); if (window.miVoz) miVoz.cargar().then(() => cargado && pintarEspejo()); }
        else pintar();
    };
})();
