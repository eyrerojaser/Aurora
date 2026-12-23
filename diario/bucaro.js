/* 💐 Mi búcaro: cada día que escribes en tu diario cae una flor en el búcaro de ese mes.
   Al final del mes tienes un ramo con una flor por cada día que te escribiste.
   Botón «💐 Mi búcaro» para verlo, y cuando terminas de escribir un día nuevo, la flor cae sola. */
(() => {
  'use strict';
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const BOCA = { x: 160, y: 318 };   // boca del búcaro en el dibujo (viewBox 320 x 520)

  // ---------- las flores (dibujadas, tipo acuarela) ----------
  const COL = {
    rosa: [['#F7B6C8', '#E2668F'], ['#FAD3C0', '#EE8F6E'], ['#F3C4E8', '#C56AB6'], ['#FBE3D6', '#E7A98E']],
    cosmos: [['#F9C9DC', '#E3779F'], ['#FBE0EA', '#EFA0BD'], ['#E9C6F2', '#B57BD0']],
    tulipan: [['#FFC48A', '#F0813E'], ['#FFB0B8', '#E45B73'], ['#FFE08A', '#E9A93A']],
    espiga: [['#B9C8F2', '#6F86D6'], ['#D7C2F2', '#9A77D3']],
    margarita: [['#FFFFFF', '#F1E6D6']]
  };
  const TIPOS = ['rosa', 'cosmos', 'tulipan', 'espiga', 'rosa', 'margarita', 'cosmos', 'tulipan'];
  const azar = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };

  function cabeza(tipo, c, id) {
    const [c1, c2] = c, g = `<defs><radialGradient id="g${id}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>`;
    if (tipo === 'rosa') return g + `<g fill="url(#g${id})" stroke="${c2}" stroke-width=".6" stroke-opacity=".5">
      <circle r="17"/><path d="M-15 2 C -16 -14, 0 -19, 9 -12 C 16 -6, 12 8, 2 10 C -6 12, -10 4, -4 -2" fill-opacity=".9"/>
      <path d="M-8 -6 C -6 -13, 6 -12, 7 -4 C 8 3, -2 5, -4 0" fill="${c2}" fill-opacity=".55"/><path d="M-17 4 C -12 16, 10 18, 17 4" fill="none" stroke="${c2}" stroke-opacity=".7"/></g>`;
    if (tipo === 'cosmos' || tipo === 'margarita') {
      const n = tipo === 'margarita' ? 12 : 8, L = tipo === 'margarita' ? 15 : 17, W = tipo === 'margarita' ? 4 : 8;
      let p = ''; for (let i = 0; i < n; i++) p += `<ellipse rx="${W}" ry="${L / 2}" cy="${-L / 2 - 3}" transform="rotate(${i * 360 / n})"/>`;
      return g + `<g fill="url(#g${id})" stroke="${c2}" stroke-width=".5" stroke-opacity=".6">${p}</g><circle r="5.5" fill="#F4C542" stroke="#D59A1E" stroke-width="1"/><circle r="2.5" cx="-1.5" cy="-1.5" fill="#FBE08A"/>`;
    }
    if (tipo === 'tulipan') return g + `<g fill="url(#g${id})" stroke="${c2}" stroke-width=".6" stroke-opacity=".6">
      <path d="M-13 -2 C -15 -18, -6 -24, 0 -14 C 6 -24, 15 -18, 13 -2 C 12 12, -12 12, -13 -2 Z"/><path d="M-6 -4 C -6 -16, 6 -16, 6 -4 C 6 6, -6 6, -6 -4 Z" fill="${c2}" fill-opacity=".45"/></g>`;
    // espiga (lavanda / delfinio)
    let p = ''; for (let i = 0; i < 9; i++) { const y = -i * 6, s = 1 - i * 0.07; p += `<ellipse cx="${-4 * s}" cy="${y}" rx="${5 * s}" ry="${4 * s}"/><ellipse cx="${4 * s}" cy="${y - 3}" rx="${5 * s}" ry="${4 * s}"/>`; }
    return g + `<g fill="url(#g${id})" stroke="${c2}" stroke-width=".5" stroke-opacity=".6">${p}</g>`;
  }
  function flor(dia, k, total, mes) {
    const r = azar(mes + '-' + dia), tipo = TIPOS[Math.floor(r() * TIPOS.length)], cs = COL[tipo], c = cs[Math.floor(r() * cs.length)];
    // abanico: las del centro más altas, las de los lados más abiertas
    const t = total > 1 ? k / (total - 1) : .5, ang = (t - .5) * (total > 14 ? 108 : total > 6 ? 90 : 64) + (r() - .5) * 10;
    const largo = 150 + (1 - Math.abs(t - .5) * 1.4) * 95 + (r() - .5) * 34;
    const a = ang * Math.PI / 180, hx = BOCA.x + Math.sin(a) * largo, hy = BOCA.y - Math.cos(a) * largo;
    const cx = BOCA.x + Math.sin(a) * largo * .45 + (r() - .5) * 18, cy = BOCA.y - Math.cos(a) * largo * .55;
    const esc = 0.95 + r() * 0.45, giro = (r() - .5) * 40, id = `${mes}d${dia}`;
    const hoja = r() > .35 ? `<path d="M${(BOCA.x + cx) / 2} ${(BOCA.y + cy) / 2} q ${ang > 0 ? 16 : -16} -6 ${ang > 0 ? 24 : -24} -20 q ${ang > 0 ? -16 : 16} 2 ${ang > 0 ? -24 : 24} 20 z" fill="#8DB48A" opacity=".85"/>` : '';
    return { largo, svg: `<g class="bc-flor" data-dia="${dia}">
      <path d="M${BOCA.x + (r() - .5) * 26} ${BOCA.y + 120} Q ${BOCA.x} ${BOCA.y + 10} ${cx} ${cy} T ${hx} ${hy}" fill="none" stroke="#6E9A6A" stroke-width="2.6" stroke-linecap="round"/>${hoja}
      <g transform="translate(${hx} ${hy}) rotate(${giro}) scale(${esc})">${cabeza(tipo, c, id)}</g></g>` };
  }
  function bucaro(flores, mes) {
    const ord = flores.map((f, k) => flor(f, k, flores.length, mes)).sort((a, b) => b.largo - a.largo);
    return `<svg viewBox="0 0 320 520" class="bc-svg" aria-hidden="true">
      <defs><linearGradient id="bcVidrio" x1="0" x2="1"><stop offset="0" stop-color="#E9F3F5" stop-opacity=".75"/><stop offset=".2" stop-color="#FFFFFF" stop-opacity=".25"/><stop offset=".8" stop-color="#FFFFFF" stop-opacity=".18"/><stop offset="1" stop-color="#DCEAEE" stop-opacity=".7"/></linearGradient>
        <linearGradient id="bcAgua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE6EC" stop-opacity=".55"/><stop offset="1" stop-color="#A9CFD9" stop-opacity=".7"/></linearGradient>
        <clipPath id="bcDentro"><path d="M122 330 C 98 360, 92 420, 104 470 Q 110 500, 160 502 Q 210 500, 216 470 C 228 420, 222 360, 198 330 Z"/></clipPath></defs>
      <ellipse cx="160" cy="506" rx="92" ry="9" fill="#5E3A4A" opacity=".12"/>
      <g class="bc-ramo">${ord.map(o => o.svg).join('')}</g>
      <rect x="80" y="380" width="160" height="140" fill="url(#bcAgua)" clip-path="url(#bcDentro)"/>
      <path d="M122 330 C 98 360, 92 420, 104 470 Q 110 500, 160 502 Q 210 500, 216 470 C 228 420, 222 360, 198 330 Z" fill="url(#bcVidrio)" stroke="#BFD6DC" stroke-width="2.5"/>
      <ellipse cx="160" cy="324" rx="44" ry="9" fill="#F4FAFB" fill-opacity=".6" stroke="#BFD6DC" stroke-width="2.5"/>
      <path d="M116 360 C 106 392, 106 436, 116 472" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6" fill="none"/>
      <path d="M126 404 q 34 10 68 0" stroke="#D4A646" stroke-width="2" fill="none" opacity=".8"/><circle cx="160" cy="409" r="5" fill="#E8B7C8" stroke="#D4A646" stroke-width="1.5"/>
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
  .bc-flor { transform-box: view-box; }
  .bc-flor.cae { animation: bcCae 1.4s cubic-bezier(.3, .1, .3, 1) both; }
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
