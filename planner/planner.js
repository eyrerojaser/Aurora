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
    cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
    musica: '<path d="M9 18V6.5l10-2.5v11.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
    play: '<path d="M8.5 5.5v13l10-6.5Z"/>',
    pausa: '<path d="M9 5.5v13M15 5.5v13"/>',
    vela: '<path d="M9 11h6v9.5H9Z"/><path d="M12 11V8.8"/><path d="M12 3.5c1.4 1.6 2 2.6 2 3.4a2 2 0 0 1-4 0c0-.8.6-1.8 2-3.4Z"/><path d="M6 20.5h12"/>',
    reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    medalla: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 3.5h7L13.6 9.3M8.5 3.5l1.9 5.8"/><path d="M12 11.8l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3Z"/>',
    foto: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
    menos: '<path d="M6 12h12"/>',
    agrandar: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>',
    bowl: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z"/><path d="M8.5 20h7"/><path d="M8 8.5c0-1.7 1.2-3 3-3M13 9c.4-2.2 2-3.5 4-3.5"/>',
    tablero: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 8h4v5H7ZM13.5 8h4M13.5 11h4M7 16h10.5"/>',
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
    S = { nombre: '', pasos: {}, hecho: {}, agua: {}, plan: { ...PLAN_BASE }, planHecho: {}, citas: [], compras: {}, diario: {}, retos: {}, rituales: {}, regalos: {}, cajita: {}, recetasFav: {}, dias: {}, menu: {}, finanzas: {}, metas: [], notas: [], tablero: [] };
    try {   // lo que ya tenía en la versión anterior del planner: sus citas
      const v = JSON.parse(localStorage.getItem('ef-planner') || 'null');
      if (v && v.citas) for (const f in v.citas) (v.citas[f] || []).forEach(c => S.citas.push({ ...c, fecha: f }));
      if (v && v.agua) S.agua = v.agua;
    } catch (e) { }
  }
  ORDEN.forEach(k => { S.pasos[k] = S.pasos[k] || {}; CATS[k].tabs.forEach(([tk, , base]) => { if (!S.pasos[k][tk]) S.pasos[k][tk] = base.map(t => ({ id: nuevoId(), t })); }); });
  const normalizar = () => { ['compras', 'diario', 'retos', 'rituales', 'agua', 'hecho', 'planHecho', 'regalos', 'cajita', 'recetasFav', 'dias', 'menu', 'finanzas'].forEach(k => { S[k] = S[k] || {}; }); ['metas', 'notas', 'tablero'].forEach(k => { S[k] = Array.isArray(S[k]) ? S[k] : []; }); };
  normalizar();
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
    if (vent) { const w = vent; vent = null; w.remove(); }
    vistaActual = v;
    document.querySelectorAll('.menu button').forEach(b => b.classList.toggle('on', b.dataset.v === (['cat', 'citas', 'compras', 'diario', 'retos', 'rituales', 'momento', 'mueve', 'recetas', 'receta', 'dia', 'metas', 'notas', 'nota', 'menu', 'finanzas', 'tablero'].includes(v) ? 'inicio' : v === 'calendario' ? 'progreso' : v)));
    const m = $('vista'); m.className = ''; void m.offsetWidth; m.className = 'entra';
    ({ inicio: pintarInicio, cat: pintarCat, plan: pintarPlan, progreso: pintarProgreso, perfil: pintarPerfil, citas: pintarCitas, compras: pintarCompras, diario: pintarDiario, calendario: pintarCalendario, retos: pintarRetos, rituales: pintarRituales, album: pintarAlbum, momento: pintarMomento, mueve: pintarMueve, recetas: pintarRecetas, receta: pintarReceta, dia: pintarDia, metas: pintarMetas, notas: pintarNotas, nota: pintarNota, menu: pintarMenu, finanzas: pintarFinanzas, tablero: pintarTablero })[v](arg);
    [...m.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 12)));
    m.querySelectorAll('.tile, .ritual-c, .reto-op').forEach((c, i) => c.style.setProperty('--j', i));
    window.scrollTo(0, 0);
  }
  document.querySelector('.menu').onclick = e => { const b = e.target.closest('[data-v]'); if (b) ir(b.dataset.v); };
  const titulo = (t, sub, atras = true) => `<div class="titulo">${atras ? `<button type="button" class="atras" data-atras aria-label="Volver">${ic('atras')}</button>` : ''}<img class="flor" src="/planner/img/loto.webp" alt=""><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>`;
  $('vista').addEventListener('click', e => { if (e.target.closest('[data-atras]')) ir(({ calendario: 'progreso', receta: 'recetas', nota: 'notas' })[vistaActual] || 'inicio'); });

  // ---------- INICIO ----------
  function pintarInicio() {
    const f = hoyYmd(), n = nombre(), d = S.diario[f] || {};
    const iconosCats = ORDEN.map(k => {
      const fr = fraccion(k, f);
      return `<button type="button" class="icono${fr >= 1 ? ' listo' : ''}" data-cat="${k}" style="--p:${Math.round(fr * 100)}">${ic(CATS[k].ic)}<span>${CATS[k].t.replace('Cuidado ', '').replace('Bienestar ', '').replace(/^./, c => c.toUpperCase())}</span></button>`;
    }).join('');
    const cand = completo() ? '' : `<i class="cand">${ic('corona')}</i>`;
    const act = retoActivo()[0], hAct = act ? hechosReto(act).length : 0;
    $('vista').innerHTML = `
      <div class="hero corto"><img src="/planner/img/hero.webp" alt=""><div><h1>Mi Planner de Autocuidado</h1></div></div>
      <div class="hoy-card">
        <div class="hoy-arriba"><div><small>${cap(fechaLarga(f))}</small><b>${n ? `Hola, ${esc(n)}` : 'Hola, reina'}</b></div><button type="button" class="coronas" data-ir="retos" aria-label="Mis coronitas">${CORONA_SVG}<span>${coronas()}</span></button></div>
        <p class="afirm-hoy">«${afirmDe(f)}»</p>
        <div class="animo-rapido"><span>¿Cómo te sientes hoy?</span><div id="iAnimos">${ANIMOS.map(a => `<button type="button" data-animo="${a[0]}" class="${d.animo === a[0] ? 'on' : ''}" aria-label="${a[1]}">${cara(a)}</button>`).join('')}</div></div>
      </div>
      ${cajitaHTML(f)}
      ${act ? `<button type="button" class="reto-mini" data-ir="retos">${ic(act.ic)}<div><small>Tu reto</small><b>${act.t}</b><span class="barra"><i style="width:${Math.round(hAct / act.n * 100)}%"></i></span></div><em>${hAct}/${act.n}</em></button>` : ''}
      ${regalosHTML(f)}
      <div class="seccion">Mis cuidados<small>Toca y se abre en una ventanita</small></div>
      <div class="iconos">${iconosCats}
        <button type="button" class="icono" data-ir="plan">${ic('plan')}<span>Mi plan<br>semanal</span></button>
        <button type="button" class="icono" data-ir="citas">${ic('calcita')}<span>Citas</span></button></div>
      <div class="seccion">Me organizo</div>
      <div class="iconos">
        <button type="button" class="icono" data-ir="dia">${ic('reloj')}<span>Mi día</span></button>
        <button type="button" class="icono" data-ir="metas">${ic('meta')}<span>Metas</span></button>
        <button type="button" class="icono" data-ir="notas">${ic('nota')}<span>Notas</span></button>
        <button type="button" class="icono" data-ir="compras">${pendientes() ? `<i class="num">${pendientes()}</i>` : ''}${ic('bolsa')}<span>Compras</span></button>
        <button type="button" class="icono" data-ir="menu">${cand}${ic('manzana')}<span>Menú</span></button>
        <button type="button" class="icono" data-ir="finanzas">${cand}${ic('dinero')}<span>Finanzas</span></button>
        <button type="button" class="icono" data-ir="tablero">${cand}${ic('tablero')}<span>Tablero</span></button>
        <button type="button" class="icono" data-ir="calendario">${ic('calendario')}<span>Calendario</span></button></div>
      <div class="seccion">Más para ti</div>
      <div class="iconos">
        <button type="button" class="icono" data-ir="mueve">${ic('pesa')}<span>Muévete</span></button>
        <button type="button" class="icono" data-ir="recetas">${RECETAS.some(esNueva) ? '<i class="num">✨</i>' : ''}${ic('taza')}<span>Recetas</span></button>
        <button type="button" class="icono" data-ir="rituales">${ic('vela')}<span>Rituales</span></button>
        <button type="button" class="icono" data-ir="diario">${ic('pluma')}<span>Diario</span></button>
        <button type="button" class="icono" data-ir="retos">${ic('medalla')}<span>Retos</span></button>
        <button type="button" class="icono" data-ir="album">${ic('foto')}<span>Álbum</span></button></div>`;
    activarCajita(f);
    $('vista').querySelectorAll('[data-momento]').forEach(b => b.onclick = () => ir('momento', b.dataset.momento));
    fotosTodas().then(l => { const el = $('iAlbum'); if (!el) return; const ult = l.filter(x => x.que !== 'tablero').slice(0, 3); if (ult.length) { el.querySelector('.am-fotos').innerHTML = ult.map(x => `<img src="${urlDe(x)}" alt="">`).join(''); el.querySelector('small').textContent = `${l.filter(x => x.que !== 'tablero' && x.fecha.startsWith(hoyYmd().slice(0, 7))).length} momentos este mes`; } else el.querySelector('.am-fotos').innerHTML = ic('foto'); }).catch(() => { });
    $('vista').querySelectorAll('[data-cat]').forEach(b => b.onclick = () => abrirVentana(b.dataset.cat));
    $('vista').querySelectorAll('[data-ir]').forEach(b => b.onclick = () => ir(b.dataset.ir));
    $('iAnimos').onclick = e => {
      const b = e.target.closest('[data-animo]'); if (!b) return; const x = diarioDe(f);
      x.animo = x.animo === b.dataset.animo ? '' : b.dataset.animo; guardar();
      $('iAnimos').querySelectorAll('button').forEach(y => y.classList.toggle('on', y.dataset.animo === x.animo));
      if (x.animo) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (navigator.vibrate) navigator.vibrate(12); aviso(`Lo guardé en tu diario: ${animoDe(x.animo)[1].toLowerCase()}`); }
    };
  }

  // ---------- un cuidado ----------
  let tabActual = {};
  const VASO = '<svg viewBox="0 0 40 52" aria-hidden="true"><defs><clipPath id="cv"><path d="M5 4h30l-4 44H9z"/></clipPath></defs><g clip-path="url(#cv)"><rect class="agua-l" x="0" y="14" width="40" height="40"/><path class="ola" d="M0 14q5-3 10 0t10 0 10 0 10 0v6H0z"/></g><path d="M5 4h30l-4 44H9z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  function pintarCat(k, el) {
    const enV = !!el; el = el || $('vista'); const q = x => el.querySelector(x), re = () => pintarCat(k, enV ? el : undefined);
    const C = CATS[k], f = hoyYmd(), tk = tabActual[k] || C.tabs[0][0], pasos = S.pasos[k][tk], h = new Set(hechosDe(k, f));
    const n = Math.floor((deYmd(f) - new Date(deYmd(f).getFullYear(), 0, 0)) / 864e5), tip = C.tips[n % C.tips.length];
    const aguaN = (S.agua || {})[f] || 0;
    el.innerHTML = `${enV ? '' : titulo(C.t)}
      ${enV ? '' : C.foto ? `<div class="foto"><img src="/planner/img/${C.foto}.webp" alt=""></div>` : `<div class="banda">${ic(C.ic)}<img src="/planner/img/loto.webp" alt=""></div>`}
      ${C.agua ? `<div class="tarjeta"><h3>${ic('gota')}Hidratación<span class="cuenta">${aguaN >= 8 ? '¡Lo lograste!' : `${aguaN} de 8 vasos`}</span></h3><div class="vasos" data-k="vasos">${Array.from({ length: 8 }, (_, i) => `<button type="button" class="vaso${i < aguaN ? ' lleno' : ''}" data-v="${i + 1}" aria-label="Vaso ${i + 1}">${VASO}</button>`).join('')}</div></div>` : ''}
      ${C.tabs.length > 1 ? `<div class="tabs">${C.tabs.map(([t, nom]) => `<button type="button" data-tab="${t}" class="${t === tk ? 'on' : ''}">${nom}</button>`).join('')}</div>` : ''}
      <div class="tarjeta"><div data-k="pasos">${pasos.map(p => `<div class="paso${h.has(p.id) ? ' ok' : ''}" data-p="${p.id}"><span class="caja">${h.has(p.id) ? ic('palomita') : ''}</span><span class="tx">${esc(p.t)}</span><button type="button" class="x" data-quitar="${p.id}" aria-label="Quitar este paso">×</button></div>`).join('') || '<p class="vacio">Agrega tu primer paso.</p>'}</div>
        <button type="button" class="agregar" data-k="bAgregar">${ic('mas')}Agregar paso</button>
        <form class="nuevo" data-k="fNuevo" hidden><input data-k="iNuevo" maxlength="60" placeholder="Escribe tu paso" autocomplete="off"><button type="submit">Agregar</button></form></div>
      <div class="tarjeta tip">${ic('foco')}<div><b>Tip de la Reina</b><p>${tip}</p></div></div>`;
    const libre = () => { if (completo() || LIBRES.includes(k)) return true; LLAVE.bloqueo(); return false; };
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tabActual[k] = b.dataset.tab; re(); });
    q('[data-k="pasos"]').onclick = e => {
      const qq = e.target.closest('[data-quitar]');
      if (qq) { if (!confirm('¿Quitar este paso de tu rutina?')) return; S.pasos[k][tk] = pasos.filter(p => p.id !== qq.dataset.quitar); guardar(); re(); return; }
      const el = e.target.closest('[data-p]'); if (!el || !libre()) return;
      const d = S.hecho[f] || (S.hecho[f] = {}), l = d[k] || (d[k] = []), i = l.indexOf(el.dataset.p);
      if (i >= 0) l.splice(i, 1); else { l.push(el.dataset.p); if (navigator.vibrate) navigator.vibrate(12); }
      guardar(); re(); if (i < 0) popear(`${enV ? '.ventana ' : ''}[data-p="${el.dataset.p}"]`);
      if (fraccion(k, f) >= 1 && i < 0) fiesta('¡Lo lograste!', `Completaste tu ${C.t.toLowerCase()} de hoy`);
      revisarRetos();
    };
    q('[data-k="bAgregar"]').onclick = () => { q('[data-k="bAgregar"]').hidden = true; q('[data-k="fNuevo"]').hidden = false; q('[data-k="iNuevo"]').focus(); };
    q('[data-k="fNuevo"]').onsubmit = e => { e.preventDefault(); const t = q('[data-k="iNuevo"]').value.trim(); if (!t) return; pasos.push({ id: nuevoId(), t }); guardar(); re(); };
    if (q('[data-k="vasos"]')) q('[data-k="vasos"]').onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b || !libre()) return; S.agua = S.agua || {};
      const v = +b.dataset.v, cur = S.agua[f] || 0; S.agua[f] = v === cur ? v - 1 : v; guardar(); re();
      if (S.agua[f] >= cur) popear(`${enV ? '.ventana ' : ''}.vaso[data-v="${S.agua[f]}"]`);
      if (S.agua[f] === 8 && cur < 8) fiesta('¡Tus 8 vasos!', 'Qué bien te cuidas'); revisarRetos();
    };
  }

  // ventanita flotante: se mueve, se agranda o se achica, sin salir de donde estás
  const TAM_V = ['chica', 'media', 'grande'];
  let vent = null;
  function abrirVentana(k) {
    cerrarVentana();
    const C = CATS[k], v = document.createElement('div'); v.className = 'ventana media'; v.dataset.k = k;
    v.innerHTML = `<div class="v-barra"><span class="v-asa"></span>${ic(C.ic)}<b>${C.t}</b><button type="button" data-va="menos" aria-label="Achicar">${ic('menos')}</button><button type="button" data-va="mas" aria-label="Agrandar">${ic('agrandar')}</button><button type="button" data-va="x" aria-label="Cerrar">×</button></div><div class="v-cuerpo"></div>`;
    document.body.appendChild(v); vent = v;
    pintarCat(k, v.querySelector('.v-cuerpo'));
    requestAnimationFrame(() => v.classList.add('abierta'));
    v.querySelector('.v-barra').onclick = e => {
      const a = e.target.closest('[data-va]'); if (!a) return;
      if (a.dataset.va === 'x') return cerrarVentana();
      const t = TAM_V.findIndex(x => v.classList.contains(x)), n = Math.max(0, Math.min(2, t + (a.dataset.va === 'mas' ? 1 : -1)));
      v.classList.remove(TAM_V[t]); v.classList.add(TAM_V[n]); v.style.left = v.style.top = ''; v.style.transform = '';
    };
    const barra = v.querySelector('.v-barra');
    barra.onpointerdown = e => {
      if (e.target.closest('[data-va]')) return;
      const r = v.getBoundingClientRect(), x0 = e.clientX - r.left, y0 = e.clientY - r.top; barra.setPointerCapture(e.pointerId); v.classList.add('moviendo');
      barra.onpointermove = ev => {
        const x = Math.max(0, Math.min(innerWidth - 80, ev.clientX - x0)), y = Math.max(0, Math.min(innerHeight - 60, ev.clientY - y0));
        v.style.left = x + 'px'; v.style.top = y + 'px'; v.style.transform = 'none';
      };
      barra.onpointerup = () => { barra.onpointermove = null; v.classList.remove('moviendo'); };
    };
  }
  function cerrarVentana() {
    if (!vent) return; const v = vent; vent = null; v.classList.remove('abierta'); setTimeout(() => v.remove(), 250);
    if (vistaActual === 'inicio') { const y = scrollY; pintarInicio(); scrollTo(0, y); }
  }

  // ---------- MI PLAN (cada quien escribe lo que hace cada día) ----------
  const NOM_DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  function planListas() {
    if (!S.planL) {   // la primera vez: lo que ella ya había cambiado se queda; los ejemplos no
      S.planL = {};
      for (let w = 0; w < 7; w++) { const t = (S.plan || {})[w]; S.planL[w] = t && t !== PLAN_BASE[w] ? [{ id: nuevoId(), t }] : []; }
    }
    S.planOk = S.planOk || {};
    return S.planL;
  }
  function marcarDiaPlan(f, w) {   // el día cuenta como cumplido cuando hizo todo lo de ese día
    const L = S.planL[w] || [], ok = S.planOk[f] || [];
    if (L.length && L.every(x => ok.includes(x.id))) S.planHecho[f] = true; else delete S.planHecho[f];
  }
  function pintarPlan() {
    const L = planListas(), d = new Date(), dow = (d.getDay() + 6) % 7, lunes = new Date(d); lunes.setDate(d.getDate() - dow);
    const vacio = Object.values(L).every(l => !l.length);
    const filas = Array.from({ length: 7 }, (_, i) => { const x = new Date(lunes); x.setDate(lunes.getDate() + i); return x; }).map(x => {
      const f = ymd(x), w = x.getDay(), items = L[w] || [], ok = S.planOk[f] || [], todo = items.length && items.every(t => ok.includes(t.id));
      return `<div class="pdia${f === hoyYmd() ? ' hoy' : ''}${todo ? ' ok' : ''}"><div class="pdia-c"><span class="d">${DIAS_C[w]}</span><b>${NOM_DIA[w]}</b>${todo ? `<em>${ic('palomita')}¡Cumplido!</em>` : ''}<button type="button" class="pmas" data-mas="${w}" aria-label="Agregar a ${NOM_DIA[w]}">${ic('mas')}</button></div>
        ${items.map(t => `<div class="pitem${ok.includes(t.id) ? ' ok' : ''}"><button type="button" class="caja" data-ok="${f}|${w}|${t.id}" aria-label="Hecho">${ok.includes(t.id) ? ic('palomita') : ''}</button><button type="button" class="ptx" data-ed="${w}|${t.id}">${esc(t.t)}</button></div>`).join('') || `<button type="button" class="pvacio" data-mas="${w}">+ ¿Qué haces por ti este día?</button>`}</div>`;
    }).join('');
    $('vista').innerHTML = `${titulo('Plan semanal<br>de autocuidado', 'Escribe lo que tú haces cada día. Puedes poner varias cosas.', false)}
      ${vacio ? `<div class="tarjeta plan-intro"><p>Tu semana es tuya: si te arreglas el cabello los viernes, ponlo el viernes. Toca <b>+</b> en el día que quieras.</p><button type="button" class="btn mini sec" id="pEjemplo">${ic('brillo')}Llenarlo con ideas de ejemplo</button></div>` : ''}
      ${filas}
      <div class="seccion">Mis citas<button type="button" class="mini" id="bCitas">Ver todas</button></div><div id="proxCitas"></div>`;
    $('vista').querySelectorAll('[data-mas]').forEach(b => b.onclick = () => hojaPlan(+b.dataset.mas));
    $('vista').querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const [w, id] = b.dataset.ed.split('|'); hojaPlan(+w, id); });
    $('vista').querySelectorAll('[data-ok]').forEach(b => b.onclick = () => {
      const [f, w, id] = b.dataset.ok.split('|'), l = S.planOk[f] || (S.planOk[f] = []), i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else { l.push(id); if (navigator.vibrate) navigator.vibrate(12); }
      const antes = !!S.planHecho[f]; marcarDiaPlan(f, +w); guardar(); pintarPlan();
      if (i < 0) popear(`[data-ok="${b.dataset.ok}"]`);
      if (!antes && S.planHecho[f]) fiesta('¡Día cumplido!', `Hiciste todo lo de tu ${NOM_DIA[+w].toLowerCase()}`);
    });
    if ($('pEjemplo')) $('pEjemplo').onclick = () => { for (let w = 0; w < 7; w++) S.planL[w] = [{ id: nuevoId(), t: PLAN_BASE[w] }]; guardar(); pintarPlan(); };
    $('bCitas').onclick = () => ir('citas');
    $('proxCitas').innerHTML = listaCitas(proximas().slice(0, 3)) || '<p class="vacio">No tienes citas próximas.</p>';
    $('proxCitas').onclick = e => { const c = e.target.closest('[data-cita]'); if (c) hojaCita(c.dataset.cita); };
  }
  function hojaPlan(w, id) {
    const L = planListas(), lista = L[w] || (L[w] = []), it = id && lista.find(x => x.id === id);
    abrirHoja(`<h3>${NOM_DIA[w]}</h3><input class="campo" id="pTxt" maxlength="60" value="${esc(it ? it.t : '')}" placeholder="Ej.: Tratamiento de cabello">
      <label class="et">Ideas</label><div class="chips" id="pIdeas">${IDEAS_PLAN.map(t => `<button type="button">${t}</button>`).join('')}</div>
      <div class="acciones">${it ? '<button type="button" class="btn sec" id="pBorrar">Quitar</button>' : '<button type="button" class="btn sec" id="pNo">Cancelar</button>'}<button type="button" class="btn" id="pSi">${it ? 'Guardar' : 'Agregar'}</button></div>`);
    $('pIdeas').onclick = e => { const b = e.target.closest('button'); if (b) $('pTxt').value = b.textContent; };
    if ($('pNo')) $('pNo').onclick = cerrarHoja;
    if ($('pBorrar')) $('pBorrar').onclick = () => { L[w] = lista.filter(x => x.id !== id); guardar(); cerrarHoja(); pintarPlan(); };
    $('pSi').onclick = () => {
      const t = $('pTxt').value.trim(); if (!t) { aviso('Escribe qué vas a hacer'); return; }
      if (it) it.t = t; else lista.push({ id: nuevoId(), t });
      guardar(); cerrarHoja(); pintarPlan();
    };
    if (!it) setTimeout(() => $('pTxt').focus(), 250);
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
      <div class="stats"><div><b>${coronas()}</b><small>coronitas</small></div><div><b>${racha()}</b><small>días seguidos</small></div><div><b>${Object.keys(S.rituales).reduce((n, f) => n + (S.rituales[f] || []).length, 0)}</b><small>rituales</small></div></div>
      <button type="button" class="btn sec" id="bCal" style="margin-bottom:14px">${ic('calendario')}Ver mi calendario del mes</button>
      <div class="tarjeta">${filas.map(([i, t, v]) => `<div class="barra-fila">${ic(i)}<div class="info"><div><span>${t}</span><span>${Math.round(v * 100)}%</span></div><div class="barra"><i style="width:0" data-w="${Math.round(v * 100)}"></i></div></div></div>`).join('')}</div>`;
    $('bCal').onclick = () => ir('calendario');
    const pb = $('vista').querySelector('.anillo b'); contar2(pb, pct);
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
        <button type="button" id="oPasar">${ic('telefono')}Pasar mi planner a otro aparato</button>
        <button type="button" id="oRecibir">${ic('carpeta')}Recibir de otro aparato</button>
        <button type="button" id="oCopia">${ic('bajar')}Guardar una copia</button>
        <button type="button" id="oRecuperar">${ic('carpeta')}Recuperar una copia</button>
        <button type="button" id="oPantalla">${ic('telefono')}Ponerlo en mi pantalla de inicio</button>
        ${completo() ? '' : `<button type="button" id="oComprar">${ic('corona')}Conseguir mi planner completo</button>`}</div>
      <p class="nota">Tu planner se guarda en cada aparato por separado. Para tenerlo igual en el teléfono y en la computadora, usa «Pasar mi planner a otro aparato». Guarda una copia de vez en cuando para no perder nada.</p>`;
    let t = 0; $('pNombre').oninput = () => { clearTimeout(t); t = setTimeout(() => { S.nombre = $('pNombre').value; guardar(); }, 400); };
    $('oAvisos').onclick = async () => { const s = await suscripcion(true).catch(() => ({ error: 'x' })); if (s.error) explicarAviso(s.error); else aviso('¡Listo! Te aviso de tus citas'); };
    $('oPasar').onclick = pasarPlanner;
    $('oRecibir').onclick = recibirPlanner;
    $('oCopia').onclick = async () => {
      aviso('Preparando tu copia…');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await armarCopiaP())], { type: 'application/json' }));
      a.download = `mi-autocuidado-copia-${hoyYmd()}.json`; document.body.appendChild(a); a.click(); a.remove(); aviso('Copia guardada en tus descargas');
    };
    $('oRecuperar').onclick = () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
      i.onchange = async () => {
        try { const d = JSON.parse(await i.files[0].text()); if (!d || !(d.pasos || (d.S && d.S.pasos))) throw 0; await aplicarCopiaP(d.S ? d : { S: d }); ir('inicio'); aviso('¡Tu planner volvió!'); }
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
      guardar(); pintarCompras(); if (x.ok) popear(`[data-c="${x.id}"]`);
      if (x.ok && l.every(y => y.ok)) aviso('¡Compraste todo de ' + sec[1].toLowerCase() + '!');
    };
    if ($('cLimpiar')) $('cLimpiar').onclick = () => { S.compras[seccActual] = l.filter(x => !x.ok); guardar(); pintarCompras(); };
    if ($('cCompartir')) $('cCompartir').onclick = async () => {
      const txt = 'Mi lista de compras\n' + SECC.map(([k, nom]) => { const p = (S.compras[k] || []).filter(x => !x.ok); return p.length ? `\n${nom}:\n` + p.map(x => '• ' + x.t).join('\n') : ''; }).join('') + '\n\nNació la Reina · naciolareina.com/planner';
      try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(txt); aviso('Lista copiada. Pégala donde quieras'); } catch (e) { aviso('No se pudo copiar'); }
    };
  }

  // =====================================================================
  //  MÁS PARA TI: diario, calendario, retos, rituales y celebraciones
  // =====================================================================
  const DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const fechaLarga = f => { const d = deYmd(f); return `${DIAS_L[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const masDias = (f, n) => { const d = deYmd(f); d.setDate(d.getDate() + n); return ymd(d); };
  const diaDelAno = f => { const d = deYmd(f); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); };

  // ---------- celebración: coronita y pétalos ----------
  const CORONA_SVG = '<svg viewBox="0 0 64 44" aria-hidden="true"><defs><linearGradient id="gOro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D58E"/><stop offset="1" stop-color="#C9A04A"/></linearGradient></defs><path d="M6 38 9 12l12 11 11-18 11 18 12-11 3 26Z" fill="url(#gOro)" stroke="#B48A35" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="10" r="3.2" fill="#F3D58E"/><circle cx="32" cy="4.5" r="3.2" fill="#F3D58E"/><circle cx="55" cy="10" r="3.2" fill="#F3D58E"/><path d="M8 41.5h48" stroke="#B48A35" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function fiesta(titulo, sub) {
    if (navigator.vibrate) navigator.vibrate([18, 60, 28]);
    const f = document.createElement('div'); f.className = 'fiesta';
    const colores = ['#F2B8CB', '#E58BA5', '#C9A04A', '#F3D58E', '#9B3D63', '#FFFFFF'];
    let p = '';
    for (let i = 0; i < 34; i++) {
      const c = colores[i % colores.length], x = Math.random() * 100, d = (Math.random() * .7).toFixed(2), r = Math.round(Math.random() * 360), dur = (2 + Math.random() * 1.4).toFixed(2), dx = Math.round(Math.random() * 80 - 40);
      p += `<i style="left:${x}%;background:${c};animation-delay:${d}s;animation-duration:${dur}s;--r:${r}deg;--dx:${dx}px"></i>`;
    }
    f.innerHTML = `${p}<div class="fiesta-c">${CORONA_SVG}<b>${titulo}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
    document.body.appendChild(f);
    f.onclick = () => f.remove();
    setTimeout(() => f.classList.add('sale'), 2600);
    setTimeout(() => f.remove(), 3200);
  }
  function popear(sel) { const el = $('vista').querySelector(sel); if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }

  // ---------- ánimos (caritas) ----------
  const ANIMOS = [
    ['radiante', 'Radiante', '#F3C969', '<path d="M8 13.2c1 2.4 2.4 3.4 4 3.4s3-1 4-3.4Z" fill="currentColor" stroke="none"/><path d="M7.6 9.6l1.2-1.2 1.2 1.2M14 9.6l1.2-1.2 1.2 1.2"/>'],
    ['feliz', 'Feliz', '#F2A7BE', '<path d="M8.4 13.6c.9 1.7 2.1 2.5 3.6 2.5s2.7-.8 3.6-2.5"/><circle cx="9" cy="9.8" r=".9" fill="currentColor"/><circle cx="15" cy="9.8" r=".9" fill="currentColor"/>'],
    ['tranquila', 'Tranquila', '#A9D2BD', '<path d="M9 14.4c1 .9 2 1.3 3 1.3s2-.4 3-1.3"/><path d="M7.8 10c.6.6 1.5.6 2.1 0M14.1 10c.6.6 1.5.6 2.1 0"/>'],
    ['cansada', 'Cansada', '#C3B6E2', '<path d="M9.5 15h5"/><path d="M7.8 9.8h2.4M13.8 9.8h2.4"/><path d="M17.5 5.5h2l-2 2h2" stroke-width="1.1"/>'],
    ['triste', 'Triste', '#A2C0E6', '<path d="M8.6 15.6c.9-1.4 2.1-2.1 3.4-2.1s2.5.7 3.4 2.1"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/><path d="M15.8 11.8c-.4.8-.4 1.3 0 1.6.4-.3.4-.8 0-1.6Z" fill="#7FA6DA" stroke="none"/>'],
    ['estresada', 'Estresada', '#E7A893', '<path d="M8.6 15.2l1.2-.9 1.1.9 1.1-.9 1.1.9 1.1-.9 1.2.9"/><path d="M7.6 8.6l2.2 1.1M16.4 8.6l-2.2 1.1"/><circle cx="9" cy="10.6" r=".8" fill="currentColor"/><circle cx="15" cy="10.6" r=".8" fill="currentColor"/>'],
  ];
  const cara = (a, cls = '') => `<svg class="cara ${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="${a[2]}" opacity=".55"/><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.2"/><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${a[3]}</g></svg>`;
  const animoDe = k => ANIMOS.find(a => a[0] === k);

  const AFIRMACIONES = ['Me cuido porque me amo, no porque tenga que hacerlo.', 'Merezco descanso, paz y cosas bonitas.', 'Mi cuerpo es mi hogar y lo trato con cariño.', 'Hoy elijo ser amable conmigo.', 'Soy suficiente tal como soy.', 'Mi bienestar también es una prioridad.', 'Puedo decir que no sin sentir culpa.', 'Cada día florezco un poquito más.', 'Me hablo con el mismo amor con el que hablo a quien quiero.', 'Mi paz vale más que cualquier prisa.', 'Soy una reina y me trato como tal.', 'Mi tiempo para mí es sagrado.', 'Suelto lo que no puedo controlar.', 'Estoy orgullosa de la mujer que soy.', 'Me permito ir a mi ritmo.', 'Mi belleza viene de adentro y se nota afuera.', 'Hoy me escucho y me respeto.', 'Mi descanso es productivo.', 'Merezco que me cuiden, empezando por mí.', 'Soy luz para mi familia y también para mí.', 'Cada pequeño paso cuenta.', 'No tengo que hacerlo todo hoy.', 'Me rodeo de lo que me da paz.', 'Agradezco a mi cuerpo todo lo que hace por mí.', 'Hoy me regalo un momento solo para mí.', 'Mis emociones son válidas y las abrazo.', 'Soy capaz, valiente y digna de amor.', 'Brillo sin pedir permiso.', 'Mi corazón está en calma.', 'Nací para florecer.'];
  const afirmDe = f => AFIRMACIONES[diaDelAno(f) % AFIRMACIONES.length];
  const diarioDe = f => S.diario[f] || (S.diario[f] = {});
  const diarioEscrito = f => { const d = S.diario[f]; return !!(d && (d.animo || d.nota || d.bonito || (d.grat || []).some(x => x && x.trim()))); };

  // ---------- coronitas y rachas ----------
  function fraccionDia(f) { return prom([Math.min(1, ((S.agua || {})[f] || 0) / 8), ...ORDEN.map(k => fraccion(k, f))]); }
  const seCuido = f => fraccionDia(f) > 0 || diarioEscrito(f) || (S.rituales[f] || []).length > 0;
  function racha() {
    let f = hoyYmd(), n = 0;
    if (!seCuido(f)) f = masDias(f, -1);
    while (seCuido(f) && n < 999) { n++; f = masDias(f, -1); }
    return n;
  }
  function coronas() {
    let n = 0;
    RETOS.forEach(r => { const e = S.retos[r.id]; if (e) n += Math.min(r.n, hechosReto(r).length) + (e.completo ? 10 : 0); });
    for (const f in S.rituales) n += (S.rituales[f] || []).length;
    for (const f in S.diario) if (diarioEscrito(f)) n++;
    return n;
  }

  // ---------- DIARIO ----------
  let tDiario = 0;
  function pintarDiario(fArg) {
    const hoy = hoyYmd(), f = fArg && fArg <= hoy ? fArg : hoy, d = S.diario[f] || {}, grat = d.grat || ['', '', ''];
    $('vista').innerHTML = `${titulo('Mi diario del día', 'Un ratito para escucharte.')}
      <div class="fechas"><button type="button" class="flecha" id="dAnt" aria-label="Día anterior">${ic('atras')}</button><b>${f === hoy ? 'Hoy, ' : ''}${fechaLarga(f)}</b><button type="button" class="flecha der" id="dSig" aria-label="Día siguiente" ${f >= hoy ? 'disabled' : ''}>${ic('atras')}</button></div>
      <div class="tarjeta"><h3>${ic('corazon')}¿Cómo me siento?</h3>
        <div class="animos" id="dAnimos">${ANIMOS.map(a => `<button type="button" data-animo="${a[0]}" class="${d.animo === a[0] ? 'on' : ''}">${cara(a)}<span>${a[1]}</span></button>`).join('')}</div></div>
      <div class="tarjeta afirm"><small>Afirmación del día</small><p>«${afirmDe(f)}»</p>
        <button type="button" id="dAfirm" class="${d.afirm ? 'on' : ''}">${d.afirm ? ic('palomita') + 'La repetí' : 'Repítela 3 veces y toca aquí'}</button></div>
      <div class="tarjeta"><h3>${ic('flor')}Hoy agradezco</h3>
        ${[0, 1, 2].map(i => `<div class="grat"><span>${i + 1}</span><input class="campo" data-grat="${i}" maxlength="90" placeholder="${['Algo que me hizo sonreír', 'Alguien que quiero', 'Algo de mí que valoro'][i]}" value="${esc(grat[i] || '')}"></div>`).join('')}</div>
      <div class="tarjeta"><h3>${ic('brillo')}Algo bonito que hice por mí</h3>
        <input class="campo" id="dBonito" maxlength="90" placeholder="Ej.: me tomé un té tranquila" value="${esc(d.bonito || '')}"></div>
      <div class="tarjeta"><h3>${ic('pluma')}Mi nota del día</h3>
        <textarea class="campo nota-d" id="dNota" rows="5" maxlength="2000" placeholder="Escribe lo que sientes, lo que pasó hoy o lo que quieres soltar…">${esc(d.nota || '')}</textarea>
        <p class="guardado" id="dGuardado">${ic('palomita')}Guardado</p></div>`;
    const guardarDiario = () => { guardar(); const g = $('dGuardado'); if (g) { g.classList.remove('ver'); void g.offsetWidth; g.classList.add('ver'); } };
    $('dAnt').onclick = () => ir('diario', masDias(f, -1));
    $('dSig').onclick = () => ir('diario', masDias(f, 1));
    $('dAnimos').onclick = e => {
      const b = e.target.closest('[data-animo]'); if (!b) return; const x = diarioDe(f);
      x.animo = x.animo === b.dataset.animo ? '' : b.dataset.animo; guardarDiario();
      $('dAnimos').querySelectorAll('button').forEach(y => y.classList.toggle('on', y.dataset.animo === x.animo));
      if (x.animo) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (navigator.vibrate) navigator.vibrate(12); }
    };
    $('dAfirm').onclick = () => {
      const x = diarioDe(f); x.afirm = !x.afirm; guardarDiario();
      $('dAfirm').classList.toggle('on', x.afirm); $('dAfirm').innerHTML = x.afirm ? ic('palomita') + 'La repetí' : 'Repítela 3 veces y toca aquí';
      if (x.afirm) { popear('#dAfirm'); aviso('+1 coronita por amarte'); revisarRetos(); }
    };
    const alEscribir = () => {
      const x = diarioDe(f);
      x.grat = [...$('vista').querySelectorAll('[data-grat]')].map(i => i.value);
      x.bonito = $('dBonito').value; x.nota = $('dNota').value;
      clearTimeout(tDiario); tDiario = setTimeout(() => { guardarDiario(); revisarRetos(); }, 500);
    };
    $('vista').querySelectorAll('[data-grat], #dBonito, #dNota').forEach(i => i.oninput = alEscribir);
  }

  // ---------- CALENDARIO ----------
  let calMes = null;
  function pintarCalendario() {
    const hoy = hoyYmd(); if (!calMes) { const d = new Date(); calMes = new Date(d.getFullYear(), d.getMonth(), 1); }
    const y = calMes.getFullYear(), m = calMes.getMonth(), dias = new Date(y, m + 1, 0).getDate(), hueco = (new Date(y, m, 1).getDay() + 6) % 7;
    let celdas = '', cuidados = 0, reina = 0;
    for (let i = 0; i < hueco; i++) celdas += '<span></span>';
    for (let n = 1; n <= dias; n++) {
      const f = ymd(new Date(y, m, n)), fut = f > hoy, fr = fut ? 0 : fraccionDia(f), a = animoDe((S.diario[f] || {}).animo);
      const nivel = fut ? '' : fr >= .8 ? ' n4' : fr >= .5 ? ' n3' : fr >= .2 ? ' n2' : fr > 0 ? ' n1' : '';
      if (!fut && seCuido(f)) cuidados++; if (!fut && fr >= .8) reina++;
      celdas += `<button type="button" class="dc${nivel}${f === hoy ? ' hoy' : ''}${fut ? ' fut' : ''}" data-dia="${f}" ${fut ? 'disabled' : ''}>${fr >= .8 ? '<i class="mini-corona"></i>' : ''}<b>${n}</b>${a ? `<em style="background:${a[2]}"></em>` : ''}</button>`;
    }
    $('vista').innerHTML = `${titulo('Mi calendario', 'Cada día pintado con tu autocuidado.')}
      <div class="stats"><div><b>${racha()}</b><small>días seguidos</small></div><div><b>${cuidados}</b><small>días que me cuidé</small></div><div><b>${reina}</b><small>días de reina</small></div></div>
      <div class="tarjeta cal">
        <div class="fechas"><button type="button" class="flecha" id="mAnt" aria-label="Mes anterior">${ic('atras')}</button><b>${cap(MESES[m])} ${y}</b><button type="button" class="flecha der" id="mSig" aria-label="Mes siguiente" ${y > new Date().getFullYear() || (y === new Date().getFullYear() && m >= new Date().getMonth()) ? 'disabled' : ''}>${ic('atras')}</button></div>
        <div class="sem">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div>
        <div class="mes" id="mes">${celdas}</div>
        <div class="leyenda"><span><i class="n1"></i>Un poquito</span><span><i class="n2"></i>Bien</span><span><i class="n3"></i>Muy bien</span><span><i class="n4"></i>Día de reina</span></div></div>
      <p class="nota">Toca un día para ver cómo te cuidaste y abrir tu diario.</p>`;
    $('mAnt').onclick = () => { calMes = new Date(y, m - 1, 1); pintarCalendario(); };
    $('mSig').onclick = () => { calMes = new Date(y, m + 1, 1); pintarCalendario(); };
    $('mes').onclick = e => { const b = e.target.closest('[data-dia]'); if (b) hojaDia(b.dataset.dia); };
    $('mes').querySelectorAll('.dc').forEach((c, i) => c.style.setProperty('--j', i));
  }
  function hojaDia(f) {
    const d = S.diario[f] || {}, a = animoDe(d.animo), grat = (d.grat || []).filter(x => x && x.trim());
    const filas = [['gota', 'Hidratación', Math.min(1, ((S.agua || {})[f] || 0) / 8)], ...ORDEN.map(k => [CATS[k].ic, CATS[k].t, fraccion(k, f)])];
    const rit = (S.rituales[f] || []).map(id => (RITUALES.find(r => r.id === id) || {}).t).filter(Boolean);
    const citas = S.citas.filter(c => c.fecha === f);
    abrirHoja(`<h3>${cap(fechaLarga(f))}</h3>
      ${a ? `<div class="dia-animo">${cara(a)}<span>Me sentí <b>${a[1].toLowerCase()}</b></span></div>` : ''}
      <div class="mini-barras">${filas.map(([i, t, v]) => `<div class="barra-fila">${ic(i)}<div class="info"><div><span>${t}</span><span>${Math.round(v * 100)}%</span></div><div class="barra"><i style="width:${Math.round(v * 100)}%"></i></div></div></div>`).join('')}</div>
      ${grat.length ? `<label class="et">Agradecí</label><ul class="lista-d">${grat.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${rit.length ? `<label class="et">Rituales</label><ul class="lista-d">${rit.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${citas.length ? `<label class="et">Citas</label><ul class="lista-d">${citas.map(c => `<li>${horaTexto(c.h, c.m)} ${ampm(c.h)} · ${esc(c.titulo)}</li>`).join('')}</ul>` : ''}
      <div class="acciones"><button type="button" class="btn sec" id="hdNo">Cerrar</button><button type="button" class="btn" id="hdDiario">${ic('pluma')}Mi diario</button></div>`);
    $('hdNo').onclick = cerrarHoja;
    $('hdDiario').onclick = () => { cerrarHoja(); ir('diario', f); };
  }

  // ---------- RETOS ----------
  const RETOS = [
    { id: 'agua7', t: '7 días de agua', n: 7, ic: 'gota', d: 'Tómate tus 8 vasos de agua cada día.', auto: f => ((S.agua || {})[f] || 0) >= 8, como: 'Se marca solo cuando llenas tus 8 vasos en Bienestar físico.' },
    { id: 'pantalla7', t: '7 noches sin pantalla', n: 7, ic: 'lunazz', d: 'Apaga el teléfono 30 minutos antes de dormir.' },
    { id: 'ritual7', t: '7 rituales para mí', n: 7, ic: 'loto', d: 'Regálate un ritual guiado cada día.', auto: f => (S.rituales[f] || []).length > 0, como: 'Se marca solo cuando terminas un ritual guiado.' },
    { id: 'mover14', t: '14 días en movimiento', n: 14, ic: 'pesa', d: 'Muévete 20 minutos: caminar, bailar o yoga.' },
    { id: 'facial21', t: '21 días de rutina facial', n: 21, ic: 'rostro', d: 'Haz tu rutina facial todos los días.', auto: f => fraccion('facial', f) >= .5, como: 'Se marca solo cuando haces al menos la mitad de tu rutina facial.' },
    { id: 'gratitud21', t: '21 días de gratitud', n: 21, ic: 'flor', d: 'Escribe cada día algo que agradeces.', auto: f => ((S.diario[f] || {}).grat || []).some(x => x && x.trim()), como: 'Se marca solo cuando escribes en «Hoy agradezco» de tu diario.' },
    { id: 'amor30', t: '30 días amándome', n: 30, ic: 'corona', d: 'Repite tu afirmación del día durante un mes.', auto: f => !!(S.diario[f] || {}).afirm, como: 'Se marca solo cuando repites tu afirmación en tu diario.' },
  ];
  const RETO_LIBRE = 'agua7';
  function hechosReto(r) {
    const e = S.retos[r.id]; if (!e) return [];
    const out = [], hoy = hoyYmd(), tope = e.completo || hoy;
    for (let f = e.inicio, i = 0; f <= tope && i < 400; f = masDias(f, 1), i++) if ((e.hechos || {})[f] || (r.auto && r.auto(f))) out.push(f);
    return out.slice(0, r.n);
  }
  function revisarRetos() {
    RETOS.forEach(r => {
      const e = S.retos[r.id]; if (!e || e.completo) return;
      const h = hechosReto(r); if (h.length >= r.n) { e.completo = h[h.length - 1]; guardar(); setTimeout(() => fiesta('¡Reto cumplido!', `${r.t} · +10 coronitas`), 400); }
    });
  }
  const retoActivo = () => RETOS.filter(r => S.retos[r.id] && !S.retos[r.id].completo);
  function puntos(r, hechos, grande) {
    return `<div class="puntos${grande ? ' g' : ''}">${Array.from({ length: r.n }, (_, i) => `<span class="${i < hechos ? 'ok' : ''}" style="--j:${i}">${i < hechos ? '<i class="mini-corona"></i>' : i + 1}</span>`).join('')}</div>`;
  }
  function pintarRetos() {
    const hoy = hoyYmd(), act = retoActivo(), hechos = RETOS.filter(r => S.retos[r.id] && S.retos[r.id].completo), libres = RETOS.filter(r => !S.retos[r.id]);
    $('vista').innerHTML = `${titulo('Retos con coronitas', 'Pequeños hábitos que te hacen brillar.')}
      <div class="tesoro"><div class="corona-g">${CORONA_SVG}</div><div><b id="nCoronas">${coronas()}</b><small>coronitas ganadas</small></div></div>
      ${act.length ? `<div class="seccion">Mis retos activos</div>${act.map(r => {
        const e = S.retos[r.id], h = hechosReto(r), hoyOk = h.includes(hoy), dia = Math.round((deYmd(hoy) - deYmd(e.inicio)) / 864e5) + 1;
        return `<div class="tarjeta reto" data-reto="${r.id}"><h3>${ic(r.ic)}${r.t}<span class="cuenta">${h.length} de ${r.n}</span></h3>
          <p class="reto-d">${r.d}</p>${puntos(r, h.length)}
          ${r.auto ? `<p class="reto-como ${hoyOk ? 'ok' : ''}">${hoyOk ? ic('palomita') + '¡Hoy ya lo cumpliste!' : r.como}</p>` : `<button type="button" class="btn ${hoyOk ? 'sec' : ''}" data-cumplir="${r.id}">${hoyOk ? ic('palomita') + 'Cumplido hoy' : ic('corona') + 'Lo cumplí hoy'}</button>`}
          <button type="button" class="dejar" data-dejar="${r.id}">Día ${dia} · Dejar este reto</button></div>`;
      }).join('')}` : ''}
      ${libres.length ? `<div class="seccion">Empieza un reto</div><div class="retos-lista">${libres.map(r => `<button type="button" class="reto-op" data-empezar="${r.id}">${ic(r.ic)}<div><b>${r.t}</b><small>${r.d}</small></div><span>${!completo() && r.id !== RETO_LIBRE ? ic('corona') : 'Empezar'}</span></button>`).join('')}</div>` : ''}
      ${hechos.length ? `<div class="seccion">Mis logros</div><div class="logros">${hechos.map(r => `<div class="logro">${ic('medalla')}<b>${r.t}</b><small>${fechaCorta(S.retos[r.id].completo)}</small><button type="button" data-otra="${r.id}">Otra vez</button></div>`).join('')}</div>` : ''}
      <p class="nota">Cada día cumplido te da 1 coronita, y al terminar un reto ganas 10 más. Si fallas un día no pasa nada: sigues donde quedaste.</p>`;
    $('vista').onclick = null;
    $('vista').querySelectorAll('[data-empezar], [data-otra]').forEach(b => b.onclick = () => {
      const id = b.dataset.empezar || b.dataset.otra;
      if (!completo() && id !== RETO_LIBRE) { LLAVE.bloqueo(); return; }
      if (retoActivo().length >= 3) { aviso('Ya tienes 3 retos activos. Termina uno primero'); return; }
      S.retos[id] = { inicio: hoyYmd(), hechos: {} }; guardar(); pintarRetos(); popear(`[data-reto="${id}"]`);
      aviso('¡Empezaste tu reto! Tú puedes');
    });
    $('vista').querySelectorAll('[data-cumplir]').forEach(b => b.onclick = () => {
      const e = S.retos[b.dataset.cumplir]; e.hechos = e.hechos || {};
      if (e.hechos[hoy]) delete e.hechos[hoy]; else { e.hechos[hoy] = true; if (navigator.vibrate) navigator.vibrate(14); }
      guardar(); pintarRetos(); if (e.hechos[hoy]) { popear(`[data-reto="${b.dataset.cumplir}"] .puntos span.ok:last-of-type`); aviso('+1 coronita'); }
      revisarRetos();
    });
    $('vista').querySelectorAll('[data-dejar]').forEach(b => b.onclick = () => {
      if (!confirm('¿Dejar este reto? Se borra lo que llevas.')) return; delete S.retos[b.dataset.dejar]; guardar(); pintarRetos();
    });
    const nc = $('nCoronas'); if (nc) contar(nc, +nc.textContent);
  }
  function contar2(el, pct) { if (!el || pct < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t0 = performance.now(); const p = t => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(pct * (1 - Math.pow(1 - k, 3))) + '%'; if (k < 1) requestAnimationFrame(p); }; requestAnimationFrame(p); }
  function contar(el, hasta) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || hasta < 2) return;
    const t0 = performance.now(), dur = 900;
    const paso = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(hasta * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }

  // ---------- RITUALES GUIADOS ----------
  const RITUALES = [
    { id: 'respira', t: 'Respiración para calmarte', min: 5, ic: 'hoja', foto: 'cat-emocional', d: 'Cinco minutos para soltar la tensión y volver a ti.', respira: true },
    { id: 'mama', t: '5 minutos para mamá', min: 5, ic: 'corazon', foto: 'cat-fisico', d: 'Estírate y recarga energía en medio del día.', pasos: [
      ['Para un momento', 'Deja lo que estás haciendo. Párate o siéntate derechita y suelta los hombros.', 30],
      ['Cuello', 'Inclina la cabeza hacia un lado, luego hacia el otro. Despacito, sin forzar.', 45],
      ['Hombros', 'Haz círculos con los hombros hacia atrás. Siente cómo se va el cansancio.', 45],
      ['Brazos al cielo', 'Entrelaza las manos y estira los brazos hacia arriba. Crece como una flor.', 40],
      ['Espalda', 'Abrázate fuerte y gira suave hacia un lado y hacia el otro.', 45],
      ['Respira', 'Inhala por la nariz, exhala por la boca. Cinco veces, sin prisa.', 50],
      ['Un mensaje para ti', 'Pon la mano en tu pecho y dite: «Lo estoy haciendo muy bien».', 45]] },
    { id: 'mascarilla', t: 'Spa facial en casa', min: 20, ic: 'rostro', foto: 'hero', d: 'Tu mascarilla con pasos y tiempo para relajarte.', pasos: [
      ['Prepara tu espacio', 'Recógete el cabello, pon música suave y ten a mano tu mascarilla y una toalla.', 60],
      ['Limpia tu rostro', 'Lávate la cara con agua tibia y tu limpiador, con movimientos circulares suaves.', 90],
      ['Toalla tibia', 'Ponte una toalla tibia sobre el rostro y respira profundo. Así se abren los poros.', 120],
      ['Aplica tu mascarilla', 'Extiéndela de forma pareja, sin tocar el contorno de los ojos.', 60],
      ['Relájate', 'Acuéstate, cierra los ojos y deja que la mascarilla trabaje. Este tiempo es solo tuyo.', 600],
      ['Retira y tonifica', 'Retírala con agua tibia y aplica tu tónico con palmaditas suaves.', 90],
      ['Hidrata', 'Aplica tu sérum y tu crema con movimientos hacia arriba. Mírate al espejo y sonríe.', 90]] },
    { id: 'bano', t: 'Baño relajante', min: 20, ic: 'gota', foto: 'cat-tiempo', d: 'Agua tibia, aroma rico y cero prisa.', pasos: [
      ['Prepara el ambiente', 'Prende una vela o baja la luz. Deja el teléfono lejos, solo con esta música.', 90],
      ['Agua tibia', 'Prepara tu baño o ducha tibia. Si tienes sales o aceite, este es el momento.', 120],
      ['Suelta el día', 'Deja que el agua caiga sobre tus hombros. Imagina que se lleva todo lo pesado.', 300],
      ['Exfolia con cariño', 'Pasa tu exfoliante o esponja en círculos suaves por brazos y piernas.', 180],
      ['Respira el vapor', 'Cierra los ojos y respira lento. Inhala calma, exhala cansancio.', 180],
      ['Hidrata tu piel', 'Al salir, sécate a toquecitos y ponte crema mientras la piel está húmeda.', 150],
      ['Algo calientito', 'Ponte ropa cómoda y prepárate un té. Te lo ganaste.', 90]] },
    { id: 'noche', t: 'Ritual de buenas noches', min: 12, ic: 'lunazz', foto: 'cat-descanso', d: 'Prepara tu mente y tu cuerpo para dormir bonito.', pasos: [
      ['Apaga las pantallas', 'Pon el teléfono en silencio. Lo que falta puede esperar a mañana.', 60],
      ['Tu rostro', 'Desmaquíllate y aplica tu crema de noche con calma.', 120],
      ['Un té tibio', 'Prepárate una manzanilla o un té sin cafeína. Tómalo despacito.', 180],
      ['Suelta en papel', 'Escribe lo que te preocupa o lo que quieres recordar. Ya no tienes que cargarlo.', 120],
      ['Agradece', 'Piensa en tres cosas bonitas de hoy, aunque sean pequeñas.', 90],
      ['Respira para dormir', 'Acostada, inhala en 4, sostén en 7 y exhala en 8. Repite cuatro veces.', 150]] },
    { id: 'cabello', t: 'Masaje capilar con aceite', min: 12, ic: 'cabello', foto: 'cat-tiempo', d: 'Nutre tu cabello y relaja tu cabeza.', pasos: [
      ['Prepara tu aceite', 'Calienta un poquito de aceite entre las manos (coco, argán o romero).', 45],
      ['Divide tu cabello', 'Sepáralo en secciones para que el aceite llegue a todo el cuero cabelludo.', 60],
      ['Masaje circular', 'Con las yemas de los dedos haz círculos suaves por toda la cabeza.', 180],
      ['Sienes y nuca', 'Presiona suave las sienes y la nuca. Aquí se guarda mucha tensión.', 90],
      ['Medios y puntas', 'Pasa lo que quede de aceite de medios a puntas.', 60],
      ['Deja que actúe', 'Cubre tu cabello con una toalla tibia y descansa con los ojos cerrados.', 240],
      ['Listo', 'Puedes lavarlo después o dejarlo toda la noche con una funda de satín.', 45]] },
  ];
  const RITUAL_LIBRE = 'respira';
  const minTxt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function pintarRituales() {
    const hoyR = S.rituales[hoyYmd()] || [];
    $('vista').innerHTML = `${titulo('Rituales guiados', 'Ponte cómoda: yo te acompaño paso a paso.')}
      <div class="rituales">${RITUALES.map(r => `<button type="button" class="ritual-c" data-ritual="${r.id}">
        <img src="/planner/img/${r.foto}.webp" alt=""><div class="ritual-info"><b>${r.t}</b><small>${r.d}</small>
        <span class="chip-min">${ic('reloj')}${r.min} min${hoyR.includes(r.id) ? ' · ' + ic('palomita') + 'Hoy' : ''}</span></div>
        <span class="play-c">${!completo() && r.id !== RITUAL_LIBRE ? ic('corona') : ic('play')}</span></button>`).join('')}</div>
      <p class="nota">Sube el volumen para escuchar la música suave y el sonidito de cada paso.</p>`;
    $('vista').querySelectorAll('[data-ritual]').forEach(b => b.onclick = () => {
      const r = RITUALES.find(x => x.id === b.dataset.ritual);
      if (!completo() && r.id !== RITUAL_LIBRE) { LLAVE.bloqueo(); return; }
      abrirRitual(r);
    });
  }

  // sonido suave al cambiar de paso
  let actx = null;
  function campanita() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      [[659.3, 0], [987.8, .16]].forEach(([fr, t]) => {
        const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + t;
        o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.16, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1.6);
        o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + 1.7);
      });
    } catch (e) { }
  }
  let musicaR = null, pistaR = null;
  async function musicaRitual(on) {
    if (!on) { if (musicaR) musicaR.pause(); return; }
    try {
      if (!pistaR) { const l = await (await fetch('/api/musica')).json(); const p = l.find(x => x.categoria === 'calma') || l.find(x => x.categoria === 'meditar') || l.find(x => x.categoria === 'dormir') || l[0]; pistaR = p ? `/api/musica/${p.id}.mp3` : ''; }
      if (!pistaR) return;
      if (!musicaR) { musicaR = new Audio(pistaR); musicaR.loop = true; musicaR.volume = .35; }
      await musicaR.play();
    } catch (e) { }
  }

  function abrirRitual(r) {
    const RESP = [['Inhala', 4, 'in'], ['Sostén', 4, 'sos'], ['Exhala', 6, 'ex']];
    const pasos = r.respira ? [['Respira conmigo', 'Sigue el círculo: crece cuando inhalas, se queda quieto cuando sostienes y se hace chiquito cuando exhalas.', 300]] : r.pasos;
    let i = 0, resta = pasos[0][2], corriendo = true, ult = performance.now(), raf = 0, lock = null, musicaOn = true;
    try { musicaOn = localStorage.getItem('ef-rit-musica') !== '0'; } catch (e) { }
    const el = document.createElement('div'); el.className = 'ritual-player'; el.innerHTML = `
      <div class="rp-fondo"><img src="/planner/img/${r.foto}.webp" alt=""></div>
      <div class="rp-arriba"><button type="button" class="rp-b" id="rpX" aria-label="Cerrar">${ic('cerrar')}</button><span>${r.t}</span><button type="button" class="rp-b${musicaOn ? ' on' : ''}" id="rpM" aria-label="Música">${ic('musica')}</button></div>
      <div class="rp-centro">
        <div class="rp-paso" id="rpN"></div>
        <div class="rp-reloj">${r.respira ? '<div class="burbuja" id="rpBurbuja"><b id="rpFase">Inhala</b></div>' : ''}
          <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/><circle id="rpArco" cx="100" cy="100" r="90" fill="none" stroke="#F3D58E" stroke-width="5" stroke-linecap="round" stroke-dasharray="565.5" stroke-dashoffset="0"/></svg>
          ${r.respira ? '' : '<b id="rpT"></b>'}</div>
        ${r.respira ? '<b class="rp-t2" id="rpT"></b>' : ''}
        <h2 id="rpTit"></h2><p id="rpTx"></p>
      </div>
      <div class="rp-puntos" id="rpPuntos">${pasos.length > 1 ? pasos.map(() => '<i></i>').join('') : ''}</div>
      <div class="rp-ctrl"><button type="button" class="rp-b" id="rpAnt" aria-label="Paso anterior">${ic('atras')}</button><button type="button" class="rp-play" id="rpP" aria-label="Pausa">${ic('pausa')}</button><button type="button" class="rp-b der" id="rpSig" aria-label="Siguiente paso">${ic('atras')}</button></div>`;
    document.body.appendChild(el); document.body.classList.add('sin-scroll');
    requestAnimationFrame(() => el.classList.add('abierto'));
    const q = id => el.querySelector('#' + id);
    const mostrar = () => {
      const [t, tx, dur] = pasos[i];
      q('rpN').textContent = pasos.length > 1 ? `Paso ${i + 1} de ${pasos.length}` : `${r.min} minutos`;
      q('rpTit').textContent = t; q('rpTx').textContent = tx;
      el.querySelectorAll('#rpPuntos i').forEach((p, j) => p.className = j < i ? 'ok' : j === i ? 'on' : '');
      const c = q('rpCentroAnim'); void c;
      el.querySelector('.rp-centro').classList.remove('cambia'); void el.offsetWidth; el.querySelector('.rp-centro').classList.add('cambia');
      q('rpAnt').disabled = i === 0;
      resta = dur;
    };
    const fin = () => {
      cerrar(true);
      const f = hoyYmd(); S.rituales[f] = S.rituales[f] || []; if (!S.rituales[f].includes(r.id)) S.rituales[f].push(r.id);
      if (r.id === 'respira' || r.id === 'mama') { const p = (S.pasos.emocional.dia || []).find(x => /respirar/i.test(x.t)); if (p && r.id === 'respira') { const d = S.hecho[f] || (S.hecho[f] = {}), l = d.emocional || (d.emocional = []); if (!l.includes(p.id)) l.push(p.id); } }
      guardar(); campanita(); fiesta(r.momento ? '¡Te lo regalaste!' : r.alTexto ? '¡Rutina completada!' : '¡Ritual completado!', `${r.t} · +1 coronita`); revisarRetos();
      if (vistaActual === 'rituales') pintarRituales(); if (vistaActual === 'mueve') pintarMueve();
      setTimeout(() => ofrecerFoto(r.t, 'ritual'), 3100);
    };
    const tic = now => {
      const dt = (now - ult) / 1000; ult = now;
      if (corriendo) {
        resta -= dt;
        if (resta <= 0) { if (i < pasos.length - 1) { i++; mostrar(); campanita(); if (navigator.vibrate) navigator.vibrate(30); } else { fin(); return; } }
      }
      const dur = pasos[i][2]; q('rpT').textContent = minTxt(Math.max(0, Math.ceil(resta)));
      q('rpArco').style.strokeDashoffset = 565.5 * (1 - Math.max(0, resta) / dur);
      if (r.respira) {
        const ciclo = RESP.reduce((s, x) => s + x[1], 0), pas = (dur - resta) % ciclo; let acc = 0;
        for (const [n, s, k] of RESP) { if (pas < acc + s) { const p = (pas - acc) / s, esc2 = k === 'in' ? .55 + .45 * p : k === 'sos' ? 1 : 1 - .45 * p; q('rpFase').textContent = n; q('rpBurbuja').style.transform = `scale(${esc2.toFixed(3)})`; break; } acc += s; }
      }
      raf = requestAnimationFrame(tic);
    };
    function cerrar(terminado) {
      cancelAnimationFrame(raf); musicaRitual(false); if (lock) lock.release().catch(() => { });
      el.classList.remove('abierto'); setTimeout(() => el.remove(), 350); document.body.classList.remove('sin-scroll');
      document.removeEventListener('visibilitychange', vis);
      if (!terminado && i > 0) aviso('Lo que hiciste también cuenta. Vuelve cuando quieras');
    }
    const vis = () => { ult = performance.now(); if (!document.hidden && lock === null && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => lock = l).catch(() => { }); };
    document.addEventListener('visibilitychange', vis);
    q('rpX').onclick = () => cerrar(false);
    q('rpP').onclick = () => { corriendo = !corriendo; q('rpP').innerHTML = ic(corriendo ? 'pausa' : 'play'); el.classList.toggle('pausado', !corriendo); if (musicaOn) musicaRitual(corriendo); };
    q('rpSig').onclick = () => { if (i < pasos.length - 1) { i++; mostrar(); campanita(); } else fin(); };
    q('rpAnt').onclick = () => { if (i > 0) { i--; mostrar(); } };
    q('rpM').onclick = () => { musicaOn = !musicaOn; q('rpM').classList.toggle('on', musicaOn); try { localStorage.setItem('ef-rit-musica', musicaOn ? '1' : '0'); } catch (e) { } musicaRitual(musicaOn && corriendo); };
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => lock = l).catch(() => { });
    mostrar(); campanita(); if (musicaOn) musicaRitual(true);
    raf = requestAnimationFrame(t => { ult = t; tic(t); });
  }


  // =====================================================================
  //  EL ALMA DEL PLANNER: fotos de mis momentos, cajita del día,
  //  «¿qué te regalas hoy?», muévete y recetas para cuidarme
  // =====================================================================

  // ---------- fotos (en el teléfono, en IndexedDB) ----------
  let _fdb = null;
  const fdb = () => _fdb || (_fdb = new Promise((ok, no) => {
    const r = indexedDB.open('ef-autocuidado-fotos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const tx = async (modo, fn) => { const db = await fdb(); return new Promise((ok, no) => { const t = db.transaction('fotos', modo), st = t.objectStore('fotos'); const r = fn(st); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
  const fotosTodas = async () => ((await tx('readonly', st => st.getAll())) || []).sort((a, b) => b.ts - a.ts);
  const fotoPoner = rec => tx('readwrite', st => st.put(rec));
  const fotoQuitar = id => tx('readwrite', st => st.delete(id));
  const URLS = {};
  const urlDe = f => URLS[f.id] || (URLS[f.id] = URL.createObjectURL(f.blob));
  async function comprimir(file) {
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return file;
    const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', .82));
  }
  async function tomarFoto(texto = '', que = '') {
    if (!completo() && (await fotosTodas()).length >= 5) { LLAVE.bloqueo(); return; }
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      const blob = await comprimir(f), id = nuevoId(), url = URL.createObjectURL(blob);
      abrirHoja(`<h3>Guardar este momento</h3><img class="foto-prev" src="${url}" alt="">
        <label class="et">¿Qué hiciste por ti?</label><input class="campo" id="fTexto" maxlength="70" value="${esc(texto)}" placeholder="Ej.: mi mascarilla del domingo">
        <div class="acciones"><button type="button" class="btn sec" id="fNo">Cancelar</button><button type="button" class="btn" id="fSi">${ic('palomita')}Guardar en mi álbum</button></div>`);
      $('fNo').onclick = () => { URL.revokeObjectURL(url); cerrarHoja(); };
      $('fSi').onclick = async () => {
        try { await fotoPoner({ id, ts: Date.now(), fecha: hoyYmd(), texto: $('fTexto').value.trim(), que, blob }); } catch (e) { aviso('No se pudo guardar la foto: tu teléfono está sin espacio'); return; }
        URLS[id] = url; cerrarHoja(); fiesta('¡Momento guardado!', 'Ya está en tu álbum');
        if (vistaActual === 'album' || vistaActual === 'inicio') setTimeout(() => ir(vistaActual), 1200);
      };
    };
    inp.click();
  }
  function ofrecerFoto(texto, que) {
    abrirHoja(`<div class="ofrece">${ic('foto')}<h3>¿Le tomas una fotico?</h3><p>Guarda este momento en tu álbum. A fin de mes vas a ver todo lo que hiciste por ti.</p></div>
      <div class="acciones"><button type="button" class="btn sec" id="ofNo">Ahora no</button><button type="button" class="btn" id="ofSi">${ic('foto')}Tomar foto</button></div>`);
    $('ofNo').onclick = cerrarHoja; $('ofSi').onclick = () => { cerrarHoja(); tomarFoto(texto, que); };
  }

  // ---------- MI ÁLBUM ----------
  let albumMes = null;
  async function pintarAlbum() {
    if (!albumMes) albumMes = hoyYmd().slice(0, 7);
    const [y, m] = albumMes.split('-').map(Number), todas = await fotosTodas(), deMes = todas.filter(f => f.fecha.startsWith(albumMes));
    const esHoy = albumMes === hoyYmd().slice(0, 7);
    $('vista').innerHTML = `${titulo('Mi álbum de autocuidado', 'Todo lo que haces por ti, mes a mes.', false)}
      <div class="fechas"><button type="button" class="flecha" id="aAnt" aria-label="Mes anterior">${ic('atras')}</button><b>${cap(MESES[m - 1])} ${y}</b><button type="button" class="flecha der" id="aSig" aria-label="Mes siguiente" ${esHoy ? 'disabled' : ''}>${ic('atras')}</button></div>
      <button type="button" class="btn grande" id="aFoto">${ic('foto')}Guardar un momento</button>
      ${deMes.length ? `<p class="album-cuenta">${deMes.length === 1 ? 'Un momento para ti' : deMes.length + ' momentos para ti'} en ${MESES[m - 1]}</p>
        <div class="album">${deMes.map((f, i) => `<button type="button" class="pola" data-foto="${f.id}" style="--r:${[-2.5, 2, -1, 2.5, -2, 1.5][i % 6]}deg"><i class="cinta"></i><img src="${urlDe(f)}" alt=""><span>${esc(f.texto || 'Un momento para mí')}</span><small>${fechaCorta(f.fecha)}</small></button>`).join('')}</div>
        ${deMes.length >= 2 ? `<button type="button" class="btn sec" id="aCollage">${ic('bajar')}Mi collage de ${MESES[m - 1]}</button>` : ''}`
      : `<div class="album-vacio"><img src="/planner/img/loto.webp" alt=""><p>${esHoy ? 'Tu álbum de este mes está esperando tu primer momento.' : 'Este mes no guardaste momentos.'}</p><small>Cuando hagas algo por ti —tu mascarilla, tu café tranquila, tu caminata— tómale una fotico.</small></div>`}`;
    $('aAnt').onclick = () => { albumMes = ymd(new Date(y, m - 2, 1)).slice(0, 7); ir('album'); };
    $('aSig').onclick = () => { albumMes = ymd(new Date(y, m, 1)).slice(0, 7); ir('album'); };
    $('aFoto').onclick = () => tomarFoto();
    $('vista').querySelectorAll('[data-foto]').forEach(b => b.onclick = () => verFoto(deMes.find(f => f.id === b.dataset.foto)));
    if ($('aCollage')) $('aCollage').onclick = () => hacerCollage(deMes, `${cap(MESES[m - 1])} ${y}`);
    [...$('vista').children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 12)));
  }
  function verFoto(f) {
    abrirHoja(`<img class="foto-grande" src="${urlDe(f)}" alt=""><p class="foto-fecha">${cap(fechaLarga(f.fecha))}</p>
      <input class="campo" id="vfTexto" maxlength="70" value="${esc(f.texto || '')}" placeholder="¿Qué hiciste por ti?">
      <div class="acciones"><button type="button" class="btn sec" id="vfBorrar">Borrar</button><button type="button" class="btn" id="vfOk">Listo</button></div>`);
    $('vfOk').onclick = async () => { f.texto = $('vfTexto').value.trim(); await fotoPoner(f); cerrarHoja(); ir('album'); };
    $('vfBorrar').onclick = async () => { if (!confirm('¿Borrar esta foto de tu álbum?')) return; await fotoQuitar(f.id); cerrarHoja(); ir('album'); };
  }
  async function hacerCollage(fotos, mes) {
    aviso('Armando tu collage…');
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const fondo = g.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, '#FBEFF1'); fondo.addColorStop(1, '#F6E1E7'); g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    await document.fonts.ready.catch(() => { });
    g.fillStyle = '#7E2A4E'; g.textAlign = 'center'; g.font = '500 64px Lora, serif'; g.fillText(`Mi ${mes.split(' ')[0].toLowerCase()} de autocuidado`, W / 2, 120);
    g.fillStyle = '#B98A2C'; g.font = '500 30px Poppins, sans-serif'; g.fillText(`${fotos.length} momentos para mí · ${mes}`, W / 2, 172);
    const n = Math.min(9, fotos.length), cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = (W - 120) / cols, ch = (H - 300) / rows;
    for (let i = 0; i < n; i++) {
      const bmp = await createImageBitmap(fotos[i].blob).catch(() => null); if (!bmp) continue;
      const cx = 60 + cw * (i % cols) + cw / 2, cy = 230 + ch * Math.floor(i / cols) + ch / 2, pw = Math.min(cw, ch * .82) - 26, ph = pw * 1.18;
      g.save(); g.translate(cx, cy); g.rotate(([-2.5, 2, -1, 2.5, -2, 1.5][i % 6]) * Math.PI / 180);
      g.shadowColor = 'rgba(80,30,50,.22)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = '#fff'; g.fillRect(-pw / 2, -ph / 2, pw, ph); g.shadowColor = 'transparent';
      const iw = pw - 28, ih = iw, s = Math.max(iw / bmp.width, ih / bmp.height), sw = iw / s, sh = ih / s;
      g.drawImage(bmp, (bmp.width - sw) / 2, (bmp.height - sh) / 2, sw, sh, -pw / 2 + 14, -ph / 2 + 14, iw, ih);
      g.fillStyle = '#6B4A60'; g.font = `500 ${Math.round(pw / 14)}px Lora, serif`; g.fillText((fotos[i].texto || 'Un momento para mí').slice(0, 28), 0, ph / 2 - pw * .075);
      g.fillStyle = 'rgba(232,168,190,.75)'; g.fillRect(-pw * .18, -ph / 2 - 12, pw * .36, 26);
      g.restore();
    }
    g.fillStyle = '#B98A2C'; g.font = '500 26px Poppins, sans-serif'; g.fillText('Mi Planner de Autocuidado', W / 2, H - 48);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), nom = `mi-collage-${mes.replace(' ', '-').toLowerCase()}.jpg`;
    try { const file = new File([blob], nom, { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); aviso('Tu collage está en tus descargas');
  }

  // ---------- LA CAJITA DE CADA DÍA ----------
  const CAJITA = [
    ['idea', 'Hoy regálate 10 minutos de café o té sin teléfono. Solo tú y tu taza bonita.', 'cafe'],
    ['reto', 'Toma tus 8 vasos de agua hoy. Tu piel te lo va a agradecer.', null, 'agua'],
    ['receta', 'Prueba hoy el smoothie de fresa y avena: rico, rápido y te deja llena.', null, 'r-fresa'],
    ['mueve', 'Empieza el día con 7 minutos de estiramiento. Tu cuerpo despierta feliz.', null, 'm-manana'],
    ['tip', 'Antes de dormir, aplica tu crema de manos y ponte medias de algodón. Amanecen suavecitas.'],
    ['idea', 'Hoy arréglate bonita aunque no salgas. Hazlo por ti, no por nadie más.', 'arreglarme'],
    ['reto', 'Hoy no revises el teléfono en la primera media hora del día.'],
    ['receta', 'Desayuna hoy un bowl de yogur con frutas y granola. Colorido y delicioso.', null, 'r-yogur'],
    ['tip', 'Cambia la funda de tu almohada cada 3 o 4 días: tu piel y tu cabello lo notan.'],
    ['mueve', 'Sal a caminar 20 minutos. Si puedes, sin audífonos: escucha el día.', 'caminar'],
    ['idea', 'Pon tu canción favorita y báilala completa. Nadie te está mirando.', 'bailar'],
    ['reto', 'Hoy di que no a algo que no quieres hacer. Tu paz también cuenta.'],
    ['tip', 'Exfolia tus labios con azúcar y un poquito de miel. Después, tu bálsamo.'],
    ['receta', 'Hoy prepara tu avena de la noche para mañana. Tu yo de mañana te lo agradece.', null, 'r-avena'],
    ['idea', 'Regálate una siesta de 20 minutos. Descansar también es productivo.', 'siesta'],
    ['mueve', 'Haz la rutina de espalda feliz: 10 minutos que se sienten como un masaje.', null, 'm-espalda'],
    ['tip', 'Pon una toalla tibia en tu cara antes de la mascarilla: rinde mucho más.'],
    ['reto', 'Escribe tres cosas que te gustan de ti. Léelas en voz alta.'],
    ['idea', 'Hoy píntate las uñas con calma, con tu color favorito.', 'unas'],
    ['receta', 'Haz el bowl de smoothie de mango: parece de cafetería y lo hiciste tú.', null, 'r-bowlmango'],
    ['tip', 'Duerme con el cabello en una trenza suelta o un moño con scrunchie: menos frizz.'],
    ['mueve', 'Antes de dormir, haz el estiramiento de la noche. Duermes más relajada.', null, 'm-noche'],
    ['idea', 'Lee 15 minutos de un libro que te guste. Un capítulo para ti.', 'leer'],
    ['reto', 'Hoy acuéstate 30 minutos más temprano.'],
    ['tip', 'Ponte protector solar también en las manos y el cuello. Son los que más se notan.'],
    ['receta', 'Prueba los pancakes de banana y avena: solo 3 ingredientes.', null, 'r-pancakes'],
    ['idea', 'Prepárate un baño relajante o una ducha larga con tu jabón favorito.', 'bano'],
    ['reto', 'Hoy come sentada y despacio, sin pantalla. Saborea.'],
    ['mueve', 'Haz la rutina de piernas y glúteos en casa: 12 minutos y listo.', null, 'm-piernas'],
    ['tip', 'Masajea tu cuero cabelludo 3 minutos al lavarte el cabello: activa la circulación.'],
  ];
  const TIPO_CAJA = { idea: 'Una idea para hoy', reto: 'Tu mini reto', receta: 'Una receta para ti', mueve: 'Muévete hoy', tip: 'Un tip de belleza' };
  const cajitaDe = f => CAJITA[(diaDelAno(f) + deYmd(f).getFullYear() * 7) % CAJITA.length];
  function cajitaHTML(f) {
    const [tipo, t] = cajitaDe(f), abierta = !!S.cajita[f];
    if (!abierta) return `<button type="button" class="cajita" id="cajita"><span class="caja-dibujo"><i class="tapa"></i><i class="cuerpo"></i><i class="lazo"></i></span><span><b>Tu cajita de hoy</b><small>Tócala para abrirla</small></span></button>`;
    const c = cajitaDe(f);
    return `<div class="cajita abierta"><small>${TIPO_CAJA[tipo]}</small><p>${t}</p>${c[2] || c[3] ? `<button type="button" class="btn mini" id="cajitaIr">${tipo === 'receta' ? 'Ver la receta' : tipo === 'mueve' && c[3] ? 'Empezar la rutina' : c[3] === 'agua' ? 'Ir a mis vasos' : 'Hacerlo ahora'}</button>` : ''}</div>`;
  }
  function activarCajita(f) {
    const b = $('cajita');
    if (b && !b.classList.contains('abierta')) b.onclick = () => {
      b.classList.add('abriendo'); if (navigator.vibrate) navigator.vibrate([10, 40, 18]);
      setTimeout(() => { S.cajita[f] = true; guardar(); const div = document.createElement('div'); div.innerHTML = cajitaHTML(f); b.replaceWith(div.firstElementChild); popear('.cajita.abierta'); activarCajita(f); }, 650);
    };
    const go = $('cajitaIr'); if (go) go.onclick = () => {
      const c = cajitaDe(f);
      if (c[3] === 'agua') ir('cat', 'fisico');
      else if (c[3] && c[3].startsWith('r-')) ir('receta', c[3]);
      else if (c[3] && c[3].startsWith('m-')) empezarRutina(RUTINAS.find(r => r.id === c[3]));
      else if (c[2]) ir('momento', c[2]);
    };
  }

  // ---------- ¿QUÉ TE REGALAS HOY? (un momento a la vez) ----------
  const MOMENTOS = [
    { id: 'cafe', t: 'Un café tranquila', ic: 'taza', min: 10, pasos: ['Prepárate tu café o tu té favorito en tu taza más bonita.', 'Siéntate en un lugar cómodo, sin teléfono y sin pendientes.', 'Tómatelo despacito. Este ratito es solo tuyo.'] },
    { id: 'mascarilla', t: 'Mi mascarilla', ic: 'rostro', ritual: 'mascarilla' },
    { id: 'moverme', t: 'Moverme', ic: 'pesa', ir: 'mueve' },
    { id: 'desayuno', t: 'Un desayuno rico', ic: 'manzana', ir: 'recetas' },
    { id: 'bano', t: 'Un baño relajante', ic: 'gota', ritual: 'bano' },
    { id: 'leer', t: 'Leer un ratito', ic: 'libro', min: 15, pasos: ['Busca tu libro y un rincón cómodo, con buena luz.', 'Pon el teléfono en silencio y lejos de ti.', 'Lee sin prisa. Si una frase te gusta, anótala.'] },
    { id: 'caminar', t: 'Caminar al aire libre', ic: 'sol', min: 20, pasos: ['Ponte tenis cómodos y toma agua antes de salir.', 'Camina a tu ritmo y respira profundo. Mira el cielo, los árboles, la gente.', 'Al volver, estira tus piernas un minuto y toma agua otra vez.'] },
    { id: 'respirar', t: 'Respirar y calmarme', ic: 'hoja', ritual: 'respira' },
    { id: 'unas', t: 'Arreglarme las uñas', ic: 'brillo', min: 30, pasos: ['Retira el esmalte viejo y lima tus uñas en una sola dirección.', 'Remoja tus manos en agua tibia 3 minutos y empuja las cutículas con suavidad.', 'Pon una base, dos capas de tu color favorito y un brillo. Deja secar con calma.', 'Termina con crema de manos y aceite en las cutículas.'] },
    { id: 'siesta', t: 'Una siesta corta', ic: 'lunazz', min: 20, pasos: ['Pon una alarma de 20 minutos para despertar con energía.', 'Oscurece el cuarto o cúbrete los ojos.', 'Respira lento y suelta el cuerpo, de los pies a la cabeza.'] },
    { id: 'bailar', t: 'Bailar mi canción', ic: 'musica', min: 5, pasos: ['Pon tu canción favorita, esa que te alegra el día.', 'Súbele el volumen y muévete como quieras.', 'Al terminar, respira profundo y sonríe. Ya cambió tu energía.'] },
    { id: 'arreglarme', t: 'Arreglarme bonita', ic: 'corona', min: 20, pasos: ['Escoge una ropa que te haga sentir linda, aunque te quedes en casa.', 'Peina tu cabello como más te gusta.', 'Un toque de maquillaje o de perfume. Mírate al espejo y dite algo bonito.'] },
    { id: 'cabello', t: 'Masaje en mi cabello', ic: 'cabello', ritual: 'cabello' },
    { id: 'nada', t: 'No hacer nada', ic: 'flor', min: 10, pasos: ['Siéntate o acuéstate en un lugar cómodo.', 'No tienes que producir nada. Solo estar.', 'Mira por la ventana, escucha los sonidos y deja que el tiempo pase.'] },
  ];
  function regalosHTML(f) {
    const hoy = S.regalos[f], m = MOMENTOS.find(x => x.id === hoy);
    return `<div class="regalo"><div class="seccion" style="margin-top:0">¿Qué te regalas hoy?</div>
      ${m ? `<p class="regalo-hoy">${ic('palomita')}Hoy te regalaste: <b>${m.t.toLowerCase()}</b></p>` : ''}
      <div class="regalo-chips">${MOMENTOS.map(x => `<button type="button" data-momento="${x.id}" class="${x.id === hoy ? 'on' : ''}">${ic(x.ic)}<span>${x.t}</span></button>`).join('')}</div></div>`;
  }
  function pintarMomento(id) {
    const m = MOMENTOS.find(x => x.id === id); if (!m) return ir('inicio');
    if (m.ir) return ir(m.ir);
    const r = m.ritual && RITUALES.find(x => x.id === m.ritual);
    const pasos = r ? r.pasos ? r.pasos.map(p => p[1]) : ['Busca un lugar cómodo y tranquilo.', 'Sigue el círculo: inhala, sostén y exhala.', 'Cinco minutos y vas a sentir la calma.'] : m.pasos;
    $('vista').innerHTML = `${titulo(m.t, `Te regalas ${r ? r.min : m.min} minutos para ti.`)}
      <div class="momento-ic">${ic(m.ic)}</div>
      <div class="tarjeta"><h3>${ic('corazon')}Así lo haces</h3><ol class="pasos-m">${pasos.map(p => `<li>${p}</li>`).join('')}</ol></div>
      <button type="button" class="btn grande" id="mEmpezar">${ic('play')}Empezar mi momento</button>
      <button type="button" class="btn sec" id="mYa">${ic('palomita')}Ya lo hice</button>`;
    const marcar = () => { S.regalos[hoyYmd()] = m.id; guardar(); };
    $('mEmpezar').onclick = () => {
      if (r && !completo() && r.id !== RITUAL_LIBRE) { LLAVE.bloqueo(); return; }
      marcar();
      abrirRitual(r || { id: 'momento-' + m.id, t: m.t, min: m.min, foto: 'cat-tiempo', pasos: m.pasos.map((p, i) => [['Prepárate', 'Tu momento', 'Disfrútalo', 'Para terminar'][i] || 'Tu momento', p, Math.round(m.min * 60 / m.pasos.length)]), momento: m });
    };
    $('mYa').onclick = () => { marcar(); fiesta('¡Te lo regalaste!', m.t); setTimeout(() => ofrecerFoto(m.t, 'momento'), 3100); };
  }

  // ---------- MUÉVETE ----------
  const RUTINAS = [
    { id: 'm-manana', t: 'Estiramiento de la mañana', min: 7, foto: 'cat-fisico', d: 'Para despertar el cuerpo con suavidad.', pasos: [
      ['Respira y despierta', 'De pie, con los pies separados al ancho de la cadera. Inhala subiendo los brazos y exhala bajándolos. Repite despacito.', 45],
      ['Cuello', 'Inclina la oreja hacia un hombro, luego hacia el otro. Sin forzar, con calma.', 50],
      ['Hombros', 'Haz círculos grandes con los hombros, hacia atrás y después hacia adelante.', 45],
      ['Estírate hacia el cielo', 'Entrelaza las manos arriba y estírate como si quisieras tocar el techo. Inclínate un poquito a cada lado.', 60],
      ['Giro de cintura', 'Con las manos en la cintura, gira suave el torso a un lado y al otro.', 50],
      ['Hacia el piso', 'Dobla un poco las rodillas y deja caer el torso hacia adelante, con los brazos sueltos. Sube despacito, vértebra por vértebra.', 60],
      ['Gato y vaca', 'En cuatro apoyos, arquea la espalda hacia arriba como un gatito y luego hacia abajo. Sigue tu respiración.', 60],
      ['Cierre', 'De pie, respira profundo tres veces. Tu cuerpo ya está despierto.', 40]] },
    { id: 'm-despierta', t: 'Despierta tu cuerpo', min: 10, foto: 'cat-fisico', d: 'Energía para el día, sin saltar.', pasos: [
      ['Marcha en tu lugar', 'Marcha subiendo las rodillas y moviendo los brazos.', 60],
      ['Sentadillas', 'Baja como si te fueras a sentar en una silla, con la espalda derecha. Sube apretando los glúteos.', 60],
      ['Descansa', 'Respira y toma agua.', 20],
      ['Brazos en círculos', 'Brazos estirados a los lados, haz círculos pequeños hacia adelante y luego hacia atrás.', 50],
      ['Zancadas', 'Da un paso largo hacia atrás y baja la rodilla sin tocar el piso. Alterna las piernas.', 60],
      ['Descansa', 'Respira profundo.', 20],
      ['Plancha suave', 'Apoya los antebrazos y las rodillas en el piso, con el cuerpo derecho. Aguanta lo que puedas.', 40],
      ['Puente de glúteos', 'Acostada boca arriba, rodillas dobladas. Sube la cadera apretando los glúteos y baja despacio.', 60],
      ['Estiramiento final', 'Abraza tus rodillas acostada y mécete suave de un lado al otro.', 60]] },
    { id: 'm-piernas', t: 'Piernas y glúteos en casa', min: 12, foto: 'cat-fisico', d: 'Sin equipo, solo tu cuerpo.', pasos: [
      ['Calienta', 'Marcha en tu lugar y mueve los brazos.', 60],
      ['Sentadillas', 'Baja despacio y sube apretando los glúteos.', 60],
      ['Patada de glúteo', 'En cuatro apoyos, sube una pierna doblada hacia el techo. 30 segundos cada lado.', 60],
      ['Descansa', 'Respira y toma agua.', 25],
      ['Puente de glúteos', 'Sube la cadera, aprieta arriba dos segundos y baja.', 60],
      ['Abre las piernas', 'Acostada de lado, sube la pierna de arriba estirada. 30 segundos cada lado.', 60],
      ['Sentadilla sostenida', 'Baja a media sentadilla y quédate ahí. Respira.', 40],
      ['Descansa', 'Sacude las piernas.', 25],
      ['Zancadas hacia atrás', 'Alterna las piernas con calma.', 60],
      ['Estira', 'Estira la parte de atrás de las piernas y los glúteos. Respira profundo.', 90]] },
    { id: 'm-abdomen', t: 'Abdomen suave', min: 8, foto: 'cat-fisico', d: 'Fuerza en el centro, cuidando tu espalda.', pasos: [
      ['Respira con el abdomen', 'Acostada boca arriba, pon las manos en tu barriga. Al exhalar, mete el ombligo hacia adentro.', 50],
      ['Marcha acostada', 'Rodillas dobladas en el aire, baja un pie a tocar el piso y vuelve. Alterna.', 60],
      ['Abdominal corto', 'Sube solo los hombros del piso, mirando al techo. Baja despacio.', 50],
      ['Descansa', 'Abraza tus rodillas.', 20],
      ['Bicho muerto', 'Brazos al techo y rodillas dobladas. Estira un brazo y la pierna contraria, despacio. Alterna.', 60],
      ['Plancha suave', 'Antebrazos y rodillas en el piso, cuerpo derecho. Aguanta.', 40],
      ['Estiramiento de cobra', 'Boca abajo, apoya las manos y sube el pecho suave. Respira.', 50],
      ['Postura del niño', 'Siéntate sobre tus talones y estira los brazos adelante. Descansa.', 60]] },
    { id: 'm-espalda', t: 'Espalda feliz', min: 10, foto: 'cat-emocional', d: 'Para soltar la tensión de estar sentada.', pasos: [
      ['Respira', 'Sentada derechita, respira profundo tres veces.', 40],
      ['Gato y vaca', 'En cuatro apoyos, arquea y redondea la espalda siguiendo tu respiración.', 70],
      ['Hilo en la aguja', 'En cuatro apoyos, pasa un brazo por debajo del otro y apoya el hombro. 30 segundos cada lado.', 70],
      ['Postura del niño', 'Sentada sobre los talones, estira los brazos adelante y descansa la frente.', 70],
      ['Giro acostada', 'Boca arriba, deja caer las rodillas a un lado y mira al otro. Cambia de lado.', 80],
      ['Rodillas al pecho', 'Abrázalas y mécete suave.', 60],
      ['Cierre', 'Quédate acostada, respira y siente tu espalda más suelta.', 60]] },
    { id: 'm-noche', t: 'Estiramiento de la noche', min: 8, foto: 'cat-descanso', d: 'Para dormir relajada.', pasos: [
      ['Respira', 'Sentada en la cama, respira lento: inhala en 4 y exhala en 6.', 50],
      ['Cuello y hombros', 'Inclina la cabeza a cada lado y baja los hombros lejos de las orejas.', 60],
      ['Mariposa', 'Junta las plantas de los pies y deja caer las rodillas. Inclínate un poquito hacia adelante.', 60],
      ['Piernas estiradas', 'Estira las piernas y llévate hacia adelante, sin forzar.', 60],
      ['Giro suave', 'Acostada, deja caer las rodillas a un lado y luego al otro.', 70],
      ['Piernas en la pared', 'Si puedes, sube las piernas apoyadas en la pared o en la cabecera. Descansa.', 90],
      ['Buenas noches', 'Acuéstate, suelta todo el cuerpo y respira. Ya está listo para dormir.', 60]] },
  ];
  const RUTINA_LIBRE = 'm-manana';
  function empezarRutina(r) {
    if (!r) return; if (!completo() && r.id !== RUTINA_LIBRE) { LLAVE.bloqueo(); return; }
    abrirRitual({ ...r, alTexto: r.t });
  }
  function pintarMueve() {
    const hechas = S.rituales[hoyYmd()] || [];
    $('vista').innerHTML = `${titulo('Muévete', 'Rutinas cortas en casa, con reloj y paso a paso.')}
      <div class="rituales">${RUTINAS.map(r => `<button type="button" class="ritual-c" data-rutina="${r.id}">
        <img src="/planner/img/${r.foto}.webp" alt=""><div class="ritual-info"><b>${r.t}</b><small>${r.d}</small>
        <span class="chip-min">${ic('reloj')}${r.min} min${hechas.includes(r.id) ? ' · ' + ic('palomita') + 'Hoy' : ''}</span></div>
        <span class="play-c">${!completo() && r.id !== RUTINA_LIBRE ? ic('corona') : ic('play')}</span></button>`).join('')}</div>
      <p class="nota">Muévete a tu ritmo. Si algo te duele, para. Si tienes alguna condición de salud o estás embarazada, consulta antes a tu médico.</p>`;
    $('vista').querySelectorAll('[data-rutina]').forEach(b => b.onclick = () => empezarRutina(RUTINAS.find(r => r.id === b.dataset.rutina)));
  }

  // ---------- RECETAS PARA CUIDARME ----------
  const RECETAS = [
    { id: 'r-fresa', g: 'Smoothies', t: 'Smoothie de fresa y avena', min: 5, por: 1, c: '#F4B6C7', i: ['1 taza de fresas', '1/2 banana', '2 cucharadas de avena', '1 taza de leche o bebida de almendra', '1 cucharadita de miel (opcional)', 'Hielo al gusto'], p: ['Pon todo en la licuadora.', 'Licúa hasta que quede cremoso.', 'Sírvelo en tu vaso favorito y disfrútalo despacito.'], tip: 'Con fresas congeladas queda más espeso y frío, sin necesidad de hielo.' },
    { id: 'r-tropical', g: 'Smoothies', t: 'Smoothie tropical', min: 5, por: 1, c: '#F9D78A', i: ['1 taza de mango', '1/2 taza de piña', '1/2 banana', '1 taza de agua de coco o leche', 'Jugo de 1/2 limón'], p: ['Pon todo en la licuadora.', 'Licúa hasta que esté suave.', 'Sírvelo bien frío.'], tip: 'Ponle un toque de jengibre rallado si te gusta con picardía.' },
    { id: 'r-cacao', g: 'Smoothies', t: 'Smoothie de banana y cacao', min: 5, por: 1, c: '#C9A27E', i: ['1 banana congelada', '1 cucharada de cacao en polvo', '1 cucharada de mantequilla de maní', '1 taza de leche', 'Canela al gusto'], p: ['Pon todo en la licuadora.', 'Licúa hasta que quede cremoso, como un batido.', 'Espolvorea canela por encima.'], tip: 'Sabe a postre, pero te deja llena hasta el mediodía.' },
    { id: 'r-frutos', g: 'Smoothies', t: 'Smoothie de frutos rojos', min: 5, por: 1, c: '#C9708F', i: ['1 taza de frutos rojos congelados', '1/2 taza de yogur natural', '1/2 taza de leche', '1 cucharada de semillas de chía', '1 cucharadita de miel'], p: ['Pon todo en la licuadora.', 'Licúa hasta que quede liso.', 'Déjalo reposar un minuto para que la chía se hidrate.'], tip: 'Un color precioso para la foto de tu álbum.' },
    { id: 'r-bowlmango', g: 'Bowls', t: 'Bowl de smoothie de mango', min: 10, por: 1, c: '#F9C77A', i: ['1 taza de mango congelado', '1/2 banana congelada', '1/4 taza de yogur', 'Para decorar: fresas, coco rallado, granola y semillas'], p: ['Licúa el mango, la banana y el yogur. Debe quedar espeso, como helado.', 'Sírvelo en un bowl.', 'Decora por encima con las frutas, el coco, la granola y las semillas en filas bonitas.'], tip: 'Usa poco líquido: así se queda espeso y las frutas no se hunden.' },
    { id: 'r-acai', g: 'Bowls', t: 'Bowl de açaí', min: 10, por: 1, c: '#8E4A7A', i: ['1 paquete de açaí congelado', '1/2 banana', '1/4 taza de leche', 'Para decorar: banana en rodajas, fresas, granola y miel'], p: ['Licúa el açaí con la banana y un chorrito de leche.', 'Sírvelo en un bowl.', 'Decora con la fruta, la granola y un hilo de miel.'], tip: 'Lo encuentras congelado en el supermercado, junto a las frutas.' },
    { id: 'r-yogur', g: 'Bowls', t: 'Bowl de yogur con frutas', min: 5, por: 1, c: '#F6E7D8', i: ['1 taza de yogur griego', '1/2 taza de frutas picadas', '2 cucharadas de granola', '1 cucharadita de miel', 'Semillas de chía o almendras'], p: ['Pon el yogur en un bowl.', 'Acomoda encima las frutas, la granola y las semillas.', 'Termina con un hilo de miel.'], tip: 'Prepara las frutas picadas la noche anterior y ahorras tiempo en la mañana.' },
    { id: 'r-avenabowl', g: 'Bowls', t: 'Bowl de avena caliente', min: 10, por: 1, c: '#E8D3B4', i: ['1/2 taza de avena', '1 taza de leche', '1/2 banana en rodajas', 'Canela', 'Nueces o almendras', '1 cucharadita de miel o sirope'], p: ['Cocina la avena con la leche a fuego medio, moviendo, unos 5 minutos.', 'Sírvela en un bowl con canela.', 'Decora con la banana, las nueces y la miel.'], tip: 'Perfecto para las mañanas frías: calientito y reconfortante.' },
    { id: 'r-avena', g: 'Desayunos', t: 'Avena de la noche', min: 5, por: 1, c: '#EED9C4', i: ['1/2 taza de avena', '1/2 taza de leche', '1/4 taza de yogur', '1 cucharada de chía', '1 cucharadita de miel', 'Fruta para la mañana'], p: ['En un frasco, mezcla la avena, la leche, el yogur, la chía y la miel.', 'Tápalo y déjalo en la nevera toda la noche.', 'En la mañana, ponle fruta encima y listo.'], tip: 'Haz 3 frascos el domingo y tienes desayuno para media semana.' },
    { id: 'r-tostada', g: 'Desayunos', t: 'Tostada de aguacate y huevo', min: 10, por: 1, c: '#B7CFA0', i: ['1 rebanada de pan integral', '1/2 aguacate', '1 huevo', 'Sal, pimienta y un toque de limón', 'Hojuelas de chile (opcional)'], p: ['Tuesta el pan.', 'Machaca el aguacate con sal, pimienta y limón, y úntalo en el pan.', 'Cocina el huevo como más te guste y ponlo encima.'], tip: 'Un huevo con la yema suavecita la hace digna de cafetería.' },
    { id: 'r-pancakes', g: 'Desayunos', t: 'Pancakes de banana y avena', min: 15, por: 2, c: '#F2CE9B', i: ['1 banana madura', '2 huevos', '1/2 taza de avena', 'Canela', 'Para servir: fruta y miel'], p: ['Licúa la banana, los huevos, la avena y la canela.', 'En un sartén caliente con un poquito de aceite, cocina pancakes pequeños, 2 minutos por lado.', 'Sírvelos con fruta y un hilo de miel.'], tip: 'Mientras más madura la banana, más dulces quedan.' },
    { id: 'r-espinaca', g: 'Desayunos', t: 'Huevos revueltos con espinaca', min: 10, por: 1, c: '#CFE2B8', i: ['2 huevos', '1 puñado de espinaca', '1/4 de cebolla picada', 'Queso fresco', 'Sal y pimienta'], p: ['Sofríe la cebolla un minuto en un sartén.', 'Agrega la espinaca hasta que se marchite.', 'Añade los huevos batidos y mueve suave. Termina con queso fresco.'], tip: 'Acompáñalos con una tostada o con aguacate.' },
    { id: 'r-chia', g: 'Desayunos', t: 'Pudín de chía', min: 5, por: 1, c: '#F3DCE4', i: ['3 cucharadas de semillas de chía', '3/4 de taza de leche de coco o almendra', '1 cucharadita de vainilla', '1 cucharadita de miel', 'Frutas para decorar'], p: ['Mezcla la chía, la leche, la vainilla y la miel en un vaso.', 'Revuelve otra vez a los 5 minutos para que no se hagan grumos.', 'Déjalo en la nevera mínimo 2 horas o toda la noche. Decora con frutas.'], tip: 'Sírvelo en un vasito de cristal: queda precioso.' },
    { id: 'r-parfait', g: 'Desayunos', t: 'Parfait en vasito', min: 5, por: 1, c: '#F7D2DD', i: ['1 taza de yogur', '1/2 taza de frutos rojos', '1/4 taza de granola', 'Miel'], p: ['En un vaso de cristal, pon una capa de yogur.', 'Luego una de fruta y otra de granola.', 'Repite las capas y termina con miel.'], tip: 'Pon la granola justo antes de comerlo para que quede crujiente.' },
  ];
  const RECETAS_LIBRES = ['r-fresa', 'r-yogur', 'r-avena'];
  // fotos y recetas nuevas que Eyre sube desde su panel (se guardan aquí para verlas sin internet)
  const COLOR_G = { Smoothies: '#F4B6C7', Bowls: '#F9D78A', Desayunos: '#EED9C4' };
  const esNueva = r => r.creado && Date.now() / 1000 - r.creado < 30 * 86400;
  const fotoRec = r => r.foto || (r.id.startsWith('n-') ? '/planner/img/loto.webp' : `/planner/img/rec/${r.id}.webp`);
  function mezclarRecetas(lista) {
    (lista || []).forEach(x => {
      const ya = RECETAS.find(r => r.id === x.id);
      if (x.id.startsWith('n-')) { const r = { id: x.id, g: x.g, t: x.t, min: x.min, por: x.por, c: COLOR_G[x.g] || '#F3DCE4', i: x.i, p: x.p, tip: x.tip, foto: x.foto, creado: x.creado }; if (ya) Object.assign(ya, r); else RECETAS.unshift(r); }
      else if (ya) ya.foto = x.foto;
    });
  }
  try { mezclarRecetas(JSON.parse(localStorage.getItem('ef-planner-recetas') || '[]')); } catch (e) { }
  fetch('/api/planner/recetas').then(r => r.json()).then(l => {
    if (!Array.isArray(l)) return;
    let antes = null; try { antes = localStorage.getItem('ef-planner-recetas'); } catch (e) { }
    if (antes === JSON.stringify(l)) return;
    RECETAS.forEach(r => { if (!r.id.startsWith('n-')) delete r.foto; });
    for (let i = RECETAS.length - 1; i >= 0; i--) if (RECETAS[i].id.startsWith('n-') && !l.some(x => x.id === RECETAS[i].id)) RECETAS.splice(i, 1);
    mezclarRecetas(l); try { localStorage.setItem('ef-planner-recetas', JSON.stringify(l)); } catch (e) { }
    if (['recetas', 'inicio'].includes(vistaActual)) ir(vistaActual);
  }).catch(() => { });
  let recGrupo = 'Todas';
  function pintarRecetas() {
    const grupos = ['Todas', 'Favoritas', 'Smoothies', 'Bowls', 'Desayunos'];
    const lista = RECETAS.filter(r => recGrupo === 'Todas' || (recGrupo === 'Favoritas' ? S.recetasFav[r.id] : r.g === recGrupo));
    $('vista').innerHTML = `${titulo('Recetas para cuidarme', 'Smoothies, bowls y desayunos ricos y fáciles.')}
      <div class="tabs secc">${grupos.map(g => `<button type="button" data-rg="${g}" class="${g === recGrupo ? 'on' : ''}">${g}</button>`).join('')}</div>
      <div class="recetas">${lista.map(r => `<button type="button" class="rec-c" data-rec="${r.id}" style="--c:${r.c}">
        <span class="rec-dib"><img src="${fotoRec(r)}" alt="" loading="lazy">${esNueva(r) ? '<em class="nueva">✨ Nueva</em>' : ''}</span>
        <b>${r.t}</b><small>${r.g} · ${r.min} min</small>${S.recetasFav[r.id] ? `<i class="fav">${ic('corazon')}</i>` : ''}${!completo() && !RECETAS_LIBRES.includes(r.id) ? `<i class="cand">${ic('corona')}</i>` : ''}</button>`).join('') || '<p class="vacio">Toca el corazón de una receta para guardarla aquí.</p>'}</div>`;
    $('vista').querySelectorAll('[data-rg]').forEach(b => b.onclick = () => { recGrupo = b.dataset.rg; pintarRecetas(); });
    $('vista').querySelectorAll('[data-rec]').forEach(b => b.onclick = () => ir('receta', b.dataset.rec));
  }
  function pintarReceta(id) {
    const r = RECETAS.find(x => x.id === id); if (!r) return ir('recetas');
    if (!completo() && !RECETAS_LIBRES.includes(r.id)) { LLAVE.bloqueo(); return ir('recetas'); }
    $('vista').innerHTML = `${titulo(r.t, `${r.g} · ${r.min} minutos · ${r.por === 1 ? '1 porción' : r.por + ' porciones'}`)}
      <div class="rec-banda" style="--c:${r.c}"><img src="${fotoRec(r)}" alt=""><button type="button" class="rec-favb ${S.recetasFav[r.id] ? 'on' : ''}" id="rFav" aria-label="Favorita">${ic('corazon')}</button></div>
      <div class="tarjeta"><h3>${ic('bolsa')}Ingredientes</h3><ul class="ingr">${r.i.map(x => `<li>${x}</li>`).join('')}</ul>
        <button type="button" class="btn mini sec" id="rCompras">${ic('mas')}Pasar a mi lista de compras</button></div>
      <div class="tarjeta"><h3>${ic('pluma')}Cómo se hace</h3><ol class="pasos-m">${r.p.map(x => `<li>${x}</li>`).join('')}</ol></div>
      <div class="tip">${ic('brillo')}<p><b>Tip:</b> ${r.tip}</p></div>
      <button type="button" class="btn grande" id="rHecha">${ic('foto')}¡Lo preparé!</button>`;
    $('rFav').onclick = () => { if (S.recetasFav[r.id]) delete S.recetasFav[r.id]; else S.recetasFav[r.id] = true; guardar(); $('rFav').classList.toggle('on', !!S.recetasFav[r.id]); popear('#rFav'); };
    $('rCompras').onclick = () => {
      const l = listaDe('super'), ya = new Set(l.map(x => x.t.toLowerCase())); let n = 0;
      r.i.forEach(t => { const lim = t.replace(/^[\d/½¼¾ ]+(tazas?|cucharadas?|cucharaditas?|rebanadas?|paquetes?|puñados?|de)?\s*(de\s+)?/i, '').replace(/\s*\(.*\)$/, '').replace(/^Para (decorar|servir):\s*/i, ''); const t2 = lim.charAt(0).toUpperCase() + lim.slice(1); if (t2 && !ya.has(t2.toLowerCase())) { l.push({ id: nuevoId(), t: t2.slice(0, 50), ok: false }); ya.add(t2.toLowerCase()); n++; } });
      guardar(); aviso(n ? `Agregué ${n} cositas a tu lista de compras` : 'Ya estaba todo en tu lista');
    };
    $('rHecha').onclick = () => { S.regalos[hoyYmd()] = 'desayuno'; guardar(); fiesta('¡Qué rico!', r.t); setTimeout(() => ofrecerFoto(r.t, 'receta'), 3100); };
  }

  // ---------- ESCRIBIR Y ORGANIZAR ----------
  const BLOQ = ['menu', 'finanzas', 'tablero'];
  const autoGuardar = (() => { let t = 0; return () => { clearTimeout(t); t = setTimeout(guardar, 400); }; })();
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
  const dinero = n => (n < 0 ? '–' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // --- Mi día ---
  let diaVer = null;
  function pintarDia() {
    const hoy = hoyYmd(), f = diaVer && diaVer <= masDias(hoy, 30) ? diaVer : hoy, d = S.dias[f] || {}, prio = d.prio || ['', '', ''], hs = d.horas || {};
    const horas = []; for (let h = 6; h <= 22; h++) horas.push(h);
    const citas = S.citas.filter(c => c.fecha === f);
    $('vista').innerHTML = `${titulo('Mi día', 'Organiza tu día con calma.')}
      <div class="fechas"><button type="button" class="flecha" id="dyAnt" aria-label="Día anterior">${ic('atras')}</button><b>${f === hoy ? 'Hoy, ' : ''}${fechaLarga(f)}</b><button type="button" class="flecha der" id="dySig" aria-label="Día siguiente">${ic('atras')}</button></div>
      <div class="tarjeta"><h3>${ic('estrella')}Mis 3 prioridades</h3>${prio.map((p, i) => `<div class="grat"><span>${i + 1}</span><input class="campo" data-prio="${i}" maxlength="80" value="${esc(p)}" placeholder="${['Lo más importante de hoy', 'Si me da tiempo', 'Algo para mí'][i]}"></div>`).join('')}</div>
      ${citas.length ? `<div class="tarjeta"><h3>${ic('calcita')}Mis citas de hoy</h3>${citas.map(c => `<p class="cita-l"><b>${horaTexto(c.h, c.m)} ${ampm(c.h)}</b> ${esc(c.titulo)}</p>`).join('')}</div>` : ''}
      <div class="tarjeta"><h3>${ic('reloj')}Mi horario</h3><div class="horario">${horas.map(h => `<label><span>${h > 12 ? h - 12 : h}${h < 12 ? 'am' : 'pm'}</span><input class="campo" data-h="${h}" maxlength="80" value="${esc(hs[h] || '')}"></label>`).join('')}</div></div>
      <div class="tarjeta"><h3>${ic('pluma')}Notas del día</h3><textarea class="campo nota-d" id="dyNota" rows="4" maxlength="2000" placeholder="Lo que no quiero olvidar…">${esc(d.notas || '')}</textarea></div>`;
    $('dyAnt').onclick = () => { diaVer = masDias(f, -1); pintarDia(); };
    $('dySig').onclick = () => { diaVer = masDias(f, 1); pintarDia(); };
    const leer = () => { const x = S.dias[f] || (S.dias[f] = {}); x.prio = [...$('vista').querySelectorAll('[data-prio]')].map(i => i.value); x.horas = {}; $('vista').querySelectorAll('[data-h]').forEach(i => { if (i.value.trim()) x.horas[i.dataset.h] = i.value; }); x.notas = $('dyNota').value; autoGuardar(); };
    $('vista').querySelectorAll('[data-prio], [data-h], #dyNota').forEach(i => i.oninput = leer);
  }

  // --- Mis metas ---
  function pintarMetas() {
    $('vista').innerHTML = `${titulo('Mis metas', 'Escríbelas, mira tu avance y celebra.')}
      <button type="button" class="btn grande" id="mtNueva">${ic('mas')}Nueva meta</button>
      ${S.metas.length ? S.metas.map(m => {
        const ult = m.reg && m.reg.length ? m.reg[m.reg.length - 1].v : m.inicio, tiene = m.meta != null && m.inicio != null && m.meta !== m.inicio;
        const pct = tiene ? Math.max(0, Math.min(1, (ult - m.inicio) / (m.meta - m.inicio))) : (m.lograda ? 1 : 0);
        return `<button type="button" class="tarjeta meta-c" data-meta="${m.id}"><h3>${ic(m.lograda ? 'medalla' : 'meta')}${esc(m.t)}</h3>
          ${m.porque ? `<p class="meta-porque">«${esc(m.porque)}»</p>` : ''}
          ${tiene ? `<div class="meta-nums"><span>Empecé: <b>${m.inicio} ${esc(m.unidad || '')}</b></span><span>Voy: <b>${ult} ${esc(m.unidad || '')}</b></span><span>Meta: <b>${m.meta} ${esc(m.unidad || '')}</b></span></div>` : ''}
          <div class="barra"><i style="width:${Math.round(pct * 100)}%"></i></div><small>${m.lograda ? '¡Lograda!' : Math.round(pct * 100) + '%'}${m.fecha ? ' · para el ' + fechaCorta(m.fecha) : ''}</small></button>`;
      }).join('') : '<p class="vacio">Escribe tu primera meta: bajar unas libras, ahorrar, leer más, dormir mejor… lo que tú quieras.</p>'}`;
    $('mtNueva').onclick = () => { if (!completo() && S.metas.length >= 1) { LLAVE.bloqueo(); return; } hojaMeta(); };
    $('vista').querySelectorAll('[data-meta]').forEach(b => b.onclick = () => hojaMeta(S.metas.find(m => m.id === b.dataset.meta)));
  }
  function hojaMeta(m) {
    const nueva = !m; m = m || { id: nuevoId(), t: '', porque: '', fecha: '', unidad: '', inicio: null, meta: null, reg: [] };
    abrirHoja(`<h3>${nueva ? 'Nueva meta' : 'Mi meta'}</h3>
      <label class="et">Mi meta</label><input class="campo" id="mT" maxlength="80" value="${esc(m.t)}" placeholder="Ej.: Bajar 8 libras">
      <label class="et">¿Por qué la quiero?</label><textarea class="campo" id="mP" rows="2" maxlength="300" placeholder="Ej.: para sentirme ligera y con energía">${esc(m.porque || '')}</textarea>
      <label class="et">¿Para cuándo?</label><input class="campo" id="mF" type="date" value="${m.fecha || ''}">
      <label class="et">Si se mide con números (opcional)</label>
      <div class="tres"><input class="campo" id="mI" inputmode="decimal" placeholder="Empiezo" value="${m.inicio ?? ''}"><input class="campo" id="mM" inputmode="decimal" placeholder="Meta" value="${m.meta ?? ''}"><input class="campo" id="mU" maxlength="12" placeholder="libras, $…" value="${esc(m.unidad || '')}"></div>
      ${!nueva && m.meta != null ? `<label class="et">Anotar cómo voy hoy</label><div class="tres"><input class="campo" id="mV" inputmode="decimal" placeholder="Hoy voy en…"><button type="button" class="btn" id="mAnotar">Anotar</button></div>
        ${m.reg.length ? `<div class="meta-reg">${m.reg.slice(-6).reverse().map(r => `<span>${fechaCorta(r.f)}: <b>${r.v} ${esc(m.unidad || '')}</b></span>`).join('')}</div>` : ''}` : ''}
      ${!nueva ? `<label class="check-l"><input type="checkbox" id="mL" ${m.lograda ? 'checked' : ''}> ¡La logré!</label>` : ''}
      <div class="acciones">${nueva ? '<button type="button" class="btn sec" id="mNo">Cancelar</button>' : '<button type="button" class="btn sec" id="mBorrar">Borrar</button>'}<button type="button" class="btn" id="mOk">Guardar</button></div>`);
    const tomar = () => { m.t = $('mT').value.trim(); m.porque = $('mP').value.trim(); m.fecha = $('mF').value; m.inicio = num($('mI').value); m.meta = num($('mM').value); m.unidad = $('mU').value.trim(); };
    $('mOk').onclick = () => {
      tomar(); if (!m.t) { aviso('Escribe tu meta'); return; }
      const antes = m.lograda; if ($('mL')) m.lograda = $('mL').checked;
      if (nueva) S.metas.push(m); guardar(); cerrarHoja(); pintarMetas();
      if (m.lograda && !antes) fiesta('¡Meta lograda!', m.t);
    };
    if ($('mNo')) $('mNo').onclick = cerrarHoja;
    if ($('mBorrar')) $('mBorrar').onclick = () => { if (!confirm('¿Borrar esta meta?')) return; S.metas = S.metas.filter(x => x.id !== m.id); guardar(); cerrarHoja(); pintarMetas(); };
    if ($('mAnotar')) $('mAnotar').onclick = () => {
      const v = num($('mV').value); if (v == null) { aviso('Escribe un número'); return; }
      tomar(); const f = hoyYmd(); m.reg = (m.reg || []).filter(r => r.f !== f); m.reg.push({ f, v }); guardar(); cerrarHoja(); pintarMetas();
      const ok = m.meta > m.inicio ? v >= m.meta : v <= m.meta; if (ok) fiesta('¡Llegaste a tu meta!', m.t); else aviso('Anotado. ¡Vas muy bien!');
    };
  }

  // --- Mis notas ---
  function pintarNotas() {
    const ls = S.notas.slice().sort((a, b) => b.ts - a.ts);
    $('vista').innerHTML = `${titulo('Mis notas', 'Un lugar para escribir lo que quieras.')}
      <button type="button" class="btn grande" id="ntNueva">${ic('pluma')}Escribir una nota</button>
      ${ls.length ? `<div class="notas">${ls.map(n => `<button type="button" class="nota-c" data-nota="${n.id}"><b>${esc(n.t || 'Sin título')}</b><p>${esc((n.txt || '').slice(0, 110))}</p><small>${fechaCorta(ymd(new Date(n.ts)))}</small></button>`).join('')}</div>` : '<p class="vacio">Tus ideas, tus listas, lo que sientes… todo cabe aquí.</p>'}`;
    $('ntNueva').onclick = () => { if (!completo() && S.notas.length >= 3) { LLAVE.bloqueo(); return; } ir('nota'); };
    $('vista').querySelectorAll('[data-nota]').forEach(b => b.onclick = () => ir('nota', b.dataset.nota));
  }
  function pintarNota(id) {
    let n = S.notas.find(x => x.id === id);
    $('vista').innerHTML = `${titulo(n ? 'Mi nota' : 'Nota nueva', '')}
      <div class="tarjeta hoja-nota"><input class="campo nota-t" id="nT" maxlength="80" placeholder="Título" value="${esc(n ? n.t : '')}">
      <textarea class="campo nota-d" id="nX" rows="14" maxlength="8000" placeholder="Escribe aquí…">${esc(n ? n.txt : '')}</textarea>
      <p class="guardado" id="nG">${ic('palomita')}Guardado</p></div>
      ${n ? `<button type="button" class="dejar" id="nB">Borrar esta nota</button>` : ''}`;
    const escribir = () => {
      if (!n) { n = { id: nuevoId(), t: '', txt: '', ts: Date.now() }; S.notas.push(n); }
      n.t = $('nT').value; n.txt = $('nX').value; n.ts = Date.now(); autoGuardar();
      const g = $('nG'); g.classList.remove('ver'); void g.offsetWidth; g.classList.add('ver');
    };
    $('nT').oninput = escribir; $('nX').oninput = escribir;
    if ($('nB')) $('nB').onclick = () => { if (!confirm('¿Borrar esta nota?')) return; S.notas = S.notas.filter(x => x.id !== n.id); guardar(); ir('notas'); };
    if (!n) setTimeout(() => $('nT').focus(), 300);
  }

  // --- Menú de la semana ---
  const COMIDAS = [['des', 'Desayuno'], ['alm', 'Almuerzo'], ['cen', 'Cena'], ['mer', 'Merienda']];
  const DIAS_SEM = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  let menuSem = 0;
  function lunesDe(off) { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7); return ymd(d); }
  function pintarMenu() {
    if (!completo()) { LLAVE.bloqueo(); return ir('inicio'); }
    const lun = lunesDe(menuSem), sem = S.menu[lun] || {};
    $('vista').innerHTML = `${titulo('Menú de la semana', 'Organiza lo que vas a comer y compra solo lo que necesitas.')}
      <div class="fechas"><button type="button" class="flecha" id="muAnt">${ic('atras')}</button><b>Semana del ${fechaCorta(lun)}</b><button type="button" class="flecha der" id="muSig">${ic('atras')}</button></div>
      ${DIAS_SEM.map((dn, i) => `<div class="tarjeta menu-dia"><h3>${dn}</h3>${COMIDAS.map(([k, t]) => `<label class="menu-f"><span>${t}</span><input class="campo" list="recLista" data-d="${i}" data-c="${k}" maxlength="80" value="${esc((sem[i] || {})[k] || '')}"></label>`).join('')}</div>`).join('')}
      <datalist id="recLista">${RECETAS.map(r => `<option value="${r.t}">`).join('')}</datalist>
      <button type="button" class="btn grande" id="muCompras">${ic('bolsa')}Pasar las recetas a mi lista de compras</button>`;
    $('muAnt').onclick = () => { menuSem--; pintarMenu(); }; $('muSig').onclick = () => { menuSem++; pintarMenu(); };
    $('vista').querySelectorAll('[data-d]').forEach(i => i.oninput = () => { const s = S.menu[lun] || (S.menu[lun] = {}); const d = s[i.dataset.d] || (s[i.dataset.d] = {}); d[i.dataset.c] = i.value; autoGuardar(); });
    $('muCompras').onclick = () => {
      const s = S.menu[lun] || {}, usadas = RECETAS.filter(r => Object.values(s).some(d => Object.values(d || {}).some(v => v && v.toLowerCase() === r.t.toLowerCase())));
      if (!usadas.length) { aviso('Escoge recetas de la lista al escribir tu menú'); return; }
      const l = listaDe('super'), ya = new Set(l.map(x => x.t.toLowerCase())); let n = 0;
      usadas.forEach(r => r.i.forEach(t => { const lim = t.replace(/^[\d/½¼¾ ]+(tazas?|cucharadas?|cucharaditas?|rebanadas?|paquetes?|puñados?|de)?\s*(de\s+)?/i, '').replace(/\s*\(.*\)$/, '').replace(/^Para (decorar|servir):\s*/i, ''); const t2 = lim.charAt(0).toUpperCase() + lim.slice(1); if (t2 && !ya.has(t2.toLowerCase())) { l.push({ id: nuevoId(), t: t2.slice(0, 50), ok: false }); ya.add(t2.toLowerCase()); n++; } }));
      guardar(); aviso(n ? `Agregué ${n} cositas a tu lista de compras` : 'Ya estaba todo en tu lista');
    };
  }

  // --- Mis finanzas ---
  const CATS_G = ['Casa', 'Comida', 'Transporte', 'Cuidado personal', 'Salud', 'Niños', 'Ropa', 'Salidas', 'Deudas', 'Ahorro', 'Otros'];
  let finMes = null;
  function pintarFinanzas() {
    if (!completo()) { LLAVE.bloqueo(); return ir('inicio'); }
    if (!finMes) finMes = hoyYmd().slice(0, 7);
    const [y, m] = finMes.split('-').map(Number), F = S.finanzas[finMes] || { ing: [], gas: [] };
    const ti = F.ing.reduce((a, x) => a + (x.v || 0), 0), tg = F.gas.reduce((a, x) => a + (x.v || 0), 0);
    const porCat = {}; F.gas.forEach(x => { porCat[x.cat] = (porCat[x.cat] || 0) + (x.v || 0); });
    $('vista').innerHTML = `${titulo('Mis finanzas', 'Lo que entra, lo que sale y lo que te queda.')}
      <div class="fechas"><button type="button" class="flecha" id="fiAnt">${ic('atras')}</button><b>${cap(MESES[m - 1])} ${y}</b><button type="button" class="flecha der" id="fiSig">${ic('atras')}</button></div>
      <div class="stats fin"><div><b>${dinero(ti)}</b><small>me entró</small></div><div><b>${dinero(tg)}</b><small>gasté</small></div><div class="${ti - tg < 0 ? 'neg' : ''}"><b>${dinero(ti - tg)}</b><small>me queda</small></div></div>
      ${tg ? `<div class="tarjeta"><h3>${ic('barras')}¿En qué se me va?</h3>${Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="barra-fila"><div class="info"><div><span>${c}</span><span>${dinero(v)}</span></div><div class="barra"><i style="width:${Math.round(v / tg * 100)}%"></i></div></div></div>`).join('')}</div>` : ''}
      ${[['ing', 'Lo que me entra', 'dinero'], ['gas', 'Lo que gasto', 'bolsa']].map(([k, t, i]) => `<div class="tarjeta"><h3>${ic(i)}${t}</h3>
        ${F[k].map(x => `<div class="fin-l"><span>${esc(x.t)}${x.cat ? `<small>${x.cat}</small>` : ''}</span><b>${dinero(x.v)}</b><button type="button" class="x" data-quitar="${k}:${x.id}" aria-label="Quitar">×</button></div>`).join('') || '<p class="vacio">Nada todavía.</p>'}
        <form class="fin-f" data-f="${k}"><input class="campo" name="t" maxlength="50" placeholder="${k === 'ing' ? 'Ej.: Mi sueldo' : 'Ej.: Supermercado'}" required><input class="campo" name="v" inputmode="decimal" placeholder="$" required>${k === 'gas' ? `<select class="campo" name="c">${CATS_G.map(c => `<option>${c}</option>`).join('')}</select>` : ''}<button type="submit" class="btn mini">${ic('mas')}</button></form></div>`).join('')}`;
    $('fiAnt').onclick = () => { finMes = ymd(new Date(y, m - 2, 1)).slice(0, 7); pintarFinanzas(); };
    $('fiSig').onclick = () => { finMes = ymd(new Date(y, m, 1)).slice(0, 7); pintarFinanzas(); };
    $('vista').querySelectorAll('.fin-f').forEach(f => f.onsubmit = e => {
      e.preventDefault(); const v = num(f.v.value); if (v == null) { aviso('Escribe la cantidad'); return; }
      const X = S.finanzas[finMes] || (S.finanzas[finMes] = { ing: [], gas: [] }); X[f.dataset.f].push({ id: nuevoId(), t: f.t.value.trim(), v, cat: f.c ? f.c.value : '' }); guardar(); pintarFinanzas();
    });
    $('vista').querySelectorAll('[data-quitar]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.quitar.split(':'); S.finanzas[finMes][k] = S.finanzas[finMes][k].filter(x => x.id !== id); guardar(); pintarFinanzas(); });
  }

  // --- Mi tablero (collage para visualizar lo que quiero) ---
  const FONDOS_T = [['corcho', 'Corcho'], ['rasgado-rosa', 'Rasgado'], ['lunares', 'Lunares'], ['marco-rosas', 'Rosas'], ['cuadros-rosa', 'Cuadritos'], ['kraft', 'Kraft']];
  let tSel = null;
  async function pintarTablero() {
    if (!completo()) { LLAVE.bloqueo(); return ir('inicio'); }
    S.tableroFondo = S.tableroFondo || 'corcho';
    const fotos = await fotosTodas(), porId = Object.fromEntries(fotos.map(f => [f.id, f]));
    S.tablero = S.tablero.filter(it => it.tipo !== 'foto' || porId[it.fid]);
    $('vista').innerHTML = `${titulo('Mi tablero', 'Pon tus fotos y frases: visualiza lo que quieres lograr.')}
      <div class="tablero" id="tab" style="background-image:url(/static/fondos/${S.tableroFondo}.webp)">${S.tablero.map((it, i) => `<div class="t-item ${it.tipo}${it.id === tSel ? ' sel' : ''}" data-t="${it.id}" style="left:${it.x}%;top:${it.y}%;width:${it.w}%;transform:translate(-50%,-50%) rotate(${it.r || 0}deg);z-index:${i + 1}">${it.tipo === 'foto' ? `<img src="${urlDe(porId[it.fid])}" alt="" draggable="false">` : `<span>${esc(it.txt)}</span>`}</div>`).join('')}
        ${S.tablero.length ? '' : '<p class="tab-vacio">Toca «Foto» o «Frase» para empezar tu tablero</p>'}</div>
      <div class="t-ctrl" id="tCtrl" ${tSel ? '' : 'hidden'}><button type="button" data-a="menos">Achicar</button><button type="button" data-a="mas">Agrandar</button><button type="button" data-a="girar">Girar</button><button type="button" data-a="frente">Al frente</button><button type="button" data-a="quitar">Quitar</button></div>
      <div class="t-agregar"><button type="button" class="btn" id="tFoto">${ic('foto')}Foto</button><button type="button" class="btn" id="tAlbum">${ic('carpeta')}Del álbum</button><button type="button" class="btn" id="tFrase">${ic('pluma')}Frase</button></div>
      <label class="et-lista">Fondo del tablero</label><div class="t-fondos">${FONDOS_T.map(([k, n]) => `<button type="button" data-fondo="${k}" class="${k === S.tableroFondo ? 'on' : ''}" style="background-image:url(/static/fondos/${k}_t.webp)" aria-label="${n}"></button>`).join('')}</div>`;
    const tab = $('tab');
    const poner = it => { it.id = nuevoId(); const k = S.tablero.length; it.x = [32, 68, 30, 70, 50, 34, 66][k % 7] + (Math.random() * 6 - 3); it.y = [26, 30, 64, 68, 48, 84, 86][k % 7] + (Math.random() * 6 - 3); it.r = Math.round(Math.random() * 8 - 4); S.tablero.push(it); tSel = it.id; guardar(); pintarTablero(); };
    $('tFoto').onclick = () => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = async () => { const f = inp.files[0]; if (!f) return; const blob = await comprimir(f), id = nuevoId(); await fotoPoner({ id, ts: Date.now(), fecha: hoyYmd(), texto: '', que: 'tablero', blob }); poner({ tipo: 'foto', fid: id, w: 38 }); };
      inp.click();
    };
    $('tAlbum').onclick = () => {
      const deAlbum = fotos.filter(f => f.que !== 'tablero');
      if (!deAlbum.length) { aviso('Tu álbum todavía no tiene fotos'); return; }
      abrirHoja(`<h3>Escoge una foto de tu álbum</h3><div class="t-escoger">${deAlbum.slice(0, 60).map(f => `<button type="button" data-fe="${f.id}"><img src="${urlDe(f)}" alt=""></button>`).join('')}</div>`);
      $('hoja').querySelectorAll('[data-fe]').forEach(b => b.onclick = () => { cerrarHoja(); poner({ tipo: 'foto', fid: b.dataset.fe, w: 38 }); });
    };
    $('tFrase').onclick = () => {
      abrirHoja(`<h3>Una frase para tu tablero</h3><input class="campo" id="tfT" maxlength="60" placeholder="Ej.: Este año me elijo a mí">
        <div class="chips">${['Me elijo a mí', 'Salud y paz', 'Mi casa soñada', 'Viajar más', 'Ahorrar', 'Brillar', '2027 es mi año'].map(t => `<button type="button">${t}</button>`).join('')}</div>
        <div class="acciones"><button type="button" class="btn sec" id="tfNo">Cancelar</button><button type="button" class="btn" id="tfOk">Poner</button></div>`);
      $('hoja').querySelectorAll('.chips button').forEach(b => b.onclick = () => { $('tfT').value = b.textContent; });
      $('tfNo').onclick = cerrarHoja;
      $('tfOk').onclick = () => { const t = $('tfT').value.trim(); if (!t) return; cerrarHoja(); poner({ tipo: 'frase', txt: t, w: 40 }); };
    };
    $('vista').querySelectorAll('[data-fondo]').forEach(b => b.onclick = () => { S.tableroFondo = b.dataset.fondo; guardar(); pintarTablero(); });
    $('tCtrl').onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a || !tSel) return; const i = S.tablero.findIndex(x => x.id === tSel); if (i < 0) return; const it = S.tablero[i];
      if (a.dataset.a === 'mas') it.w = Math.min(95, it.w * 1.15); if (a.dataset.a === 'menos') it.w = Math.max(10, it.w / 1.15);
      if (a.dataset.a === 'girar') it.r = ((it.r || 0) + 8 + 180) % 360 - 180;
      if (a.dataset.a === 'frente') S.tablero.push(S.tablero.splice(i, 1)[0]);
      if (a.dataset.a === 'quitar') { S.tablero.splice(i, 1); tSel = null; }
      guardar(); pintarTablero();
    };
    tab.onpointerdown = e => {
      const el = e.target.closest('[data-t]');
      if (!el) { if (tSel) { tSel = null; pintarTablero(); } return; }
      e.preventDefault(); const it = S.tablero.find(x => x.id === el.dataset.t); if (!it) return;
      if (tSel !== it.id) { tSel = it.id; tab.querySelectorAll('.t-item').forEach(x => x.classList.toggle('sel', x === el)); $('tCtrl').hidden = false; }
      const rc = tab.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, ox = it.x, oy = it.y; el.setPointerCapture(e.pointerId);
      el.onpointermove = ev => { it.x = Math.max(0, Math.min(100, ox + (ev.clientX - x0) / rc.width * 100)); it.y = Math.max(0, Math.min(100, oy + (ev.clientY - y0) / rc.height * 100)); el.style.left = it.x + '%'; el.style.top = it.y + '%'; };
      el.onpointerup = () => { el.onpointermove = null; guardar(); };
    };
  }

  // ---------- pasar el planner (con sus fotos) a otro aparato con un código ----------
  const leerComo = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.onerror = () => r(null); fr.readAsDataURL(b); });
  async function armarCopiaP() {
    const fotos = [];
    for (const f of await fotosTodas().catch(() => [])) { const u = await leerComo(f.blob); if (u) fotos.push({ ...f, blob: u }); }
    return { app: 'ef-autocuidado', fecha: new Date().toISOString(), S, fotos };
  }
  async function aplicarCopiaP(d) {
    S = d.S; normalizar(); guardar();
    if (Array.isArray(d.fotos)) {
      for (const f of await fotosTodas().catch(() => [])) await fotoQuitar(f.id);
      for (const k in URLS) { URL.revokeObjectURL(URLS[k]); delete URLS[k]; }
      for (const f of d.fotos) { try { await fotoPoner({ ...f, blob: await (await fetch(f.blob)).blob() }); } catch (e) { } }
    }
  }
  async function gz(txt) { return window.CompressionStream ? await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).blob() : new Blob([txt]); }
  async function desGz(buf) { const u = new Uint8Array(buf); return u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(u); }
  async function pasarPlanner() {
    abrirHoja('<div class="ofrece">' + ic('telefono') + '<h3>Preparando tu planner…</h3><p>Con tus fotos y todo lo que escribiste.</p></div>');
    try {
      const cuerpo = await gz(JSON.stringify(await armarCopiaP()));
      if (cuerpo.size > 19.5 * 1024 * 1024) { abrirHoja('<h3>Es muy grande</h3><p class="nota" style="text-align:left">Tu planner tiene muchas fotos para pasarlo con código. Usa «Guardar una copia» y ábrela en el otro aparato con «Recuperar una copia».</p><div class="acciones"><button type="button" class="btn" id="psOk">Entendido</button></div>'); $('psOk').onclick = cerrarHoja; return; }
      const r = await fetch('/api/pase?app=planner', { method: 'POST', body: cuerpo, headers: { 'Content-Type': 'application/octet-stream' } });
      const j = await r.json(); if (!r.ok) throw new Error(j.error || 'error');
      abrirHoja(`<h3>Tu código</h3><div class="pase-cod">${j.codigo.slice(0, 3)} ${j.codigo.slice(3)}</div>
        <p class="nota" style="text-align:left">En tu otro aparato abre tu planner, ve a <b>Perfil → Recibir de otro aparato</b> y escribe este código.<br><br>Sirve por 15 minutos y una sola vez. Después se borra solo.</p>
        <div class="acciones"><button type="button" class="btn" id="psOk">Listo</button></div>`);
      $('psOk').onclick = cerrarHoja;
    } catch (e) { abrirHoja('<h3>No se pudo</h3><p class="nota">Revisa que tengas internet e inténtalo otra vez.</p><div class="acciones"><button type="button" class="btn" id="psOk">Cerrar</button></div>'); $('psOk').onclick = cerrarHoja; }
  }
  function recibirPlanner() {
    abrirHoja(`<h3>Recibir de otro aparato</h3><p class="nota" style="text-align:left">Escribe el código que te salió en el otro aparato.</p>
      <input class="campo pase-in" id="rcCod" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="ABC 123">
      <p class="nota" style="text-align:left">Lo que tienes en este aparato se cambia por lo que viene del otro, con sus fotos.</p>
      <div class="acciones"><button type="button" class="btn sec" id="rcNo">Cancelar</button><button type="button" class="btn" id="rcSi">Recibir</button></div>`);
    $('rcNo').onclick = cerrarHoja; setTimeout(() => $('rcCod').focus(), 200);
    $('rcCod').onkeydown = e => { if (e.key === 'Enter') $('rcSi').click(); };
    $('rcSi').onclick = async () => {
      const cod = $('rcCod').value.replace(/[^a-z0-9]/gi, '').toUpperCase(); if (cod.length !== 6) { aviso('El código tiene 6 letras y números'); return; }
      const b = $('rcSi'); b.disabled = true; b.textContent = 'Recibiendo…';
      try {
        const r = await fetch('/api/pase/' + cod + '?app=planner');
        if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'error'); }
        const d = JSON.parse(await desGz(await r.arrayBuffer())); if (d.app !== 'ef-autocuidado') throw new Error('Ese código no es de un planner');
        await aplicarCopiaP(d); cerrarHoja(); ir('inicio'); fiesta('¡Listo!', 'Ya tienes aquí tu planner con tus fotos');
      } catch (e) { b.disabled = false; b.textContent = 'Recibir'; aviso(e.message && e.message !== 'error' ? e.message : 'No se pudo. Revisa el código y tu internet'); }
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
