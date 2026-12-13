// Llave del Journal / Mi Diario: sin comprar se ve un adelanto (enero); con la llave, todo.
// La llave llega por correo al comprar («…/journal/?llave=EF-XXXX-XXXX») y sirve en hasta 5 aparatos.
(() => {
  const APP = location.pathname.startsWith('/diario') ? 'diario' : location.pathname.startsWith('/planner') ? 'planner' : 'journal';
  const NOMBRE = { diario: 'Mi Diario 2027', planner: 'Mi Planner 2027', journal: 'Mi Journal de Amor Propio 2027' }[APP];
  const CORTO = { diario: 'diario', planner: 'planner', journal: 'journal' }[APP];
  const NOMBRES = { diario: 'Mi Diario', journal: 'Mi Journal de Amor Propio', planner: 'Mi Planner de Autocuidado', catalogo: 'el Armador de catálogo', ambos: 'el Journal y el Diario' };
  const otraApp = j => `Esta llave es de ${NOMBRES[j.de] || 'otro producto'}, no de este. Ábrela aquí: ${location.host}${new URL(j.enlace, location.href).pathname}`;
  const K = 'ef-llave-' + APP, OK = 'ef-llave-ok-' + APP;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
  let disp = ls.get('ef-aparato'); if (!disp) { disp = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)).slice(0, 36); ls.set('ef-aparato', disp); }
  let abierto = ls.get(OK) === '1';
  const LL = window.LLAVE = {
    get abierto() { return abierto; },
    // hasta qué página se puede ver sin comprar: todo enero
    limite: () => { const IR = (window.EJ || window.ED || {}).IR || {}; return IR.mes1 != null ? IR.mes1 - 1 : 12; },
    puede: n => abierto || n <= LL.limite(),
    bloqueo,
  };
  async function verificar(llave) {
    try {
      const r = await fetch('/api/llave', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: APP, llave: llave || '', disp }) });
      const j = await r.json();
      if (j.ok) { abierto = true; ls.set(OK, '1'); if (llave) ls.set(K, llave); }
      else if (llave && (j.motivo === 'no_vale')) { abierto = false; ls.set(OK, '0'); }
      return j;
    } catch (e) { return { ok: abierto, sinRed: true }; }   // sin internet: se respeta lo que ya sabíamos
  }
  // 1) ¿viene con la llave en el enlace del correo?
  const q = new URLSearchParams(location.search), deUrl = q.get('llave');
  if (deUrl) {
    history.replaceState(null, '', location.pathname);
    verificar(deUrl.toUpperCase()).then(j => aviso(j.ok ? '¡Listo! Tu ' + CORTO + ' completo ya es tuyo 💗' : j.motivo === 'limite' ? 'Esta llave ya se usa en 5 aparatos. Escríbenos y te la liberamos.' : j.motivo === 'otra_app' ? otraApp(j) : 'Esa llave no es válida.'));
  } else {
    // 2) revisa en silencio la llave guardada (o si es la administradora)
    verificar(ls.get(K) || '');
  }
  function aviso(t) {
    const d = document.createElement('div'); d.className = 'llave-aviso'; d.textContent = t; document.body.appendChild(d);
    setTimeout(() => d.remove(), t.length > 60 ? 8000 : 4200);
  }
  function bloqueo() {
    if (document.getElementById('llaveVelo')) return;
    const v = document.createElement('div'); v.id = 'llaveVelo'; v.className = 'llave-velo';
    v.innerHTML = `<div class="llave-hoja">
      <div class="llave-flor">🌸</div>
      <p class="llave-sup">Te gustó el adelanto</p>
      <h2>Consigue tu ${CORTO} completo</h2>
      <p>${APP === 'planner' ? 'En el adelanto puedes probar con 2 hábitos y 3 citas. Para usarlo sin límites y que te avise de tus citas, consigue el tuyo: es tuyo para siempre.' : 'Disfrutaste enero completo. Para seguir con los otros 11 meses, consigue el tuyo: es tuyo para siempre y lo usas en tu teléfono, tablet y computadora.'}</p>
      <a class="llave-btn" href="/tienda/llevar/${APP}">💗 Conseguir el mío</a>
      <details><summary>Ya lo compré</summary>
        <p class="llave-ayuda">Toca el botón del correo de tu compra, o escribe aquí tu llave:</p>
        <div class="llave-fila"><input id="llaveTxt" placeholder="EF-XXXX-XXXX" autocapitalize="characters" autocomplete="off"><button id="llaveOk">Abrir</button></div>
        <p class="llave-err" id="llaveErr"></p>
      </details>
      <button class="llave-cerrar" id="llaveCerrar">Seguir viendo el adelanto</button></div>`;
    document.body.appendChild(v);
    v.querySelector('#llaveCerrar').onclick = () => v.remove();
    v.onclick = e => { if (e.target === v) v.remove(); };
    v.querySelector('#llaveOk').onclick = async () => {
      const t = v.querySelector('#llaveTxt').value.trim().toUpperCase(); if (!t) return;
      const j = await verificar(t);
      if (j.ok) { v.remove(); aviso('¡Listo! Ya tienes todo abierto 💗'); }
      else v.querySelector('#llaveErr').textContent = j.motivo === 'limite' ? 'Esta llave ya se usa en 5 aparatos. Escríbenos y te la liberamos.' : j.sinRed ? 'Necesitas internet para abrirlo la primera vez.' : j.motivo === 'otra_app' ? otraApp(j) : 'Esa llave no es válida. Revisa el correo de tu compra.';
    };
  }
  const css = document.createElement('style');
  css.textContent = `.llave-velo{position:fixed;inset:0;background:rgba(60,30,50,.45);display:flex;align-items:center;justify-content:center;z-index:9999;padding:18px;backdrop-filter:blur(3px)}
  .llave-hoja{background:#FFFBF8;border-radius:26px;max-width:400px;width:100%;padding:26px 24px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.25);font-family:'Lora',Georgia,serif;color:#4E3446}
  .llave-flor{font-size:2.2rem}.llave-sup{font:600 11px 'Poppins',sans-serif;letter-spacing:2px;text-transform:uppercase;color:#B8924A;margin:.4rem 0 .2rem}
  .llave-hoja h2{font-family:'GV','Great Vibes',cursive;font-weight:400;font-size:2.3rem;color:#8B4789;margin:.1rem 0 .5rem;line-height:1.15}
  .llave-hoja p{font-size:.95rem;line-height:1.55;margin:.3rem 0 1rem}
  .llave-btn{display:block;background:linear-gradient(135deg,#B566A8,#8B4789);color:#fff;text-decoration:none;font:600 1rem 'Poppins',sans-serif;padding:14px;border-radius:999px;box-shadow:0 8px 20px rgba(139,71,137,.3)}
  .llave-hoja details{margin-top:14px;text-align:left}.llave-hoja summary{cursor:pointer;color:#8B4789;font:500 .9rem 'Poppins',sans-serif;text-align:center}
  .llave-ayuda{font-size:.85rem!important;color:#7A6372}.llave-fila{display:flex;gap:8px}.llave-fila input{flex:1;padding:11px 12px;border:1.5px solid #EAD6E0;border-radius:12px;font:500 1rem 'Poppins',sans-serif;letter-spacing:1px;text-transform:uppercase}
  .llave-fila button{border:0;border-radius:12px;background:#8B4789;color:#fff;font:600 .95rem 'Poppins',sans-serif;padding:0 16px}
  .llave-err{color:#B0386A;font-size:.85rem!important;margin:.4rem 0 0!important}
  .llave-cerrar{border:0;background:none;color:#9A8590;font:.85rem 'Poppins',sans-serif;margin-top:12px;text-decoration:underline;cursor:pointer}
  .llave-aviso{position:fixed;left:50%;top:18px;transform:translateX(-50%);background:#4E3446;color:#fff;padding:12px 18px;border-radius:999px;font:500 .9rem 'Poppins',sans-serif;z-index:10000;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90%;text-align:center}`;
  document.head.appendChild(css);
})();
