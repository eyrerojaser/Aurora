// =====================================================================
// AURORA 3 · nueva organización: pantalla "Hoy" y 5 pestañas abajo
// (Hoy · Diario · Crecer · Calma · Yo). Se carga al final, después de aurora2.js.
// No borra ninguna función: solo reordena cómo se llega a cada sección.
// =====================================================================

// A qué pestaña pertenece cada sección (para marcarla abajo y para el botón "volver")
const A3_PADRE = {
    'hoy': 'hoy',
    'diario': 'diario',
    'crecer': 'crecer', 'crecimiento': 'crecer', 'habitos-calendario': 'crecer', 'mi-año': 'crecer',
    'collage': 'crecer', 'cartas-poder': 'crecer', 'empoderamiento': 'crecer', 'autoestima': 'crecer',
    'amor-propio': 'crecer', 'afirmaciones': 'crecer', 'reto21': 'crecer', 'reglas': 'crecer',
    'calma': 'calma', 'inicio': 'calma', 'ai-coach': 'calma', 'ritual': 'calma',
    'yo': 'yo', 'progreso': 'yo', 'premium': 'yo'
};
const A3_PESTANAS = ['hoy', 'diario', 'crecer', 'calma', 'yo'];
const A3_NOMBRE = { hoy: 'Hoy', diario: 'Diario', crecer: 'Crecer', calma: 'Calma', yo: 'Yo' };

function a3Logueada() {
    try {
        if (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) return true;
        return !!localStorage.getItem('usuario');
    } catch (e) { return false; }
}

function a3Guardar(clave, valor) { try { localStorage.setItem(clave, valor); } catch (e) { /* sin almacenamiento */ } }
function a3Leer(clave) { try { return localStorage.getItem(clave); } catch (e) { return null; } }

function a3NumeroDelDia() {
    const d = new Date();
    return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2024, 0, 1)) / 86400000);
}

// ---------- navegación ----------
const _a3MostrarSeccion = mostrarSeccion;
mostrarSeccion = function (id) {
    // el menú viejo de tarjetas y la portada ya no se usan por dentro: se va a "Hoy"
    if ((id === 'menu' || id === 'dashboard') && a3Logueada()) id = 'hoy';
    // mientras la app está en preparación no se muestran los planes de pago
    if (id === 'premium' && window.premiumAbierto) id = 'hoy';
    _a3MostrarSeccion(id);
    a3DespuesDeMostrar(id);
};

function a3DespuesDeMostrar(id) {
    const dentro = a3Logueada() && id !== 'dashboard' && !!A3_PADRE[id];
    document.body.classList.toggle('a3-dentro', dentro);
    const padre = A3_PADRE[id];
    document.querySelectorAll('.a3-pestanas button').forEach(b => b.classList.toggle('activa', b.dataset.tab === padre));

    // botón "‹ Crecer" arriba de las secciones que están dentro de una pestaña
    const seccion = document.getElementById('seccion-' + id);
    if (seccion && dentro && padre && padre !== id) {
        let volver = seccion.querySelector(':scope > .a3-volver');
        if (!volver) {
            volver = document.createElement('button');
            volver.type = 'button';
            volver.className = 'a3-volver';
            seccion.prepend(volver);
        }
        volver.textContent = '‹ ' + A3_NOMBRE[padre];
        volver.onclick = () => a3Ir(padre);
    }

    if (id === 'hoy') a3PintarHoy();
    if (id === 'crecer' || id === 'yo') a3PintarPremium();
    if (id === 'yo') a3PintarYo();
    window.scrollTo(0, 0);
}

function a3Ir(pestana) {
    mostrarSeccion(pestana);
}

// El botón "Entrar" de la portada y "Volver a inicio" ahora llevan a Hoy
if (typeof mostrarMenu === 'function') {
    const _a3MostrarMenu = mostrarMenu;
    mostrarMenu = function () {
        if (a3Logueada()) return mostrarSeccion('hoy');
        return _a3MostrarMenu.apply(this, arguments);
    };
}
if (typeof volverInicio === 'function') {
    const _a3VolverInicio = volverInicio;
    volverInicio = function () {
        if (a3Logueada()) return mostrarSeccion('hoy');
        return _a3VolverInicio.apply(this, arguments);
    };
}

