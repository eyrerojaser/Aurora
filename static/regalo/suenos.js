// Los dibujos de cada sueño de la maleta (los usa la maleta y la página para crearla)
// window.SUENOS_EN = true los pone en inglés
const trS = (es, en) => window.SUENOS_EN ? en : es;
const O = {
  viaje: () => `<svg viewBox="0 0 120 80"><defs><linearGradient id="bp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#F1E6D4"/></linearGradient></defs>
    <g transform="rotate(-6 60 40)"><rect x="6" y="14" width="108" height="56" rx="5" fill="url(#bp)" stroke="#C9A35A"/><rect x="6" y="14" width="108" height="14" rx="5" fill="#6E1A33"/><rect x="6" y="22" width="108" height="6" fill="#6E1A33"/>
    <text x="14" y="24.5" font-family="CG" font-weight="600" font-size="7" letter-spacing="1.5" fill="#F1DA9C">${trS('PASE A TUS SUEÑOS', 'BOARDING PASS TO YOUR DREAMS')}</text>
    <path d="M84 33 v32" stroke="#C9A35A" stroke-dasharray="2 2"/><text x="14" y="46" font-family="CG" font-weight="600" font-size="13" fill="#241418">${trS('AQUÍ', 'HERE')}</text><text x="56" y="46" font-family="CG" font-weight="600" font-size="13" fill="#241418">${trS('→ ALLÁ', '→ THERE')}</text>
    <text x="14" y="58" font-family="CG" font-size="6" letter-spacing="1" fill="#7E5C22">${trS('PUERTA ♥ · ASIENTO 1A', 'GATE ♥ · SEAT 1A')}</text>
    <path d="M92 50 l14 -6 l2 2 l-9 6 l3 7 l-2 1 l-5 -6 l-4 2 l-1 -1 z" fill="#6E1A33"/></g></svg>`,
  familia: (foto) => foto ? `<div class="pol"><div style="background-image:url('${foto}')"></div></div>`
    : `<svg viewBox="0 0 90 90"><rect x="10" y="6" width="70" height="80" fill="#FFFEFB" transform="rotate(-4 45 45)" stroke="#E8DFD2"/><rect x="16" y="12" width="58" height="56" fill="#F2DCDC" transform="rotate(-4 45 45)"/>
      <path d="M45 52 C 34 44, 31 37, 35 33 C 38.5 29.5, 43 31, 45 35 C 47 31, 51.5 29.5, 55 33 C 59 37, 56 44, 45 52 Z" fill="#6E1A33" transform="rotate(-4 45 45)"/></svg>`,
  negocio: () => `<svg viewBox="0 0 120 80"><g transform="rotate(5 60 40)"><rect x="12" y="18" width="96" height="56" rx="3" fill="#20304F"/><rect x="8" y="12" width="96" height="56" rx="3" fill="#FFFDF8" stroke="#B8924E"/>
    <rect x="13" y="17" width="86" height="46" rx="2" fill="none" stroke="#E6CB8A" stroke-width=".8"/><path d="M56 26 l5 6 l6 -4 l-2 9 h-18 l-2 -9 l6 4 z" fill="url(#oroS)"/>
    <text x="56" y="50" text-anchor="middle" font-family="GV" font-size="12" fill="#6E1A33">${trS('Mi negocio', 'My business')}</text><text x="56" y="58" text-anchor="middle" font-family="CG" font-weight="600" font-size="4.6" letter-spacing="1.4" fill="#7E5C22">${trS('FUNDADORA', 'FOUNDER')}</text></g>
    <defs><linearGradient id="oroS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6C2E"/><stop offset=".5" stop-color="#F1DA9C"/><stop offset="1" stop-color="#8E6C2E"/></linearGradient></defs></svg>`,
  casa: () => `<svg viewBox="0 0 120 80"><defs><linearGradient id="llave" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6C2E"/><stop offset=".45" stop-color="#F6E3B0"/><stop offset="1" stop-color="#7A5A22"/></linearGradient></defs>
    <g transform="rotate(-18 60 44)" fill="url(#llave)"><circle cx="28" cy="44" r="15"/><circle cx="28" cy="44" r="8" fill="#ECE5DB"/><path d="M28 30 c-4 -8 4 -12 0 -16 c-4 4 4 8 0 16" fill="none" stroke="url(#llave)" stroke-width="2.5"/>
    <rect x="41" y="40.5" width="62" height="7" rx="2"/><rect x="86" y="47" width="6" height="12" rx="1"/><rect x="96" y="47" width="6" height="9" rx="1"/><circle cx="46" cy="44" r="5"/></g>
    <g transform="translate(70 12) rotate(8)"><path d="M0 4 L 8 0 H 38 V 22 H 8 L 0 18 Z" fill="#FBF5EA" stroke="#C9A35A"/><text x="22" y="14.5" text-anchor="middle" font-family="GV" font-size="9" fill="#6E1A33">${trS('mi casa', 'my home')}</text></g>
    <path d="M70 22 C 56 28, 44 30, 36 34" stroke="#C9A35A" fill="none"/></svg>`,
  reina: () => `<svg viewBox="0 0 120 84"><defs><linearGradient id="cor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6C2E"/><stop offset=".4" stop-color="#FFF0C4"/><stop offset=".7" stop-color="#C9A35A"/><stop offset="1" stop-color="#7A5A22"/></linearGradient></defs>
    <path d="M18 64 L 12 22 L 36 44 L 60 10 L 84 44 L 108 22 L 102 64 Z" fill="url(#cor)" stroke="#7A5A22" stroke-width="1"/><rect x="16" y="62" width="88" height="12" rx="3" fill="url(#cor)" stroke="#7A5A22"/>
    <circle cx="60" cy="68" r="4" fill="#6E1A33"/><circle cx="38" cy="68" r="3" fill="#1B2A4A"/><circle cx="82" cy="68" r="3" fill="#1B2A4A"/>
    <circle cx="12" cy="20" r="4" fill="#FFFDF8" stroke="#C9A35A"/><circle cx="60" cy="8" r="4.5" fill="#FFFDF8" stroke="#C9A35A"/><circle cx="108" cy="20" r="4" fill="#FFFDF8" stroke="#C9A35A"/>
    <path d="M60 40 c -6 -5 -8 -9 -5 -12 c 2 -2 4 -1 5 1 c 1 -2 3 -3 5 -1 c 3 3 1 7 -5 12 z" fill="#6E1A33"/></svg>`,
  cuidado: () => `<svg viewBox="0 0 120 84"><path d="M44 18 c -6 -6 6 -10 0 -16 M58 16 c -6 -6 6 -10 0 -16 M72 18 c -6 -6 6 -10 0 -16" stroke="#C9A35A" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="58" cy="76" rx="46" ry="7" fill="#F2DCDC" stroke="#B8924E"/><path d="M26 30 H 90 C 90 58, 78 72, 58 72 C 38 72, 26 58, 26 30 Z" fill="#FFFDF8" stroke="#B8924E" stroke-width="1.2"/>
    <path d="M90 38 c 14 0 14 20 -4 22" fill="none" stroke="#B8924E" stroke-width="3"/><ellipse cx="58" cy="30" rx="32" ry="5" fill="#C9906A"/>
    <path d="M44 50 c 4 -8 10 -8 14 0 c 4 -8 10 -8 14 0 c -2 8 -14 14 -14 14 c 0 0 -12 -6 -14 -14 z" fill="#F2B8C6" opacity=".9"/></svg>`,
  amor: () => `<svg viewBox="0 0 120 84"><defs><linearGradient id="loc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6C2E"/><stop offset=".45" stop-color="#FFF0C4"/><stop offset="1" stop-color="#7A5A22"/></linearGradient></defs>
    <path d="M30 4 C 40 20, 50 22, 60 24 C 70 22, 80 20, 90 4" fill="none" stroke="url(#loc)" stroke-width="1.6"/>
    <path d="M60 80 C 30 60, 24 44, 32 34 C 40 24, 54 27, 60 37 C 66 27, 80 24, 88 34 C 96 44, 90 60, 60 80 Z" fill="url(#loc)" stroke="#7A5A22"/>
    <path d="M60 70 C 40 56, 36 46, 41 40 C 46 34, 55 36, 60 43 C 65 36, 74 34, 79 40 C 84 46, 80 56, 60 70 Z" fill="#6E1A33" opacity=".9"/><circle cx="60" cy="25" r="3" fill="url(#loc)"/></svg>`,
  salud: () => `<svg viewBox="0 0 120 84"><path d="M60 82 C 58 60, 60 40, 66 14" stroke="#6C8A5A" stroke-width="2.4" fill="none"/>
    ${[[62, 66, -40], [60, 52, 35], [62, 40, -35], [64, 28, 30], [66, 18, -20]].map(([x, y, g]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="6" fill="#8FAE7A" stroke="#5F7D4E" stroke-width=".8" transform="rotate(${g} ${x} ${y}) translate(${g < 0 ? -12 : 12} 0)"/>`).join('')}
    <circle cx="67" cy="11" r="6" fill="#F2B8C6" stroke="#C9466E" stroke-width=".8"/><circle cx="67" cy="11" r="2" fill="#E6CB8A"/></svg>`
};
const NOMBRE_EN = { viaje: 'Travel', familia: 'Family', negocio: 'Your business', casa: 'Your home', reina: 'Confidence', cuidado: 'Self-care', amor: 'Love', salud: 'Health' };
const NOMBRE = { viaje: 'Viajar', familia: 'Familia', negocio: 'Tu negocio', casa: 'Tu casa', reina: 'Empoderamiento', cuidado: 'Cuidarte', amor: 'Amor', salud: 'Salud' };
