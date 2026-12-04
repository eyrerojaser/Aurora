// ============================================================
// LAS 17 REGLAS DE ORO · el libro dentro de la app
// Una regla por capítulo del libro «Ella Florece: 17 reglas de oro
// para cultivar el amor propio», con su pregunta, su afirmación y
// una práctica en la app. Se guarda en /api/seccion/reglas.
// Cuando el libro esté a la venta, poner su enlace en LIBRO_URL.
// ============================================================
(function () {
    const LIBRO_URL = '';              // ej.: 'https://www.amazon.com/dp/XXXXXXXXXX'
    const LIBRO_FECHA = 'enero de 2027';
    // [título, regla, pregunta, afirmación, práctica {ir, fn, btn}]
    const R = [
        ['Entendiendo el amor propio', 'Amarte no es egoísmo: es el punto de partida.', '¿Qué significa para mí, con mis propias palabras, amarme a mí misma?', 'Cuidarme no es egoísmo. Mis necesidades también importan.', { ir: 'amor-propio', btn: '🎀 Regálate un mimo hoy' }],
        ['La autoestima como raíz', 'Tu valor no se gana: ya es tuyo.', 'Escribe cinco cualidades tuyas que te gustan, aunque te cueste.', 'Mi valor no se gana ni se pierde. Soy valiosa tal como soy.', { ir: 'autoestima', fn: "aeHoja('cualidades')", btn: '🪞 Llenar mi espejo' }],
        ['Identificando creencias limitantes', 'No creas todo lo que piensas.', '¿Qué frase negativa sobre mí se repite más en mi cabeza?', 'No soy mis pensamientos. Puedo elegir creer algo más amable sobre mí.', { ir: 'autoestima', fn: "aeHoja('voz')", btn: '💬 Transformar ese pensamiento' }],
        ['La autocrítica y su impacto', 'Háblate como le hablarías a tu mejor amiga.', '¿Qué me digo cuando me equivoco? ¿Qué me diría alguien que me ama?', 'Me trato con la misma ternura que doy a quienes amo.', { ir: 'amor-propio', fn: "apHoja('nueva')", btn: '💌 Escribirme una carta' }],
        ['La importancia de la autoaceptación', 'Tus imperfecciones también son parte de tu belleza.', '¿Qué parte de mí me cuesta más aceptar? ¿Qué le diría si fuera una amiga?', 'Me acepto hoy, tal como soy, mientras sigo creciendo.', { ir: 'afirmaciones', btn: '✨ Afirmaciones de belleza' }],
        ['Relaciones sanas y límites', 'Un «no» a otros puede ser un «sí» a ti.', '¿Dónde necesito poner un límite ahora mismo? Escribe la frase exacta que usarías.', 'Mis límites son una forma de amor. Merezco relaciones que me cuiden.', { ir: 'empoderamiento', fn: "pdHoja('limites')", btn: '🛡️ Escribir mi límite' }],
        ['Autocuidado integral', 'Cuidarte no es un premio: es una necesidad.', '¿Qué tres cosas me hacen sentir bien y casi nunca me doy permiso de hacer?', 'Merezco cuidado, y empiezo por dármelo yo.', { ir: 'amor-propio', btn: '🎀 Ir al menú de mimos' }],
        ['Manejo del estrés y la ansiedad', 'Respira: no tienes que resolverlo todo hoy.', '¿Qué situaciones me generan más estrés últimamente? ¿Dónde lo siento en el cuerpo?', 'Estoy a salvo en este momento. Puedo ir paso a paso.', { ir: 'calma', btn: '🌿 Ir a Calma' }],
        ['La gratitud que transforma', 'Lo que agradeces, florece.', 'Escribe tres cosas que agradeces hoy.', 'Mi vida está llena de cosas buenas, y hoy elijo verlas.', { ir: 'diario', btn: '📖 Escribir en mi diario' }],
        ['El poder de la vulnerabilidad', 'Mostrarte tal como eres es un acto de valentía.', '¿Qué me gustaría decirle a alguien y no me he atrevido?', 'Mostrarme tal como soy es mi mayor fortaleza.', { ir: 'empoderamiento', fn: "pdHoja('voz')", btn: '🗣️ Preparar lo que diré' }],
        ['Visualizando tu futuro ideal', 'Si puedes verla, puedes caminar hacia ella.', 'Describe un día cualquiera de tu vida ideal, desde que despiertas hasta que te duermes.', 'Merezco la vida que sueño, y cada día doy un paso hacia ella.', { ir: 'mi-año', btn: '🌺 Ir a Mi año' }],
        ['Superando obstáculos internos', 'Hazlo con miedo, pero hazlo.', '¿Qué miedo me está frenando hoy? ¿Cuál es el paso más pequeño que puedo dar?', 'Puedo tener miedo y avanzar igual. Soy más valiente de lo que creo.', { ir: 'empoderamiento', btn: '🔥 Hacer el reto de hoy' }],
        ['Fomentando la resiliencia emocional', 'Caer no te define; levantarte, sí.', '¿Qué momento difícil de mi vida superé? ¿Qué me ayudó a hacerlo?', 'He superado cada día difícil de mi vida. Soy más fuerte de lo que imagino.', { ir: 'autoestima', fn: "aeHoja('prueba')", btn: '📜 Guardarlo en mis pruebas' }],
        ['Celebrando tus logros y progresos', 'Cada paso cuenta, también los pequeños.', '¿Qué cosa pequeña hice esta semana que merece celebrarse?', 'Reconozco mi esfuerzo y celebro cada paso de mi camino.', { ir: 'amor-propio', btn: '🎉 Celebrarme' }],
        ['El amor propio en los días difíciles', 'El amor propio se riega cada día.', 'Escribe tu botiquín de amor propio: frases, personas y cosas que te hacen bien.', 'Incluso en mis días difíciles, sigo eligiéndome.', { ir: 'amor-propio', fn: 'apPausa()', btn: '🤍 Hacer una pausa de amor' }],
        ['Amor propio y autenticidad', 'No viniste a encajar: viniste a florecer.', '¿Cuáles son mis tres valores más importantes?', 'Soy auténtica, y mi esencia tiene un lugar en este mundo.', { ir: 'afirmaciones', btn: '✍️ Escribir mi afirmación' }],
        ['Amor propio y propósito de vida', 'Tu vida tiene un sentido que solo tú puedes darle.', '¿Qué me hace sentir viva? ¿Qué pequeña acción conectada con eso puedo hacer este mes?', 'Mi vida tiene sentido, y florezco cada día un poco más.', { ir: 'crecimiento', btn: '🎯 Convertirlo en meta' }],
    ];
    let d = { v: 1, resp: {}, hechas: {}, avisar: false };
    let cargado = false, tG = null, abierta = null;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const hoy = () => { const x = new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function guardar() {
        try { localStorage.setItem('reglasDatos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tG);
        tG = setTimeout(() => fetch('/api/seccion/reglas', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { }), 600);
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('reglasDatos') || 'null'); if (l && l.v) d = l; } catch (e) { }
        try { const r = await fetch('/api/seccion/reglas', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = j; } catch (e) { }
        cargado = true; pintar();
    }

    // flor de 17 pétalos: se pinta uno por cada regla trabajada
    function florSVG() {
        let p = '';
        for (let i = 0; i < 17; i++) {
            const a = i * 360 / 17, hecha = !!d.hechas[i + 1];
            p += `<path d="M0,0 C7,-10 6,-30 0,-40 C-6,-30 -7,-10 0,0 Z" transform="rotate(${a})" class="rg-petalo${hecha ? ' si' : ''}" style="animation-delay:${i * .04}s" onclick="rgAbrir(${i + 1})"/>`;
        }
        return `<svg viewBox="-46 -46 92 92" class="rg-flor" aria-hidden="true">${p}<circle r="9" fill="#F2D28A"/><text y="3.5" text-anchor="middle" font-size="10" font-weight="700" fill="#8B4789">${Object.keys(d.hechas).length}</text></svg>`;
    }
    function pintar() {
        const c = $('rgCuerpo'); if (!c || !cargado) return;
        const n = Object.keys(d.hechas).length;
        c.innerHTML = `
          <div class="rg-hero">
            ${florSVG()}
            <div class="rg-hero-info"><small>Tu flor de 17 pétalos</small><b>${n === 17 ? '¡Floreciste completa! 🌸' : `${n} de 17 reglas`}</b>
              <p>Cada regla que trabajas abre un pétalo. Ve a tu ritmo, en el orden que quieras.</p></div>
          </div>
          <div class="rg-lista">${R.map((r, i) => {
              const k = i + 1, hecha = !!d.hechas[k], ab = abierta === k;
              return `<div class="rg-regla${hecha ? ' hecha' : ''}${ab ? ' abierta' : ''}" id="rg${k}">
                <button type="button" class="rg-cab" onclick="rgAbrir(${k})"><span class="rg-num">${hecha ? '🌸' : k}</span><span class="rg-txt"><small>Regla ${k} · ${esc(r[0])}</small><b>${esc(r[1])}</b></span><i>${ab ? '–' : '+'}</i></button>
                ${ab ? `<div class="rg-cuerpo">
                  <p class="vb-etq">Para reflexionar</p>
                  <p class="rg-pregunta">${esc(r[2])}</p>
                  <textarea id="rgTxt" class="vb-campo" rows="4" maxlength="1500" placeholder="Escribe aquí, con calma…">${esc(d.resp[k] || '')}</textarea>
                  <div class="rg-afirm"><p>«${esc(r[3])}»</p>${window.ellaHabla ? `<button type="button" onclick="ellaHabla('${r[3].replace(/'/g, '')}',{rapidez:.85})" aria-label="Escuchar">🔊</button>` : ''}</div>
                  <button type="button" class="ae-btn-sec rg-ir" onclick="rgIr(${k})">${r[4].btn} ›</button>
                  <button type="button" class="ef-btn" onclick="rgGuardar(${k})">${hecha ? 'Guardar cambios' : '🌸 Abrir este pétalo'}</button>
                  <p class="rg-libro-nota">📖 En el capítulo ${k} del libro encontrarás la historia, más preguntas y ejercicios para esta regla.</p>
                </div>` : ''}
              </div>`; }).join('')}</div>
          <div class="rg-libro">
            <img src="/static/images/libro-17-reglas.jpg" alt="Portada del libro Ella Florece" loading="lazy">
            <div><small>El libro</small><b>Ella Florece: 17 reglas de oro para cultivar el amor propio</b>
              <p>Un libro guiado de amor propio, con historias, ejercicios y espacio para escribir. Por Eyre Rojas.</p>
              ${LIBRO_URL ? `<a href="${LIBRO_URL}" target="_blank" rel="noopener">📖 Comprar en Amazon</a>`
                : d.avisar ? `<span class="rg-avisada">✓ Te avisaremos cuando salga, en ${LIBRO_FECHA}</span>`
                : `<button type="button" onclick="rgAvisar()">🔔 Avísame cuando salga</button><em>Disponible en ${LIBRO_FECHA}</em>`}
            </div>
          </div>`;
    }
    window.rgAbrir = function (k) {
        abierta = abierta === k ? null : k; pintar();
        if (abierta) setTimeout(() => $('rg' + k)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    };
    window.rgGuardar = function (k) {
        const v = ($('rgTxt')?.value || '').trim();
        if (v.length < 3) { $('rgTxt')?.focus(); aviso('Escribe unas palabras primero 💗'); return; }
        const nueva = !d.hechas[k];
        d.resp[k] = v; if (nueva) d.hechas[k] = hoy();
        if (nueva && typeof window.jardinRegar === 'function') window.jardinRegar('reglas');
        guardar(); abierta = null; pintar();
        aviso(nueva ? (Object.keys(d.hechas).length === 17 ? '¡Las 17 reglas! Floreciste 🌸' : `¡Pétalo ${k} abierto! 🌸`) : 'Guardado 💗');
    };
    window.rgIr = function (k) {
        const a = R[k - 1][4];
        if (a.ir === 'mi-año' && typeof verificarAccesoPremium === 'function') return verificarAccesoPremium('mi-año');
        mostrarSeccion(a.ir);
        if (a.fn) setTimeout(() => { try { (new Function(a.fn))(); } catch (e) { } }, 1100);
    };
    window.rgAvisar = function () { d.avisar = true; guardar(); pintar(); aviso('¡Listo! Te avisaremos 💌'); };
    window.rgCargar = function () { if (!cargado) cargar(); else pintar(); };
})();
