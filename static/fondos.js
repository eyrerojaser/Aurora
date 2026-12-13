/* Nació la Reina · fondos decorativos para las hojas del journal y del diario.
   EF_FONDOS.estilo(id) da el CSS del fondo; EF_FONDOS.abrir(actual, alEscoger) abre la bandeja. */
(() => {
  const RUTA = '/static/fondos/';
  const GRUPOS = [
    ['Colores', [
      ['c-blanco', 'Blanco', '#FFFFFF'], ['c-crema', 'Crema', '#FBF3E3'], ['c-rosa', 'Rosa', '#F9E1E8'], ['c-rosa2', 'Rosa fuerte', '#F2C4D3'],
      ['c-durazno', 'Durazno', '#FCE5D6'], ['c-lavanda', 'Lavanda', '#ECE3F5'], ['c-menta', 'Menta', '#DFF0E7'], ['c-cielo', 'Cielo', '#E0EDF8'],
      ['c-salvia', 'Salvia', '#E4EADB'], ['c-arena', 'Arena', '#EEE1CF'], ['c-mantequilla', 'Mantequilla', '#FBF1C9'], ['c-malva', 'Malva', '#E9D3DF'],
      ['g-rosa', 'Degradado rosa', 'linear-gradient(180deg,#FECCDB,#FEEFEC)'], ['g-lila', 'Degradado lila', 'linear-gradient(180deg,#E1C4F1,#FDF1EF)'],
      ['g-menta', 'Degradado menta', 'linear-gradient(180deg,#D5EBD9,#FAF6E3)'], ['g-cielo', 'Degradado cielo', 'linear-gradient(180deg,#C2E0F6,#F5F5F0)']]],
    ['Papeles', [
      ['rasgado-lazo', 'Rasgado con lazo'], ['vintage', 'Vintage'], ['kraft', 'Kraft'], ['rasgado-rosa', 'Rasgado rosa'], ['rasgado-kraft', 'Rasgado kraft'], ['rasgado-tiras', 'Tiras rasgadas'],
      ['collage', 'Collage'], ['washi', 'Cintas washi'], ['corcho', 'Corcho'], ['cuadricula', 'Cuadrícula'], ['puntos', 'Puntitos'], ['lunares', 'Lunares']]],
    ['Patrones', [
      ['cuadros-rosa', 'Cuadritos rosa'], ['cuadros-lila', 'Cuadritos lila'], ['diagonal-rosa', 'Diagonal rosa'], ['diagonal-beige', 'Diagonal beige'],
      ['rayas-anchas', 'Rayas anchas'], ['rayas-rosa', 'Rayas rosa'], ['rayas-beige', 'Rayas beige'], ['rayas', 'Rayas suaves'], ['rejilla-rosa', 'Cuadrícula rosa'], ['rejilla-lila', 'Cuadrícula lila']]],
    ['Flores', [
      ['marco-rosas', 'Marco de rosas'], ['marco-corona', 'Marco con corona'], ['marco-rosas-grandes', 'Rosas grandes'],
      ['acuarela-rosa', 'Acuarela rosa'], ['acuarela-lila', 'Acuarela lila']]],
  ];
  const VIEJOS = [['flores-tulipanes'], ['flores-lavanda'], ['flores-jardin'], ['girasoles'], ['vintage-flores']];   // ya no salen en la lista, pero siguen viéndose donde se pusieron
  const TODOS = {}; GRUPOS.forEach(([, l]) => l.forEach(f => { TODOS[f[0]] = f; })); VIEJOS.forEach(f => { TODOS[f[0]] = f; });
  const estilo = id => {
    const f = TODOS[id]; if (!f) return '';
    return f[2] ? `background:${f[2]}` : `background:#FBF7F2 url(${RUTA}${id}.webp) center/cover no-repeat`;
  };

  const css = document.createElement('style');
  css.textContent = `
.fondo-pg { position: absolute; inset: 0; pointer-events: none; }
#ef-fondos { position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; background: #fff; border-radius: 22px 22px 0 0; box-shadow: 0 -10px 30px rgba(80,30,60,.2); padding: 12px 14px calc(14px + env(safe-area-inset-bottom)); max-height: 62vh; display: flex; flex-direction: column; transform: translateY(105%); transition: transform .3s ease; font-family: 'Pop', 'Poppins', system-ui, sans-serif; }
#ef-fondos.abierto { transform: none; }
#ef-fondos .ef-cab { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
#ef-fondos .ef-cab b { font: 600 17px 'Lora', serif; color: #6B2D5C; margin-right: auto; }
#ef-fondos .ef-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
#ef-fondos .ef-tabs button { border: 0; border-radius: 999px; padding: 7px 14px; background: #F8E6EE; color: #6B2D5C; font-size: 13px; }
#ef-fondos .ef-tabs button.on { background: #7B3A6B; color: #fff; }
#ef-fondos .ef-x { border: 0; background: #F4EAF0; width: 34px; height: 34px; border-radius: 50%; font-size: 20px; color: #6B2D5C; }
#ef-fondos .ef-quitar { border: 1px solid #EBD3DE; background: #fff; border-radius: 999px; padding: 6px 12px; font-size: 12px; color: #6B2D5C; }
#ef-fondos .ef-lista { overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 10px; padding: 2px 2px 6px; }
#ef-fondos .ef-op { border: 0; background: none; padding: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 11px; color: #6B4A60; }
#ef-fondos .ef-op i { display: block; width: 100%; aspect-ratio: 612/792; border-radius: 8px; background-size: cover; background-position: center; box-shadow: 0 2px 8px rgba(80,30,60,.15), inset 0 0 0 1px rgba(0,0,0,.05); transition: transform .15s; }
#ef-fondos .ef-op.on i { box-shadow: 0 0 0 3px #C9A04A, 0 2px 8px rgba(80,30,60,.2); }
#ef-fondos .ef-op:active i { transform: scale(.94); }
#ef-velo { position: fixed; inset: 0; z-index: 59; background: rgba(60,20,45,.08); }`;
  document.head.appendChild(css);

  let grupo = 1, actual = '', cb = null, caja = null, velo = null;
  function pintar() {
    caja.querySelector('.ef-tabs').innerHTML = GRUPOS.map(([g], i) => `<button type="button" data-g="${i}" class="${i === grupo ? 'on' : ''}">${g}</button>`).join('');
    caja.querySelector('.ef-lista').innerHTML = GRUPOS[grupo][1].map(([id, nom, col]) =>
      `<button type="button" class="ef-op${id === actual ? ' on' : ''}" data-f="${id}"><i style="${col ? `background:${col}` : `background-image:url(${RUTA}${id}_t.webp)`}"></i>${nom}</button>`).join('');
  }
  function cerrar() { if (!caja) return; caja.classList.remove('abierto'); velo.remove(); velo = null; }
  function abrir(act, alEscoger) {
    actual = act || ''; cb = alEscoger;
    if (TODOS[actual]) grupo = GRUPOS.findIndex(([, l]) => l.some(f => f[0] === actual));
    if (!caja) {
      caja = document.createElement('div'); caja.id = 'ef-fondos';
      caja.innerHTML = '<div class="ef-cab"><b>Fondo de esta hoja</b><button type="button" class="ef-quitar" data-quitar>Sin fondo</button><button type="button" class="ef-x" aria-label="Cerrar">×</button></div><div class="ef-tabs"></div><div class="ef-lista"></div>';
      document.body.appendChild(caja);
      caja.querySelector('.ef-x').onclick = cerrar;
      caja.querySelector('.ef-tabs').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { grupo = +b.dataset.g; pintar(); } };
      caja.querySelector('[data-quitar]').onclick = () => { actual = ''; pintar(); cb && cb(''); };
      caja.querySelector('.ef-lista').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; actual = b.dataset.f; pintar(); cb && cb(actual); };
    }
    pintar();
    velo = document.createElement('div'); velo.id = 'ef-velo'; velo.onclick = cerrar; document.body.appendChild(velo);
    requestAnimationFrame(() => caja.classList.add('abierto'));
  }
  // precarga suave de las miniaturas
  window.EF_FONDOS = { estilo, abrir, cerrar };
})();
