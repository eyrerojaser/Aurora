// ============================================================
// MI VOZ · grabar y escuchar mensajes con tu propia voz
// Las grabaciones se guardan en tu cuenta (/api/voz) y una copia en el
// teléfono (IndexedDB) para que suenen al instante y sin gastar datos.
// window.miVoz = { cargar, tiene, info, lista, reproducir, detener, grabar, borrar }
// ============================================================
(function () {
    let indice = {};            // clave -> {titulo, dur, act}
    let cargado = null, audioActual = null;

    // ---------- copia en el teléfono ----------
    const BD = 'ellaVoz', TIENDA = 'audios';
    function bd() {
        return new Promise((ok, mal) => {
            if (!window.indexedDB) return mal();
            const r = indexedDB.open(BD, 1);
            r.onupgradeneeded = () => r.result.createObjectStore(TIENDA);
            r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
        });
    }
    async function bdLeer(k) { try { const b = await bd(); return await new Promise(ok => { const q = b.transaction(TIENDA).objectStore(TIENDA).get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); } catch (e) { return null; } }
    async function bdPoner(k, v) { try { const b = await bd(); b.transaction(TIENDA, 'readwrite').objectStore(TIENDA).put(v, k); } catch (e) { } }
    async function bdQuitar(k) { try { const b = await bd(); b.transaction(TIENDA, 'readwrite').objectStore(TIENDA).delete(k); } catch (e) { } }

    async function cargar() {
        if (cargado) return cargado;
        cargado = (async () => {
            try {
                const r = await fetch('/api/voz', { credentials: 'include' });
                const l = r.ok ? await r.json() : [];
                indice = {}; l.forEach(x => { indice[x.clave] = x; });
            } catch (e) { }
            return indice;
        })();
        return cargado;
    }
    async function blobDe(clave) {
        const i = indice[clave]; if (!i) return null;
        const c = await bdLeer(clave);
        if (c && c.act === i.act && c.blob) return c.blob;
        const r = await fetch('/api/voz/' + clave, { credentials: 'include' });
        if (!r.ok) return null;
        const blob = await r.blob();
        bdPoner(clave, { act: i.act, blob });
        return blob;
    }

    function detener() {
        if (audioActual) { try { audioActual.a.pause(); } catch (e) { } URL.revokeObjectURL(audioActual.url); const f = audioActual.fin; audioActual = null; f && f(false); }
    }
    async function reproducir(clave, op = {}) {
        detener(); if (window.ellaCallar) ellaCallar();
        const blob = await blobDe(clave);
        if (!blob) { op.alTerminar && op.alTerminar(false); return false; }
        const url = URL.createObjectURL(blob), a = new Audio(url);
        audioActual = { a, url, fin: op.alTerminar };
        a.ontimeupdate = () => op.alAvanzar && a.duration && isFinite(a.duration) && op.alAvanzar(a.currentTime / a.duration);
        a.onended = () => { const f = audioActual && audioActual.fin; if (audioActual) URL.revokeObjectURL(audioActual.url); audioActual = null; f && f(true); };
        try { await a.play(); } catch (e) { detener(); return false; }
        return true;
    }
    async function borrar(clave) {
        detener();
        await fetch('/api/voz/' + clave, { method: 'DELETE', credentials: 'include' }).catch(() => { });
        delete indice[clave]; bdQuitar(clave);
    }

    // ---------- grabar ----------
    const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    function tipoGrabacion() {
        if (!window.MediaRecorder) return '';
        for (const t of ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t;
        return '';
    }
    window.miVozPuedeGrabar = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

    // Abre una pantalla para grabar. texto = lo que va a leer (puede ir vacío).
    function grabar({ clave, titulo, texto, editableTitulo, alGuardar }) {
        const MAX = 120;
        const capa = document.createElement('div');
        capa.className = 'mv-capa';
        capa.innerHTML = `
          <div class="mv-hoja" role="dialog" aria-modal="true">
            <button type="button" class="mv-cerrar" aria-label="Cerrar">×</button>
            <p class="mv-sup">Con tu propia voz</p>
            ${editableTitulo ? `<input class="vb-campo mv-titulo" maxlength="60" placeholder="Ponle nombre. Ej.: Para mis días difíciles" value="${(titulo || '').replace(/"/g, '&quot;')}">` : `<h2 class="mv-h">${titulo || 'Tu mensaje'}</h2>`}
            ${texto ? `<div class="mv-guion"><small>Léelo despacio, con cariño</small><p>${texto.replace(/[<>&]/g, '')}</p></div>` : `<p class="mv-ayuda">Háblate como le hablarías a tu mejor amiga. Lo que tú necesites oír.</p>`}
            <div class="mv-medidor" aria-hidden="true">${'<i></i>'.repeat(24)}</div>
            <p class="mv-tiempo">0:00</p>
            <div class="mv-botones">
              <button type="button" class="mv-rec" aria-label="Grabar"><span></span></button>
            </div>
            <p class="mv-estado">Toca el botón y empieza a hablar</p>
            <div class="mv-final" hidden>
              <button type="button" class="vb-btn-sec mv-oir">▶ Escuchar</button>
              <button type="button" class="vb-btn-sec mv-otra">↺ Repetir</button>
              <button type="button" class="vb-btn-pri mv-guardar">Guardar</button>
            </div>
          </div>`;
        document.body.appendChild(capa); document.body.classList.add('mt-sin-scroll');
        const $q = s => capa.querySelector(s);
        let flujo = null, rec = null, partes = [], blob = null, inicio = 0, dur = 0, tReloj = null, ctx = null, raf = null, prueba = null;

        function cerrar() {
            try { rec && rec.state !== 'inactive' && rec.stop(); } catch (e) { }
            flujo && flujo.getTracks().forEach(t => t.stop());
            clearInterval(tReloj); cancelAnimationFrame(raf); ctx && ctx.close && ctx.close();
            if (prueba) { prueba.pause(); URL.revokeObjectURL(prueba.src); }
            capa.remove(); document.body.classList.remove('mt-sin-scroll');
        }
        function estado(t) { $q('.mv-estado').textContent = t; }
        function medidor() {
            if (!flujo) return;
            try {
                ctx = new (window.AudioContext || window.webkitAudioContext)();
                const an = ctx.createAnalyser(); an.fftSize = 64;
                ctx.createMediaStreamSource(flujo).connect(an);
                const datos = new Uint8Array(an.frequencyBinCount), barras = capa.querySelectorAll('.mv-medidor i');
                const pinta = () => {
                    an.getByteFrequencyData(datos);
                    barras.forEach((b, i) => { const v = datos[(i + 2) % datos.length] / 255; b.style.transform = `scaleY(${0.12 + v * 0.95})`; });
                    raf = requestAnimationFrame(pinta);
                };
                pinta();
            } catch (e) { }
        }
        async function empezar() {
            try {
                flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
            } catch (e) {
                estado('No pude usar el micrófono. Revisa que la app tenga permiso de micrófono en los ajustes del teléfono.'); return;
            }
            const tipo = tipoGrabacion();
            try { rec = new MediaRecorder(flujo, tipo ? { mimeType: tipo, audioBitsPerSecond: 40000 } : undefined); }
            catch (e) { rec = new MediaRecorder(flujo); }
            partes = []; blob = null;
            rec.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
            rec.onstop = () => {
                clearInterval(tReloj); cancelAnimationFrame(raf);
                flujo.getTracks().forEach(t => t.stop()); flujo = null;
                dur = (Date.now() - inicio) / 1000;
                blob = new Blob(partes, { type: (rec.mimeType || tipo || 'audio/webm').split(';')[0] });
                capa.classList.remove('grabando');
                if (dur < 1.2 || !blob.size) { estado('Fue muy cortito. Inténtalo otra vez.'); $q('.mv-botones').hidden = false; return; }
                $q('.mv-botones').hidden = true; $q('.mv-final').hidden = false;
                estado('¿Cómo quedó? Escúchalo antes de guardarlo.');
            };
            rec.start(500); inicio = Date.now(); capa.classList.add('grabando');
            estado('Grabando… toca otra vez para terminar');
            medidor();
            tReloj = setInterval(() => {
                const s = (Date.now() - inicio) / 1000;
                $q('.mv-tiempo').textContent = fmt(s) + (s > MAX - 15 ? ` · quedan ${Math.ceil(MAX - s)} s` : '');
                if (s >= MAX) rec.stop();
            }, 250);
        }
        $q('.mv-rec').onclick = () => { if (rec && rec.state === 'recording') rec.stop(); else empezar(); };
        $q('.mv-cerrar').onclick = cerrar;
        capa.onclick = e => { if (e.target === capa && !(rec && rec.state === 'recording')) cerrar(); };
        $q('.mv-oir').onclick = () => {
            if (prueba) { prueba.pause(); URL.revokeObjectURL(prueba.src); prueba = null; $q('.mv-oir').textContent = '▶ Escuchar'; return; }
            prueba = new Audio(URL.createObjectURL(blob)); prueba.play();
            $q('.mv-oir').textContent = '■ Parar';
            prueba.onended = () => { URL.revokeObjectURL(prueba.src); prueba = null; $q('.mv-oir').textContent = '▶ Escuchar'; };
        };
        $q('.mv-otra').onclick = () => {
            if (prueba) { prueba.pause(); prueba = null; }
            $q('.mv-final').hidden = true; $q('.mv-botones').hidden = false; $q('.mv-tiempo').textContent = '0:00';
            empezar();
        };
        $q('.mv-guardar').onclick = async () => {
            const b = $q('.mv-guardar'); b.disabled = true; b.textContent = 'Guardando…';
            const t = editableTitulo ? ($q('.mv-titulo').value.trim() || 'Mi mensaje') : (titulo || '');
            try {
                const r = await fetch('/api/voz/' + clave, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': blob.type || 'audio/webm', 'X-Titulo': encodeURIComponent(t), 'X-Duracion': dur.toFixed(1) }, body: blob });
                if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'No se pudo guardar'); }
                const act = Math.floor(Date.now() / 1000);
                indice[clave] = { clave, titulo: t, dur, act };
                // la versión del servidor manda; al volver a cargar se refresca la copia
                cargado = null; await cargar();
                if (indice[clave]) bdPoner(clave, { act: indice[clave].act, blob });
                cerrar(); alGuardar && alGuardar();
            } catch (e) { b.disabled = false; b.textContent = 'Guardar'; estado(e.message === 'Failed to fetch' ? 'Sin conexión. Inténtalo cuando tengas internet.' : e.message); }
        };
    }

    window.miVoz = {
        cargar, tiene: k => !!indice[k], info: k => indice[k], lista: pref => Object.values(indice).filter(x => !pref || x.clave.startsWith(pref)),
        reproducir, detener, grabar, borrar,
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) detener(); });
})();
