/* 💐 Mi búcaro: cada día que escribes en tu diario cae una flor en el búcaro de ese mes.
   Al final del mes tienes un ramo con una flor por cada día que te escribiste.
   Botón «💐 Mi búcaro» para verlo, y cuando terminas de escribir un día nuevo, la flor cae sola. */
(() => {
  'use strict';
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  
  // ---------- las flores: acuarelas recortadas de los ramos del diario (diario/flores/f00..f30) ----------
  const N_FLORES = 31, BOTON = [3, 12, 24];   // los capullos van más chiquitos
  const azar = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
  function orden(mes) {   // cada mes, las flores en un orden distinto y sin repetirse
    const r = azar('mes' + mes), o = [...Array(N_FLORES).keys()];
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }
  // lugar k del ramo: girasol (filotaxis) sobre la boca del búcaro; el ramo crece hacia afuera
  function lugar(k) {
    const r = 108 * Math.sqrt((k + .5) / N_FLORES), t = k * 2.39996;
    return { x: 160 + Math.cos(t) * r * 1.05, y: Math.min(300, 236 + Math.sin(t) * r * .82) };
  }
  function bucaro(flores, mes) {
    const o = orden(mes), r = azar('h' + mes);
    const fl = flores.map((d, k) => { const f = o[(d - 1) % N_FLORES], L = lugar(k), bt = BOTON.includes(f);
      return { d, f, ...L, t: bt ? 58 : 84 + r() * 10, g: (r() - .5) * 30 }; });
    const tallos = fl.map(f => `<path class="bc-flor" data-dia="${f.d}" d="M${f.x} ${f.y} Q ${(f.x + 160) / 2} ${f.y + 50} ${160 + (f.x - 160) * .2} 330 L ${160 + (f.x - 160) * .42} 494" fill="none" stroke="#7FA376" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>`).join('');
    const hojas = flores.length ? [[-58, 1], [-30, .9], [36, 1], [62, .85], [-80, .7], [84, .7]].slice(0, Math.min(6, 2 + Math.ceil(flores.length / 5))).map(([a, s]) =>
      `<g transform="translate(160 322) rotate(${a}) scale(${s})"><path d="M0 0 C -16 -40, -8 -92, 0 -118 C 8 -92, 16 -40, 0 0 Z" fill="url(#bcHoja)"/><path d="M0 -6 L0 -108" stroke="#E6F0DC" stroke-width="1.2" opacity=".7"/></g>`).join('') : '';
    const flor = fl.slice().sort((a, b) => a.y - b.y).map(f => `<g class="bc-flor" data-dia="${f.d}"><image href="/diario/flores/f${String(f.f).padStart(2, '0')}.webp?v=1" x="${f.x - f.t / 2}" y="${f.y - f.t / 2}" width="${f.t}" height="${f.t}" transform="rotate(${f.g} ${f.x} ${f.y})"/></g>`).join('');
    const CUERPO = 'M126 322 C126 334,130 340,130 348 C 130 366, 92 384, 92 426 C 92 464, 108 488, 116 499 Q 160 510 204 499 C 212 488, 228 464, 228 426 C 228 384, 190 366, 190 348 C 190 340, 194 334, 194 322 Z';
    return `<svg viewBox="0 100 320 420" class="bc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="bcVidrio" x1="0" x2="1"><stop offset="0" stop-color="#D7E8EC" stop-opacity=".9"/><stop offset=".14" stop-color="#F7FBFC" stop-opacity=".35"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".12"/><stop offset=".86" stop-color="#F2F8F9" stop-opacity=".3"/><stop offset="1" stop-color="#C9DEE3" stop-opacity=".9"/></linearGradient>
        <linearGradient id="bcAgua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDF0F3" stop-opacity=".5"/><stop offset="1" stop-color="#B7D9E0" stop-opacity=".6"/></linearGradient>
        <linearGradient id="bcHoja" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6F9A68"/><stop offset="1" stop-color="#A9C99A" stop-opacity=".9"/></linearGradient>
        <linearGradient id="bcLazo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBD9E3"/><stop offset=".55" stop-color="#F1A9C0"/><stop offset="1" stop-color="#DE87A5"/></linearGradient>
        <clipPath id="bcDentro"><path d="${CUERPO}"/></clipPath>
      </defs>
      <ellipse cx="160" cy="508" rx="86" ry="8" fill="#5E3A4A" opacity=".13"/>
      <g class="bc-hojas">${hojas}</g>
      <g clip-path="url(#bcDentro)">${tallos}<rect x="80" y="398" width="160" height="120" fill="url(#bcAgua)"/><ellipse cx="160" cy="398" rx="62" ry="4" fill="#fff" opacity=".55"/></g>
      <g>${fl.length ? '' : ''}</g>
      <path d="${CUERPO}" fill="url(#bcVidrio)" stroke="#B9D2D8" stroke-width="1.6"/>
      <path d="M134 350 C 134 368, 100 388, 100 426 C 100 462, 114 484, 120 494" fill="none" stroke="#fff" stroke-width="1.4" opacity=".55"/>
      <path d="M108 400 C 102 420, 102 448, 110 472" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75" fill="none"/>
      <path d="M118 404 C 115 416, 115 428, 117 438" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6" fill="none"/>
      <path d="M214 410 C 219 428, 219 448, 213 466" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45" fill="none"/>
      <path d="M118 494 Q 160 504 202 494 L 200 500 Q 160 510 120 500 Z" fill="#CFE2E7" opacity=".7"/>
      <ellipse cx="160" cy="322" rx="34" ry="5.5" fill="#F7FBFC" fill-opacity=".5" stroke="#B9D2D8" stroke-width="1.8"/>
      <g class="bc-ramo">${flor}</g>
      <g class="bc-lazo">
        <path d="M152 352 C 128 334, 104 340, 110 356 C 116 372, 140 364, 152 356 Z" fill="url(#bcLazo)" stroke="#D27B9A" stroke-width=".8"/>
        <path d="M168 352 C 192 334, 216 340, 210 356 C 204 372, 180 364, 168 356 Z" fill="url(#bcLazo)" stroke="#D27B9A" stroke-width=".8"/>
        <path d="M150 358 C 144 380, 136 398, 126 414 L 136 410 L 140 420 C 148 400, 154 382, 156 360 Z" fill="url(#bcLazo)" stroke="#D27B9A" stroke-width=".8"/>
        <path d="M170 358 C 176 380, 184 398, 194 414 L 184 410 L 180 420 C 172 400, 166 382, 164 360 Z" fill="url(#bcLazo)" stroke="#D27B9A" stroke-width=".8"/>
        <path d="M118 352 C 128 348, 140 350, 148 354" stroke="#fff" stroke-width="1.5" opacity=".6" fill="none"/><path d="M202 352 C 192 348, 180 350, 172 354" stroke="#fff" stroke-width="1.5" opacity=".6" fill="none"/>
        <rect x="150" y="347" width="20" height="15" rx="6" fill="#EFA0BA" stroke="#D27B9A" stroke-width=".8"/>
        <path d="M130 344 C 150 352, 170 352, 190 344" stroke="#F3B8CA" stroke-width="5" fill="none" opacity=".9"/>
      </g>
    </svg>`;
  }

  // ---------- datos: qué días escribió en cada mes ----------
  function dias(m) {
    const E = window.EJ; if (!E) return [];
    return E.P.filter(p => p.tipo === 'dia' && p.m === m && String(E.KV[p.id + ':t'] || '').trim().length >= 3).map(p => p.d);
  }
  const mesHoy = () => Math.min(11, Math.max(0, new Date().getFullYear() === 2027 ? new Date().getMonth() : new Date().getFullYear() > 2027 ? 11 : 0));

  // ---------- la vista ----------
  let vm = null;
  function abrir(m, nueva) {
    m = m == null ? mesHoy() : m;
    let v = document.getElementById('bcVista');
    if (!v) { v = document.createElement('div'); v.id = 'bcVista'; document.body.appendChild(v);
      v.addEventListener('click', e => { if (e.target === v || e.target.closest('.bc-x')) cerrar(); const f = e.target.closest('[data-m]'); if (f) abrir(+f.dataset.m); }); }
    vm = m; const fl = dias(m), n = fl.length, total = window.EJ ? EJ.P.filter(p => p.tipo === 'dia' && p.m === m).length : 31;
    v.innerHTML = `<div class="bc-caja"><button type="button" class="bc-x" aria-label="Cerrar">×</button>
      <div class="bc-sup">Mi búcaro de</div><div class="bc-tit">${MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1)}</div>
      <div class="bc-escena">${bucaro(fl, m)}</div>
      <p class="bc-tx">${n ? `<b>${n} ${n === 1 ? 'flor' : 'flores'}</b> · ${n === 1 ? 'un día' : n + ' días'} en que te escribiste${n >= total ? '. ¡Tu ramo está completo! 👑' : ' 🌸'}` : 'Cada día que escribas en tu diario, cae una flor aquí. 🌸'}</p>
      <div class="bc-meses">${MESES.map((x, k) => `<button type="button" data-m="${k}" class="${k === m ? 'on' : ''}">${x.slice(0, 3)}${dias(k).length ? `<i>${dias(k).length}</i>` : ''}</button>`).join('')}</div></div>`;
    if (nueva != null) { const f = v.querySelector(`.bc-flor[data-dia="${nueva}"]`); if (f) f.classList.add('cae'); }
  }
  const cerrar = () => { const v = document.getElementById('bcVista'); if (v) v.remove(); };

  // cuando termina de escribir un día que antes estaba vacío: cae su flor
  const antes = {};
  function revisar() {
    const E = window.EJ; if (!E) return;
    E.P.forEach(p => { if (p.tipo !== 'dia') return; const k = p.id + ':t', lleno = String(E.KV[k] || '').trim().length >= 3;
      if (antes[k] === false && lleno) { antes[k] = true; setTimeout(() => abrir(p.m, p.d), 350); } else antes[k] = lleno; });
  }
  const origGuardar = window.guardar;
  if (typeof origGuardar === 'function') window.guardar = function (k, v, ...a) { const r = origGuardar.call(this, k, v, ...a); if (/:t$/.test(k) && !document.querySelector('.pg-dia textarea:focus')) setTimeout(revisar, 120); return r; };
  document.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('.pg-dia textarea.campo')) setTimeout(revisar, 200); });

  function arrancar() {
    if (!window.EJ) return setTimeout(arrancar, 300);
    revisar();   // foto inicial de qué días ya tenían algo
    const b = document.createElement('button'); b.id = 'b-bucaro'; b.innerHTML = '<span>💐</span>Mi búcaro'; b.onclick = () => abrir(); document.body.appendChild(b);
  }
  const css = document.createElement('style');
  css.textContent = `
  #b-bucaro { position: fixed; top: calc(56px + env(safe-area-inset-top)); left: 10px; z-index: 85; border: 0; background: rgba(255,255,255,.95); color: var(--ciruela, #7A3E7E);
    border-radius: 999px; padding: 8px 14px 8px 10px; font: 500 12px 'Pop', sans-serif; display: flex; align-items: center; gap: 6px; box-shadow: 0 3px 12px rgba(122,62,126,.2); cursor: pointer; }
  #b-bucaro span { font-size: 16px; }
  @media (min-width: 700px) { #b-bucaro { top: auto; bottom: 136px; } }
  #bcVista { position: fixed; inset: 0; z-index: 9300; background: rgba(60, 30, 45, .45); display: flex; align-items: center; justify-content: center; padding: 14px; animation: bcEntra .3s ease; }
  @keyframes bcEntra { from { opacity: 0; } }
  .bc-caja { position: relative; width: min(420px, 100%); max-height: 96vh; overflow: auto; border-radius: 26px; padding: 18px 16px 16px; text-align: center;
    background: radial-gradient(circle at 20% 10%, #FFFDF8, #F7EEDF 70%); box-shadow: 0 18px 40px rgba(40,10,25,.35); }
  .bc-caja::before { content: ''; position: absolute; inset: 8px; border: 1.5px solid #E2C99A; border-radius: 20px; pointer-events: none; }
  .bc-x { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; border-radius: 50%; border: 0; background: #F3E6EC; color: #8E4A6E; font-size: 20px; cursor: pointer; z-index: 2; }
  .bc-sup { font: 600 11px 'Pop', sans-serif; letter-spacing: 3px; text-transform: uppercase; color: #B08A3C; margin-top: 4px; }
  .bc-tit { font: 400 2.6rem 'GV', 'Great Vibes', cursive; color: #8E4A6E; line-height: 1.1; }
  .bc-escena { height: min(56vh, 440px); } .bc-svg { height: 100%; width: auto; overflow: visible; }
  .bc-flor { transform-box: view-box; } .bc-svg image { filter: drop-shadow(0 2px 3px rgba(90,40,60,.18)); }
  .bc-flor.cae { animation: bcCae 1.5s cubic-bezier(.3, .1, .3, 1) both; }
  @keyframes bcCae { 0% { transform: translateY(-420px) rotate(-8deg); opacity: 0; } 15% { opacity: 1; } 70% { transform: translateY(10px) rotate(2deg); } 85% { transform: translateY(-4px); } 100% { transform: translateY(0); } }
  .bc-tx { font: 1rem/1.5 'Lora', Georgia, serif; color: #5E3A4A; margin: 4px 8px 12px; } .bc-tx b { color: #A8243F; }
  .bc-meses { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
  .bc-meses button { position: relative; border: 1.5px solid #EAD7B5; background: #FFF8EC; color: #8E4A6E; border-radius: 10px; padding: 7px 0; font: 600 11px 'Pop', sans-serif; text-transform: capitalize; cursor: pointer; }
  .bc-meses button.on { background: #8E4A6E; color: #fff; border-color: #8E4A6E; }
  .bc-meses i { position: absolute; top: -6px; right: -4px; background: #E58BAE; color: #fff; font: 600 9px 'Pop', sans-serif; font-style: normal; border-radius: 999px; padding: 1px 5px; }`;
  document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
  window.dfBucaro = abrir;
})();
