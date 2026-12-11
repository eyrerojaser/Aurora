// Nació la Reina · Programa de afiliadas
// - Guarda el código de quien te invitó (?ref=CODIGO) y lo anota cuando la persona entra a su cuenta.
// - «Gana con Nació la Reina» (en Yo): unirse, copiar el enlace, conectar Stripe para cobrar y ver lo ganado.
(function () {
    const $ = id => document.getElementById(id);
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const dinero = c => '$' + (Number(c || 0) / 100).toFixed(2);

    // ---------- 1. guardar el código del enlace ----------
    try {
        const q = new URLSearchParams(location.search), ref = (q.get('ref') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (ref.length >= 3) {
            if (!localStorage.getItem('efRef')) localStorage.setItem('efRef', JSON.stringify({ c: ref, t: Date.now() }));
            if (!sessionStorage.getItem('efRefClic')) { sessionStorage.setItem('efRefClic', '1'); fetch('/api/afiliados/clic', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo: ref }) }).catch(() => { }); }
            q.delete('ref'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
        }
    } catch (e) { /* nada */ }

    // ---------- 2. anotarlo cuando ya hay sesión ----------
    async function atribuir() {
        let r; try { r = JSON.parse(localStorage.getItem('efRef') || 'null'); } catch (e) { r = null; }
        if (!r || localStorage.getItem('efRefHecho')) return;
        if (Date.now() - r.t > 60 * 864e5) { localStorage.removeItem('efRef'); return; }   // el enlace vale 60 días
        let u = null; try { u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || localStorage.getItem('usuario'); } catch (e) { }
        if (!u) return;
        try {
            const res = await fetch('/api/afiliados/atribuir', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo: r.c }) });
            if (res.ok) localStorage.setItem('efRefHecho', '1');
        } catch (e) { /* se intenta luego */ }
    }
    window.addEventListener('load', () => setTimeout(atribuir, 1500));
    document.addEventListener('seccion-changed', () => atribuir());

    // ---------- 3. la pantalla «Gana con Nació la Reina» ----------
    let datos = null;
    async function cargar() {
        const r = await fetch('/api/afiliados/yo', { credentials: 'include' });
        datos = r.ok ? await r.json() : null;
    }
    window.afAbrir = async function () {
        document.getElementById('afVelo')?.remove();
        document.body.insertAdjacentHTML('beforeend', `<div class="af-velo" id="afVelo" onclick="if(event.target===this)afCerrar()"><div class="af-hoja" id="afHoja"><p class="af-cargando">Cargando…</p></div></div>`);
        await cargar(); pintar();
    };
    window.afCerrar = () => document.getElementById('afVelo')?.remove();

    function pintar() {
        const h = $('afHoja'); if (!h) return;
        if (!datos) { h.innerHTML = '<p class="af-cargando">No se pudo cargar. Revisa tu conexión.</p>' + cerrarBtn(); return; }
        const pct = datos.porcentaje, dias = datos.dias;
        if (!datos.afiliada) {
            h.innerHTML = `${cerrarBtn()}
              <p class="af-etq">Programa de afiliadas</p>
              <h2 class="af-titulo">Gana con Nació la Reina</h2>
              <p class="af-intro">Recomienda la app a otras mujeres y gana el <b>${pct}%</b> de lo que pagan por Premium, <b>cada mes</b> mientras sigan suscritas.</p>
              <div class="af-pasos">
                <div><span>1</span><p><b>Únete</b> y recibe tu enlace personal.</p></div>
                <div><span>2</span><p><b>Compártelo</b> en tus redes, tu WhatsApp o con tus amigas.</p></div>
                <div><span>3</span><p><b>Cobra sola:</b> cuando alguien paga Premium con tu enlace, tu comisión se te deposita automáticamente.</p></div>
              </div>
              <div class="af-ejemplo">Por ejemplo: si 10 personas pagan el plan mensual con tu enlace, ganas unos <b>${dinero(699 * pct / 100 * 10)}</b> cada mes.</div>
              <button type="button" class="af-btn" onclick="afUnirme(this)">Quiero ser afiliada 💗</button>
              <p class="af-letra">Las comisiones se pagan ${dias} días después de cada cobro, por si hay algún reembolso. Al recomendar la app en redes, di que es un enlace de afiliada (por ejemplo «#afiliada»).</p>`;
            return;
        }
        const pausada = datos.estado !== 'activa';
        h.innerHTML = `${cerrarBtn()}
          <p class="af-etq">Programa de afiliadas</p>
          <h2 class="af-titulo">Gana con Nació la Reina</h2>
          ${pausada ? '<p class="af-aviso">Tu enlace está en pausa. Escríbenos si tienes dudas.</p>' : ''}
          <p class="af-sub">Tu enlace personal</p>
          <div class="af-enlace"><input readonly value="${esc(datos.enlace)}" id="afEnlace" onclick="this.select()"><button type="button" onclick="afCopiar()">Copiar</button></div>
          <div class="af-fila-btn"><button type="button" class="af-btn-sec" onclick="afCompartir()">📲 Compartir</button><span class="af-cod">Código: <b>${esc(datos.codigo)}</b></span></div>
          <div class="af-numeros">
            <div><b>${datos.clics}</b><small>visitas</small></div>
            <div><b>${datos.registradas}</b><small>se registraron</small></div>
            <div><b>${datos.activas}</b><small>con Premium</small></div>
          </div>
          <div class="af-dinero">
            <div><small>Por pagarte</small><b>${dinero(datos.pendiente)}</b></div>
            <div><small>Ya cobrado</small><b>${dinero(datos.pagado)}</b></div>
          </div>
          ${datos.cobros_listos
            ? `<p class="af-ok">✓ Tu cuenta para cobrar está lista. Los pagos llegan solos.</p><button type="button" class="af-btn-sec af-ancho" onclick="afStripe(this)">Ver mis pagos en Stripe</button>`
            : `<div class="af-conectar"><b>Conecta tu cuenta para cobrar</b><p>Pon tus datos y tu banco una sola vez en Stripe (la plataforma de pagos). Después tus comisiones se depositan automáticamente.</p>
               <button type="button" class="af-btn" onclick="afStripe(this)">${datos.stripe ? 'Terminar de conectar mi cuenta' : 'Conectar mi cuenta'}</button></div>`}
          ${datos.ultimas.length ? `<p class="af-sub">Últimas comisiones</p><div class="af-lista">${datos.ultimas.map(c => `<div><span>${new Date(c.fecha).toLocaleDateString('es')}</span><b>${dinero(c.monto)}</b><i class="af-e-${c.estado}">${c.estado === 'pagada' ? 'Pagada' : c.estado === 'anulada' ? 'Anulada (reembolso)' : 'Se paga el ' + new Date(c.disponible).toLocaleDateString('es')}</i></div>`).join('')}</div>` : ''}
          <p class="af-letra">Ganas el ${datos.porcentaje}% de cada pago de Premium de las personas que llegan con tu enlace, cada mes mientras sigan suscritas. Cada comisión se paga ${dias} días después del cobro. Al compartir en redes, di que es un enlace de afiliada (#afiliada).</p>`;
    }
    const cerrarBtn = () => '<button type="button" class="af-x" onclick="afCerrar()" aria-label="Cerrar">×</button>';

    window.afUnirme = async function (b) {
        b.disabled = true; b.textContent = 'Un momento…';
        const r = await fetch('/api/afiliados/unirme', { method: 'POST', credentials: 'include' });
        if (!r.ok) { b.disabled = false; b.textContent = 'Quiero ser afiliada 💗'; alert('No se pudo. Intenta de nuevo.'); return; }
        await cargar(); pintar();
    };
    window.afCopiar = async function () {
        const i = $('afEnlace');
        try { await navigator.clipboard.writeText(i.value); } catch (e) { i.select(); document.execCommand('copy'); }
        const b = i.nextElementSibling; b.textContent = '¡Copiado!'; setTimeout(() => { b.textContent = 'Copiar'; }, 1600);
    };
    window.afCompartir = async function () {
        const texto = 'Estoy usando Nació la Reina, una app para cuidarte, quererte y florecer 🌸 Pruébala aquí (enlace de afiliada):';
        const url = datos.enlace;
        if (navigator.share) { try { await navigator.share({ title: 'Nació la Reina', text: texto, url }); } catch (e) { } }
        else window.open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + url), '_blank');
    };
    window.afStripe = async function (b) {
        const t = b.textContent; b.disabled = true; b.textContent = 'Abriendo Stripe…';
        const r = await fetch('/api/afiliados/conectar', { method: 'POST', credentials: 'include' });
        const j = await r.json().catch(() => ({}));
        b.disabled = false; b.textContent = t;
        if (j.url) location.href = j.url; else alert(j.error || 'No se pudo abrir Stripe.');
    };

    // al volver de Stripe, abrir la pantalla otra vez
    try {
        const q = new URLSearchParams(location.search), v = q.get('afiliada');
        if (v) {
            q.delete('afiliada'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
            window.addEventListener('load', () => setTimeout(() => window.afAbrir(), 1800));
        }
    } catch (e) { }
})();
