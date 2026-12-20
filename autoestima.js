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
    // ---------- el espejo del alma: «Arréglate conmigo» ----------
    // Un diálogo de unos 3 minutos que te acompaña mientras te arreglas frente al espejo.
    // Cada día toca uno distinto. {n} es el nombre de la usuaria. El panel /admin/voz lee este bloque.
    const DIALOGOS_ESPEJO = [
        ['Hoy te arreglas para ti', '🌸', [
            'Buenos días, {n}.',
            'Ponte frente al espejo… así. Mírate un momento antes de empezar.',
            'Mira esos ojos. Tienen una luz que es solo tuya.',
            'Mientras te lavas la cara, siente el agua, siente cómo despiertas. Esta mañana es tuya.',
            'Ahora ponte tu crema, despacito. Tu piel merece ese cariño. Tú mereces ese cariño.',
            'Peina tu cabello como a ti te gusta. Hoy no te arreglas para nadie más: te arreglas para ti.',
            'Si te vas a maquillar, disfrútalo. Resalta lo que más te gusta de tu cara. ¿Ves? Ahí está.',
            'Escoge algo que te haga sentir bonita. Esa ropa con la que caminas diferente.',
            'Ahora mírate completa. De arriba abajo. Esa mujer se ve segura, se ve linda, se ve lista.',
            'Sonríe… así. Esa sonrisa es tu mejor accesorio.',
            'Hoy vas a caminar con la frente en alto, porque sabes lo que vales.',
            'Ya estás lista. Sal y disfruta tu día. Eres una reina, no lo olvides.']],
        ['Día de brillar', '✨', [
            'Hola, {n}.',
            'Hoy es un día importante, ¿verdad? Lo sé. Y vas a estar increíble.',
            'Respira profundo frente al espejo. Suelta los hombros. Tú ya te preparaste para esto.',
            'Mientras te arreglas, piensa en todo lo que sabes, en todo lo que has logrado hasta aquí. Nada de eso fue suerte.',
            'Escoge el look que te haga sentir poderosa. Ese que cuando te lo pones, te paras distinto.',
            'Arregla tu cabello con calma. Cada detalle que cuidas hoy es un mensaje para ti misma: yo me tomo en serio.',
            'Ahora mírate a los ojos y dite en voz alta: Yo puedo con esto. Otra vez, más fuerte: Yo puedo con esto.',
            'Imagínate llegando, entrando con seguridad, hablando claro, sonriendo. Así va a ser.',
            'Ponte tu perfume favorito. Que se queden recordando que pasaste por ahí.',
            'Una última mirada. Estás lista, estás preparada y estás preciosa.',
            'Ve y brilla, {n}.',
            'Hoy es tu día.']],
        ['Mañana suave', '☁️', [
            'Buen día, {n}.',
            'Hoy no hay prisa. Hoy vamos despacito.',
            'Mírate al espejo con cariño, como miras a alguien que quieres mucho.',
            'Lávate la cara con agua tibia… siente lo rico que es empezar así, sin correr.',
            'Ponte tu crema con masajitos suaves, en las mejillas, en la frente, en el cuello. Esto también es amor.',
            'Hoy puedes peinarte sencillo, ponerte algo cómodo, lo que tu cuerpo te pida.',
            'Prepárate algo rico para tomar. Un café, un té. Disfrútalo calientito.',
            'Pon música suave mientras terminas de arreglarte. Que tu casa se llene de paz.',
            'Mírate otra vez. Así, natural, tranquila… también eres hermosa. Siempre lo eres.',
            'Hoy el día va a tu ritmo. Lo que no se haga hoy, se hace mañana.',
            'Disfruta esta calma, {n}.',
            'Te la mereces.']],
        ['Me amo así', '💗', [
            'Hola, {n}.',
            'Hoy vamos a hacer algo especial: mirarte de verdad.',
            'Párate frente al espejo y mira tu cara. Esos ojos, esa nariz, esos labios. Son tuyos, y son únicos.',
            'Mira tu cabello. Como sea que esté hoy, es parte de ti. Acarícialo.',
            'Mira tus manos. Esas manos trabajan, crean, abrazan, cuidan. Dales las gracias.',
            'Mira tu cuerpo completo. Ese cuerpo te lleva a todas partes, te sostiene cada día. Es tu casa.',
            'No busques lo que te falta. Busca lo que te gusta. Hay mucho… sigue mirando.',
            'Ahora pon tu mano en el pecho y dite: Me amo así, tal como soy.',
            'Mientras te arreglas, hazlo con orgullo. No para cambiarte, sino para celebrarte.',
            'Escoge algo que te guste mucho, algo que diga quién eres.',
            'Mírate una vez más y sonríe. Esa mujer es suficiente, es valiosa y es hermosa.',
            'Llévate este amor todo el día, {n}.']],
        ['Lista para conquistar', '👑', [
            '¡Arriba, {n}!',
            'Hoy sales a ganar.',
            'Ponte frente al espejo, espalda derecha, barbilla en alto. Así se para una mujer que va por lo suyo.',
            'Mientras te lavas la cara, piensa en tu meta, en eso que quieres lograr. Tenla clara.',
            'Arréglate con intención. Cada paso de tu rutina es una preparación para conquistar tu día.',
            'Escoge tu ropa de poder. Esa que te hace sentir que nadie te para.',
            'Peina tu cabello y mírate fijo a los ojos. ¿Ves esa mirada? Es de una mujer decidida.',
            'Dite en voz alta: Hoy voy por lo mío. Otra vez: Hoy voy por lo mío.',
            'Hoy vas a hablar con seguridad, vas a tomar decisiones y vas a avanzar.',
            'Ponte tu toque final: tu perfume, tus aretes, tu labial. Lo que te haga sentir completa.',
            'Mírate completa. Esa mujer está lista para lo que venga.',
            'Sal y conquista tu día, {n}.',
            'Nadie lo hace como tú.']],
    ];
    const conNombre = (t, n) => { t = t.replace('{n}', n || 'hermosa'); const i = t.search(/[A-Za-zÁÉÍÓÚáéíóú]/); return t.slice(0, i) + t[i].toUpperCase() + t.slice(i + 1); };
    const nombreCorto = () => { let n = ''; try { const u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || {}; n = (u.nombre || '').trim().split(' ')[0]; } catch (e) { } return n; };
    let espExtra = 0;
    const esp = { sonando: false, linea: -1, sesion: 0, audio: null, musica: null, verTodo: false };
    // opciones que se recuerdan: con voz o solo música, y repetir al terminar
    const op = (() => { try { return Object.assign({ voz: true, repetir: false }, JSON.parse(localStorage.getItem('ae-esp-op') || '{}')); } catch (e) { return { voz: true, repetir: false }; } })();
    const guardarOp = () => { try { localStorage.setItem('ae-esp-op', JSON.stringify(op)); } catch (e) { } };
    const diaNum = f => Math.floor(new Date(f + 'T12:00').getTime() / 864e5);
    function espIdx() {
        if (!d.espIni) { d.espIni = hoy(); guardar(); }
        return (diaNum(hoy()) - diaNum(d.espIni) + espExtra) % DIALOGOS_ESPEJO.length;
    }
    function pintarEspejo() {
        const k = espIdx(), [tit, emo, ls] = DIALOGOS_ESPEJO[k], n = nombreCorto();
        const actual = esp.linea >= 0 && esp.linea < ls.length ? conNombre(ls[esp.linea], n) : '';
        $('aeEspejo').innerHTML = `
            <p class="ae-esp-intro">Pon tu teléfono frente al espejo, dale play y arréglate conmigo.</p>
            <p class="ae-esp-tit">${emo} ${esc(tit)}</p>
            <div class="ae-espejo-marco"><div class="ae-espejo-vidrio">
              ${esp.sonando || esp.linea >= ls.length
                ? `<p class="ae-esp-frase pd-aparece" id="aeEspLinea">${esc(esp.linea >= ls.length ? '💗 Ya estás lista' : actual)}</p>`
                : `<button type="button" class="ae-esp-play" onclick="aeEspejoPlay()" aria-label="Empezar">▶</button><p class="ae-esp-mini">Unos 3 minutos</p>`}
            </div></div>
            <div class="ae-espejo-btns">
              <button type="button" class="ae-btn-pri" onclick="aeEspejoPlay()">${esp.sonando ? '■ Detener' : esp.linea >= ls.length ? '↺ Escuchar otra vez' : '▶ Arréglate conmigo'}</button>
              <button type="button" class="ae-btn-sec" onclick="aeOtraEspejo()">🔄 Otro diálogo</button>
            </div>
            <div class="ae-esp-op">
              <button type="button" class="${op.voz ? 'sel' : ''}" onclick="aeEspOp('voz')">${op.voz ? '🗣️ Con voz' : '🎵 Solo música'}</button>
              <button type="button" class="${op.repetir ? 'sel' : ''}" onclick="aeEspOp('repetir')">🔁 Repetir ${op.repetir ? 'sí' : 'no'}</button>
            </div>
            ${window.ellaFondo ? `<label class="vol-musica">🎵 Música <input type="range" min="0" max="100" value="${Math.round(ellaFondo.volumen() * 100)}" oninput="ellaFondo.vol(this.value / 100)" aria-label="Volumen de la música"><span>🔊</span></label>` : ''}
            ${typeof window.apMirate === 'function' ? `<button type="button" class="ae-mirate" onclick="window.ellaCallar && ellaCallar(); apMirate()">
              <span>💗</span><span><b>Mírate con amor</b><small>Usa tu cámara como espejo y dite 5 frases bonitas mirándote a los ojos</small></span><i>›</i></button>` : ''}
            <button type="button" class="ae-link" onclick="aeEspTodo()">${esp.verTodo ? 'Ocultar el texto' : 'Leer el texto completo'}</button>
            ${esp.verTodo ? `<div class="ae-esp-todo">${ls.map((l, i) => `<p class="${i === esp.linea ? 'ahora' : ''}">${esc(conNombre(l, n))}</p>`).join('')}</div>` : ''}`;
    }
    window.addEventListener('ella-voz-lista', () => { if (cargado && $('aeEspejo')) pintarEspejo(); });
    window.aeEspOp = k => {
        op[k] = !op[k]; guardarOp();
        if (k === 'voz' && !op.voz && esp.audio) { window.ellaPausar(); }
        pintarEspejo();
    };
    window.aeEspTodo = () => { esp.verTodo = !esp.verTodo; pintarEspejo(); };
    function espCallar() { esp.sesion++; esp.sonando = false; if (esp.audio) { window.ellaPausar(); esp.audio = null; } musicaFin(); }
    window.addEventListener('ella-callar', () => { if (esp.audio && esp.sonando && !esp.propio) { espCallar(); esp.linea = -1; if ($('aeEspejo')) pintarEspejo(); } });
    window.aeOtraEspejo = function () { espCallar(); esp.linea = -1; espExtra++; pintarEspejo(); };
    async function musicaInicio() {
        if (!window.ellaFondo || ellaFondo.activo() || document.getElementById('muBarra')) return;
        ellaFondo.despertar();   // dentro del toque, para que el iPhone deje sonar la música
        try {
            const l = await (await fetch('/api/musica')).json();
            const p = l.find(x => x.categoria === 'amor') || l.find(x => x.categoria === 'calma') || l.find(x => x.categoria === 'energia') || l[0]; if (!p) return;
            ellaFondo.iniciar(`/api/musica/${p.id}.mp3`);
        } catch (e) { }
    }
    function musicaFin() { if (window.ellaFondo) ellaFondo.parar(); }
    const sonar = (url, s) => new Promise(ok => {
        if (s !== esp.sesion) return ok(false);
        esp.audio = true; window.ellaSonar(url).then(b => { esp.audio = null; ok(b); });
    });
    const espera = (ms, s) => new Promise(ok => setTimeout(() => ok(s === esp.sesion), ms));
    const huella = t => { let h = 5381; for (const c of t) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
    let loc = null;
    async function decirLinea(k, i, s) {
        const l = DIALOGOS_ESPEJO[k][2][i], n = nombreCorto();
        if (!op.voz) return void await espera(1800 + conNombre(l, n).length * 55, s);
        if (!loc) { try { const r = await fetch('/api/locutora'); loc = r.ok ? await r.json() : {}; } catch (e) { loc = {}; } }
        // con su nombre: se pide al servidor (se hace una sola vez por nombre y se guarda)
        if (l.includes('{n}') && n && Object.keys(loc).length && await sonar(`/api/locutora/saludo/esp${k}/${i}.mp3?n=${encodeURIComponent(n)}`, s)) return;
        const t = conNombre(l, ''), clave = `l-espejo-${k * 20 + i}`;
        if (loc[clave] && loc[clave] === huella(t) && await sonar(`/api/locutora/${clave}.mp3?h=${loc[clave]}`, s)) return;
        await espera(1800 + conNombre(l, n).length * 55, s);   // sin audio: el tiempo de leerla
    }
    window.aeEspejoPlay = async function (otraVuelta) {
        if (esp.sonando) { espCallar(); esp.linea = -1; pintarEspejo(); return; }
        if (window.ellaCallar && !otraVuelta) { esp.propio = true; ellaCallar(); esp.propio = false; }
        if (!otraVuelta) loc = null;   // vuelve a mirar qué audios hay (por si se hicieron hace poco)
        const k = espIdx(), ls = DIALOGOS_ESPEJO[k][2], s = ++esp.sesion;
        esp.sonando = true; esp.linea = 0; musicaInicio(); pintarEspejo();
        await espera(1500, s);
        for (let i = 0; i < ls.length; i++) {
            if (s !== esp.sesion) return;
            esp.linea = i; pintarEspejo();
            await decirLinea(k, i, s);
            const voz = /en voz alta|dite:/i.test(ls[i]);
            if (!await espera(voz ? 3500 : (ls[i].includes('{n}') ? 400 : 1700), s)) return;   // pausitas para hacer lo que dice
        }
        if (s !== esp.sesion) return;
        if (op.repetir) {   // vuelve a empezar, con la música sonando
            await espera(3000, s); if (s !== esp.sesion) return;
            esp.sonando = false; return aeEspejoPlay(true);
        }
        esp.sonando = false; esp.linea = ls.length; pintarEspejo();
        setTimeout(() => { if (s === esp.sesion) musicaFin(); }, 2500);
        if (typeof window.jardinRegar === 'function') window.jardinRegar('espejo');
    };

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
