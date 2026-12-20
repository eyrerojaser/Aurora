// ============================================================
// AMOR PROPIO · tratarte con el amor que das a los demás
// Una carta para ti (cada semana le llega una, con voz), corazón de la semana,
// pausa de amor guiada, menú de mimos, «hoy me celebro por…» y cartas «Querida yo».
// Se guarda en /api/seccion/amorpropio.
// ============================================================
(function () {
    const MIMOS = {
        cuerpo: ['🛁', 'Cuerpo', ['Un baño sin prisa', 'Crema con amor', 'Caminar al aire libre', 'Estirarme 5 minutos', 'Tomar agua', 'Dormir temprano', 'Comer algo rico y nutritivo', 'Una siesta']],
        mente: ['📖', 'Mente', ['Leer 10 páginas', 'Apagar el teléfono 1 hora', 'Escribir en mi diario', 'Aprender algo nuevo', 'Ordenar un rincón', 'Respirar 5 minutos']],
        alma: ['🕯️', 'Alma', ['Encender una vela', 'Orar o meditar', 'Escuchar música bonita', 'Mirar el cielo', 'Llamar a alguien que quiero', 'Estar en silencio']],
        placer: ['🍓', 'Placer', ['Una taza de té o café', 'Bailar una canción', 'Arreglarme para mí', 'Un postre sin culpa', 'Comprarme flores', 'Ver algo que me hace reír']],
    };
    const CARTAS = [
        ['Querida yo de hoy', 'Querida yo:\nHoy quiero decirte que '],
        ['A la niña que fui', 'Querida niña:\nSi pudiera abrazarte hoy, te diría que '],
        ['A la mujer que seré', 'Querida yo del futuro:\nEspero que sigas '],
        ['Te pido perdón', 'Querida yo:\nTe pido perdón por las veces que '],
        ['Gracias, cuerpo', 'Querido cuerpo:\nGracias por '],
    ];
    const PAUSA = [
        'Pon una mano sobre tu corazón y siente su calor.',
        'Respira despacio. Toma aire… y suéltalo poco a poco.',
        'Si hoy estás pasando por algo difícil, está bien sentirlo. No tienes que fingir que todo está bien.',
        'No eres la única. A todas nos tocan días así, y también pasan.',
        'Ahora háblate con cariño, como le hablarías a alguien que quieres mucho.',
        'Dite en silencio: estoy aquí para mí. Me cuido. Me quiero.',
        'Respira una vez más. Te mereces tu propio amor.',
    ];
    const CARTAS_PARA_TI = [
        ["Mereces descansar", "🌙", [
            "Querida {n}:",
            "Hoy quiero empezar por algo que casi nadie te dice: mereces descansar.",
            "No cuando termines todo. No cuando la casa esté recogida, los mensajes contestados y todos los demás estén bien. Ahora. Así como estás.",
            "Sé que a veces sientes culpa cuando te sientas un ratito. Como si descansar fuera perder el tiempo. Pero tu cuerpo no es una máquina, y tu corazón tampoco.",
            "Una mujer descansada ama mejor, piensa mejor y se ríe más. Descansar no te quita nada: te devuelve a ti.",
            "Así que hoy, aunque sea por diez minutos, siéntate, respira y no hagas nada. Y si aparece la culpa, dile con cariño: hoy no, hoy me toca a mí.",
            "Con amor, E.R."
        ]],
        ["No tienes que ser perfecta", "🌸", [
            "Querida {n}:",
            "Te escribo para quitarte un peso de encima: no tienes que ser perfecta.",
            "No tienes que tener la casa impecable, el cuerpo de revista ni todas las respuestas. Nadie las tiene, aunque en las redes parezca que sí.",
            "Las personas que te quieren no te quieren por perfecta. Te quieren por tu forma de reír, por cómo cuidas, por cómo estás cuando más se te necesita.",
            "Cada vez que te equivoques, en vez de regañarte, háblate como le hablarías a tu mejor amiga. Ella también se equivoca, y no por eso la quieres menos.",
            "Hoy te doy permiso de hacerlo a medias, de hacerlo a tu manera y de hacerlo con calma. Eso también es hacerlo bien.",
            "Con amor, E.R."
        ]],
        ["Gracias a tu cuerpo", "🤍", [
            "Querida {n}:",
            "Hoy quiero que mires tu cuerpo con otros ojos.",
            "Ese cuerpo que a veces criticas frente al espejo es el mismo que te ha cargado por cada día difícil. El que ha abrazado, el que ha trabajado, el que se ha levantado aunque estaba cansado.",
            "Tus manos han consolado. Tus piernas te han llevado a donde tenías que ir. Tu corazón no ha dejado de latir ni un solo segundo por ti.",
            "No tienes que amar cada parte de tu cuerpo hoy. Pero sí puedes empezar a agradecerle. Pon una mano sobre tu pecho y dile en voz bajita: gracias por todo lo que haces por mí.",
            "Hoy cuídalo un poquito: toma agua, estírate, ponte crema con cariño. Tu cuerpo es tu casa, y merece que lo trates con amor.",
            "Con amor, E.R."
        ]],
        ["Eres suficiente", "👑", [
            "Querida {n}:",
            "Esta carta tiene un solo mensaje, y quiero que te lo creas: eres suficiente.",
            "No tienes que ganarte el derecho a ser querida. No tienes que demostrar nada para merecer respeto, cariño o un lugar en la mesa.",
            "Muchas crecimos pensando que valíamos por lo que hacíamos por los demás. Por lo útiles que éramos. Pero tu valor no depende de cuánto das ni de cuánto produces.",
            "Vales porque existes. Vales en tus días buenos y en tus días grises. Vales cuando lo logras y cuando todavía estás intentándolo.",
            "Hoy, cuando te mires al espejo, quédate un momento y dite: soy suficiente. Al principio puede sonar raro. Con el tiempo, se vuelve verdad.",
            "Con amor, E.R."
        ]],
        ["A la niña que fuiste", "🎀", [
            "Querida {n}:",
            "Hoy quiero que pienses en la niña que fuiste.",
            "Esa niña que soñaba, que se reía por cualquier cosa, que bailaba sin importar quién la miraba. Esa niña sigue viviendo dentro de ti.",
            "Tal vez a ella le tocaron cosas difíciles. Tal vez nadie le dijo lo valiosa que era. Pero hoy tú puedes decírselo.",
            "Cierra los ojos un momento e imagínala. Abrázala. Dile: ya no estás sola. Ahora yo te cuido.",
            "Y hoy, haz algo que a ella le hubiera encantado: un helado, una canción a todo volumen, colorear, jugar. Ella se lo merece, y tú también.",
            "Con amor, E.R."
        ]],
        ["Para tus días grises", "☁️", [
            "Querida {n}:",
            "Esta carta es para los días en que te levantas sin ganas. Para cuando todo pesa un poquito más.",
            "Quiero que sepas que está bien no estar bien. No tienes que fingir una sonrisa ni ser fuerte todo el tiempo.",
            "Los días grises no dicen nada malo de ti. Son como la lluvia: llegan, mojan, y después pasan. Siempre pasan.",
            "Hoy no te exijas tanto. Haz solo lo necesario. Abrígate, toma algo calientito, y si puedes, habla con alguien que te quiera.",
            "Y recuerda: has salido de todos tus días difíciles hasta hoy. De este también vas a salir. Yo creo en ti.",
            "Con amor, E.R."
        ]],
        ["Tus sueños siguen vivos", "✨", [
            "Querida {n}:",
            "¿Te acuerdas de ese sueño que guardaste en un cajón porque no era el momento?",
            "Quiero decirte que tus sueños no tienen fecha de vencimiento. No es tarde. Nunca es tarde para empezar algo que te hace brillar los ojos.",
            "Tal vez la vida te llevó por otros caminos. Tal vez tuviste que poner primero a otros. Eso no fue un error: fue amor. Pero ahora también te toca a ti.",
            "No necesitas el plan completo. Solo el primer pasito. Una llamada, una búsqueda, una hora a la semana para eso que amas.",
            "Hoy saca ese sueño del cajón, aunque sea para mirarlo. Escríbelo. Dilo en voz alta. Lo que se nombra empieza a existir.",
            "Con amor, E.R."
        ]],
        ["Decir que no también es amor", "🌷", [
            "Querida {n}:",
            "Hoy quiero hablarte de una palabra pequeñita que cuesta mucho: no.",
            "Muchas veces decimos que sí cuando por dentro estamos gritando que no. Por no quedar mal. Por no molestar. Por miedo a que nos dejen de querer.",
            "Pero cada sí que das sin ganas es un no que te estás diciendo a ti misma. A tu descanso, a tu paz, a tu tiempo.",
            "Decir que no no te hace mala persona. Te hace una persona que se respeta. Y quien de verdad te quiere va a entenderlo.",
            "Esta semana practica un no pequeñito, con cariño y sin dar mil explicaciones. Vas a ver qué ligera te sientes.",
            "Con amor, E.R."
        ]],
        ["Deja de compararte", "🌻", [
            "Querida {n}:",
            "Hoy te pido algo con todo mi cariño: deja de compararte.",
            "Las redes te enseñan los mejores momentos de las demás: la foto bonita, el viaje, el logro. Pero no te enseñan sus lágrimas, sus dudas ni sus noches difíciles.",
            "Estás comparando tu vida completa con un pedacito de la vida de otra persona. Y eso no es justo contigo.",
            "Las flores no compiten entre ellas. Cada una florece a su tiempo, con su color y su forma. Tú también.",
            "Hoy, cada vez que te descubras comparándote, cambia la pregunta: en vez de qué tiene ella que yo no tengo, pregúntate qué tengo yo que agradecer hoy.",
            "Con amor, E.R."
        ]],
        ["Tu risa", "😊", [
            "Querida {n}:",
            "¿Cuándo fue la última vez que te reíste hasta que te dolió la barriga?",
            "A veces la vida se pone tan seria que se nos olvida reír. Vamos de una responsabilidad a otra, y la alegría se queda esperando en la puerta.",
            "Pero tu risa es medicina. Para ti y para los que te rodean. Cuando te ríes, todo se vuelve un poquito más liviano.",
            "Esta semana busca la risa a propósito. Una película cómica, una amiga que te hace reír, un video tonto, un recuerdo gracioso.",
            "Mereces una vida que no solo se cumpla, sino que también se disfrute. Y la alegría también es una forma de quererte.",
            "Con amor, E.R."
        ]],
        ["Puedes empezar de nuevo", "🌱", [
            "Querida {n}:",
            "Si sientes que te equivocaste, que perdiste tiempo o que el camino se torció, esta carta es para ti.",
            "Puedes empezar de nuevo. Hoy, mañana, el lunes, o a mitad de un martes cualquiera. No necesitas un año nuevo para darte una nueva oportunidad.",
            "Y no empiezas de cero: empiezas con todo lo que aprendiste. Con más sabiduría, con más fuerza, con más claridad de lo que sí quieres y de lo que ya no.",
            "Suelta la culpa de lo que no salió como esperabas. Hiciste lo mejor que pudiste con lo que sabías en ese momento.",
            "Hoy respira hondo y dite: empiezo otra vez, y esta vez me trato con más amor.",
            "Con amor, E.R."
        ]],
        ["Estoy orgullosa de ti", "💖", [
            "Querida {n}:",
            "Hoy solo quiero decirte una cosa: estoy orgullosa de ti.",
            "Por cada día que te levantaste aunque estabas cansada. Por cada vez que elegiste cuidarte. Por seguir aquí, intentándolo, creciendo.",
            "Sé que a veces no ves todo lo que has avanzado. Estás tan cerca de tu propia vida que no notas lo lejos que has llegado.",
            "Mira hacia atrás un momento. Mira a la mujer que eras hace un año. Has aprendido, has soltado, has florecido.",
            "Hoy celébrate. Con algo pequeño o con algo grande, pero celébrate. Te lo has ganado, reina.",
            "Con amor, E.R."
        ]]
    ];
    // 🫂 «Hoy no estoy bien»: un acompañamiento suave para los días difíciles (el panel de voz lee este bloque)
    const HOY_MAL = {
        triste: ['😢', 'Triste', [
            "Está bien estar triste. La tristeza no es debilidad: es tu corazón diciéndote que algo te importa.",
            "No tienes que apurarte a sentirte mejor. Puedes llorar si lo necesitas. Las lágrimas también limpian.",
            "Esta tristeza no es para siempre. Hoy solo te pido que seas muy suave contigo."
        ], ['Abrazarte fuerte por un minuto', 'Tomar algo calientito', 'Envolverte en una cobija', 'Escuchar una canción que te consuele']],
        cansada: ['😮‍💨', 'Cansada', [
            "Estás cansada porque has dado mucho. Eso dice mucho de tu corazón.",
            "Hoy no tienes que poder con todo. Lo que no se haga hoy, puede esperar.",
            "Descansar no es rendirse. Es recargarte para seguir. Tu cuerpo te lo está pidiendo, y mereces escucharlo."
        ], ['Acostarte 20 minutos sin culpa', 'Dejar algo para mañana', 'Tomar agua y estirarte', 'Pedir ayuda con una tarea']],
        ansiosa: ['😰', 'Ansiosa', [
            "Lo que sientes es incómodo, pero no es peligroso. Va a pasar, como pasan las olas.",
            "Tu mente está corriendo hacia el futuro. Vamos a traerla de vuelta al ahora: aquí, en este momento, estás a salvo.",
            "No tienes que resolverlo todo hoy. Solo el siguiente pasito pequeño."
        ], ['Mojarte la cara con agua fresca', 'Salir a caminar 10 minutos', 'Escribir lo que te preocupa y soltarlo', 'Poner tus pies descalzos en el piso']],
        sola: ['🥺', 'Sola', [
            "Sentirte sola duele, y quiero que sepas que no eres la única que se siente así.",
            "Aunque hoy no lo parezca, hay personas a las que les importas. Y tú también te tienes a ti.",
            "Hoy acompáñate con cariño, como acompañarías a una amiga que quieres mucho."
        ], ['Escribirle a alguien que quieres', 'Llamar a una amiga o a tu mamá', 'Salir a un lugar con gente', 'Escribirte una carta en «Querida yo»']],
        enojada: ['😤', 'Enojada', [
            "Tu enojo es válido. Muchas veces nos avisa que alguien cruzó un límite que es importante para ti.",
            "No tienes que tragártelo ni explotar. Puedes sentirlo, respirarlo y decidir con calma qué hacer con él.",
            "Mereces que te respeten. Y también mereces paz. Las dos cosas pueden ir juntas."
        ], ['Mover el cuerpo o caminar rápido', 'Escribir todo lo que sientes, sin filtro', 'Darte un baño largo', 'Esperar antes de contestar']],
        abrumada: ['🌪️', 'Abrumada', [
            "Tienes demasiadas cosas encima, y es normal sentirte así. No es que no puedas: es que es mucho.",
            "Vamos a soltar un poco del peso. No todo es urgente, y no todo te toca a ti.",
            "Escoge una sola cosa, la más pequeña, y empieza por ahí. Lo demás puede esperar."
        ], ['Hacer una lista y tachar una cosa', 'Delegar o pedir ayuda', 'Apagar el teléfono 30 minutos', 'Ordenar un solo rincón']],
    };
    const HOY_MAL_TXT = [
        "Estoy aquí contigo.",
        "No tienes que explicar nada. Solo vamos a cuidarte un ratito.",
        "Vamos a respirar juntas.",
        "Hoy, un pequeño mimo para ti:",
        "Gracias por cuidarte hoy. Aunque el día pese, no estás sola."
    ];
    // 🪞 «Mírate con amor»: frases para decirse mirándose a los ojos (una tanda distinta cada día)
    const ESPEJO_AMOR = [
        ["Soy suficiente, tal como soy.", "Me miro con cariño, no con juicio.", "Mi cuerpo es mi casa, y lo cuido.", "Merezco amor, empezando por el mío.", "Hoy me elijo a mí."],
        ["Estoy orgullosa de la mujer que soy.", "Mis ojos han visto mucho, y siguen brillando.", "No tengo que ser perfecta para ser valiosa.", "Me perdono y me abrazo.", "Soy una reina, y no lo olvido."],
        ["Me quiero en mis días buenos y en los difíciles.", "Mi sonrisa es bonita porque es mía.", "Soy fuerte, aunque a veces me canse.", "Me trato como trato a quien más amo.", "Hoy florezco un poquito más."],
    ];
    let d = { v: 1, mimos: {}, propios: [], celebro: [], cartas: [], pausas: 0, migrado: 0, ti: null };
    let cargado = false, tG = null, pausaT = null, pausando = false;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fecha = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const hoy = () => fecha();
    const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const bonita = f => { if (!f) return ''; const [a, m, dd] = f.split('-').map(Number); return new Date(a, m - 1, dd).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); };
    const regar = () => { if (typeof window.jardinRegar === 'function') window.jardinRegar('amor'); };
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function corazones(el) {
        const r = (el || document.body).getBoundingClientRect();
        for (let i = 0; i < 12; i++) {
            const s = document.createElement('span'); s.className = 'pd-chispa'; s.textContent = ['💗', '💕', '🌸', '💖'][i % 4];
            const ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, dist = 60 + Math.random() * 90;
            s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
            s.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
            document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
        }
    }
    function guardar() {
        try { localStorage.setItem('amorPropioDatos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tG);
        tG = setTimeout(() => fetch('/api/seccion/amorpropio', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { }), 700);
    }
    function isoDe(t) { const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : hoy(); }
    function migrar() {
        if (d.migrado) return false;
        try {
            const r = JSON.parse(localStorage.getItem('reflexionesAmorPropio') || '{}');
            if (r.carta && r.carta.contenido) d.cartas.push({ id: nid(), titulo: 'Querida yo', t: r.carta.contenido.slice(0, 3000), f: isoDe(r.carta.fecha) });
            if (r.amor && r.amor.contenido) d.celebro.push({ id: nid(), t: 'Amo de mí: ' + r.amor.contenido.replace(/\s+/g, ' ').slice(0, 180), f: isoDe(r.amor.fecha) });
            JSON.parse(localStorage.getItem('misVictorias') || '[]').slice(-40).forEach(v => d.celebro.push({ id: nid(), t: String(v.texto || v.victoria || '').slice(0, 180), f: isoDe(v.fecha) }));
            d.celebro = d.celebro.filter(c => c.t.trim());
        } catch (e) { }
        d.migrado = 1; return true;
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('amorPropioDatos') || 'null'); if (l && l.v) d = Object.assign(d, l); } catch (e) { }
        try { const r = await fetch('/api/seccion/amorpropio', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = Object.assign({ v: 1, mimos: {}, propios: [], celebro: [], cartas: [], pausas: 0, migrado: 1 }, j); } catch (e) { }
        cargado = true; if (migrar()) guardar(); pintar();
    }

    // ---------- corazón de la semana ----------
    function semana() {
        const dias = []; for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); dias.push(fecha(x)); }
        return dias;
    }
    function actos(f) { return (d.mimos[f] || []).length + d.celebro.filter(c => c.f === f).length; }
    function pintarCorazon() {
        const dias = semana();
        const conAmor = dias.filter(f => actos(f) > 0).length;
        const nivel = conAmor / 7;
        const y = 92 - nivel * 78;
        const L = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
        $('apCorazon').innerHTML = `
            <div class="ap-corazon-fila">
              <svg viewBox="0 0 100 100" class="ap-corazon" aria-hidden="true">
                <defs><clipPath id="apClip"><path d="M50 88 C20 68 6 52 6 33 C6 19 17 9 30 9 C39 9 46 14 50 21 C54 14 61 9 70 9 C83 9 94 19 94 33 C94 52 80 68 50 88 Z"/></clipPath>
                <linearGradient id="apGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F28DB2"/><stop offset="1" stop-color="#C2577E"/></linearGradient></defs>
                <path d="M50 88 C20 68 6 52 6 33 C6 19 17 9 30 9 C39 9 46 14 50 21 C54 14 61 9 70 9 C83 9 94 19 94 33 C94 52 80 68 50 88 Z" fill="#FFFFFF" stroke="#F1C6D7" stroke-width="3"/>
                <g clip-path="url(#apClip)"><path class="ap-agua" d="M-10 ${y} Q 15 ${y - 5} 40 ${y} T 90 ${y} T 140 ${y} V 110 H -10 Z" fill="url(#apGrad)"/></g>
                <path d="M30 22 Q22 26 22 36" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>
              </svg>
              <div class="ap-corazon-info">
                <small>Esta semana</small>
                <b>${conAmor} de 7 días</b>
                <p>${conAmor === 0 ? 'Regálate un mimo hoy y mira cómo se llena tu corazón.' : conAmor < 4 ? 'Vas bien. Cada gesto de cariño contigo cuenta.' : conAmor < 7 ? '¡Qué bonito te estás cuidando!' : '¡Corazón lleno! Así se ama una mujer.'}</p>
              </div>
            </div>
            <div class="ap-dias">${dias.map(f => { const x = new Date(f + 'T12:00'); return `<span class="${actos(f) ? 'si' : ''}${f === hoy() ? ' hoy' : ''}"><i>${actos(f) ? '💗' : '♡'}</i>${L[x.getDay()]}</span>`; }).join('')}</div>`;
    }

    // ---------- pausa de amor ----------
    function pintarPausa() {
        $('apPausa').innerHTML = `
            <div class="ap-pausa-cab"><span class="ap-etq">Pausa de amor</span><small>1 minuto · para cuando te duele algo</small></div>
            <div class="ap-pausa-centro">
              <button type="button" class="ap-respira${pausando ? ' activa' : ''}" onclick="apPausa()" aria-label="${pausando ? 'Detener' : 'Empezar'}"><span>${pausando ? '■' : '🤍'}</span></button>
              <p class="ap-pausa-txt" id="apPausaTxt">${pausando ? '' : 'Toca el corazón y déjate guiar. Ponte cómoda y, si quieres, cierra los ojos.'}</p>
            </div>
            ${d.pausas ? `<p class="ap-pausa-cuenta">Te has regalado ${d.pausas} ${d.pausas === 1 ? 'pausa' : 'pausas'} de amor</p>` : ''}`;
    }
    window.apPausa = function () {
        if (pausando) { pausando = false; clearTimeout(pausaT); window.ellaCallar && ellaCallar(); pintarPausa(); return; }
        pausando = true; pintarPausa();
        let i = 0;
        const paso = () => {
            if (!pausando) return;
            if (i >= PAUSA.length) {
                pausando = false; d.pausas = (d.pausas || 0) + 1;
                const f = hoy(); d.mimos[f] = d.mimos[f] || []; if (!d.mimos[f].includes('Pausa de amor')) { d.mimos[f].push('Pausa de amor'); regar(); }
                guardar(); pintarPausa(); pintarCorazon(); corazones($('apPausa')); aviso('Gracias por darte este momento 💗'); return;
            }
            const t = $('apPausaTxt'); if (t) { t.classList.remove('pd-aparece'); void t.offsetWidth; t.textContent = PAUSA[i]; t.classList.add('pd-aparece'); }
            const sig = () => { i++; pausaT = setTimeout(paso, 2600); };
            if (window.ellaHabla) ellaHabla(PAUSA[i], { rapidez: 0.82, alTerminar: ok => ok === false ? (pausaT = setTimeout(() => { i++; paso(); }, 7000)) : sig() });
            else pausaT = setTimeout(() => { i++; paso(); }, 8000);
        };
        paso();
    };

    // ---------- menú de mimos ----------
    let cat = 'cuerpo';
    function pintarMimos() {
        const hechos = d.mimos[hoy()] || [];
        const lista = [...MIMOS[cat][2], ...d.propios.filter(p => p.c === cat).map(p => p.t)];
        $('apMimos').innerHTML = `
            <p class="ae-intro">Elige algo bonito para ti hoy. Cuando lo hagas, márcalo y tu corazón se llena.</p>
            <div class="ap-cats">${Object.entries(MIMOS).map(([k, c]) => `<button type="button" class="${k === cat ? 'sel' : ''}" onclick="apCat('${k}')">${c[0]} ${c[1]}</button>`).join('')}</div>
            <div class="ap-mimos">${lista.map(m => `<button type="button" class="ap-mimo${hechos.includes(m) ? ' hecho' : ''}" onclick="apMimo(this)" data-m="${esc(m)}"><span>${hechos.includes(m) ? '💗' : '♡'}</span>${esc(m)}</button>`).join('')}
              <button type="button" class="ap-mimo ap-mimo-nuevo" onclick="apNuevoMimo()"><span>＋</span>Otro mimo</button></div>
            ${hechos.length ? `<p class="ap-hoy">Hoy te regalaste: <b>${hechos.map(esc).join(' · ')}</b></p>` : ''}`;
    }
    window.apCat = k => { cat = k; pintarMimos(); };
    window.apMimo = function (b) {
        const m = b.dataset.m, f = hoy(); d.mimos[f] = d.mimos[f] || [];
        if (d.mimos[f].includes(m)) d.mimos[f] = d.mimos[f].filter(x => x !== m);
        else { const primero = !actos(f); d.mimos[f].push(m); if (primero) regar(); corazones(b); }
        Object.keys(d.mimos).sort().slice(0, -90).forEach(k => delete d.mimos[k]);
        guardar(); pintarMimos(); pintarCorazon();
    };
    window.apNuevoMimo = function () {
        abrir(`<h2>Otro mimo para ti</h2><p class="vb-ayuda-h">¿Qué te hace sentir querida? Se quedará en tu menú de ${MIMOS[cat][1].toLowerCase()}.</p>
          <input id="apMimoTxt" class="vb-campo" maxlength="40" placeholder="Ej.: Pintarme las uñas">
          <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="apCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="apGuardarMimo()">Agregar</button></div>`);
        setTimeout(() => $('apMimoTxt')?.focus(), 250);
    };
    window.apGuardarMimo = function () { const t = ($('apMimoTxt').value || '').trim(); if (!t) return; d.propios.push({ c: cat, t }); guardar(); apCerrar(); };

    // ---------- hoy me celebro ----------
    function pintarCelebro() {
        const ult = d.celebro.slice(-5).reverse();
        const yaHoy = d.celebro.some(c => c.f === hoy());
        $('apCelebro').innerHTML = `
            <div class="ap-celebro-in"><input id="apCelTxt" class="vb-campo" maxlength="180" placeholder="${yaHoy ? 'Otra cosa más por la que te celebras…' : 'Hoy me celebro por…'}" onkeydown="if(event.key==='Enter')apCelebrar()"><button type="button" class="ae-btn-pri" onclick="apCelebrar()" aria-label="Celebrar">🎉</button></div>
            <div class="vb-chips ap-ideas">${['…levantarme aunque estaba cansada', '…cuidar de mí', '…pedir ayuda', '…intentarlo'].map(s => `<button type="button" onclick="document.getElementById('apCelTxt').value=this.textContent.slice(1);document.getElementById('apCelTxt').focus()">${s}</button>`).join('')}</div>
            <ul class="ap-celebros">${ult.map(c => `<li><span>🎉</span><p>${esc(c.t)}</p><small>${bonita(c.f)}</small></li>`).join('')}</ul>
            ${d.celebro.length > 5 ? `<button type="button" class="ae-link" onclick="apHoja('celebros')">Ver todas (${d.celebro.length})</button>` : ''}`;
    }
    window.apCelebrar = function () {
        const i = $('apCelTxt'), t = (i.value || '').trim(); if (!t) return i.focus();
        const f = hoy(), primero = !actos(f);
        d.celebro.push({ id: nid(), t, f }); d.celebro = d.celebro.slice(-200);
        if (primero) regar(); guardar(); corazones(i); pintarCelebro(); pintarCorazon();
        aviso('¡Celebrada! Te lo mereces 🎉');
    };

    // ---------- cartas ----------
    function pintarCartas() {
        $('apCartas').innerHTML = `
            <p class="ae-intro">Escríbete como le escribirías a alguien que amas profundamente. Puedes leértelas o escucharlas cuando las necesites.</p>
            <div class="ap-sobres">${d.cartas.slice().reverse().map(c => `<button type="button" class="ap-sobre" onclick="apLeer('${c.id}')"><span>💌</span><b>${esc(c.titulo)}</b><small>${bonita(c.f)}</small></button>`).join('')}
              <button type="button" class="ap-sobre ap-sobre-nuevo" onclick="apHoja('nueva')"><span>✍️</span><b>Escribir una carta</b></button></div>`;
    }

    function pintar() { if (!$('apCorazon')) return; pintarCartaTi(); pintarHnb(); pintarEvo(); pintarCorazon(); if (!pausando) pintarPausa(); pintarMimos(); pintarCelebro(); pintarCartas(); }



    // ---------- 🪞 mírate con amor (la cámara del frente como espejo) ----------
    function pintarMirate() {
        const c = $('apMirate'); if (!c) return;
        const veces = d.espejo || 0;
        c.innerHTML = `<button type="button" class="mir-btn" onclick="apMirate()">
            <span class="mir-ico">🪞</span><span><b>Mírate con amor</b><small>Un minuto frente a tu reflejo, diciéndote cosas bonitas.${veces ? ` Llevas ${veces} ${veces === 1 ? 'vez' : 'veces'} 💗` : ''}</small></span><i>›</i></button>`;
    }
    const mir = { stream: null, i: -1, set: 0, sesion: 0 };
    function mirParar() {
        mir.sesion++;
        if (mir.stream) { mir.stream.getTracks().forEach(t => t.stop()); mir.stream = null; }
        if (window.ellaCallar) ellaCallar();
    }
    window.apMirate = async function () {
        mirParar();
        const s = mir.sesion;
        mir.set = Math.floor(Date.now() / 864e5) % ESPEJO_AMOR.length; mir.i = -1;
        let v = $('mirVista');
        if (!v) { v = document.createElement('div'); v.id = 'mirVista'; document.body.appendChild(v); }
        v.innerHTML = `
          <button type="button" class="mir-x" onclick="apMirateCerrar()" aria-label="Cerrar">×</button>
          <div class="mir-marco"><video id="mirVideo" playsinline muted autoplay></video><div class="mir-sin" id="mirSin" hidden><span>🪞</span><p>No pude abrir la cámara.<br>Busca un espejo de verdad y hazlo igual: funciona igual de bonito.</p></div></div>
          <div class="mir-abajo" id="mirAbajo">
            <p class="mir-sup">Mírate con amor</p>
            <h2 class="mir-frase pd-aparece">Mírate a los ojos.<br>Respira despacio.</h2>
            <p class="mir-ayuda">Vas a leer 5 frases. Dilas en voz alta (o bajito), mirándote a los ojos.</p>
            <button type="button" class="mir-sig" onclick="apMirateSig()">Empezar</button>
            <p class="mir-priv">🔒 La cámara solo se usa aquí. No se graba ni se guarda nada.</p>
          </div>`;
        v.hidden = false; document.body.classList.add('mt-sin-scroll');
        try {
            const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
            if (s !== mir.sesion) { st.getTracks().forEach(t => t.stop()); return; }
            mir.stream = st; const vid = $('mirVideo'); vid.srcObject = st; vid.play().catch(() => { });
        } catch (e) {
            const sin = $('mirSin'), vid = $('mirVideo'); if (sin) sin.hidden = false; if (vid) vid.hidden = true;
        }
    };
    window.apMirateSig = function () {
        const L = ESPEJO_AMOR[mir.set]; mir.i++;
        const ab = $('mirAbajo'); if (!ab) return;
        if (mir.i < L.length) {
            ab.innerHTML = `
              <p class="mir-sup">Frase ${mir.i + 1} de ${L.length} · dila mirándote a los ojos</p>
              <h2 class="mir-frase pd-aparece">${esc(L[mir.i])}</h2>
              <div class="mir-puntos">${L.map((_, k) => `<i class="${k <= mir.i ? 'on' : ''}"></i>`).join('')}</div>
              <button type="button" class="mir-sig" onclick="apMirateSig()">Lo dije 💗</button>`;
            if (window.ellaHabla && window.ellaTieneVoz && ellaTieneVoz(L[mir.i])) ellaHabla(L[mir.i], { rapidez: 0.88 });
            return;
        }
        // final
        d.espejo = (d.espejo || 0) + 1;
        const f = hoy(); d.mimos[f] = d.mimos[f] || [];
        if (!d.mimos[f].includes('Me miré con amor')) { const antes = actos(f); d.mimos[f].push('Me miré con amor'); if (!antes) regar(); }
        guardar();
        ab.innerHTML = `
          <h2 class="mir-frase pd-aparece">Así se hace, reina 👑</h2>
          <p class="mir-ayuda">Lo que te dices todos los días, poco a poco, te lo empiezas a creer. Vuelve mañana: habrá frases nuevas para ti.</p>
          <button type="button" class="mir-sig" onclick="apMirateCerrar()">Terminar</button>`;
        corazones(ab);
        setTimeout(() => { const a = $('mirAbajo'); if (a) corazones(a); }, 500);
    };
    window.apMirateCerrar = function () {
        mirParar(); const v = $('mirVista'); if (v) { v.hidden = true; v.innerHTML = ''; }
        document.body.classList.remove('mt-sin-scroll'); pintar();
    };


    // ---------- 📸 mi evolución: su álbum privado (las fotos se quedan en su teléfono) ----------
    const EVO_ANIMOS = [['🌸', 'Feliz'], ['🥰', 'Bonita'], ['😌', 'En paz'], ['💪', 'Fuerte'], ['😴', 'Cansada'], ['🌧️', 'Un día difícil']];
    const fotosDB = (() => {
        let db = null;
        const abrirDB = () => db ? Promise.resolve(db) : new Promise((ok, mal) => {
            const r = indexedDB.open('nlr-evolucion', 1);
            r.onupgradeneeded = () => r.result.createObjectStore('fotos');
            r.onsuccess = () => { db = r.result; ok(db); }; r.onerror = () => mal(r.error);
        });
        const tx = (modo, fn) => abrirDB().then(d => new Promise((ok, mal) => { const t = d.transaction('fotos', modo); const st = t.objectStore('fotos'); const r = fn(st); t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error); }));
        return { poner: (id, blob) => tx('readwrite', st => st.put(blob, id)), sacar: id => tx('readonly', st => st.get(id)), quitar: id => tx('readwrite', st => st.delete(id)) };
    })();
    const urlsFoto = {};
    async function urlFoto(id) {
        if (urlsFoto[id]) return urlsFoto[id];
        try { const b = await fotosDB.sacar(id); if (b) return (urlsFoto[id] = URL.createObjectURL(b)); } catch (e) { }
        return null;
    }
    async function achicar(file) {   // la foto se guarda liviana: 1280 px como mucho
        const url = URL.createObjectURL(file);
        try {
            const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = url; });
            const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
            const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            return await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.86));
        } finally { URL.revokeObjectURL(url); }
    }
    const evo = () => { d.evol = d.evol || []; return d.evol; };
    const fechaLarga = f => { const [a, m, dd] = f.split('-').map(Number); return new Date(a, m - 1, dd).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); };
    const mesDe = f => { const [a, m] = f.split('-').map(Number); const t = new Date(a, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };
    async function pintarEvo() {
        const c = $('apEvo'); if (!c) return;
        const l = evo().slice().sort((a, b) => a.f < b.f ? 1 : -1), conFoto = l.filter(x => x.foto).slice(0, 4);
        c.innerHTML = `<button type="button" class="evo-btn" onclick="apEvo()">
            <span class="evo-txt"><small>Mi evolución</small><b>${l.length ? `${l.length} ${l.length === 1 ? 'momento' : 'momentos'} de tu florecer` : 'Tu álbum de florecer'}</b>
              <em>${l.length ? 'Mira cómo vas reconectándote contigo' : 'Tómate una foto el día que te consientas y cuéntale a tu álbum cómo te sientes'}</em></span>
            <span class="evo-mini">${conFoto.length ? conFoto.map(x => `<i data-f="${x.id}"></i>`).join('') : '<i class="vacia">📸</i>'}</span></button>`;
        for (const x of conFoto) { const u = await urlFoto(x.id); const i = c.querySelector(`i[data-f="${x.id}"]`); if (u && i) i.style.backgroundImage = `url(${u})`; }
    }
    function evoVista(html) {
        let v = $('evoVista');
        if (!v) { v = document.createElement('div'); v.id = 'evoVista'; document.body.appendChild(v); }
        v.innerHTML = `<div class="evo-cab"><button type="button" class="evo-volver" onclick="apEvoCerrar()" aria-label="Cerrar">‹</button><b>Mi evolución</b><span></span></div><div class="evo-cuerpo">${html}</div>`;
        v.hidden = false; document.body.classList.add('mt-sin-scroll'); v.scrollTop = 0;
    }
    window.apEvo = async function () {
        const l = evo().slice().sort((a, b) => a.f < b.f ? 1 : -1);
        const meses = {}; l.forEach(x => { (meses[x.f.slice(0, 7)] = meses[x.f.slice(0, 7)] || []).push(x); });
        const fotos = l.filter(x => x.foto);
        evoVista(`
          <p class="evo-intro">Tu álbum privado. Un lugar para verte con amor y recordar cómo te ibas sintiendo, etapa por etapa.</p>
          <label class="evo-nueva"><input type="file" accept="image/*" hidden onchange="apEvoFoto(this)"><span>📸</span><b>Agregar un momento</b><small>Tómate una foto o escógela de tu galería</small></label>
          <button type="button" class="evo-sinfoto" onclick="apEvoNuevo(null)">✍️ Solo escribir cómo me siento hoy</button>
          ${fotos.length >= 2 ? `<button type="button" class="evo-comparar" onclick="apEvoComparar()">✨ Ver mi antes y después</button>` : ''}
          ${l.length ? Object.entries(meses).map(([m, xs]) => `<h3 class="evo-mes">${mesDe(m + '-01')}</h3>
              <div class="evo-grilla">${xs.map(x => `<button type="button" class="evo-item${x.foto ? '' : ' sin'}" onclick="apEvoVer('${x.id}')" data-f="${x.foto ? x.id : ''}">
                ${x.foto ? '' : `<span class="evo-solo">${x.e || '💗'}<small>${esc((x.t || '').slice(0, 60))}</small></span>`}
                <em>${x.e || ''} ${Number(x.f.slice(8))}</em></button>`).join('')}</div>`).join('')
            : '<p class="evo-vacio">Aquí van a ir apareciendo tus momentos. El primero es el más especial 💗</p>'}
          <div class="evo-avisos" id="evoAvisos"></div>
          <p class="evo-priv">🔒 Tus fotos se guardan solo en este teléfono. Nadie más las ve, ni siquiera nosotras.</p>`);
        document.querySelectorAll('#evoVista .evo-item[data-f]').forEach(async b => { const id = b.dataset.f; if (!id) return; const u = await urlFoto(id); if (u) b.style.backgroundImage = `url(${u})`; });
        pintarAvisos();
    };
    let evoBorrador = null;
    window.apEvoFoto = async function (inp) {
        const f = inp.files && inp.files[0]; if (!f) return;
        aviso('Preparando tu foto…');
        try { evoBorrador = await achicar(f); } catch (e) { aviso('No pude abrir esa foto. Prueba con otra.'); return; }
        apEvoNuevo(evoBorrador);
    };
    window.apEvoNuevo = function (blob) {
        evoBorrador = blob || null;
        const prev = blob ? URL.createObjectURL(blob) : '';
        evoVista(`
          ${blob ? `<div class="evo-prev"><img src="${prev}" alt=""></div>` : ''}
          <p class="evo-etq">¿Cómo te sientes hoy?</p>
          <div class="evo-animos" id="evoAnimos">${EVO_ANIMOS.map(([e, n], i) => `<button type="button" data-e="${e}" class="${i === 0 ? 'sel' : ''}" onclick="document.querySelectorAll('#evoAnimos button').forEach(b=>b.classList.remove('sel'));this.classList.add('sel')"><span>${e}</span>${n}</button>`).join('')}</div>
          <textarea id="evoTxt" class="evo-campo" rows="4" maxlength="1200" placeholder="Escríbele a tu álbum… ¿qué hiciste por ti hoy? ¿cómo te ves y cómo te sientes?"></textarea>
          <label class="evo-etq" for="evoFecha">Fecha</label>
          <input id="evoFecha" class="evo-campo" type="date" value="${hoy()}" max="${hoy()}">
          <button type="button" class="evo-guardar" onclick="apEvoGuardar(this)">Guardar en mi evolución 💗</button>
          <button type="button" class="evo-cancelar" onclick="apEvo()">Cancelar</button>`);
    };
    window.apEvoGuardar = async function (b) {
        const sel = document.querySelector('#evoAnimos .sel'), t = ($('evoTxt').value || '').trim(), f = $('evoFecha').value || hoy();
        if (!evoBorrador && !t) { aviso('Escribe aunque sea una frase de cómo te sientes 💗'); return; }
        b.disabled = true;
        const id = nid();
        if (evoBorrador) { try { await fotosDB.poner(id, evoBorrador); } catch (e) { b.disabled = false; aviso('No se pudo guardar la foto en este teléfono.'); return; } }
        evo().push({ id, f, e: sel ? sel.dataset.e : '', t: t.slice(0, 1200), foto: !!evoBorrador });
        if (evo().length > 500) evo().splice(0, evo().length - 500);
        const fh = hoy(); d.mimos[fh] = d.mimos[fh] || [];
        if (!d.mimos[fh].includes('Mi evolución')) { const antes = actos(fh); d.mimos[fh].push('Mi evolución'); if (!antes) regar(); }
        evoBorrador = null; guardar(); aviso('Guardado en tu evolución 💗'); apEvo();
    };
    window.apEvoVer = async function (id) {
        const x = evo().find(y => y.id === id); if (!x) return;
        const u = x.foto ? await urlFoto(id) : null;
        evoVista(`
          ${x.foto ? (u ? `<div class="evo-grande"><img src="${u}" alt=""></div>` : `<div class="evo-falta">📷 Esta foto está guardada en otro teléfono</div>`) : ''}
          <p class="evo-fecha">${x.e || ''} ${fechaLarga(x.f)}</p>
          ${x.t ? `<p class="evo-texto">${esc(x.t).replace(/\n/g, '<br>')}</p>` : ''}
          <button type="button" class="evo-cancelar" onclick="apEvo()">‹ Volver al álbum</button>
          <button type="button" class="evo-borrar" onclick="apEvoBorrar('${id}', this)">🗑 Borrar este momento</button>`);
    };
    window.apEvoBorrar = async function (id, b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Segura? Toca otra vez'; return; }
        d.evol = evo().filter(y => y.id !== id); guardar();
        try { await fotosDB.quitar(id); } catch (e) { }
        if (urlsFoto[id]) { URL.revokeObjectURL(urlsFoto[id]); delete urlsFoto[id]; }
        apEvo();
    };
    window.apEvoComparar = async function (ia, ib) {
        const fotos = evo().filter(x => x.foto).sort((a, b) => a.f < b.f ? -1 : 1);
        const A = fotos.find(x => x.id === ia) || fotos[0], B = fotos.find(x => x.id === ib) || fotos[fotos.length - 1];
        const [ua, ub] = [await urlFoto(A.id), await urlFoto(B.id)];
        const opciones = sel => fotos.map(x => `<option value="${x.id}"${x.id === sel ? ' selected' : ''}>${x.e || ''} ${fechaLarga(x.f)}</option>`).join('');
        const dias = Math.round((new Date(B.f) - new Date(A.f)) / 864e5);
        evoVista(`
          <h2 class="evo-tit">Tu antes y después</h2>
          <p class="evo-intro">${dias > 0 ? `Pasaron <b>${dias} ${dias === 1 ? 'día' : 'días'}</b> entre estas dos fotos. Mira todo lo que has caminado.` : 'Escoge dos momentos para compararlos.'}</p>
          <div class="evo-par">
            <figure><div class="evo-f">${ua ? `<img src="${ua}" alt="">` : '📷'}</div><figcaption><small>Antes</small>
              <select onchange="apEvoComparar(this.value, '${B.id}')">${opciones(A.id)}</select>${A.t ? `<p>${esc(A.t.slice(0, 140))}</p>` : ''}</figcaption></figure>
            <figure><div class="evo-f">${ub ? `<img src="${ub}" alt="">` : '📷'}</div><figcaption><small>Ahora</small>
              <select onchange="apEvoComparar('${A.id}', this.value)">${opciones(B.id)}</select>${B.t ? `<p>${esc(B.t.slice(0, 140))}</p>` : ''}</figcaption></figure>
          </div>
          <p class="evo-frase">No solo cambia cómo te ves: cambia cómo te miras. 💗</p>
          <button type="button" class="evo-cancelar" onclick="apEvo()">‹ Volver al álbum</button>`);
    };
    window.apEvoCerrar = function () { const v = $('evoVista'); if (v) { v.hidden = true; v.innerHTML = ''; } document.body.classList.remove('mt-sin-scroll'); pintar(); };

    // mensajitos de cariño: llegan solos, de vez en cuando (usa las notificaciones que ya tiene la app)
    let avisosOn = null;
    async function pintarAvisos() {
        const c = $('evoAvisos'); if (!c) return;
        if (avisosOn === null) { try { const j = await (await fetch('/api/mimos-push', { credentials: 'include' })).json(); avisosOn = !!j.activo; } catch (e) { avisosOn = false; } }
        c.innerHTML = `<div class="evo-aviso-caja"><span>💌</span><div><b>Mensajitos de cariño</b><small>De vez en cuando te llega un recordatorio para mimarte, como el de una amiga: «¿Ya te arreglaste el cabello, hermosa?»</small></div>
          <button type="button" class="evo-switch${avisosOn ? ' on' : ''}" onclick="apEvoAvisos()" aria-pressed="${avisosOn}"><i></i></button></div>`;
    }
    window.apEvoAvisos = async function () {
        const quiere = !avisosOn;
        if (quiere && typeof suscribirNotificacionesPush === 'function') {
            const ok = await suscribirNotificacionesPush();
            if (!ok) return;
        }
        let zona = 'America/Chicago'; try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || zona; } catch (e) { }
        try {
            const r = await fetch('/api/mimos-push', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activo: quiere, zona }) });
            if (r.ok) { avisosOn = quiere; aviso(quiere ? 'Listo 💌 De vez en cuando te llegará un mensajito' : 'Mensajitos apagados'); }
        } catch (e) { aviso('No se pudo guardar. Inténtalo con internet.'); }
        pintarAvisos();
    };
    // al tocar un mensajito, se abre directo su evolución
    function irEvolucion() { if (typeof mostrarSeccion === 'function') { mostrarSeccion('amor-propio'); window.apCargar && apCargar(); setTimeout(() => window.apEvo && apEvo(), 600); } }
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => { if (ev.data && ev.data.tipo === 'ir' && ev.data.ir === 'evolucion') { try { caches.open('aurora-aviso').then(c => c.delete('/__ir')); } catch (e) { } irEvolucion(); } });
    async function avisoPendiente() {
        try {
            const q = new URLSearchParams(location.search);
            let ir = q.get('ir');
            if (ir === 'evolucion') { q.delete('ir'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); }
            else if ('caches' in window) {
                const c = await caches.open('aurora-aviso'); const r = await c.match('/__ir'); if (!r) return;
                const j = await r.json().catch(() => ({})); if (j.ir !== 'evolucion' || Date.now() - (j.t || 0) > 600000) return;
                await c.delete('/__ir'); ir = 'evolucion';
            } else return;
            let n = 0; const esperar = () => { const u = typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual(); if (u && document.getElementById('seccion-amor-propio')) irEvolucion(); else if (n++ < 25) setTimeout(esperar, 300); }; esperar();
        } catch (e) { }
    }
    window.addEventListener('load', () => setTimeout(avisoPendiente, 1200));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(avisoPendiente, 300); });

    // ---------- 🫂 hoy no estoy bien ----------
    function pintarHnb() {
        const c = $('apHnb'); if (!c) return;
        c.innerHTML = `<button type="button" class="hnb-btn" onclick="apHoyMal()">
            <span class="hnb-ico">🫂</span><span><b>Hoy no estoy bien</b><small>Tócalo cuando el día pese. Te acompaño paso a paso.</small></span><i>›</i></button>`;
    }
    const hnb = { sesion: 0, emo: null };
    const decir = (t, s) => new Promise(ok => {
        if (s !== hnb.sesion) return ok(false);
        if (window.ellaHabla && window.ellaTieneVoz && ellaTieneVoz(t)) ellaHabla(t, { rapidez: 0.86, alTerminar: () => ok(true) });
        else setTimeout(() => ok(true), 1400 + t.length * 45);
    });
    const pausaHnb = (ms, s) => new Promise(ok => setTimeout(() => ok(s === hnb.sesion), ms));
    function hnbPantalla(html) {
        let v = $('hnbVista');
        if (!v) { v = document.createElement('div'); v.id = 'hnbVista'; document.body.appendChild(v); }
        v.innerHTML = `<div class="hnb-cielo"></div><button type="button" class="hnb-x" onclick="apHoyMalCerrar()" aria-label="Cerrar">×</button><div class="hnb-paso pd-aparece">${html}</div>`;
        v.hidden = false; document.body.classList.add('mt-sin-scroll');
    }
    async function musicaCalma() {
        if (!window.ellaFondo || ellaFondo.activo() || document.getElementById('muBarra')) return;
        ellaFondo.despertar();
        try {
            const l = await (await fetch('/api/musica')).json();
            const p = l.find(x => x.categoria === 'calma') || l.find(x => x.categoria === 'amor') || l[0];
            if (p && $('hnbVista') && !$('hnbVista').hidden) ellaFondo.iniciar(`/api/musica/${p.id}.mp3`);
        } catch (e) { }
    }
    window.apHoyMal = async function () {
        if (window.ellaCallar) ellaCallar();
        const s = ++hnb.sesion; hnb.emo = null;
        musicaCalma();
        const n = nombreCorto();
        hnbPantalla(`<p class="hnb-sup">Hoy no estoy bien</p><h2>Estoy aquí contigo${n ? ', ' + esc(n) : ''}.</h2><p class="hnb-txt">No tienes que explicar nada. Solo vamos a cuidarte un ratito.</p>`);
        await decir(HOY_MAL_TXT[0], s); if (!await decir(HOY_MAL_TXT[1], s)) return;
        if (!await pausaHnb(600, s)) return;
        hnbPantalla(`<p class="hnb-sup">Paso 1 de 3</p><h2>¿Cómo te sientes ahora?</h2><p class="hnb-txt">Escoge la que más se parezca. No hay respuesta equivocada.</p>
          <div class="hnb-emos">${Object.entries(HOY_MAL).map(([k, e]) => `<button type="button" onclick="apHoyMalEmo('${k}')"><span>${e[0]}</span>${e[1]}</button>`).join('')}</div>`);
    };
    window.apHoyMalEmo = async function (k) {
        const s = ++hnb.sesion; hnb.emo = k; if (window.ellaCallar) ellaCallar();
        // paso 2: respirar juntas (4 inhalar · 4 sostener · 6 soltar, tres veces)
        hnbPantalla(`<p class="hnb-sup">Paso 2 de 3</p><h2>Vamos a respirar juntas</h2>
          <div class="hnb-respira"><div class="hnb-burbuja" id="hnbBurbuja"></div><b id="hnbFase">Ponte cómoda</b></div><p class="hnb-txt" id="hnbVuelta">3 respiraciones, despacito</p>`);
        await decir(HOY_MAL_TXT[2], s);
        const fases = [['Inhala', 4000, 'grande'], ['Sostén', 4000, 'grande'], ['Exhala', 6000, 'chica']];
        for (let r = 0; r < 3; r++) {
            for (const [t, ms, cl] of fases) {
                if (s !== hnb.sesion) return;
                const f = $('hnbFase'), b = $('hnbBurbuja'), v = $('hnbVuelta'); if (!f) return;
                f.textContent = t; b.className = 'hnb-burbuja ' + cl; b.style.transitionDuration = ms + 'ms';
                v.textContent = `Respiración ${r + 1} de 3`;
                if (window.ellaHabla && window.ellaTieneVoz && ellaTieneVoz(t)) ellaHabla(t, {});
                if (!await pausaHnb(ms, s)) return;
            }
        }
        // paso 3: unas palabras para ella
        const e = HOY_MAL[k];
        hnbPantalla(`<p class="hnb-sup">Paso 3 de 3 · ${e[0]} ${e[1]}</p><div class="hnb-msjs">${e[2].map((t, i) => `<p class="hnb-msj" data-i="${i}">${esc(t)}</p>`).join('')}</div>`);
        for (let i = 0; i < e[2].length; i++) {
            if (s !== hnb.sesion) return;
            const p = document.querySelector(`#hnbVista .hnb-msj[data-i="${i}"]`); if (p) p.classList.add('ver');
            if (!await decir(e[2][i], s)) return;
            if (!await pausaHnb(700, s)) return;
        }
        if (!await pausaHnb(500, s)) return;
        hnbPantalla(`<p class="hnb-sup">Un mimo pequeño para ti</p><h2>¿Cuál te regalas hoy?</h2><p class="hnb-txt">Escoge uno. Algo sencillo, sin esfuerzo.</p>
          <div class="hnb-mimos">${e[3].map(m => `<button type="button" onclick="apHoyMalMimo(this)" data-m="${esc(m)}">💗 ${esc(m)}</button>`).join('')}</div>
          <button type="button" class="hnb-saltar" onclick="apHoyMalFin()">Ahora no, gracias</button>`);
        decir(HOY_MAL_TXT[3], s);
    };
    window.apHoyMalMimo = function (b) {
        const m = b.dataset.m, f = hoy(); d.mimos[f] = d.mimos[f] || [];
        if (!d.mimos[f].includes(m)) { const antes = actos(f); d.mimos[f].push(m); if (!antes) regar(); guardar(); }
        corazones(b); setTimeout(apHoyMalFin, 700);
    };
    window.apHoyMalFin = function () {
        const s = ++hnb.sesion; if (window.ellaCallar) ellaCallar();
        hnbPantalla(`<div class="hnb-fin">💗</div><h2>Gracias por cuidarte hoy.</h2><p class="hnb-txt">Aunque el día pese, no estás sola. Puedes volver aquí cada vez que lo necesites.</p>
          <p class="hnb-ayuda">Si sientes que no puedes más, habla con alguien de confianza. En Estados Unidos puedes llamar o escribir al <b>988</b>, a cualquier hora.</p>
          <button type="button" class="hnb-cerrar" onclick="apHoyMalCerrar()">Volver</button>`);
        decir(HOY_MAL_TXT[4], s);
        pintarCorazon();
    };
    window.apHoyMalCerrar = function () {
        hnb.sesion++; if (window.ellaCallar) ellaCallar(); if (window.ellaFondo) ellaFondo.parar();
        const v = $('hnbVista'); if (v) { v.hidden = true; v.innerHTML = ''; }
        document.body.classList.remove('mt-sin-scroll'); pintar();
    };

    // ---------- 💌 una carta para ti: cada semana llega una nueva ----------
    const dias = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
    function ti() {
        if (!d.ti || !d.ti.ini) { d.ti = { ini: hoy(), leidas: [], fav: [] }; guardar(); }
        d.ti.leidas = d.ti.leidas || []; d.ti.fav = d.ti.fav || [];
        return d.ti;
    }
    const llegadas = () => Math.min(CARTAS_PARA_TI.length, Math.floor(Math.max(0, dias(ti().ini, hoy())) / 7) + 1);
    const nueva = () => { const n = llegadas(); for (let k = 0; k < n; k++) if (!ti().leidas.includes(k)) return k; return -1; };
    function pintarCartaTi() {
        const caja = $('apCartaTi'); if (!caja) return;
        const n = llegadas(), k = nueva(), t = ti();
        const faltan = 7 - (Math.max(0, dias(t.ini, hoy())) % 7);
        const recibidas = [...Array(n).keys()].filter(i => t.leidas.includes(i)).reverse();
        caja.innerHTML = `
            ${k >= 0 ? `<button type="button" class="ti-sobre-btn" onclick="apAbrirCartaTi(${k})" aria-label="Abrir mi carta">
                <span class="ti-sobre"><span class="ti-solapa"></span><span class="ti-sello">♥</span></span>
                <span class="ti-txt"><small>Te llegó una carta</small><b>Hay algo para ti, ${esc(nombreCorto() || 'reina')} 💌</b><em>Tócala para abrirla</em></span>
              </button>`
            : `<div class="ti-espera"><span>💌</span><p>Ya leíste tu carta de esta semana.<br><b>${n >= CARTAS_PARA_TI.length ? 'Pronto llegarán más cartas para ti.' : `La próxima llega en ${faltan} ${faltan === 1 ? 'día' : 'días'}.`}</b></p></div>
               ${recibidas.length ? `<button type="button" class="ti-releer" onclick="apAbrirCartaTi(${recibidas[0]})">💌 Volver a leer mi carta</button>` : ''}`}
            ${recibidas.length ? `<p class="ti-recibidas-t">Tus cartas</p><div class="ti-recibidas">${recibidas.map(i => `<button type="button" onclick="apAbrirCartaTi(${i})"><span>${CARTAS_PARA_TI[i][1]}</span>${esc(CARTAS_PARA_TI[i][0])}${t.fav.includes(i) ? ' <i>♥</i>' : ''}</button>`).join('')}</div>` : ''}`;
    }
    const nombreCorto = () => { let n = ''; try { const u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || {}; n = (u.nombre || '').trim().split(' ')[0]; } catch (e) { } return n ? n[0].toUpperCase() + n.slice(1) : ''; };
    const conNombre = (t, n) => t.replace('{n}', n || 'reina');
    const paraVoz = t => { t = t.replace('{n}', 'hermosa'); const i = t.search(/[A-Za-zÁÉÍÓÚáéíóú]/); return t.slice(0, i) + t[i].toUpperCase() + t.slice(i + 1); };
    const lec = { k: -1, sesion: 0, sonando: false, linea: -1, audio: false };
    window.apAbrirCartaTi = function (k) {
        const c = CARTAS_PARA_TI[k]; if (!c) return;
        const t = ti(), primera = !t.leidas.includes(k);
        if (primera) {
            t.leidas.push(k);
            const f = hoy(); d.mimos[f] = d.mimos[f] || [];
            if (!d.mimos[f].includes('Leí mi carta')) { const antes = actos(f); d.mimos[f].push('Leí mi carta'); if (!antes) regar(); }
            guardar();
        }
        lec.k = k; lec.linea = -1;
        let v = $('tiLector');
        if (!v) { v = document.createElement('div'); v.id = 'tiLector'; document.body.appendChild(v); }
        const n = nombreCorto();
        v.innerHTML = `
          <div class="ti-fondo"></div>
          <div class="ti-escena${primera ? ' ti-anim' : ' ti-ya'}">
            <div class="ti-sobre-grande"><span class="ti-solapa"></span><span class="ti-sello">♥</span></div>
            <article class="ti-papel" role="dialog" aria-modal="true" aria-label="${esc(c[0])}">
              <button type="button" class="ti-x" onclick="apCerrarCartaTi()" aria-label="Cerrar">×</button>
              <small class="ti-tema">${c[1]} ${esc(c[0])}</small>
              <div class="ti-cuerpo">${c[2].map((p, i) => `<p class="ti-p${i === 0 ? ' ti-saludo' : ''}${i === c[2].length - 1 ? ' ti-firma' : ''}" data-i="${i}">${esc(conNombre(p, n))}</p>`).join('')}</div>
              <div class="ti-botones">
                ${conVoz(c) ? '<button type="button" class="ti-oir" id="tiOir" onclick="apOirCartaTi()">▶ Escuchar mi carta</button>' : ''}
                <button type="button" class="ti-fav${t.fav.includes(k) ? ' on' : ''}" id="tiFav" onclick="apFavCartaTi(this)">${t.fav.includes(k) ? '♥ Guardada en mi corazón' : '♡ Guardar en mi corazón'}</button>
              </div>
            </article>
          </div>`;
        v.hidden = false; document.body.classList.add('mt-sin-scroll');
        if (primera) setTimeout(() => { const p = v.querySelector('.ti-papel'); if (p) corazones(p); }, 1500);
        pintar();
    };
    // la voz solo se ofrece si la carta ya tiene sus audios hechos en el panel de voz
    const conVoz = c => !!window.ellaTieneVoz && c[2].slice(1).every(t => ellaTieneVoz(paraVoz(t)));
    window.apFavCartaTi = function (b) {
        const t = ti(), k = lec.k, on = !t.fav.includes(k);
        t.fav = on ? [...t.fav, k] : t.fav.filter(x => x !== k); guardar();
        b.classList.toggle('on', on); b.textContent = on ? '♥ Guardada en mi corazón' : '♡ Guardar en mi corazón';
        if (on) { corazones(b); aviso('Guardada en tu corazón 💗'); }
    };
    function tiCallar() {
        lec.sesion++; lec.sonando = false; lec.linea = -1;
        if (lec.audio && window.ellaPausar) ellaPausar();
        if (window.ellaCallar) ellaCallar();
        if (window.ellaFondo) ellaFondo.parar();
        document.querySelectorAll('#tiLector .ti-p').forEach(p => p.classList.remove('on'));
        const b = $('tiOir'); if (b) b.textContent = '▶ Escuchar mi carta';
    }
    window.apCerrarCartaTi = function () {
        tiCallar(); const v = $('tiLector'); if (v) { v.hidden = true; v.innerHTML = ''; }
        document.body.classList.remove('mt-sin-scroll'); pintar();
    };
    const sonarUrl = (url, s) => new Promise(ok => {
        if (s !== lec.sesion || !window.ellaSonar) return ok(false);
        lec.audio = true; ellaSonar(url).then(b => { lec.audio = false; ok(b); });
    });
    const hablar = (t, s) => new Promise(ok => {
        if (s !== lec.sesion || !window.ellaHabla) return ok(false);
        ellaHabla(t, { rapidez: 0.88, alTerminar: b => ok(b !== false) });
    });
    const espera = (ms, s) => new Promise(ok => setTimeout(() => ok(s === lec.sesion), ms));
    async function musica() {
        if (!window.ellaFondo || ellaFondo.activo() || document.getElementById('muBarra')) return;
        ellaFondo.despertar();
        try {
            const l = await (await fetch('/api/musica')).json();
            const p = l.find(x => x.categoria === 'amor') || l.find(x => x.categoria === 'calma') || l[0];
            if (p && lec.sonando) ellaFondo.iniciar(`/api/musica/${p.id}.mp3`);
        } catch (e) { }
    }
    window.apOirCartaTi = async function () {
        if (lec.sonando) { tiCallar(); return; }
        const c = CARTAS_PARA_TI[lec.k]; if (!c) return;
        if (window.ellaCallar) ellaCallar();
        const s = ++lec.sesion; lec.sonando = true;
        const b = $('tiOir'); if (b) b.textContent = '■ Detener';
        musica();
        const n = nombreCorto();
        for (let i = 0; i < c[2].length; i++) {
            if (s !== lec.sesion) return;
            lec.linea = i;
            document.querySelectorAll('#tiLector .ti-p').forEach(p => p.classList.toggle('on', +p.dataset.i === i));
            const p = document.querySelector(`#tiLector .ti-p[data-i="${i}"]`); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const t = c[2][i];
            let ok = false;
            if (t.includes('{n}') && n) ok = await sonarUrl(`/api/locutora/saludo/carta/0.mp3?n=${encodeURIComponent(n)}`, s);   // con su nombre
            if (!ok) ok = await hablar(paraVoz(t), s);
            if (!ok) await espera(1500 + conNombre(t, n).length * 55, s);   // sin audio todavía: el tiempo de leerla
            if (!await espera(650, s)) return;
        }
        if (s === lec.sesion) { tiCallar(); const pp = document.querySelector('#tiLector .ti-firma'); if (pp) corazones(pp); }
    };

    // ---------- hojas ----------
    function abrir(h) { $('apHojaCuerpo').innerHTML = h; $('apVelo').hidden = false; document.body.classList.add('mt-sin-scroll'); }
    window.apCerrar = function () { $('apVelo').hidden = true; document.body.classList.remove('mt-sin-scroll'); if (window.ellaCallar) ellaCallar(); if (window.miVoz) miVoz.detener(); pintar(); };
    window.apHoja = function (t, extra) {
        if (t === 'nueva') {
            abrir(`<h2>Querida yo…</h2><p class="vb-etq">¿A quién le escribes?</p>
              <div class="vb-chips" id="apTipos">${CARTAS.map((c, i) => `<button type="button" onclick="apTipo(${i})">${c[0]}</button>`).join('')}</div>
              <textarea id="apCarta" class="vb-campo ap-papel" rows="10" maxlength="3000" placeholder="Querida yo:"></textarea>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="apCerrar()">Cerrar</button><button type="button" class="vb-btn-pri" onclick="apGuardarCarta()">Guardar mi carta</button></div>`);
            apTipo(0);
        } else if (t === 'celebros') {
            abrir(`<h2>Todo lo que celebré</h2><ul class="ap-celebros">${d.celebro.slice().reverse().map(c => `<li><span>🎉</span><p>${esc(c.t)}</p><small>${bonita(c.f)}</small><button type="button" class="ae-x" onclick="apBorrar('celebro','${c.id}',this)" aria-label="Borrar">🗑</button></li>`).join('')}</ul>
              <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec" onclick="apCerrar()">Cerrar</button></div>`);
        }
    };
    let tituloCarta = CARTAS[0][0];
    window.apTipo = function (i) {
        const ta = $('apCarta'); tituloCarta = CARTAS[i][0];
        document.querySelectorAll('#apTipos button').forEach((b, k) => b.classList.toggle('sel', k === i));
        if (!ta.value.trim() || CARTAS.some(c => ta.value === c[1])) ta.value = CARTAS[i][1];
        ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    };
    window.apGuardarCarta = function () {
        const t = ($('apCarta').value || '').trim();
        if (t.length < 20 || CARTAS.some(c => t === c[1].trim())) { aviso('Escribe un poquito más, con el corazón 💌'); return; }
        d.cartas.push({ id: nid(), titulo: tituloCarta, t, f: hoy() }); regar(); guardar(); apCerrar(); aviso('Tu carta quedó guardada 💌');
    };
    window.apLeer = function (id) {
        const c = d.cartas.find(x => x.id === id); if (!c) return;
        const clave = 'ap-' + c.id.slice(0, 30).replace(/[^a-z0-9]/g, '');
        const mia = window.miVoz && miVoz.tiene(clave);
        abrir(`<div class="ap-carta-leer"><small>${esc(c.titulo)} · ${bonita(c.f)}</small><p>${esc(c.t).replace(/\n/g, '<br>')}</p></div>
          <div class="ap-carta-btns">
            ${mia ? `<button type="button" class="ae-btn-pri" id="apOir" onclick="apOirCarta('${id}')">${mia ? '🎙️ Escucharla con mi voz' : '🔊 Léemela'}</button>` : ''}
            ${window.miVozPuedeGrabar && miVozPuedeGrabar() ? `<button type="button" class="ae-btn-sec" onclick="apGrabarCarta('${id}')">🎙️ ${mia ? 'Volver a grabar' : 'Grabarla con mi voz'}</button>` : ''}
          </div>
          <div class="vb-hoja-botones"><button type="button" class="vb-btn-sec ap-borrar" onclick="apBorrar('cartas','${id}',this)">🗑 Borrar</button><button type="button" class="vb-btn-pri" onclick="apCerrar()">Cerrar</button></div>`);
    };
    window.apOirCarta = async function (id) {
        const c = d.cartas.find(x => x.id === id), b = $('apOir'); if (!c) return;
        const clave = 'ap-' + c.id.slice(0, 30).replace(/[^a-z0-9]/g, '');
        if (b && b.dataset.sonando) { window.ellaCallar && ellaCallar(); window.miVoz && miVoz.detener(); b.dataset.sonando = ''; b.textContent = '▶ Escuchar'; return; }
        if (b) { b.dataset.sonando = '1'; b.textContent = '■ Detener'; }
        const fin = () => { if (b && b.isConnected) { b.dataset.sonando = ''; b.textContent = '▶ Escuchar otra vez'; } };
        if (window.miVoz && miVoz.tiene(clave) && await miVoz.reproducir(clave, { alTerminar: fin })) return;
        window.ellaHabla ? ellaHabla(c.t, { alTerminar: fin, pausa: 550 }) : fin();
    };
    window.apGrabarCarta = function (id) {
        const c = d.cartas.find(x => x.id === id); if (!c) return;
        miVoz.grabar({ clave: 'ap-' + c.id.slice(0, 30).replace(/[^a-z0-9]/g, ''), titulo: '💌 ' + c.titulo, texto: c.t, alGuardar: () => { apLeer(id); aviso('¡Guardada con tu voz! 🎙️'); } });
    };
    window.apBorrar = async function (lista, id, b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Toca otra vez'; return; }
        if (lista === 'cartas' && window.miVoz) { const k = 'ap-' + id.slice(0, 30).replace(/[^a-z0-9]/g, ''); if (miVoz.tiene(k)) await miVoz.borrar(k); }
        d[lista] = d[lista].filter(x => x.id !== id); guardar();
        if (lista === 'celebro') apHoja('celebros'); else apCerrar();
    };

    window.apCargar = function () {
        if (!cargado) { cargar(); if (window.miVoz) miVoz.cargar(); }
        else pintar();
    };
})();
