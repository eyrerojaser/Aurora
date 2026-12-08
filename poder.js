// ============================================================
// EMPODERAMIENTO · tu voz, tus límites, tus logros
// Reto del día, herramientas guiadas, postura de poder y frasco de valentía.
// Se guarda en /api/poder (JSON por usuaria) y una copia en localStorage.
// ============================================================
(function () {
    const RETOS = [
        ['voz', 'Di lo que piensas en una conversación, aunque tu opinión sea diferente'],
        ['voz', 'Pide algo que necesitas sin disculparte por pedirlo'],
        ['voz', 'Si alguien te interrumpe, pide con calma terminar lo que estabas diciendo'],
        ['voz', 'Cuando te pregunten cómo estás, responde con la verdad'],
        ['voz', 'Comparte una idea tuya sin esperar a que otra persona la diga primero'],
        ['voz', 'Cuando alguien te elogie, di solo «gracias», sin restarle importancia'],
        ['voz', 'Cuenta un logro tuyo en voz alta, sin minimizarlo'],
        ['limites', 'Di no a algo que no quieres hacer, sin sentir culpa'],
        ['limites', 'Rechaza una invitación sin dar explicaciones largas'],
        ['limites', 'Silencia el teléfono una hora y no te disculpes por no responder'],
        ['limites', 'Sal de una conversación que no te hace bien'],
        ['limites', 'Delega una tarea que siempre haces tú sola'],
        ['limites', 'Pon una hora de salida a tu trabajo y respétala'],
        ['limites', 'Deja de seguir una cuenta que te hace sentir menos'],
        ['valentia', 'Haz algo que te da un poquito de miedo'],
        ['valentia', 'Toma una decisión sin pedir la aprobación de nadie'],
        ['valentia', 'Da el primer paso en algo en lo que normalmente esperarías a otros'],
        ['valentia', 'Escribe a alguien que admiras o a quien te gustaría conocer'],
        ['valentia', 'Pregunta el precio, pide el descuento o negocia algo'],
        ['valentia', 'Publica o comparte algo que hiciste tú'],
        ['valentia', 'Vístete hoy con algo que te encanta y que casi nunca te pones'],
        ['cuidado', 'Regálate 30 minutos solo para ti, sin sentirte egoísta'],
        ['cuidado', 'Pide ayuda con algo sin sentir que eres una carga'],
        ['cuidado', 'Mírate al espejo y dite tres cosas que admiras de ti'],
        ['cuidado', 'Retoma por 20 minutos algo que te encanta y habías dejado'],
        ['cuidado', 'Escribe una carta corta de perdón para ti misma'],
        ['cuidado', 'Duerme temprano hoy: tu descanso también es poder'],
        ['cuidado', 'Come sin prisa y sin pantallas una comida de hoy'],
    ];
    const CATS = { voz: ['🗣️', 'Tu voz'], limites: ['🛡️', 'Límites'], valentia: ['🔥', 'Valentía'], cuidado: ['🌸', 'Autocuidado'] };
    const NIVELES = [[0, '💗', 'Despertando'], [3, '✨', 'Decidida'], [10, '🔥', 'Valiente'], [25, '💎', 'Imparable'], [50, '👑', 'Reina'], [100, '🌟', 'Leyenda']];
    const SENTIR = [['😌', 'Orgullosa'], ['😅', 'Nerviosa, pero lo hice'], ['🕊️', 'Libre'], ['👑', 'Poderosa']];
    const AFIRM = ['Soy fuerte y capaz', 'Merezco ocupar espacio', 'Mi voz importa', 'Confío en mí', 'Puedo con esto', 'Soy suficiente, tal como soy'];
    const LIM_IDEAS = ['Mi descanso no se negocia', 'No respondo mensajes de trabajo de noche', 'No acepto que me hablen con gritos', 'Puedo decir que no sin explicar', 'No presto lo que no puedo perder', 'Mi cuerpo no se comenta'];
    const PODER_IDEAS = ['…digo lo que pienso', '…me elijo a mí', '…termino lo que empiezo', '…pido ayuda', '…me cuido', '…confío en mi intuición'];
    const COLORES = ['#E98BB0', '#C2577E', '#B48CD6', '#F2B66D', '#8FCBB5', '#F4A7A0', '#D9A441'];

    let d = { v: 1, logros: [], hoy: null, voz: [], limites: [], poder: [], migrado: 0 };
    let cargado = false, tGuardar = null;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const hoy = () => { const x = new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const fechaBonita = f => { if (!f) return ''; const [a, m, dd] = f.split('-').map(Number); return new Date(a, m - 1, dd).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); };
    const regar = a => { if (typeof window.jardinRegar === 'function') window.jardinRegar(a); };
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function confeti(desde) {
        const r = (desde || $('pdReto') || document.body).getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (let i = 0; i < 22; i++) {
            const s = document.createElement('span'); s.className = 'pd-chispa';
            s.textContent = ['✨', '💗', '🌸', '⭐', '💜'][i % 5];
            const ang = Math.random() * Math.PI * 2, dist = 70 + Math.random() * 110;
            s.style.left = cx + 'px'; s.style.top = cy + 'px';
            s.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); s.style.setProperty('--dy', (Math.sin(ang) * dist - 40) + 'px');
            document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
        }
    }

    // ---------- guardar / cargar ----------
    function guardar() {
        try { localStorage.setItem('poderDatos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tGuardar);
        tGuardar = setTimeout(() => {
            fetch('/api/poder', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { });
        }, 700);
    }
    function isoDe(txt) {
        const m = String(txt || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
    }
    function migrar() {
        // retos completados antes (en esta sección o en Hoy) y ejercicios viejos
        let cambio = false;
        try {
            const viejos = JSON.parse(localStorage.getItem('desafiosCompletados') || '[]');
            viejos.slice(d.migrado || 0).forEach(v => { d.logros.push({ id: nid(), tipo: 'reto', t: v.desafio, f: isoDe(v.fecha) || hoy() }); cambio = true; });
            d.migrado = viejos.length;
        } catch (e) { }
        try {
            const ej = JSON.parse(localStorage.getItem('ejerciciosEmpoderamiento') || '{}');
            if (!d.ejMigrado) {
                if (ej.voz?.contenido) d.voz.push({ id: nid(), quien: '', cuando: '', siento: '', necesito: ej.voz.contenido.slice(0, 300), f: hoy() });
                if (ej.limites?.contenido) ej.limites.contenido.split('\n').map(s => s.replace(/^\s*\d+[.)-]?\s*/, '').trim()).filter(Boolean).slice(0, 8).forEach(t => d.limites.push({ id: nid(), t: t.slice(0, 120), frase: '' }));
                if (ej.poder?.contenido) d.poder.push({ id: nid(), t: ej.poder.contenido.slice(0, 200), f: hoy() });
                d.ejMigrado = 1; cambio = true;
            }
        } catch (e) { }
        // si el reto de hoy se marcó en la pantalla Hoy
        if (localStorage.getItem('a3_reto_' + hoy()) === '1' && d.hoy && d.hoy.f === hoy() && !d.hoy.hecho) { d.hoy.hecho = 1; cambio = true; }
        return cambio;
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('poderDatos') || 'null'); if (l && l.v) d = Object.assign(d, l); } catch (e) { }
        try {
            const r = await fetch('/api/poder', { credentials: 'include' });
            const j = r.ok ? await r.json() : null;
            if (j && j.v) d = Object.assign({ v: 1, logros: [], hoy: null, voz: [], limites: [], poder: [], migrado: 0 }, j);
        } catch (e) { }
        cargado = true;
        if (migrar()) guardar();
        pintar();
        if (window.miVoz) miVoz.cargar().then(() => { if (!hablando && !sonandoMio) pintarEscuchar(); });
    }

    // ---------- reto del día ----------
    function retoDeHoy() {
        if (!d.hoy || d.hoy.f !== hoy()) {
            let t = typeof a3RetoDeHoy === 'function' ? a3RetoDeHoy() : null, cat = 'valentia';
            const igual = RETOS.find(r => t && r[1].toLowerCase().slice(0, 18) === t.toLowerCase().replace(/^hoy, /, '').slice(0, 18));
            if (!t) { const r = RETOS[Math.floor(Date.now() / 864e5) % RETOS.length]; t = r[1]; cat = r[0]; }
            else if (igual) cat = igual[0];
            else if (/\bno\b|límite|rechaza|delega/i.test(t)) cat = 'limites';
            else if (/opini|expresa|habla|pide|comunica|elogi/i.test(t)) cat = 'voz';
            else if (/ti\b|hobby|ayuda|minutos/i.test(t)) cat = 'cuidado';
            d.hoy = { f: hoy(), t, cat, hecho: localStorage.getItem('a3_reto_' + hoy()) === '1' ? 1 : 0, cambios: 0 };
        }
        return d.hoy;
    }
    window.pdOtroReto = function () {
        const h = retoDeHoy(); if (h.hecho) return;
        const otros = RETOS.filter(r => r[1] !== h.t);
        const r = otros[Math.floor(Math.random() * otros.length)];
        h.t = r[1]; h.cat = r[0]; h.cambios = (h.cambios || 0) + 1;
        const card = $('pdReto'); card.classList.remove('pd-gira'); void card.offsetWidth; card.classList.add('pd-gira');
        guardar(); pintarReto();
    };
    window.pdRetoHecho = function () {
        const h = retoDeHoy(); if (h.hecho) return;
        h.hecho = 1;
        d.logros.push({ id: nid(), tipo: 'reto', t: h.t, f: hoy() });
        // también queda marcado en la pantalla Hoy
        try { localStorage.setItem('a3_reto_' + hoy(), '1'); const l = JSON.parse(localStorage.getItem('desafiosCompletados') || '[]'); l.push({ desafio: h.t, fecha: new Date().toLocaleDateString('es-ES') }); localStorage.setItem('desafiosCompletados', JSON.stringify(l)); d.migrado = l.length; } catch (e) { }
        regar('reto'); confeti($('pdReto')); guardar(); pintar();
        aviso('¡Lo hiciste! Una gota más para tu jardín 💧');
    };
    window.pdSentir = function (i) { const h = retoDeHoy(); h.sentir = i; const l = d.logros.filter(x => x.tipo === 'reto' && x.f === hoy()).pop(); if (l) l.sentir = i; guardar(); pintarReto(); };
    function pintarReto() {
        const h = retoDeHoy(), c = CATS[h.cat] || CATS.valentia;
        $('pdReto').classList.toggle('hecho', !!h.hecho);
        $('pdReto').innerHTML = `
            <div class="pd-reto-cab"><span class="pd-reto-etq">Reto de hoy</span><span class="pd-reto-der">${window.speechSynthesis ? `<button type="button" class="pd-oir" onclick="pdOirReto()" aria-label="Escuchar el reto">🔊</button>` : ''}<span class="pd-cat">${c[0]} ${c[1]}</span></span></div>
            <p class="pd-reto-txt">${esc(h.t)}</p>
            ${h.hecho ? `
              <p class="pd-reto-ok">✓ ¡Lo lograste! ¿Cómo te sentiste?</p>
              <div class="pd-sentir">${SENTIR.map((s, i) => `<button type="button" class="${h.sentir === i ? 'sel' : ''}" onclick="pdSentir(${i})"><span>${s[0]}</span>${s[1]}</button>`).join('')}</div>
              <p class="pd-reto-man">Mañana te espera otro reto.</p>`
            : `<div class="pd-reto-btns"><button type="button" class="pd-btn-hice" onclick="pdRetoHecho()">💪 ¡Lo hice!</button><button type="button" class="pd-btn-otro" onclick="pdOtroReto()" aria-label="Otro reto">🔄 Otro</button></div>`}`;
    }

    // ---------- nivel, racha, frasco ----------
    function racha() {
        const dias = new Set(d.logros.map(l => l.f).filter(Boolean));
        let n = 0; const x = new Date();
        if (!dias.has(hoy())) x.setDate(x.getDate() - 1);
        for (;;) { const k = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; if (!dias.has(k)) break; n++; x.setDate(x.getDate() - 1); }
        return n;
    }
    function pintarNivel() {
        const total = d.logros.length;
        let i = 0; NIVELES.forEach((n, k) => { if (total >= n[0]) i = k; });
        const n = NIVELES[i], sig = NIVELES[i + 1];
        const prog = sig ? (total - n[0]) / (sig[0] - n[0]) : 1;
        const C = 2 * Math.PI * 44;
        $('pdNivel').innerHTML = `
            <div class="pd-anillo"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="pd-anillo-fondo"/><circle cx="50" cy="50" r="44" class="pd-anillo-prog" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - prog)}"/></svg><span>${n[1]}</span></div>
            <div class="pd-nivel-info"><small>Tu nivel</small><b>${n[2]}</b><p>${sig ? `${sig[0] - total} ${sig[0] - total === 1 ? 'logro' : 'logros'} más para <i>${sig[2]} ${sig[1]}</i>` : '¡Llegaste a lo más alto!'}</p></div>`;
        const r = racha();
        $('pdStats').innerHTML = `<span><b>${d.logros.filter(l => l.tipo === 'reto').length}</b> retos</span><span class="mt-punto">•</span><span><b>${r}</b> ${r === 1 ? 'día' : 'días'} de racha 🔥</span><span class="mt-punto">•</span><span><b>${total}</b> logros</span>`;
    }
    function frascoSVG(n) {
        // bolitas de colores que van llenando el frasco
        const max = 64, k = Math.min(n, max), bolitas = [];
        for (let i = 0; i < k; i++) {
            const fila = Math.floor(i / 8), col = i % 8;
            const x = 34 + col * 11.5 + (fila % 2 ? 5.5 : 0) + ((i * 37) % 5 - 2), y = 186 - fila * 11 - ((i * 13) % 4);
            bolitas.push(`<circle cx="${Math.min(x, 122)}" cy="${y}" r="5.6" fill="${COLORES[(i * 3) % COLORES.length]}" class="pd-bola" style="animation-delay:${Math.max(0, i - k + 6) * 0.08}s"/>`);
        }
        return `<svg viewBox="0 0 160 210" class="pd-frasco-svg" aria-hidden="true">
            <defs><clipPath id="pdClip"><path d="M30 62 Q22 70 22 86 L22 178 Q22 200 44 200 L116 200 Q138 200 138 178 L138 86 Q138 70 130 62 Z"/></clipPath></defs>
            <rect x="40" y="26" width="80" height="22" rx="7" fill="#D9A441"/><rect x="44" y="30" width="72" height="4" rx="2" fill="#F2D28A" opacity=".7"/>
            <path d="M46 48 L114 48 L114 56 Q130 60 130 62 L30 62 Q30 60 46 56 Z" fill="#F6EAF0"/>
            <g clip-path="url(#pdClip)">${bolitas.join('')}</g>
            <path d="M30 62 Q22 70 22 86 L22 178 Q22 200 44 200 L116 200 Q138 200 138 178 L138 86 Q138 70 130 62 Z" fill="rgba(255,255,255,.18)" stroke="#E7C9D7" stroke-width="3"/>
            <path d="M34 84 Q32 120 36 160" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7" fill="none"/>
            <path d="M58 20 Q80 4 102 20" stroke="#C2577E" stroke-width="3" fill="none"/><circle cx="80" cy="18" r="5" fill="#C2577E"/>
        </svg>`;
    }
    function pintarFrasco() {
        const n = d.logros.length;
        $('pdFrasco').innerHTML = frascoSVG(n);
        $('pdFrascoTxt').innerHTML = n ? `<b>${n}</b> ${n === 1 ? 'momento valiente guardado' : 'momentos valientes guardados'}` : 'Cada reto y cada momento valiente cae aquí como una bolita de color.';
        const ult = d.logros.slice(-6).reverse();
        $('pdLogros').innerHTML = ult.map(l => `<li><span class="pd-log-ico">${l.tipo === 'reto' ? '🎯' : l.tipo === 'voz' ? '🗣️' : l.tipo === 'limite' ? '🛡️' : l.tipo === 'pose' ? '🦋' : '💗'}</span><span class="pd-log-t">${esc(l.t)}${l.sentir != null && SENTIR[l.sentir] ? ` <em>${SENTIR[l.sentir][0]}</em>` : ''}</span><small>${fechaBonita(l.f)}</small></li>`).join('')
            + (d.logros.length > 6 ? `<li class="pd-ver-todos"><button type="button" onclick="pdHoja('logros')">Ver todos (${d.logros.length})</button></li>` : '');
    }
    function pintarHerr() {
        const sost = d.limites.length, vozN = d.voz.length, pod = d.poder.length;
        const poseHoy = d.logros.some(l => l.tipo === 'pose' && l.f === hoy());
        $('pdHerr').innerHTML = `
            <button type="button" class="pd-herr pd-h-voz" onclick="pdHoja('voz')"><span class="pd-herr-ico">🗣️</span><b>Encuentra tu voz</b><small>Prepara lo que necesitas decir</small><i>${vozN ? vozN + ' guardado' + (vozN > 1 ? 's' : '') : 'Empezar'}</i></button>
            <button type="button" class="pd-herr pd-h-lim" onclick="pdHoja('limites')"><span class="pd-herr-ico">🛡️</span><b>Mis límites</b><small>Lo que ya no acepto</small><i>${sost ? sost + ' límite' + (sost > 1 ? 's' : '') : 'Empezar'}</i></button>
            <button type="button" class="pd-herr pd-h-pod" onclick="pdHoja('poder')"><span class="pd-herr-ico">👑</span><b>Soy poderosa cuando…</b><small>Recuerda tu fuerza</small><i>${pod ? pod + ' momento' + (pod > 1 ? 's' : '') : 'Empezar'}</i></button>
            <button type="button" class="pd-herr pd-h-pose" onclick="pdHoja('pose')"><span class="pd-herr-ico">🦋</span><b>Postura de poder</b><small>1 minuto para sentirte fuerte</small><i>${poseHoy ? '✓ Hecha hoy' : 'Comenzar'}</i></button>`;
    }
    function pintar() {
        if (!$('pdNivel')) return;
        pintarNivel(); pintarReto(); if (!hablando) pintarEscuchar(); pintarHerr(); pintarFrasco();
    }


    // ---------- Escúchate: la app te habla ----------
    const MOMENTOS = {
        dia: ['☀️', 'Para empezar el día', [
            'Buenos días, hermosa. Respira profundo. Hoy no tienes que hacerlo todo perfecto; solo tienes que ser tú. Lleva contigo esta frase: yo me elijo. Y sal al mundo con la cabeza en alto.',
            'Hoy es una página nueva. Lo que pasó ayer ya no te define. Tienes todo lo que necesitas para este día. Confía en ti, que tú sabes más de lo que crees.',
            'Antes de mirar el teléfono, antes de pensar en los demás, piensa en ti. ¿Qué necesitas hoy? Date permiso de dártelo. Tú también estás en tu lista.',
            'Respira hondo antes de empezar. No tienes que ganarle al día; solo vivirlo a tu ritmo. Hoy, haz una cosa por ti, aunque sea pequeña.',
            'Mírate un momento al espejo y sonríete. Esa mujer que ves ha llegado muy lejos. Hoy también va a poder.',
            'Que hoy tu prioridad sea tu paz. Si algo no te deja tranquila, no tiene que ser urgente. Ve paso a paso.',
            'Toma tu café o tu agua con calma, sin prisa. Este momento es tuyo. El mundo puede esperar cinco minutos.',
            'Hoy elige una intención para tu día: calma, alegría, valentía… La que tú quieras. Repítela cuando lo necesites.',
            'No necesitas sentirte lista para empezar. Empieza, y las ganas llegan por el camino.',
            'Hoy alguien va a sonreír gracias a ti. Y ojalá esa persona también seas tú.',
        ]],
        miedo: ['💪', 'Cuando tengo miedo', [
            'Está bien tener miedo. El miedo no significa que no puedas; significa que esto te importa. Respira conmigo. Inhala… y suelta. Tú ya has hecho cosas difíciles antes, y aquí sigues. Puedes hacerlo con miedo.',
            'Pon una mano en tu pecho. Siente tu corazón: está contigo. No tienes que ver toda la escalera, solo el próximo escalón. Da ese pasito. Uno solo. Yo creo en ti.',
            'La valentía no es no sentir miedo. Es sentirlo y avanzar de todas formas. Hoy eliges avanzar. Y si te tiembla la voz, que tiemble; lo importante es que hables.',
            'Lo que sientes ahora no es para siempre. El miedo sube como una ola y también baja. Respira y espera que pase; tú sigues aquí.',
            'Pregúntate: ¿qué es lo peor que puede pasar? Casi siempre es algo que puedes manejar. Y si sale mal, también aprendes.',
            'Piensa en una vez que tuviste miedo y lo hiciste igual. Esa mujer sigue dentro de ti. Hoy la vuelves a llamar.',
            'No tienes que hacerlo todo hoy. Haz la parte que te toca ahora y deja el resto para después.',
            'Tus manos pueden temblar y aun así hacerlo bien. Lo valiente no es no temblar: es seguir.',
            'Si nadie más cree en ti hoy, que te alcance con que tú sí. Y yo también.',
            'Respira cuatro veces despacio. Con cada respiración, suelta un poquito de ese miedo. Ya estás más tranquila.',
        ]],
        no: ['🛡️', 'Antes de decir que no', [
            'Decir que no también es una forma de amor: amor por ti. No necesitas dar mil explicaciones. Un «no, gracias» es una respuesta completa. Respira, y dilo con calma.',
            'Si dices que sí a todo, terminas diciéndote que no a ti misma. Tu tiempo y tu energía valen. Está bien poner un límite, aunque a alguien no le guste.',
            'No eres egoísta por cuidarte. Las personas que te quieren de verdad van a respetar tu límite. Las que no, te están mostrando algo importante.',
            'Antes de responder, tómate un momento. No tienes que decidir en ese instante. «Déjame pensarlo» también es una respuesta.',
            'Tu «sí» vale más cuando también sabes decir «no». Cuida tu energía para lo que de verdad te importa.',
            'Puedes decir que no con cariño: «Gracias por pensar en mí, pero esta vez no puedo». Y ya está.',
            'Si te sientes culpable por poner un límite, recuerda: la culpa no significa que hiciste algo mal. Significa que estás aprendiendo algo nuevo.',
            'No eres responsable de cómo reaccionan los demás a tus límites. Tú eres responsable de cuidarte.',
            'Cada vez que dices que no a lo que no quieres, le dices que sí a tu paz.',
            'Respira, endereza la espalda y habla despacio. Tu voz es firme, aunque por dentro sientas nervios.',
        ]],
        menos: ['💗', 'Cuando me siento menos', [
            'Escúchame bien: tú no eres menos que nadie. Tu valor no depende de lo que hagas, de cómo te veas ni de lo que otros opinen. Tú vales por el simple hecho de existir.',
            'Deja de compararte. Estás viendo el capítulo final de otras personas mientras vives tu capítulo de en medio. Tu historia se está escribiendo, y va muy bien.',
            'Háblate como le hablarías a tu mejor amiga. Con ternura, con paciencia, con amor. Tú mereces la misma bondad que les das a los demás.',
            'Lo que ves en redes no es toda la historia. Nadie publica sus días difíciles. Tú estás bien así, con tu vida real.',
            'Eres suficiente hoy. No cuando bajes de peso, no cuando tengas más dinero, no cuando todo esté perfecto. Hoy.',
            'Piensa en tres cosas que te gustan de ti. No tienen que ser grandes. Quédate con ellas un ratito.',
            'Que alguien no te valore no quiere decir que no vales. Quiere decir que esa persona no supo ver lo que tienes.',
            'Tu cuerpo te ha llevado a todas partes. Merece que le hables bonito, no que lo critiques.',
            'Equivocarte no te hace menos. Te hace humana, como todas. Perdónate y sigue.',
            'Hay personas que darían todo por tener una amiga como tú. Empieza por ser esa amiga para ti misma.',
        ]],
        noche: ['🌙', 'Para cerrar el día', [
            'Ya terminó el día. Lo que hiciste fue suficiente. Lo que quedó pendiente puede esperar a mañana. Suelta los hombros, afloja la mandíbula, y descansa. Te lo ganaste.',
            'Antes de dormir, piensa en una cosa que hiciste bien hoy. Aunque sea pequeña. Quédate con esa. Eres más fuerte y más valiosa de lo que hoy sentiste.',
            'Gracias, cuerpo, por cargarme todo el día. Gracias, corazón, por seguir adelante. Esta noche me perdono, me abrazo y descanso. Mañana vuelvo a florecer.',
            'Si hoy no fue un buen día, está bien. No todos lo son. Mañana tienes otra oportunidad para empezar de nuevo.',
            'Deja el teléfono a un lado. Respira despacio. Tu mente también necesita apagarse para descansar.',
            'Hoy diste lo que pudiste, y eso es suficiente. No te vayas a dormir pensando en lo que faltó.',
            'Agradece tres cosas de hoy. Una persona, un momento, algo que comiste. La gratitud te ayuda a dormir en paz.',
            'Suelta lo que no puedes controlar. Pon tus preocupaciones en manos de Dios y descansa.',
            'Abrázate antes de dormir. Sí, a ti misma. Te lo mereces después de todo lo que cargaste hoy.',
            'Mañana te espera un día nuevo. Hoy solo te toca descansar. Buenas noches, hermosa.',
        ]],
    };
    MOMENTOS.mio = ['🎙️', 'Mis mensajes', []];
    window.PD_MOMENTOS = MOMENTOS;   // el panel de voz de locutora usa estos mismos textos
    // voz de locutora (ElevenLabs): audios guardados en el servidor, uno por mensaje
    const huella = t => { let h = 5381; for (const c of t) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
    window.PD_HUELLA = huella;
    let locutora = {}, audioLoc = null;
    fetch('/api/locutora').then(r => r.ok ? r.json() : {}).then(j => { locutora = j || {}; }).catch(() => { });
    let momento = (() => { const h = new Date().getHours(); return h < 11 ? 'dia' : h >= 20 ? 'noche' : 'miedo'; })();
    let msjIdx = Math.floor(Math.random() * 10), hablando = false, sonandoMio = null;
    const MV = () => window.miVoz;
    const claveMsj = () => `m-${momento}-${msjIdx % MOMENTOS[momento][2].length}`;
    const durTxt = s => s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '';
    function pintarEscuchar() {
        const caja = $('pdEscuchar'); if (!caja) return;
        const puedeHablar = window.ellaPuedeHablar && ellaPuedeHablar(), puedeGrabar = window.miVozPuedeGrabar && miVozPuedeGrabar();
        if (!puedeHablar && !puedeGrabar) { caja.hidden = true; return; }
        const chips = `<div class="pd-esc-chips">${Object.entries(MOMENTOS).map(([k, x]) => `<button type="button" class="${k === momento ? 'sel' : ''}${k === 'mio' ? ' pd-chip-mio' : ''}" onclick="pdMomento('${k}')">${x[0]} ${x[1]}</button>`).join('')}</div>`;
        const cab = `<div class="pd-esc-cab"><span class="pd-reto-etq">Escúchate</span><span class="pd-esc-sub">Una voz para ti</span></div>`;
        if (momento === 'mio') {
            const mios = MV() ? MV().lista('mio-').sort((a, b) => b.act - a.act) : [];
            caja.innerHTML = cab + chips + `
              <p class="pd-mio-intro">Graba lo que tú necesitas oír, con tu propia voz. Nadie lo dice mejor que tú.</p>
              <div class="pd-mios">${mios.map(m => `
                <div class="pd-mio${sonandoMio === m.clave ? ' sonando' : ''}">
                  <button type="button" class="pd-play pd-play-chico${sonandoMio === m.clave ? ' sonando' : ''}" onclick="pdOirMio('${m.clave}')" aria-label="Escuchar"><span class="pd-ondas"><i></i><i></i><i></i></span><b>${sonandoMio === m.clave ? '■' : '▶'}</b></button>
                  <div class="pd-mio-info"><b>${esc(m.titulo || 'Mi mensaje')}</b><small>${durTxt(m.dur)}</small></div>
                  <button type="button" class="pd-x" onclick="pdBorrarMio('${m.clave}', this)" aria-label="Borrar">🗑</button>
                </div>`).join('') || ''}</div>
              ${puedeGrabar ? `<button type="button" class="pd-btn-grabar" onclick="pdGrabarMio()">🎙️ Grabar un mensaje nuevo</button>` : '<p class="pd-mio-intro">Este teléfono no deja grabar desde la app.</p>'}`;
            return;
        }
        const m = MOMENTOS[momento], txt = m[2][msjIdx % m[2].length], k = claveMsj();
        const mia = MV() && MV().tiene(k);
        caja.innerHTML = cab + chips + `
            <div class="pd-esc-centro">
              <button type="button" class="pd-play${hablando ? ' sonando' : ''}${mia ? ' pd-play-mia' : ''}" onclick="pdEscuchar()" aria-label="${hablando ? 'Detener' : 'Escuchar'}">
                <span class="pd-ondas"><i></i><i></i><i></i></span><b>${hablando ? '■' : '▶'}</b></button>
              <div class="pd-esc-der">
                ${mia ? `<span class="pd-tu-voz">🎙️ Con tu voz</span>` : ''}
                <p class="pd-esc-txt" id="pdEscTxt">${txt.split(/(?<=[.!?…])\s+/).map((f, i) => `<span data-i="${i}">${esc(f)}</span>`).join(' ')}</p>
                ${mia ? `<div class="pd-esc-barra"><i id="pdEscBarra"></i></div>` : ''}
              </div>
            </div>
            <div class="pd-esc-pie">
              <button type="button" class="pd-esc-otro" onclick="pdOtroMensaje()">🔄 Otro mensaje</button>
              ${puedeGrabar ? (mia
                ? `<button type="button" class="pd-esc-otro" onclick="pdGrabarMsj()">🎙️ Grabar de nuevo</button><button type="button" class="pd-esc-otro pd-gris" onclick="pdBorrarMsj(this)">Quitar mi voz</button>`
                : `<button type="button" class="pd-esc-otro pd-esc-grabar" onclick="pdGrabarMsj()">🎙️ Grabarlo con mi voz</button>`) : ''}
            </div>`;
    }
    window.addEventListener('ella-callar', () => { if (audioLoc) { audioLoc.pause(); audioLoc = null; if (hablando) { hablando = false; pintarEscuchar(); } } });
    function callarTodo() { if (audioLoc) { audioLoc.pause(); audioLoc = null; } if (window.ellaCallar) ellaCallar(); if (MV()) MV().detener(); hablando = false; sonandoMio = null; }
    window.pdMomento = k => { callarTodo(); momento = k; msjIdx = Math.floor(Math.random() * 10); pintarEscuchar(); if (k !== 'mio') pdEscuchar(); };
    window.pdOtroMensaje = () => { callarTodo(); msjIdx++; pintarEscuchar(); pdEscuchar(); };
    window.pdEscuchar = async function () {
        if (hablando) { callarTodo(); pintarEscuchar(); return; }
        const m = MOMENTOS[momento], txt = m[2][msjIdx % m[2].length], k = claveMsj();
        hablando = true; pintarEscuchar();
        const fin = () => { hablando = false; pintarEscuchar(); };
        if (MV() && MV().tiene(k)) {
            document.querySelectorAll('#pdEscTxt span').forEach(s => s.classList.add('ahora'));
            const ok = await MV().reproducir(k, { alAvanzar: f => { const b = $('pdEscBarra'); if (b) b.style.width = (f * 100) + '%'; }, alTerminar: fin });
            if (ok) return;
        }
        const kl = `l-${momento}-${msjIdx % m[2].length}`;
        if (locutora[kl] && locutora[kl] === huella(txt)) {
            try {
                audioLoc = new Audio(`/api/locutora/${kl}.mp3?h=${locutora[kl]}`);
                document.querySelectorAll('#pdEscTxt span').forEach(s => s.classList.add('ahora'));
                audioLoc.onended = () => { audioLoc = null; fin(); };
                audioLoc.onerror = () => { audioLoc = null; hablarRobot(); };
                await audioLoc.play(); return;
            } catch (e) { audioLoc = null; }
        }
        hablarRobot();
        function hablarRobot() {
        if (!window.ellaHabla) return fin();
        ellaHabla(txt, {
            alFrase: i => document.querySelectorAll('#pdEscTxt span').forEach(s => s.classList.toggle('ahora', +s.dataset.i === i)),
            alTerminar: fin,
        });
        }
    };
    window.pdGrabarMsj = function () {
        callarTodo(); pintarEscuchar();
        const m = MOMENTOS[momento];
        MV().grabar({ clave: claveMsj(), titulo: `${m[0]} ${m[1]}`, texto: m[2][msjIdx % m[2].length], alGuardar: () => { pintarEscuchar(); aviso('¡Guardado con tu voz! 🎙️'); } });
    };
    window.pdBorrarMsj = async function (b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Toca otra vez'; return; }
        callarTodo(); await MV().borrar(claveMsj()); pintarEscuchar();
    };
    window.pdGrabarMio = function () {
        callarTodo();
        if (MV().lista('mio-').length >= 12) { aviso('Tienes 12 mensajes. Borra uno para grabar otro.'); return; }
        MV().grabar({ clave: 'mio-' + Date.now().toString(36), titulo: '', editableTitulo: true, alGuardar: () => { pintarEscuchar(); aviso('Tu mensaje quedó guardado 💜'); } });
    };
    window.pdOirMio = async function (k) {
        if (sonandoMio === k) { callarTodo(); pintarEscuchar(); return; }
        callarTodo(); sonandoMio = k; pintarEscuchar();
        await MV().reproducir(k, { alTerminar: () => { sonandoMio = null; pintarEscuchar(); } });
    };
    window.pdBorrarMio = async function (k, b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Borrar?'; setTimeout(() => { if (b.isConnected) { b.dataset.seguro = ''; b.textContent = '🗑'; } }, 3000); return; }
        callarTodo(); await MV().borrar(k); pintarEscuchar();
    };
    window.pdOirReto = function () { const h = retoDeHoy(); if (window.ellaHabla) ellaHabla('Tu reto de hoy: ' + h.t + '. Tú puedes.'); };

    // ---------- hojas ----------
    function abrir(html) { $('pdHojaCuerpo').innerHTML = html; $('pdVelo').hidden = false; document.body.classList.add('mt-sin-scroll'); }
    window.pdCerrar = function () { $('pdVelo').hidden = true; document.body.classList.remove('mt-sin-scroll'); clearInterval(poseT); callarTodo(); pintar(); };
    const val = id => ($(id)?.value || '').trim();
    function logro(tipo, t, unaVezPorDia) {
        if (unaVezPorDia && d.logros.some(l => l.tipo === tipo && l.t === t && l.f === hoy())) return false;
        d.logros.push({ id: nid(), tipo, t, f: hoy() }); regar('poder'); return true;
    }

    window.pdHoja = function (tipo, extra) {
        if (tipo === 'voz') {
            abrir(`<h2>Encuentra tu voz</h2><p class="vb-ayuda-h">Escríbelo con calma aquí. Cuando llegue el momento, ya sabrás qué decir.</p>
              <div class="pd-form">
                <label>¿A quién se lo quieres decir?<input id="pdQuien" class="vb-campo" maxlength="40" placeholder="Ej.: mi jefa, mi mamá, mi pareja" oninput="pdVozVista()"></label>
                <label>Cuando… <small>(qué pasa, sin culpar)</small><input id="pdCuando" class="vb-campo" maxlength="120" placeholder="Ej.: me escribes tarde por trabajo" oninput="pdVozVista()"></label>
                <label>Yo me siento…<input id="pdSiento" class="vb-campo" maxlength="80" placeholder="Ej.: cansada y sin espacio para mí" oninput="pdVozVista()"></label>
                <label>Necesito / te pido…<input id="pdNecesito" class="vb-campo" maxlength="160" placeholder="Ej.: que lo dejemos para el día siguiente" oninput="pdVozVista()"></label>
              </div>
              <div class="pd-vista" id="pdVozVista"><small>Así lo podrías decir</small><p>Completa los espacios y aquí verás tu frase.</p></div>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="pdCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="pdVozGuardar()">Guardar</button></div>
              ${d.voz.length ? `<p class="vb-etq">Lo que tienes preparado</p>` + d.voz.slice().reverse().map(v => `
                <div class="pd-guion${v.dicho ? ' dicho' : ''}"><p>«${esc(frase(v))}»</p>
                  <div class="pd-guion-btns">${v.dicho ? `<span class="pd-dicho">✓ Lo dijiste ${fechaBonita(v.dicho)}</span>` : `<button type="button" onclick="pdVozDicho('${v.id}')">🎉 Ya lo dije</button>`}
                  <button type="button" onclick="pdCopiar('${v.id}')">Copiar</button><button type="button" class="pd-x" onclick="pdBorrar('voz','${v.id}')" aria-label="Borrar">🗑</button></div></div>`).join('') : ''}`);
        } else if (tipo === 'limites') {
            abrir(`<h2>Mis límites</h2><p class="vb-ayuda-h">Un límite no es un muro contra los demás; es una puerta que te cuida a ti.</p>
              <input id="pdLim" class="vb-campo" maxlength="120" placeholder="Mi límite es…">
              <div class="vb-chips">${LIM_IDEAS.map(t => `<button type="button" onclick="document.getElementById('pdLim').value=this.textContent">${t}</button>`).join('')}</div>
              <input id="pdLimFrase" class="vb-campo" maxlength="160" placeholder="Cómo lo digo (opcional). Ej.: «Eso no me funciona, lo que sí puedo es…»">
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="pdCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="pdLimGuardar()">Agregar</button></div>
              ${d.limites.length ? `<p class="vb-etq">Mis límites</p>` + d.limites.map(l => {
                const hoyOk = d.logros.some(x => x.tipo === 'limite' && x.lid === l.id && x.f === hoy());
                return `<div class="pd-limite"><div><b>🛡️ ${esc(l.t)}</b>${l.frase ? `<small>«${esc(l.frase)}»</small>` : ''}</div>
                  <div class="pd-guion-btns">${hoyOk ? '<span class="pd-dicho">✓ Lo sostuviste hoy</span>' : `<button type="button" onclick="pdLimSostuve('${l.id}')">💪 Hoy lo sostuve</button>`}<button type="button" class="pd-x" onclick="pdBorrar('limites','${l.id}')" aria-label="Borrar">🗑</button></div></div>`;
              }).join('') : ''}`);
        } else if (tipo === 'poder') {
            abrir(`<h2>Soy poderosa cuando…</h2><p class="vb-ayuda-h">Escribe los momentos en que te sientes en tu fuerza. Léelos cuando lo olvides.</p>
              <textarea id="pdPod" class="vb-campo" rows="3" maxlength="200" placeholder="Soy poderosa cuando…"></textarea>
              <div class="vb-chips">${PODER_IDEAS.map(t => `<button type="button" onclick="document.getElementById('pdPod').value='Soy poderosa cuando ' + this.textContent.slice(1)">${t}</button>`).join('')}</div>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="pdCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="pdPodGuardar()">Guardar</button></div>
              <div class="pd-poderes">${d.poder.slice().reverse().map(p => `<div class="pd-poder"><p>${esc(p.t)}</p><button type="button" class="pd-x" onclick="pdBorrar('poder','${p.id}')" aria-label="Borrar">×</button></div>`).join('')}</div>`);
        } else if (tipo === 'pose') {
            abrir(`<h2>Postura de poder</h2>
              <ol class="pd-pasos"><li>Párate derecha, con los pies separados.</li><li>Hombros atrás, barbilla arriba, manos en la cintura.</li><li>Respira profundo y repite la frase que aparece.</li></ol>
              <div class="pd-pose" id="pdPose"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="pd-anillo-fondo"/><circle cx="60" cy="60" r="52" id="pdPoseArco" class="pd-anillo-prog" style="stroke-dasharray:326.7;stroke-dashoffset:326.7"/></svg>
                <div class="pd-pose-centro"><b id="pdPoseSeg">60</b><small>segundos</small></div></div>
              <p class="pd-pose-frase" id="pdPoseFrase">${AFIRM[0]}</p>
              ${window.speechSynthesis ? `<button type="button" class="pd-pose-voz" onclick="pdPoseVoz(this)">${poseVoz ? '🔊 Con voz' : '🔇 Sin voz'}</button>` : ''}
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="pdCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" id="pdPoseBtn" onclick="pdPoseEmpezar()">Empezar</button></div>`);
        } else if (tipo === 'valiente') {
            abrir(`<h2>Hoy fui valiente cuando…</h2><p class="vb-ayuda-h">Lo grande y lo pequeño cuenta. Cada momento cae en tu frasco.</p>
              <textarea id="pdVal" class="vb-campo" rows="3" maxlength="160" placeholder="Ej.: le dije a mi jefa que no podía quedarme más tarde"></textarea>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="pdCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="pdValGuardar()">Guardar en mi frasco</button></div>`);
            setTimeout(() => $('pdVal')?.focus(), 250);
        } else if (tipo === 'logros') {
            abrir(`<h2>Mi frasco de valentía</h2><ul class="pd-logros pd-logros-todos">${d.logros.slice().reverse().map(l => `<li><span class="pd-log-ico">${l.tipo === 'reto' ? '🎯' : l.tipo === 'voz' ? '🗣️' : l.tipo === 'limite' ? '🛡️' : l.tipo === 'pose' ? '🦋' : '💗'}</span><span class="pd-log-t">${esc(l.t)}</span><small>${fechaBonita(l.f)}</small></li>`).join('')}</ul>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="pdCerrar()">Cerrar</button></div>`);
        }
    };
    function frase(v) {
        const p = [];
        if (v.quien) p.push(v.quien.charAt(0).toUpperCase() + v.quien.slice(1) + ',');
        if (v.cuando) p.push(`cuando ${v.cuando},`);
        if (v.siento) p.push(`me siento ${v.siento}.`);
        if (v.necesito) p.push(`${v.cuando || v.siento ? 'Necesito' : ''} ${v.necesito}`.trim() + (/[.!?]$/.test(v.necesito) ? '' : '.'));
        let t = p.join(' ').replace(/,\s*$/, '.');
        return t.charAt(0).toUpperCase() + t.slice(1);
    }
    window.pdVozVista = function () {
        const v = { quien: val('pdQuien'), cuando: val('pdCuando'), siento: val('pdSiento'), necesito: val('pdNecesito') };
        const t = frase(v);
        $('pdVozVista').querySelector('p').textContent = t ? `«${t}»` : 'Completa los espacios y aquí verás tu frase.';
    };
    window.pdVozGuardar = function () {
        const v = { id: nid(), quien: val('pdQuien'), cuando: val('pdCuando'), siento: val('pdSiento'), necesito: val('pdNecesito'), f: hoy() };
        if (!v.necesito && !v.siento) { $('pdNecesito').focus(); aviso('Escribe al menos lo que sientes o lo que necesitas'); return; }
        d.voz.push(v); guardar(); pdHoja('voz'); aviso('Guardado. Ya sabes qué decir 💜');
    };
    window.pdVozDicho = function (id) {
        const v = d.voz.find(x => x.id === id); if (!v) return;
        v.dicho = hoy(); logro('voz', `Usé mi voz${v.quien ? ' con ' + v.quien : ''}`);
        guardar(); confeti($('pdHojaCuerpo')); pdHoja('voz'); aviso('¡Qué valiente! Tu voz importa 🗣️');
    };
    window.pdCopiar = function (id) {
        const v = d.voz.find(x => x.id === id); if (!v) return;
        const t = frase(v);
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => aviso('Copiado'), () => aviso(t));
    };
    window.pdLimGuardar = function () {
        const t = val('pdLim'); if (!t) { $('pdLim').focus(); return; }
        d.limites.push({ id: nid(), t, frase: val('pdLimFrase') }); guardar(); pdHoja('limites');
    };
    window.pdLimSostuve = function (id) {
        const l = d.limites.find(x => x.id === id); if (!l) return;
        d.logros.push({ id: nid(), tipo: 'limite', lid: id, t: `Sostuve mi límite: ${l.t}`, f: hoy() }); regar('poder');
        guardar(); confeti($('pdHojaCuerpo')); pdHoja('limites'); aviso('Te cuidaste. Eso es amor propio 🛡️');
    };
    window.pdPodGuardar = function () {
        let t = val('pdPod'); if (!t) { $('pdPod').focus(); return; }
        if (!/^soy poderosa/i.test(t)) t = 'Soy poderosa cuando ' + t.charAt(0).toLowerCase() + t.slice(1);
        d.poder.push({ id: nid(), t, f: hoy() }); guardar(); pdHoja('poder');
    };
    window.pdValGuardar = function () {
        const t = val('pdVal'); if (!t) { $('pdVal').focus(); return; }
        d.logros.push({ id: nid(), tipo: 'valiente', t: 'Fui valiente: ' + t, f: hoy() }); regar('poder');
        guardar(); pdCerrar(); confeti($('pdFrasco')); aviso('Guardado en tu frasco 💗');
    };
    window.pdBorrar = function (lista, id) {
        const b = event && event.currentTarget;
        if (b && !b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Borrar?'; setTimeout(() => { if (b.isConnected) { b.dataset.seguro = ''; b.textContent = '🗑'; } }, 3000); return; }
        d[lista] = d[lista].filter(x => x.id !== id); guardar(); pdHoja(lista);
    };
    let poseT = null, poseVoz = true;
    window.pdPoseVoz = function (b) { poseVoz = !poseVoz; b.textContent = poseVoz ? '🔊 Con voz' : '🔇 Sin voz'; if (!poseVoz && window.ellaCallar) ellaCallar(); };
    window.pdPoseEmpezar = function () {
        const btn = $('pdPoseBtn'); btn.disabled = true; btn.textContent = 'Respira…';
        const fin = Date.now() + 60000;
        clearInterval(poseT);
        poseT = setInterval(() => {
            const falta = Math.max(0, fin - Date.now()), s = Math.ceil(falta / 1000);
            if (!$('pdPoseSeg')) { clearInterval(poseT); return; }
            $('pdPoseSeg').textContent = s;
            $('pdPoseArco').style.strokeDashoffset = 326.7 * (falta / 60000);
            const fr = AFIRM[Math.min(AFIRM.length - 1, Math.floor((60000 - falta) / 10000))];
            if ($('pdPoseFrase').textContent !== fr) { $('pdPoseFrase').classList.remove('pd-aparece'); void $('pdPoseFrase').offsetWidth; $('pdPoseFrase').textContent = fr; $('pdPoseFrase').classList.add('pd-aparece'); if (poseVoz && window.ellaHabla) ellaHabla(fr, { rapidez: 0.85 }); }
            if (!falta) {
                clearInterval(poseT);
                logro('pose', 'Hice mi postura de poder', true); guardar();
                $('pdPoseFrase').textContent = '¡Lista! Sal al mundo así de fuerte 🦋'; if (poseVoz && window.ellaHabla) setTimeout(() => ellaHabla('¡Lista! Sal al mundo así de fuerte.'), 1200);
                btn.disabled = false; btn.textContent = 'Otra vez'; confeti($('pdPose'));
            }
        }, 200);
    };

    window.pdCargar = function () { if (!cargado) cargar(); else { if (migrar()) guardar(); pintar(); } };
})();
