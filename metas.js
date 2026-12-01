// ============ MIS METAS: cada meta es una semilla que florece paso a paso ============
(function () {
    const AREAS = {
        salud:      { n: 'Cuerpo y salud',  e: '🧘‍♀️', c: '#E9F3EA', t: '#4F8A5B' },
        belleza:    { n: 'Cuidarme',        e: '💅',   c: '#FCE7EF', t: '#B04D78' },
        desarrollo: { n: 'Crecer',          e: '📚',   c: '#EEE8FA', t: '#7457A8' },
        trabajo:    { n: 'Trabajo y sueños', e: '💼',  c: '#FFF1DE', t: '#A66B1F' },
        dinero:     { n: 'Mi dinero',       e: '🪙',   c: '#FFF7D6', t: '#9A7A12' },
        relaciones: { n: 'Mis vínculos',    e: '💖',   c: '#FDE6E6', t: '#B84B4B' },
        hobbies:    { n: 'Crear y disfrutar', e: '🎨', c: '#E4F3F6', t: '#2F7F8C' },
        espiritu:   { n: 'Paz interior',    e: '🕊️',   c: '#F1ECE4', t: '#7A6650' },
    };
    const IDEAS = ['Moverme 3 veces por semana', 'Leer un libro al mes', 'Ahorrar para algo mío',
        'Aprender algo nuevo', 'Dormir mejor', 'Poner límites sin culpa', 'Emprender mi proyecto',
        'Viajar a un lugar soñado', 'Escribir en mi diario', 'Tomar más agua'];
    const FRASES = ['Un paso pequeño hoy también cuenta.', 'No tienes que hacerlo perfecto, solo seguir.',
        'Tus sueños merecen tu tiempo.', 'Cada paso riega tu flor.', 'Vas a tu ritmo, y está bien.',
        'Hoy es un buen día para regar tus sueños.'];
    const ANIMOS = ['¡Un paso más! Tu flor lo sintió 💧', '¡Así se avanza! 🌱', 'Mírate creciendo 🌸',
        'Paso a paso, florecida ✨', 'Qué orgullo verte avanzar 💗'];
    const FIESTA = ['Esto es la prueba de que puedes con lo que te propones.',
        'Lo sembraste, lo regaste y floreció. Celébrate.', 'Tu constancia se convirtió en flor.'];

    let metas = [];
    let abierta = null;          // id de la meta desplegada
    let editando = null;         // id que se edita en la hoja (null = nueva)
    let pasosForm = [];
    let areaForm = 'desarrollo';
    let cuandoForm = 'sin';
    let porBorrar = null;

    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const azar = a => a[Math.floor(Math.random() * a.length)];
    const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const flor = (p, n) => window.jardinFlor ? window.jardinFlor(p, n) : `<span class="mt-flor-emoji">${p >= 1 ? '🌸' : '🌱'}</span>`;
    const avance = m => { const t = (m.pasos || []).length; return t ? (m.pasos.filter(x => x.hecho).length / t) : 0; };
    const etapaP = m => m.completada ? 1 : 0.32 + 0.6 * avance(m);

    let avisoT = null;
    function aviso(texto) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = texto; a.classList.add('ver');
        clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function regar(accion) { if (typeof window.jardinRegar === 'function') window.jardinRegar(accion); }

    function cuandoTexto(m) {
        if (!m.fecha_limite) return 'Sin prisa, a tu ritmo';
        const [y, mo, d] = m.fecha_limite.slice(0, 10).split('-').map(Number);
        const limite = new Date(y, mo - 1, d);
        const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
        const dias = Math.round((limite - hoy) / 86400000);
        const bonita = limite.toLocaleDateString('es', { day: 'numeric', month: 'long' });
        if (dias > 1) return `Faltan ${dias} días · ${bonita}`;
        if (dias === 1) return 'Es mañana · tú puedes';
        if (dias === 0) return 'Es hoy · un último empujón';
        return `Era para el ${bonita} · puedes darte más tiempo`;
    }

    // ---------- pintar ----------
    function pintar() {
        const activas = metas.filter(m => !m.completada);
        const logros = metas.filter(m => m.completada);
        $('mtNumSembrando').textContent = activas.length;
        $('mtNumFlorecidas').textContent = logros.length;
        $('mtHeroFlor').innerHTML = flor(logros.length ? 1 : (activas.length ? 0.55 : 0.2), logros.length);
        $('mtFrase').textContent = azar(FRASES);

        const lista = $('mtLista');
        if (!activas.length) {
            lista.innerHTML = `<div class="mt-vacio">
                <p class="mt-vacio-titulo">${logros.length ? 'Todo lo que sembraste floreció 🌸' : 'Tu jardín de metas está listo'}</p>
                <p>¿Qué sueño quieres empezar a regar?</p>
                <div class="mt-ideas">${IDEAS.slice(0, 6).map(i => `<button type="button" onclick="mtAbrir(null, this.textContent)">${esc(i)}</button>`).join('')}</div>
            </div>`;
        } else {
            lista.innerHTML = activas.map((m, i) => tarjeta(m, i)).join('');
        }
        const caja = $('mtLogrosCaja');
        caja.hidden = !logros.length;
        $('mtLogros').innerHTML = logros.map((m, i) => {
            const a = AREAS[m.categoria] || AREAS.desarrollo;
            const f = m.fecha_logro ? new Date(m.fecha_logro).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
            return `<div class="mt-logro">
                <div class="mt-logro-flor">${flor(1, i + 1)}</div>
                <b>${esc(m.titulo)}</b>
                <small>${a.e} ${f}</small>
                <button type="button" class="mt-logro-volver" onclick="mtReabrir(${m.id})" aria-label="Volver a trabajar en esta meta">↺</button>
            </div>`;
        }).join('');
    }

    function tarjeta(m, i) {
        const a = AREAS[m.categoria] || AREAS.desarrollo;
        const pasos = m.pasos || [];
        const hechos = pasos.filter(p => p.hecho).length;
        const pct = Math.round(avance(m) * 100);
        const ab = abierta === m.id;
        return `<article class="mt-tarjeta${ab ? ' abierta' : ''}" style="--area:${a.c};--areaT:${a.t}" id="mtT${m.id}">
            <button type="button" class="mt-tarjeta-cab" onclick="mtDesplegar(${m.id})" aria-expanded="${ab}">
                <div class="mt-tarjeta-flor">${flor(etapaP(m), i)}</div>
                <div class="mt-tarjeta-info">
                    <span class="mt-area">${a.e} ${a.n}</span>
                    <h3>${esc(m.titulo)}</h3>
                    ${m.descripcion ? `<p class="mt-porque">Porque ${esc(m.descripcion.replace(/^porque\s+/i, ''))}</p>` : ''}
                    <div class="mt-barra"><i style="width:${pct}%"></i></div>
                    <small class="mt-progreso">${pasos.length ? `${hechos} de ${pasos.length} pasos` : 'Añade tu primer paso'} · ${esc(cuandoTexto(m))}</small>
                </div>
            </button>
            <div class="mt-detalle">
                <ul class="mt-pasos">
                    ${pasos.map((p, k) => `<li class="${p.hecho ? 'hecho' : ''}">
                        <button type="button" class="mt-check" onclick="mtPaso(${m.id}, ${k})" aria-label="${p.hecho ? 'Desmarcar' : 'Marcar'} paso"><span></span></button>
                        <span class="mt-paso-t">${esc(p.t)}</span>
                    </li>`).join('')}
                </ul>
                ${pasos.length < 10 ? `<div class="mt-paso-nuevo">
                    <input id="mtNuevo${m.id}" class="mt-campo" maxlength="140" placeholder="Un paso pequeño más…" onkeydown="if(event.key==='Enter'){event.preventDefault();mtNuevoPaso(${m.id})}">
                    <button type="button" onclick="mtNuevoPaso(${m.id})" aria-label="Añadir paso">＋</button>
                </div>` : ''}
                <div class="mt-acciones">
                    <button type="button" class="mt-btn-logre" onclick="mtLograda(${m.id})">🌸 ¡Lo logré!</button>
                    <button type="button" class="mt-btn-icono" onclick="mtAbrir(${m.id})" aria-label="Editar meta">✎</button>
                    <button type="button" class="mt-btn-icono" onclick="mtBorrar(${m.id})" aria-label="Soltar meta">🗑</button>
                </div>
            </div>
        </article>`;
    }

    // ---------- datos ----------
    async function cargar() {
        try {
            const r = await fetch('/api/metas', { credentials: 'include' });
            metas = r.ok ? await r.json() : [];
        } catch (e) { metas = []; }
        pintar();
    }
    async function guardarCambios(id, datos) {
        const r = await fetch(`/api/metas/${id}`, {
            method: 'PUT', credentials: 'include',
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
        });
        if (!r.ok) throw new Error('no guardó');
        const m = await r.json();
        metas = metas.map(x => x.id === id ? m : x);
        return m;
    }

    // ---------- tarjeta ----------
    window.mtDesplegar = function (id) {
        abierta = abierta === id ? null : id;
        pintar();
    };
    window.mtPaso = async function (id, k) {
        const m = metas.find(x => x.id === id); if (!m) return;
        const pasos = m.pasos.map((p, i) => i === k ? { ...p, hecho: !p.hecho } : p);
        const marcado = pasos[k].hecho;
        try {
            await guardarCambios(id, { pasos });
            pintar();
            const t = $('mtT' + id);
            if (t && marcado) {
                t.querySelector('.mt-tarjeta-flor')?.classList.add('mt-crece');
                gota(t.querySelector('.mt-tarjeta-flor'));
                regar('meta_paso');
                aviso(azar(ANIMOS));
                if (pasos.every(p => p.hecho)) setTimeout(() => mtLograda(id), 900);
            }
        } catch (e) { aviso('No se pudo guardar. Revisa tu conexión.'); }
    };
    window.mtNuevoPaso = async function (id) {
        const campo = $('mtNuevo' + id); const t = (campo?.value || '').trim();
        if (!t) { campo?.focus(); return; }
        const m = metas.find(x => x.id === id); if (!m) return;
        try {
            await guardarCambios(id, { pasos: [...(m.pasos || []), { t, hecho: false }] });
            pintar();
            $('mtNuevo' + id)?.focus();
        } catch (e) { aviso('No se pudo guardar. Revisa tu conexión.'); }
    };
    window.mtLograda = async function (id) {
        const m = metas.find(x => x.id === id); if (!m) return;
        try {
            await guardarCambios(id, { completada: true });
            abierta = null;
            regar('meta_logro');
            fiesta(m);
        } catch (e) { aviso('No se pudo guardar. Revisa tu conexión.'); }
    };
    window.mtReabrir = async function (id) {
        try { await guardarCambios(id, { completada: false }); abierta = id; pintar(); } catch (e) { }
    };
    window.mtBorrar = function (id) { porBorrar = id; $('mtVeloBorrar').hidden = false; };
    window.mtNoBorrar = function () { porBorrar = null; $('mtVeloBorrar').hidden = true; };
    window.mtSiBorrar = async function () {
        const id = porBorrar; mtNoBorrar();
        try {
            await fetch(`/api/metas/${id}`, { method: 'DELETE', credentials: 'include' });
            metas = metas.filter(x => x.id !== id); pintar();
        } catch (e) { aviso('No se pudo soltar. Revisa tu conexión.'); }
    };

    function gota(el) {
        if (!el) return;
        const g = document.createElement('span'); g.className = 'mt-gota'; g.textContent = '💧';
        el.appendChild(g); setTimeout(() => g.remove(), 1200);
    }

    // ---------- celebración ----------
    function fiesta(m) {
        const nombre = (typeof a2NombreUsuaria === 'function' ? a2NombreUsuaria() : '').split(' ')[0];
        $('mtFiestaTitulo').textContent = nombre ? `¡Lo lograste, ${nombre}!` : '¡Lo lograste!';
        $('mtFiestaMeta').textContent = m.titulo;
        $('mtFiestaFrase').textContent = azar(FIESTA);
        $('mtFiestaFlor').innerHTML = flor(1, metas.filter(x => x.completada).length);
        const pet = $('mtPetalos'); pet.innerHTML = '';
        const colores = ['#F7C3D2', '#F0A3BC', '#FAD3C2', '#FBE9D7', '#E9D5F5', '#FFE3A8'];
        for (let i = 0; i < 34; i++) {
            const s = document.createElement('i');
            s.style.left = Math.random() * 100 + '%';
            s.style.background = azar(colores);
            s.style.animationDelay = (Math.random() * 1.6) + 's';
            s.style.animationDuration = (2.6 + Math.random() * 2) + 's';
            s.style.transform = `rotate(${Math.random() * 360}deg)`;
            pet.appendChild(s);
        }
        $('mtFiesta').hidden = false;
        if (window.hadaDecir) window.hadaDecir('¡Floreció tu meta! Estoy tan orgullosa de ti 🌸');
    }
    window.mtCerrarFiesta = function () { $('mtFiesta').hidden = true; pintar(); };

    // ---------- hoja para sembrar o editar ----------
    function pintarForm() {
        $('mtAreas').innerHTML = Object.entries(AREAS).map(([k, a]) =>
            `<button type="button" class="${k === areaForm ? 'sel' : ''}" style="--area:${a.c};--areaT:${a.t}" onclick="mtArea('${k}')">${a.e} ${a.n}</button>`).join('');
        $('mtPasosForm').innerHTML = pasosForm.map((p, i) =>
            `<div class="mt-paso-form"><span>${i + 1}</span><p>${esc(p.t)}</p><button type="button" onclick="mtQuitarPasoForm(${i})" aria-label="Quitar paso">×</button></div>`).join('');
        const opciones = [['mes', 'Este mes'], ['tres', 'En 3 meses'], ['anio', 'Este año'], ['sin', 'Sin fecha'], ['elegir', 'Elegir fecha']];
        $('mtCuando').innerHTML = opciones.map(([k, t]) => `<button type="button" class="${k === cuandoForm ? 'sel' : ''}" onclick="mtCuando('${k}')">${t}</button>`).join('');
        $('mtFecha').hidden = cuandoForm !== 'elegir';
    }
    window.mtArea = k => { areaForm = k; pintarForm(); };
    window.mtCuando = k => { cuandoForm = k; pintarForm(); if (k === 'elegir') $('mtFecha').focus(); };
    window.mtQuitarPasoForm = i => { pasosForm.splice(i, 1); pintarForm(); };
    window.mtAgregarPasoForm = function () {
        const c = $('mtPasoNuevo'); const t = c.value.trim();
        if (t && pasosForm.length < 10) { pasosForm.push({ t, hecho: false }); c.value = ''; pintarForm(); }
        c.focus();
    };
    function fechaDe(k) {
        const d = new Date();
        if (k === 'mes') return new Date(d.getFullYear(), d.getMonth() + 1, 0);
        if (k === 'tres') { d.setMonth(d.getMonth() + 3); return d; }
        if (k === 'anio') return new Date(d.getFullYear(), 11, 31);
        return null;
    }
    const iso = d => d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';

    window.mtAbrir = function (id, idea) {
        editando = id || null;
        const m = editando ? metas.find(x => x.id === editando) : null;
        $('mtHojaTitulo').textContent = m ? 'Cuidar mi meta' : 'Sembrar una meta';
        $('mtGuardar').textContent = m ? 'Guardar 🌸' : 'Sembrar 🌱';
        $('mtTitulo').value = m ? m.titulo : (idea || '');
        $('mtPorque').value = m ? (m.descripcion || '') : '';
        areaForm = m ? (m.categoria in AREAS ? m.categoria : 'desarrollo') : 'desarrollo';
        pasosForm = m ? (m.pasos || []).map(p => ({ ...p })) : [];
        cuandoForm = m ? (m.fecha_limite ? 'elegir' : 'sin') : 'sin';
        $('mtFecha').value = m && m.fecha_limite ? m.fecha_limite.slice(0, 10) : '';
        $('mtFecha').min = hoyISO();
        $('mtPasoNuevo').value = '';
        $('mtIdeas').innerHTML = m ? '' : IDEAS.map(i => `<button type="button" onclick="document.getElementById('mtTitulo').value=this.textContent">${esc(i)}</button>`).join('');
        pintarForm();
        $('mtVelo').hidden = false;
        document.body.classList.add('mt-sin-scroll');
        setTimeout(() => { if (!idea && !m) $('mtTitulo').focus(); }, 250);
    };
    window.mtCerrar = function () {
        $('mtVelo').hidden = true;
        document.body.classList.remove('mt-sin-scroll');
    };
    window.mtGuardar = async function () {
        const titulo = $('mtTitulo').value.trim();
        if (!titulo) { $('mtTitulo').focus(); $('mtTitulo').classList.add('mt-falta'); setTimeout(() => $('mtTitulo').classList.remove('mt-falta'), 900); return; }
        const pendiente = $('mtPasoNuevo').value.trim();
        if (pendiente && pasosForm.length < 10) pasosForm.push({ t: pendiente, hecho: false });
        const datos = {
            titulo, descripcion: $('mtPorque').value.trim(), categoria: areaForm, pasos: pasosForm,
            fecha_limite: cuandoForm === 'elegir' ? $('mtFecha').value : iso(fechaDe(cuandoForm)),
        };
        const boton = $('mtGuardar'); boton.disabled = true;
        try {
            if (editando) {
                await guardarCambios(editando, datos);
            } else {
                const r = await fetch('/api/metas', {
                    method: 'POST', credentials: 'include',
                    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
                });
                if (!r.ok) throw new Error('no guardó');
                const m = await r.json();
                metas.unshift(m); abierta = m.id;
                aviso('🌱 ¡Meta sembrada! Ahora riégala paso a paso.');
            }
            mtCerrar(); pintar();
        } catch (e) {
            aviso('No se pudo guardar. Revisa tu conexión e intenta de nuevo.');
        } finally { boton.disabled = false; }
    };

    document.addEventListener('DOMContentLoaded', () => {
        $('mtPasoNuevo')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); mtAgregarPasoForm(); } });
        if (localStorage.getItem('userEmail')) cargar(); else pintar();
    });
    window.addEventListener('seccion-changed', e => {
        const s = e.detail && (e.detail.seccion || e.detail);
        if (s === 'crecimiento') cargar();
    });
    window.cargarMetas = cargar;
})();
