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
  const BOCA = { x: 150, y: 318 };

  function flores() {
    return RAMO.map(([n, a, H, L], i) => {
      const [w, h, ax, ay, nat] = F[n], s = H / h, r = a * Math.PI / 180;
      const ux = Math.sin(r), uy = -Math.cos(r);
      const Ax = BOCA.x + (i % 2 ? 4 : -4) - ux * L, Ay = BOCA.y - uy * L;
      const dx = (ux * 230).toFixed(1), dy = (uy * 230).toFixed(1);
      const t = (430 - Ay) / Math.cos(r), Bx = Ax - ux * t, By = Ay - uy * t;
      return `<g class="bq-f" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${(0.25 + i * 0.17).toFixed(2)}s">
        <path d="M${Ax.toFixed(1)} ${(Ay - 4).toFixed(1)} L ${Bx.toFixed(1)} ${By.toFixed(1)}" stroke="#7E9F5C" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
        <image href="${IMG}${n}.webp?v=1" x="${(Ax - ax * s).toFixed(1)}" y="${(Ay - ay * s).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" transform="rotate(${(a - nat).toFixed(1)} ${Ax.toFixed(1)} ${Ay.toFixed(1)})"/></g>`;
    }).join('');
  }

  // forma del búcaro (boca 258, cuello, panza redonda, base)
  const CUERPO = 'M120 300 C 120 316, 126 326, 126 338 C 126 356, 92 374, 90 410 C 88 444, 104 462, 112 468 Q 150 478 188 468 C 196 462, 212 444, 210 410 C 208 374, 174 356, 174 338 C 174 326, 180 316, 180 300 Z';
  const ola = y => { let d = `M-160 ${y}`; for (let x = -160; x < 460; x += 40) d += ` q 10 -4 20 0 t 20 0`; return d + ` L 460 440 L -160 440 Z`; };

  // envoltorio de papel kraft con papel de seda rosado y lazo
  function svg(id) {
    const ATRAS = 'M150 432 C 120 380, 70 300, 30 214 Q 48 206 64 214 Q 80 196 100 208 Q 122 190 140 204 Q 162 188 182 204 Q 204 192 220 210 Q 240 200 256 214 Q 266 210 272 216 C 236 300, 182 380, 150 432 Z';
    const SEDA = 'M150 430 C 118 386, 82 330, 52 262 L 70 270 L 78 250 L 96 266 L 108 246 L 124 264 L 150 244 L 172 264 L 190 246 L 204 266 L 222 250 L 230 270 L 250 262 C 220 330, 182 386, 150 430 Z';
    const IZQ = 'M150 436 C 130 400, 98 350, 62 286 C 100 300, 150 312, 204 318 C 186 360, 166 400, 150 436 Z';
    const DER = 'M150 436 C 168 400, 196 352, 240 282 C 206 300, 160 320, 112 330 C 124 368, 138 404, 150 436 Z';
    return `<svg viewBox="0 0 300 490" class="bq-svg" aria-hidden="true">
      <defs>
        <linearGradient id="${id}k1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9B48A"/><stop offset=".55" stop-color="#C79B6C"/><stop offset="1" stop-color="#A97B4F"/></linearGradient>
        <linearGradient id="${id}k2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2C097"/><stop offset=".5" stop-color="#CFA676"/><stop offset="1" stop-color="#B0835A"/></linearGradient>
        <linearGradient id="${id}k3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B88B5E"/><stop offset="1" stop-color="#9A6E45"/></linearGradient>
        <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCE3EA"/><stop offset="1" stop-color="#F3BFCF"/></linearGradient>
        <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE4EC"/><stop offset=".45" stop-color="#F4B3C7"/><stop offset="1" stop-color="#D9809F"/></linearGradient>
        <radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7A4A5E" stop-opacity=".2"/><stop offset="1" stop-color="#7A4A5E" stop-opacity="0"/></radialGradient>
        <filter id="${id}p" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .22 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>
        <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
        <mask id="${id}f" maskUnits="userSpaceOnUse" x="-300" y="-500" width="900" height="1100"><rect x="-300" y="-500" width="900" height="830" fill="#fff"/><rect x="-300" y="328" width="900" height="40" fill="url(#${id}m)"/><path d="${ATRAS}" fill="#fff"/></mask>
      </defs>
      <ellipse cx="150" cy="482" rx="44" ry="6" fill="url(#${id}s)"/>
      <path d="${ATRAS}" fill="url(#${id}k3)" filter="url(#${id}p)"/>
      <path d="M150 432 C 118 380, 74 300, 34 216" stroke="#8E6641" stroke-width=".8" fill="none" opacity=".5"/>
      <path d="${SEDA}" fill="url(#${id}t)" opacity=".95"/>
      <g class="bq-flores" mask="url(#${id}f)">${flores()}</g>
      <!-- tallos que salen por abajo -->
      <g stroke="#7E9F5C" stroke-width="3" stroke-linecap="round"><path d="M146 420 L 140 476"/><path d="M150 420 L 150 480"/><path d="M154 420 L 160 475"/><path d="M148 420 L 145 470"/></g>
      <path d="${IZQ}" fill="url(#${id}k1)" filter="url(#${id}p)"/>
      <path d="M62 286 C 100 300, 150 312, 204 318" stroke="#F3E2C8" stroke-width="1.6" fill="none" opacity=".7"/>
      <path d="M92 318 C 112 352, 130 390, 148 430 M120 322 C 132 360, 142 396, 150 432" stroke="#9C7148" stroke-width=".9" fill="none" opacity=".45"/>
      <path d="${DER}" fill="url(#${id}k2)" filter="url(#${id}p)"/>
      <path d="M240 282 C 206 300, 160 320, 112 330" stroke="#F6E8D2" stroke-width="1.6" fill="none" opacity=".75"/>
      <path d="M200 330 C 184 366, 166 404, 152 432 M178 334 C 168 370, 158 404, 151 432" stroke="#9C7148" stroke-width=".9" fill="none" opacity=".45"/>
      <path d="M112 330 C 124 368, 138 404, 150 436" stroke="#8E6641" stroke-width="1" fill="none" opacity=".55"/>
      <!-- el lazo amarrado -->
      <g class="bq-lazo" transform="translate(0 130)">
        <path d="M131 284 C 140 289, 160 289, 169 284 L 169 293 C 160 298, 140 298, 131 293 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".7"/>
        <g class="bq-cinta1"><path d="M146 292 C 140 312, 128 330, 116 348 L 127 345 L 130 357 C 142 338, 150 318, 152 294 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".7"/></g>
        <g class="bq-cinta2"><path d="M154 292 C 162 314, 176 332, 190 346 L 179 344 L 177 356 C 164 338, 152 318, 149 294 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".7"/></g>
        <path d="M146 289 C 132 270, 104 268, 104 284 C 104 300, 130 300, 146 293 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".8"/>
        <path d="M154 289 C 168 270, 196 268, 196 284 C 196 300, 170 300, 154 293 Z" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".8"/>
        <path d="M146 291 C 134 286, 120 284, 112 288 M154 291 C 166 286, 180 284, 188 288" stroke="#C86A8B" stroke-width="1.1" opacity=".6" fill="none"/>
        <path d="M110 278 C 118 273, 132 276, 140 283 M190 278 C 182 273, 168 276, 160 283" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7" fill="none"/>
        <ellipse cx="150" cy="290" rx="7.5" ry="7" fill="url(#${id}l)" stroke="#CF7896" stroke-width=".8"/>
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