// Al entrar (con la ventana de acceso o con la sesión guardada) se abre "Hoy"
if (typeof mostrarApp === 'function') {
    const _a3MostrarApp = mostrarApp;
    mostrarApp = function () {
        _a3MostrarApp.apply(this, arguments);
        mostrarSeccion('hoy');
    };
}

// ---------- HOY ----------
function a3Racha() {
    let dias = [];
    try { dias = JSON.parse(a3Leer('a3_dias') || '[]'); } catch (e) { dias = []; }
    const hoy = a2Hoy();
    if (!dias.includes(hoy)) { dias.push(hoy); dias = dias.slice(-400); a3Guardar('a3_dias', JSON.stringify(dias)); }
    const set = new Set(dias);
    let n = 0;
    const d = new Date();
    while (true) {
        const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (!set.has(k)) break;
        n++; d.setDate(d.getDate() - 1);
    }
    return n;
}

function a3CartaDeHoy() {
    let lista = typeof FRASES_PODER_BASICAS !== 'undefined' ? [...FRASES_PODER_BASICAS] : [];
    if (typeof esPremium === 'function' && esPremium() && typeof FRASES_PODER_PREMIUM !== 'undefined') lista = lista.concat(FRASES_PODER_PREMIUM);
    if (!lista.length) return 'Hoy puedes elegirte';
    return lista[(a3NumeroDelDia() * 7) % lista.length];
}

function a3RetoDeHoy() {
    const lista = typeof desafios !== 'undefined' ? desafios : [];
    if (!lista.length) return 'Dedica diez minutos solo para ti';
    const t = lista[(a3NumeroDelDia() * 5) % lista.length];
    return t.replace(/\b([A-ZÁÉÍÓÚÑ]{2,})\b/g, w => w.toLowerCase()).replace(/^hoy, /i, 'Hoy, ');
}

function a3PintarHoy() {
    const nombre = (typeof a2NombreUsuaria === 'function' ? a2NombreUsuaria() : '').split(' ')[0];
    const h = new Date().getHours();
    const saludo = h < 12 ? 'Buenos días' : (h < 19 ? 'Buenas tardes' : 'Buenas noches');
    document.getElementById('a3Saludo').textContent = nombre ? `${saludo}, ${nombre}` : saludo;
    const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    document.getElementById('a3Fecha').textContent = fecha.charAt(0).toUpperCase() + fecha.slice(1);

    const racha = a3Racha();
    document.getElementById('a3RachaNum').textContent = racha;
    document.getElementById('a3RachaTxt').textContent = racha === 1 ? 'día' : 'días seguidos';

    // ánimo de hoy (el mismo que se guarda en la portada)
    const animo = a3Leer('animo_' + a2Hoy());
    a3MarcarAnimo(animo);

    // carta del día
    document.getElementById('a3CartaFrase').innerHTML = a2Resaltar(a3CartaDeHoy());
    document.getElementById('a3Carta').classList.toggle('volteada', a3Leer('a3_carta_' + a2Hoy()) === '1');

    // reto del día
    document.getElementById('a3RetoTexto').textContent = a3RetoDeHoy();
    a3MarcarReto(a3Leer('a3_reto_' + a2Hoy()) === '1');
}

function a3MarcarAnimo(clave) {
    document.querySelectorAll('#a3Animos button').forEach(b => b.classList.toggle('elegido', b.dataset.animo === clave));
    const msg = document.getElementById('a3AnimoMsg');
    const a = clave && typeof A2_ANIMOS !== 'undefined' ? A2_ANIMOS[clave] : null;
    msg.textContent = a ? a.mensaje + (a.ayuda ? ' ' + a.ayuda : '') : '';
    msg.classList.toggle('visible', !!a);
}

function a3ElegirAnimo(clave) {
    if (typeof elegirAnimo === 'function') elegirAnimo(clave);
    else a3Guardar('animo_' + a2Hoy(), clave);
    a3MarcarAnimo(clave);
}

