/* ✍️ Letras que le dan la vuelta a los stickers y fotos, en las páginas de cada día del Diario.
   Cuando hay algo pegado encima de lo que ella escribió, el texto se vuelve a acomodar renglón por renglón,
   dejando libre el espacio del sticker. Al mover el sticker, las letras se corren en vivo.
   Mientras escribe (el cuadro de texto enfocado) se ve el texto normal; al salir, se acomoda otra vez. */
(() => {
  'use strict';
  const MARGEN = 10;   // aire alrededor del sticker
  const lienzo = document.createElement('canvas').getContext('2d');
  const pend = new Map();

  function itemsDe(el) {
    const E = window.EJ; if (!E) return [];
    const p = E.P[+el.dataset.idx]; if (!p) return [];
    const v = E.KV[p.id + ':capa']; return Array.isArray(v) ? v : [];
  }
  // caja de cada sticker/foto en coordenadas de la página, contando el giro
  function cajas(el, items) {
    const capa = el.querySelector('.capa');
    return items.map((it, i) => {
      const d = capa && capa.querySelector(`.item[data-i="${i}"]`);
      const w = it.w, h = d && d.offsetHeight ? d.offsetHeight : it.w;
      const r = (it.r || 0) * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
      const W = w * c + h * s, H = w * s + h * c;
      return { x0: it.x - W / 2 - MARGEN, x1: it.x + W / 2 + MARGEN, y0: it.y - H / 2 - MARGEN, y1: it.y + H / 2 + MARGEN };
    });
  }
  function offset(n, hasta) { let x = 0, y = 0; while (n && n !== hasta) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y }; }

  function dibujar(el, items) {
    const ta = el.querySelector('.pg-dia textarea.campo'); if (!ta) return;
    let capa = el.querySelector('.flujo');
    const texto = ta.value || '';
    if (!items) items = itemsDe(el);
    if (!items.length || !texto.trim() || document.activeElement === ta || !ta.offsetWidth) {
      if (capa) capa.remove(); ta.classList.remove('fl-oculto'); return;
    }
    ta.classList.remove('fl-oculto');
    const cs = getComputedStyle(ta), color = cs.color;
    const lh = parseFloat(cs.lineHeight) || 27, padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0, padT = parseFloat(cs.paddingTop) || 0;
    lienzo.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const o = offset(ta, el), W = ta.clientWidth, H = ta.clientHeight;
    const obst = cajas(el, items).map(b => ({ x0: b.x0 - o.x, x1: b.x1 - o.x, y0: b.y0 - o.y, y1: b.y1 - o.y }));
    const esp = lienzo.measureText(' ').width;
    // pedacitos libres de cada renglón
    const libres = j => {
      const y0 = padT + j * lh, y1 = y0 + lh; let seg = [[padL, W - padR]];
      obst.forEach(b => { if (b.y1 <= y0 || b.y0 >= y1) return;
        seg = seg.flatMap(([a, z]) => (b.x1 <= a || b.x0 >= z) ? [[a, z]] : [[a, Math.min(z, b.x0)], [Math.max(a, b.x1), z]].filter(([p, q]) => q - p > 0)); });
      return seg.filter(([a, z]) => z - a >= 34);   // huecos muy chiquitos no se usan
    };
    const filas = Math.floor((H - padT) / lh) + 1;
    const html = []; let j = 0;
    const parrafos = texto.split('\n');
    for (let pi = 0; pi < parrafos.length && j < filas; pi++) {
      const palabras = parrafos[pi].split(/ +/).filter(Boolean);
      if (!palabras.length) { j++; continue; }
      let k = 0;
      while (k < palabras.length && j < filas) {
        const segs = libres(j);
        for (const [a, z] of segs) {
          if (k >= palabras.length) break;
          let x = a, linea = [];
          while (k < palabras.length) {
            const pw = lienzo.measureText(palabras[k]).width, add = (linea.length ? esp : 0) + pw;
            if (x + add > z) { if (!linea.length && z - a >= W * 0.6) { linea.push(palabras[k]); k++; } break; }   // una palabra larguísima: se pone igual
            linea.push(palabras[k]); x += add; k++;
          }
          if (linea.length) html.push(`<span style="left:${a}px;top:${padT + j * lh}px">${linea.join(' ').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`);
        }
        j++;
      }
    }
    if (!capa) { capa = document.createElement('div'); capa.className = 'flujo'; ta.parentNode.insertBefore(capa, ta.nextSibling); }
    capa.style.cssText = `left:${ta.offsetLeft}px;top:${ta.offsetTop}px;width:${W}px;height:${H}px;font:${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize}/${lh}px ${cs.fontFamily};color:${color}`;
    capa.innerHTML = html.join('');
    ta.classList.add('fl-oculto');
  }
  // se pide muchas veces seguidas (al arrastrar): se dibuja una vez por cuadro
  window.dfFluir = (el, items) => {
    if (!el || !el.querySelector('.pg-dia')) return;
    pend.set(el, items);
    if (pend.size === 1) requestAnimationFrame(() => { pend.forEach((it, e) => { try { dibujar(e, it); } catch (er) { } }); pend.clear(); });
  };
  const css = document.createElement('style');
  css.textContent = `.pg-dia .flujo { position: absolute; pointer-events: none; z-index: 1; overflow: hidden; }
  .pg-dia .flujo span { position: absolute; white-space: pre; } .pg-dia textarea.campo.fl-oculto { color: transparent !important; caret-color: var(--txt); }
  .pg-dia textarea.campo.fl-oculto::selection { color: transparent; }`;
  document.head.appendChild(css);
  document.addEventListener('focusin', e => { const ta = e.target; if (ta.matches && ta.matches('.pg-dia textarea.campo')) { const f = ta.parentNode.querySelector('.flujo'); if (f) f.remove(); ta.classList.remove('fl-oculto'); } });
  document.addEventListener('focusout', e => { const ta = e.target; if (ta.matches && ta.matches('.pg-dia textarea.campo')) setTimeout(() => dfFluir(ta.closest('.pagina')), 50); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => document.querySelectorAll('.pagina').forEach(p => dfFluir(p)));
})();
