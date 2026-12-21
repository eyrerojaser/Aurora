/* 🎀 La mesa: el fondo detrás del cuaderno (rayas rosadas o vino), para que las hojas resalten y se vea como una libreta sobre una tela. */
(() => {
  'use strict';
  const CLAVE = 'nlr-mesa', OPC = { rayas: 'Rayas rosadas', vino: 'Vino' };
  const css = document.createElement('style');
  css.textContent = `
  body.mesa-rayas #escena { background: radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 40%, rgba(120,50,80,.18) 100%), repeating-linear-gradient(90deg, #F4C9D6 0 22px, #FBE7ED 22px 44px); }
  body.mesa-vino #escena { background: radial-gradient(ellipse at 50% 40%, #8A3A58 0%, #6A2843 55%, #4A1A2F 100%); }
  body.mesa-rayas #libro, body.mesa-vino #libro { filter: drop-shadow(0 18px 28px rgba(40,10,25,.35)) drop-shadow(0 3px 6px rgba(40,10,25,.2)); }
  .mm-mesa { margin: 4px 0 8px; } .mm-mesa > div { font: 600 11px 'Pop', sans-serif; letter-spacing: 1.5px; text-transform: uppercase; color: #9C7424; margin-bottom: 8px; }
  .mm-mesa .op { display: flex; gap: 10px; } .mm-mesa .op button { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px !important; }
  .mm-mesa i { width: 100%; height: 38px; border-radius: 10px; display: block; border: 2px solid transparent; }
  .mm-mesa button.si i { border-color: var(--ciruela, #7A3E7E); }
  .mm-mesa .m-rayas { background: repeating-linear-gradient(90deg, #F4C9D6 0 8px, #FBE7ED 8px 16px); }
  .mm-mesa .m-vino { background: radial-gradient(ellipse at 50% 40%, #8A3A58, #4A1A2F); }`;
  document.head.appendChild(css);
  let actual = 'rayas';
  try { actual = localStorage.getItem(CLAVE) || 'rayas'; } catch (e) {}
  if (!OPC[actual]) actual = 'rayas';
  const poner = k => {
    actual = k; document.body.classList.remove('mesa-rayas', 'mesa-vino'); document.body.classList.add('mesa-' + k);
    try { localStorage.setItem(CLAVE, k); } catch (e) {}
    document.querySelectorAll('.mm-mesa button').forEach(b => b.classList.toggle('si', b.dataset.mesa === k));
  };
  const arrancar = () => {
    poner(actual);
    const cerrar = document.getElementById('mm-cerrar'); if (!cerrar) return;
    const fila = document.createElement('div'); fila.className = 'mm-mesa';
    fila.innerHTML = `<div>Fondo detrás del cuaderno</div><div class="op">${Object.entries(OPC).map(([k, t]) => `<button data-mesa="${k}"><i class="m-${k}"></i>${t}</button>`).join('')}</div>`;
    cerrar.parentNode.insertBefore(fila, cerrar);
    fila.onclick = e => { const b = e.target.closest('[data-mesa]'); if (b) poner(b.dataset.mesa); };
    poner(actual);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
