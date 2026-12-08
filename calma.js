// ============================================================
// CALMA · respirar, volver al presente, soltar
// y MENSAJES DE APOYO (según cómo te sientes).
// Reemplaza el contenido viejo de #seccion-calma y #seccion-ai-coach.
// ============================================================
(function () {
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const hablar = (t, r) => { if (vozOn && window.ellaHabla) ellaHabla(t, { rapidez: r || 0.85 }); };
    const regar = a => { if (typeof window.jardinRegar === 'function') window.jardinRegar(a); };
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    let vozOn = true;

    // ================= CALMA =================
    const PATRONES = {
        relajante: ['Relajante', '4 · 7 · 8', 'Para dormir y soltar la ansiedad', [['Inhala', 4, 'crece'], ['Sostén', 7, 'quieto'], ['Exhala', 8, 'baja']]],
        caja: ['Equilibrio', '4 · 4 · 4 · 4', 'Para enfocarte y bajar el estrés', [['Inhala', 4, 'crece'], ['Sostén', 4, 'quieto'], ['Exhala', 4, 'baja'], ['Pausa', 4, 'quieto-bajo']]],
        rapida: ['Rápida', '3 · 3 · 3', 'Un respiro en un minuto', [['Inhala', 3, 'crece'], ['Sostén', 3, 'quieto'], ['Exhala', 3, 'baja']]],
    };
    const SENTIDOS = [[5, '👀', 'cosas que puedes ver', 'Mira a tu alrededor despacio. Nómbralas en tu mente o escríbelas.'], [4, '✋', 'cosas que puedes tocar', 'Siente su textura: tu ropa, la silla, tu piel.'], [3, '👂', 'sonidos que puedes oír', 'Cierra los ojos un momento y escucha.'], [2, '🌸', 'olores que puedes notar', 'Si no notas ninguno, recuerda dos olores que te gustan.'], [1, '🍓', 'sabor que puedes sentir', 'O algo rico que te gustaría saborear.']];
    const AF_CALMA = ['Estoy a salvo en este momento', 'Respiro y suelto lo que no puedo controlar', 'No tengo que resolverlo todo hoy', 'Me permito ir despacio', 'La paz empieza en mi respiración', 'Todo pasa, y esto también pasará', 'Merezco descansar sin culpa'];
    let patron = 'relajante', ciclos = 5, resp = null, paso5 = -1, afI = Math.floor(Math.random() * AF_CALMA.length);

    function pintarCalma() {
        const c = $('clmCuerpo'); if (!c) return;
        const p = PATRONES[patron];
        c.innerHTML = `
          <div class="clm-atajos">
            <button type="button" onclick="mostrarSeccion('ritual')"><span>🌅</span><b>Mi ritual diario</b><small>Mañana, pausa y noche</small></button>
            <button type="button" onclick="clmApoyo()"><span>💜</span><b>Mensajes de apoyo</b><small>Según cómo te sientes</small></button>
          </div>

          <div class="clm-card clm-resp" id="clmResp">
            <p class="clm-etq">Respira conmigo</p>
            <div class="clm-patrones">${Object.entries(PATRONES).map(([k, x]) => `<button type="button" class="${k === patron ? 'sel' : ''}" onclick="clmPatron('${k}')"><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>
            <p class="clm-desc">${p[2]}</p>
            <div class="clm-circulo-caja"><div class="clm-halo" id="clmHalo"></div><button type="button" class="clm-circulo" id="clmCirculo" onclick="clmRespirar()"><b id="clmFase">Comenzar</b><small id="clmSeg">${ciclos} respiraciones</small></button></div>
            <div class="clm-opciones">
              <div class="clm-ciclos">${[3, 5, 10].map(n => `<button type="button" class="${n === ciclos ? 'sel' : ''}" onclick="clmCiclos(${n})">${n}</button>`).join('')}<span>respiraciones</span></div>
              ${window.ellaPuedeHablar && ellaPuedeHablar() ? `<button type="button" class="clm-voz" onclick="clmVoz(this)">${vozOn ? '🔊 Con voz' : '🔇 Sin voz'}</button>` : ''}
            </div>
          </div>

          <div class="clm-card clm-tierra" id="clmTierra">
            <p class="clm-etq">Vuelve al presente · 5-4-3-2-1</p>
            <div id="clmTierraCuerpo"></div>
          </div>

          <div class="clm-card clm-soltar">
            <p class="clm-etq">Suelta lo que pesa</p>
            <p class="clm-desc">Escribe lo que te preocupa y déjalo ir. <b>No se guarda en ningún lado</b>: solo se va.</p>
            <div class="clm-papel" id="clmPapel"><textarea id="clmSoltarTxt" rows="4" maxlength="600" placeholder="Hoy me pesa…"></textarea></div>
            <button type="button" class="ef-btn clm-btn-soltar" onclick="clmSoltar()">🍃 Dejar ir</button>
          </div>

          <div class="clm-card clm-af">
            <p class="clm-etq">Para tu paz</p>
            <p class="clm-af-txt" id="clmAf">«${AF_CALMA[afI]}»</p>
            <div class="clm-af-btns">
              ${window.ellaTieneVoz && ellaTieneVoz(AF_CALMA[afI]) ? `<button type="button" onclick="ellaHabla(AF_CALMA_ACTUAL(),{rapidez:.82})">🔊 Escuchar</button>` : ''}
              <button type="button" onclick="clmOtraAf()">🔄 Otra</button>
              <button type="button" onclick="mostrarSeccion('afirmaciones');setTimeout(()=>window.afCat&&afCat('calma'),900)">✨ Más</button>
            </div>
          </div>
          <p class="clm-pie">La calma siempre está dentro de ti. Solo necesitas un momento para encontrarla. 🌿</p>`;
        pintarTierra();
    }
    window.AF_CALMA_ACTUAL = () => AF_CALMA[afI];
    window.clmOtraAf = function () { afI = (afI + 1) % AF_CALMA.length; const e = $('clmAf'); e.classList.remove('pd-aparece'); void e.offsetWidth; e.textContent = `«${AF_CALMA[afI]}»`; e.classList.add('pd-aparece'); };
    window.clmPatron = k => { pararResp(); patron = k; pintarCalma(); };
    window.clmCiclos = n => { pararResp(); ciclos = n; pintarCalma(); };
    window.clmVoz = b => { vozOn = !vozOn; b.textContent = vozOn ? '🔊 Con voz' : '🔇 Sin voz'; if (!vozOn && window.ellaCallar) ellaCallar(); };
    function pararResp() { if (resp) { clearTimeout(resp.t); clearInterval(resp.s); resp = null; } if (window.ellaCallar) ellaCallar(); }
    window.clmRespirar = function () {
        if (resp) { pararResp(); pintarCalma(); return; }
        const fases = PATRONES[patron][3]; let ciclo = 0, f = 0;
        resp = {};
        const circ = $('clmCirculo'), halo = $('clmHalo');
        const fase = () => {
            if (!resp || !$('clmCirculo')) return pararResp();
            if (f >= fases.length) { f = 0; ciclo++; }
            if (ciclo >= ciclos) {
                pararResp(); $('clmFase').textContent = 'Muy bien 🤍'; $('clmSeg').textContent = 'Toca para otra vez';
                circ.className = 'clm-circulo'; halo.className = 'clm-halo'; regar('calma'); aviso('Tu cuerpo te lo agradece 🌿'); return;
            }
            const [nom, seg, cls] = fases[f];
            $('clmFase').textContent = nom; let s = seg; $('clmSeg').textContent = `${s} · ${ciclo + 1} de ${ciclos}`;
            circ.style.transitionDuration = halo.style.transitionDuration = seg + 's';
            circ.className = 'clm-circulo ' + cls; halo.className = 'clm-halo ' + cls;
            if (navigator.vibrate) navigator.vibrate(25);
            hablar(nom, 0.9);
            clearInterval(resp.s); resp.s = setInterval(() => { s--; if (s > 0 && $('clmSeg')) $('clmSeg').textContent = `${s} · ${ciclo + 1} de ${ciclos}`; }, 1000);
            f++; resp.t = setTimeout(fase, seg * 1000);
        };
        fase();
    };
    function pintarTierra() {
        const c = $('clmTierraCuerpo'); if (!c) return;
        if (paso5 < 0) {
            c.innerHTML = `<p class="clm-desc">Cuando la ansiedad sube, tus sentidos te traen de vuelta al aquí y ahora. Te guío paso a paso.</p>
              <div class="clm-numeros">${SENTIDOS.map(s => `<span>${s[1]}<b>${s[0]}</b></span>`).join('')}</div>
              <button type="button" class="ae-btn-sec clm-btn" onclick="clmTierra(0)">Empezar</button>`;
        } else if (paso5 < 5) {
            const [n, ico, que, ayuda] = SENTIDOS[paso5];
            c.innerHTML = `<div class="clm-paso pd-aparece"><span class="clm-paso-n">${n}</span><span class="clm-paso-ico">${ico}</span>
                <p class="clm-paso-que">Nombra <b>${n} ${que}</b></p><p class="clm-desc">${ayuda}</p>
                <input id="clmTierraTxt" class="vb-campo" maxlength="160" placeholder="Escríbelas si quieres (opcional)">
                <div class="clm-puntos">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= paso5 ? 'si' : ''}"></i>`).join('')}</div>
                <button type="button" class="ef-btn clm-btn" onclick="clmTierra(${paso5 + 1})">${paso5 < 4 ? 'Siguiente ›' : 'Terminar'}</button></div>`;
            hablar(`Nombra ${n} ${que}`);
        } else {
            c.innerHTML = `<div class="clm-paso pd-aparece"><span class="clm-paso-ico">🌿</span><p class="clm-paso-que">Estás aquí. Estás a salvo.</p>
                <p class="clm-desc">Respira una vez más, despacio. Volviste a tu cuerpo y al presente.</p>
                <button type="button" class="ae-btn-sec clm-btn" onclick="clmTierra(-1)">Hacerlo otra vez</button></div>`;
            hablar('Estás aquí. Estás a salvo. Respira una vez más, despacio.');
        }
    }
    window.clmTierra = function (n) { const fin = paso5 === 4 && n === 5; paso5 = n; pintarTierra(); if (fin) { regar('calma'); aviso('Bien hecho 🌿'); } };
    window.clmSoltar = function () {
        const t = $('clmSoltarTxt'), v = (t.value || '').trim(); if (!v) { t.focus(); return; }
        const papel = $('clmPapel'), r = papel.getBoundingClientRect();
        // las palabras se vuelven hojitas que se van volando
        v.split(/\s+/).slice(0, 40).forEach((w, i) => {
            const s = document.createElement('span'); s.className = 'clm-hoja-vuela'; s.textContent = i % 3 === 0 ? '🍃' : w;
            s.style.left = (r.left + 20 + Math.random() * (r.width - 60)) + 'px'; s.style.top = (r.top + 20 + Math.random() * (r.height - 40)) + 'px';
            s.style.setProperty('--dx', (80 + Math.random() * 160) + 'px'); s.style.setProperty('--dy', (-120 - Math.random() * 160) + 'px'); s.style.animationDelay = (i * 0.04) + 's';
            document.body.appendChild(s); setTimeout(() => s.remove(), 2400);
        });
        t.value = ''; papel.classList.add('clm-vacio'); setTimeout(() => papel.classList.remove('clm-vacio'), 1500);
        setTimeout(() => aviso('Lo soltaste. Ya no tienes que cargarlo sola 🍃'), 700);
        hablar('Lo soltaste. Respira. Ya no tienes que cargarlo sola.');
    };

    // ================= MENSAJES DE APOYO =================
    // [emoji, cómo me siento, [mensajes], práctica, {ir, fn, btn}]
    const SIENTO = {
        triste: ['💧', 'Triste', ['Está bien estar triste. No tienes que esconderlo ni arreglarlo ya. La tristeza también es una forma de amor: te dice que algo te importa. Date permiso de sentirla, con ternura.', 'Hoy no tienes que ser fuerte. Puedes llorar, descansar y abrazarte. Los días grises también pasan, y tú sigues aquí, con todo tu valor intacto.', 'Pon una mano en tu corazón. Dile: «estoy contigo». No estás sola en esto. Mañana la luz se va a ver distinta.'], 'Pon una mano en el pecho, respira lento tres veces y dite: «estoy aquí para mí».', { ir: 'amor-propio', fn: 'apPausa()', btn: '🤍 Hacer una pausa de amor' }],
        ansiosa: ['🌪️', 'Ansiosa', ['Lo que sientes es incómodo, pero no es peligroso. Tu cuerpo quiere protegerte. Respira conmigo: inhala contando cuatro, suelta contando ocho. Estás a salvo en este momento.', 'Tu mente está corriendo hacia el futuro. Tráela de vuelta: siente tus pies en el suelo, mira algo cerca de ti. Ahora mismo, en este segundo, estás bien.', 'No tienes que resolverlo todo hoy. Elige solo el siguiente pasito, el más pequeño. Lo demás puede esperar.'], 'Haz cinco respiraciones lentas, soltando el aire más largo de lo que lo tomas.', { ir: 'calma', fn: "document.getElementById('clmResp')?.scrollIntoView({behavior:'smooth'})", btn: '🌬️ Respirar conmigo' }],
        sola: ['🫂', 'Sola', ['Sentirte sola duele, y no significa que estés fallando. Significa que necesitas conexión, y eso es muy humano. Tú también mereces compañía y cariño.', 'Hoy puedes ser tu propia compañía bonita: prepárate algo rico, pon música que te guste, háblate con cariño. Y si puedes, escríbele a alguien que te quiere.', 'Aunque ahora no lo sientas, hay personas a las que les importas. Y yo estoy aquí, recordándote que vales mucho.'], 'Escríbele hoy a una persona que te quiere, aunque sea un «hola, me acordé de ti».', { ir: 'amor-propio', btn: '🎀 Regalarme un mimo' }],
        insegura: ['🪞', 'Insegura', ['Las dudas no dicen la verdad sobre ti. Recuerda todo lo que ya has superado. Esa mujer sigue aquí, más fuerte y más sabia.', 'No necesitas ser perfecta para ser valiosa. Tu valor no depende de lo que otros opinen ni de lo que hagas hoy. Ya eres suficiente.', 'Deja de compararte. Estás viendo el final de otras historias mientras escribes la mitad de la tuya. Tu historia va bien.'], 'Escribe una cosa difícil que superaste. Es una prueba de lo que eres capaz.', { ir: 'autoestima', fn: "aeHoja('prueba')", btn: '📜 Ver mis pruebas' }],
        cansada: ['😮‍💨', 'Cansada', ['Descansar no es rendirse; es cuidarte. No tienes que ganarte el descanso. Ya hiciste suficiente por hoy.', 'Tu cuerpo te está pidiendo una pausa. Escúchalo con cariño. Lo que no se haga hoy puede esperar a mañana.', 'Baja el ritmo. Suelta los hombros, afloja la mandíbula, respira. Eres una persona, no una máquina.'], 'Date diez minutos sin pantallas: acuéstate, cierra los ojos y solo respira.', { ir: 'ritual', btn: '🌙 Cerrar mi día con calma' }],
        enojada: ['🔥', 'Enojada', ['Tu enojo es válido. Muchas veces aparece cuando se cruzó un límite. No lo juzgues: escúchalo, ¿qué te está queriendo decir?', 'Antes de responder, dale espacio a tu cuerpo. Respira, camina un poco o escribe lo que sientes. Cuando baje la ola, vas a ver más claro.', 'Puedes sentir enojo y aun así elegir cómo actuar. Tú tienes el poder. Cuídate primero.'], 'Escribe todo lo que sientes, sin filtro, y después suéltalo en «Suelta lo que pesa».', { ir: 'empoderamiento', fn: "pdHoja('limites')", btn: '🛡️ Revisar mis límites' }],
        abrumada: ['🌊', 'Abrumada', ['Cuando todo se junta, se siente imposible. Vamos por partes: elige una sola cosa, la más pequeña, y haz solo esa.', 'No tienes que cargarlo todo sola. ¿Hay algo que puedas soltar, posponer o pedirle a alguien? Pedir ayuda también es fuerza.', 'Respira. Lo urgente no siempre es lo importante. Tú eres lo importante.'], 'Escribe todo lo pendiente en una lista y marca solo UNA cosa para hoy.', { ir: 'calma', fn: "document.getElementById('clmTierra')?.scrollIntoView({behavior:'smooth'})", btn: '🌿 Volver al presente' }],
        miedo: ['🌙', 'Con miedo', ['El miedo no significa que no puedas; significa que esto te importa. Puedes hacerlo con miedo. Paso a paso.', 'Imagina cómo te vas a sentir del otro lado, cuando ya lo hayas hecho. Esa paz te está esperando.', 'Ya has hecho cosas difíciles antes. La misma fuerza que te trajo hasta aquí te va a llevar más lejos.'], 'Haz un minuto de postura de poder: derecha, hombros atrás, manos en la cintura.', { ir: 'empoderamiento', fn: "pdHoja('pose')", btn: '🦋 Postura de poder' }],
        desmotivada: ['🥀', 'Desmotivada', ['No tienes que tener ganas para empezar. A veces la motivación llega después del primer paso. Haz algo pequeño, solo cinco minutos.', 'Recuerda por qué empezaste. Ese sueño sigue siendo tuyo, aunque hoy se vea lejos.', 'Los días lentos también cuentan. Florecer no es una carrera. Sigue a tu ritmo.'], 'Elige una tarea de cinco minutos y hazla ahora. Solo esa.', { ir: 'crecimiento', btn: '🎯 Ver mis metas' }],
        feliz: ['☀️', 'Feliz', ['¡Qué bonito! Disfruta este momento, te lo mereces. Guárdalo en tu corazón para los días grises.', 'Tu alegría también es poderosa. Compártela, celébrala y date las gracias por lo que construiste.', 'Hoy brillas. Toma nota de qué te hizo sentir así, para regalártelo más seguido.'], 'Escribe qué te hizo feliz hoy y celébrate.', { ir: 'amor-propio', btn: '🎉 Celebrarme' }],
    };
    let siento = null, msjI = 0;
    function pintarApoyo() {
        const c = $('apyCuerpo'); if (!c) return;
        if (!siento) {
            c.innerHTML = `
              <p class="apy-preg">¿Cómo te sientes ahora?</p>
              <div class="apy-grid">${Object.entries(SIENTO).map(([k, s]) => `<button type="button" onclick="apySentir('${k}')"><span>${s[0]}</span>${s[1]}</button>`).join('')}</div>
              <p class="apy-nota">Elige lo que más se parezca. No hay respuestas incorrectas. 💜</p>`;
            return;
        }
        const s = SIENTO[siento], txt = s[2][msjI % s[2].length];
        c.innerHTML = `
          <button type="button" class="apy-volver" onclick="apySentir(null)">‹ Cambiar cómo me siento</button>
          <div class="apy-msj pd-aparece">
            <span class="apy-ico">${s[0]}</span>
            <small>Para cuando te sientes ${s[1].toLowerCase()}</small>
            <p>${esc(txt)}</p>
            <div class="apy-btns">
              ${window.ellaTieneVoz && ellaTieneVoz(txt) ? `<button type="button" onclick="apyEscuchar()">🔊 Escuchar</button>` : ''}
              <button type="button" onclick="apyOtro()">🔄 Otro mensaje</button>
            </div>
          </div>
          <div class="apy-practica"><b>Algo pequeño que puedes hacer ahora</b><p>${esc(s[3])}</p>
            <button type="button" class="ae-btn-sec" onclick="apyIr()">${s[4].btn} ›</button></div>
          ${['triste', 'ansiosa', 'sola', 'abrumada'].includes(siento) ? `<p class="apy-ayuda">Si sientes que no puedes más o piensas en hacerte daño, no estás sola: en EE. UU. puedes llamar o escribir al <b>988</b> a cualquier hora. Hablar con alguien de confianza también ayuda.</p>` : ''}`;
    }
    window.apySentir = function (k) { siento = k; msjI = Math.floor(Math.random() * 3); if (window.ellaCallar) ellaCallar(); pintarApoyo(); window.scrollTo({ top: 0, behavior: 'smooth' }); if (k) regar('animo'); };
    window.apyOtro = function () { msjI++; if (window.ellaCallar) ellaCallar(); pintarApoyo(); };
    window.apyEscuchar = function () { const s = SIENTO[siento]; if (window.ellaHabla) ellaHabla(s[2][msjI % s[2].length], { rapidez: 0.85 }); };
    window.apyIr = function () { const a = SIENTO[siento][4]; mostrarSeccion(a.ir); if (a.fn) setTimeout(() => { try { (new Function(a.fn))(); } catch (e) { } }, 1000); };
    window.clmApoyo = function () { if (typeof verificarAccesoPremium === 'function') verificarAccesoPremium('ai-coach'); else mostrarSeccion('ai-coach'); };

    // ---------- montar ----------
    function montar() {
        const sc = $('seccion-calma');
        if (sc && !$('clmCuerpo')) {
            sc.innerHTML = `<div class="pd-pagina clm-pagina"><div class="af-cab"><p class="vb-sup">Tu refugio de paz</p><h1 class="vb-titulo">Calma</h1></div><div id="clmCuerpo"></div></div>`;
            pintarCalma();
        }
        const sa = $('seccion-ai-coach');
        if (sa && !$('apyCuerpo')) {
            sa.innerHTML = `<div class="pd-pagina apy-pagina"><div class="af-cab"><p class="vb-sup">Palabras para tu corazón</p><h1 class="vb-titulo">Mensajes de apoyo</h1></div><div id="apyCuerpo"></div></div>`;
            pintarApoyo();
        }
    }
    document.addEventListener('DOMContentLoaded', montar);
    window.addEventListener('seccion-changed', e => {
        if (e.detail !== 'calma' && e.detail !== 'ai-coach') { pararResp(); return; }
        montar();
        if (e.detail === 'ai-coach') { siento = null; pintarApoyo(); }
    });
})();
