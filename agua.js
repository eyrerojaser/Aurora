// 💧 «8 vasos de agua» de verdad: al tocar el hábito se abre un vaso; cada «+1 vaso» deja caer el chorrito
// y el agua sube con su olita. Al llegar a la meta se marca solito el hábito del día.
// Se guarda en los datos del día del hábito (habdPoner … { vasos }).
(() => {
  'use strict';
  const esAgua = h => h && (h.id === 'agua' || /\bagua\b/i.test(h.nombre || ''));
  const meta = h => Math.max(1, Math.min(20, parseInt(h.nombre, 10) || 8));
  const vasos = (f, id) => (typeof habdDia === 'function' ? (habdDia(f)[id] || {}).vasos : 0) || 0;
  const FRASES = ['Cada vasito es un «te quiero» para tu cuerpo 💧', 'Tu piel, tu energía y tu ánimo te lo agradecen ✨', 'Hidratarte también es amor propio 💗', 'Poquito a poquito se llena el vaso 🌸'];

  // ---------- en la tarjeta del hábito: «💧 3 de 8» ----------
  const origPintar = window.habPintarDia;
  if (typeof origPintar === 'function') window.habPintarDia = function (...a) {
    const r = origPintar.apply(this, a);
    try { (misHabitos || []).filter(esAgua).forEach(h => {
      const b = document.querySelector(`.hbv-abrir[onclick="habAbrirHabito('${h.id}')"]`); if (!b) return;
      const s = b.querySelector('small'), n = vasos(habFechaSel, h.id), m = meta(h);
      if (s && !/🔥/.test(s.textContent)) s.textContent = `💧 ${n} de ${m} vasos`;
      else if (s) s.textContent += ` · 💧 ${n}/${m}`;
      b.style.setProperty('--agua', Math.min(1, n / m));
      b.classList.add('hbv-agua');
    }); } catch (e) {}
    return r;
  };

  // ---------- al tocar el hábito: el vaso ----------
  const origAbrir = window.habAbrirHabito;
  if (typeof origAbrir === 'function') window.habAbrirHabito = function (id, ...a) {
    const h = (misHabitos || []).find(x => x.id === id);
    if (esAgua(h)) return abrir(h);
    return origAbrir.call(this, id, ...a);
  };

  function abrir(h) {
    const f = habFechaSel, m = meta(h);
    let n = vasos(f, h.id), ocupado = false;
    const v = document.createElement('div'); v.id = 'aguaVista';
    v.innerHTML = `<div class="ag-caja">
      <button type="button" class="ag-x" aria-label="Cerrar">×</button>
      <div class="ag-tit">${habEsc ? habEsc(h.nombre) : h.nombre}</div>
      <div class="ag-escena">
        <svg viewBox="0 0 200 270" class="ag-svg" aria-hidden="true">
          <defs><clipPath id="agClip"><path d="M33 22 L167 22 L149 238 Q147 250 135 250 L65 250 Q53 250 51 238 Z"/></clipPath>
            <linearGradient id="agAgua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD8F2"/><stop offset="1" stop-color="#4FA9DA"/></linearGradient>
            <linearGradient id="agVidrio" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient></defs>
          <rect class="ag-chorro" x="94" y="-8" width="12" height="0" rx="6" fill="url(#agAgua)"/>
          <g clip-path="url(#agClip)">
            <g class="ag-nivel">
              <path class="ag-ola o2" d="M-200 10 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V400 H-200 Z" fill="#7CC3E8" opacity=".55"/>
              <path class="ag-ola" d="M-200 10 q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V400 H-200 Z" fill="url(#agAgua)"/>
              <circle class="ag-burb b1" cx="80" cy="200" r="3" fill="#fff" opacity=".6"/><circle class="ag-burb b2" cx="120" cy="215" r="2.2" fill="#fff" opacity=".6"/><circle class="ag-burb b3" cx="100" cy="230" r="2.6" fill="#fff" opacity=".5"/>
            </g>
          </g>
          <path d="M33 22 L167 22 L149 238 Q147 250 135 250 L65 250 Q53 250 51 238 Z" fill="url(#agVidrio)" stroke="#B9DDF0" stroke-width="3" stroke-linejoin="round"/>
          <path d="M44 34 L56 226" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
          <ellipse cx="100" cy="22" rx="67" ry="5" fill="none" stroke="#CFE8F5" stroke-width="2.5"/>
        </svg>
        <div class="ag-gotas"></div>
      </div>
      <div class="ag-num"><b id="agN">${n}</b> de ${m} vasos</div>
      <div class="ag-fila" id="agFila"></div>
      <p class="ag-frase" id="agFrase">${FRASES[new Date().getDate() % FRASES.length]}</p>
      <button type="button" class="ag-mas" id="agMas">💧 Me tomé un vaso</button>
      <div class="ag-pie"><button type="button" id="agMenos">Quitar uno</button><button type="button" id="agNota">📝 Escribir o poner foto</button></div>
    </div>`;
    document.body.appendChild(v);
    const nivel = v.querySelector('.ag-nivel'), chorro = v.querySelector('.ag-chorro');
    const yDe = k => 245 - (Math.min(k, m) / m) * 222;   // arriba del agua según los vasos
    const pintar = (anim) => {
      nivel.style.transition = anim ? 'transform 1.1s cubic-bezier(.3,.7,.3,1)' : 'none';
      nivel.style.transform = `translateY(${yDe(n) - 10}px)`;
      v.querySelector('#agN').textContent = n;
      v.querySelector('#agFila').innerHTML = Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'lleno' : ''}"></i>`).join('');
      v.querySelector('#agMenos').style.visibility = n ? '' : 'hidden';
    };
    pintar(false);
    const guardar = () => {
      habdPoner(f, h.id, { vasos: n });
      const hecho = (habitosDelMes[f] || []).includes(h.id);
      if (n >= m && !hecho) toggleHabito(f, h.id); else if (typeof habPintarDia === 'function') habPintarDia();
    };
    v.querySelector('#agMas').onclick = () => {
      if (ocupado) return; ocupado = true;
      const tope = yDe(n + 1);
      chorro.style.transition = 'none'; chorro.setAttribute('y', '-8'); chorro.setAttribute('height', '0'); chorro.style.opacity = 1;
      requestAnimationFrame(() => {
        chorro.style.transition = 'height .35s ease-in'; chorro.setAttribute('height', String(tope + 8));
        setTimeout(() => { v.querySelector('.ag-escena').classList.add('salpica'); n += 1; pintar(true); }, 300);
        setTimeout(() => { chorro.style.transition = 'y .35s ease-in, height .35s ease-in, opacity .35s'; chorro.setAttribute('y', String(tope)); chorro.setAttribute('height', '0'); }, 1150);
        setTimeout(() => { v.querySelector('.ag-escena').classList.remove('salpica'); ocupado = false; guardar();
          if (n === m) { v.querySelector('#agFrase').innerHTML = `<b>¡Lo lograste! ${m} vasos hoy 💧👑</b><br>Tu cuerpo te lo agradece.`; v.querySelector('.ag-caja').classList.add('meta'); } }, 1550);
      });
    };
    v.querySelector('#agMenos').onclick = () => { if (!n || ocupado) return; n -= 1; pintar(true); guardar(); };
    v.querySelector('#agNota').onclick = () => { v.remove(); origAbrir(h.id); };
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('.ag-x')) v.remove(); });
  }

  const css = document.createElement('style');
  css.textContent = `
  .hbv-abrir.hbv-agua { position: relative; overflow: hidden; }
  .hbv-abrir.hbv-agua::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--agua, 0) * 100%); background: linear-gradient(180deg, rgba(159,216,242,.35), rgba(79,169,218,.3)); transition: height .8s; pointer-events: none; border-radius: inherit; }
  #aguaVista { position: fixed; inset: 0; z-index: 9200; background: rgba(30, 50, 70, .45); display: flex; align-items: flex-end; justify-content: center; animation: agEntra .25s ease; }
  @keyframes agEntra { from { opacity: 0; } }
  .ag-caja { position: relative; width: 100%; max-width: 480px; background: linear-gradient(180deg, #F2FAFE, #FFFFFF 60%); border-radius: 28px 28px 0 0; padding: 18px 20px calc(20px + env(safe-area-inset-bottom)); text-align: center; box-shadow: 0 -10px 30px rgba(0,0,0,.2); }
  .ag-x { position: absolute; top: 12px; right: 14px; width: 36px; height: 36px; border-radius: 50%; border: 0; background: #E6F3FA; color: #3E7FA6; font-size: 22px; cursor: pointer; }
  .ag-tit { font: 400 2.1rem 'Great Vibes', 'GV', cursive; color: #3E7FA6; }
  .ag-escena { position: relative; width: 190px; height: 250px; margin: 6px auto 0; }
  .ag-svg { width: 100%; height: 100%; overflow: visible; }
  .ag-ola { animation: agOla 2.6s linear infinite; } .ag-ola.o2 { animation-duration: 3.8s; animation-direction: reverse; }
  @keyframes agOla { from { transform: translateX(0); } to { transform: translateX(100px); } }
  .salpica .ag-ola { animation-duration: .9s; }
  .ag-burb { animation: agBurb 2.4s ease-in infinite; } .ag-burb.b2 { animation-delay: .8s; } .ag-burb.b3 { animation-delay: 1.5s; }
  @keyframes agBurb { from { transform: translateY(0); opacity: 0; } 20% { opacity: .7; } to { transform: translateY(-160px); opacity: 0; } }
  .ag-num { font: 600 1.15rem system-ui, sans-serif; color: #4E3B49; margin-top: 6px; } .ag-num b { font-size: 1.6rem; color: #3E7FA6; }
  .ag-fila { display: flex; justify-content: center; gap: 6px; margin: 10px 0 4px; flex-wrap: wrap; }
  .ag-fila i { width: 18px; height: 24px; clip-path: polygon(0 0, 100% 0, 85% 100%, 15% 100%); background: #DCEFF8; transition: background .4s; }
  .ag-fila i.lleno { background: linear-gradient(180deg, #9FD8F2, #4FA9DA); }
  .ag-frase { font: 1rem/1.5 'Lora', Georgia, serif; color: #5E6E7A; margin: 10px 0 14px; min-height: 1.5em; } .ag-frase b { color: #3E7FA6; }
  .ag-mas { width: 100%; border: 0; border-radius: 999px; padding: 15px; font: 600 1.05rem system-ui, sans-serif; color: #fff; background: linear-gradient(135deg, #6DBCE6, #3E8FC0); box-shadow: 0 6px 16px rgba(62, 143, 192, .35); cursor: pointer; }
  .ag-mas:active { transform: scale(.98); }
  .ag-pie { display: flex; justify-content: space-between; margin-top: 12px; } .ag-pie button { border: 0; background: none; color: #7A8C98; font: 500 .9rem system-ui; cursor: pointer; padding: 6px; }
  .ag-caja.meta .ag-tit { animation: agFiesta .6s ease 2; } @keyframes agFiesta { 50% { transform: scale(1.12); } }`;
  document.head.appendChild(css);
})();
