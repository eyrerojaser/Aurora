// «Música para el alma» (en Yo): pistas instrumentales hechas con Eleven Music.
// Sigue sonando mientras la usuaria navega por la app, con una barrita abajo para pausar o cerrar.
(() => {
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const audio = new Audio(); audio.loop = true; audio.preload = 'none';
    // volumen que funciona también en el iPhone (pasando el sonido por Web Audio)
    let ac = null, gan = null;
    const volG = () => { const v = parseFloat(localStorage.getItem('ella-vol-player')); return isNaN(v) ? 0.8 : v; };
    function conectar() {
        if (gan) { if (ac.state === 'suspended') ac.resume(); return; }
        try { ac = new (window.AudioContext || window.webkitAudioContext)(); gan = ac.createGain(); gan.gain.value = volG(); ac.createMediaElementSource(audio).connect(gan); gan.connect(ac.destination); }
        catch (e) { audio.volume = volG(); }
    }
    window.muVol = v => { v = Math.min(1, Math.max(0, v)); try { localStorage.setItem('ella-vol-player', v); } catch (e) { } if (gan) gan.gain.value = v; else audio.volume = v; };
    const deslizador = () => `<label class="vol-musica">🎵 <input type="range" min="0" max="100" value="${Math.round(volG() * 100)}" oninput="muVol(this.value / 100)" aria-label="Volumen de la música"><span>🔊</span></label>`;
    let pistas = [], actual = null, filtro = '';
    const cerrar = '<button type="button" class="af-x" onclick="muCerrar()" aria-label="Cerrar">×</button>';

    function barra() {
        let b = document.getElementById('muBarra');
        if (!actual) { b?.remove(); return; }
        if (!b) { document.body.insertAdjacentHTML('beforeend', '<div class="mu-barra" id="muBarra"></div>'); b = document.getElementById('muBarra'); }
        b.innerHTML = `<button type="button" class="mu-b-play" onclick="muPausa()" aria-label="Pausar o seguir">${audio.paused ? '▶' : '❚❚'}</button>
            <span class="mu-b-tit" onclick="muAbrir()">🎵 ${esc(actual.titulo)}</span>
            <button type="button" class="mu-b-x" onclick="muParar()" aria-label="Quitar la música">×</button>`;
    }
    function pintar() {
        const h = document.getElementById('muHoja'); if (!h) return;
        const cats = [...new Map(pistas.map(p => [p.categoria, p.cat_nombre])).entries()];
        const lista = pistas.filter(p => !filtro || p.categoria === filtro);
        h.innerHTML = `${cerrar}<p class="af-etq">Para tu momento</p><h2 class="af-titulo">Música para el alma</h2>` + (pistas.length
            ? (cats.length > 1 ? `<div class="mu-chips"><button type="button" class="${filtro ? '' : 'on'}" onclick="muFiltro('')">Todas</button>${cats.map(([k, v]) => `<button type="button" class="${filtro === k ? 'on' : ''}" onclick="muFiltro('${k}')">${esc(v)}</button>`).join('')}</div>` : '')
              + lista.map(p => { const sonando = actual && actual.id === p.id && !audio.paused;
                  return `<button type="button" class="mu-fila${actual && actual.id === p.id ? ' on' : ''}" onclick="muTocar(${p.id})">
                    <span class="mu-ico">${sonando ? '❚❚' : '▶'}</span><span class="mu-info"><b>${esc(p.titulo)}</b><small>${esc(p.cat_nombre)}</small></span></button>`; }).join('')
              + deslizador()
              + '<p class="af-letra">La música se repite sola y sigue sonando mientras usas la app. Puedes pausarla con la barrita de abajo.</p>'
            : '<p class="af-intro">Muy pronto vas a encontrar aquí música suave para relajarte, meditar, orar y dormir 💗</p>');
    }
    window.muCerrar = () => document.getElementById('muVelo')?.remove();
    window.muFiltro = k => { filtro = k; pintar(); };
    window.muAbrir = async function () {
        muCerrar();
        document.body.insertAdjacentHTML('beforeend', `<div class="af-velo" id="muVelo" onclick="if(event.target===this)muCerrar()"><div class="af-hoja" id="muHoja"><p class="af-cargando">Cargando…</p></div></div>`);
        try { const r = await fetch('/api/musica'); pistas = r.ok ? await r.json() : []; } catch (e) { pistas = []; }
        pintar();
    };
    window.muTocar = function (id) {
        const p = pistas.find(x => x.id === id); if (!p) return;
        if (actual && actual.id === id) { audio.paused ? audio.play() : audio.pause(); }
        else { conectar(); actual = p; audio.src = `/api/musica/${id}.mp3`; audio.play().catch(() => {}); }
        if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: p.titulo, artist: 'Nació la Reina', album: 'Música para el alma' });
        barra(); pintar();
    };
    window.muPausa = () => { if (!actual) return; conectar(); audio.paused ? audio.play() : audio.pause(); };
    window.muParar = () => { audio.pause(); audio.removeAttribute('src'); audio.load(); actual = null; barra(); pintar(); };
    audio.addEventListener('play', () => { barra(); pintar(); });
    audio.addEventListener('pause', () => { barra(); pintar(); });
})();
