// «Mis compras» (en Yo): lo que la usuaria compró en la Papelería Nació la Reina, con enlace nuevo de descarga
(() => {
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const dinero = c => '$' + (Number(c || 0) / 100).toFixed(2);
    const cerrar = '<button type="button" class="af-x" onclick="mcCerrar()" aria-label="Cerrar">×</button>';
    window.mcCerrar = () => document.getElementById('mcVelo')?.remove();
    window.mcAbrir = async function () {
        mcCerrar();
        document.body.insertAdjacentHTML('beforeend', `<div class="af-velo" id="mcVelo" onclick="if(event.target===this)mcCerrar()"><div class="af-hoja" id="mcHoja"><p class="af-cargando">Cargando…</p></div></div>`);
        const h = document.getElementById('mcHoja');
        let filas = null;
        try { const r = await fetch('/api/tienda/mis-compras', { credentials: 'include' }); filas = r.ok ? await r.json() : null; } catch (e) {}
        if (!filas) { h.innerHTML = cerrar + '<p class="af-cargando">No se pudo cargar. Revisa tu conexión.</p>'; return; }
        h.innerHTML = `${cerrar}<p class="af-etq">Papelería Nació la Reina</p><h2 class="af-titulo">Mis compras</h2>` + (filas.length
            ? filas.map(f => `<div class="mc-fila">${f.foto ? `<img src="/api/tienda/foto/${f.foto}" alt="">` : '<span class="mc-sin">🌸</span>'}
                <div class="mc-info"><b>${esc(f.producto_nombre)}</b><small>${f.pagado_en ? new Date(f.pagado_en + 'Z').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) : ''} · ${dinero(f.monto_cents)}${f.formato ? ' · ' + esc(f.formato) : ''}</small>${f.resena ? `<a class="mc-resena" href="${f.resena}" target="_blank" rel="noopener">⭐ Dejar mi reseña</a>` : ''}</div>
                ${f.tipo === 'fisico' ? `<span class="mc-envio">${f.enviado_en ? '📦 Enviado' + (f.rastreo ? '<br><small>' + esc(f.rastreo) + '</small>' : '') : '💗 Preparando tu envío'}</span>` : `<button type="button" class="af-btn-sec" onclick="mcDescargar(${f.id}, this)">⬇ Descargar</button>`}</div>`).join('')
              + (filas.some(f => f.tipo !== 'fisico') ? '<p class="af-letra">Cada vez que tocas «Descargar» se crea un enlace nuevo que dura 3 días y hasta 5 descargas.</p>' : '')
            : '<p class="af-intro">Todavía no tienes compras. En la papelería hay planners impresos, stickers, tarjetas e imprimibles para ti.</p>')
            + '<button type="button" class="af-btn" onclick="window.open(\'/tienda\', \'_blank\')">Ir a la papelería 🛍️</button>';
    };
    window.mcDescargar = async function (id, b) {
        b.disabled = true; const t = b.textContent; b.textContent = 'Un momento…';
        try {
            const r = await fetch(`/api/tienda/mis-compras/${id}/enlace`, { method: 'POST', credentials: 'include' });
            const j = await r.json(); if (j.url) { location.href = j.url; return; }
        } catch (e) {}
        b.disabled = false; b.textContent = t; alert('No se pudo crear el enlace. Inténtalo otra vez.');
    };
})();
