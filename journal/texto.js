/* Aa Frases sueltas: texto que se pone encima de la página (sobre un papel, una foto o un sticker),
   se mueve, se agranda y se gira como un sticker. Se puede subrayar, resaltar o ponerle etiqueta.
   window.efTexto.componer(inicial) → Promise<{txt, f, c, e} | null>
   window.efTexto.html(it) → lo que va dentro del item en la página */
(() => {
  'use strict';
  const LETRAS = [['gv', 'Elegante', "'GV', cursive"], ['lora', 'Clásica', "'Lora', serif"], ['lorai', 'Cursiva', "italic 'Lora', serif"], ['pop', 'Moderna', "'Pop', sans-serif"]];
  const COLORES = ['#7A3E7E', '#C2416F', '#4E3B49', '#B98A2C', '#3F6E8C', '#5E8C6A', '#FFFFFF'];
  const ESTILOS = [['nada', 'Normal'], ['sub', 'Subrayado'], ['res', 'Resaltado'], ['eti', 'Etiqueta'], ['ola', 'Ondita']];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fam = f => (LETRAS.find(l => l[0] === f) || LETRAS[0])[2];

  const html = it => {
    const f = it.f || 'gv', grande = f === 'gv';
    const st = `font:${fam(f).startsWith('italic') ? 'italic ' : ''}${grande ? 15 : 9.5}cqw/1.35 ${fam(f).replace('italic ', '')};color:${it.c || COLORES[0]}`;
    return `<div class="tx-caja tx-${it.e || 'nada'}" style="${st}"><span>${esc(it.txt || '').replace(/\n/g, '<br>')}</span></div>`;
  };

  function componer(ini = {}) {
    return new Promise(ok => {
      let f = ini.f || 'gv', c = ini.c || COLORES[0], e = ini.e || 'nada';
      const v = document.createElement('div'); v.id = 'tx-comp';
      v.innerHTML = `<div class="tx-c"><h3>${ini.txt ? 'Editar mi frase' : 'Escribe una frase'}</h3>
        <textarea id="tx-t" rows="3" placeholder="Por ejemplo: Este año me elijo a mí ✨">${esc(ini.txt || '')}</textarea>
        <div class="tx-l">Letra</div><div class="tx-op" data-g="f">${LETRAS.map(([k, n, ff]) => `<button data-v="${k}" style="font:${ff.startsWith('italic') ? 'italic ' : ''}${k === 'gv' ? 22 : 14}px ${ff.replace('italic ', '')}">${n}</button>`).join('')}</div>
        <div class="tx-l">Color</div><div class="tx-op col" data-g="c">${COLORES.map(k => `<button data-v="${k}" style="background:${k}" aria-label="color"></button>`).join('')}</div>
        <div class="tx-l">Estilo</div><div class="tx-op" data-g="e">${ESTILOS.map(([k, n]) => `<button data-v="${k}"><span class="tx-${k} tx-mini">${n}</span></button>`).join('')}</div>
        <div class="tx-vista" id="tx-v"></div>
        <div class="tx-b"><button class="no">Cancelar</button><button class="si">${ini.txt ? 'Guardar' : 'Poner en la página'}</button></div></div>`;
      document.body.appendChild(v);
      const ta = v.querySelector('#tx-t');
      const pintar = () => {
        v.querySelectorAll('[data-g="f"] button').forEach(b => b.classList.toggle('on', b.dataset.v === f));
        v.querySelectorAll('[data-g="c"] button').forEach(b => b.classList.toggle('on', b.dataset.v === c));
        v.querySelectorAll('[data-g="e"] button').forEach(b => b.classList.toggle('on', b.dataset.v === e));
        v.querySelector('#tx-v').innerHTML = `<div class="mf-caja" style="width:260px;margin:auto">${html({ txt: ta.value || 'Tu frase aquí', f, c, e })}</div>`;
      };
      ta.addEventListener('input', pintar);
      v.addEventListener('click', ev => {
        const b = ev.target.closest('button'); if (!b) { if (ev.target === v) { v.remove(); ok(null); } return; }
        const g = b.parentElement.dataset.g;
        if (g === 'f') f = b.dataset.v; else if (g === 'c') c = b.dataset.v; else if (g === 'e') e = b.dataset.v;
        else if (b.classList.contains('no')) { v.remove(); return ok(null); }
        else if (b.classList.contains('si')) { const t = ta.value.trim(); if (!t) { ta.focus(); return; } v.remove(); return ok({ txt: t, f, c, e }); }
        pintar();
      });
      pintar(); setTimeout(() => ta.focus(), 50);
    });
  }

  const css = document.createElement('style');
  css.textContent = `
  .tx-caja { text-align: center; word-wrap: break-word; padding: .2em .3em; }
  .tx-caja span { -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  .tx-sub span { text-decoration: underline; text-decoration-thickness: .08em; text-underline-offset: .18em; text-decoration-color: currentColor; }
  .tx-res span { background: linear-gradient(180deg, transparent 52%, rgba(247, 201, 72, .55) 52%, rgba(247, 201, 72, .55) 92%, transparent 92%); padding: 0 .15em; }
  .tx-eti span { background: #fff; padding: .08em .45em; border-radius: .25em; box-shadow: 0 .06em .2em rgba(90, 58, 85, .25); line-height: 1.7; }
  .tx-ola span { text-decoration: underline wavy; text-decoration-thickness: .06em; text-underline-offset: .22em; text-decoration-color: #E58BAE; }
  .item.texto { container-type: inline-size; }
  #tx-comp { position: fixed; inset: 0; z-index: 9500; background: rgba(40, 20, 35, .45); display: flex; align-items: flex-end; justify-content: center; }
  #tx-comp .tx-c { background: #FFFBF8; width: 100%; max-width: 560px; max-height: 92vh; overflow: auto; border-radius: 24px 24px 0 0; padding: 16px 16px calc(16px + env(safe-area-inset-bottom)); box-shadow: 0 -8px 30px rgba(0,0,0,.2); }
  #tx-comp h3 { margin: 0 0 10px; text-align: center; font: 400 2rem 'GV', cursive; color: #8B4789; }
  #tx-comp textarea { width: 100%; box-sizing: border-box; border: 1.5px solid #EBCFDC; border-radius: 14px; padding: 10px 12px; font: 16px 'Lora', serif; outline: 0; resize: none; }
  #tx-comp .tx-l { font: 600 11px 'Pop', sans-serif; letter-spacing: 1.5px; text-transform: uppercase; color: #9C7424; margin: 12px 0 6px; }
  #tx-comp .tx-op { display: flex; gap: 8px; flex-wrap: wrap; }
  #tx-comp .tx-op button { border: 2px solid transparent; background: #F8EEF2; border-radius: 12px; padding: 7px 12px; color: #5E3A57; cursor: pointer; font: 500 13px 'Pop', sans-serif; }
  #tx-comp .tx-op button.on { border-color: #D9AE52; background: #FFF6E2; }
  #tx-comp .tx-op.col button { width: 34px; height: 34px; padding: 0; border-radius: 50%; border: 2px solid #E7D5DE; }
  #tx-comp .tx-op.col button.on { border: 3px solid #D9AE52; }
  #tx-comp .tx-mini { font: 13px 'Lora', serif; color: #4E3B49; }
  #tx-comp .tx-vista { margin: 14px 0 4px; padding: 14px; border-radius: 14px; background: repeating-linear-gradient(90deg, #FBE7ED 0 14px, #fff 14px 28px); min-height: 60px; }
  #tx-comp .tx-b { display: flex; gap: 10px; margin-top: 12px; } #tx-comp .tx-b button { flex: 1; border: 0; border-radius: 999px; padding: 12px; font: 500 14px 'Pop', sans-serif; cursor: pointer; }
  #tx-comp .tx-b .no { background: #F3E6EC; color: #7A3E7E; } #tx-comp .tx-b .si { background: #7A3E7E; color: #fff; }`;
  document.head.appendChild(css);
  window.efTexto = { componer, html };
})();
