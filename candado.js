// 🔒 Candado del Diario: un código de 4 números (y Face ID / huella si el teléfono lo tiene).
// Se guarda solo en este aparato (es para que nadie que agarre el teléfono lea su diario).
(() => {
  const K = 'ef-candado';
  const leer = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } };
  const guardar = v => { try { v ? localStorage.setItem(K, JSON.stringify(v)) : localStorage.removeItem(K); } catch (e) { } };
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const deB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const huella = async (sal, pin) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sal + ':' + pin)));
  let abierto = false, salioEn = 0;

  // vuelve a cerrarse si la app estuvo en segundo plano más de 1 minuto
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) salioEn = Date.now();
    else if (abierto && salioEn && Date.now() - salioEn > 60000 && leer()) { abierto = false; if (enDiario()) pedir(); }
  });
  const enDiario = () => document.getElementById('seccion-diario')?.classList.contains('activa');

  // cada vez que se abre la sección del diario
  const orig = window.mostrarSeccion;
  if (typeof orig === 'function') {
    window.mostrarSeccion = function (id) {
      const r = orig.apply(this, arguments);
      if (id === 'diario') { botonAjuste(); if (leer() && !abierto) pedir(); }
      else if (leer()) abierto = false;   // al salir del diario se vuelve a cerrar
      return r;
    };
  }

  // ---------- pantalla del candado ----------
  function pantalla(html) {
    let v = document.getElementById('candado');
    if (!v) { v = document.createElement('div'); v.id = 'candado'; document.body.appendChild(v); }
    v.innerHTML = `<div class="cd-caja">${html}</div>`; return v;
  }
  function teclado(titulo, sub, alListo, extra = '') {
    let pin = '';
    const v = pantalla(`<div class="cd-ico">🔒</div><h2>${titulo}</h2><p class="cd-sub">${sub}</p>
      <div class="cd-puntos">${'<i></i>'.repeat(4)}</div><p class="cd-err" id="cdErr"></p>
      <div class="cd-tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(n => n === '' ? '<span></span>' : `<button type="button" data-n="${n}">${n}</button>`).join('')}</div>${extra}`);
    const puntos = () => v.querySelectorAll('.cd-puntos i').forEach((p, i) => p.classList.toggle('lleno', i < pin.length));
    v.querySelectorAll('.cd-tec button').forEach(b => b.onclick = async () => {
      const n = b.dataset.n;
      if (n === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += n;
      puntos(); v.querySelector('#cdErr').textContent = '';
      if (pin.length === 4) { const p = pin; pin = ''; setTimeout(puntos, 180); await alListo(p, v); }
    });
    return v;
  }
  const cerrar = () => document.getElementById('candado')?.remove();
  const error = (v, t) => { v.querySelector('#cdErr').textContent = t; v.querySelector('.cd-puntos').classList.add('tiembla'); setTimeout(() => v.querySelector('.cd-puntos')?.classList.remove('tiembla'), 500); };

  async function pedir() {
    const c = leer(); if (!c) return;
    const v = teclado('Tu diario es privado', 'Escribe tu código para entrar', async (p, v) => {
      if (await huella(c.sal, p) === c.h) { abierto = true; cerrar(); } else error(v, 'Ese no es tu código');
    }, `${c.bio ? '<button type="button" class="cd-bio" id="cdBio">🙂 Usar Face ID / huella</button>' : ''}
        <button type="button" class="cd-link" id="cdOlvide">Olvidé mi código</button>
        <button type="button" class="cd-link" id="cdSalir">Volver</button>`);
    v.querySelector('#cdSalir').onclick = () => { cerrar(); window.mostrarSeccion && mostrarSeccion('hoy'); };
    v.querySelector('#cdOlvide').onclick = olvide;
    if (c.bio) { v.querySelector('#cdBio').onclick = conBio; conBio(); }
  }
  async function conBio() {
    const c = leer(); if (!c || !c.bio) return;
    try {
      await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: deB64(c.bio) }], userVerification: 'required', timeout: 60000 } });
      abierto = true; cerrar();
    } catch (e) { /* canceló: puede usar el código */ }
  }
  function olvide() {
    pantalla(`<div class="cd-ico">💌</div><h2>¿Olvidaste tu código?</h2>
      <p class="cd-sub">Para cuidar tu privacidad, quitamos el candado y cerramos tu sesión. Vuelve a entrar con tu correo (te llega un código) y pon un candado nuevo. Lo que escribiste en tu diario no se borra.</p>
      <button type="button" class="cd-btn" id="cdSi">Sí, cerrar sesión</button><button type="button" class="cd-link" id="cdNo">Cancelar</button>`);
    document.getElementById('cdNo').onclick = pedir;
    document.getElementById('cdSi').onclick = () => { guardar(null); cerrar(); if (typeof cerrarSesion === 'function') cerrarSesion(); else location.reload(); };
  }

  // ---------- poner / quitar el candado ----------
  function botonAjuste() {
    const cab = document.querySelector('#seccion-diario .dc-cab'); if (!cab) return;
    let b = document.getElementById('cdAjuste');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'cdAjuste'; b.className = 'cd-ajuste'; b.onclick = ajustes; cab.appendChild(b); }
    b.textContent = leer() ? '🔒 Diario con candado' : '🔓 Ponerle candado';
  }
  function ajustes() {
    const c = leer();
    if (!c) return crear();
    pantalla(`<div class="cd-ico">🔒</div><h2>Candado del diario</h2><p class="cd-sub">Tu diario pide tu código cada vez que lo abres.</p>
      <button type="button" class="cd-btn" id="cdCambiar">Cambiar mi código</button>
      ${!c.bio && window.PublicKeyCredential ? '<button type="button" class="cd-btn sec" id="cdPonBio">🙂 Abrir también con Face ID / huella</button>' : ''}
      <button type="button" class="cd-btn sec" id="cdQuitar">Quitar el candado</button>
      <button type="button" class="cd-link" id="cdCerrar">Cerrar</button>`);
    document.getElementById('cdCerrar').onclick = cerrar;
    document.getElementById('cdCambiar').onclick = crear;
    document.getElementById('cdPonBio')?.addEventListener('click', ponerBio);
    document.getElementById('cdQuitar').onclick = () => {
      const v = teclado('Quitar el candado', 'Escribe tu código actual', async (p, v) => {
        if (await huella(c.sal, p) === c.h) { guardar(null); abierto = true; cerrar(); botonAjuste(); aviso('Candado quitado'); } else error(v, 'Ese no es tu código');
      }, '<button type="button" class="cd-link" id="cdNo2">Cancelar</button>');
      v.querySelector('#cdNo2').onclick = cerrar;
    };
  }
  function crear() {
    const v = teclado('Ponle candado a tu diario', 'Escoge un código de 4 números', async (p1) => {
      const v2 = teclado('Escríbelo otra vez', 'Para confirmar tu código', async (p2, v2) => {
        if (p1 !== p2) return error(v2, 'No coinciden. Intenta otra vez.');
        const sal = hex(crypto.getRandomValues(new Uint8Array(12)));
        const viejo = leer() || {};
        guardar({ sal, h: await huella(sal, p1), bio: viejo.bio || null });
        abierto = true; botonAjuste();
        if (!viejo.bio && window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.().catch(() => false)) {
          pantalla(`<div class="cd-ico">🙂</div><h2>¿También con Face ID?</h2><p class="cd-sub">Así abres tu diario con tu cara o tu huella, sin escribir el código.</p>
            <button type="button" class="cd-btn" id="cdBioSi">Sí, activar</button><button type="button" class="cd-link" id="cdBioNo">Ahora no</button>`);
          document.getElementById('cdBioSi').onclick = ponerBio;
          document.getElementById('cdBioNo').onclick = () => { cerrar(); aviso('🔒 Tu diario ya tiene candado'); };
        } else { cerrar(); aviso('🔒 Tu diario ya tiene candado'); }
      }, '<button type="button" class="cd-link" id="cdNo3">Cancelar</button>');
      v2.querySelector('#cdNo3').onclick = cerrar;
    }, '<button type="button" class="cd-link" id="cdNo4">Cancelar</button>');
    v.querySelector('#cdNo4').onclick = cerrar;
  }
  async function ponerBio() {
    try {
      const cred = await navigator.credentials.create({ publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'Ella Florece' },
        user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'diario', displayName: 'Mi diario' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } });
      const c = leer(); if (c) { c.bio = b64(cred.rawId); guardar(c); }
      cerrar(); aviso('🙂 Listo: tu diario se abre con Face ID / huella');
    } catch (e) { cerrar(); aviso('No se activó Face ID. Puedes usar tu código.'); }
  }
  function aviso(t) {
    if (typeof mostrarNotificacion === 'function') return mostrarNotificacion(t);
    const d = document.createElement('div'); d.className = 'cd-aviso'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000);
  }

  const css = document.createElement('style');
  css.textContent = `#candado{position:fixed;inset:0;z-index:9500;background:linear-gradient(160deg,#FBF1F5,#F3E2EC);display:flex;align-items:center;justify-content:center;padding:20px;padding-top:max(20px,env(safe-area-inset-top))}
  .cd-caja{width:100%;max-width:340px;text-align:center;font-family:system-ui,-apple-system,sans-serif;color:#4E3446}
  .cd-ico{font-size:2.4rem}.cd-caja h2{font-family:'Playfair Display',Georgia,serif;color:#7A3E7E;font-size:1.45rem;margin:.4rem 0 .3rem}
  .cd-sub{color:#8B6F7C;font-size:.93rem;line-height:1.45;margin:0 0 1rem}
  .cd-puntos{display:flex;gap:16px;justify-content:center;margin:.6rem 0 .2rem}.cd-puntos i{width:16px;height:16px;border-radius:50%;border:2px solid #B57AA8;transition:.15s}
  .cd-puntos i.lleno{background:#8B4789;border-color:#8B4789}.cd-puntos.tiembla{animation:cdT .45s}
  @keyframes cdT{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
  .cd-err{color:#B0386A;font-size:.88rem;min-height:1.2em;margin:.3rem 0}
  .cd-tec{display:grid;grid-template-columns:repeat(3,72px);gap:14px;justify-content:center;margin:.4rem 0 1rem}
  .cd-tec button{width:72px;height:72px;border-radius:50%;border:0;background:#fff;font-size:1.6rem;color:#5E3A57;box-shadow:0 4px 14px rgba(139,71,137,.12);cursor:pointer}
  .cd-tec button:active{background:#F3DCE8}
  .cd-btn{display:block;width:100%;border:0;border-radius:999px;padding:14px;margin:.5rem 0;background:linear-gradient(135deg,#B566A8,#8B4789);color:#fff;font:600 1rem system-ui,sans-serif;cursor:pointer}
  .cd-btn.sec{background:#fff;color:#8B4789;border:1.5px solid #E3C3D5}
  .cd-bio{display:block;margin:0 auto .3rem;border:1.5px solid #E3C3D5;background:#fff;color:#8B4789;border-radius:999px;padding:10px 18px;font:600 .95rem system-ui,sans-serif;cursor:pointer}
  .cd-link{display:block;margin:.4rem auto 0;border:0;background:none;color:#A06A92;font:.9rem system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:6px}
  .cd-ajuste{margin-top:.6rem;border:1.5px solid #EBC9DA;background:#fff;color:#8B4789;border-radius:999px;padding:7px 14px;font:600 .85rem system-ui,sans-serif;cursor:pointer}
  .cd-aviso{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#4E3446;color:#fff;padding:11px 18px;border-radius:999px;z-index:9600;font:500 .9rem system-ui,sans-serif}`;
  document.head.appendChild(css);
})();
