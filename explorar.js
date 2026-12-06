// ============================================================
// EXPLORAR · llegar a cualquier parte de la app en un toque
// - Fila de atajos redondos en Hoy (como historias)
// - Pantalla «Explorar» con todas las secciones y buscador
// ============================================================
(function () {
    // [id de sección, emoji, nombre, para qué, grupo, premium, colores]
    const DESTINOS = [
        ['afirmaciones', '✨', 'Afirmaciones', 'Decir, escuchar y compartir', 'Quererme', true, ['#F7C9A8', '#E58BAE']],
        ['amor-propio', '💗', 'Amor propio', 'Mimos, pausas y cartas', 'Quererme', false, ['#F9C6D6', '#E07FA6']],
        ['autoestima', '🪞', 'Autoestima', 'Tu espejo y tu voz interior', 'Quererme', false, ['#FBE3C0', '#E5B865']],
        ['empoderamiento', '🔥', 'Empoderamiento', 'Retos, límites y valentía', 'Quererme', false, ['#E6C9F0', '#B4569A']],
        ['reto21', '🌸', 'Reto de 21 días', 'Un camino guiado', 'Quererme', false, ['#FAD3E0', '#C2577E']],
        ['reglas', '📖', '17 reglas de oro', 'El libro, paso a paso', 'Quererme', false, ['#E9D3EC', '#6B3B6E']],
        ['cartas-poder', '🎴', 'Cartas de poder', 'Voltea una carta', 'Quererme', false, ['#F3E3C4', '#B48C3C']],
        ['ritual', '🌅', 'Mi ritual diario', 'Mañana, pausa y noche', 'Calma', false, ['#FDE3C8', '#E9A27A']],
        ['calma', '🌬️', 'Respirar', 'Respiración y calma', 'Calma', false, ['#D6EEE3', '#6FB8A3']],
        ['ai-coach', '💜', 'Mensajes de apoyo', 'Según cómo te sientes', 'Calma', true, ['#E3D6F5', '#9C6BCB']],
        ['diario', '✍️', 'Mi diario', 'Escribir y soltar', 'Calma', false, ['#F6E6D8', '#C9A27E']],
        ['crecimiento', '🎯', 'Mis metas', 'Lo que quiero lograr', 'Crecer', false, ['#D9E8F7', '#7C9BD6']],
        ['habitos-calendario', '📅', 'Mis hábitos', 'Un día a la vez', 'Crecer', true, ['#D6EEE3', '#4F8F84']],
        ['mi-año', '🌺', 'Mi año 2027', 'Visión y palabra del año', 'Crecer', true, ['#FBD3D3', '#D9667E']],
        ['collage', '🎨', 'Mi collage', 'Crea con imágenes', 'Crecer', true, ['#E8DDF6', '#8B6BC0']],
        ['progreso', '📊', 'Mi progreso', 'Todo lo que has florecido', 'Yo', false, ['#F3E6EE', '#8B4789']],
    ];
    const CORTO = { 'empoderamiento': 'Mi poder', 'ritual': 'Ritual', 'reto21': 'Reto 21', 'reglas': '17 reglas', 'ai-coach': 'Apoyo', 'habitos-calendario': 'Hábitos', 'crecimiento': 'Metas', 'mi-año': 'Mi año', 'cartas-poder': 'Cartas', 'diario': 'Diario', 'collage': 'Collage', 'progreso': 'Progreso' };
    const ATAJOS_BASE = ['afirmaciones', 'amor-propio', 'autoestima', 'empoderamiento', 'ritual', 'calma', 'reto21', 'reglas'];
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const sinTildes = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

    window.exIr = function (id) {
        exCerrar();
        const d = DESTINOS.find(x => x[0] === id);
        try { const u = JSON.parse(localStorage.getItem('exRecientes') || '[]').filter(x => x !== id); u.unshift(id); localStorage.setItem('exRecientes', JSON.stringify(u.slice(0, 6))); } catch (e) { }
        if (d && d[5] && typeof verificarAccesoPremium === 'function') verificarAccesoPremium(id);
        else mostrarSeccion(id);
    };

    // ---------- atajos en Hoy ----------
    function ordenAtajos() {
        let enfoques = [];
        try { enfoques = (JSON.parse(localStorage.getItem('efPerfil') || 'null') || {}).enfoques || []; } catch (e) { }
        // primero lo que eligió en la bienvenida, después lo de siempre
        const orden = [...enfoques.filter(k => DESTINOS.some(d => d[0] === k)), ...ATAJOS_BASE];
        return [...new Set(orden)].slice(0, 8);
    }
    function pintarAtajos() {
        const c = $('exAtajos'); if (!c) return;
        c.innerHTML = ordenAtajos().map(id => {
            const d = DESTINOS.find(x => x[0] === id); if (!d) return '';
            return `<button type="button" class="ex-atajo" onclick="exIr('${id}')"><span class="ex-burbuja" style="background:linear-gradient(145deg,${d[6][0]},${d[6][1]})">${d[1]}</span><small>${esc(CORTO[id] || d[2])}</small></button>`;
        }).join('') + `<button type="button" class="ex-atajo" onclick="exAbrir()"><span class="ex-burbuja ex-todo">⋯</span><small>Ver todo</small></button>`;
        flechasAtajos(c);
    }
    // en la computadora: flechas para pasar las categorías y la rueda del mouse también las mueve
    function flechasAtajos(c) {
        if (!c.parentElement.classList.contains('ex-atajos-caja')) {
            const caja = document.createElement('div'); caja.className = 'ex-atajos-caja';
            c.parentNode.insertBefore(caja, c); caja.appendChild(c);
            caja.insertAdjacentHTML('beforeend', '<button type="button" class="ex-flecha ex-izq" aria-label="Ver anteriores">‹</button><button type="button" class="ex-flecha ex-der" aria-label="Ver más">›</button>');
            const paso = () => Math.max(160, c.clientWidth * 0.7);
            caja.querySelector('.ex-izq').onclick = () => c.scrollBy({ left: -paso(), behavior: 'smooth' });
            caja.querySelector('.ex-der').onclick = () => c.scrollBy({ left: paso(), behavior: 'smooth' });
            c.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && c.scrollWidth > c.clientWidth) { e.preventDefault(); c.scrollBy({ left: e.deltaY }); } }, { passive: false });
            c.addEventListener('scroll', () => actualizarFlechas(c));
            window.addEventListener('resize', () => actualizarFlechas(c));
        }
        requestAnimationFrame(() => actualizarFlechas(c));
    }
    function actualizarFlechas(c) {
        const caja = c.parentElement; if (!caja) return;
        const hayMas = c.scrollWidth > c.clientWidth + 4;
        caja.classList.toggle('puede-izq', hayMas && c.scrollLeft > 4);
        caja.classList.toggle('puede-der', hayMas && c.scrollLeft + c.clientWidth < c.scrollWidth - 4);
    }

    // ---------- pantalla Explorar ----------
    let capa = null;
    function lista(filtro) {
        const f = sinTildes(filtro || '');
        const hay = DESTINOS.filter(d => !f || sinTildes(d[2] + ' ' + d[3] + ' ' + d[4]).includes(f));
        if (!hay.length) return '<p class="ex-nada">No encontré nada con esa palabra. Prueba con otra 🌸</p>';
        const grupos = [...new Set(hay.map(d => d[4]))];
        let rec = [];
        if (!f) { try { rec = JSON.parse(localStorage.getItem('exRecientes') || '[]').map(id => DESTINOS.find(d => d[0] === id)).filter(Boolean).slice(0, 4); } catch (e) { } }
        const tarjeta = d => `<button type="button" class="ex-tarjeta" onclick="exIr('${d[0]}')"><span class="ex-ico" style="background:linear-gradient(145deg,${d[6][0]},${d[6][1]})">${d[1]}</span><b>${esc(d[2])}${d[5] ? ' <i class="ex-prem">✦</i>' : ''}</b><small>${esc(d[3])}</small></button>`;
        return (rec.length ? `<p class="ex-grupo">Usadas hace poco</p><div class="ex-recientes">${rec.map(d => `<button type="button" onclick="exIr('${d[0]}')"><span>${d[1]}</span>${esc(d[2])}</button>`).join('')}</div>` : '')
            + grupos.map(g => `<p class="ex-grupo">${{ Quererme: '💗 Quererme', Calma: '🌿 Calma', Crecer: '🌱 Crecer', Yo: '👤 Yo' }[g] || g}</p><div class="ex-grid">${hay.filter(d => d[4] === g).map(tarjeta).join('')}</div>`).join('');
    }
    window.exAbrir = function () {
        if (capa) return;
        capa = document.createElement('div'); capa.className = 'ex-capa'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true');
        capa.innerHTML = `<div class="ex-hoja">
            <div class="ex-cab"><h2>Explorar</h2><button type="button" class="ex-cerrar" onclick="exCerrar()" aria-label="Cerrar">×</button></div>
            <div class="ex-buscar"><span>🔍</span><input id="exBuscar" type="search" placeholder="¿Qué buscas? Ej.: respirar, metas, carta…" autocomplete="off"></div>
            <div id="exLista">${lista('')}</div>
            <p class="ex-pie">✦ = Premium</p>
          </div>`;
        capa.addEventListener('click', e => { if (e.target === capa) exCerrar(); });
        document.body.appendChild(capa); document.body.classList.add('mt-sin-scroll');
        $('exBuscar').addEventListener('input', e => { $('exLista').innerHTML = lista(e.target.value); });
    };
    window.exCerrar = function () {
        if (!capa) return;
        const c = capa; capa = null; c.classList.add('ex-sale'); document.body.classList.remove('mt-sin-scroll');
        setTimeout(() => c.remove(), 250);
    };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') exCerrar(); });
    document.addEventListener('DOMContentLoaded', pintarAtajos);
    window.addEventListener('seccion-changed', e => { if (e.detail === 'hoy') pintarAtajos(); });
})();
