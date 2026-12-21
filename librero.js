// 📚 Mi librero (dentro de «Mis hábitos»): sus libros de lado como en un estante de verdad, el que está leyendo de frente
// con su cintita, flechas para pasar de uno a otro, «Leí __ páginas», y abajo el estante de los que ya terminó.
// Se guarda en /api/seccion/librero. No se conecta con Kindle: ella agrega sus libros y anota en qué página va.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = [['#7A3E7E', '#5E2C62'], ['#C25F8E', '#9C4570'], ['#E8B7C8', '#CF93A9'], ['#D9AE52', '#B68B33'], ['#8FB8A6', '#6E9886'], ['#9AA9D6', '#7686B9'], ['#F2C9A6', '#D9A67E'], ['#4E3B49', '#36283A'], ['#F6E7D6', '#DCC6AE']];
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
  function lomo(l, i) {
    const [c1, c2] = COL[l.c % COL.length], claro = [2, 6, 8].includes(l.c % COL.length);
    const h = 150 + ((l.p || 250) % 7) * 7, w = 30 + Math.min(14, Math.round((l.p || 250) / 60));
    return `<button type="button" class="lb-lomo" data-id="${l.id}" style="height:${h}px;width:${w}px;background:linear-gradient(90deg,${c1},${c2} 55%,${c1});color:${claro ? '#4E3B49' : '#FFF3E4'}" title="${esc(l.t)}">
      <i class="lb-banda" style="top:10px"></i><i class="lb-banda" style="bottom:12px"></i><span>${esc(l.t)}</span></button>`;
  }
  function portada(l) {
    const [c1, c2] = COL[l.c % COL.length], claro = [2, 6, 8].includes(l.c % COL.length);
    const pct = l.p ? Math.min(100, Math.round((l.pag || 0) / l.p * 100)) : 0;
    return `<div class="lb-portada" style="background:linear-gradient(135deg,${c1},${c2});color:${claro ? '#4E3B49' : '#FFF3E4'}">
      <div class="lb-p-tit">${esc(l.t)}</div>${l.a ? `<div class="lb-p-aut">${esc(l.a)}</div>` : ''}
      <div class="lb-p-flor">${['🌸', '🌷', '🌹', '🌿', '🌼', '🪷'][l.c % 6]}</div>
      <i class="lb-cinta" style="height:${70 + pct * 1.6}px"></i><i class="lb-hojas"></i></div>`;
  }
  function pintar() {
    const v = $('lbVista'); if (!v) return;
    const l = actual(), resto = leyendo().filter(x => x !== l), fin = terminados();
    const anio = new Date().getFullYear(), finAnio = fin.filter(x => (x.fin || '').startsWith(String(anio)));
    v.querySelector('.lb-cuerpo').innerHTML = `
      <div class="lb-mueble">
        <div class="lb-fila">
          ${l ? `<div class="lb-frente">${leyendo().length > 1 ? '<button type="button" class="lb-fl" data-fl="-1" aria-label="Libro anterior">‹</button>' : ''}${portada(l)}${leyendo().length > 1 ? '<button type="button" class="lb-fl der" data-fl="1" aria-label="Libro siguiente">›</button>' : ''}</div>` : ''}
          ${resto.map(lomo).join('')}
          <button type="button" class="lb-mas" data-acc="nuevo" aria-label="Agregar libro">＋</button>
        </div><div class="lb-tabla"></div>
        <div class="lb-fila baja">${fin.length ? fin.slice(-9).map(lomo).join('') : '<span class="lb-vacio">Aquí van los libros que termines ✨</span>'}<span class="lb-corona">👑</span></div><div class="lb-tabla"></div>
        ${l ? `<div class="lb-acc"><button type="button" class="lb-leer" data-acc="leer">📖 Leí unas páginas</button><button type="button" class="lb-chico" data-acc="opc">⋯</button></div>` : '<div class="lb-acc"><button type="button" class="lb-leer" data-acc="nuevo">＋ Agregar mi libro</button></div>'}
        <p class="lb-msg">${mensaje(l)}</p>
      </div>
      <p class="lb-pie">${finAnio.length ? `Este año terminaste <b>${finAnio.length}</b> ${finAnio.length === 1 ? 'libro' : 'libros'}. 📚` : 'Toca un libro del estante para ponerlo de frente.'}</p>`;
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

  async function abrir() {
    await cargar();
    let v = $('lbVista');
    if (!v) {
      v = document.createElement('div'); v.id = 'lbVista';
      v.innerHTML = `<div class="lb-cab"><button type="button" class="lb-x" aria-label="Cerrar">‹</button><h2>Mi librero</h2><span></span></div><div class="lb-cuerpo"></div>`;
      document.body.appendChild(v);
      v.addEventListener('click', e => {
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
  #lbVista { position: fixed; inset: 0; z-index: 9000; background: linear-gradient(180deg, #2E1E33, #3E2540); overflow: auto; color: #FFF3E4; animation: lbEntra .3s ease; }
  @keyframes lbEntra { from { opacity: 0; } }
  .lb-cab { display: flex; align-items: center; padding: calc(12px + env(safe-area-inset-top)) 14px 8px; }
  .lb-cab h2 { flex: 1; text-align: center; margin: 0; font: 400 2.2rem 'Great Vibes', 'GV', cursive; color: #F3D9A0; } .lb-cab span { width: 40px; }
  .lb-x { width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(255,255,255,.12); color: #fff; font-size: 1.6rem; cursor: pointer; }
  .lb-cuerpo { max-width: 560px; margin: 0 auto; padding: 6px 14px calc(30px + env(safe-area-inset-bottom)); }
  .lb-mueble { border-radius: 22px; padding: 26px 16px 22px; background: radial-gradient(ellipse at 30% 0%, #9A6B54, #6B4636 55%, #4B2F27); box-shadow: inset 0 0 40px rgba(0,0,0,.35), 0 14px 34px rgba(0,0,0,.35); }
  .lb-fila { display: flex; align-items: flex-end; gap: 5px; min-height: 230px; padding: 0 10px; overflow-x: auto; scrollbar-width: none; }
  .lb-fila.baja { min-height: 200px; margin-top: 26px; position: relative; }
  .lb-tabla { height: 14px; margin: 0 -4px; border-radius: 4px; background: linear-gradient(180deg, #C09070, #8E6148); box-shadow: 0 6px 10px rgba(0,0,0,.35); }
  .lb-lomo { position: relative; flex: none; border: 0; border-radius: 3px 3px 1px 1px; cursor: pointer; box-shadow: inset -3px 0 6px rgba(0,0,0,.18), 1px 0 0 rgba(0,0,0,.15); padding: 0; transition: transform .2s; }
  .lb-lomo:hover { transform: translateY(-6px); }
  .lb-lomo span { position: absolute; inset: 26px 0 30px; writing-mode: vertical-rl; display: flex; align-items: center; justify-content: center; font: 600 13px 'Lora', Georgia, serif; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; letter-spacing: .3px; }
  .lb-banda { position: absolute; left: 0; right: 0; height: 4px; background: rgba(243, 217, 160, .75); box-shadow: 0 5px 0 rgba(243,217,160,.4); }
  .lb-frente { position: relative; flex: none; margin-right: 10px; }
  .lb-portada { position: relative; width: 140px; height: 205px; border-radius: 4px 10px 10px 4px; padding: 16px 14px; box-sizing: border-box; cursor: pointer;
    box-shadow: inset 8px 0 10px -6px rgba(0,0,0,.35), 6px 8px 18px rgba(0,0,0,.4); animation: lbPone .35s cubic-bezier(.2,.8,.3,1.2); transition: transform .18s, opacity .18s; }
  .lb-portada.sale-izq { transform: translateX(-40px) rotate(-6deg); opacity: 0; } .lb-portada.sale-der { transform: translateX(40px) rotate(6deg); opacity: 0; }
  @keyframes lbPone { from { transform: translateY(20px) scale(.9); opacity: 0; } }
  .lb-p-tit { font: 600 17px/1.2 'Lora', Georgia, serif; } .lb-p-aut { font: 12px 'Lora', serif; opacity: .85; margin-top: 6px; }
  .lb-p-flor { position: absolute; bottom: 18px; left: 0; right: 0; text-align: center; font-size: 46px; filter: drop-shadow(0 3px 4px rgba(0,0,0,.2)); }
  .lb-cinta { position: absolute; top: -6px; right: 16px; width: 14px; background: #C8435E; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 88%, 0 100%); transition: height .5s; }
  .lb-hojas { position: absolute; top: 4px; bottom: 4px; right: -6px; width: 6px; border-radius: 0 3px 3px 0; background: repeating-linear-gradient(180deg, #F7F1E8 0 2px, #E5DCCD 2px 3px); }
  .lb-fl { position: absolute; top: 50%; transform: translateY(-50%); left: -18px; z-index: 2; width: 34px; height: 34px; border-radius: 50%; border: 0; background: rgba(255,243,228,.92); color: #7A3E7E; font-size: 22px; cursor: pointer; box-shadow: 0 3px 8px rgba(0,0,0,.3); }
  .lb-fl.der { left: auto; right: -24px; }
  .lb-mas { flex: none; width: 34px; height: 120px; border: 2px dashed rgba(255,243,228,.45); border-radius: 6px; background: transparent; color: #FFF3E4; font-size: 22px; cursor: pointer; margin-left: 6px; }
  .lb-vacio { align-self: center; font: italic 14px 'Lora', serif; color: rgba(255,243,228,.7); padding: 0 8px; }
  .lb-corona { margin-left: auto; font-size: 46px; filter: drop-shadow(0 4px 6px rgba(0,0,0,.35)); }
  .lb-acc { display: flex; gap: 10px; margin-top: 26px; } .lb-leer { flex: 1; border: 0; border-radius: 18px; padding: 16px; background: #F3D9A0; color: #3E2540; font: 600 1.05rem system-ui, sans-serif; cursor: pointer; }
  .lb-chico { width: 56px; border: 0; border-radius: 18px; background: rgba(255,243,228,.15); color: #FFF3E4; font-size: 22px; cursor: pointer; }
  .lb-msg { font: 1.05rem/1.5 'Lora', Georgia, serif; margin: 18px 4px 0; } .lb-msg b { color: #F3D9A0; }
  .lb-pie { text-align: center; font: .9rem 'Lora', serif; color: rgba(255,243,228,.75); margin-top: 16px; } .lb-pie b { color: #F3D9A0; }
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
