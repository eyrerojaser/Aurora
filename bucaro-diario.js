// 💐 Búcaro de la bienvenida de Mi diario: un búcaro de cristal con su lazo,
// el agua se mueve, y cada vez que se abre el diario las flores van entrando una por una.
(() => {
  const IMG = '/static/images/bucaro/';
  // [flor, ancho, alto, punta del tallo x, y, inclinación natural]
  const F = {
    rosa: [442, 520, 82, 519, 18.6], rosadurazno: [425, 520, 158, 518, 8.3], peonia: [500, 520, 262, 515, 5.7],
    delfinio: [243, 520, 134, 519, -0.2], alheli: [202, 520, 62, 516, 5.5], anemona: [344, 520, 45, 516, 20.7],
    girasol: [435, 520, 181, 515, 6.3], cosmos: [520, 520, 201, 512, 9.4], eucalipto: [520, 338, 36, 333, 37.2],
    ranunculo: [336, 520, 68, 516, 11.3], hortensia: [441, 520, 225, 519, 0.6], manzanilla: [391, 520, 88, 516, 14]
  };
  // el arreglo, de atrás hacia adelante: [flor, ángulo, alto, cuánto tallo entra]
  const RAMO = [
    ['eucalipto', -52, 140, 40], ['delfinio', -14, 290, 70], ['alheli', 13, 280, 70], ['manzanilla', 38, 220, 55],
    ['cosmos', -40, 180, 45], ['hortensia', -24, 190, 50], ['girasol', 27, 180, 50], ['peonia', 7, 200, 60],
    ['rosadurazno', -10, 180, 45], ['anemona', -32, 160, 35], ['ranunculo', 22, 165, 40], ['rosa', 0, 150, 25]
  ];
  const BOCA = { x: 150, y: 300 };

  function flores() {
    return RAMO.map(([n, a, H, L], i) => {
      const [w, h, ax, ay, nat] = F[n], s = H / h, r = a * Math.PI / 180;
      const ux = Math.sin(r), uy = -Math.cos(r);
      const Ax = BOCA.x + (i % 2 ? 4 : -4) - ux * L, Ay = BOCA.y - uy * L;
      const dx = (ux * 230).toFixed(1), dy = (uy * 230).toFixed(1);
      const t = (458 - Ay) / Math.cos(r), Bx = Ax - ux * t, By = Ay - uy * t;
      return `<g class="bq-f" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${(0.25 + i * 0.17).toFixed(2)}s">
        <path d="M${Ax.toFixed(1)} ${(Ay - 4).toFixed(1)} L ${Bx.toFixed(1)} ${By.toFixed(1)}" stroke="#7E9F5C" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
        <image href="${IMG}${n}.webp?v=1" x="${(Ax - ax * s).toFixed(1)}" y="${(Ay - ay * s).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" transform="rotate(${(a - nat).toFixed(1)} ${Ax.toFixed(1)} ${Ay.toFixed(1)})"/></g>`;
    }).join('');
  }

  // forma del búcaro (boca 258, cuello, panza redonda, base)
  const CUERPO = 'M120 300 C 120 316, 126 326, 126 338 C 126 356, 92 374, 90 410 C 88 444, 104 462, 112 468 Q 150 478 188 468 C 196 462, 212 444, 210 410 C 208 374, 174 356, 174 338 C 174 326, 180 316, 180 300 Z';
  const ola = y => { let d = `M-160 ${y}`; for (let x = -160; x < 460; x += 40) d += ` q 10 -4 20 0 t 20 0`; return d + ` L 460 440 L -160 440 Z`; };

  function svg(id) {
    return `<svg viewBox="0 0 300 490" class="bq-svg" aria-hidden="true">
      <defs>
        <linearGradient id="${id}v" x1="0" x2="1"><stop offset="0" stop-color="#BFD9E0" stop-opacity=".95"/><stop offset=".1" stop-color="#E9F4F6" stop-opacity=".55"/><stop offset=".3" stop-color="#FFFFFF" stop-opacity=".12"/><stop offset=".7" stop-color="#FFFFFF" stop-opacity=".08"/><stop offset=".9" stop-color="#E3F0F3" stop-opacity=".45"/><stop offset="1" stop-color="#AFCDD5" stop-opacity=".95"/></linearGradient>
        <radialGradient id="${id}b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4ECF1" stop-opacity=".45"/><stop offset="1" stop-color="#9FCAD4" stop-opacity=".55"/></linearGradient>
        <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE4EC"/><stop offset=".45" stop-color="#F4B3C7"/><stop offset="1" stop-color="#D9809F"/></linearGradient>
        <linearGradient id="${id}l2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E592AE"/><stop offset=".5" stop-color="#F9CEDB"/><stop offset="1" stop-color="#E08AA8"/></linearGradient>
        <radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7A4A5E" stop-opacity=".22"/><stop offset="1" stop-color="#7A4A5E" stop-opacity="0"/></radialGradient>
        <clipPath id="${id}c"><path d="${CUERPO}"/></clipPath><linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}f" maskUnits="userSpaceOnUse" x="-300" y="-500" width="900" height="1100"><rect x="-300" y="-500" width="900" height="808" fill="#fff"/><rect x="-300" y="306" width="900" height="44" fill="url(#${id}m)"/><path d="${CUERPO}" fill="#fff"/></mask>
      </defs>
      <ellipse cx="150" cy="472" rx="84" ry="10" fill="url(#${id}s)"/>
      <ellipse cx="172" cy="474" rx="36" ry="5" fill="#F4B9CB" opacity=".35" class="bq-luz"/>
      <!-- parte de atrás de la boca -->
      <path d="M120 300 A 30 6 0 0 1 180 300" fill="none" stroke="#B5D0D7" stroke-width="2"/>
      <g class="bq-flores" mask="url(#${id}f)">${flores()}</g>
      <!-- agua que se mueve -->
      <g clip-path="url(#${id}c)">
        <rect x="60" y="372" width="180" height="120" fill="url(#${id}a)"/>
        <path class="bq-ola1" d="${ola(370)}" fill="#CFE8EE" opacity=".55"/>
        <path class="bq-ola2" d="${ola(373)}" fill="#B8DCE4" opacity=".45"/>
        <path class="bq-brillo" d="M104 404 q 20 -6 40 0 M150 426 q 18 -5 36 0 M114 446 q 14 -4 28 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".55"/>
      </g>
      <!-- el cristal -->
      <path d="${CUERPO}" fill="url(#${id}v)" stroke="#A9C8D0" stroke-width="1.6"/>
      <path d="${CUERPO}" fill="url(#${id}b)"/>
      <path d="M130 340 C 130 356, 98 372, 96 410 C 94 440, 106 456, 114 462" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>
      <path d="M102 384 C 95 400, 95 424, 102 442" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8" fill="none"/>
      <path d="M113 378 C 109 388, 108 398, 109 406" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".65" fill="none"/>
      <path d="M130 308 L 130 330" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <path d="M199 388 C 205 404, 205 424, 198 440" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45" fill="none"/>
      <path d="M114 464 Q 150 474 186 464 L 184 470 Q 150 479 116 470 Z" fill="#C3DCE2" opacity=".8"/>
      <ellipse cx="150" cy="300" rx="30" ry="6" fill="none" stroke="#A9C8D0" stroke-width="2.2"/>
      <path d="M122 301 A 28 5 0 0 0 178 301" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>
      <!-- el lazo amarrado -->
      <g class="bq-lazo" transform="translate(0 48)">
        <path d="M123 284 C 135 291, 165 291, 177 284 L 177 293 C 165 300, 135 300, 123 293 Z" fill="url(#${id}l2)" stroke="#CF7896" stroke-width=".7"/>
        <g class="bq-cinta1"><path d="M146 292 C 140 312, 128 330, 116 348 L 127 345 L 130 357 C 142 338, 150 318, 152 294 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".7"/></g>
        <g class="bq-cinta2"><path d="M154 292 C 162 314, 176 332, 190 346 L 179 344 L 177 356 C 164 338, 152 318, 149 294 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".7"/></g>
        <path d="M146 288 C 128 268, 102 272, 106 288 C 110 304, 134 300, 146 292 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".8"/>
        <path d="M154 288 C 172 268, 198 272, 194 288 C 190 304, 166 300, 154 292 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".8"/>
        <path d="M112 284 C 120 278, 134 280, 142 287 M188 284 C 180 278, 166 280, 158 287" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7" fill="none"/>
        <path d="M118 294 C 126 296, 136 294, 143 290 M182 294 C 174 296, 164 294, 157 290" stroke="#C86A8B" stroke-width="1" opacity=".55" fill="none"/>
        <ellipse cx="150" cy="290" rx="8" ry="7" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".8"/>
        <path d="M146 287 q 4 -2 7 1" stroke="#fff" stroke-width="1.3" opacity=".75" fill="none"/>
      </g>
    </svg>`;
  }

  let n = 0;
  window.efBucaro = () => `<div class="bq">${svg('bq' + (++n))}</div>`;

  const css = document.createElement('style');
  css.textContent = `
  .bq { pointer-events: none; aspect-ratio: 300 / 490; }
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
