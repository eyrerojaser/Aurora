// =====================================================================
// MI JARDÍN · el alma de Ella Florece
// Cada mujer tiene una flor en "Hoy" que crece con lo que hace por ella:
// escribir, cumplir un hábito, leer su carta, hacer su reto, respirar...
// Cada flor necesita 30 gotas para abrirse; luego pasa al jardín y nace otra semilla.
// Si pasa una semana sin entrar, la flor se duerme (nunca se muere) y despierta al volver.
// =====================================================================
(function () {
    const GOTAS_POR_FLOR = 30;
    const COLORES = [
        { centro: '#FFF3F6', medio: '#F2A7C0', borde: '#D96A93', oscuro: '#A8456D' },   // rosa
        { centro: '#FFF5EE', medio: '#F7B79A', borde: '#E58A6A', oscuro: '#B5603F' },   // coral durazno
        { centro: '#FFFDF6', medio: '#F8E6C8', borde: '#E9C98E', oscuro: '#B89150' },   // crema
        { centro: '#FBF4FF', medio: '#D9B8EA', borde: '#B07FCF', oscuro: '#7E519D' },   // lila
        { centro: '#FFF0F2', medio: '#E5707F', borde: '#B83A52', oscuro: '#7E1F33' },   // roja
        { centro: '#FFF7FA', medio: '#F7C9D8', borde: '#EBA0BA', oscuro: '#C26E8D' }    // rosa pálido
    ];
    const ETAPAS = ['Empezando', 'Creciendo', 'Con hojitas', 'Fuerte', 'Botón', 'Abriéndose', '¡Florecida!'];
    const COMO_REGAR = [
        ['Escribir en tu diario', 3], ['Hacer tu reto del día', 2], ['Un momento valiente (Empoderamiento)', 2], ['Cuidar tu autoestima', 1], ['Un mimo de amor propio', 1], ['Decir tu afirmación 3 veces', 1], ['Un día del reto de 21 días', 2], ['Trabajar una de las 17 reglas', 2], ['Hacer un ritual del día', 1], ['Cada hábito cumplido', 1],
        ['Leer tu carta del día', 1], ['Decir cómo te sientes', 1], ['Respirar en Calma', 1], ['Entrar cada día', 1]
    ];

    let estado = { puntos: 0, ultima: null, cargado: false };

    function hoy() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    function diasDesde(fecha) {
        if (!fecha) return 0;
        const [a, m, d] = fecha.split('-').map(Number);
        return Math.round((new Date(new Date().toDateString()) - new Date(a, m - 1, d)) / 86400000);
    }
    const suave = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const tramo = (p, a, b) => suave((p - a) / (b - a));

    // ---------- el dibujo de la flor según cuánto ha crecido (p de 0 a 1) ----------
    // ---------- la rosa: crece de semilla a rosa abierta (p de 0 a 1) ----------
    // flor en acuarela: una imagen por etapa (de hojitas a rosa abierta), con el color de cada flor
    const JD = '/static/images/jardin/';
    const ALTOS = [44, 66, 92, 112, 126, 140, 156];
    const PROP = {};   // proporción ancho/alto de cada imagen, se va guardando al cargar
    [0, 1, 2, 3].forEach(k => precargar(`${JD}etapa-${k}.webp`));
    function precargar(src) { const im = new Image(); im.onload = () => { PROP[src] = im.width / im.height; }; im.src = src; }
    function rosaSVG(p, c, dormida, mini, uid) {
        const ci = Math.max(0, COLORES.indexOf(c));
        const base = 196;
        if (mini) {
            const src = `${JD}mini-c${ci}.webp`, ar = PROP[src] || 1.35, h = 120, w = h * ar;
            return `<image href="${src}" x="${100 - w / 2}" y="${base - h}" width="${w}" height="${h}"/>`;
        }
        const k = Math.min(6, Math.floor(p * 7));
        const src = k < 4 ? `${JD}etapa-${k}.webp` : `${JD}etapa-${k}-c${ci}.webp`;
        if (!PROP[src]) precargar(src);
        const ar = PROP[src] || (k < 4 ? 0.62 : k === 4 ? 0.7 : 0.95);
        const h = ALTOS[k], w = h * ar;
        let s = `<defs><radialGradient id="${uid}l"><stop offset="0" stop-color="#FFF4D6" stop-opacity=".9"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/></radialGradient>
          <radialGradient id="${uid}s"><stop offset="0" stop-color="#B9927A" stop-opacity=".35"/><stop offset="1" stop-color="#B9927A" stop-opacity="0"/></radialGradient></defs>`;
        s += `<ellipse cx="100" cy="${base + 2}" rx="58" ry="10" fill="url(#${uid}s)"/>`;   // sombrita suave, sin maceta
        if (p >= 1 && !dormida) s += `<circle cx="100" cy="${base - h * 0.62}" r="62" fill="url(#${uid}l)" class="jd-aura"/>`;
        s += `<image href="${src}" x="${100 - w / 2}" y="${base - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"${dormida ? ' opacity=".8"' : ''}/>`;
        return s;
    }
    let _uid = 0;
    function svgFlor(p, color, dormida, extra) {
        return rosaSVG(p, color, dormida, extra === 'mini', 'jr' + (++_uid));
    }

    function svgEscena(puntos, dormida) {
        const flores = Math.floor(puntos / GOTAS_POR_FLOR);
        const p = (puntos % GOTAS_POR_FLOR) / GOTAS_POR_FLOR;
        const color = COLORES[flores % COLORES.length];
        // flores ya abiertas, chiquitas, alrededor
        const lugares = [[-58, 0.5], [58, 0.5], [-90, 0.4], [90, 0.4], [-30, 0.36], [30, 0.36], [-118, 0.34], [118, 0.34]];
        let jardin = '';
        for (let i = 0; i < Math.min(flores, lugares.length); i++) {
            const [dx, esc] = lugares[i];
            const c = COLORES[(flores - 1 - i) % COLORES.length];
            jardin += `<g transform="translate(${100 + dx - 100 * esc} ${196 - 196 * esc + 6}) scale(${esc})" opacity=".9">${svgFlor(1, c, false, 'mini')}</g>`;
        }
        return `<svg viewBox="0 0 200 215" class="jd-svg" role="img" aria-label="Tu flor: ${ETAPAS[Math.min(6, Math.floor(p * 7))]}">
            <defs><radialGradient id="jdLuz"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".9"/><stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/></radialGradient></defs>
            ${jardin}
            <g class="jd-planta${dormida ? ' dormida' : ''}">${svgFlor(p, color, dormida)}</g>
        </svg>`;
    }

    // ---------- pantalla ----------
    function etapa(puntos) {
        const p = (puntos % GOTAS_POR_FLOR) / GOTAS_POR_FLOR;
        return Math.min(6, Math.floor(p * 7));
    }

    function pintar(animar) {
        const caja = document.getElementById('jdEscena');
        if (!caja) return;
        const dormida = estado.dormida;
        caja.innerHTML = svgEscena(estado.puntos, dormida);
        const flores = Math.floor(estado.puntos / GOTAS_POR_FLOR);
        const enFlor = estado.puntos % GOTAS_POR_FLOR;
        document.getElementById('jdEtapa').textContent = dormida ? 'Dormidita, te espera' : ETAPAS[etapa(estado.puntos)];
        document.getElementById('jdGotas').textContent = `${enFlor} de ${GOTAS_POR_FLOR} gotas`;
        document.getElementById('jdBarra').style.width = Math.round(enFlor / GOTAS_POR_FLOR * 100) + '%';
        const fl = document.getElementById('jdFlores');
        fl.textContent = flores ? `${flores} ${flores === 1 ? 'flor' : 'flores'} en tu jardín` : '';
        if (animar) {
            const planta = caja.querySelector('.jd-planta');
            planta?.classList.add('crece');
        }
    }

    async function cargar() {
        try {
            const r = await fetch('/api/jardin?fecha=' + hoy(), { credentials: 'include' });
            if (r.ok) {
                const d = await r.json();
                estado.puntos = d.puntos || 0;
                estado.ultima = d.ultima_fecha;
            }
        } catch (e) {
            try { estado.puntos = Number(localStorage.getItem('jardin_puntos') || 0); } catch (e2) { /* nada */ }
        }
        estado.dormida = estado.ultima && diasDesde(estado.ultima) >= 7;
        estado.cargado = true;
        pintar();
    }

    // ---------- regar ----------
    function gotas(n) {
        const caja = document.getElementById('jdEscena');
        if (!caja) return;
        for (let i = 0; i < Math.min(6, 2 + n); i++) {
            const g = document.createElement('span');
            g.className = 'jd-gota';
            g.textContent = '💧';
            g.style.left = (44 + Math.random() * 12) + '%';
            g.style.animationDelay = (i * 0.13) + 's';
            caja.appendChild(g);
            setTimeout(() => g.remove(), 1600);
        }
    }

    function avisoFuera(ganadas) {
        const a = document.createElement('div');
        a.className = 'jd-aviso';
        a.innerHTML = `<span>💧</span> +${ganadas} para tu flor`;
        document.body.appendChild(a);
        setTimeout(() => a.classList.add('fuera'), 1900);
        setTimeout(() => a.remove(), 2500);
    }

    async function regar(accion) {
        let res = null;
        try {
            const r = await fetch('/api/jardin/regar', {
                method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accion, fecha: hoy() })
            });
            if (r.ok) res = await r.json();
        } catch (e) { /* sin conexión: no pasa nada */ }
        if (!res || !res.ganadas) return;
        const antes = estado.puntos;
        const etapaAntes = etapa(antes), floresAntes = Math.floor(antes / GOTAS_POR_FLOR);
        const despertó = estado.dormida;
        estado.puntos = res.puntos;
        estado.ultima = hoy();
        estado.dormida = false;
        try { localStorage.setItem('jardin_puntos', String(res.puntos)); } catch (e) { /* nada */ }

        const enHoy = document.getElementById('seccion-hoy')?.classList.contains('activa');
        if (!enHoy) { avisoFuera(res.ganadas); return; }
        gotas(res.ganadas);
        setTimeout(() => {
            pintar(true);
            const floresAhora = Math.floor(estado.puntos / GOTAS_POR_FLOR);
            let frase = null;
            if (despertó) frase = '¡Volviste! Tu flor te estaba esperando 🌷';
            else if (floresAhora > floresAntes) frase = '¡Tu flor se abrió por completo! Ya vive en tu jardín. Aquí nace una semillita nueva 🌸';
            else if (etapa(estado.puntos) > etapaAntes) frase = `¡Mira! Tu flor ya está: ${ETAPAS[etapa(estado.puntos)].toLowerCase().replace('¡', '').replace('!', '')} ✨`;
            if (frase && window.hadaDecir) window.hadaDecir(frase);
        }, 700);
    }

    function mostrarComoRegar() {
        const caja = document.getElementById('jdComo');
        if (!caja) return;
        caja.classList.toggle('abierto');
    }

    // ---------- conexión con el resto de la app ----------
    window.jardinRegar = regar;
    window.jardinDibujo = svgEscena;   // para vistas previas
    // una sola rosa (p de 0 a 1) para otras secciones, como Mis metas
    window.jardinFlor = (p, n) => `<svg viewBox="0 0 200 215" aria-hidden="true">${svgFlor(Math.max(0, Math.min(1, p)), COLORES[(n || 0) % COLORES.length], false, '')}</svg>`;
    window.jardinComoRegar = mostrarComoRegar;

    function envolver(nombre, despues) {
        const original = window[nombre];
        if (typeof original !== 'function') return;
        window[nombre] = function () {
            const r = original.apply(this, arguments);
            try { despues.apply(this, arguments); } catch (e) { /* nada */ }
            return r;
        };
    }

    document.addEventListener('DOMContentLoaded', () => {
        // la explicación de cómo regar, en vez de instrucciones por todos lados
        const lista = document.getElementById('jdComoLista');
        if (lista) lista.innerHTML = COMO_REGAR.map(([t, n]) => `<li><span>${t}</span><b>${'💧'.repeat(n)}</b></li>`).join('');

        envolver('a3ElegirAnimo', () => regar('animo'));
        const voltear = window.a3VoltearCarta;
        if (typeof voltear === 'function') {
            window.a3VoltearCarta = function () {
                const r = voltear.apply(this, arguments);
                if (document.getElementById('a3Carta')?.classList.contains('volteada')) regar('carta');
                return r;
            };
        }
        const reto = window.a3RetoHecho;
        if (typeof reto === 'function') {
            window.a3RetoHecho = function () {
                const ya = document.getElementById('a3Reto')?.classList.contains('hecho');
                const r = reto.apply(this, arguments);
                if (!ya) regar('reto');
                return r;
            };
        }
        const guardar = window.guardarPaginaScrapbook;
        if (typeof guardar === 'function') {
            window.guardarPaginaScrapbook = async function () {
                const antes = (typeof dcPaginas === 'function') ? dcPaginas().length : 0;
                const r = await guardar.apply(this, arguments);
                if (typeof dcPaginas === 'function' && dcPaginas().length > antes) regar('diario');
                return r;
            };
        }
        const marcar = window.toggleHabito;
        if (typeof marcar === 'function') {
            window.toggleHabito = function (fecha, id) {
                const yaHecho = (typeof habitosDelMes !== 'undefined' && (habitosDelMes[fecha] || []).includes(id));
                const r = marcar.apply(this, arguments);
                if (!yaHecho && fecha === hoy()) regar('habito');
                return r;
            };
        }
        ['iniciarRespiracionCalma', 'guardarGrounding', 'liberarPensamientos'].forEach(n => envolver(n, () => regar('calma')));
    });

    window.addEventListener('seccion-changed', () => setTimeout(async () => {
        if (!document.getElementById('seccion-hoy')?.classList.contains('activa')) return;
        if (!estado.cargado) await cargar(); else pintar();
        regar('visita');
    }, 60));
})();
