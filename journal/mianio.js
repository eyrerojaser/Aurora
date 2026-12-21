/* ✨ «Mi 2027» — su año en resumen, como historias: lo que escribió, cómo se sintió, su mes más bonito,
   sus momentos, sus citas consigo misma, su pasaporte, sus fotos y una tarjeta para compartir.
   Todo se calcula en su aparato; la tarjeta para compartir solo lleva números bonitos, nada de lo que escribió.
   Se abre desde el 1 de diciembre de 2027 (botón en «Más» y en la página «Mi 2027 en resumen»).
   Para verlo antes: /journal/?mianio=1 (con sus datos) o /journal/?mianio=demo (con datos de ejemplo). */
(() => {
  'use strict';
  const DESDE = new Date(2027, 11, 1).getTime();
  const qs = new URLSearchParams(location.search).get('mianio');
  const disponible = () => Date.now() >= DESDE || !!qs;
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const ANIMOS = [['Radiante', '#F7C948', '☀️'], ['Bien', '#F49AC1', '😊'], ['Normal', '#CDB8EC', '🙂'], ['Bajita', '#9EC9E8', '🌧️'], ['Ansiosa', '#A9D8C0', '🌀']];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = n => n.toLocaleString('es-MX');
  const nada = /:(capa|fondo|sellada|abierta|avisada)$/;

  function datos() {
    const E = window.EJ, KV = E.KV, P = E.P, SEM = E.SEMANAS || [];
    const val = (k, d = '') => (k in KV ? KV[k] : d);
    const pert = P.find(p => p.tipo === 'pertenece');
    const nombre = pert ? String(val(pert.id + ':nombre')).trim() : '';
    const palabra = pert ? String(val(pert.id + ':palabra')).trim() : '';
    let palabras = 0;
    Object.keys(KV).forEach(k => { const v = KV[k]; if (typeof v !== 'string' || nada.test(k) || /^f[a-z0-9]{8,}$/.test(v)) return; const w = v.trim().split(/\s+/).filter(x => /\p{L}/u.test(x)); palabras += w.length; });
    const caras = [0, 0, 0, 0, 0], felizMes = Array(12).fill(0), escritosMes = Array(12).fill(0);
    let dias = 0, momentos = 0, primero = null, ultimo = null;
    SEM.forEach(s => { for (let i = 0; i < 7; i++) {
      const d = new Date(s.lunes); d.setDate(d.getDate() + i); if (d.getFullYear() !== 2027) continue;
      const kd = 'sem-' + s.n + ':d' + i, t = String(val(kd + 't')).trim(), a = val(kd + 'a', -1);
      if (t) { dias++; escritosMes[d.getMonth()]++; if (!primero) primero = { d, t }; ultimo = { d, t }; }
      if (a >= 0 && a <= 4) { caras[a]++; if (a <= 1) felizMes[d.getMonth()]++; }
      if (val(kd + 'm')) momentos++;
    } });
    let citas = 0; P.filter(p => p.tipo === 'experiencia').forEach(p => { if (String(val(p.id + ':fecha')).trim() || [0, 1, 2, 3, 4, 5].some(k => val(p.id + ':p' + k))) citas++; });
    const pas = P.find(p => p.tipo === 'pasaporte'); const totalSellos = (window.JD && JD.SELLOS || []).length;
    let sellos = 0; if (pas) for (let k = 0; k < totalSellos; k++) if (val(pas.id + ':s' + k)) sellos++;
    const fotos = [];
    Object.keys(KV).forEach(k => { const v = KV[k];
      if (/:capa$/.test(k) && Array.isArray(v)) v.forEach(it => { if (it.t === 'f' && it.n) fotos.push(it.n); });
      else if (typeof v === 'string' && /^f[a-z0-9]{8,}$/.test(v)) fotos.push(v); });
    const totalCaras = caras.reduce((a, b) => a + b, 0);
    const masFrec = totalCaras ? caras.indexOf(Math.max(...caras)) : -1;
    const mesFeliz = felizMes.some(x => x) ? felizMes.indexOf(Math.max(...felizMes)) : (escritosMes.some(x => x) ? escritosMes.indexOf(Math.max(...escritosMes)) : -1);
    return { nombre, palabra, palabras, dias, caras, totalCaras, masFrec, mesFeliz, momentos, citas, sellos, totalSellos, fotos: [...new Set(fotos)], primero, ultimo };
  }
  function demo() {
    const d = (m, dd) => new Date(2027, m, dd);
    return { nombre: 'María', palabra: 'Florecer', palabras: 23480, dias: 214, caras: [64, 102, 58, 21, 9], totalCaras: 254, masFrec: 1, mesFeliz: 4, momentos: 52, citas: 9, sellos: 17, totalSellos: 24, fotos: [],
      primero: { d: d(0, 1), t: 'Empiezo este año con miedo, pero también con muchas ganas de cuidarme más.' }, ultimo: { d: d(11, 20), t: 'Hoy me miré al espejo y me caí bien. Este año aprendí a ser mi casa.' } };
  }

  async function abrir() {
    const D = qs === 'demo' ? demo() : datos();
    const E = window.EJ;
    const fotosURL = (await Promise.all(D.fotos.slice(-30).filter((_, i, a) => a.length <= 6 || i % Math.ceil(a.length / 6) === 0).slice(0, 6).map(id => E.fotoURL ? E.fotoURL(id) : ''))).filter(Boolean);
    const hola = D.nombre ? `, ${esc(D.nombre)}` : '';
    const S = [];
    S.push({ bg: 'linear-gradient(160deg,#4E2A52,#7A3E7E 60%,#B4618E)', h: `<div class="ma-sup">Tu año en resumen</div><div class="ma-gv">Mi 2027</div><div class="ma-tx">Mira todo lo que viviste${hola}. 💗</div><div class="ma-toca">Toca para seguir ›</div>` });
    S.push({ bg: 'linear-gradient(160deg,#F9E3EA,#F3C6D6)', osc: 1, h: `<div class="ma-sup">Lo que escribiste</div><div class="ma-big">${num(D.dias)}</div><div class="ma-tx">días en los que te sentaste a escribirte</div>
      <div class="ma-big chico">${num(D.palabras)}</div><div class="ma-tx">palabras. ${D.palabras > 15000 ? 'Eso es un libro entero sobre ti.' : D.palabras > 3000 ? 'Un cuaderno lleno de ti.' : 'Cada una cuenta.'}</div>` });
    if (D.totalCaras) S.push({ bg: 'linear-gradient(160deg,#FFF4D6,#F7DFA0)', osc: 1, h: `<div class="ma-sup">Cómo te sentiste</div><div class="ma-emo">${ANIMOS[D.masFrec][2]}</div><div class="ma-tx">Lo que más sentiste este año fue<br><b>${ANIMOS[D.masFrec][0]}</b></div>
      <div class="ma-barras">${D.caras.map((c, i) => `<div><span style="width:${Math.max(3, c / D.totalCaras * 100)}%;background:${ANIMOS[i][1]}"></span><b>${ANIMOS[i][0]}</b><i>${c}</i></div>`).join('')}</div>
      <div class="ma-tx chico">Te sentiste <b>radiante ${D.caras[0]} ${D.caras[0] === 1 ? 'día' : 'días'}</b>. Y los días bajitos también fueron parte de tu florecer.</div>` });
    if (D.mesFeliz >= 0) S.push({ bg: 'linear-gradient(160deg,#7A3E7E,#C25F8E)', h: `<div class="ma-sup">Tu mes más bonito</div><div class="ma-gv">${MESES[D.mesFeliz].charAt(0).toUpperCase() + MESES[D.mesFeliz].slice(1)}</div><div class="ma-tx">Fue el mes en el que más sonreíste en tus páginas. 🌸</div>` });
    S.push({ bg: 'linear-gradient(160deg,#E6F4EC,#BFE3CE)', osc: 1, h: `<div class="ma-sup">Tiempo para ti</div>
      <div class="ma-fila"><div><div class="ma-big chico">${D.momentos}</div><div class="ma-tx chico">momentos para ti</div></div><div><div class="ma-big chico">${D.citas}</div><div class="ma-tx chico">citas contigo</div></div></div>
      ${D.totalSellos ? `<div class="ma-big chico">${D.sellos}<small> / ${D.totalSellos}</small></div><div class="ma-tx chico">sellos en tu pasaporte de autocuidado</div>` : ''}
      <div class="ma-tx">Te elegiste muchas veces. Eso se nota. 💚</div>` });
    if (fotosURL.length) S.push({ bg: 'linear-gradient(160deg,#FBEFF3,#F4D3DF)', osc: 1, h: `<div class="ma-sup">Tus momentos en fotos</div><div class="ma-fotos">${fotosURL.map((u, i) => `<img src="${u}" style="transform:rotate(${[-6, 4, -3, 7, -5, 3][i]}deg)">`).join('')}</div><div class="ma-tx">${D.fotos.length} ${D.fotos.length === 1 ? 'foto' : 'fotos'} guardadas en tu journal 📸</div>` });
    if (D.primero && D.ultimo && D.primero.d.getTime() !== D.ultimo.d.getTime()) S.push({ bg: 'linear-gradient(160deg,#FFFBF6,#F6E7D6)', osc: 1, h: `<div class="ma-sup">Mira cuánto cambiaste</div>
      <div class="ma-papel"><b>${D.primero.d.getDate()} de ${MESES[D.primero.d.getMonth()]}</b>${esc(D.primero.t.slice(0, 160))}${D.primero.t.length > 160 ? '…' : ''}</div><div class="ma-flecha">↓</div>
      <div class="ma-papel"><b>${D.ultimo.d.getDate()} de ${MESES[D.ultimo.d.getMonth()]}</b>${esc(D.ultimo.t.slice(0, 160))}${D.ultimo.t.length > 160 ? '…' : ''}</div>` });
    S.push({ bg: 'linear-gradient(160deg,#4E2A52,#7A3E7E 60%,#B4618E)', fin: 1, h: `<div class="ma-sup">Mi 2027</div><div class="ma-gv" style="font-size:52px">${D.palabra ? esc(D.palabra) : 'Florecí'}</div>
      <div class="ma-tx">${num(D.dias)} días escritos · ${D.momentos} momentos para mí · ${D.citas} citas conmigo</div>
      <div class="ma-tx chico" style="margin-top:22px">Gracias por elegirte este año. 👑<br>Nos vemos en 2028.</div>
      <div class="ma-btns"><button data-ma="compartir">📲 Compartir mi tarjeta</button><button data-ma="cerrar" class="sec">Cerrar</button></div>` });

    const v = document.createElement('div'); v.id = 'mianio';
    v.innerHTML = `<div class="ma-barra">${S.map(() => '<i><b></b></i>').join('')}</div><button class="ma-x" data-ma="cerrar">×</button><div class="ma-hoja"></div>`;
    document.body.appendChild(v);
    let i = -1, t = null;
    const ir = n => {
      if (n < 0) n = 0; if (n >= S.length) return;
      i = n; const s = S[i], h = v.querySelector('.ma-hoja');
      h.className = 'ma-hoja' + (s.osc ? ' osc' : ''); v.classList.toggle('osc', !!s.osc); h.style.background = s.bg; h.innerHTML = `<div class="ma-in">${s.h}</div>`;
      v.querySelectorAll('.ma-barra i').forEach((b, k) => b.className = k < i ? 'ya' : k === i ? 'aqui' : '');
      clearTimeout(t); if (!s.fin) t = setTimeout(() => ir(i + 1), 7000);
    };
    v.addEventListener('click', e => {
      const a = e.target.closest('[data-ma]');
      if (a) { if (a.dataset.ma === 'cerrar') { clearTimeout(t); v.remove(); } else compartir(D); return; }
      const r = v.getBoundingClientRect(); ir(e.clientX < r.left + r.width * 0.3 ? i - 1 : i + 1);
    });
    ir(0);
  }

  // 🖼️ la tarjeta para compartir (solo números bonitos)
  async function compartir(D) {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#4E2A52'); g.addColorStop(.6, '#7A3E7E'); g.addColorStop(1, '#B4618E');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.strokeStyle = 'rgba(243,217,160,.75)'; c.lineWidth = 4; c.strokeRect(60, 60, 960, 1800); c.lineWidth = 1.5; c.strokeRect(78, 78, 924, 1764);
    try { await document.fonts.load('80px GV'); await document.fonts.load('40px Lora'); await document.fonts.load('30px Pop'); } catch (e) {}
    c.textAlign = 'center';
    c.fillStyle = '#F3D9A0'; c.font = '600 34px Pop, sans-serif'; c.fillText('MI AÑO EN RESUMEN', 540, 250);
    c.fillStyle = '#FFF3E4'; c.font = '170px GV, cursive'; c.fillText('Mi 2027', 540, 450);
    if (D.palabra) { c.font = 'italic 50px Lora, serif'; c.fillStyle = '#F3D9A0'; c.fillText('«' + D.palabra + '»', 540, 560); }
    const filas = [[num(D.dias), 'días escritos'], [num(D.palabras), 'palabras para mí'], [String(D.momentos), 'momentos para mí'], [String(D.citas), 'citas conmigo']];
    if (D.masFrec >= 0) filas.push([ANIMOS[D.masFrec][2], 'me sentí ' + ANIMOS[D.masFrec][0].toLowerCase()]);
    filas.forEach(([n, t], k) => { const y = 740 + k * 200; c.fillStyle = '#FFF3E4'; c.font = '600 96px Lora, serif'; c.fillText(n, 540, y); c.fillStyle = 'rgba(255,243,228,.82)'; c.font = '40px Lora, serif'; c.fillText(t, 540, y + 58); });
    c.fillStyle = '#F3D9A0'; c.font = '64px GV, cursive'; c.fillText('Nació la Reina', 540, 1760);
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
    const f = new File([blob], 'mi-2027.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Mi 2027' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mi-2027.png'; a.click();
  }

  const css = document.createElement('style');
  css.textContent = `
  #mianio { position: fixed; inset: 0; z-index: 400; background: #2A1530; display: flex; align-items: center; justify-content: center; }
  #mianio .ma-hoja { position: relative; width: min(460px, 100%); height: min(100%, 860px); display: flex; align-items: center; justify-content: center; text-align: center; color: #FFF3E4; overflow: hidden; transition: background .4s; }
  #mianio .ma-hoja.osc { color: #4E2A52; }
  #mianio .ma-in { padding: 70px 30px 40px; width: 100%; animation: maEntra .5s ease; }
  @keyframes maEntra { from { opacity: 0; transform: translateY(14px); } }
  #mianio .ma-barra { position: absolute; top: calc(10px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: min(440px, 94%); display: flex; gap: 4px; z-index: 2; }
  #mianio .ma-barra i { flex: 1; height: 3px; border-radius: 3px; background: rgba(255,255,255,.35); overflow: hidden; }
  #mianio .ma-barra i b { display: block; height: 100%; width: 0; background: #fff; }
  #mianio .ma-barra i.ya b { width: 100%; } #mianio .ma-barra i.aqui b { animation: maBarra 7s linear forwards; }
  @keyframes maBarra { to { width: 100%; } }
  #mianio .ma-x { position: absolute; top: calc(22px + env(safe-area-inset-top)); right: 14px; z-index: 3; width: 38px; height: 38px; border-radius: 50%; border: 0; background: rgba(255,255,255,.25); color: #fff; font-size: 22px; cursor: pointer; }
  #mianio.osc .ma-x { background: rgba(78,42,82,.14); color: #4E2A52; } #mianio.osc .ma-barra i { background: rgba(78,42,82,.18); } #mianio.osc .ma-barra i b { background: #7A3E7E; }
  .ma-sup { font: 600 12px 'Pop', sans-serif; letter-spacing: 3px; text-transform: uppercase; opacity: .85; margin-bottom: 10px; }
  .ma-gv { font-family: 'GV', cursive; font-size: 74px; line-height: 1.1; }
  .ma-big { font: 700 78px/1 'Lora', serif; margin: 18px 0 6px; } .ma-big.chico { font-size: 52px; margin-top: 22px; } .ma-big small { font-size: 26px; opacity: .7; }
  .ma-tx { font: 17px/1.55 'Lora', serif; max-width: 340px; margin: 0 auto; } .ma-tx.chico { font-size: 14.5px; margin-top: 14px; }
  .ma-toca { margin-top: 40px; font: 13px 'Pop', sans-serif; opacity: .7; }
  .ma-emo { font-size: 74px; margin: 6px 0 10px; }
  .ma-barras { margin: 22px auto 0; max-width: 320px; display: grid; gap: 8px; text-align: left; }
  .ma-barras div { position: relative; height: 28px; background: rgba(255,255,255,.55); border-radius: 8px; overflow: hidden; font: 12.5px 'Pop', sans-serif; }
  .ma-barras span { position: absolute; inset: 0 auto 0 0; border-radius: 8px; }
  .ma-barras b { position: relative; font-weight: 500; line-height: 28px; padding-left: 10px; } .ma-barras i { position: absolute; right: 10px; line-height: 28px; font-style: normal; }
  .ma-fila { display: flex; justify-content: center; gap: 40px; }
  .ma-fotos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 22px auto 20px; max-width: 340px; }
  .ma-fotos img { width: 100%; aspect-ratio: 1; object-fit: cover; background: #fff; padding: 5px 5px 16px; box-shadow: 0 4px 12px rgba(80,30,60,.2); }
  .ma-papel { background: #fff; border-radius: 6px; padding: 14px 16px; text-align: left; font: italic 14.5px/1.6 'Lora', serif; color: #4E3B49; box-shadow: 0 4px 14px rgba(122,62,126,.14); max-width: 340px; margin: 14px auto 0; }
  .ma-papel b { display: block; font: 500 11.5px 'Pop', sans-serif; color: #A0457A; margin-bottom: 4px; font-style: normal; }
  .ma-flecha { font-size: 24px; margin-top: 10px; color: #B4618E; }
  .ma-btns { display: flex; flex-direction: column; gap: 10px; margin: 34px auto 0; max-width: 300px; }
  .ma-btns button { border: 0; border-radius: 999px; padding: 14px; font: 500 15px 'Pop', sans-serif; cursor: pointer; background: #F3D9A0; color: #4E2A52; }
  .ma-btns button.sec { background: rgba(255,255,255,.2); color: #fff; }
  .ma-abrir { border: 0; background: linear-gradient(135deg, #7A3E7E, #B4618E); color: #fff; border-radius: 999px; padding: 11px 20px; font: 500 14px 'Pop', sans-serif; cursor: pointer; box-shadow: 0 4px 12px rgba(122,62,126,.3); }`;
  document.head.appendChild(css);

  window.EF_MIANIO = { abrir, disponible };
  const arrancar = () => {
    if (!disponible()) return;
    const cerrar = document.getElementById('mm-cerrar');
    if (cerrar && !document.getElementById('mm-mianio')) { const b = document.createElement('button'); b.id = 'mm-mianio'; b.textContent = '✨ Ver mi año en resumen'; b.onclick = () => { document.getElementById('menu-mas').classList.add('oculto'); abrir(); }; cerrar.parentNode.insertBefore(b, cerrar.previousElementSibling && cerrar.previousElementSibling.classList.contains('mm-mesa') ? cerrar.previousElementSibling : cerrar); }
    if (qs) setTimeout(abrir, 1500);
    else { try { if (!localStorage.getItem('ej-mianio-avisado')) { localStorage.setItem('ej-mianio-avisado', '1'); setTimeout(() => { if (confirm('✨ Tu año en resumen está listo. ¿Quieres verlo?')) abrir(); }, 4000); } } catch (e) {} }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else setTimeout(arrancar, 0);
  document.addEventListener('click', e => { if (e.target.closest('[data-mianio]')) abrir(); });
})();
