// ============================================================
// RETO DE 21 DÍAS · Florece en 21 días
// Un camino guiado: una tarea por día, en 3 semanas
// (Conocerme · Valorarme · Mi poder). Usa las secciones de la app.
// Se guarda en /api/seccion/reto21.
// ============================================================
(function () {
    const SEMANAS = [['🌱', 'Conocerme'], ['🌷', 'Valorarme'], ['👑', 'Mi poder']];
    // [título, enseñanza, qué hacer, acción]  acción: {escribir:'pregunta'} o {ir:'seccion', fn:'función()'}
    const DIAS = [
        ['Mi intención', 'Todo cambio empieza con un «por qué». Saber por qué quieres esto te va a sostener los días en que no tengas ganas.', 'Escribe por qué empiezas este reto y cómo te quieres sentir al terminarlo.', { escribir: 'Empiezo este reto porque…' }],
        ['Querida yo', 'Muchas veces nos hablamos peor de lo que le hablaríamos a cualquier otra persona. Hoy vas a escribirte con el amor que te mereces.', 'Escríbete una carta corta, como si le escribieras a alguien que amas.', { ir: 'amor-propio', fn: "apHoja('nueva')", btn: '💌 Escribir mi carta' }],
        ['Un mimo para ti', 'Cuidarte no es un premio que te ganas cuando terminas todo. Es lo que te da fuerza para todo lo demás.', 'Elige un mimo del menú y regálatelo hoy, sin culpa.', { ir: 'amor-propio', btn: '🎀 Ir al menú de mimos' }],
        ['Mi espejo', 'Lo que repites sobre ti se vuelve tu verdad. Hoy vas a nombrar lo bonito que eres.', 'Elige al menos 5 cualidades tuyas para tu espejo.', { ir: 'autoestima', fn: "aeHoja('cualidades')", btn: '🪞 Llenar mi espejo' }],
        ['Una pausa de amor', 'Cuando algo te duele, lo más valiente es tratarte con ternura en lugar de exigirte más.', 'Haz la pausa de amor guiada. Solo toma un minuto.', { ir: 'amor-propio', fn: 'apPausa()', btn: '🤍 Hacer la pausa' }],
        ['Lo que me hace feliz', 'A veces pasamos tanto tiempo cuidando a otros que olvidamos qué nos alegra a nosotras.', 'Escribe 5 cosas pequeñas que te hacen feliz.', { escribir: 'Me hace feliz…' }],
        ['Celebro mi semana', 'Una semana entera eligiéndote. Eso merece celebrarse, aunque no haya sido perfecta.', 'Escribe algo de esta semana por lo que te sientes orgullosa.', { escribir: 'Esta semana me celebro por…' }],
        ['Mi voz interior', 'Esa voz que critica aprendió a hablarte así, pero puede aprender a hablarte distinto.', 'Transforma un pensamiento negativo en uno amable.', { ir: 'autoestima', fn: "aeHoja('voz')", btn: '💬 Transformar un pensamiento' }],
        ['Mis pruebas', 'Tu mente olvida rápido lo que has logrado. Por eso hay que guardarlo.', 'Agrega una prueba de algo difícil que superaste.', { ir: 'autoestima', fn: "aeHoja('prueba')", btn: '📜 Agregar una prueba' }],
        ['Dila 3 veces', 'Las palabras que dices en voz alta las escucha tu mente y también tu corazón.', 'Elige una afirmación y dila en voz alta 3 veces.', { ir: 'afirmaciones', btn: '✨ Ir a mis afirmaciones' }],
        ['Gracias, cuerpo', 'Tu cuerpo te ha cargado en cada momento de tu vida. Hoy le vas a dar las gracias.', 'Escribe tres cosas que le agradeces a tu cuerpo.', { escribir: 'Gracias, cuerpo, por…' }],
        ['Un día sin compararte', 'Compararte con otras es medir tu capítulo de en medio contra el final de otra historia.', 'Hoy, cada vez que te compares, di: «yo voy a mi ritmo». En la noche, escribe cómo te fue.', { escribir: 'Hoy noté que me comparé cuando…' }],
        ['Recibe un cumplido', 'Cuando te dicen algo bonito y lo minimizas, le dices a tu mente que no lo mereces.', 'Hoy, cuando alguien te diga algo bonito, responde solo «gracias». Escribe qué te dijeron.', { escribir: 'Hoy me dijeron…' }],
        ['Mi canción de poder', 'La música cambia tu energía en segundos. Tener tu canción es tener un botón de poder.', 'Elige tu canción de poder, escríbela y báilala completa.', { escribir: 'Mi canción de poder es…' }],
        ['Postura de poder', 'Tu cuerpo le habla a tu mente. Cuando te paras fuerte, tu mente lo cree.', 'Haz un minuto de postura de poder.', { ir: 'empoderamiento', fn: "pdHoja('pose')", btn: '🦋 Hacer mi postura' }],
        ['Mi primer límite', 'Un límite no es egoísmo. Es la forma de enseñar a los demás cómo quieres que te traten.', 'Escribe un límite que quieres empezar a poner.', { ir: 'empoderamiento', fn: "pdHoja('limites')", btn: '🛡️ Escribir mi límite' }],
        ['Encuentra tu voz', 'Hay algo que necesitas decir y te lo has guardado. Hoy lo vas a preparar con calma.', 'Prepara lo que necesitas decirle a alguien.', { ir: 'empoderamiento', fn: "pdHoja('voz')", btn: '🗣️ Preparar lo que diré' }],
        ['Un reto valiente', 'La confianza no llega antes de actuar. Llega después, cuando ves que pudiste.', 'Haz el reto de hoy de Empoderamiento.', { ir: 'empoderamiento', btn: '🔥 Ver mi reto' }],
        ['Mi meta', 'Una mujer que se valora se atreve a soñar en grande y a dar el primer paso.', 'Escribe una meta y su primer pasito.', { ir: 'crecimiento', btn: '🎯 Escribir mi meta' }],
        ['Mi visión', 'Lo que ves cada día se queda en tu corazón. Hoy vas a darle forma a la vida que sueñas.', 'Agrega algo a tu tablero de visión o escribe cómo te ves en un año.', { escribir: 'Dentro de un año me veo…' }],
        ['La mujer que soy hoy', 'Llegaste. 21 días eligiéndote. No eres la misma que empezó, y eso hay que honrarlo.', 'Escribe una carta a la mujer que eres hoy, después de este camino.', { escribir: 'Querida yo de hoy, después de 21 días…' }],
    ];
    let d = { v: 1, inicio: null, hechos: {}, textos: {} };
    let cargado = false, tG = null, verDia = null;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fecha = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function chispas(el) {
        const r = (el || document.body).getBoundingClientRect();
        for (let i = 0; i < 22; i++) {
            const s = document.createElement('span'); s.className = 'pd-chispa'; s.textContent = ['🌸', '✨', '💗', '🌷'][i % 4];
            const a = Math.random() * Math.PI * 2, k = 70 + Math.random() * 110;
            s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
            s.style.setProperty('--dx', Math.cos(a) * k + 'px'); s.style.setProperty('--dy', Math.sin(a) * k + 'px');
            document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
        }
    }
    function guardar() {
        try { localStorage.setItem('reto21Datos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tG);
        tG = setTimeout(() => fetch('/api/seccion/reto21', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { }), 600);
        pintarTarjetaCrecer();
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('reto21Datos') || 'null'); if (l && l.v) d = l; } catch (e) { }
        try { const r = await fetch('/api/seccion/reto21', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = j; } catch (e) { }
        cargado = true; pintar(); pintarTarjetaCrecer();
    }
    // día que toca hoy: uno nuevo cada día desde que empezó (no se adelanta)
    function diaDisponible() {
        if (!d.inicio) return 0;
        const dias = Math.floor((new Date(fecha() + 'T12:00') - new Date(d.inicio + 'T12:00')) / 864e5);
        return Math.min(21, dias + 1);
    }
    const hechos = () => Object.keys(d.hechos).length;
    function siguiente() { for (let i = 1; i <= 21; i++) if (!d.hechos[i]) return i; return 22; }

    function pintar() {
        const c = $('r21Cuerpo'); if (!c || !cargado) return;
        if (!d.inicio) {
            c.innerHTML = `
              <div class="r21-intro">
                <div class="r21-intro-flor">${window.jardinFlor ? jardinFlor(0.9, 0) : '🌸'}</div>
                <h2>21 días para elegirte</h2>
                <p>Una tarea pequeña cada día, unos minutos nada más. Tres semanas para conocerte, valorarte y descubrir tu poder.</p>
                <div class="r21-semanas-intro">${SEMANAS.map((s, i) => `<div><span>${s[0]}</span><b>Semana ${i + 1}</b><small>${s[1]}</small></div>`).join('')}</div>
                <button type="button" class="ef-btn" onclick="r21Empezar()">🌸 Empezar mi reto hoy</button>
              </div>`;
            return;
        }
        const disp = diaDisponible(), n = hechos(), sig = siguiente();
        if (verDia == null) verDia = Math.min(sig, disp, 21);
        const C = 2 * Math.PI * 44;
        let camino = '';
        SEMANAS.forEach((s, w) => {
            camino += `<div class="r21-semana"><p>${s[0]} Semana ${w + 1} · ${s[1]}</p><div class="r21-puntos">`;
            for (let i = w * 7 + 1; i <= w * 7 + 7; i++) {
                const est = d.hechos[i] ? 'hecho' : i <= disp ? 'abierto' : 'cerrado';
                camino += `<button type="button" class="r21-punto ${est}${i === verDia ? ' sel' : ''}" onclick="r21Ver(${i})" ${est === 'cerrado' ? 'aria-disabled="true"' : ''}>${d.hechos[i] ? '🌸' : est === 'cerrado' ? '🔒' : i}</button>`;
            }
            camino += '</div></div>';
        });
        c.innerHTML = `
          <div class="r21-progreso">
            <div class="pd-anillo r21-anillo"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="pd-anillo-fondo"/><circle cx="50" cy="50" r="44" class="pd-anillo-prog" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - n / 21)}"/></svg><span><b>${n}</b><small>de 21</small></span></div>
            <div><small>${n >= 21 ? '¡Reto completado!' : `Día ${Math.min(disp, 21)} de tu reto`}</small><b>${n >= 21 ? 'Floreciste 🌸' : n === 0 ? 'Empieza hoy' : `${21 - n} ${21 - n === 1 ? 'día' : 'días'} para florecer`}</b>
            <p>${n >= 21 ? 'Descarga tu certificado y compártelo.' : sig <= disp ? 'Tu tarea de hoy te está esperando.' : 'Ya hiciste la de hoy. Mañana se abre la siguiente.'}</p></div>
          </div>
          ${n >= 21 ? `<button type="button" class="ef-btn r21-cert-btn" onclick="r21Certificado()">🏅 Mi certificado</button>` : ''}
          <div class="r21-dia" id="r21Dia"></div>
          <div class="ae-caja r21-camino">${camino}</div>
          <button type="button" class="ae-link r21-reiniciar" onclick="r21Reiniciar(this)">Empezar el reto de nuevo</button>`;
        pintarDia();
    }
    function pintarDia() {
        const c = $('r21Dia'); if (!c) return;
        const i = verDia, dia = DIAS[i - 1]; if (!dia) { c.innerHTML = ''; return; }
        const [tit, ens, que, acc] = dia, hecho = !!d.hechos[i], semana = SEMANAS[Math.floor((i - 1) / 7)];
        c.innerHTML = `
          <div class="r21-dia-cab"><span>Día ${i} · ${semana[0]} ${semana[1]}</span>${hecho ? '<em>✓ Hecho</em>' : ''}</div>
          <h3>${tit}</h3>
          <p class="r21-ens">${ens}</p>
          <div class="r21-que"><b>Tu tarea:</b> ${que}</div>
          ${acc.escribir ? `<textarea id="r21Txt" class="vb-campo r21-txt" rows="4" maxlength="1200" placeholder="${esc(acc.escribir)}">${esc(d.textos[i] || '')}</textarea>`
            : `<button type="button" class="ae-btn-sec r21-ir" onclick="r21Ir(${i})">${acc.btn} ›</button>`}
          ${hecho ? (acc.escribir ? `<button type="button" class="ae-link" onclick="r21Guardar(${i})">Guardar cambios</button>` : '')
            : `<button type="button" class="ef-btn" onclick="r21Hecho(${i})">✓ Lo hice</button>`}`;
    }
    window.r21Ver = function (i) {
        if (i > diaDisponible()) { aviso(`El día ${i} se abre ${i - diaDisponible() === 1 ? 'mañana' : `en ${i - diaDisponible()} días`} 🌙`); return; }
        verDia = i; pintar(); $('r21Dia')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    window.r21Empezar = function () {
        d = { v: 1, inicio: fecha(), hechos: {}, textos: {} }; verDia = 1; guardar(); pintar();
        aviso('¡Empezó tu camino! 🌸');
    };
    window.r21Ir = function (i) {
        const acc = DIAS[i - 1][3];
        if (acc.ir === 'mi-año' && typeof verificarAccesoPremium === 'function') return verificarAccesoPremium('mi-año');
        mostrarSeccion(acc.ir);
        if (acc.fn) setTimeout(() => { try { (new Function(acc.fn))(); } catch (e) { } }, 1100);
        aviso('Cuando termines, vuelve al reto y toca «Lo hice» 🌸');
    };
    window.r21Guardar = function (i) { const t = $('r21Txt'); if (t) { d.textos[i] = t.value.trim(); guardar(); aviso('Guardado 💗'); } };
    window.r21Hecho = function (i) {
        const acc = DIAS[i - 1][3], t = $('r21Txt');
        if (acc.escribir) { const v = (t?.value || '').trim(); if (v.length < 3) { t.focus(); aviso('Escribe unas palabras primero 💗'); return; } d.textos[i] = v; }
        const primeroHoy = !Object.values(d.hechos).includes(fecha());
        d.hechos[i] = fecha();
        if (primeroHoy && typeof window.jardinRegar === 'function') window.jardinRegar('reto21');
        guardar(); chispas($('r21Dia'));
        const n = hechos();
        aviso(n >= 21 ? '¡Completaste los 21 días! 🏅' : n % 7 === 0 ? `¡Terminaste la semana ${n / 7}! 🌷` : `¡Día ${i} listo! 🌸`);
        verDia = Math.min(siguiente(), diaDisponible(), 21); pintar();
    };
    window.r21Reiniciar = function (b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Se borra tu avance. Toca otra vez'; return; }
        d = { v: 1, inicio: null, hechos: {}, textos: {} }; verDia = null; guardar(); pintar();
    };
    window.r21Certificado = async function () {
        let nombre = ''; try { nombre = JSON.parse(localStorage.getItem('usuario') || '{}').nombre || ''; } catch (e) { }
        try { await Promise.all([document.fonts.load('600 60px Lora'), document.fonts.load('120px "Great Vibes"')]); } catch (e) { }
        const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
        const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFF6F0'); g.addColorStop(.55, '#FCE3EC'); g.addColorStop(1, '#EBD5EE'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.strokeStyle = '#C39A3B'; x.lineWidth = 6; x.strokeRect(50, 50, W - 100, H - 100); x.lineWidth = 2; x.strokeRect(70, 70, W - 140, H - 140);
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '110px serif'; x.fillText('🌸', W / 2, 250);
        x.fillStyle = '#C39A3B'; x.font = '600 34px system-ui, sans-serif'; x.fillText('C E R T I F I C A D O', W / 2, 390);
        x.fillStyle = '#5E3A57'; x.font = '600 52px Lora, Georgia, serif'; x.fillText('Reto de 21 días', W / 2, 470); x.fillText('de amor propio', W / 2, 540);
        x.fillStyle = '#8F7D84'; x.font = '36px Lora, Georgia, serif'; x.fillText('completado con amor por', W / 2, 650);
        x.fillStyle = '#8B4789'; x.font = '130px "Great Vibes", cursive'; x.fillText(nombre || 'una mujer valiente', W / 2, 780, W - 200);
        x.fillStyle = '#6E5A64'; x.font = 'italic 36px Lora, Georgia, serif';
        x.fillText('21 días eligiéndome, conociéndome,', W / 2, 920); x.fillText('valorándome y descubriendo mi poder.', W / 2, 970);
        x.fillStyle = '#A893A0'; x.font = '30px system-ui, sans-serif'; x.fillText(new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, 1060);
        x.fillStyle = '#8B4789'; x.font = '80px "Great Vibes", cursive'; x.fillText('Nació la Reina', W / 2, 1170);
        x.fillStyle = '#A893A0'; x.font = '600 26px system-ui, sans-serif'; x.fillText('@ELLAFLORECEAPP', W / 2, 1235);
        const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.93)); const f = new File([blob], 'certificado-21-dias-ella-florece.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
        const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    };

    // tarjeta en Crecer
    function pintarTarjetaCrecer() {
        const c = $('r21Tarjeta'); if (!c) return;
        const n = hechos(), disp = diaDisponible(), pend = d.inicio && siguiente() <= disp && n < 21;
        c.innerHTML = `<button type="button" class="r21-tarjeta${pend ? ' pendiente' : ''}" onclick="mostrarSeccion('reto21')">
            <span class="r21-t-ico">🌸</span>
            <span class="r21-t-txt"><b>Reto de 21 días</b><small>${!d.inicio ? 'Florece en 21 días · empieza hoy' : n >= 21 ? '¡Completado! Mira tu certificado' : pend ? `Tu tarea del día ${siguiente()} te espera` : `${n} de 21 · mañana sigue`}</small></span>
            ${d.inicio ? `<span class="r21-t-barra"><i style="width:${n / 21 * 100}%"></i></span>` : ''}
            <i class="r21-t-flecha">›</i></button>`;
    }
    window.r21Cargar = function () { if (!cargado) cargar(); else pintar(); };
    document.addEventListener('DOMContentLoaded', () => { if ($('r21Tarjeta')) cargar(); });
})();
