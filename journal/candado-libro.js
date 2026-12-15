// 🗝️ Journal / Mi Diario: el librito se abre con una llave antigua que gira y suelta la correa.
// Si la dueña le pone código, primero sale el candado de corazón (código o Face ID).
(() => {
  const APP = location.pathname.startsWith('/diario') ? 'diario' : 'journal';
  window.EF_CANDADO_CFG = { clave: 'ef-candado-' + APP, cosa: APP === 'diario' ? 'diario' : 'journal', libro: true, app: APP };
  let abierto = false, guardada = 0, ocupado = false;

  // ---------- sonidos ----------
  let ac;
  const audio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } return ac; };
  function ruido(dur, f1, f2, vol, q = 0.7) {
    try {
      const a = audio(), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), 1.6); }
      const s = a.createBufferSource(); s.buffer = buf;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f1, a.currentTime); bp.frequency.linearRampToValueAtTime(f2, a.currentTime + dur);
      const g = a.createGain(); g.gain.value = vol; s.connect(bp); bp.connect(g); g.connect(a.destination); s.start();
    } catch (e) { }
  }
  function clic(cuando = 0, tono = 2600, vol = 0.5) {
    try {
      const a = audio(), t = a.currentTime + cuando, n = Math.floor(a.sampleRate * 0.05), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.12));
      const s = a.createBufferSource(); s.buffer = buf;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = tono; bp.Q.value = 3;
      const g = a.createGain(); g.gain.value = vol; s.connect(bp); bp.connect(g); g.connect(a.destination); s.start(t);
    } catch (e) { }
  }
  window.efSonidos = window.efSonidos || { hoja: () => ruido(0.42, 1800, 3800, 0.3), clic };
  const sonLlave = () => { ruido(0.35, 3500, 5200, 0.12, 2); clic(0.55, 2100, 0.55); clic(0.68, 3100, 0.45); };

  // ---------- dibujos ----------
  const ORO = `<linearGradient id="clOro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBEBB5"/><stop offset=".35" stop-color="#D9AE52"/><stop offset=".62" stop-color="#A97A27"/><stop offset=".85" stop-color="#E7C66F"/><stop offset="1" stop-color="#B98B33"/></linearGradient>`;
  const CERRADURA = `<svg viewBox="0 0 100 132" aria-hidden="true"><defs>${ORO}<radialGradient id="clBrillo" cx=".35" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <path d="M50 3C62 3 70 10 72 18C85 18 96 27 96 41V91C96 105 85 113 72 113C70 122 62 129 50 129C38 129 30 122 28 113C15 113 4 105 4 91V41C4 27 15 18 28 18C30 10 38 3 50 3Z" fill="url(#clOro)" stroke="#7A5418" stroke-width="1.6"/>
    <path d="M50 11C59 11 64 17 65 24C77 24 88 31 88 43V89C88 100 78 106 66 106C64 114 58 121 50 121C42 121 36 114 34 106C22 106 12 100 12 89V43C12 31 23 24 35 24C36 17 41 11 50 11Z" fill="none" stroke="#8C6420" stroke-width="1.3" stroke-dasharray="2.2 2.4" opacity=".8"/>
    <g fill="#7A5418" opacity=".72"><circle cx="50" cy="19" r="2"/><circle cx="50" cy="114" r="2"/><path d="M43 17c2 0 4 1 5 2-2 1-4 1-5-2Zm14 0c-2 0-4 1-5 2 2 1 4 1 5-2Zm-14 99c2 0 4-1 5-2-2-1-4-1-5 2Zm14 0c-2 0-4-1-5-2 2-1 4-1 5 2Z"/></g>
    <circle cx="20" cy="66" r="3" fill="#8C6420"/><circle cx="80" cy="66" r="3" fill="#8C6420"/>
    <path d="M50 48a10 10 0 0 1 6 18l4 22H40l4-22a10 10 0 0 1 6-18Z" fill="#2B190C" stroke="#6B4612" stroke-width="1.6"/>
    <path d="M50 3C62 3 70 10 72 18C85 18 96 27 96 41V91C96 105 85 113 72 113C70 122 62 129 50 129C38 129 30 122 28 113C15 113 4 105 4 91V41C4 27 15 18 28 18C30 10 38 3 50 3Z" fill="url(#clBrillo)"/></svg>`;
  const LLAVE = `<svg viewBox="0 0 50 170" aria-hidden="true"><defs><linearGradient id="clOroL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B98B33"/><stop offset=".45" stop-color="#FBEBB5"/><stop offset=".7" stop-color="#D9AE52"/><stop offset="1" stop-color="#9C6E22"/></linearGradient></defs>
    <g fill="none" stroke="url(#clOroL)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M25 46C12 38 6 28 9 18 12 8 22 6 25 15 28 6 38 8 41 18 44 28 38 38 25 46Z"/><path d="M25 37C19 32 17 27 19 23 21 19 24 20 25 23 26 20 29 19 31 23 33 27 31 32 25 37Z" stroke-width="2.4"/></g>
    <circle cx="25" cy="4" r="3.2" fill="url(#clOroL)"/><rect x="21.5" y="46" width="7" height="110" rx="3" fill="url(#clOroL)"/>
    <rect x="17" y="54" width="16" height="5" rx="2.5" fill="url(#clOroL)"/><rect x="18.5" y="63" width="13" height="4" rx="2" fill="url(#clOroL)"/>
    <path d="M28 132h14v8h-6v5h6v9H28Z" fill="url(#clOroL)"/><path d="M21.5 150h7v18h-7z" fill="url(#clOroL)"/></svg>`;

  const nombre = () => {
    try { const E = window.EJ; const p = E.P.find(x => x.tipo === 'pertenece'); return p ? String(E.KV[p.id + ':nombre'] || '').trim() : ''; } catch (e) { return ''; }
  };
  const esc = t => String(t || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const correa = () => `<div class="cl-correa"><div class="cl-cerradura" role="button" tabindex="0" aria-label="Abrir con la llave">${CERRADURA}<div class="cl-llave">${LLAVE}</div></div></div>`;

  const CL = window.CANDADO_LIBRO = {
    // lo que se agrega a la portada: el nombre de la dueña y la correa con la cerradura
    portadaExtra: () => {
      const n = nombre();
      return (n ? `<div class="cl-nombre">de ${esc(n)}</div>` : '') + (abierto ? '' : correa());
    },
    puede: n => abierto || n === 0,
    inicio: c => { guardada = c; return 0; },
    abrir,
  };

  async function abrir(n) {
    if (ocupado) return; ocupado = true; audio();
    try {
      if (window.efCandado && efCandado.activo()) { const ok = await efCandado.pedir(); if (!ok) return; }
      const c = document.querySelector('.cl-correa');
      if (c) { c.classList.add('llave'); sonLlave(); await espera(950); c.classList.add('suelta'); await espera(480); }
      abierto = true;
      const E = window.EJ; if (!E) return;
      const destino = n <= 2 ? 1 : n;   // al abrir desde la portada, siempre la primera hoja: la que explica cómo usarlo
      E.irA(destino);
    } finally { ocupado = false; }
  }
  const espera = ms => new Promise(r => setTimeout(r, ms));

  // tocar la cerradura abre el librito
  document.addEventListener('click', ev => { if (ev.target.closest('.cl-cerradura')) { ev.stopPropagation(); abrir(1); } }, true);
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest?.('.cl-cerradura')) { ev.preventDefault(); abrir(1); } });

  // si estuvo más de un minuto en segundo plano y tiene código: se cierra de nuevo
  document.addEventListener('ef-candado-cerrar', () => {
    abierto = false; const E = window.EJ; if (!E) return;
    try { guardada = +localStorage.getItem(APP === 'diario' ? 'ed-pagina' : 'ej-pagina') || guardada; } catch (e) { }
    E.irA(0, false);
    setTimeout(() => document.querySelectorAll('.portada').forEach(p => { if (!p.querySelector('.cl-correa')) p.insertAdjacentHTML('beforeend', correa()); }), 30);
  });

  // botón en «Más» para ponerle llave
  document.addEventListener('DOMContentLoaded', () => {
    const caja = document.querySelector('#menu-mas .mm-caja'), ref = document.getElementById('mm-instalar');
    if (!caja) return;
    const b = document.createElement('button'); b.id = 'mm-llave';
    const texto = () => { b.textContent = window.efCandado && efCandado.activo() ? `🗝️ Mi ${APP} tiene llave` : `🗝️ Ponerle llave a mi ${APP}`; };
    texto(); b.onclick = () => { document.getElementById('menu-mas')?.classList.add('oculto'); efCandado.ajustes(); };
    caja.insertBefore(b, ref || caja.firstChild);
    document.getElementById('b-mas')?.addEventListener('click', texto);
  });

  const css = document.createElement('style');
  css.textContent = `
  .portada .cl-nombre{order:1;font-family:'GV','Great Vibes',cursive;font-size:36px;line-height:1.1;color:var(--oro2,#D9B86A);margin-top:2px;text-shadow:0 1px 4px rgba(40,15,30,.25);position:relative;z-index:2}
  .portada .frase{order:2}
  .cl-correa{position:absolute;z-index:20;right:-4px;top:50%;width:150px;height:62px;transform:translateY(-50%);border-radius:31px 8px 8px 31px;
    background:linear-gradient(180deg,rgba(255,255,255,.22),transparent 35%,rgba(0,0,0,.2)),#7A3B52;box-shadow:0 4px 10px rgba(0,0,0,.3),inset 0 0 0 1px rgba(0,0,0,.15);
    transition:transform .55s cubic-bezier(.4,1.4,.5,1),opacity .5s ease}
  .cl-correa::before{content:'';position:absolute;inset:9px 0 9px 18px;border-top:1.5px dashed rgba(255,236,214,.6);border-bottom:1.5px dashed rgba(255,236,214,.6)}
  .cl-cerradura{position:absolute;left:-40px;top:50%;width:92px;aspect-ratio:100/132;transform:translateY(-50%);cursor:pointer;filter:drop-shadow(0 5px 7px rgba(0,0,0,.38));-webkit-tap-highlight-color:transparent;animation:clLlama 3.2s ease-in-out 1.2s infinite}
  .cl-cerradura>svg{width:100%;height:100%;display:block}
  .cl-llave{position:absolute;left:50%;bottom:53%;width:46%;aspect-ratio:50/170;transform-origin:50% 98%;transform:translateX(-50%);opacity:0;pointer-events:none;filter:drop-shadow(2px 4px 4px rgba(0,0,0,.35))}
  .cl-llave svg{width:100%;height:100%;display:block}
  .cl-correa.llave .cl-cerradura{animation:none}
  .cl-correa.llave .cl-llave{animation:clLlave .95s cubic-bezier(.4,.1,.3,1) forwards}
  .cl-correa.llave .cl-cerradura>svg{animation:clBrillo .9s ease .55s}
  .cl-correa.suelta{transform:translateY(-50%) translateX(220px) rotate(14deg);opacity:0}
  @keyframes clLlave{0%{opacity:0;transform:translateX(-50%) translateY(-55%) scale(1.35) rotate(-10deg)}42%{opacity:1;transform:translateX(-50%) translateY(0) scale(1) rotate(0)}58%{transform:translateX(-50%) translateY(0) scale(1) rotate(0)}88%,100%{opacity:1;transform:translateX(-50%) translateY(0) scale(1) rotate(90deg)}}
  @keyframes clBrillo{50%{filter:brightness(1.25) drop-shadow(0 0 8px rgba(255,230,160,.9))}}
  @keyframes clLlama{0%,86%,100%{transform:translateY(-50%)}90%{transform:translateY(-50%) rotate(-5deg)}95%{transform:translateY(-50%) rotate(4deg)}}
  @media (prefers-reduced-motion:reduce){.cl-cerradura{animation:none}}`;
  document.head.appendChild(css);
})();