function a3VoltearCarta() {
    const carta = document.getElementById('a3Carta');
    carta.classList.toggle('volteada');
    if (carta.classList.contains('volteada')) a3Guardar('a3_carta_' + a2Hoy(), '1');
}

function a3MarcarReto(hecho) {
    const caja = document.getElementById('a3Reto');
    const btn = document.getElementById('a3RetoBtn');
    caja.classList.toggle('hecho', hecho);
    btn.textContent = hecho ? '✓ Hecho' : 'Lo hice';
}

function a3RetoHecho() {
    if (a3Leer('a3_reto_' + a2Hoy()) === '1') return;
    a3Guardar('a3_reto_' + a2Hoy(), '1');
    // también se suma a "Mis logros de empoderamiento"
    try {
        const lista = JSON.parse(a3Leer('desafiosCompletados') || '[]');
        lista.push({ desafio: a3RetoDeHoy(), fecha: new Date().toLocaleDateString('es-ES') });
        a3Guardar('desafiosCompletados', JSON.stringify(lista));
    } catch (e) { /* nada */ }
    a3MarcarReto(true);
}

// ---------- CRECER y YO ----------
function a3PintarPremium() {
    const premium = typeof esPremium === 'function' && esPremium();
    document.body.classList.toggle('a3-es-premium', premium);
    const titulo = document.getElementById('a3PremiumTitulo');
    const sub = document.getElementById('a3PremiumSub');
    const caja = document.getElementById('a3PremiumCaja');
    if (caja) caja.style.display = window.premiumAbierto ? 'none' : '';
    if (titulo) titulo.textContent = premium ? 'Eres Premium ✨' : 'Prueba Premium 7 días gratis';
    if (sub) sub.textContent = premium ? 'Gracias por apoyar a Nació la Reina. Toca para ver tu plan.' : 'Hábitos, tu año 2027, collage y las 40 cartas';
}

function a3PintarYo() {
    let u = null;
    try { u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || JSON.parse(a3Leer('usuario') || 'null'); } catch (e) { u = null; }
    const nombre = (u && u.nombre) || 'Mi espacio';
    document.getElementById('a3YoNombre').textContent = nombre;
    document.getElementById('a3YoCorreo').textContent = (u && u.email) || '';
    document.getElementById('a3Avatar').textContent = nombre.trim().charAt(0).toUpperCase() || 'A';
}

function a3Compartir() {
    const texto = 'Te recomiendo Nació la Reina, una app para cuidarte y creer más en ti 💗 ' + location.origin;
    if (navigator.share) {
        navigator.share({ title: 'Nació la Reina', text: texto }).catch(() => {});
    } else if (typeof compartirWhatsApp === 'function') {
        compartirWhatsApp();
    } else {
        window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
    }
}

// Cuando llega la respuesta de Premium del servidor, se actualizan Crecer y Yo al momento
if (typeof actualizarUIPremium === 'function') {
    const _a3ActualizarUIPremium = actualizarUIPremium;
    actualizarUIPremium = function () {
        const r = _a3ActualizarUIPremium.apply(this, arguments);
        a3PintarPremium();
        if (document.getElementById('seccion-hoy')?.classList.contains('activa')) a3PintarHoy();
        return r;
    };
}

// Si ya había sesión guardada, abrir "Hoy" enseguida (sin pasar por la portada)
document.addEventListener('DOMContentLoaded', () => {
    if (a3Logueada()) mostrarSeccion('hoy');
});

