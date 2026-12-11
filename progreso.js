// ============================================================
// MI PROGRESO · todo lo que has florecido en Nació la Reina
// Lee /api/progreso (un resumen de todas las secciones).
// ============================================================
(function () {
    const $ = id => document.getElementById(id);
    const fecha = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const GOTAS_FLOR = 30;
    const ANIMO = ['🥀', '🌧️', '🌤️', '🌸', '✨'];
    let datos = null, cargando = false;

    function diasActivos(r) {
        const m = {};
        const sumar = (f, n) => { if (f) m[f] = (m[f] || 0) + n; };
        Object.entries(r.dias || {}).forEach(([f, n]) => sumar(f, n || 1));
        Object.entries(r.habitos || {}).forEach(([f, n]) => sumar(f, n));
        Object.keys(r.animo || {}).forEach(f => sumar(f, 1));
        return m;
    }
    function rachas(m) {
        let actual = 0, mejor = 0, corrida = 0;
        const x = new Date(); if (!m[fecha(x)]) x.setDate(x.getDate() - 1);
        for (;;) { if (!m[fecha(x)]) break; actual++; x.setDate(x.getDate() - 1); }
        const fs = Object.keys(m).sort(); let prev = null;
        fs.forEach(f => { const d = new Date(f + 'T12:00'); corrida = prev && (d - prev) / 864e5 < 1.5 ? corrida + 1 : 1; mejor = Math.max(mejor, corrida); prev = d; });
        return { actual, mejor: Math.max(mejor, actual) };
    }
    function insignias(r, m, ra) {
        const a = r.autoestima || {}, am = r.amor || {}, af = r.afirmaciones || {}, me = r.metas || {}, po = r.poder || {};
        const activos = Object.keys(m).length;
        return [
            ['🌱', 'Primer paso', 'Usar la app por primera vez', activos >= 1],
            ['🔥', 'Una semana', '7 días seguidos cuidándote', ra.mejor >= 7],
            ['🌸', 'Primera flor', `Juntar ${GOTAS_FLOR} gotas en tu jardín`, r.gotas >= GOTAS_FLOR],
            ['💐', 'Ramo', '5 flores en tu jardín', r.gotas >= GOTAS_FLOR * 5],
            ['🏆', 'Meta cumplida', 'Lograr tu primera meta', me.logradas >= 1],
            ['🎯', 'Valiente', 'Completar 10 retos', po.retos >= 10],
            ['💬', 'Voz amable', 'Transformar 5 pensamientos', a.voz >= 5],
            ['💌', 'Querida yo', 'Escribirte una carta', am.cartas >= 1],
            ['✨', 'Afirmada', 'Decir tu afirmación 7 días', af.dias >= 7],
            ['📖', 'Escritora', '10 páginas en tu diario', r.diario >= 10],
            ['🎀', 'Me consiento', 'Regalarte 20 mimos', am.mimos >= 20],
            ['👑', 'Un mes floreciendo', '30 días activa', activos >= 30],
        ];
    }

    function pintar() {
        const caja = $('prCuerpo'); if (!caja || !datos) return;
        const r = datos, m = diasActivos(r), ra = rachas(m);
        const flores = Math.floor((r.gotas || 0) / GOTAS_FLOR), enFlor = (r.gotas || 0) % GOTAS_FLOR;
        const desde = r.desde ? new Date(r.desde + 'T12:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }) : '';
        const activos = Object.keys(m).length;

        // mapa de los últimos 10 semanas (lunes a domingo)
        const hoy = new Date(); const ini = new Date(); ini.setDate(hoy.getDate() - 69 - ((hoy.getDay() + 6) % 7));
        const max = Math.max(1, ...Object.values(m));
        let celdas = '';
        for (let i = 0; i < 77; i++) {
            const x = new Date(ini); x.setDate(ini.getDate() + i); const f = fecha(x);
            if (x > hoy) { celdas += '<i class="fut"></i>'; continue; }
            const n = m[f] || 0, nivel = n ? Math.min(4, 1 + Math.floor(n / max * 3.99)) : 0;
            celdas += `<i class="n${nivel}${f === fecha() ? ' hoy' : ''}" title="${x.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}${n ? ' · ' + n : ''}"></i>`;
        }

        // ánimo de los últimos 30 días
        const an = []; for (let i = 29; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); const v = (r.animo || {})[fecha(x)]; if (v) an.push({ i, v }); }
        const X = i => 12 + i * (296 / 29), Y = v => 78 - (v - 1) * 16;
        const curva = an.map((p, k) => `${k ? 'L' : 'M'}${X(p.i).toFixed(1)} ${Y(p.v)}`).join(' ');
        const prom = an.length ? an.reduce((s, p) => s + p.v, 0) / an.length : 0;

        const ins = insignias(r, m, ra), ganadas = ins.filter(x => x[3]).length;
        const area = (sec, ico, tit, num, txt) => `<button type="button" class="pr-area" onclick="mostrarSeccion('${sec}')"><span>${ico}</span><b>${num}</b><small>${tit}</small><em>${txt}</em></button>`;
        const me = r.metas || {}, po = r.poder || {}, ae = r.autoestima || {}, am = r.amor || {}, af = r.afirmaciones || {};

        caja.innerHTML = `
          <div class="pr-hero">
            <div class="pr-flor">${window.jardinFlor ? jardinFlor(enFlor / GOTAS_FLOR, flores) : '🌸'}</div>
            <div class="pr-hero-info">
              <small>${desde ? 'Floreciendo desde ' + desde : 'Tu camino'}</small>
              <b>${flores ? `${flores} ${flores === 1 ? 'flor' : 'flores'}` : 'Tu flor está creciendo'}</b>
              <p>${r.gotas || 0} gotas en total · ${enFlor} de ${GOTAS_FLOR} para la próxima flor</p>
            </div>
          </div>

          <div class="pr-numeros">
            <div><b>${activos}</b><small>días cuidándote</small></div>
            <div><b>${ra.actual}${ra.actual ? ' 🔥' : ''}</b><small>racha de hoy</small></div>
            <div><b>${ra.mejor}</b><small>tu mejor racha</small></div>
          </div>

          <div class="ae-caja pr-caja">
            <h2 class="pd-subt">🗓️ Tus últimas 10 semanas</h2>
            <div class="pr-mapa-dias"><span>L</span><span></span><span>M</span><span></span><span>V</span><span></span><span>D</span></div>
            <div class="pr-mapa">${celdas}</div>
            <div class="pr-leyenda"><span>Menos</span><i class="n0"></i><i class="n1"></i><i class="n2"></i><i class="n3"></i><i class="n4"></i><span>Más</span></div>
          </div>

          ${an.length > 1 ? `
          <div class="ae-caja pr-caja">
            <h2 class="pd-subt">💗 Cómo te has sentido contigo</h2>
            <svg viewBox="0 0 320 92" class="pr-animo" aria-hidden="true">
              ${[1, 2, 3, 4, 5].map(v => `<line x1="10" x2="310" y1="${Y(v)}" y2="${Y(v)}" class="pr-guia"/>`).join('')}
              <path d="${curva}" class="pr-curva"/>
              ${an.map(p => `<text x="${X(p.i)}" y="${Y(p.v) + 4}" text-anchor="middle" font-size="11">${ANIMO[p.v - 1]}</text>`).join('')}
            </svg>
            <p class="pr-nota">En los últimos 30 días te sentiste casi siempre ${ANIMO[Math.round(prom) - 1]} · ${an.length} ${an.length === 1 ? 'registro' : 'registros'}</p>
          </div>` : ''}

          <h2 class="pd-subt pr-tit">🌷 En cada parte de tu vida</h2>
          <div class="pr-areas">
            ${area('crecimiento', '🎯', 'Metas logradas', `${me.logradas || 0}<i>/${me.total || 0}</i>`, `${me.pasos || 0} ${me.pasos === 1 ? 'paso dado' : 'pasos dados'}`)}
            ${area('habitos-calendario', '✅', 'Días con hábitos', Object.keys(r.habitos || {}).length, 'en el último año')}
            ${area('diario', '📖', 'Páginas de diario', r.diario || 0, 'escritas por ti')}
            ${area('empoderamiento', '🔥', 'Retos cumplidos', po.retos || 0, `${po.logros || 0} momentos valientes`)}
            ${area('autoestima', '🪞', 'Pensamientos transformados', ae.voz || 0, `${ae.pruebas || 0} pruebas · ${ae.ejercicios || 0} ejercicios`)}
            ${area('amor-propio', '💗', 'Mimos para ti', am.mimos || 0, `${am.cartas || 0} cartas · ${am.celebro || 0} celebraciones`)}
            ${area('afirmaciones', '✨', 'Días afirmándote', af.dias || 0, `${af.favs || 0} favoritas · ${af.mias || 0} tuyas`)}
            ${area('cartas-poder', '🃏', 'Cartas de poder', r.cartas_poder || 0, 'reveladas')}
          </div>

          <div class="ae-caja pr-caja">
            <h2 class="pd-subt">🏅 Tus insignias <small class="pr-cuenta">${ganadas} de ${ins.length}</small></h2>
            <div class="pr-insignias">${ins.map(x => `<div class="pr-ins${x[3] ? ' si' : ''}"><span>${x[0]}</span><b>${x[1]}</b><small>${x[3] ? '¡Lograda!' : x[2]}</small></div>`).join('')}</div>
          </div>`;
    }

    async function cargar() {
        if (cargando) return; cargando = true;
        const caja = $('prCuerpo');
        if (caja && !datos) caja.innerHTML = '<p class="pr-cargando">Juntando todo lo que has florecido…</p>';
        try {
            const r = await fetch('/api/progreso', { credentials: 'include' });
            if (r.ok) datos = await r.json();
            else if (caja && !datos) caja.innerHTML = '<p class="pr-cargando">Inicia sesión para ver tu progreso.</p>';
        } catch (e) { if (caja && !datos) caja.innerHTML = '<p class="pr-cargando">Sin conexión. Vuelve a intentarlo con internet.</p>'; }
        cargando = false; pintar();
    }
    window.prCargar = cargar;
})();
