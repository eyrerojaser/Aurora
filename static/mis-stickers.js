/* Nació la Reina · «Mis stickers»
   Cada quien sube sus propios stickers (PNG, WEBP, JPG o un ZIP con muchos) y los tiene en el Journal,
   en Mi Diario y en el diario de la app. Se guardan en este aparato (IndexedDB «ef-mis-stickers»), que es
   el mismo para las tres porque viven en el mismo sitio. Una hoja con muchos stickers en PNG transparente
   se puede separar sola en stickers sueltos. */
window.MIS_STK = (() => {
  const MAX_LADO = 520;
  let _db = null;
  const db = () => _db || (_db = new Promise((ok, no) => {
    const r = indexedDB.open('ef-mis-stickers', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('stk', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const tx = async (modo, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('stk', modo), r = fn(t.objectStore('stk')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
  const URLS = {};
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  async function listar() { return ((await tx('readonly', s => s.getAll()).catch(() => [])) || []).sort((a, b) => b.ts - a.ts); }
  async function uno(id) { return await tx('readonly', s => s.get(id)).catch(() => null); }
  async function url(id) {
    if (URLS[id]) return URLS[id];
    const s = await uno(id); if (!s) return '';
    return (URLS[id] = URL.createObjectURL(s.blob));
  }
  const leer = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(''); f.readAsDataURL(b); });
  async function dataURL(id) { const s = await uno(id); return s ? await leer(s.blob) : ''; }
  async function quitar(id) { await tx('readwrite', s => s.delete(id)); if (URLS[id]) { URL.revokeObjectURL(URLS[id]); delete URLS[id]; } }

  // ---------- imágenes ----------
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  async function aBlob(c) {
    let b = await new Promise(r => c.toBlob(r, 'image/webp', .88));
    if (!b || b.type !== 'image/webp') b = await new Promise(r => c.toBlob(r, 'image/png'));   // Safari viejo no hace webp
    return b;
  }
  // recorta lo transparente de los bordes y lo deja de un tamaño liviano
  async function preparar(fuente, sx = 0, sy = 0, sw = fuente.width, sh = fuente.height, mascara = null) {
    const k0 = Math.min(1, 900 / Math.max(sw, sh)), a = lienzo(sw * k0, sh * k0), g = a.getContext('2d', { willReadFrequently: true });
    g.drawImage(fuente, sx, sy, sw, sh, 0, 0, a.width, a.height);
    if (mascara) {   // solo lo que es de este sticker: nada de pedacitos de los vecinos
      g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true;
      g.drawImage(mascara, 0, 0, a.width, a.height); g.globalCompositeOperation = 'source-over';
    }
    const px = g.getImageData(0, 0, a.width, a.height).data;
    let x0 = a.width, y0 = a.height, x1 = -1, y1 = -1;
    for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (px[(y * a.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;   // toda transparente
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, k = Math.min(1, MAX_LADO / Math.max(cw, ch)), c = lienzo(cw * k, ch * k);
    c.getContext('2d').drawImage(a, x0, y0, cw, ch, 0, 0, c.width, c.height);
    return { blob: await aBlob(c), ar: +(c.width / c.height).toFixed(3) };
  }
  // busca los stickers sueltos dentro de una hoja transparente (manchas separadas, aunque estén muy pegaditas)
  function buscarPiezas(bmp) {
    const W = Math.min(900, bmp.width), k = W / bmp.width, H = Math.max(1, Math.round(bmp.height * k)), N = W * H;
    const c = lienzo(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(N);
    let transp = 0;
    for (let i = 0; i < N; i++) { const al = d[i * 4 + 3]; if (al > 24) m[i] = 1; else if (al < 8) transp++; }
    if (transp < N * .08) return [];   // sin transparencia: es una sola imagen
    const lab = new Int32Array(N), cola = new Int32Array(N), comps = [];
    for (let i = 0; i < N; i++) {
      if (!m[i] || lab[i]) continue;
      const id = comps.length + 1; let a = 0, b = 0, x0 = W, y0 = H, x1 = 0, y1 = 0, area = 0; cola[b++] = i; lab[i] = id;
      while (a < b) {
        const p = cola[a++], x = p % W, y = (p / W) | 0; area++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && m[p - 1] && !lab[p - 1]) { lab[p - 1] = id; cola[b++] = p - 1; }
        if (x < W - 1 && m[p + 1] && !lab[p + 1]) { lab[p + 1] = id; cola[b++] = p + 1; }
        if (y > 0 && m[p - W] && !lab[p - W]) { lab[p - W] = id; cola[b++] = p - W; }
        if (y < H - 1 && m[p + W] && !lab[p + W]) { lab[p + W] = id; cola[b++] = p + W; }
      }
      comps.push({ id, x0, y0, x1, y1, area, de: id });
    }
    if (!comps.length) return [];
    const maxA = Math.max(...comps.map(q => q.area)), grandes = comps.filter(q => q.area >= Math.max(maxA * .02, N * .0008));
    const cerca = Math.max(6, W * .035);
    for (const q of comps) {   // los pedacitos (letras, puntitos) se juntan con el sticker que tienen al lado
      if (grandes.includes(q)) continue;
      let mejor = null, dm = Infinity;
      for (const G of grandes) {
        const dx = Math.max(0, G.x0 - q.x1, q.x0 - G.x1), dy = Math.max(0, G.y0 - q.y1, q.y0 - G.y1), dd = Math.hypot(dx, dy);
        if (dd < dm) { dm = dd; mejor = G; }
      }
      if (mejor && dm <= cerca) { q.de = mejor.id; mejor.x0 = Math.min(mejor.x0, q.x0); mejor.y0 = Math.min(mejor.y0, q.y0); mejor.x1 = Math.max(mejor.x1, q.x1); mejor.y1 = Math.max(mejor.y1, q.y1); }
      else q.de = 0;
    }
    const dueno = new Int32Array(comps.length + 1); comps.forEach(q => { dueno[q.id] = q.de; });
    const piezas = grandes.map(G => {
      const x0 = Math.max(0, G.x0 - 2), y0 = Math.max(0, G.y0 - 2), x1 = Math.min(W - 1, G.x1 + 2), y1 = Math.min(H - 1, G.y1 + 2);
      const mw = x1 - x0 + 1, mh = y1 - y0 + 1, mc = lienzo(mw, mh), mg = mc.getContext('2d'), md = mg.createImageData(mw, mh);
      for (let yy = 0; yy < mh; yy++) for (let xx = 0; xx < mw; xx++) { const l = lab[(y0 + yy) * W + x0 + xx]; if (l && dueno[l] === G.id) md.data[(yy * mw + xx) * 4 + 3] = 255; }
      mg.putImageData(md, 0, 0);
      return { x: x0 / k, y: y0 / k, w: Math.min(bmp.width - x0 / k, mw / k), h: Math.min(bmp.height - y0 / k, mh / k), mascara: mc };
    });
    piezas.sort((p, q) => Math.round(p.y / (bmp.height / 12)) - Math.round(q.y / (bmp.height / 12)) || p.x - q.x);
    return piezas;
  }

  // ---------- leer un ZIP (sin librerías) ----------
  async function leerZip(file) {
    const buf = new Uint8Array(await file.arrayBuffer()), v = new DataView(buf.buffer), salida = [];
    let e = -1; for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('zip');
    let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true);
    for (let k = 0; k < n && v.getUint32(p, true) === 0x02014b50; k++) {
      const met = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), ln = v.getUint16(p + 28, true), le = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      const nombre = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + ln)); p += 46 + ln + le + lc;
      if (!/\.(png|webp|jpe?g)$/i.test(nombre) || /(^|\/)(__MACOSX|\.)/.test(nombre)) continue;
      const ini = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), datos = buf.subarray(ini, ini + tam);
      let b;
      if (met === 0) b = new Blob([datos]);
      else if (met === 8 && window.DecompressionStream) b = await new Response(new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      else continue;
      salida.push(b);
      if (salida.length >= 400) break;
    }
    return salida;
  }

  // ---------- subir ----------
  async function guardarUno(r, nombreGrupo) {
    if (!r) return 0;
    await tx('readwrite', s => s.put({ id: nuevoId(), ts: Date.now() + Math.random(), ar: r.ar, blob: r.blob, grupo: nombreGrupo || '' }));
    return 1;
  }
  async function procesar(files, avisar) {
    let n = 0, imgs = [];
    for (const f of files) {
      if (/\.zip$/i.test(f.name) || f.type === 'application/zip' || f.type === 'application/x-zip-compressed') {
        try { imgs.push(...await leerZip(f)); } catch (e) { avisar && avisar('No pude abrir ese ZIP'); }
      } else if (/^image\//.test(f.type) || /\.(png|webp|jpe?g)$/i.test(f.name)) imgs.push(f);
    }
    if (!imgs.length) return 0;
    for (let i = 0; i < imgs.length; i++) {
      avisar && imgs.length > 3 && avisar(`Guardando tus stickers… ${i + 1} de ${imgs.length}`);
      const bmp = await createImageBitmap(imgs[i]).catch(() => null); if (!bmp) continue;
      const piezas = imgs.length <= 3 ? buscarPiezas(bmp) : [];
      if (piezas.length >= 2 && confirm(`Esta imagen tiene ${piezas.length} stickers. ¿Los separo para que los uses sueltos?`)) {
        for (const q of piezas) n += await guardarUno(await preparar(bmp, q.x, q.y, q.w, q.h, q.mascara));
      } else n += await guardarUno(await preparar(bmp));
    }
    return n;
  }
  function subir(avisar) {
    return new Promise(ok => {
      // en iPhone el selector tiene que estar dentro de la página o nunca avisa que escogiste algo
      const i = document.createElement('input'); i.type = 'file'; i.multiple = true;
      i.accept = 'image/*,.zip,application/zip';
      i.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(i);
      i.addEventListener('change', async () => {
        const files = [...(i.files || [])]; i.remove();
        if (!files.length) { ok(0); return; }
        avisar && avisar('Guardando tus stickers…');
        const n = await procesar(files, avisar).catch(() => 0);
        if (!n && avisar) avisar('No pude leer ese archivo. Prueba con un PNG o un ZIP');
        ok(n);
      }, { once: true });
      i.click();
    });
  }

  // ---------- para las copias y el «pasar a otro aparato» ----------
  async function exportar() { const l = await listar(), out = []; for (const s of l) out.push({ id: s.id, ts: s.ts, ar: s.ar, data: await leer(s.blob) }); return out; }
  async function importarDatos(lista) {
    if (!Array.isArray(lista)) return;
    for (const s of lista) { try { const blob = await (await fetch(s.data)).blob(); await tx('readwrite', st => st.put({ id: s.id, ts: s.ts || Date.now(), ar: s.ar || 1, blob })); } catch (e) { } }
  }
  return { listar, url, dataURL, quitar, subir, procesar, exportar, importarDatos };
})();
