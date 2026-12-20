/* 📄 Ir a una página: el numerito de abajo abre todas las páginas, ordenadas por mes, para ir directo sin pasar hoja por hoja.
   Sirve para el journal y para Mi Diario (los dos exponen window.EJ con P, irA y cur). */
(() => {
  'use strict';
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const COL = ['#E9DDCB', '#F2A9A9', '#F5D77E', '#C9B6EA', '#F4B3CB', '#F7C2A0', '#F5A98F', '#A9D8BE', '#E2C27A', '#EE8FB6', '#D7B5C7', '#C98898'];
  const NOMBRE = {
    portada: 'Portada', bienvenida: 'Bienvenida', pertenece: 'Este es de…', mianio: 'Mi 2027', palabra: 'Mi palabra del año',
    indice: 'Índice', calendario: 'Calendario', metas: 'Mis metas', propositos: 'Mis propósitos', fechas: 'Fechas especiales',
    vision: 'Vision board', pasaporte: 'Pasaporte de autocuidado', lecturas: 'Mis lecturas',
    lamina: 'Portada del mes', carta: 'Carta del mes', experiencia: 'Mi cita conmigo', lovivi: 'Lo viví', planmes: 'Mi plan del mes',
    fotos: 'Mis fotos', collage: 'Collage', cierre: 'Cierre del mes', queridayo: 'Querida yo', notasmes: 'Notas',
    resumen: 'Mi 2027 en resumen', carta2028: 'Carta para 2028', notas: 'Notas', final: 'Final'
  };
  const nombre = p => {
    if (p.tipo === 'semA' || p.tipo === 'semB') return `Semana ${p.s.n}` + (p.tipo === 'semB' ? ' (2)' : '');
    if (p.tipo === 'vision' && p.n > 1) return 'Vision board ' + p.n;
    if (p.tipo === 'notas' && p.n > 1) return 'Notas ' + p.n;
    return NOMBRE[p.tipo] || p.tipo;
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const css = document.createElement('style');
  css.textContent = `
  #pg-chip { position: fixed; left: 50%; bottom: calc(84px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 150; border: 0; border-radius: 999px;
    background: rgba(255,255,255,.94); color: var(--ciruela, #7A3E7E); font: 500 12.5px 'Pop', sans-serif; padding: 7px 14px; box-shadow: 0 4px 14px rgba(90,58,85,.18); cursor: pointer; }
  #pg-vista { position: fixed; inset: 0; z-index: 220; background: rgba(90,58,85,.35); display: flex; align-items: flex-end; justify-content: center; }
  #pg-vista.oculto { display: none; }
  .pg-caja { background: #FFFBF6; width: min(560px, 100%); max-height: 86vh; border-radius: 24px 24px 0 0; display: flex; flex-direction: column; overflow: hidden; }
  .pg-cab { display: flex; align-items: center; gap: 10px; padding: 16px 18px 10px; border-bottom: 1px solid #F1E1E8; }
  .pg-cab h3 { font-family: 'GV'; font-weight: normal; font-size: 34px; color: var(--ciruela, #7A3E7E); margin: 0; flex: 1; }
  .pg-cab button { border: 0; background: #F7ECF1; color: var(--ciruela, #7A3E7E); width: 36px; height: 36px; border-radius: 50%; font-size: 20px; cursor: pointer; }
  .pg-ir { display: flex; gap: 8px; align-items: center; padding: 10px 18px; font: 13px 'Lora', serif; color: #7A6372; }
  .pg-ir input { width: 76px; padding: 8px 10px; border: 1.5px solid #E8CFDB; border-radius: 12px; font: 15px 'Lora', serif; text-align: center; outline: 0; }
  .pg-ir button { border: 0; background: var(--ciruela, #7A3E7E); color: #fff; border-radius: 12px; padding: 9px 16px; font: 500 13px 'Pop', sans-serif; cursor: pointer; }
  .pg-lista { overflow: auto; padding: 4px 14px calc(18px + env(safe-area-inset-bottom)); }
  .pg-grupo { margin-top: 12px; }
  .pg-gt { display: flex; align-items: center; gap: 8px; font: 600 12px 'Pop', sans-serif; letter-spacing: 1.5px; text-transform: uppercase; color: #9C7424; margin: 0 4px 6px; }
  .pg-gt i { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
  .pg-items { display: flex; flex-wrap: wrap; gap: 6px; }
  .pg-items button { border: 1px solid #F1E1E8; background: #fff; border-radius: 12px; padding: 7px 11px; font: 13px 'Lora', serif; color: #4E3B49; cursor: pointer; text-align: left; }
  .pg-items button b { font: 500 11px 'Pop', sans-serif; color: #B08AA0; margin-right: 5px; }
  .pg-items button { flex: 0 0 auto; }
  .pg-items button.dia { width: 42px; text-align: center; padding: 7px 0; }
  .pg-items button.aqui { background: var(--ciruela, #7A3E7E); border-color: var(--ciruela, #7A3E7E); color: #fff; }
  .pg-items button.aqui b { color: #F3D9A0; }`;
  document.head.appendChild(css);

  function arrancar() {
    const E = window.EJ; if (!E || !E.P) return setTimeout(arrancar, 300);
    const P = E.P, total = P.length;
    const chip = document.createElement('button'); chip.id = 'pg-chip'; chip.setAttribute('aria-label', 'Ir a una página');
    document.body.appendChild(chip);
    const vista = document.createElement('div'); vista.id = 'pg-vista'; vista.className = 'oculto';
    vista.innerHTML = `<div class="pg-caja"><div class="pg-cab"><h3>Ir a una página</h3><button id="pg-cerrar" aria-label="Cerrar">×</button></div>
      <div class="pg-ir">Página <input id="pg-num" type="number" inputmode="numeric" min="1" max="${total}"> de ${total} <button id="pg-ir">Ir</button></div>
      <div class="pg-lista" id="pg-lista"></div></div>`;
    document.body.appendChild(vista);
    const $ = s => vista.querySelector(s);
    const actual = () => (typeof E.cur === 'function' ? E.cur() : 0);
    const pintarChip = () => { chip.textContent = `📄 ${actual() + 1} de ${total}`; };
    setInterval(pintarChip, 400); pintarChip();

    function grupos() {
      const g = []; let g0 = { t: 'Al principio', m: -1, l: [] }; g.push(g0);
      let fin = null;
      P.forEach((p, i) => {
        if (p.m !== undefined) {
          let gm = g.find(x => x.m === p.m); if (!gm) { gm = { t: MESES[p.m], m: p.m, l: [] }; g.push(gm); }
          gm.l.push(i);
        } else if (g.length > 1) { if (!fin) { fin = { t: 'Al final', m: 99, l: [] }; g.push(fin); } fin.l.push(i); }
        else g0.l.push(i);
      });
      return g.filter(x => x.l.length);
    }
    function abrir() {
      const aqui = actual();
      $('#pg-lista').innerHTML = grupos().map(gr => `<div class="pg-grupo"><div class="pg-gt">${gr.m >= 0 && gr.m < 12 ? `<i style="background:${COL[gr.m]}"></i>` : ''}${esc(gr.t)}</div>
        <div class="pg-items">${gr.l.map(i => { const p = P[i]; const cl = (i === aqui ? 'aqui ' : '') + (p.tipo === 'dia' ? 'dia' : '');
          return p.tipo === 'dia' ? `<button class="${cl}" data-i="${i}" title="Página ${i + 1}">${p.d}</button>`
            : `<button class="${cl}" data-i="${i}"><b>${i + 1}</b>${esc(nombre(p))}</button>`; }).join('')}</div></div>`).join('');
      $('#pg-num').value = aqui + 1;
      vista.classList.remove('oculto');
      const a = $('.aqui'); if (a) a.scrollIntoView({ block: 'center' });
    }
    const cerrar = () => vista.classList.add('oculto');
    const ir = i => { cerrar(); i = Math.max(0, Math.min(total - 1, i)); let n = 0;
      const intenta = () => { E.irA(i, false); if (++n < 6 && actual() !== i && actual() !== i - 1) setTimeout(intenta, 300); };
      intenta(); };
    chip.onclick = abrir;
    $('#pg-cerrar').onclick = cerrar;
    vista.onclick = e => { if (e.target === vista) cerrar(); const b = e.target.closest('[data-i]'); if (b) ir(+b.dataset.i); };
    $('#pg-ir').onclick = () => { const n = parseInt($('#pg-num').value, 10); if (n) ir(n - 1); };
    $('#pg-num').onkeydown = e => { if (e.key === 'Enter') $('#pg-ir').click(); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