// ---------- Cartas de Poder: la carta del centro del abanico se voltea sola y muestra frases ----------
let cpTimer = null, cpUltima = -1;
function cpFraseNueva() {
    const lista = (typeof FRASES_PODER_BASICAS !== 'undefined' ? FRASES_PODER_BASICAS : []).concat(typeof FRASES_PODER_PREMIUM !== 'undefined' ? FRASES_PODER_PREMIUM : []);
    if (!lista.length) return 'Hoy puedes elegirte';
    let i; do { i = Math.floor(Math.random() * lista.length); } while (i === cpUltima && lista.length > 1);
    cpUltima = i;
    return lista[i];
}
function cpVoltear(tocada) {
    const c = document.getElementById('cpCentro');
    if (!c) return;
    if (c.classList.contains('volteada')) {
        c.classList.remove('volteada');                 // vuelve al dorso y, si la tocaron, enseña otra frase
        if (tocada) setTimeout(() => cpVoltear(false), 650);
    } else {
        document.getElementById('cpFrase').innerHTML = a2Resaltar(cpFraseNueva());
        c.classList.add('volteada');
    }
    clearInterval(cpTimer);
    cpTimer = setInterval(() => { if (document.getElementById('seccion-cartas-poder')?.classList.contains('activa')) cpVoltear(false); }, 5200);
}
window.addEventListener('seccion-changed', () => setTimeout(() => {
    if (document.getElementById('seccion-cartas-poder')?.classList.contains('activa')) setTimeout(() => cpVoltear(false), 900);
    else clearInterval(cpTimer);
}, 40));

// ===== Cambiar mi nombre (Yo → Mi nombre) =====
function efCambiarNombre() {
    let u = null;
    try { u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || JSON.parse(localStorage.getItem('usuario') || 'null'); } catch (e) { }
    const fondo = document.createElement('div');
    fondo.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(40,20,35,.5);display:flex;align-items:center;justify-content:center;padding:18px';
    fondo.innerHTML = `<div style="background:#fff;border-radius:22px;padding:22px;width:min(380px,100%);font-family:Poppins,sans-serif;color:#4E3446">
      <h3 style="margin:0 0 .3rem;font:400 2rem 'Great Vibes',cursive;color:#8B4789">Mi nombre</h3>
      <p style="margin:0 0 1rem;font-size:.9rem;line-height:1.45">Así te va a saludar Nació la Reina, también en los audios.</p>
      <input id="efNomIn" maxlength="40" autocomplete="given-name" style="width:100%;box-sizing:border-box;border:1.5px solid #EAD9E1;border-radius:12px;padding:12px;font:inherit;font-size:1rem;color:#4E3446">
      <p id="efNomErr" style="color:#B03A5B;font-size:.85rem;min-height:1.2em;margin:.4rem 0"></p>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button type="button" id="efNomNo" style="border:1.5px solid #E3C3D5;background:#fff;color:#8B4789;border-radius:999px;padding:10px 18px;font:inherit;font-weight:600">Cancelar</button>
        <button type="button" id="efNomSi" style="border:0;background:linear-gradient(135deg,#B566A8,#8B4789);color:#fff;border-radius:999px;padding:10px 20px;font:inherit;font-weight:600">Guardar</button>
      </div></div>`;
    document.body.appendChild(fondo);
    const inp = fondo.querySelector('#efNomIn'), err = fondo.querySelector('#efNomErr');
    inp.value = (u && u.nombre) || ''; inp.focus(); inp.select();
    const cerrar = () => fondo.remove();
    fondo.querySelector('#efNomNo').onclick = cerrar;
    fondo.onclick = e => { if (e.target === fondo) cerrar(); };
    const guardar = async () => {
        const nombre = inp.value.trim();
        if (!nombre) { err.textContent = 'Escribe tu nombre'; return; }
        err.textContent = 'Guardando…';
        try {
            const r = await fetch('/api/usuario/nombre', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre }) });
            const j = await r.json();
            if (!r.ok || !j.ok) { err.textContent = j.error || 'No se pudo guardar'; return; }
            if (typeof usuarioActual !== 'undefined' && usuarioActual) usuarioActual.nombre = j.nombre;
            try { const g = JSON.parse(localStorage.getItem('usuario') || '{}'); g.nombre = j.nombre; localStorage.setItem('usuario', JSON.stringify(g)); } catch (e) { }
            err.style.color = '#3F7A56'; err.textContent = `¡Listo, ${j.nombre.split(' ')[0]}! 💗`;
            setTimeout(() => location.reload(), 900);
        } catch (e) { err.textContent = 'Revisa tu conexión'; }
    };
    fondo.querySelector('#efNomSi').onclick = guardar;
    inp.onkeydown = e => { if (e.key === 'Enter') guardar(); };
}
