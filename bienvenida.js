// ============================================================
// BIENVENIDA · las primeras pantallas para una usuaria nueva
// 1 Hola · 2 ¿En qué te quieres enfocar? · 3 Tu flor crece contigo
// 4 Tu primera afirmación · 5 ¿Te recuerdo cada día? · 6 ¡Lista!
// Se guarda en /api/seccion/perfil y en localStorage (efPerfil).
// Para verla otra vez: abrir la app con ?bienvenida=1
// ============================================================
(function () {
    const ENFOQUES = [
        ['amor-propio', '💗', 'Amarme más'],
        ['autoestima', '🪞', 'Sentirme segura de mí'],
        ['empoderamiento', '🛡️', 'Poner límites y usar mi voz'],
        ['crecimiento', '🎯', 'Cumplir mis metas'],
        ['habitos-calendario', '✅', 'Crear buenos hábitos'],
        ['calma', '🌿', 'Encontrar calma'],
        ['diario', '📖', 'Escribir y soltar'],
        ['afirmaciones', '✨', 'Pensar bonito de mí'],
    ];
    const AF_POR_ENFOQUE = {
        'amor-propio': 'Me amo y me acepto tal como soy',
        'autoestima': 'Soy suficiente, siempre lo he sido',
        'empoderamiento': 'Mi voz importa y merezco ser escuchada',
        'crecimiento': 'Soy capaz de crear la vida que sueño',
        'habitos-calendario': 'Cada pequeño paso me acerca a la mujer que quiero ser',
        'calma': 'Respiro y suelto lo que no puedo controlar',
        'diario': 'Mis sentimientos son válidos y merecen ser escuchados',
        'afirmaciones': 'Elijo pensamientos que me nutren y me empoderan',
    };
    const HORAS = [['07:00', '☀️ 7:00 am'], ['08:00', '🌸 8:00 am'], ['12:00', '🌤️ 12:00 pm'], ['19:00', '🌇 7:00 pm'], ['21:00', '🌙 9:00 pm']];
    let paso = 0, nombre = '', elegidos = [], hora = '', dicha = false, capa = null;
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const flor = (p, n) => window.jardinFlor ? jardinFlor(p, n || 0) : '<span style="font-size:4rem">🌸</span>';

    function perfilLocal() { try { return JSON.parse(localStorage.getItem('efPerfil') || 'null'); } catch (e) { return null; } }
    function guardarPerfil(p) {
        try { localStorage.setItem('efPerfil', JSON.stringify(p)); } catch (e) { }
        fetch('/api/seccion/perfil', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) }).catch(() => { });
    }

    function pantalla() {
        const af = AF_POR_ENFOQUE[elegidos[0]] || 'Me amo y me acepto tal como soy';
        const puntos = `<div class="ef-puntos">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i === paso ? 'sel' : i < paso ? 'ya' : ''}"></i>`).join('')}</div>`;
        let h = '';
        if (paso === 0) h = `
            <div class="ef-flor ef-crece">${flor(0.85, 0)}</div>
            <p class="ef-sup">Bienvenida</p>
            <h1 class="ef-titulo">${nombre ? 'Hola, ' + esc(nombre) : 'Hola, hermosa'}</h1>
            <p class="ef-texto">Ella Florece es tu espacio para cuidarte, quererte y florecer a tu ritmo. Un ratito al día es suficiente.</p>
            <button type="button" class="ef-btn" onclick="efSig()">Empezar 🌸</button>`;
        else if (paso === 1) h = `
            <p class="ef-sup">Paso 1 de 4</p>
            <h2 class="ef-titulo ef-chico">¿En qué te quieres enfocar?</h2>
            <p class="ef-texto">Elige hasta 3. Te lo pondremos a la mano.</p>
            <div class="ef-enfoques">${ENFOQUES.map(e => `<button type="button" class="${elegidos.includes(e[0]) ? 'sel' : ''}" onclick="efEnfoque('${e[0]}')"><span>${e[1]}</span>${e[2]}</button>`).join('')}</div>
            <button type="button" class="ef-btn" onclick="efSig()" ${elegidos.length ? '' : 'disabled'}>Continuar</button>`;
        else if (paso === 2) h = `
            <p class="ef-sup">Paso 2 de 4</p>
            <h2 class="ef-titulo ef-chico">Tu flor crece contigo</h2>
            <div class="ef-etapas">${[0.05, 0.3, 0.6, 0.95].map((p, i) => `<div style="animation-delay:${i * 0.25}s">${flor(p, 0)}</div>`).join('<span>›</span>')}</div>
            <p class="ef-texto">Cada cosa bonita que haces por ti (una afirmación, un hábito, un mimo, un reto) le da una gotita de agua a tu flor. Con 30 gotas, florece y empieza otra en tu jardín.</p>
            <button type="button" class="ef-btn" onclick="efSig()">Me encanta</button>`;
        else if (paso === 3) h = `
            <p class="ef-sup">Paso 3 de 4</p>
            <h2 class="ef-titulo ef-chico">Tu primera afirmación</h2>
            <div class="ef-carta${dicha ? ' dicha' : ''}"><p>${esc(af)}</p></div>
            <p class="ef-texto">${dicha ? '¡Así se habla! Tu flor recibió su primera gota 💧' : 'Dila en voz alta, despacio, como si ya fuera verdad.'}</p>
            ${dicha ? `<button type="button" class="ef-btn" onclick="efSig()">Continuar</button>`
                : `<button type="button" class="ef-btn" onclick="efDije()">🗣️ La dije</button>${window.ellaHabla ? `<button type="button" class="ef-link" onclick="ellaHabla('${af.replace(/'/g, '')}',{rapidez:.85})">🔊 Escucharla primero</button>` : ''}`}`;
        else if (paso === 4) h = `
            <p class="ef-sup">Paso 4 de 4</p>
            <h2 class="ef-titulo ef-chico">¿Te recuerdo cada día?</h2>
            <p class="ef-texto">Una notificación suave a la hora que elijas, para tu momento contigo.</p>
            <div class="ef-horas">${HORAS.map(x => `<button type="button" class="${hora === x[0] ? 'sel' : ''}" onclick="efHora('${x[0]}')">${x[1]}</button>`).join('')}</div>
            ${esIphoneSinInstalar() ? '<p class="ef-nota">En iPhone, los recordatorios funcionan cuando agregas la app a tu pantalla de inicio (Compartir → Agregar a pantalla de inicio).</p>' : ''}
            <button type="button" class="ef-btn" onclick="efRecordar()" ${hora ? '' : 'disabled'}>🔔 Sí, recuérdame</button>
            <button type="button" class="ef-link" onclick="efSig()">Ahora no</button>`;
        else h = `
            <div class="ef-flor ef-crece">${flor(1, 0)}</div>
            <h2 class="ef-titulo">¡Lista${nombre ? ', ' + esc(nombre) : ''}!</h2>
            <p class="ef-texto">Tu jardín ya empezó a crecer. Vuelve cada día, aunque sea un ratito: así se florece.</p>
            <div class="ef-para-ti">${elegidos.map(k => { const e = ENFOQUES.find(x => x[0] === k); return `<button type="button" onclick="efIr('${k}')"><span>${e[1]}</span>${e[2]} ›</button>`; }).join('')}</div>
            <button type="button" class="ef-btn" onclick="efIr()">Entrar a Ella Florece</button>`;
        capa.querySelector('.ef-hoja').innerHTML = (paso > 0 && paso < 5 ? `<button type="button" class="ef-atras" onclick="efAtras()" aria-label="Atrás">‹</button>` : '') + puntos + `<div class="ef-cuerpo ef-entra">${h}</div>`;
    }
    function esIphoneSinInstalar() {
        return /iPhone|iPad|iPod/.test(navigator.userAgent) && !(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone);
    }

    window.efSig = () => { paso = Math.min(5, paso + 1); pantalla(); };
    window.efAtras = () => { paso = Math.max(0, paso - 1); pantalla(); };
    window.efEnfoque = function (k) {
        if (elegidos.includes(k)) elegidos = elegidos.filter(x => x !== k);
        else if (elegidos.length < 3) elegidos.push(k);
        pantalla();
    };
    window.efDije = function () {
        dicha = true;
        if (typeof window.jardinRegar === 'function') window.jardinRegar('afirmacion');
        if (navigator.vibrate) navigator.vibrate(40);
        pantalla();
    };
    window.efHora = h => { hora = h; pantalla(); };
    window.efRecordar = async function () {
        const b = capa.querySelector('.ef-btn'); if (b) { b.disabled = true; b.textContent = 'Un momento…'; }
        try {
            if (typeof habCargarConfig === 'function') {
                await habCargarConfig();
                let h = misHabitos.find(x => x.id === 'afirmacion');
                if (!h) { h = { id: 'afirmacion', emoji: '💭', nombre: 'Frase de afirmación', hora: '' }; misHabitos.unshift(h); }
                h.hora = hora;
                await habGuardarConfig();
            }
            if (!esIphoneSinInstalar() && typeof suscribirNotificacionesPush === 'function') await suscribirNotificacionesPush();
        } catch (e) { }
        efSig();
    };
    window.efIr = function (sec) {
        guardarPerfil({ v: 1, visto: new Date().toISOString().slice(0, 10), enfoques: elegidos, hora: hora || null });
        capa.classList.add('ef-sale');
        setTimeout(() => { capa.remove(); document.body.classList.remove('mt-sin-scroll'); pintarParaTi(); }, 350);
        if (sec === 'habitos-calendario' && typeof verificarAccesoPremium === 'function') verificarAccesoPremium(sec);
        else if (typeof mostrarSeccion === 'function') mostrarSeccion(sec || 'dashboard');
    };

    // Abre la bienvenida (después de registrarse, o con ?bienvenida=1)
    window.efBienvenida = function (n) {
        if (capa) return;
        nombre = (n || '').trim().split(' ')[0];
        if (!nombre) { try { nombre = (JSON.parse(localStorage.getItem('usuario') || '{}').nombre || '').split(' ')[0]; } catch (e) { } }
        paso = 0; elegidos = []; hora = ''; dicha = false;
        capa = document.createElement('div'); capa.className = 'ef-capa'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true');
        capa.innerHTML = '<div class="ef-hoja"></div>';
        document.body.appendChild(capa); document.body.classList.add('mt-sin-scroll');
        pantalla();
        const obs = new MutationObserver(() => { if (!document.body.contains(capa)) { capa = null; obs.disconnect(); } });
        obs.observe(document.body, { childList: true });
    };
    // Después de entrar: si nunca vio la bienvenida (ni en este teléfono ni en su cuenta), se la mostramos
    window.efQuizasBienvenida = async function (n) {
        if (perfilLocal()?.visto) return false;
        try {
            const r = await fetch('/api/seccion/perfil', { credentials: 'include' });
            const p = r.ok ? await r.json() : null;
            if (p && p.visto) { try { localStorage.setItem('efPerfil', JSON.stringify(p)); } catch (e) { } pintarParaTi(); return false; }
        } catch (e) { return false; }
        window.efBienvenida(n); return true;
    };

    // «Para ti» en Crecer: atajos a lo que eligió
    function pintarParaTi() {
        const c = document.getElementById('efParaTi'); if (!c) return;
        const p = perfilLocal(); const l = (p && p.enfoques) || [];
        c.innerHTML = l.length ? `<p class="a3-subtitulo">Para ti</p><div class="ef-para-ti ef-en-crecer">${l.map(k => { const e = ENFOQUES.find(x => x[0] === k); return e ? `<button type="button" onclick="${k === 'habitos-calendario' ? "verificarAccesoPremium('habitos-calendario')" : `mostrarSeccion('${k}')`}"><span>${e[1]}</span>${e[2]} ›</button>` : ''; }).join('')}</div>` : '';
    }
    document.addEventListener('DOMContentLoaded', () => {
        pintarParaTi();
        if (/[?&]bienvenida=1/.test(location.search)) setTimeout(() => window.efBienvenida(), 800);
    });
})();
