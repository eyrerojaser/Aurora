// ============================================================
// AFIRMACIONES · tarjetas para decir, escuchar y compartir
// Baraja por categoría (deslizar), «dila 3 veces», favoritas,
// escuchar seguidas, mis afirmaciones (con mi voz) y compartir como imagen.
// Se guarda en /api/seccion/afirmaciones.
// ============================================================
(function () {
    const CATS = {
        hoy: ['🌅', 'De hoy', ['#F7C9A8', '#E58BAE', '#9C4F8E']],
        valor: ['💎', 'Valor', ['#C9A7E8', '#9C6BCB', '#5E3A86']],
        belleza: ['💅', 'Belleza', ['#F9C6D6', '#E07FA6', '#A0457A']],
        cuerpo: ['🧘‍♀️', 'Cuerpo', ['#BFE3D5', '#6FB8A3', '#3F7F79']],
        mente: ['🧠', 'Mente', ['#BFD4F2', '#7C9BD6', '#4B5E9E']],
        amor: ['💗', 'Amor', ['#FBC4C4', '#E9798F', '#B0446A']],
        abundancia: ['✨', 'Abundancia', ['#F7DFA0', '#D9A441', '#9C6B1F']],
        calma: ['🌙', 'Calma', ['#D6CFF0', '#9B8FD0', '#5B4E8E']],
        fe: ['🕊️', 'Fe', ['#F3E6CF', '#CFA87A', '#8C6A44']],
    };
    const AF = {
        valor: ['Soy valiosa por el simple hecho de existir', 'Mi valor no depende de la opinión de los demás', 'Merezco amor, respeto y todo lo bueno que la vida ofrece', 'Soy suficiente, siempre lo he sido y siempre lo seré', 'Mi presencia en este mundo tiene un propósito', 'No necesito demostrarle a nadie mi valía, yo la conozco', 'Mis errores no disminuyen mi valor', 'Merezco ocupar espacio, ser vista y ser escuchada', 'Mi voz importa y mis opiniones tienen peso', 'Soy digna de todas las bendiciones que llegan a mi vida'],
        belleza: ['Soy hermosa tal como soy, mi belleza es única', 'Mi belleza va más allá de lo físico, refleja mi alma', 'Me veo con ojos de amor y aprecio cada detalle de mi ser', 'Irradio belleza desde mi interior hacia el mundo', 'Cada marca de mi piel cuenta la historia de mi vida, y la celebro', 'Mi sonrisa ilumina los espacios que habito', 'No necesito la aprobación de nadie para sentirme hermosa', 'Brillo con mi propia luz, sin compararme con nadie'],
        cuerpo: ['Mi cuerpo es mi templo y lo honro con amor', 'Agradezco a mi cuerpo por todo lo que me permite hacer', 'Mi cuerpo merece movimiento que lo nutra, no que lo castigue', 'Celebro mi cuerpo en todas sus formas y etapas', 'Escucho a mi cuerpo y le respondo con compasión', 'Mi cuerpo es mi hogar y lo habito con gratitud', 'Descansar también es cuidar mi cuerpo'],
        mente: ['Mi mente es poderosa y capaz de lograr lo que me propongo', 'Elijo pensamientos que me nutren y me empoderan', 'Confío en mi intuición y en mis decisiones', 'Tengo el poder de cambiar mis pensamientos en cualquier momento', 'Aprendo de cada experiencia y me vuelvo más sabia cada día', 'Soy dueña de mis pensamientos, no ellos de mí', 'Mi creatividad fluye libremente, sin juicios'],
        amor: ['Me amo y me acepto completamente', 'Merezco un amor que me haga sentir en paz', 'Atraigo relaciones sanas y bonitas a mi vida', 'Me trato con la misma ternura que doy a los demás', 'Soy digna de ser amada tal como soy', 'El amor que busco empieza en mí', 'Abro mi corazón para dar y recibir amor'],
        abundancia: ['Merezco prosperidad y la recibo con gratitud', 'El dinero llega a mí de formas fáciles y alegres', 'Soy capaz de crear la vida que sueño', 'Mis talentos tienen valor y el mundo los necesita', 'Cada día abro más puertas a nuevas oportunidades', 'Hay suficiente para mí y para todas', 'Agradezco todo lo que tengo y me abro a recibir más'],
        calma: ['Respiro y suelto lo que no puedo controlar', 'Estoy a salvo en este momento', 'Me permito ir despacio', 'La paz empieza en mi respiración', 'Elijo la calma por encima de la prisa', 'No tengo que resolverlo todo hoy', 'Todo lo que necesito llegará a su tiempo'],
        fe: ['Confío en que todo está obrando a mi favor', 'Dios camina conmigo en cada paso', 'Lo que es para mí, nadie me lo quita', 'Hay un propósito hermoso para mi vida', 'Suelto el miedo y abrazo la fe', 'Estoy guiada, protegida y bendecida', 'Lo mejor de mi vida todavía está por llegar'],
    };
    const TODAS = Object.entries(AF).flatMap(([c, l]) => l.map(t => ({ c, t })));
    let d = { v: 1, favs: [], mias: [], dichas: {}, migrado: 0 };
    let cargado = false, tG = null, cat = 'hoy', idx = 0, cuenta = 0, escuchando = false;
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fecha = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const hoy = () => fecha();
    const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    function aviso(t) {
        let a = $('mtAviso');
        if (!a) { a = document.createElement('div'); a.id = 'mtAviso'; a.className = 'mt-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
        a.textContent = t; a.classList.add('ver'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('ver'), 2600);
    }
    function chispas(el) {
        const r = (el || document.body).getBoundingClientRect();
        for (let i = 0; i < 18; i++) {
            const s = document.createElement('span'); s.className = 'pd-chispa'; s.textContent = ['✨', '💫', '🌸', '💗'][i % 4];
            const ang = Math.random() * Math.PI * 2, dist = 70 + Math.random() * 100;
            s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
            s.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
            document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
        }
    }
    function guardar() {
        try { localStorage.setItem('afirmacionesDatos', JSON.stringify(d)); } catch (e) { }
        clearTimeout(tG);
        tG = setTimeout(() => fetch('/api/seccion/afirmaciones', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => { }), 700);
    }
    async function migrar() {
        if (d.migrado) return false;
        const textos = new Set(d.mias.map(m => m.t));
        const poner = t => { t = String(t || '').trim(); if (t && !textos.has(t)) { textos.add(t); d.mias.push({ id: nid(), t: t.slice(0, 200) }); } };
        try { JSON.parse(localStorage.getItem('afirmacionesPersonales') || '[]').forEach(a => poner(a.texto || a.afirmacion || a)); } catch (e) { }
        try { const r = await fetch('/api/afirmaciones', { credentials: 'include' }); if (r.ok) { const j = await r.json(); (Array.isArray(j) ? j : j.afirmaciones || []).forEach(a => poner(a.texto)); } } catch (e) { }
        d.migrado = 1; return true;
    }
    async function cargar() {
        try { const l = JSON.parse(localStorage.getItem('afirmacionesDatos') || 'null'); if (l && l.v) d = Object.assign(d, l); } catch (e) { }
        try { const r = await fetch('/api/seccion/afirmaciones', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = Object.assign({ v: 1, favs: [], mias: [], dichas: {}, migrado: 1 }, j); } catch (e) { }
        cargado = true; if (await migrar()) guardar(); pintar();
    }

    // ---------- baraja ----------
    function baraja() {
        if (cat === 'hoy') {
            // la de hoy primero (cambia cada día), luego tus favoritas y las tuyas
            const n = Math.floor(new Date(hoy() + 'T12:00').getTime() / 864e5);
            const del_dia = TODAS[(n * 7) % TODAS.length].t;
            const resto = [...d.favs, ...d.mias.map(m => m.t)].filter(t => t !== del_dia);
            return [del_dia, ...resto, ...TODAS.filter((x, i) => i % 5 === n % 5 && x.t !== del_dia && !resto.includes(x.t)).map(x => x.t)];
        }
        if (cat === 'favs') return d.favs.length ? d.favs : [];
        if (cat === 'mias') return d.mias.map(m => m.t);
        return AF[cat];
    }
    function colores() { const c = cat === 'favs' ? 'amor' : cat === 'mias' ? 'abundancia' : cat; return CATS[c][2]; }
    function pintarCarta() {
        const l = baraja(), caja = $('afCarta');
        if (!l.length) {
            caja.style.background = `linear-gradient(160deg, ${colores().join(',')})`;
            caja.innerHTML = `<div class="af-vacio">${cat === 'favs' ? 'Toca 💗 en las afirmaciones que más te lleguen y aparecerán aquí.' : 'Escribe tu primera afirmación abajo, en «Mis afirmaciones».'}</div>`;
            $('afPractica').innerHTML = ''; return;
        }
        idx = ((idx % l.length) + l.length) % l.length;
        const t = l[idx], fav = d.favs.includes(t), [a, b, c] = colores();
        caja.style.background = `radial-gradient(120% 90% at 20% 0%, ${a} 0%, ${b} 50%, ${c} 100%)`;
        caja.innerHTML = `
            <div class="af-carta-cab"><span>${cat === 'hoy' && idx === 0 ? 'Tu afirmación de hoy' : (cat === 'favs' ? '💗 Favoritas' : cat === 'mias' ? '✍️ Mías' : CATS[cat][0] + ' ' + CATS[cat][1])}</span><small>${idx + 1} / ${l.length}</small></div>
            <p class="af-texto" id="afTexto">${esc(t)}</p>
            <div class="af-carta-pie">
              <button type="button" onclick="afMover(-1)" aria-label="Anterior">‹</button>
              <button type="button" class="af-fav${fav ? ' sel' : ''}" onclick="afFav()" aria-label="Favorita">${fav ? '💗' : '♡'}</button>
              ${conVoz(t) ? `<button type="button" onclick="afEscuchar()" aria-label="Escuchar" id="afOirBtn">🔊</button>` : ''}
              <button type="button" onclick="afCompartir()" aria-label="Compartir">⤴</button>
              <button type="button" onclick="afMover(1)" aria-label="Siguiente">›</button>
            </div>
            <span class="af-desliza">Desliza para ver otra</span>`;
        const bs = $('afSeguidas'); if (bs) bs.style.display = window.ellaPuedeHablar && ellaPuedeHablar() ? '' : 'none';
        pintarPractica();
    }
    function pintarPractica() {
        const dichaHoy = d.dichas[hoy()];
        const dias = Object.keys(d.dichas).length;
        $('afPractica').innerHTML = dichaHoy && cuenta === 0
            ? `<p class="af-hecho">✓ Hoy ya dijiste tu afirmación. ${dias > 1 ? `Llevas ${dias} días afirmándote 🌸` : ''}</p>`
            : `<p class="af-prac-t">Dila en voz alta, despacio, 3 veces:</p>
               <div class="af-puntos">${[0, 1, 2].map(i => `<span class="${i < cuenta ? 'si' : ''}"></span>`).join('')}</div>
               <button type="button" class="af-btn-dije" onclick="afLaDije()">${cuenta === 0 ? '🗣️ La dije' : cuenta < 3 ? `🗣️ La dije (${cuenta}/3)` : '✨'}</button>`;
    }
    window.afMover = function (n) {
        cuenta = 0; window.ellaCallar && ellaCallar(); window.miVoz && miVoz.detener();
        const c = $('afCarta'); c.classList.remove('af-sale-izq', 'af-sale-der'); void c.offsetWidth;
        c.classList.add(n > 0 ? 'af-sale-izq' : 'af-sale-der');
        setTimeout(() => { idx += n; pintarCarta(); c.classList.remove('af-sale-izq', 'af-sale-der'); c.classList.add('af-entra'); setTimeout(() => c.classList.remove('af-entra'), 350); }, 180);
    };
    window.afCat = function (k) { cat = k; idx = 0; cuenta = 0; pararEscucha(); pintarChips(); pintarCarta(); };
    window.afFav = function () {
        const t = baraja()[idx]; if (!t) return;
        if (d.favs.includes(t)) d.favs = d.favs.filter(x => x !== t); else { d.favs.push(t); chispas(document.querySelector('.af-fav')); }
        guardar(); pintarCarta(); pintarChips();
    };
    window.afLaDije = function () {
        if (cuenta >= 3) return;
        cuenta++;
        const t = $('afTexto'); if (t) { t.classList.remove('af-pulso'); void t.offsetWidth; t.classList.add('af-pulso'); }
        if (navigator.vibrate) navigator.vibrate(30);
        if (cuenta === 3) {
            const primera = !d.dichas[hoy()]; d.dichas[hoy()] = baraja()[idx];
            Object.keys(d.dichas).sort().slice(0, -365).forEach(k => delete d.dichas[k]);
            if (primera && typeof window.jardinRegar === 'function') window.jardinRegar('afirmacion');
            guardar(); chispas($('afCarta')); aviso('¡Así se habla! Ya es tuya ✨');
            setTimeout(() => { cuenta = 0; pintarPractica(); }, 1600);
        }
        pintarPractica();
    };
    // la bocinita sale solo si esa afirmación tiene voz natural (o la grabó ella con su voz)
    const conVoz = t => (window.ellaTieneVoz && ellaTieneVoz(t)) || (window.miVoz && claveMia(t) && miVoz.tiene(claveMia(t)));
    window.addEventListener('ella-voz-lista', () => { if (cargado && $('afTexto')) pintarCarta(); });
    const claveMia = t => { const m = d.mias.find(x => x.t === t); return m ? 'af-' + m.id.replace(/[^a-z0-9]/g, '').slice(0, 30) : null; };
    window.afEscuchar = async function () {
        const t = baraja()[idx]; if (!t) return;
        const k = claveMia(t);
        if (k && window.miVoz && miVoz.tiene(k) && await miVoz.reproducir(k)) return;
        window.ellaHabla && ellaHabla(t, { rapidez: 0.85 });
    };

    // ---------- escuchar seguidas ----------
    function pararEscucha() { escuchando = false; window.ellaCallar && ellaCallar(); window.miVoz && miVoz.detener(); const b = $('afSeguidas'); if (b) b.innerHTML = '🎧 Escuchar seguidas'; }
    window.afSeguidas = function () {
        if (escuchando) return pararEscucha();
        const l = baraja(); if (!l.length) return;
        escuchando = true; $('afSeguidas').innerHTML = '■ Detener';
        const sig = async () => {
            if (!escuchando) return;
            const t = l[idx % l.length]; pintarCarta();
            const k = claveMia(t);
            const luego = () => { if (!escuchando) return; setTimeout(() => { if (!escuchando) return; idx = (idx + 1) % l.length; if (idx === 0) return pararEscucha(); sig(); }, 2500); };
            if (k && window.miVoz && miVoz.tiene(k) && await miVoz.reproducir(k, { alTerminar: luego })) return;
            if (window.ellaHabla) ellaHabla(t, { rapidez: 0.85, alTerminar: luego }); else pararEscucha();
        };
        sig();
    };

    // ---------- compartir como imagen ----------
    window.afCompartir = async function () {
        const t = baraja()[idx]; if (!t) return;
        try { await Promise.all([document.fonts.load('600 60px Lora'), document.fonts.load('80px "Great Vibes"')]); } catch (e) { }
        const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
        const [a, b, c] = colores();
        const g = x.createRadialGradient(W * 0.2, 0, 50, W * 0.5, H * 0.5, H); g.addColorStop(0, a); g.addColorStop(0.5, b); g.addColorStop(1, c);
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.arc(W * 0.9, H * 0.12, 260, 0, 7); x.fill(); x.beginPath(); x.arc(W * 0.05, H * 0.85, 320, 0, 7); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; x.strokeRect(70, 70, W - 140, H - 140);
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '600 74px Lora, Georgia, serif';
        const max = W - 240, lineas = []; let l = '';
        t.split(' ').forEach(p => { const n = l ? l + ' ' + p : p; if (x.measureText(n).width > max && l) { lineas.push(l); l = p; } else l = n; }); lineas.push(l);
        const lh = 104, y0 = H / 2 - (lineas.length - 1) * lh / 2;
        x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 20;
        lineas.forEach((ln, i) => x.fillText(ln, W / 2, y0 + i * lh));
        x.shadowBlur = 0;
        x.font = '40px Lora, Georgia, serif'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText('✦', W / 2, y0 - 150);
        x.font = '86px "Great Vibes", cursive'; x.fillStyle = '#fff'; x.fillText('Nació la Reina', W / 2, H - 230);
        x.font = '600 30px system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText('@ELLAFLORECEAPP', W / 2, H - 150);
        const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
        const f = new File([blob], 'afirmacion-ella-florece.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
        const u = URL.createObjectURL(blob), el = document.createElement('a'); el.href = u; el.download = f.name; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    };

    // ---------- mis afirmaciones ----------
    function pintarMias() {
        const puedeGrabar = window.miVozPuedeGrabar && miVozPuedeGrabar();
        $('afMias').innerHTML = `
            <p class="ae-intro">Las afirmaciones más poderosas son las que nacen de ti. Escríbelas en presente, como si ya fueran verdad.</p>
            <div class="vb-chips">${['Yo soy ', 'Merezco ', 'Elijo ', 'Me permito ', 'Cada día '].map(s => `<button type="button" onclick="var i=document.getElementById('afNueva');i.value='${s}';i.focus()">${s}…</button>`).join('')}</div>
            <div class="ap-celebro-in"><input id="afNueva" class="vb-campo" maxlength="200" placeholder="Yo soy…" onkeydown="if(event.key==='Enter')afAgregar()"><button type="button" class="ae-btn-pri" onclick="afAgregar()">Guardar</button></div>
            <div class="af-mias">${d.mias.slice().reverse().map(m => { const k = 'af-' + m.id.replace(/[^a-z0-9]/g, '').slice(0, 30), voz = window.miVoz && miVoz.tiene(k); return `
              <div class="af-mia"><p>${esc(m.t)}</p>
                <div class="af-mia-btns">
                  <button type="button" onclick="afVerMia('${m.id}')">Ver</button>
                  ${puedeGrabar ? `<button type="button" onclick="afGrabarMia('${m.id}')">${voz ? '🎙️ Regrabar' : '🎙️ Con mi voz'}</button>` : ''}
                  <button type="button" class="af-x" onclick="afBorrarMia('${m.id}',this)" aria-label="Borrar">🗑</button>
                </div></div>`; }).join('')}</div>`;
    }
    window.afAgregar = function () {
        const i = $('afNueva'), t = (i.value || '').trim(); if (t.length < 4) return i.focus();
        d.mias.push({ id: nid(), t }); guardar(); pintarMias(); pintarChips(); aviso('Guardada. Ahora dila en voz alta ✨');
        cat = 'mias'; idx = d.mias.length - 1; pintarChips(); pintarCarta(); $('afCarta').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    window.afVerMia = function (id) { cat = 'mias'; idx = d.mias.findIndex(m => m.id === id); pintarChips(); pintarCarta(); $('afCarta').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    window.afGrabarMia = function (id) {
        const m = d.mias.find(x => x.id === id); if (!m) return;
        miVoz.grabar({ clave: 'af-' + m.id.replace(/[^a-z0-9]/g, '').slice(0, 30), titulo: '✍️ Mi afirmación', texto: m.t, alGuardar: () => { pintarMias(); aviso('Ahora suena con tu voz 🎙️'); } });
    };
    window.afBorrarMia = async function (id, b) {
        if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = '¿Borrar?'; setTimeout(() => { if (b.isConnected) { b.dataset.seguro = ''; b.textContent = '🗑'; } }, 3000); return; }
        const m = d.mias.find(x => x.id === id); const k = m && 'af-' + m.id.replace(/[^a-z0-9]/g, '').slice(0, 30);
        if (k && window.miVoz && miVoz.tiene(k)) await miVoz.borrar(k);
        d.mias = d.mias.filter(x => x.id !== id); if (m) d.favs = d.favs.filter(t => t !== m.t);
        guardar(); pintarMias(); pintarChips(); pintarCarta();
    };

    function pintarChips() {
        const extra = [['favs', '💗', `Favoritas${d.favs.length ? ' · ' + d.favs.length : ''}`], ['mias', '✍️', `Mías${d.mias.length ? ' · ' + d.mias.length : ''}`]];
        $('afCats').innerHTML = [...Object.entries(CATS).map(([k, c]) => [k, c[0], c[1]]), ...extra]
            .map(([k, e, n]) => `<button type="button" class="${k === cat ? 'sel' : ''}" onclick="afCat('${k}')">${e} ${n}</button>`).join('');
    }
    function pintar() { if (!$('afCarta')) return; pintarChips(); pintarCarta(); pintarMias(); }

    // deslizar la tarjeta
    let x0 = null, y0 = null;
    document.addEventListener('DOMContentLoaded', () => {
        const c = $('afCarta'); if (!c) return;
        c.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; });
        c.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > Math.abs(e.clientY - y0)) c.style.transform = `translateX(${dx * 0.6}px) rotate(${dx * 0.03}deg)`; });
        const fin = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; c.style.transform = ''; if (Math.abs(dx) > 60) afMover(dx < 0 ? 1 : -1); };
        c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', () => { x0 = null; c.style.transform = ''; });
    });

    window.afCargar = function () {
        if (!cargado) { cargar(); if (window.miVoz) miVoz.cargar().then(() => cargado && pintarMias()); }
        else pintar();
    };
})();
