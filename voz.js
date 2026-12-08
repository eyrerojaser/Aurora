// ============================================================
// LA VOZ DE ELLA FLORECE · la app te habla
// Usa la voz en español del propio teléfono (sin internet, gratis).
// ellaHabla(texto, {alFrase, alTerminar})  ·  ellaCallar()  ·  ellaPuedeHablar()
// ============================================================
(function () {
    const s = window.speechSynthesis;
    let voz = null, sesion = 0;
    // voces femeninas en español que suenan bien en iPhone, Android y computadoras
    const PREFERIDAS = ['paulina', 'mónica', 'monica', 'marisol', 'paloma', 'francisca', 'helena', 'laura', 'sabina', 'elvira', 'dalia', 'camila', 'google español de estados unidos', 'google español'];
    const MASCULINAS = /jorge|juan|diego|carlos|pablo|enrique|alvaro|álvaro|raul|raúl|jose|josé|andres|andrés|male/i;

    function elegirVoz() {
        if (!s) return null;
        const todas = s.getVoices().filter(v => /^es/i.test(v.lang));
        if (!todas.length) return null;
        const punt = v => {
            const n = v.name.toLowerCase(); let p = 0;
            const i = PREFERIDAS.findIndex(x => n.includes(x)); if (i >= 0) p += 100 - i;
            if (/es[-_](us|mx|419)/i.test(v.lang)) p += 15;
            if (/enhanced|premium|mejorad|natural|neural/i.test(n)) p += 30;
            if (MASCULINAS.test(n)) p -= 80;
            if (v.localService) p += 3;
            return p;
        };
        return todas.sort((a, b) => punt(b) - punt(a))[0];
    }
    if (s) { voz = elegirVoz(); s.onvoiceschanged = () => { voz = elegirVoz(); }; }

    function frases(t) {
        return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}️]/gu, '')
            .split(/(?<=[.!?…])\s+/).map(x => x.trim()).filter(Boolean);
    }
    // Voz de locutora (ElevenLabs): si ese texto ya tiene su audio hecho en /admin/voz, suena ese
    // en vez de la voz del teléfono. Se busca por la «huella» del texto, así sirve en toda la app.
    const huella = t => { let h = 5381; for (const c of t) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
    const SOLO_NATURAL = true;
    let porHuella = {}, audioLoc = null, listoLoc = false;
    // ¿esta frase tiene voz natural? (para mostrar el botón de escuchar solo si la tiene)
    window.ellaTieneVoz = t => !!porHuella[huella(String(t))];
    window.ellaVozLista = () => listoLoc;
    fetch('/api/locutora').then(r => r.ok ? r.json() : {}).then(j => { Object.entries(j || {}).forEach(([k, h]) => { porHuella[h] = k; }); listoLoc = true; window.dispatchEvent(new Event('ella-voz-lista')); }).catch(() => { });
    window.ellaPuedeHablar = () => Object.keys(porHuella).length > 0;
    window.ellaCallar = function () {
        sesion++; if (s) s.cancel(); if (audioLoc) { audioLoc.pause(); audioLoc = null; }
        // que se callen también los audios de las otras partes (Escúchate, ritual): nunca dos voces a la vez
        try { window.dispatchEvent(new Event('ella-callar')); } catch (e) { }
    };
    window.ellaHabla = function (texto, op = {}) {
        window.ellaCallar();
        const h = huella(String(texto)), k = porHuella[h];
        if (k) {
            const mia0 = sesion, a = new Audio(`/api/locutora/${k}.mp3?h=${h}`); audioLoc = a;
            const lista0 = frases(texto);
            a.onended = () => { if (mia0 === sesion) { audioLoc = null; op.alTerminar && op.alTerminar(true); } };
            a.onerror = () => { if (mia0 === sesion) { audioLoc = null; porHuella[h] = null; window.ellaHabla(texto, op); } };
            op.alFrase && op.alFrase(0, lista0);
            a.play().catch(() => { if (mia0 === sesion) { audioLoc = null; porHuella[h] = null; window.ellaHabla(texto, op); } });
            return;
        }
        // la voz robótica del teléfono ya no se usa: si no hay audio natural, no suena nada
        if (SOLO_NATURAL || !s) { op.alTerminar && op.alTerminar(false); return; }
        const mia = sesion, lista = frases(texto);
        if (!voz) voz = elegirVoz();
        let i = 0;
        const siguiente = () => {
            if (mia !== sesion) return;
            if (i >= lista.length) { op.alTerminar && op.alTerminar(true); return; }
            const u = new SpeechSynthesisUtterance(lista[i]);
            if (voz) u.voice = voz;
            u.lang = voz ? voz.lang : 'es-US';
            u.rate = op.rapidez || 0.9; u.pitch = 1.05; u.volume = 1;
            op.alFrase && op.alFrase(i, lista);
            u.onend = () => { i++; setTimeout(siguiente, op.pausa ?? 450); };
            u.onerror = () => { i++; setTimeout(siguiente, 100); };
            s.speak(u);
        };
        // en algunos teléfonos hay que esperar un instante después de cancelar
        setTimeout(siguiente, 120);
    };
    // si sale de la app, que no siga hablando sola
    document.addEventListener('visibilitychange', () => { if (document.hidden) window.ellaCallar(); });
})();
