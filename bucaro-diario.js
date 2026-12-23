// 💐 Búcaro de la bienvenida de Mi diario: un búcaro de cristal con su lazo,
// el agua se mueve, y cada vez que se abre el diario las flores van entrando una por una.
(() => {
  const IMG = '/static/images/bucaro/';
  // [flor, ancho, alto, punta del tallo x, y, inclinación natural]
  const F = {
    rosa: [286, 420, 55, 417, 14.3], peonia: [268, 420, 117, 416, 8.4], anemona: [242, 420, 84, 416, 9.4], delfinio: [175, 420, 67, 416, 9.9],
    alheli: [147, 420, 41, 417, 7], girasol: [243, 420, 73, 419, 8.9], ranunculo: [211, 420, 100, 418, 0.7], rosadurazno: [294, 420, 100, 416, 7.4],
    hortensia: [303, 420, 72, 418, 17.2], manzanilla: [260, 420, 62, 419, 15.3], lisianto: [221, 420, 4, 417, 20.8], eucalipto: [205, 420, 4, 418, 19]
  };
  // el arreglo, de atrás hacia adelante: [flor, ángulo, alto, cuánto tallo entra]
  const RAMO = [
    ['eucalipto', -58, 180, 70], ['delfinio', -20, 255, 95], ['alheli', 17, 245, 95], ['manzanilla', 46, 205, 75],
    ['lisianto', -44, 195, 78], ['hortensia', -27, 190, 85], ['girasol', 31, 190, 82], ['anemona', 40, 185, 70],
    ['peonia', 9, 190, 85], ['rosadurazno', -12, 185, 78], ['ranunculo', 22, 172, 68], ['rosa', -2, 168, 62]
  ];
  const BOCA = { x: 150, y: 316 };

  function flores() {
    return RAMO.map(([n, a, H, L], i) => {
      const [w, h, ax, ay, nat] = F[n], s = H / h, r = a * Math.PI / 180;
      const ux = Math.sin(r), uy = -Math.cos(r);
      const Ax = BOCA.x + (i % 2 ? 4 : -4) - ux * L, Ay = BOCA.y - uy * L;
      const dx = (ux * 230).toFixed(1), dy = (uy * 230).toFixed(1);
      return `<g class="bq-f" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${(0.25 + i * 0.17).toFixed(2)}s">
        <image href="${IMG}${n}.webp?v=2" x="${(Ax - ax * s).toFixed(1)}" y="${(Ay - ay * s).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" transform="rotate(${(a - nat).toFixed(1)} ${Ax.toFixed(1)} ${Ay.toFixed(1)})"/></g>`;
    }).join('');
  }

  // forma del búcaro (boca 258, cuello, panza redonda, base)
  const CUERPO = 'M120 300 C 120 316, 126 326, 126 338 C 126 356, 92 374, 90 410 C 88 444, 104 462, 112 468 Q 150 478 188 468 C 196 462, 212 444, 210 410 C 208 374, 174 356, 174 338 C 174 326, 180 316, 180 300 Z';
  const ola = y => { let d = `M-160 ${y}`; for (let x = -160; x < 460; x += 40) d += ` q 10 -4 20 0 t 20 0`; return d + ` L 460 440 L -160 440 Z`; };

  // envoltorio de papel kraft (acuarela): atrás el papel completo, luego las flores, y adelante la parte del frente
  function svg(id) {
    const K = `x="40" y="239" width="220" height="201"`;
    return `<svg viewBox="0 150 300 300" class="bq-svg" aria-hidden="true">
      <defs>
        <mask id="${id}f" maskUnits="userSpaceOnUse" x="-300" y="-500" width="900" height="1100" style="mask-type:alpha"><rect x="-300" y="-500" width="900" height="835" fill="#fff"/><image href="${IMG}kraft-atras.webp?v=1" ${K}/></mask>
        <radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7A4A5E" stop-opacity=".18"/><stop offset="1" stop-color="#7A4A5E" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="150" cy="442" rx="50" ry="6" fill="url(#${id}s)"/>
      <image href="${IMG}kraft-atras.webp?v=1" ${K}/>
      <g class="bq-flores" mask="url(#${id}f)">${flores()}</g>
      <image href="${IMG}kraft-frente.webp?v=1" ${K}/>
    </svg>`;
  }

  let n = 0;
  window.efBucaro = () => `<div class="bq">${svg('bq' + (++n))}</div>`;

  const css = document.createElement('style');
  css.textContent = `
  .bq { pointer-events: none; aspect-ratio: 1; }
  .bq-svg { width: 100%; height: 100%; display: block; overflow: visible; }
  .bq-f { animation: bqEntra 1.25s cubic-bezier(.22, .8, .3, 1) both; }
  @keyframes bqEntra { 0% { transform: translate(var(--dx), var(--dy)); opacity: 0; } 25% { opacity: 1; } 82% { transform: translate(calc(var(--dx) * -0.02), calc(var(--dy) * -0.02)); } 100% { transform: none; opacity: 1; } }
  .bq-ola1 { animation: bqOla 3.2s linear infinite; } .bq-ola2 { animation: bqOla 4.6s linear infinite reverse; }
  @keyframes bqOla { from { transform: translateX(0); } to { transform: translateX(40px); } }
  .bq-brillo { animation: bqBrillo 3.8s ease-in-out infinite alternate; }
  @keyframes bqBrillo { from { opacity: .25; transform: translateX(-4px); } to { opacity: .7; transform: translateX(5px); } }
  .bq-luz { animation: bqBrillo 4s ease-in-out infinite alternate; }
  .bq-cinta1, .bq-cinta2 { transform-box: fill-box; animation: bqCinta 3.4s ease-in-out infinite alternate; }
  .bq-cinta1 { transform-origin: 90% 0; } .bq-cinta2 { transform-origin: 10% 0; animation-delay: -1.5s; }
  @keyframes bqCinta { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
  @media (prefers-reduced-motion: reduce) { .bq-f, .bq-ola1, .bq-ola2, .bq-brillo, .bq-luz, .bq-cinta1, .bq-cinta2 { animation: none; } }`;
  document.head.appendChild(css);
})();
