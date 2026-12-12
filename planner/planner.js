// Mi Planner de Autocuidado · Nació la Reina
// Inicio con sus 8 cuidados, rutinas con cajitas, plan semanal, citas con aviso y su progreso.
// Todo se guarda en el aparato de ella; los avisos de las citas los manda el servidor.
(() => {
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = {
    gota: '<path d="M12 3.5c3.4 4.4 5.8 7.6 5.8 10.6a5.8 5.8 0 0 1-11.6 0c0-3 2.4-6.2 5.8-10.6Z"/>',
    hoja: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
    libro: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5Z"/><path d="M12 6v13"/>',
    luna: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5Z"/>',
    corazon: '<path d="M12 19.5s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.2-7 9.6-7 9.6Z"/>',
    estrella: '<path d="M12 4l2.2 5 5.3.5-4 3.6 1.2 5.3L12 15.7 7.3 18.4l1.2-5.3-4-3.6 5.3-.5Z"/>',
    pesa: '<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>',
    taza: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    manzana: '<path d="M12 7.5c-1.5-1-5.5-1.3-6.5 2.5-1 3.6 1.3 9.5 4.3 9.5 1 0 1.3-.5 2.2-.5s1.2.5 2.2.5c3 0 5.3-5.9 4.3-9.5-1-3.8-5-3.5-6.5-2.5Z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
    pluma: '<path d="M4 20l3.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10Z"/><path d="M13.5 7.5l3 3"/>',
    flor: '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c-1.6-3.5 1.6-3.5 0-6.3M12 14.2c1.6 3.5-1.6 3.5 0 6.3M9.8 12c-3.5 1.6-3.5-1.6-6.3 0M14.2 12c3.5-1.6 3.5 1.6 6.3 0"/>',
    telefono: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    campana: '<path d="M6 16.5h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v4.5Z"/><path d="M10.5 19a1.5 1.5 0 0 0 3 0"/>',
    nota: '<path d="M6 3.5h8.5L18 7v13.5H6Z"/><path d="M14.5 3.5V7H18M9 11h6M9 14.5h6M9 18h4"/>',
    dinero: '<rect x="3.5" y="6.5" width="17" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
    bolsa: '<path d="M5.5 8h13l-1 12.5h-11Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    meta: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
    brillo: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z"/><path d="M18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5Z"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.2l2.5 2.5 5-5"/>',
    bajar: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    carpeta: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/>',
    rostro: '<path d="M12 3.5c-3.6 0-5.8 2.8-5.8 6.6 0 4.6 2.8 9.4 5.8 9.4s5.8-4.8 5.8-9.4c0-3.8-2.2-6.6-5.8-6.6Z"/><path d="M8 9.5c1.5-.2 2.8-1.3 3.4-3 1.2 1.9 3 2.8 4.6 3"/><path d="M10.2 15.2c1.1.8 2.5.8 3.6 0"/>',
    cabello: '<path d="M12 3c-4.4 0-7 3.3-7 8v9.5h3.2V12c0-2.3 1.4-4 3.8-4.6 2.4.6 3.8 2.3 3.8 4.6v8.5H19V11c0-4.7-2.6-8-7-8Z"/><path d="M9.2 14.5c.8 1 1.7 1.5 2.8 1.5s2-.5 2.8-1.5"/>',
    lunazz: '<path d="M17 15A7 7 0 0 1 8 6a7 7 0 1 0 9 9Z"/><path d="M15 4h3l-3 3h3M19.5 8.5h2l-2 2h2"/>',
    loto: '<path d="M12 18.5c-2.2-1.6-3.4-4-3.4-6.6 0-2.3 1.2-4.6 3.4-6.4 2.2 1.8 3.4 4.1 3.4 6.4 0 2.6-1.2 5-3.4 6.6Z"/><path d="M12 18.5c-3.9.3-7.3-1.4-8.8-5 2.2-.8 4.4-.6 6.2.6M12 18.5c3.9.3 7.3-1.4 8.8-5-2.2-.8-4.4-.6-6.2.6"/><path d="M5 19.8h14"/>',
    calcita: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8.5 14.5l2 2 4-4"/>',
    plan: '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 3.5h6v2.5H9Z"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
    casa: '<path d="M4 11 12 4.5 20 11v8.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1Z"/>',
    calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 13.5h2M14 13.5h2M8 17h2"/>',
    barras: '<path d="M5 20V12M10 20V6M15 20v-9M20 20V4"/>',
    persona: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>',
    foco: '<path d="M9 17.5h6M10 20.5h4M8.2 14.3A6 6 0 1 1 15.8 14.3c-.8.7-1.3 1.8-1.3 2.7H9.5c0-.9-.5-2-1.3-2.7Z"/>',
    atras: '<path d="M15 5 8 12l7 7"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    palomita: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bolsa: '<path d="M5.5 8h13l-1 12h-11Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    compartir: '<path d="M12 4v11M8 8l4-4 4 4"/><path d="M6 13v6h12v-6"/>',
    corona: '<path d="M4 17.5 5 8l4.5 4 2.5-6 2.5 6L19 8l1 9.5Z"/><path d="M4.5 20h15"/>',
  };

  const ic = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || IC.estrella}</svg>`;
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const DIAS_C = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const hoyYmd = () => ymd(new Date());
  function aviso(t) { const d = document.createElement('div'); d.className = 'aviso'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000); }
  const horaTexto = (h, m) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`;
  const ampm = h => h < 12 ? 'AM' : 'PM';

  // ---------- los 8 cuidados ----------
  const CATS = {
    facial: { t: 'Cuidado facial', ic: 'rostro', banda: true, tabs: [['manana', 'Rutina de mañana', ['Limpiar el rostro', 'Aplicar tónico', 'Sérum o tratamiento', 'Hidratar', 'Protector solar']], ['noche', 'Rutina de noche', ['Desmaquillarme', 'Limpiar el rostro', 'Sérum o tratamiento', 'Crema de noche', 'Contorno de ojos']]],
      tips: ['La constancia en tu rutina facial se refleja en la salud y luminosidad de tu piel.', 'El protector solar es el mejor antiedad: úsalo aunque esté nublado.', 'Lava tu rostro con agua tibia; el agua muy caliente reseca tu piel.', 'Cambia la funda de tu almohada cada semana: tu piel te lo agradece.'] },
    capilar: { t: 'Cuidado capilar', ic: 'cabello', banda: true, tabs: [['dia', 'Cada día', ['Desenredar con cuidado', 'Proteger del calor', 'Peinado suave, sin apretar']], ['lavado', 'Día de lavado', ['Champú suave en el cuero cabelludo', 'Acondicionador de medios a puntas', 'Mascarilla nutritiva', 'Aceite en las puntas']]],
      tips: ['Seca tu cabello con una toalla de microfibra o una camiseta de algodón para evitar el frizz.', 'El champú va en el cuero cabelludo; el acondicionador, de medios a puntas.', 'Dormir con una funda de satín cuida tu cabello mientras descansas.', 'Corta las puntas cada 2 o 3 meses para que crezca sano.'] },
    fisico: { t: 'Bienestar físico', ic: 'pesa', foto: 'cat-fisico', agua: true, tabs: [['dia', 'Mi día', ['Moverme 20 minutos', 'Estirarme', 'Comer una fruta', 'Caminar al aire libre']]],
      tips: ['Moverte 20 minutos al día ya cambia tu energía y tu ánimo.', 'Ten tu botella de agua a la vista: tomarás más sin darte cuenta.', 'Estírate al despertar: tu cuerpo te lo agradece todo el día.', 'Bailar en tu casa también cuenta como ejercicio.'] },
    descanso: { t: 'Descanso', ic: 'lunazz', foto: 'cat-descanso', tabs: [['noche', 'Mi noche', ['Apagar pantallas 30 minutos antes', 'Un té o respiración antes de dormir', 'Acostarme a la misma hora', 'Dormir 7 u 8 horas']]],
      tips: ['Tu cuerpo se repara mientras duermes: el descanso también es belleza.', 'Una habitación fresca y oscura te ayuda a dormir mejor.', 'Escribir lo que te preocupa antes de dormir libera tu mente.', 'Descansar no es perder el tiempo: es recargar tu energía.'] },
    tiempo: { t: 'Tiempo para mí', ic: 'loto', foto: 'cat-tiempo', tabs: [['dia', 'Para mí', ['Leer un ratito', 'Escuchar mi música', 'Un baño relajante', 'Hacer algo que me guste', 'Salir sin prisa']]],
      tips: ['Tu tiempo para ti no es un lujo: es una necesidad.', 'Aunque sean 10 minutos, regálate un momento solo tuyo cada día.', 'Pon en tu agenda una cita contigo, y respétala como cualquier otra.', 'Decir que no a otros a veces es decirte que sí a ti.'] },
    emocional: { t: 'Bienestar emocional', ic: 'corazon', foto: 'cat-emocional', tabs: [['dia', 'Mi corazón', ['Escribir cómo me siento', 'Agradecer 3 cosas', 'Respirar profundo 5 veces', 'Hablar con alguien que quiero', 'Decirme algo bonito']]],
      tips: ['Lo que sientes es válido; ponerle nombre te ayuda a soltarlo.', 'Agradecer cada día cambia la forma en que ves tu vida.', 'Respira: cuatro segundos adentro, cuatro afuera. Tu cuerpo se calma.', 'Rodéate de personas que te hagan sentir en paz.'] },
  };
  const ORDEN = ['facial', 'capilar', 'fisico', 'descanso', 'tiempo', 'emocional'];
  const LIBRES = ['facial', 'descanso'];   // en el adelanto, sin llave
  const PLAN_BASE = { 1: 'Cuidado facial y movimiento', 2: 'Cuidado capilar', 3: 'Alimentación consciente', 4: 'Tiempo para mí', 5: 'Belleza y arreglo personal', 6: 'Descanso y desconexión', 0: 'Planea tu semana' };
  const IDEAS_PLAN = ['Cuidado facial', 'Cuidado capilar', 'Mascarilla y spa en casa', 'Caminar al aire libre', 'Yoga o estiramientos', 'Alimentación consciente', 'Tiempo para mí', 'Uñas y arreglo personal', 'Leer un libro', 'Descanso y desconexión', 'Planea tu semana', 'Salir con mis amigas'];

  // ---------- datos ----------
  const CLAVE = 'ef-autocuidado';
  let S;
  try { S = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { S = null; }
  if (!S) {
    S = { nombre: '', pasos: {}, hecho: {}, agua: {}, plan: { ...PLAN_BASE }, planHecho: {}, citas: [], compras: {} };
    try {   // lo que ya tenía en la versión anterior del planner: sus citas
      const v = JSON.parse(localStorage.getItem('ef-planner') || 'null');
      if (v && v.citas) for (const f in v.citas) (v.citas[f] || []).forEach(c => S.citas.push({ ...c, fecha: f }));
      if (v && v.agua) S.agua = v.agua;
    } catch (e) { }
  }
  ORDEN.forEach(k => { S.pasos[k] = S.pasos[k] || {}; CATS[k].tabs.forEach(([tk, , base]) => { if (!S.pasos[k][tk]) S.pasos[k][tk] = base.map(t => ({ id: nuevoId(), t })); }); });
  S.compras = S.compras || {};
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { aviso('No se pudo guardar: tu teléfono está sin espacio'); } };
  guardar();
  const completo = () => !window.LLAVE || LLAVE.abierto;
  const nombre = () => (S.nombre || '').trim().split(' ')[0];

  // ---------- cálculos ----------
  const pasosDe = k => CATS[k].tabs.flatMap(([tk]) => S.pasos[k][tk]);
  const hechosDe = (k, f) => ((S.hecho[f] || {})[k] || []);
  function fraccion(k, f) {
    const todos = pasosDe(k); if (!todos.length) return 0;
    const h = new Set(hechosDe(k, f)); return todos.filter(p => h.has(p.id)).length / todos.length;
  }
  function semana() {   // de lunes a hoy
    const d = new Date(); const dow = (d.getDay() + 6) % 7; const out = [];
    for (let i = dow; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); out.push(ymd(x)); }
    return out;
  }
  const prom = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  function progreso() {
    const s = semana(), r = {};
    r.agua = prom(s.map(f => Math.min(1, ((S.agua || {})[f] || 0) / 8)));
    ORDEN.forEach(k => { r[k] = prom(s.map(f => fraccion(k, f))); });
    r.plan = prom(s.map(f => S.planHecho[f] ? 1 : 0));
    r.total = prom([r.agua, ...ORDEN.map(k => r[k])]);
    return r;
  }

  // ---------- navegación ----------
  let vistaActual = 'inicio';
  function ir(v, arg) {
    vistaActual = v;
    document.querySelectorAll('.menu button').forEach(b => b.classList.toggle('on', b.dataset.v === (v === 'cat' || v === 'citas' || v === 'compras' ? 'inicio' : v)));
    const m = $('vista'); m.className = ''; void m.offsetWidth; m.className = 'entra';
    ({ inicio: pintarInicio, cat: pintarCat, plan: pintarPlan, progreso: pintarProgreso, perfil: pintarPerfil, citas: pintarCitas, compras: pintarCompras })[v](arg);
    window.scrollTo(0, 0);
  }
  document.querySelector('.menu').onclick = e => { const b = e.target.closest('[data-v]'); if (b) ir(b.dataset.v); };
  const titulo = (t, sub, atras = true) => `<div class="titulo">${atras ? `<button type="button" class="atras" data-atras aria-label="Volver">${ic('atras')}</button>` : ''}<img class="flor" src="/planner/img/loto.webp" alt=""><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>`;
  $('vista').addEventListener('click', e => { if (e.target.closest('[data-atras]')) ir('inicio'); });

  // ---------- INICIO ----------
  function pintarInicio() {
    const f = hoyYmd(), n = nombre();
    const tiles = ORDEN.map(k => {
      const fr = fraccion(k, f), tx = fr >= 1 ? 'Listo' : fr > 0 ? Math.round(fr * 100) + '%' : '';
      return `<button type="button" class="tile${fr >= 1 ? ' completo' : ''}" data-cat="${k}">${tx ? `<span class="hoy">${tx}</span>` : ''}${ic(CATS[k].ic)}${CATS[k].t.replace(' ', '<br>')}</button>`;
    }).join('');
    $('vista').innerHTML = `
      <div class="hero"><img src="/planner/img/hero.webp" alt=""><div><h1>Mi Planner<br>de Autocuidado</h1><p>Tu espacio para cuidar de ti,<br>por dentro y por fuera.</p></div></div>
      ${n ? `<p class="saludo">Hola, ${esc(n)}. Hoy también te mereces cuidarte.</p>` : ''}
      <div class="tiles">${tiles}
        <button type="button" class="tile" data-ir="citas">${ic('calcita')}Citas<br>personales</button>
        <button type="button" class="tile" data-ir="plan">${ic('plan')}Plan semanal<br>de autocuidado</button>
        <button type="button" class="tile ancho" data-ir="compras">${pendientes() ? `<span class="hoy">${pendientes()} por comprar</span>` : ''}${ic('bolsa')}Lista de compras</button></div>`;
    $('vista').querySelectorAll('[data-cat]').forEach(b => b.onclick = () => ir('cat', b.dataset.cat));
    $('vista').querySelectorAll('[data-ir]').forEach(b => b.onclick = () => ir(b.dataset.ir));
  }

  // ---------- un cuidado ----------
  let tabActual = {};
  const VASO = '<svg viewBox="0 0 40 52" aria-hidden="true"><defs><clipPath id="cv"><path d="M5 4h30l-4 44H9z"/></clipPath></defs><g clip-path="url(#cv)"><rect class="agua-l" x="0" y="14" width="40" height="40"/><path class="ola" d="M0 14q5-3 10 0t10 0 10 0 10 0v6H0z"/></g><path d="M5 4h30l-4 44H9z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  function pintarCat(k) {
    const C = CATS[k], f = hoyYmd(), tk = tabActual[k] || C.tabs[0][0], pasos = S.pasos[k][tk], h = new Set(hechosDe(k, f));
    const n = Math.floor((deYmd(f) - new Date(deYmd(f).getFullYear(), 0, 0)) / 864e5), tip = C.tips[n % C.tips.length];
    const aguaN = (S.agua || {})[f] || 0;
    $('vista').innerHTML = `${titulo(C.t)}
      ${C.foto ? `<div class="foto"><img src="/planner/img/${C.foto}.webp" alt=""></div>` : `<div class="banda">${ic(C.ic)}<img src="/planner/img/loto.webp" alt=""></div>`}
      ${C.agua ? `<div class="tarjeta"><h3>${ic('gota')}Hidratación<span class="cuenta">${aguaN >= 8 ? '¡Lo lograste!' : `${aguaN} de 8 vasos`}</span></h3><div class="vasos" id="vasos">${Array.from({ length: 8 }, (_, i) => `<button type="button" class="vaso${i < aguaN ? ' lleno' : ''}" data-v="${i + 1}" aria-label="Vaso ${i + 1}">${VASO}</button>`).join('')}</div></div>` : ''}
      ${C.tabs.length > 1 ? `<div class="tabs">${C.tabs.map(([t, nom]) => `<button type="button" data-tab="${t}" class="${t === tk ? 'on' : ''}">${nom}</button>`).join('')}</div>` : ''}
      <div class="tarjeta"><div id="pasos">${pasos.map(p => `<div class="paso${h.has(p.id) ? ' ok' : ''}" data-p="${p.id}"><span class="caja">${h.has(p.id) ? ic('palomita') : ''}</span><span class="tx">${esc(p.t)}</span><button type="button" class="x" data-quitar="${p.id}" aria-label="Quitar este paso">×</button></div>`).join('') || '<p class="vacio">Agrega tu primer paso.</p>'}</div>
        <button type="button" class="agregar" id="bAgregar">${ic('mas')}Agregar paso</button>
        <form class="nuevo" id="fNuevo" hidden><input id="iNuevo" maxlength="60" placeholder="Escribe tu paso" autocomplete="off"><button type="submit">Agregar</button></form></div>
      <div class="tarjeta tip">${ic('foco')}<div><b>Tip de la Reina</b><p>${tip}</p></div></div>`;
    const libre = () => { if (completo() || LIBRES.includes(k)) return true; LLAVE.bloqueo(); return false; };
    $('vista').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tabActual[k] = b.dataset.tab; pintarCat(k); });
    $('pasos').onclick = e => {
      const q = e.target.closest('[data-quitar]');
      if (q) { if (!confirm('¿Quitar este paso de tu rutina?')) return; S.pasos[k][tk] = pasos.filter(p => p.id !== q.dataset.quitar); guardar(); pintarCat(k); return; }
      const el = e.target.closest('[data-p]'); if (!el || !libre()) return;
      const d = S.hecho[f] || (S.hecho[f] = {}), l = d[k] || (d[k] = []), i = l.indexOf(el.dataset.p);
      if (i >= 0) l.splice(i, 1); else { l.push(el.dataset.p); if (navigator.vibrate) navigator.vibrate(12); }
      guardar(); pintarCat(k);
      if (fraccion(k, f) >= 1 && i < 0) aviso('¡Completaste tu ' + C.t.toLowerCase() + ' de hoy!');
    };
    $('bAgregar').onclick = () => { $('bAgregar').hidden = true; $('fNuevo').hidden = false; $('iNuevo').focus(); };
    $('fNuevo').onsubmit = e => { e.preventDefault(); const t = $('iNuevo').value.trim(); if (!t) return; pasos.push({ id: nuevoId(), t }); guardar(); pintarCat(k); };
    if ($('vasos')) $('vasos').onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b || !libre()) return; S.agua = S.agua || {};
      const v = +b.dataset.v, cur = S.agua[f] || 0; S.agua[f] = v === cur ? v - 1 : v; guardar(); pintarCat(k);
      if (S.agua[f] === 8) aviso('¡Tus 8 vasos de hoy! Qué bien te cuidas');
    };
  }

  // ---------- MI PLAN ----------
  function pintarPlan() {
    const d = new Date(), dow = (d.getDay() + 6) % 7, lunes = new Date(d); lunes.setDate(d.getDate() - dow);
    const filas = Array.from({ length: 7 }, (_, i) => { const x = new Date(lunes); x.setDate(lunes.getDate() + i); return x; }).map(x => {
      const f = ymd(x), w = x.getDay(), ok = !!S.planHecho[f];
      return `<div class="dia${f === hoyYmd() ? ' hoy' : ''}${ok ? ' ok' : ''}"><span class="d">${DIAS_C[w]}</span><button type="button" class="t" data-editar="${w}">${esc(S.plan[w] || 'Toca para escribir')}</button><button type="button" class="caja" data-f="${f}" aria-label="Hecho">${ok ? ic('palomita') : ''}</button></div>`;
    }).join('');
    $('vista').innerHTML = `${titulo('Plan semanal<br>de autocuidado', 'Toca un día para cambiarlo.', false)}${filas}
      <button type="button" class="btn" id="bGuardarPlan" style="margin-top:18px">${ic('loto')}Guardar mi plan</button>
      <div class="seccion">Mis citas<button type="button" class="mini" id="bCitas">Ver todas</button></div><div id="proxCitas"></div>`;
    $('vista').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const f = b.dataset.f; if (S.planHecho[f]) delete S.planHecho[f]; else S.planHecho[f] = true; guardar(); pintarPlan(); });
    $('vista').querySelectorAll('[data-editar]').forEach(b => b.onclick = () => hojaPlan(+b.dataset.editar));
    $('bGuardarPlan').onclick = () => { guardar(); aviso('Tu plan quedó guardado'); };
    $('bCitas').onclick = () => ir('citas');
    $('proxCitas').innerHTML = listaCitas(proximas().slice(0, 3)) || '<p class="vacio">No tienes citas próximas.</p>';
    $('proxCitas').onclick = e => { const c = e.target.closest('[data-cita]'); if (c) hojaCita(c.dataset.cita); };
  }
  function hojaPlan(w) {
    const nomDia = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][w];
    abrirHoja(`<h3>${nomDia}</h3><input class="campo" id="pTxt" maxlength="50" value="${esc(S.plan[w] || '')}" placeholder="¿Cómo te vas a cuidar este día?">
      <label class="et">Ideas</label><div class="chips" id="pIdeas">${IDEAS_PLAN.map(t => `<button type="button">${t}</button>`).join('')}</div>
      <div class="acciones"><button type="button" class="btn sec" id="pNo">Cancelar</button><button type="button" class="btn" id="pSi">Guardar</button></div>`);
    $('pIdeas').onclick = e => { const b = e.target.closest('button'); if (b) $('pTxt').value = b.textContent; };
    $('pNo').onclick = cerrarHoja;
    $('pSi').onclick = () => { S.plan[w] = $('pTxt').value.trim(); guardar(); cerrarHoja(); pintarPlan(); };
  }

  // ---------- CITAS ----------
  const fechaCorta = f => { const d = deYmd(f); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
  const cuandoDe = c => { const d = deYmd(c.fecha); d.setHours(c.h, c.m); return d; };
  const proximas = () => S.citas.filter(c => cuandoDe(c) >= new Date(Date.now() - 3600e3)).sort((a, b) => cuandoDe(a) - cuandoDe(b));
  const listaCitas = l => l.map(c => `<button type="button" class="cita" data-cita="${c.id}"><div class="cuando"><b>${horaTexto(c.h, c.m)}</b><small>${ampm(c.h)} · ${c.fecha === hoyYmd() ? 'hoy' : fechaCorta(c.fecha)}</small></div><div class="tit">${esc(c.titulo)}</div>${c.aviso != null ? `<span class="campana">${ic('campana')}</span>` : ''}</button>`).join('');
  function pintarCitas() {
    const l = proximas(), pasadas = S.citas.filter(c => !l.includes(c)).sort((a, b) => cuandoDe(b) - cuandoDe(a)).slice(0, 5);
    $('vista').innerHTML = `${titulo('Citas personales', 'Tu doctora, tu salón, tu tiempo: todo con aviso.')}
      <div class="foto" style="height:150px"><img src="/planner/img/cat-citas.webp" alt=""></div>
      <button type="button" class="btn" id="bNueva">${ic('mas')}Nueva cita</button>
      <div class="seccion">Próximas</div><div id="lCitas">${listaCitas(l) || '<p class="vacio">No tienes citas próximas.</p>'}</div>
      ${pasadas.length ? `<div class="seccion">Pasadas</div><div id="lPasadas" style="opacity:.6">${listaCitas(pasadas)}</div>` : ''}`;
    $('bNueva').onclick = () => hojaCita(null);
    $('vista').querySelectorAll('#lCitas, #lPasadas').forEach(el => el.onclick = e => { const c = e.target.closest('[data-cita]'); if (c) hojaCita(c.dataset.cita); });
  }
  function hojaCita(id) {
    const c = S.citas.find(x => x.id === id);
    if (!c && !completo() && S.citas.length >= 2) { LLAVE.bloqueo(); return; }
    const ahora = new Date();
    let h = c ? c.h : Math.min(ahora.getHours() + 1, 23), m = c ? c.m : 0, modo = 'h', avisoMin = c ? c.aviso : 60;
    abrirHoja(`<h3>${c ? 'Tu cita' : 'Nueva cita'}</h3>
      <input class="campo" id="cTit" maxlength="60" placeholder="¿Qué cita es? Ej.: Dermatóloga, uñas, peluquería" value="${esc(c ? c.titulo : '')}">
      <label class="et">¿Qué día?</label><input class="campo" type="date" id="cFecha" value="${c ? c.fecha : hoyYmd()}">
      <label class="et">¿A qué hora?</label>
      <div class="reloj-hora"><button type="button" class="seg on" id="rH"></button><span class="dos">:</span><button type="button" class="seg" id="rM"></button>
        <div class="ampm"><button type="button" id="rAm">AM</button><button type="button" id="rPm">PM</button></div></div>
      <svg class="dial" id="dial" viewBox="0 0 300 300" aria-label="Reloj para escoger la hora"></svg>
      <label class="et">Avisarme</label>
      <div class="chips" id="cAviso"><button type="button" data-a="0">A la hora</button><button type="button" data-a="15">15 min antes</button><button type="button" data-a="60">1 hora antes</button><button type="button" data-a="1440">1 día antes</button><button type="button" data-a="">No avisar</button></div>
      <div class="acciones">${c ? '<button type="button" class="btn borrar" id="cBorrar">Borrar</button>' : '<button type="button" class="btn sec" id="cCancelar">Cancelar</button>'}<button type="button" class="btn" id="cOk">Guardar</button></div>`);
    const dial = $('dial');
    const pintar = () => {
      $('rH').textContent = ((h + 11) % 12) + 1; $('rM').textContent = String(m).padStart(2, '0');
      $('rH').classList.toggle('on', modo === 'h'); $('rM').classList.toggle('on', modo === 'm');
      $('rAm').classList.toggle('on', h < 12); $('rPm').classList.toggle('on', h >= 12);
      const val = modo === 'h' ? (h % 12) : m / 5, ang = (val * 30 - 90) * Math.PI / 180;
      const hx = 150 + 108 * Math.cos(ang), hy = 150 + 108 * Math.sin(ang);
      let s = `<circle cx="150" cy="150" r="146" fill="#FBEBEE" stroke="#F0DCE0" stroke-width="2"/><line x1="150" y1="150" x2="${hx}" y2="${hy}" stroke="#7E2A4E" stroke-width="2.5"/>
        <circle cx="150" cy="150" r="5" fill="#7E2A4E"/><circle cx="${hx}" cy="${hy}" r="22" fill="#7E2A4E"/>`;
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 - 90) * Math.PI / 180, x = 150 + 108 * Math.cos(a), y = 150 + 108 * Math.sin(a);
        const t = modo === 'h' ? (i === 0 ? 12 : i) : String(i * 5).padStart(2, '0'), on = Math.abs(i - val) < .01;
        s += `<text x="${x}" y="${y + 5}" text-anchor="middle" class="${on ? 'on' : ''}">${t}</text>`;
      }
      dial.innerHTML = s;
    };
    const desdePunto = (ev, soltar) => {
      const r = dial.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 300 - 150, y = (ev.clientY - r.top) / r.height * 300 - 150;
      let ang = Math.atan2(y, x) * 180 / Math.PI + 90; if (ang < 0) ang += 360;
      if (modo === 'h') { let v = Math.round(ang / 30) % 12; h = (h >= 12 ? 12 : 0) + v; }
      else { m = (Math.round(ang / 6) % 60); m = Math.round(m / 5) * 5 % 60; }
      pintar();
      if (soltar && modo === 'h') { modo = 'm'; setTimeout(pintar, 150); }
    };
    let arrastrando = false;
    dial.onpointerdown = e => { arrastrando = true; dial.setPointerCapture(e.pointerId); desdePunto(e); };
    dial.onpointermove = e => { if (arrastrando) desdePunto(e); };
    dial.onpointerup = e => { if (!arrastrando) return; arrastrando = false; desdePunto(e, true); };
    $('rH').onclick = () => { modo = 'h'; pintar(); };
    $('rM').onclick = () => { modo = 'm'; pintar(); };
    $('rAm').onclick = () => { if (h >= 12) h -= 12; pintar(); };
    $('rPm').onclick = () => { if (h < 12) h += 12; pintar(); };
    const pintarAviso = () => $('cAviso').querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.a === '' ? null : +b.dataset.a) === avisoMin));
    $('cAviso').onclick = e => { const b = e.target.closest('button'); if (!b) return; avisoMin = b.dataset.a === '' ? null : +b.dataset.a; pintarAviso(); };
    pintar(); pintarAviso();
    const refrescar = () => { if (vistaActual === 'citas') pintarCitas(); else if (vistaActual === 'plan') pintarPlan(); };
    if ($('cCancelar')) $('cCancelar').onclick = cerrarHoja;
    if ($('cBorrar')) $('cBorrar').onclick = () => { S.citas = S.citas.filter(x => x.id !== id); guardar(); quitarAviso(id); cerrarHoja(); refrescar(); };
    $('cOk').onclick = () => {
      const t = $('cTit').value.trim(), fecha = $('cFecha').value || hoyYmd();
      if (!t) { $('cTit').focus(); $('cTit').placeholder = 'Escribe qué cita es'; return; }
      const nueva = { id: c ? c.id : nuevoId(), titulo: t, fecha, h, m, aviso: avisoMin };
      if (c) S.citas[S.citas.indexOf(c)] = nueva; else S.citas.push(nueva);
      guardar(); cerrarHoja(); refrescar();
      if (avisoMin != null) programarAviso(nueva); else quitarAviso(nueva.id);
    };
  }

  // ---------- avisos en el teléfono ----------
  const disp = () => { try { return localStorage.getItem('ef-aparato') || ''; } catch (e) { return ''; } };
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(ch => ch.charCodeAt(0))); };
  async function suscripcion(pedir) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return { error: 'sin_soporte' };
    if (Notification.permission === 'denied') return { error: 'negado' };
    if (Notification.permission !== 'granted') { if (!pedir) return { error: 'sin_permiso' }; if (await Notification.requestPermission() !== 'granted') return { error: 'negado' }; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const j = await (await fetch('/api/vapid-public-key')).json();
      if (!j.publicKey) return { error: 'servidor' };
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(j.publicKey) });
    }
    return { sub: sub.toJSON() };
  }
  const enPantalla = () => window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  function explicarAviso(error) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    if (error === 'sin_soporte' && ios && !enPantalla()) aviso('Para que te avise, agrega el planner a tu pantalla de inicio (Compartir → Agregar a pantalla de inicio)');
    else if (error === 'negado') aviso('Las notificaciones están apagadas. Actívalas en Ajustes para que te avise');
    else aviso('Tu cita quedó guardada, pero este teléfono no puede avisarte');
  }
  async function programarAviso(c) {
    const cuando = deYmd(c.fecha); cuando.setHours(c.h, c.m - (c.aviso || 0), 0, 0);
    if (cuando <= new Date()) return;
    try {
      const s = await suscripcion(true);
      if (s.error) { explicarAviso(s.error); return; }
      const r = await fetch('/api/planner/aviso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        disp: disp(), id: c.id, cuando: cuando.toISOString(), titulo: c.titulo,
        texto: (c.aviso ? (c.aviso === 1440 ? 'Mañana' : c.aviso === 60 ? 'En 1 hora' : `En ${c.aviso} minutos`) : 'Ahora') + ` · ${horaTexto(c.h, c.m)} ${ampm(c.h)}`, sub: s.sub }) });
      if (r.ok) aviso('Te aviso ' + (c.aviso ? (c.aviso === 1440 ? '1 día antes' : c.aviso === 60 ? '1 hora antes' : `${c.aviso} minutos antes`) : 'a la hora'));
    } catch (e) { aviso('Tu cita quedó guardada; el aviso no se pudo programar sin internet'); }
  }
  function quitarAviso(id) { fetch('/api/planner/aviso', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ disp: disp(), id }) }).catch(() => { }); }


  // ---------- PROGRESO ----------
  function pintarProgreso() {
    const r = progreso(), pct = Math.round(r.total * 100), R = 88, L = 2 * Math.PI * R;
    const filas = [['gota', 'Hidratación', r.agua], ['lunazz', 'Descanso', r.descanso], ['pesa', 'Movimiento', r.fisico], ['rostro', 'Rutina facial', r.facial], ['cabello', 'Rutina capilar', r.capilar], ['loto', 'Tiempo para mí', r.tiempo], ['corazon', 'Bienestar emocional', r.emocional]];
    const frase = pct >= 80 ? 'Te estás tratando como una reina.' : pct >= 50 ? 'Vas muy bien: cada paso cuenta.' : pct > 0 ? 'Poquito a poco, te estás eligiendo.' : 'Hoy es un buen día para empezar a cuidarte.';
    $('vista').innerHTML = `${titulo('Mi progreso<br>de autocuidado', 'Así va tu compromiso contigo.', false)}
      <div class="anillo"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${R}" fill="#FFF8F6" stroke="#F2DDE2" stroke-width="12"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="url(#gv)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" id="arco"/><defs><linearGradient id="gv"><stop offset="0" stop-color="#9B3D63"/><stop offset="1" stop-color="#7E2A4E"/></linearGradient></defs></svg>
        <div class="centro"><img src="/planner/img/loto.webp" alt=""><b>${pct}%</b><small>Esta semana</small></div></div>
      <p class="animo-txt">${frase}</p>
      <div class="tarjeta">${filas.map(([i, t, v]) => `<div class="barra-fila">${ic(i)}<div class="info"><div><span>${t}</span><span>${Math.round(v * 100)}%</span></div><div class="barra"><i style="width:0" data-w="${Math.round(v * 100)}"></i></div></div></div>`).join('')}</div>`;
    requestAnimationFrame(() => setTimeout(() => {
      const a = $('arco'); if (a) { a.style.transition = 'stroke-dashoffset .9s ease'; a.style.strokeDashoffset = L * (1 - r.total); }
      document.querySelectorAll('.barra i').forEach(b => b.style.width = b.dataset.w + '%');
    }, 60));
  }

  // ---------- PERFIL ----------
  function pintarPerfil() {
    $('vista').innerHTML = `${titulo('Mi perfil', '', false)}
      <div class="tarjeta"><label class="et" style="display:block;font-size:.72rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--suave);margin-bottom:8px">Mi nombre</label><input class="campo" id="pNombre" maxlength="24" placeholder="¿Cómo te llamas?" value="${esc(S.nombre || '')}"></div>
      <div class="opciones">
        <button type="button" id="oAvisos">${ic('campana')}Activar los avisos de mis citas</button>
        <button type="button" id="oCopia">${ic('bajar')}Guardar una copia</button>
        <button type="button" id="oRecuperar">${ic('carpeta')}Recuperar una copia</button>
        <button type="button" id="oPantalla">${ic('telefono')}Ponerlo en mi pantalla de inicio</button>
        ${completo() ? '' : `<button type="button" id="oComprar">${ic('corona')}Conseguir mi planner completo</button>`}</div>
      <p class="nota">Tu planner se guarda en este teléfono. Guarda una copia de vez en cuando para no perder nada.</p>`;
    let t = 0; $('pNombre').oninput = () => { clearTimeout(t); t = setTimeout(() => { S.nombre = $('pNombre').value; guardar(); }, 400); };
    $('oAvisos').onclick = async () => { const s = await suscripcion(true).catch(() => ({ error: 'x' })); if (s.error) explicarAviso(s.error); else aviso('¡Listo! Te aviso de tus citas'); };
    $('oCopia').onclick = () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
      a.download = `mi-autocuidado-copia-${hoyYmd()}.json`; document.body.appendChild(a); a.click(); a.remove(); aviso('Copia guardada en tus descargas');
    };
    $('oRecuperar').onclick = () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
      i.onchange = async () => {
        try { const d = JSON.parse(await i.files[0].text()); if (!d || !d.pasos) throw 0; S = d; S.compras = S.compras || {}; guardar(); ir('inicio'); aviso('¡Tu planner volvió!'); }
        catch (e) { aviso('Ese archivo no es una copia del planner'); }
      };
      i.click();
    };
    $('oPantalla').onclick = () => {
      abrirHoja(`<h3>En tu pantalla</h3><p class="nota" style="font-size:.95rem;text-align:left"><b>iPhone:</b> en Safari toca <b>Compartir</b> → <b>Agregar a pantalla de inicio</b>.<br><br><b>Android:</b> en Chrome toca los <b>tres puntitos</b> → <b>Agregar a la pantalla principal</b>.<br><br>Así se abre como una app y te puede avisar de tus citas.</p><div class="acciones"><button type="button" class="btn" id="oVolver">Entendido</button></div>`);
      $('oVolver').onclick = cerrarHoja;
    };
    if ($('oComprar')) $('oComprar').onclick = () => LLAVE.bloqueo();
  }

  // ---------- LISTA DE COMPRAS ----------
  const SECC = [
    ['belleza', 'Belleza y cuidado', ['Limpiador facial', 'Protector solar', 'Crema hidratante', 'Champú', 'Acondicionador', 'Mascarilla para el cabello', 'Desmaquillante', 'Crema corporal', 'Esmalte de uñas', 'Algodón']],
    ['super', 'Supermercado', ['Frutas', 'Verduras', 'Agua', 'Huevos', 'Leche', 'Pan', 'Café', 'Té', 'Arroz', 'Pollo', 'Avena', 'Yogur']],
    ['farmacia', 'Farmacia', ['Vitaminas', 'Toallitas', 'Curitas', 'Pasta de dientes', 'Desodorante', 'Toallas sanitarias']],
    ['casa', 'Casa', ['Papel de baño', 'Detergente', 'Jabón de platos', 'Velas', 'Bolsas de basura', 'Servilletas']],
    ['otros', 'Otros', ['Flores', 'Regalo', 'Libreta']],
  ];
  const listaDe = k => S.compras[k] || (S.compras[k] = []);
  const pendientes = () => SECC.reduce((n, [k]) => n + (S.compras[k] || []).filter(x => !x.ok).length, 0);
  const totalCompras = () => SECC.reduce((n, [k]) => n + (S.compras[k] || []).length, 0);
  let seccActual = 'belleza';
  function pintarCompras() {
    const sec = SECC.find(x => x[0] === seccActual), l = listaDe(seccActual);
    const orden = [...l.filter(x => !x.ok), ...l.filter(x => x.ok)];
    const yaTiene = new Set(l.map(x => x.t.toLowerCase()));
    const cuenta = k => (S.compras[k] || []).filter(x => !x.ok).length;
    $('vista').innerHTML = `${titulo('Lista de compras', 'Lo que necesitas para cuidarte y para tu casa.')}
      <div class="tabs secc">${SECC.map(([k, nom]) => `<button type="button" data-secc="${k}" class="${k === seccActual ? 'on' : ''}">${nom}${cuenta(k) ? ` <small>${cuenta(k)}</small>` : ''}</button>`).join('')}</div>
      <div class="tarjeta"><h3>${ic('bolsa')}${sec[1]}<span class="cuenta">${l.length ? `${l.filter(x => x.ok).length} de ${l.length}` : ''}</span></h3>
        <div id="cLista">${orden.map(x => `<div class="paso${x.ok ? ' ok' : ''}" data-c="${x.id}"><span class="caja">${x.ok ? ic('palomita') : ''}</span><span class="tx">${esc(x.t)}</span><button type="button" class="x" data-quitar="${x.id}" aria-label="Quitar">×</button></div>`).join('') || '<p class="vacio">Tu lista está vacía. Escribe abajo o toca una idea.</p>'}</div>
        <form class="nuevo" id="fCompra"><input id="iCompra" maxlength="50" placeholder="¿Qué necesitas comprar?" autocomplete="off"><button type="submit">Agregar</button></form>
        <label class="et-lista">Ideas</label>
        <div class="chips" id="cIdeas">${sec[2].filter(t => !yaTiene.has(t.toLowerCase())).map(t => `<button type="button">${ic('mas')}${t}</button>`).join('')}</div></div>
      <div class="acciones-lista">
        ${l.some(x => x.ok) ? `<button type="button" class="btn sec" id="cLimpiar">Quitar lo comprado</button>` : ''}
        ${totalCompras() ? `<button type="button" class="btn" id="cCompartir">${ic('compartir')}Enviar mi lista</button>` : ''}</div>`;
    const puede = () => { if (completo() || totalCompras() < 5) return true; LLAVE.bloqueo(); return false; };
    const agregar = t => { t = t.trim(); if (!t || !puede()) return; if (yaTiene.has(t.toLowerCase())) { aviso('Eso ya está en tu lista'); return; } l.push({ id: nuevoId(), t, ok: false }); guardar(); pintarCompras(); $('iCompra').focus(); };
    $('vista').querySelectorAll('[data-secc]').forEach(b => b.onclick = () => { seccActual = b.dataset.secc; pintarCompras(); });
    $('fCompra').onsubmit = e => { e.preventDefault(); agregar($('iCompra').value); };
    $('cIdeas').onclick = e => { const b = e.target.closest('button'); if (b) agregar(b.textContent); };
    $('cLista').onclick = e => {
      const q = e.target.closest('[data-quitar]');
      if (q) { S.compras[seccActual] = l.filter(x => x.id !== q.dataset.quitar); guardar(); pintarCompras(); return; }
      const el = e.target.closest('[data-c]'); if (!el) return;
      const x = l.find(y => y.id === el.dataset.c); x.ok = !x.ok; if (x.ok && navigator.vibrate) navigator.vibrate(12);
      guardar(); pintarCompras();
      if (x.ok && l.every(y => y.ok)) aviso('¡Compraste todo de ' + sec[1].toLowerCase() + '!');
    };
    if ($('cLimpiar')) $('cLimpiar').onclick = () => { S.compras[seccActual] = l.filter(x => !x.ok); guardar(); pintarCompras(); };
    if ($('cCompartir')) $('cCompartir').onclick = async () => {
      const txt = 'Mi lista de compras\n' + SECC.map(([k, nom]) => { const p = (S.compras[k] || []).filter(x => !x.ok); return p.length ? `\n${nom}:\n` + p.map(x => '• ' + x.t).join('\n') : ''; }).join('') + '\n\nNació la Reina · naciolareina.com/planner';
      try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(txt); aviso('Lista copiada. Pégala donde quieras'); } catch (e) { aviso('No se pudo copiar'); }
    };
  }

  // ---------- hojas ----------
  function abrirHoja(html) { $('hoja').innerHTML = html; $('velo').hidden = false; }
  function cerrarHoja() { $('velo').hidden = true; $('hoja').innerHTML = ''; }
  $('velo').onclick = e => { if (e.target === $('velo')) cerrarHoja(); };

  document.querySelectorAll('[data-ic]').forEach(s => { s.innerHTML = ic(s.dataset.ic); });
  let ultimoHoy = hoyYmd();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && hoyYmd() !== ultimoHoy) { ultimoHoy = hoyYmd(); ir(vistaActual === 'cat' ? 'inicio' : vistaActual); } });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/planner/sw.js', { scope: '/planner/' }).catch(() => { });
  ir('inicio');
})();
