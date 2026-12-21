// 📚 Mi librero (dentro de «Mis hábitos»): sus libros de lado como en un estante de verdad, el que está leyendo de frente
// con su cintita, flechas para pasar de uno a otro, «Leí __ páginas», y abajo el estante de los que ya terminó.
// Se guarda en /api/seccion/librero. No se conecta con Kindle: ella agrega sus libros y anota en qué página va.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = [['#C98A93', '#A9677A'], ['#8E5A73', '#6E3F58'], ['#9CAF98', '#7C9279'], ['#EFE2CC', '#D9C6A6'], ['#7A2E45', '#5C1F33'], ['#A7B8C9', '#8598AD'], ['#E7C1C3', '#CDA0A4'], ['#B7975A', '#957640'], ['#5E3A57', '#452A40']];
  const CLARO = [3, 6, 5];   // lomos claritos: letras oscuras
  const hoyISO = () => new Date().toISOString().slice(0, 10);
  let d = { v: 1, libros: [], cur: null }, cargado = false, tG = null;

  const guardar = () => { clearTimeout(tG); tG = setTimeout(() => fetch('/api/seccion/librero', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => {}), 500); };
  async function cargar() {
    if (cargado) return; cargado = true;
    try { const r = await fetch('/api/seccion/librero', { credentials: 'include' }); const j = r.ok ? await r.json() : null; if (j && j.v) d = Object.assign({ v: 1, libros: [], cur: null }, j); } catch (e) {}
  }
  const leyendo = () => d.libros.filter(l => !l.fin);
  const terminados = () => d.libros.filter(l => l.fin);
  const actual = () => { const ls = leyendo(); return ls.find(l => l.id === d.cur) || ls[0] || null; };
  const diasDesde = f => f ? Math.floor((Date.now() - new Date(f + 'T12:00:00').getTime()) / 864e5) : 999;

  function mensaje(l) {
    if (!l) return 'Agrega el libro que estás leyendo y ve anotando en qué página vas. 📖';
    const pag = l.pag || 0, falta = Math.max(0, (l.p || 0) - pag), dd = diasDesde(l.ult);
    let m = l.p ? `Vas en la página <b>${pag}</b> de <b>${l.p}</b>.` : `Vas en la página <b>${pag}</b>.`;
    if (!l.ult) m += ' ¡Empieza cuando quieras! 💗';
    else if (dd === 0) m += ' Hoy leíste. ¡Qué bonito! ✨';
    else if (dd >= 4) m += ` Hace ${dd} días que no lo abres. ¿Unas páginitas hoy? 💗`;
    if (l.p && falta > 0 && falta <= 30) m += ` ¡Solo te faltan ${falta}!`;
    return m;
  }

  // ---------- la tarjeta en «Mis hábitos» ----------
  function tarjeta() {
    const hb = document.querySelector('#contenido-habitos-calendario .hb'); if (!hb) return;
    let t = $('lbTarjeta'); if (!t) { t = document.createElement('button'); t.type = 'button'; t.id = 'lbTarjeta'; t.className = 'lb-tarjeta'; t.onclick = abrir; const ref = $('hbRecordar'); hb.insertBefore(t, ref || null); }
    const l = actual(), ls = d.libros.slice(0, 7);
    t.innerHTML = `<div class="lb-mini">${ls.length ? ls.map(b => `<i style="background:linear-gradient(90deg,${COL[b.c % COL.length][0]},${COL[b.c % COL.length][1]});height:${30 + (b.p ? Math.min(14, b.p / 40) : 8)}px"></i>`).join('') : '<i style="background:#E8B7C8;height:36px"></i><i style="background:#7A3E7E;height:42px"></i><i style="background:#D9AE52;height:34px"></i>'}</div>
      <div class="lb-t-tx"><b>📚 Mi librero</b><small>${l ? `${esc(l.t)} · ${l.p ? `pág. ${l.pag || 0} de ${l.p}` : `pág. ${l.pag || 0}`}` : 'Tus libros, como en un estante de verdad'}</small></div><span class="lb-t-fl">›</span>`;
  }

  // ---------- el librero ----------
  function lomo(l) {
    const [c1, c2] = COL[l.c % COL.length], claro = CLARO.includes(l.c % COL.length), act = actual() === l && !l.fin;
    const h = 158 + ((l.p || 250) % 7) * 6, w = 32 + Math.min(12, Math.round((l.p || 250) / 70));
    const orn = ['❦', '✦', '❀', '♛', '✿', '❧'][l.c % 6];
    return `<button type="button" class="lb-lomo${act ? ' actual' : ''}" data-id="${l.id}" style="height:${h}px;width:${w}px;--an:${w}px;--c1:${c1};--c2:${c2};color:${claro ? '#6B4A3A' : '#F3DDA6'}" title="${esc(l.t)}">
      <i class="lb-oro arriba"></i><i class="lb-oro abajo"></i><span class="lb-orn">${orn}</span><span class="lb-tt">${esc(l.t)}</span>${act ? '<i class="lb-cinta"></i>' : ''}</button>`;
  }
  function portada(l) {
    const [c1, c2] = COL[l.c % COL.length], claro = CLARO.includes(l.c % COL.length);
    return `<div class="lb-portada" style="--c1:${c1};--c2:${c2};color:${claro ? '#6B4A3A' : '#F3DDA6'}"><div class="lb-p-marco"><div class="lb-p-orn">❦</div>
      <div class="lb-p-tit">${esc(l.t)}</div>${l.a ? `<div class="lb-p-aut">${esc(l.a)}</div>` : ''}<div class="lb-p-orn abajo">❀</div></div><i class="lb-p-cinta"></i></div>`;
  }
  const CORONA = `<svg class="lb-corona" viewBox="0 0 64 48" aria-hidden="true"><defs><linearGradient id="lbOro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6DE9A"/><stop offset=".55" stop-color="#D4A646"/><stop offset="1" stop-color="#A8792B"/></linearGradient></defs>
    <path d="M6 40 L4 14 L18 26 L32 6 L46 26 L60 14 L58 40 Z" fill="url(#lbOro)" stroke="#8E6420" stroke-width="1.2" stroke-linejoin="round"/><rect x="6" y="38" width="52" height="7" rx="2" fill="url(#lbOro)" stroke="#8E6420" stroke-width="1.2"/>
    <circle cx="32" cy="6" r="3.2" fill="#E8B7C8"/><circle cx="4" cy="14" r="2.6" fill="#E8B7C8"/><circle cx="60" cy="14" r="2.6" fill="#E8B7C8"/><circle cx="32" cy="30" r="3.4" fill="#C8435E"/><circle cx="19" cy="32" r="2.4" fill="#9CAF98"/><circle cx="45" cy="32" r="2.4" fill="#9CAF98"/></svg>`;
  function pintar() {
    const v = $('lbVista'); if (!v) return;
    const l = actual(), ls = leyendo(), fin = terminados();
    const anio = new Date().getFullYear(), finAnio = fin.filter(x => (x.fin || '').startsWith(String(anio)));
    const pct = l && l.p ? Math.min(100, Math.round((l.pag || 0) / l.p * 100)) : 0;
    v.querySelector('.lb-cuerpo').innerHTML = `
      <div class="lb-mueble"><div class="lb-copete">${CORONA}</div>
        <div class="lb-fondo">
          <div class="lb-fila">${ls.map(lomo).join('')}<button type="button" class="lb-mas" data-acc="nuevo" aria-label="Agregar libro">＋</button>
            <img class="lb-deco rosa" src="/static/images/papeleria/rosa-1.webp" alt=""></div><div class="lb-tabla"></div>
          <div class="lb-fila baja">${fin.length ? fin.slice(-9).map(lomo).join('') : '<span class="lb-vacio">Aquí van los libros que termines ✨</span>'}<span class="lb-deco cor">${CORONA}</span></div><div class="lb-tabla"></div>
        </div></div>
      ${d.libros.length > 1 ? '<p class="lb-pista">Arrastra un libro para cambiarlo de lugar, o bájalo al estante de abajo cuando lo termines.</p>' : ''}
      ${l ? `<div class="lb-ahora"><div class="lb-ahora-sup">Leyendo ahora</div><div class="lb-ahora-fila">
        ${ls.length > 1 ? '<button type="button" class="lb-fl" data-fl="-1" aria-label="Libro anterior">‹</button>' : ''}${portada(l)}
        <div class="lb-ahora-tx"><b>${esc(l.t)}</b>${l.a ? `<small>${esc(l.a)}</small>` : ''}${l.p ? `<div class="lb-barra"><i style="width:${pct}%"></i></div><small>${pct}% leído</small>` : ''}</div>
        ${ls.length > 1 ? '<button type="button" class="lb-fl" data-fl="1" aria-label="Libro siguiente">›</button>' : ''}</div>
        <p class="lb-msg">${mensaje(l)}</p>
        <div class="lb-acc"><button type="button" class="lb-leer" data-acc="leer">📖 Leí unas páginas</button><button type="button" class="lb-chico" data-acc="opc" aria-label="Más opciones">⋯</button></div></div>`
      : `<div class="lb-ahora"><p class="lb-msg">${mensaje(null)}</p><div class="lb-acc"><button type="button" class="lb-leer" data-acc="nuevo">＋ Agregar mi libro</button></div></div>`}
      <p class="lb-pie">${finAnio.length ? `Este año terminaste <b>${finAnio.length}</b> ${finAnio.length === 1 ? 'libro' : 'libros'}. 📚` : 'Toca un libro del estante para leerlo ahora.'}</p>`;
    tarjeta();
  }
  function cambiar(paso) {
    const ls = leyendo(); if (ls.length < 2) return;
    const i = Math.max(0, ls.indexOf(actual()));
    d.cur = ls[(i + paso + ls.length) % ls.length].id; guardar();
    const f = $('lbVista').querySelector('.lb-portada'); if (f) { f.classList.add(paso > 0 ? 'sale-izq' : 'sale-der'); setTimeout(pintar, 180); } else pintar();
  }

  // ---------- hojitas (agregar, leer, opciones) ----------
  function hoja(html, alListo) {
    const h = document.createElement('div'); h.className = 'lb-hoja'; h.innerHTML = `<div class="lb-h-caja">${html}</div>`;
    $('lbVista').appendChild(h);
    h.onclick = e => { if (e.target === h || e.target.closest('[data-h="no"]')) h.remove(); else if (e.target.closest('[data-h="si"]')) { if (alListo(h) !== false) h.remove(); } };
    const inp = h.querySelector('input'); if (inp) setTimeout(() => inp.focus(), 60);
    return h;
  }
  function nuevo(ed) {
    const l = ed || {};
    hoja(`<h3>${ed ? 'Editar libro' : 'Agregar un libro'}</h3>
      <label>Título<input id="lbT" value="${esc(l.t || '')}" placeholder="Por ejemplo: El poder del ahora"></label>
      <label>Autora o autor<input id="lbA" value="${esc(l.a || '')}" placeholder="(opcional)"></label>
      <div class="lb-2"><label>Páginas del libro<input id="lbP" type="number" inputmode="numeric" min="1" value="${l.p || ''}" placeholder="320"></label><label>Voy en la página<input id="lbG" type="number" inputmode="numeric" min="0" value="${l.pag || ''}" placeholder="0"></label></div>
      <div class="lb-cols">${COL.map((c, i) => `<button type="button" data-c="${i}" class="${(l.c ?? (d.libros.length % COL.length)) === i ? 'on' : ''}" style="background:linear-gradient(90deg,${c[0]},${c[1]})"></button>`).join('')}</div>
      <div class="lb-h-b"><button type="button" data-h="no" class="no">Cancelar</button><button type="button" data-h="si" class="si">${ed ? 'Guardar' : 'Ponerlo en mi estante'}</button></div>`, h => {
      const t = h.querySelector('#lbT').value.trim(); if (!t) { h.querySelector('#lbT').focus(); return false; }
      const c = +(h.querySelector('.lb-cols .on')?.dataset.c ?? 0), p = parseInt(h.querySelector('#lbP').value, 10) || 0, g = parseInt(h.querySelector('#lbG').value, 10) || 0;
      if (ed) Object.assign(ed, { t, a: h.querySelector('#lbA').value.trim(), p, pag: p ? Math.min(g, p) : g, c });
      else { const n = { id: 'l' + Date.now().toString(36), t, a: h.querySelector('#lbA').value.trim(), p, pag: p ? Math.min(g, p) : g, c, ini: hoyISO(), ult: g ? hoyISO() : null, fin: null }; d.libros.push(n); d.cur = n.id; }
      guardar(); pintar();
    }).querySelector('.lb-cols').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
  }
  function leer() {
    const l = actual(); if (!l) return;
    hoja(`<h3>¿Cuánto leíste?</h3><p class="lb-h-sub">${esc(l.t)} · vas en la página ${l.pag || 0}${l.p ? ` de ${l.p}` : ''}</p>
      <div class="lb-rap">${[5, 10, 20, 30, 50].map(n => `<button type="button" data-n="${n}">+${n}</button>`).join('')}</div>
      <div class="lb-2"><label>Páginas que leí<input id="lbN" type="number" inputmode="numeric" min="1" placeholder="10"></label><label>…o voy en la página<input id="lbG2" type="number" inputmode="numeric" min="0" placeholder="${(l.pag || 0) + 10}"></label></div>
      <div class="lb-h-b"><button type="button" data-h="no" class="no">Cancelar</button><button type="button" data-h="si" class="si">Guardar</button></div>`, h => {
      const n = parseInt(h.querySelector('#lbN').value, 10), g = parseInt(h.querySelector('#lbG2').value, 10);
      let nueva = !isNaN(g) && h.querySelector('#lbG2').value !== '' ? g : (l.pag || 0) + (n || 0);
      if (l.p) nueva = Math.min(nueva, l.p);
      if (nueva === (l.pag || 0)) return false;
      l.pag = Math.max(0, nueva); l.ult = hoyISO();
      if (l.p && l.pag >= l.p) { l.fin = hoyISO(); d.cur = null; guardar(); pintar(); setTimeout(() => celebrar(l), 250); return; }
      guardar(); pintar();
    }).querySelector('.lb-rap').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const i = b.closest('.lb-h-caja').querySelector('#lbN'); i.value = (parseInt(i.value, 10) || 0) + +b.dataset.n; };
  }
  function opciones(l) {
    l = l || actual(); if (!l) return;
    hoja(`<h3>${esc(l.t)}</h3><div class="lb-lista">
      ${l.fin ? '<button type="button" data-o="volver">📖 Volver a leerlo</button>' : '<button type="button" data-o="fin">🎉 Ya lo terminé</button>'}
      <button type="button" data-o="editar">✏️ Editar</button><button type="button" data-o="borrar" class="rojo">🗑 Quitar del estante</button></div>
      <div class="lb-h-b"><button type="button" data-h="no" class="no">Cerrar</button></div>`, () => {}).querySelector('.lb-lista').onclick = e => {
      const b = e.target.closest('[data-o]'); if (!b) return; const h = b.closest('.lb-hoja'); const o = b.dataset.o; h.remove();
      if (o === 'fin') { l.fin = hoyISO(); if (l.p) l.pag = l.p; d.cur = null; guardar(); pintar(); celebrar(l); }
      else if (o === 'volver') { l.fin = null; l.pag = 0; d.cur = l.id; guardar(); pintar(); }
      else if (o === 'editar') nuevo(l);
      else if (o === 'borrar' && confirm(`¿Quitar «${l.t}» de tu estante?`)) { d.libros = d.libros.filter(x => x !== l); if (d.cur === l.id) d.cur = null; guardar(); pintar(); }
    };
  }
  function celebrar(l) {
    hoja(`<div class="lb-fiesta">🎉📚</div><h3>¡Terminaste tu libro!</h3><p class="lb-h-sub"><b>${esc(l.t)}</b> ya está en tu estante de terminados.<br>Qué orgullo, reina. 👑</p>
      <div class="lb-h-b"><button type="button" data-h="si" class="si">Gracias 💗</button></div>`, () => {});
  }


  // ---------- arrastrar libros con el dedo o el mouse ----------
  let arr = null, sinClic = false;
  function arrastre(v) {
    v.addEventListener('pointerdown', e => {
      const lo = e.target.closest('.lb-lomo'); if (!lo || e.button > 0) return;
      arr = { lo, id: lo.dataset.id, x0: e.clientX, y0: e.clientY, mov: false, pid: e.pointerId };
    });
    v.addEventListener('pointermove', e => {
      if (!arr || e.pointerId !== arr.pid) return;
      const dx = e.clientX - arr.x0, dy = e.clientY - arr.y0;
      if (!arr.mov && Math.hypot(dx, dy) < 8) return;
      if (!arr.mov) { arr.mov = true; arr.lo.classList.add('arrastra'); try { arr.lo.setPointerCapture(e.pointerId); } catch (er) {} }
      e.preventDefault();
      arr.lo.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 40}deg)`;
      const fila = filaEn(e.clientX, e.clientY);
      v.querySelectorAll('.lb-fila').forEach(f => f.classList.toggle('destino', f === fila && f !== arr.lo.parentElement));
    });
    const soltar = e => {
      if (!arr || (e && e.pointerId !== arr.pid)) return;
      const a = arr; arr = null;
      v.querySelectorAll('.lb-fila').forEach(f => f.classList.remove('destino'));
      if (!a.mov) return;
      sinClic = true; setTimeout(() => { sinClic = false; }, 50);
      const l = d.libros.find(x => x.id === a.id); if (!l) return pintar();
      const fila = e ? filaEn(e.clientX, e.clientY) : null;
      const abajo = fila && fila.classList.contains('baja');
      if (fila && abajo && !l.fin) { if (confirm(`¿Ya terminaste «${l.t}»?`)) { l.fin = hoyISO(); if (l.p) l.pag = l.p; if (d.cur === l.id) d.cur = null; guardar(); pintar(); return celebrar(l); } return pintar(); }
      if (fila && !abajo && l.fin) { if (confirm(`¿Volver a leer «${l.t}»?`)) { l.fin = null; l.pag = 0; d.cur = l.id; guardar(); } return pintar(); }
      if (fila) {   // cambiar de lugar dentro del mismo estante
        const otros = [...fila.querySelectorAll('.lb-lomo')].filter(x => x !== a.lo);
        const antes = otros.find(x => { const r = x.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; });
        d.libros.splice(d.libros.indexOf(l), 1);
        const ref = antes ? d.libros.find(x => x.id === antes.dataset.id) : null;
        if (ref) d.libros.splice(d.libros.indexOf(ref), 0, l); else d.libros.push(l);
        guardar();
      }
      pintar();
    };
    v.addEventListener('pointerup', soltar); v.addEventListener('pointercancel', () => soltar(null));
  }
  function filaEn(x, y) {
    return [...document.querySelectorAll('#lbVista .lb-fila')].find(f => { const r = f.getBoundingClientRect(); return y >= r.top - 20 && y <= r.bottom + 20 && x >= r.left - 20 && x <= r.right + 20; }) || null;
  }

  async function abrir() {
    await cargar();
    let v = $('lbVista');
    if (!v) {
      v = document.createElement('div'); v.id = 'lbVista';
      v.innerHTML = `<div class="lb-cab"><button type="button" class="lb-x" aria-label="Cerrar">‹</button><h2>Mi librero</h2><span></span></div><div class="lb-cuerpo"></div>`;
      document.body.appendChild(v); arrastre(v);
      v.addEventListener('click', e => {
        if (sinClic) return;
        if (e.target.closest('.lb-x')) { v.remove(); return; }
        if (e.target.closest('.lb-hoja')) return;
        const fl = e.target.closest('[data-fl]'); if (fl) return cambiar(+fl.dataset.fl);
        const a = e.target.closest('[data-acc]'); if (a) { const k = a.dataset.acc; return k === 'nuevo' ? nuevo() : k === 'leer' ? leer() : opciones(); }
        const lo = e.target.closest('.lb-lomo'); if (lo) { const l = d.libros.find(x => x.id === lo.dataset.id); if (!l) return; if (l.fin) return opciones(l); d.cur = l.id; guardar(); pintar(); }
        if (e.target.closest('.lb-portada')) leer();
      });
    }
    pintar();
  }

  const css = document.createElement('style');
  css.textContent = `
  .lb-tarjeta { display: flex; align-items: center; gap: 14px; width: 100%; border: 0; border-radius: 20px; padding: 14px 16px; margin: 14px 0 4px; cursor: pointer; text-align: left;
    background: linear-gradient(135deg, #F6E3D6, #EBCFC0); box-shadow: 0 6px 18px rgba(122, 62, 126, .12); color: #4E3B49; }
  .lb-mini { display: flex; align-items: flex-end; gap: 3px; height: 48px; padding: 0 6px 4px; border-bottom: 4px solid #B88A6B; border-radius: 2px; }
  .lb-mini i { width: 9px; border-radius: 2px 2px 0 0; display: block; }
  .lb-t-tx { flex: 1; display: flex; flex-direction: column; gap: 3px; } .lb-t-tx b { font-size: 1rem; } .lb-t-tx small { font-size: .8rem; color: #7A6370; }
  .lb-t-fl { font-size: 1.6rem; color: #A0457A; }
  #lbVista { position: fixed; inset: 0; z-index: 9000; overflow: auto; color: #5E3A4A; animation: lbEntra .3s ease;
    background: radial-gradient(ellipse at 50% 0%, #FBEFF1, #F3DCE2 60%, #E9C9D2); }
  @keyframes lbEntra { from { opacity: 0; } }
  .lb-cab { display: flex; align-items: center; padding: calc(12px + env(safe-area-inset-top)) 14px 4px; }
  .lb-cab h2 { flex: 1; text-align: center; margin: 0; font: 400 2.4rem 'Great Vibes', 'GV', cursive; color: #8E4A6E; } .lb-cab span { width: 40px; }
  .lb-x { width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(142, 74, 110, .12); color: #8E4A6E; font-size: 1.6rem; cursor: pointer; }
  .lb-cuerpo { max-width: 560px; margin: 0 auto; padding: 4px 14px calc(30px + env(safe-area-inset-bottom)); }
  /* el mueble: madera marfil con filo dorado, copete con corona y fondo de damasco rosado */
  .lb-mueble { position: relative; margin-top: 38px; padding: 16px; border-radius: 18px 18px 10px 10px;
    background: linear-gradient(135deg, #F8EEDD, #EADBC0 50%, #F4E8D3); box-shadow: 0 16px 34px rgba(110, 60, 80, .25), inset 0 0 0 2px #D9B56A, inset 0 0 0 7px #F8EEDD, inset 0 0 0 8.5px #CFA65A; }
  .lb-copete { position: absolute; left: 50%; top: -34px; transform: translateX(-50%); width: 190px; height: 50px; border-radius: 100px 100px 0 0;
    background: linear-gradient(180deg, #F8EEDD, #EADBC0); box-shadow: inset 0 0 0 2px #D9B56A, inset 0 0 0 6px #F8EEDD, inset 0 0 0 7.5px #CFA65A; display: flex; justify-content: center; padding-top: 4px; box-sizing: border-box; }
  .lb-copete .lb-corona { width: 50px; height: 38px; }
  .lb-fondo { border-radius: 10px; padding: 18px 12px 10px; box-shadow: inset 0 6px 16px rgba(90, 40, 60, .28), inset 0 0 0 1.5px #CFA65A;
    background: radial-gradient(circle at 12px 12px, rgba(255,255,255,.22) 2.5px, transparent 3px) 0 0/24px 24px,
      radial-gradient(circle at 0 0, rgba(255,255,255,.12) 6px, transparent 7px) 0 0/24px 24px, linear-gradient(180deg, #D9A0AE, #C98594); }
  .lb-fila { position: relative; display: flex; align-items: flex-end; gap: 4px; min-height: 210px; padding: 0 8px; overflow-x: auto; scrollbar-width: none; }
  .lb-fila::-webkit-scrollbar { display: none; }
  .lb-fila.baja { min-height: 196px; margin-top: 22px; }
  .lb-tabla { height: 15px; margin: 0 -12px; border-radius: 3px; background: linear-gradient(180deg, #F8EEDD, #E2CDA8 60%, #C9AD7E); box-shadow: 0 2px 0 #CFA65A, 0 8px 10px rgba(90, 40, 60, .3); }
  /* los lomos: tela antigua con letras doradas */
  .lb-lomo { position: relative; flex: none; border: 0; padding: 0; cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; border-radius: 5px 5px 2px 2px; transition: transform .25s;
    background: linear-gradient(90deg, var(--c2), var(--c1) 22%, var(--c1) 70%, var(--c2)), var(--c1);
    box-shadow: inset 2px 0 2px rgba(255,255,255,.18), inset -3px 0 5px rgba(0,0,0,.22), 1px 0 0 rgba(60,20,30,.25); }
  .lb-lomo::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 2px, transparent 2px 4px); pointer-events: none; }
  .lb-lomo:hover { transform: translateY(-5px); }
  .lb-lomo.arrastra { z-index: 5; cursor: grabbing; transition: none; box-shadow: 0 14px 24px rgba(60,20,40,.45); }
  .lb-fila.destino { outline: 2px dashed rgba(255,255,255,.85); outline-offset: 4px; border-radius: 8px; }
  .lb-pista { text-align: center; font: italic .85rem 'Lora', serif; color: #8E6A7A; margin: 10px 0 0; }
  .lb-lomo.actual { transform: translateY(-12px) rotate(-2deg); box-shadow: inset 2px 0 2px rgba(255,255,255,.2), inset -3px 0 5px rgba(0,0,0,.22), 0 8px 14px rgba(60,20,40,.35); }
  .lb-oro { position: absolute; left: 3px; right: 3px; height: 6px; border-top: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; opacity: .8; }
  .lb-oro.arriba { top: 12px; } .lb-oro.abajo { bottom: 14px; }
  .lb-orn { position: absolute; left: 0; right: 0; bottom: 28px; text-align: center; font-size: 14px; opacity: .85; }
  .lb-tt { position: absolute; top: 26px; bottom: 48px; left: 0; right: 0; writing-mode: vertical-rl; display: block; text-align: center; line-height: var(--an, 36px); font: italic 600 13px 'Lora', Georgia, serif; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; letter-spacing: .4px; }
  .lb-cinta { position: absolute; top: -14px; left: 50%; transform: translateX(-50%); width: 10px; height: 34px; background: linear-gradient(90deg, #A8243F, #D4506B); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%); }
  .lb-mas { flex: none; width: 32px; height: 120px; border: 2px dashed rgba(255,255,255,.7); border-radius: 6px; background: rgba(255,255,255,.12); color: #fff; font-size: 20px; cursor: pointer; margin-left: 4px; }
  .lb-deco { flex: none; margin-left: auto; align-self: flex-end; } .lb-deco.rosa { height: 120px; transform: rotate(-12deg); margin-bottom: -4px; filter: drop-shadow(0 4px 4px rgba(60,20,40,.3)); }
  .lb-deco.cor .lb-corona { width: 62px; height: 46px; filter: drop-shadow(0 4px 4px rgba(60,20,40,.35)); }
  .lb-vacio { align-self: center; font: italic 14px 'Lora', serif; color: rgba(255,255,255,.9); padding: 0 8px; }
  /* leyendo ahora */
  .lb-ahora { margin-top: 20px; background: #FFFBF6; border-radius: 22px; padding: 16px; box-shadow: 0 10px 24px rgba(110,60,80,.14); border: 1.5px solid #EAD7B5; }
  .lb-ahora-sup { font: 600 11px system-ui, sans-serif; letter-spacing: 2.5px; text-transform: uppercase; color: #B08A3C; text-align: center; margin-bottom: 10px; }
  .lb-ahora-fila { display: flex; align-items: center; gap: 12px; }
  .lb-portada { position: relative; flex: none; width: 96px; height: 140px; border-radius: 3px 8px 8px 3px; padding: 9px; box-sizing: border-box;
    background: linear-gradient(135deg, var(--c1), var(--c2)); box-shadow: inset 6px 0 8px -5px rgba(0,0,0,.35), 4px 6px 14px rgba(60,20,40,.3); animation: lbPone .35s cubic-bezier(.2,.8,.3,1.2); transition: transform .18s, opacity .18s; }
  .lb-portada.sale-izq { transform: translateX(-30px) rotate(-6deg); opacity: 0; } .lb-portada.sale-der { transform: translateX(30px) rotate(6deg); opacity: 0; }
  @keyframes lbPone { from { transform: translateY(14px) scale(.92); opacity: 0; } }
  .lb-p-marco { height: 100%; border: 1.5px solid currentColor; outline: 1px solid currentColor; outline-offset: -5px; border-radius: 3px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 6px; box-sizing: border-box; opacity: .95; }
  .lb-p-tit { font: italic 600 12.5px/1.2 'Lora', Georgia, serif; } .lb-p-aut { font: 10px 'Lora', serif; opacity: .85; margin-top: 4px; } .lb-p-orn { font-size: 14px; } .lb-p-orn.abajo { margin-top: 4px; }
  .lb-p-cinta { position: absolute; top: -6px; right: 12px; width: 9px; height: 46px; background: linear-gradient(90deg, #A8243F, #D4506B); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%); }
  .lb-ahora-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; } .lb-ahora-tx b { font: 600 1.05rem 'Lora', Georgia, serif; color: #5E3A4A; } .lb-ahora-tx small { color: #9A7E8A; font-size: .85rem; }
  .lb-barra { height: 8px; border-radius: 8px; background: #F1E2E7; overflow: hidden; margin-top: 6px; } .lb-barra i { display: block; height: 100%; border-radius: 8px; background: linear-gradient(90deg, #D9A0AE, #B08A3C); transition: width .6s; }
  .lb-fl { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 1.5px solid #E2C99A; background: #FFF8EC; color: #8E4A6E; font-size: 20px; cursor: pointer; }
  .lb-acc { display: flex; gap: 10px; margin-top: 12px; } .lb-leer { flex: 1; border: 0; border-radius: 16px; padding: 15px; background: linear-gradient(135deg, #8E4A6E, #B4618E); color: #fff; font: 600 1.02rem system-ui, sans-serif; cursor: pointer; box-shadow: 0 6px 14px rgba(142,74,110,.3); }
  .lb-chico { width: 54px; border: 1.5px solid #EAD7B5; border-radius: 16px; background: #FFF8EC; color: #8E4A6E; font-size: 22px; cursor: pointer; }
  .lb-msg { font: 1rem/1.5 'Lora', Georgia, serif; margin: 12px 2px 0; color: #5E3A4A; } .lb-msg b { color: #A8243F; }
  .lb-pie { text-align: center; font: .9rem 'Lora', serif; color: #8E6A7A; margin-top: 14px; } .lb-pie b { color: #A8243F; }
  .lb-hoja { position: fixed; inset: 0; z-index: 9100; background: rgba(20,10,20,.5); display: flex; align-items: flex-end; justify-content: center; }
  .lb-h-caja { background: #FFFBF8; color: #4E3B49; width: 100%; max-width: 520px; border-radius: 24px 24px 0 0; padding: 18px 18px calc(18px + env(safe-area-inset-bottom)); box-shadow: 0 -8px 30px rgba(0,0,0,.25); }
  .lb-h-caja h3 { margin: 0 0 10px; text-align: center; font: 400 2rem 'Great Vibes', 'GV', cursive; color: #8B4789; }
  .lb-h-sub { text-align: center; color: #7A6370; margin: -4px 0 12px; font-size: .92rem; }
  .lb-h-caja label { display: block; font: 600 .75rem system-ui, sans-serif; letter-spacing: .5px; color: #9C7424; margin-top: 10px; text-transform: uppercase; }
  .lb-h-caja input { display: block; width: 100%; box-sizing: border-box; margin-top: 5px; border: 1.5px solid #EBCFDC; border-radius: 12px; padding: 11px 12px; font: 16px 'Lora', Georgia, serif; outline: 0; text-transform: none; letter-spacing: 0; color: #4E3B49; }
  .lb-2 { display: flex; gap: 10px; } .lb-2 label { flex: 1; }
  .lb-cols { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; } .lb-cols button { width: 30px; height: 40px; border-radius: 4px; border: 2px solid transparent; cursor: pointer; }
  .lb-cols button.on { border-color: #D9AE52; transform: translateY(-4px); }
  .lb-rap { display: flex; gap: 8px; justify-content: center; } .lb-rap button { border: 0; border-radius: 999px; padding: 9px 14px; background: #F8EEF2; color: #7A3E7E; font: 600 .95rem system-ui; cursor: pointer; }
  .lb-h-b { display: flex; gap: 10px; margin-top: 16px; } .lb-h-b button { flex: 1; border: 0; border-radius: 999px; padding: 13px; font: 600 .95rem system-ui, sans-serif; cursor: pointer; }
  .lb-h-b .no { background: #F3E6EC; color: #7A3E7E; } .lb-h-b .si { background: #7A3E7E; color: #fff; }
  .lb-lista { display: flex; flex-direction: column; gap: 8px; } .lb-lista button { border: 0; border-radius: 14px; padding: 13px; background: #F8EEF2; color: #4E3B49; font: 500 1rem system-ui; cursor: pointer; text-align: left; }
  .lb-lista button.rojo { color: #B23A5A; }
  .lb-fiesta { text-align: center; font-size: 54px; animation: lbPone .5s ease; }`;
  document.head.appendChild(css);

  // la tarjeta aparece cada vez que se pinta «Mis hábitos»
  const orig = window.mostrarCalendarioHabitos;
  if (typeof orig === 'function') window.mostrarCalendarioHabitos = async function (...a) { const r = await orig.apply(this, a); try { await cargar(); tarjeta(); } catch (e) {} return r; };
  window.lbAbrir = abrir;
})();
