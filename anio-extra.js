// ============================================================
// EL AÑO DONDE FLOREZCO · más rituales para el año
// Suelto y recibo · Rueda de mi vida · Quién soy · 4 estaciones · Carta al futuro
// Todo se guarda dentro del mismo tablero (vbDatos / vbGuardarDatos)
// ============================================================
(function () {
    const ANIO = 2027;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const D = () => window.vbDatos ? window.vbDatos() : null;
    const guardar = () => window.vbGuardarDatos && window.vbGuardarDatos();
    const hada = t => window.hadaDecir && window.hadaDecir(t);
    const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const fechaBonita = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }); };

    function asegurar(d) {
        d.suelto = Array.isArray(d.suelto) ? d.suelto : [];
        d.recibo = Array.isArray(d.recibo) ? d.recibo : [];
        d.soltado = Array.isArray(d.soltado) ? d.soltado : [];
        d.soy = Array.isArray(d.soy) ? d.soy : [];
        d.rueda = d.rueda && typeof d.rueda === 'object' ? d.rueda : {};
        d.rueda.valores = d.rueda.valores || {};
        d.rueda.historial = Array.isArray(d.rueda.historial) ? d.rueda.historial : [];
        d.estaciones = d.estaciones && typeof d.estaciones === 'object' ? d.estaciones : {};
        d.carta = d.carta && typeof d.carta === 'object' ? d.carta : { texto: '', sellada: false, abrir: `${ANIO}-12-31` };
        return d;
    }

    // ================= 1. LO QUE SUELTO · LO QUE RECIBO =================
    const IDEAS_SUELTO = ['La culpa por descansar', 'Compararme', 'Decir sí cuando quiero decir no', 'El miedo a empezar', 'Relaciones que me apagan', 'Hablarme con dureza'];
    const IDEAS_RECIBO = ['Paz', 'Abundancia', 'Amor sano', 'Salud y energía', 'Nuevas oportunidades', 'Tiempo para mí'];
    function pintarSuelto() {
        const d = D(); if (!d) return; asegurar(d);
        const lista = (arr, lado) => arr.map((t, i) => `<li><span>${esc(t)}</span><button type="button" onclick="axQuitar('${lado}',${i})" aria-label="Quitar">×</button></li>`).join('');
        $('axSuelto').innerHTML = `
          <div class="ax-cab"><span class="ax-ico">🍃</span><div><h3>Lo que suelto · Lo que recibo</h3><p>Haz espacio para lo nuevo</p></div></div>
          <div class="ax-dos">
            <div class="ax-col ax-col-suelto">
              <b>Suelto</b>
              <ul id="axListaSuelto">${lista(d.suelto, 'suelto')}</ul>
              <div class="ax-mas"><input id="axInSuelto" maxlength="60" placeholder="Añadir…" onkeydown="if(event.key==='Enter')axAgregar('suelto')"><button type="button" onclick="axAgregar('suelto')" aria-label="Añadir">＋</button></div>
              ${d.suelto.length ? '' : `<div class="ax-ideas">${IDEAS_SUELTO.slice(0, 3).map(t => `<button type="button" onclick="axAgregar('suelto',this.textContent)">${t}</button>`).join('')}</div>`}
            </div>
            <div class="ax-col ax-col-recibo">
              <b>Recibo</b>
              <ul>${lista(d.recibo, 'recibo')}</ul>
              <div class="ax-mas"><input id="axInRecibo" maxlength="60" placeholder="Añadir…" onkeydown="if(event.key==='Enter')axAgregar('recibo')"><button type="button" onclick="axAgregar('recibo')" aria-label="Añadir">＋</button></div>
              ${d.recibo.length ? '' : `<div class="ax-ideas">${IDEAS_RECIBO.slice(0, 3).map(t => `<button type="button" onclick="axAgregar('recibo',this.textContent)">${t}</button>`).join('')}</div>`}
            </div>
          </div>
          ${d.suelto.length ? `<button type="button" class="ax-btn" onclick="axSoltar()">🍂 Soltar con amor</button>` : ''}
          ${d.soltado.length ? `<p class="ax-nota">Ya soltaste ${d.soltado.length} ${d.soltado.length === 1 ? 'cosa' : 'cosas'} este año. Qué valiente. 🤍</p>` : ''}`;
    }
    window.axAgregar = function (lado, texto) {
        const d = D(); if (!d) return; asegurar(d);
        const inp = $(lado === 'suelto' ? 'axInSuelto' : 'axInRecibo');
        const t = (texto || inp.value || '').trim().slice(0, 60);
        if (!t) { inp.focus(); return; }
        if (d[lado].length >= 12) return;
        d[lado].push(t); guardar(); pintarSuelto();
        const nuevo = $(lado === 'suelto' ? 'axInSuelto' : 'axInRecibo'); if (!texto) nuevo.focus();
    };
    window.axQuitar = function (lado, i) { const d = D(); asegurar(d); d[lado].splice(i, 1); guardar(); pintarSuelto(); };
    window.axSoltar = function () {
        const d = D(); asegurar(d);
        const items = [...document.querySelectorAll('#axListaSuelto li')];
        items.forEach((li, i) => { li.style.animationDelay = (i * 0.15) + 's'; li.classList.add('ax-vuela'); });
        // pétalos que se van
        const caja = $('axSuelto');
        for (let i = 0; i < 14; i++) {
            const p = document.createElement('i'); p.className = 'ax-hoja-vuela';
            p.textContent = ['🍂', '🍃', '🌸'][i % 3];
            p.style.left = (10 + Math.random() * 40) + '%'; p.style.top = (30 + Math.random() * 40) + '%';
            p.style.animationDelay = (Math.random() * .8) + 's';
            caja.appendChild(p); setTimeout(() => p.remove(), 2800);
        }
        setTimeout(() => {
            d.soltado.push(...d.suelto.map(t => ({ t, fecha: hoyISO() })));
            d.suelto = []; guardar(); pintarSuelto();
            hada('Lo soltaste. Ahora hay espacio para todo lo bonito que viene 🌸');
        }, 1700 + items.length * 150);
    };

    // ================= 2. RUEDA DE MI VIDA (una flor) =================
    const AREAS = [
        ['salud', 'Salud', '🧘‍♀️', '#9CC9A5'], ['amor', 'Amor', '💗', '#F2A0B9'], ['familia', 'Familia', '🏡', '#F6B98E'],
        ['amistad', 'Amistades', '🤝', '#F7D37E'], ['trabajo', 'Trabajo', '💼', '#B7A6E0'], ['dinero', 'Dinero', '🪙', '#E8C76A'],
        ['crecer', 'Crecimiento', '📚', '#8FC3D6'], ['paz', 'Paz y diversión', '🕊️', '#D6A9D9'],
    ];
    let areaSel = 'salud';
    function florRueda(valores, previos) {
        const cx = 150, cy = 150, R = 118, n = AREAS.length;
        let s = `<svg viewBox="0 0 300 300" class="ax-flor" role="img" aria-label="Rueda de la vida">`;
        for (let k = 1; k <= 5; k++) s += `<circle cx="${cx}" cy="${cy}" r="${R * k / 5}" fill="none" stroke="#F1E2E9" stroke-width="1"/>`;
        const petalo = (i, v, estilo) => {
            const a = -Math.PI / 2 + i * 2 * Math.PI / n, r = Math.max(0.08, v / 10) * R, w = 0.42;
            const p = (ang, rr) => `${(cx + Math.cos(ang) * rr).toFixed(1)} ${(cy + Math.sin(ang) * rr).toFixed(1)}`;
            return `<path d="M${cx} ${cy} C ${p(a - w, r * 0.55)} ${p(a - w * 0.55, r * 1.02)} ${p(a, r)} C ${p(a + w * 0.55, r * 1.02)} ${p(a + w, r * 0.55)} ${cx} ${cy} Z" ${estilo}/>`;
        };
        if (previos) AREAS.forEach(([k], i) => { s += petalo(i, previos[k] || 0, `fill="none" stroke="#C9A7BC" stroke-width="1.4" stroke-dasharray="3 3"`); });
        AREAS.forEach(([k, , , col], i) => { s += `<g class="ax-petalo${k === areaSel ? ' sel' : ''}" onclick="axArea('${k}')">${petalo(i, valores[k] || 0, `fill="${col}" fill-opacity=".78" stroke="#fff" stroke-width="2"`)}</g>`; });
        AREAS.forEach(([k, , e], i) => {
            const a = -Math.PI / 2 + i * 2 * Math.PI / n;
            s += `<text x="${cx + Math.cos(a) * (R + 18)}" y="${cy + Math.sin(a) * (R + 18) + 6}" text-anchor="middle" font-size="17" onclick="axArea('${k}')" style="cursor:pointer">${e}</text>`;
        });
        s += `<circle cx="${cx}" cy="${cy}" r="13" fill="#F6D79A"/><circle cx="${cx}" cy="${cy}" r="6" fill="#E9B95C"/></svg>`;
        return s;
    }
    function pintarRueda() {
        const d = D(); if (!d) return; asegurar(d);
        const v = d.rueda.valores, h = d.rueda.historial;
        const previo = h.length ? h[h.length - 1] : null;
        const [, nombre, emoji] = AREAS.find(a => a[0] === areaSel);
        const val = v[areaSel] || 0;
        const total = AREAS.reduce((s, [k]) => s + (v[k] || 0), 0);
        const bajas = AREAS.filter(([k]) => (v[k] || 0) > 0).sort((a, b) => (v[a[0]] || 0) - (v[b[0]] || 0)).slice(0, 2);
        $('axRueda').innerHTML = `
          <div class="ax-cab"><span class="ax-ico">🌼</span><div><h3>Mi rueda de la vida</h3><p>Cada pétalo es un área de tu vida. ¿Cómo está hoy?</p></div></div>
          ${florRueda(v, previo && previo.valores)}
          <div class="ax-area">
            <div class="ax-area-nombre">${emoji} ${nombre} <b>${val || '–'}</b><small>/10</small></div>
            <input type="range" min="0" max="10" step="1" value="${val}" oninput="axValor(this.value)" aria-label="${nombre} del 0 al 10">
            <div class="ax-chips-areas">${AREAS.map(([k, n, e]) => `<button type="button" class="${k === areaSel ? 'sel' : ''}" onclick="axArea('${k}')">${e} ${n}</button>`).join('')}</div>
          </div>
          ${total && bajas.length ? `<p class="ax-nota">Las que más cariño necesitan ahora: <b>${bajas.map(b => b[1]).join(' y ')}</b>. Un paso pequeño ahí cambia toda la flor.</p>` : ''}
          ${total ? `<button type="button" class="ax-btn" onclick="axGuardarRueda()">📅 Guardar cómo estoy hoy</button>` : ''}
          ${previo ? `<p class="ax-nota ax-nota-chica">La línea punteada es cómo estabas el ${fechaBonita(previo.fecha)}.</p>` : ''}`;
    }
    window.axArea = k => { areaSel = k; pintarRueda(); };
    window.axValor = function (x) {
        const d = D(); asegurar(d); d.rueda.valores[areaSel] = +x;
        // repintar solo la flor y el número para que el deslizador no se corte
        const flor = $('axRueda').querySelector('.ax-flor');
        const h = d.rueda.historial, previo = h.length ? h[h.length - 1] : null;
        if (flor) flor.outerHTML = florRueda(d.rueda.valores, previo && previo.valores);
        const b = $('axRueda').querySelector('.ax-area-nombre b'); if (b) b.textContent = x;
        clearTimeout(window._axT); window._axT = setTimeout(() => { guardar(); }, 600);
    };
    window.axGuardarRueda = function () {
        const d = D(); asegurar(d);
        const fecha = hoyISO();
        d.rueda.historial = d.rueda.historial.filter(x => x.fecha !== fecha);
        d.rueda.historial.push({ fecha, valores: { ...d.rueda.valores } });
        d.rueda.historial = d.rueda.historial.slice(-24);
        guardar(); pintarRueda();
        hada('Guardé cómo está tu flor hoy. Vuelve en un mes y mira cuánto creció 🌼');
    };

    // ================= 3. QUIÉN SOY EN 2027 =================
    const IDEAS_SOY = ['una mujer que se elige cada día', 'valiente, aunque tenga miedo', 'dueña de mi tiempo y de mi paz', 'una mujer que termina lo que empieza',
        'abundante y agradecida', 'amorosa conmigo misma', 'constante, paso a paso', 'una mujer que se cuida y se respeta'];
    function pintarSoy() {
        const d = D(); if (!d) return; asegurar(d);
        $('axSoy').innerHTML = `
          <div class="ax-cab"><span class="ax-ico">👑</span><div><h3>Quién soy en ${ANIO}</h3><p>Escríbelo en presente, como si ya fuera verdad</p></div></div>
          <div class="ax-soy-lista">${d.soy.length ? d.soy.map((t, i) => `<p class="ax-soy"><span>Yo soy</span> ${esc(t)}<button type="button" onclick="axQuitarSoy(${i})" aria-label="Quitar">×</button></p>`).join('') : '<p class="ax-vacio">Aún no escribes tus “Yo soy”. Empieza con uno.</p>'}</div>
          ${d.soy.length < 8 ? `<div class="ax-mas ax-mas-soy"><span>Yo soy</span><input id="axInSoy" maxlength="70" placeholder="una mujer que…" onkeydown="if(event.key==='Enter')axAgregarSoy()"><button type="button" onclick="axAgregarSoy()" aria-label="Añadir">＋</button></div>
          <div class="ax-ideas">${IDEAS_SOY.filter(t => !d.soy.includes(t)).slice(0, 4).map(t => `<button type="button" onclick="axAgregarSoy(this.textContent)">${t}</button>`).join('')}</div>` : ''}
          ${d.soy.length ? `<button type="button" class="ax-btn ax-btn-suave" onclick="axLeerSoy()">🔊 Leérmelas con calma</button>` : ''}`;
    }
    window.axAgregarSoy = function (texto) {
        const d = D(); asegurar(d);
        let t = (texto || $('axInSoy').value || '').trim().replace(/^yo\s+soy\s+/i, '').slice(0, 70);
        if (!t) { $('axInSoy').focus(); return; }
        d.soy.push(t); guardar(); pintarSoy();
        if (!texto) $('axInSoy')?.focus();
    };
    window.axQuitarSoy = function (i) { const d = D(); asegurar(d); d.soy.splice(i, 1); guardar(); pintarSoy(); };
    window.axLeerSoy = function () {
        const d = D(); asegurar(d);
        if (!('speechSynthesis' in window)) { hada('Léelas en voz alta tú misma: tu voz es la más poderosa ✨'); return; }
        speechSynthesis.cancel();
        const voces = speechSynthesis.getVoices().filter(v => v.lang && v.lang.startsWith('es'));
        const mujer = voces.find(v => /paulina|m[oó]nica|helena|lucia|female|mujer|sabina/i.test(v.name)) || voces[0];
        d.soy.forEach(t => {
            const u = new SpeechSynthesisUtterance(`Yo soy ${t}.`);
            u.lang = mujer ? mujer.lang : 'es-MX'; if (mujer) u.voice = mujer; u.rate = 0.85; u.pitch = 1.05;
            speechSynthesis.speak(u);
        });
    };

    // ================= 4. MIS 4 ESTACIONES =================
    const ESTACIONES = [
        ['q1', 'Comienzo', 'enero · marzo', '✨', 'Lo que empiezo'],
        ['q2', 'Crecimiento', 'abril · junio', '🌷', 'Lo que hago crecer'],
        ['q3', 'Plenitud', 'julio · septiembre', '🌸', 'Lo que disfruto'],
        ['q4', 'Celebración', 'octubre · diciembre', '🥂', 'Lo que celebro'],
    ];
    function estacionActual() {
        const h = new Date();
        if (h.getFullYear() < ANIO) return 'q1';
        if (h.getFullYear() > ANIO) return 'q4';
        return 'q' + (Math.floor(h.getMonth() / 3) + 1);
    }
    function estacionTermino(q) {
        const fin = { q1: `${ANIO}-03-31`, q2: `${ANIO}-06-30`, q3: `${ANIO}-09-30`, q4: `${ANIO}-12-31` }[q];
        return hoyISO() > fin;
    }
    function pintarEstaciones() {
        const d = D(); if (!d) return; asegurar(d);
        const actual = estacionActual();
        $('axEstaciones').innerHTML = `
          <div class="ax-cab"><span class="ax-ico">🗓️</span><div><h3>Mis 4 estaciones</h3><p>Tu año en cuatro etapas, una cada tres meses</p></div></div>
          <div class="ax-estaciones">${ESTACIONES.map(([q, n, meses, e, pide]) => {
              const est = d.estaciones[q] || {};
              const termino = estacionTermino(q);
              return `<div class="ax-est ax-${q}${q === actual ? ' actual' : ''}">
                <div class="ax-est-cab"><span>${e}</span><b>${n}</b><small>${meses}${q === actual ? ' · ahora' : ''}</small></div>
                <label>${pide}</label>
                <textarea rows="2" maxlength="300" placeholder="Mi intención para esta etapa…" oninput="axEstacion('${q}','intencion',this.value)">${esc(est.intencion || '')}</textarea>
                ${termino || est.reflexion ? `<label>¿Cómo me fue?</label><textarea rows="2" maxlength="300" placeholder="Lo que aprendí, lo que agradezco…" oninput="axEstacion('${q}','reflexion',this.value)">${esc(est.reflexion || '')}</textarea>` : ''}
              </div>`;
          }).join('')}</div>`;
    }
    window.axEstacion = function (q, campo, valor) {
        const d = D(); asegurar(d);
        d.estaciones[q] = d.estaciones[q] || {}; d.estaciones[q][campo] = valor.slice(0, 300);
        clearTimeout(window._axE); window._axE = setTimeout(guardar, 800);
    };

    // ================= 5. CARTA A MI YO DEL FUTURO =================
    function pintarCarta() {
        const d = D(); if (!d) return; asegurar(d);
        const c = d.carta;
        const abrir = c.abrir || `${ANIO}-12-31`;
        const lista = hoyISO() >= abrir;
        let cuerpo;
        if (!c.sellada) {
            cuerpo = `<textarea id="axCartaTxt" class="ax-papel" rows="7" maxlength="4000" placeholder="Querida yo de diciembre de ${ANIO}:&#10;&#10;Hoy te escribo con mucha ilusión…" oninput="axCartaTexto(this.value)">${esc(c.texto || '')}</textarea>
              <p class="ax-nota ax-nota-chica">Cuéntale cómo te sientes hoy, qué sueñas y qué esperas que haya pasado. Al sellarla no podrás leerla hasta el ${fechaBonita(abrir)}.</p>
              <button type="button" class="ax-btn" onclick="axSellar()" ${(c.texto || '').trim().length < 10 ? 'disabled' : ''} id="axBtnSellar">💌 Sellar mi carta</button>`;
        } else if (!lista && !c.abierta) {
            const dias = Math.ceil((new Date(abrir + 'T00:00:00') - new Date(hoyISO() + 'T00:00:00')) / 86400000);
            cuerpo = `<div class="ax-sobre"><div class="ax-sobre-tapa"></div><div class="ax-sello">EF</div></div>
              <p class="ax-cuenta">Se abre el <b>${fechaBonita(abrir)}</b><br>Faltan <b>${dias}</b> días</p>
              <p class="ax-nota ax-nota-chica">Tu carta está guardada y sellada. Mientras tanto, vive todo lo que le escribiste. 🤍</p>`;
        } else if (!c.abierta) {
            cuerpo = `<div class="ax-sobre listo" onclick="axAbrirCarta()"><div class="ax-sobre-tapa"></div><div class="ax-sello">EF</div></div>
              <p class="ax-cuenta">¡Llegó el día! 💌</p>
              <button type="button" class="ax-btn" onclick="axAbrirCarta()">Abrir mi carta</button>`;
        } else {
            cuerpo = `<div class="ax-papel ax-papel-leer">${esc(c.texto).replace(/\n/g, '<br>')}</div>
              <p class="ax-nota ax-nota-chica">Escrita el ${c.fechaSello ? fechaBonita(c.fechaSello) : ''}. Mira todo lo que floreciste. 🌸</p>`;
        }
        $('axCarta').innerHTML = `
          <div class="ax-cab"><span class="ax-ico">💌</span><div><h3>Carta a mi yo del futuro</h3><p>Una carta que te espera al final del año</p></div></div>${cuerpo}`;
    }
    window.axCartaTexto = function (v) {
        const d = D(); asegurar(d); d.carta.texto = v.slice(0, 4000);
        const b = $('axBtnSellar'); if (b) b.disabled = v.trim().length < 10;
        clearTimeout(window._axC); window._axC = setTimeout(guardar, 900);
    };
    window.axSellar = function () {
        const d = D(); asegurar(d);
        if ((d.carta.texto || '').trim().length < 10) return;
        d.carta.sellada = true; d.carta.fechaSello = hoyISO(); d.carta.abrir = d.carta.abrir || `${ANIO}-12-31`;
        guardar(); pintarCarta();
        $('axCarta').querySelector('.ax-sobre')?.classList.add('sellando');
        hada('Tu carta quedó sellada. La yo del futuro te lo va a agradecer 💌');
    };
    window.axAbrirCarta = function () { const d = D(); asegurar(d); d.carta.abierta = true; guardar(); pintarCarta(); };

    // ================= inicio =================
    function pintarTodo() {
        if (!D() || !$('axSuelto')) return;
        pintarSuelto(); pintarRueda(); pintarSoy(); pintarEstaciones(); pintarCarta();
    }
    window.addEventListener('vb-cargado', pintarTodo);
    document.addEventListener('DOMContentLoaded', () => setTimeout(pintarTodo, 50));
})();
