// 🔒 Candado del Diario: un código de 4 números (y Face ID / huella si el teléfono lo tiene).
// Se guarda solo en este aparato (es para que nadie que agarre el teléfono lea su diario).
(() => {
  // en las apps del Journal / Mi Diario se configura antes con window.EF_CANDADO_CFG
  const CFG = Object.assign({ clave: 'ef-candado', cosa: 'diario', libro: false, app: 'diario' }, window.EF_CANDADO_CFG || {});
  const K = CFG.clave, COSA = CFG.cosa;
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
    else if (abierto && salioEn && Date.now() - salioEn > 60000 && leer()) { abierto = false; if (CFG.libro || enDiario()) document.dispatchEvent(new Event('ef-candado-cerrar')); }
  });
  const enDiario = () => document.getElementById('seccion-diario')?.classList.contains('activa');

  // cada vez que se abre la sección del diario
  const orig = window.mostrarSeccion;
  if (typeof orig === 'function') {
    window.mostrarSeccion = function (id) {
      const r = orig.apply(this, arguments);
      if (id === 'diario') botonAjuste();
      else if (leer()) abierto = false;   // al salir del diario se vuelve a cerrar
      return r;
    };
  }

  // ---------- pantalla del candado ----------
  // candado antiguo en forma de corazón, de bronce dorado
  const CANDADO = `<svg class="cd-candado" viewBox="0 0 120 150" aria-hidden="true"><defs>
    <linearGradient id="cdOro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCEDB9"/><stop offset=".35" stop-color="#DDB257"/><stop offset=".62" stop-color="#A97A27"/><stop offset=".85" stop-color="#EBCB76"/><stop offset="1" stop-color="#B98B33"/></linearGradient>
    <linearGradient id="cdArco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C6E22"/><stop offset=".4" stop-color="#FBEBB5"/><stop offset=".7" stop-color="#D9AE52"/><stop offset="1" stop-color="#8C6420"/></linearGradient>
    <radialGradient id="cdLuz" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <g class="cd-arco"><path d="M34 66V42a26 26 0 0 1 52 0v24" fill="none" stroke="url(#cdArco)" stroke-width="10" stroke-linecap="round"/><path d="M34 66V42a26 26 0 0 1 52 0v24" fill="none" stroke="#6B4612" stroke-opacity=".35" stroke-width="1.2"/></g>
    <path d="M60 146C28 124 8 104 8 82 8 66 20 56 34 56c11 0 20 6 26 15 6-9 15-15 26-15 14 0 26 10 26 26 0 22-20 42-52 64Z" fill="url(#cdOro)" stroke="#7A5418" stroke-width="2"/>
    <path d="M60 136C33 117 17 101 17 83c0-12 9-19 18-19 10 0 18 7 25 17 7-10 15-17 25-17 9 0 18 7 18 19 0 18-16 34-43 53Z" fill="none" stroke="#8C6420" stroke-width="1.3" stroke-dasharray="2.4 2.6" opacity=".85"/>
    <g fill="#7A5418" opacity=".75"><circle cx="60" cy="125" r="2.2"/><path d="M53 121c2 1 4 3 5 5-3 0-5-2-5-5Zm14 0c-2 1-4 3-5 5 3 0 5-2 5-5Z"/><circle cx="27" cy="76" r="1.8"/><circle cx="93" cy="76" r="1.8"/></g>
    <g class="cd-ojo"><path d="M60 82a8 8 0 0 1 5 14.2l3 17H52l3-17A8 8 0 0 1 60 82Z" fill="#2B190C" stroke="#6B4612" stroke-width="1.4"/></g>
    <path d="M60 146C28 124 8 104 8 82 8 66 20 56 34 56c11 0 20 6 26 15 6-9 15-15 26-15 14 0 26 10 26 26 0 22-20 42-52 64Z" fill="url(#cdLuz)"/>
    <g class="cd-chispas" fill="#FCEDB9"><path d="M14 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M104 22l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z"/><path d="M108 112l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z"/></g></svg>`;
  function pantalla(html) {
    let v = document.getElementById('candado');
    if (!v) { v = document.createElement('div'); v.id = 'candado'; document.body.appendChild(v); }
    v.innerHTML = `<div class="cd-caja">${html}</div>`; return v;
  }
  function teclado(titulo, sub, alListo, extra = '') {
    let pin = '';
    const v = pantalla(`${CANDADO}<h2>${titulo}</h2><p class="cd-sub">${sub}</p>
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

  let resolver = null;
  const listo = ok => { const r = resolver; resolver = null; r && r(ok); };
  async function abrirCandado() {   // el candado se abre y se desvanece
    abierto = true;
    const v = document.getElementById('candado');
    if (v) { v.classList.add('cd-abre'); window.efSonidos?.clic(0, 2300, .55); window.efSonidos?.clic(.12, 3200, .4); await new Promise(r => setTimeout(r, 1100)); }
    cerrar(); listo(true);
  }
  function pedir() {
    const c = leer(); if (!c) return Promise.resolve(true);
    if (resolver) listo(false);
    const prom = new Promise(r => { resolver = r; });
    const v = teclado(`Tu ${COSA} es privado`, 'Escribe tu código secreto', async (p, v) => {
      if (await huella(c.sal, p) === c.h) abrirCandado(); else error(v, 'Ese no es tu código');
    }, `${c.bio ? '<button type="button" class="cd-bio" id="cdBio">✨ Usar Face ID / huella</button>' : ''}
        <button type="button" class="cd-link" id="cdOlvide">Olvidé mi código</button>
        <button type="button" class="cd-link" id="cdSalir">Volver</button>`);
    v.querySelector('#cdSalir').onclick = () => { cerrar(); listo(false); };
    v.querySelector('#cdOlvide').onclick = olvide;
    if (c.bio) { v.querySelector('#cdBio').onclick = conBio; conBio(); }
    return prom;
  }
  window.efCandado = { activo: () => !!leer(), pedir, ajustes: () => ajustes() };
  async function conBio() {
    const c = leer(); if (!c || !c.bio) return;
    try {
      await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: deB64(c.bio) }], userVerification: 'required', timeout: 60000 } });
      abrirCandado();
    } catch (e) { /* canceló: puede usar el código */ }
  }
  function olvide() {
    if (CFG.libro) return olvideLibro();
    pantalla(`${CANDADO}<h2>¿Olvidaste tu código?</h2>
      <p class="cd-sub">Para cuidar tu privacidad, quitamos el candado y cerramos tu sesión. Vuelve a entrar con tu correo (te llega un código) y pon un candado nuevo. Lo que escribiste en tu ${COSA} no se borra.</p>
      <button type="button" class="cd-btn" id="cdSi">Sí, cerrar sesión</button><button type="button" class="cd-link" id="cdNo">Cancelar</button>`);
    document.getElementById('cdNo').onclick = () => { const r = resolver; resolver = null; pedir().then(ok => r && r(ok)); };
    document.getElementById('cdSi').onclick = () => { guardar(null); cerrar(); listo(false); if (typeof cerrarSesion === 'function') cerrarSesion(); else location.reload(); };
  }

  function olvideLibro() {
    pantalla(`${CANDADO}<h2>¿Olvidaste tu código?</h2>
      <p class="cd-sub">Escribe la llave de tu compra (te llegó al correo, empieza con <b>EF-</b>) y quitamos el candado. Lo que escribiste no se borra.</p>
      <input id="cdLlave" class="cd-in" placeholder="EF-XXXX-XXXX" autocomplete="off" autocapitalize="characters">
      <p class="cd-err" id="cdErr"></p>
      <button type="button" class="cd-btn" id="cdSi">Quitar el candado</button><button type="button" class="cd-link" id="cdNo">Cancelar</button>`);
    document.getElementById('cdNo').onclick = () => { const r = resolver; resolver = null; pedir().then(ok => r && r(ok)); };
    document.getElementById('cdSi').onclick = async () => {
      const ll = (document.getElementById('cdLlave').value || '').trim().toUpperCase(), err = document.getElementById('cdErr');
      if (!/^EF-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(ll)) { err.textContent = 'Escríbela así: EF-XXXX-XXXX'; return; }
      err.textContent = 'Revisando…';
      try {
        let disp = ''; try { disp = localStorage.getItem('ef-aparato') || ''; } catch (e) { }
        const r = await fetch('/api/llave', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: CFG.app, llave: ll, disp }) });
        const j = await r.json();
        if (j.ok) { guardar(null); cerrar(); aviso('Candado quitado. Ya puedes entrar 💗'); listo(true); }
        else err.textContent = j.motivo === 'limite' ? 'Esa llave ya está en 5 aparatos. Escríbenos y te la liberamos.' : 'Esa llave no es válida.';
      } catch (e) { err.textContent = 'Necesitas internet para esto.'; }
    };
  }

  // ---------- poner / quitar el candado ----------
  function botonAjuste() {
    const cab = document.querySelector('#seccion-diario .dc-cab'); if (!cab) return;
    let b = document.getElementById('cdAjuste');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'cdAjuste'; b.className = 'cd-ajuste'; b.onclick = ajustes; cab.appendChild(b); }
    b.textContent = leer() ? `🗝️ Mi ${COSA} tiene llave` : `🗝️ Ponerle llave a mi ${COSA}`;
  }
  function ajustes() {
    const c = leer();
    if (!c) return crear();
    pantalla(`${CANDADO}<h2>Candado de tu ${COSA}</h2><p class="cd-sub">Tu ${COSA} pide tu código cada vez que lo abres.</p>
      <button type="button" class="cd-btn" id="cdCambiar">Cambiar mi código</button>
      ${!c.bio && window.PublicKeyCredential ? '<button type="button" class="cd-btn sec" id="cdPonBio">✨ Abrir también con Face ID / huella</button>' : ''}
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
    const v = teclado(`Ponle llave a tu ${COSA}`, 'Escoge un código secreto de 4 números', async (p1) => {
      const v2 = teclado('Escríbelo otra vez', 'Para confirmar tu código', async (p2, v2) => {
        if (p1 !== p2) return error(v2, 'No coinciden. Intenta otra vez.');
        const sal = hex(crypto.getRandomValues(new Uint8Array(12)));
        const viejo = leer() || {};
        guardar({ sal, h: await huella(sal, p1), bio: viejo.bio || null });
        abierto = true; botonAjuste();
        if (!viejo.bio && window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.().catch(() => false)) {
          pantalla(`${CANDADO}<h2>¿También con Face ID?</h2><p class="cd-sub">Así abres tu ${COSA} con tu cara o tu huella, sin escribir el código.</p>
            <button type="button" class="cd-btn" id="cdBioSi">Sí, activar</button><button type="button" class="cd-link" id="cdBioNo">Ahora no</button>`);
          document.getElementById('cdBioSi').onclick = ponerBio;
          document.getElementById('cdBioNo').onclick = () => { cerrar(); aviso(`🗝️ Tu ${COSA} ya tiene llave`); };
        } else { cerrar(); aviso(`🗝️ Tu ${COSA} ya tiene llave`); }
      }, '<button type="button" class="cd-link" id="cdNo3">Cancelar</button>');
      v2.querySelector('#cdNo3').onclick = cerrar;
    }, '<button type="button" class="cd-link" id="cdNo4">Cancelar</button>');
    v.querySelector('#cdNo4').onclick = cerrar;
  }
  async function ponerBio() {
    try {
      const cred = await navigator.credentials.create({ publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'Nació la Reina' },
        user: { id: crypto.getRandomValues(new Uint8Array(16)), name: COSA, displayName: 'Mi ' + COSA },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } });
      const c = leer(); if (c) { c.bio = b64(cred.rawId); guardar(c); }
      cerrar(); aviso(`✨ Listo: tu ${COSA} se abre con Face ID / huella`);
    } catch (e) { cerrar(); aviso('No se activó Face ID. Puedes usar tu código.'); }
  }
  function aviso(t) {
    if (typeof mostrarNotificacion === 'function') return mostrarNotificacion(t);
    const d = document.createElement('div'); d.className = 'cd-aviso'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000);
  }

  const css = document.createElement('style');
  css.textContent = `#candado{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:20px;padding-top:max(20px,env(safe-area-inset-top));
    background:radial-gradient(ellipse at 50% 30%,#5A2A4E 0%,#3A1834 45%,#1F0C1C 100%);animation:cdEntra .45s ease}
  #candado::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.13;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='84' height='84' viewBox='0 0 84 84'%3E%3Cpath d='M42 8c6 10 6 18 0 26-6-8-6-16 0-26Zm0 42c6 10 6 18 0 26-6-8-6-16 0-26ZM8 42c10-6 18-6 26 0-8 6-16 6-26 0Zm42 0c10-6 18-6 26 0-8 6-16 6-26 0Z' fill='%23F3D48A'/%3E%3Ccircle cx='42' cy='42' r='3' fill='%23F3D48A'/%3E%3Ccircle cx='0' cy='0' r='2' fill='%23F3D48A'/%3E%3Ccircle cx='84' cy='84' r='2' fill='%23F3D48A'/%3E%3C/svg%3E") 0 0/84px}
  #candado::after{content:'';position:absolute;inset:14px;border:1px solid rgba(231,198,111,.35);border-radius:18px;pointer-events:none;box-shadow:inset 0 0 0 5px rgba(0,0,0,.08),inset 0 0 0 6px rgba(231,198,111,.18)}
  @keyframes cdEntra{from{opacity:0}}
  .cd-caja{position:relative;z-index:1;width:100%;max-width:340px;text-align:center;font-family:system-ui,-apple-system,sans-serif;color:#F4E6D6}
  .cd-candado{width:96px;height:120px;display:block;margin:0 auto .3rem;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45));overflow:visible}
  .cd-arco{transform-box:fill-box;transform-origin:80% 100%;transition:transform .7s cubic-bezier(.3,1.6,.5,1)}
  .cd-chispas{opacity:0;transition:opacity .4s}
  #candado.cd-abre .cd-arco{transform:translateY(-14px) rotate(-28deg)}
  #candado.cd-abre .cd-chispas{opacity:1;animation:cdBrilla .9s ease}
  #candado.cd-abre .cd-candado{animation:cdSalta .6s ease}
  #candado.cd-abre .cd-tec,#candado.cd-abre .cd-puntos,#candado.cd-abre .cd-link,#candado.cd-abre .cd-bio,#candado.cd-abre .cd-sub{opacity:0;transition:opacity .4s}
  #candado.cd-abre{animation:cdSale .5s ease .65s forwards}
  @keyframes cdBrilla{0%{opacity:0;transform:scale(.6)}50%{opacity:1}100%{opacity:.9}}
  @keyframes cdSalta{40%{transform:scale(1.08)}}
  @keyframes cdSale{to{opacity:0}}
  .cd-ico{font-size:2.4rem}
  .cd-caja h2{font-family:'Great Vibes','GV','Playfair Display',Georgia,cursive;font-weight:400;color:#F1D58F;font-size:2.15rem;margin:.1rem 0 .1rem;text-shadow:0 2px 10px rgba(0,0,0,.35)}
  .cd-sub{color:#D9C0C9;font:italic .98rem 'Libre Baskerville',Georgia,serif;line-height:1.45;margin:0 0 .9rem}
  .cd-puntos{display:flex;gap:18px;justify-content:center;margin:.6rem 0 .2rem}
  .cd-puntos i{width:13px;height:13px;transform:rotate(45deg);border:1.6px solid #D9B56A;transition:.18s}
  .cd-puntos i.lleno{background:linear-gradient(135deg,#FCEDB9,#C8963E);border-color:#F1D58F;box-shadow:0 0 10px rgba(241,213,143,.7)}
  .cd-puntos.tiembla{animation:cdT .45s}
  @keyframes cdT{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
  .cd-err{color:#F3A9C4;font-size:.9rem;min-height:1.2em;margin:.35rem 0}
  .cd-tec{display:grid;grid-template-columns:repeat(3,70px);gap:14px;justify-content:center;margin:.4rem 0 .9rem}
  .cd-tec button{width:70px;height:70px;border-radius:50%;cursor:pointer;color:#F7E7C2;font:400 1.55rem 'Libre Baskerville',Georgia,serif;
    border:2px solid transparent;background:radial-gradient(circle at 50% 35%,#4E2445,#2C1028) padding-box,linear-gradient(135deg,#FCEDB9,#B98B33 45%,#7A5418 70%,#E7C66F) border-box;
    box-shadow:0 5px 14px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .1s}
  .cd-tec button:active{transform:scale(.94);background:radial-gradient(circle at 50% 35%,#6A3260,#3A1834) padding-box,linear-gradient(135deg,#FCEDB9,#B98B33 45%,#7A5418 70%,#E7C66F) border-box}
  .cd-btn{display:block;width:100%;border:0;border-radius:999px;padding:14px;margin:.5rem 0;background:linear-gradient(135deg,#F3D78E,#C8963E 55%,#E7C66F);color:#3A1834;font:700 1rem system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.35)}
  .cd-btn.sec{background:transparent;color:#F1D58F;border:1.5px solid rgba(241,213,143,.55);box-shadow:none}
  .cd-bio{display:block;margin:0 auto .3rem;border:1.5px solid rgba(241,213,143,.55);background:transparent;color:#F1D58F;border-radius:999px;padding:10px 18px;font:600 .95rem system-ui,sans-serif;cursor:pointer}
  .cd-link{display:block;margin:.35rem auto 0;border:0;background:none;color:#D9B9C8;font:.9rem system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:6px}
  .cd-ajuste{margin-top:.7rem;border:1.5px solid transparent;background:linear-gradient(#fff,#FFF9EF) padding-box,linear-gradient(135deg,#F3D78E,#B98B33 50%,#E7C66F) border-box;color:#7A5418;border-radius:999px;padding:8px 16px;font:italic 600 .9rem 'Libre Baskerville',Georgia,serif;cursor:pointer;box-shadow:0 3px 10px rgba(185,139,51,.18)}
  .cd-in{display:block;width:100%;box-sizing:border-box;margin:.3rem 0;border:1.5px solid rgba(241,213,143,.6);background:rgba(255,255,255,.08);color:#FBEFD6;border-radius:12px;padding:13px;font:600 1.1rem system-ui,sans-serif;text-align:center;letter-spacing:.08em}
  .cd-aviso{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#4E3446;color:#fff;padding:11px 18px;border-radius:999px;z-index:9600;font:500 .9rem system-ui,sans-serif}`;
  document.head.appendChild(css);
})();
