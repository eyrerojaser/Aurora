// 🖼️ Marcos para las fotos del journal / diario: polaroid, blanco, cinta, pastel, vintage dorado, óvalo, círculo o sin marco.
// window.efElegirMarco(src, actual) abre el selector con la misma foto y devuelve el marco escogido (o null si cancela).
(() => {
  const MARCOS = [['polaroid', 'Polaroid'], ['polawashi', 'Rosa washi'], ['polaoro', 'Crema dorada'], ['polacorazon', 'Lila corazones'], ['polamenta', 'Menta washi'], ['poladurazno', 'Durazno washi'], ['blanco', 'Blanco'], ['cinta', 'Con cinta'], ['pastel', 'Rosita'], ['vintage', 'Vintage'], ['ovalo', 'Óvalo'], ['circulo', 'Círculo'], ['ninguno', 'Sin marco']];
  window.EF_MARCOS = MARCOS;
  window.efMarcoHTML = (src, m) => `<figure class="mf mf-${MARCOS.some(x => x[0] === m) ? m : 'polaroid'}"><img src="${src || ''}" alt="Foto" draggable="false"></figure>`;

  // esquinitas doradas del marco vintage
  const esq = t => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><g transform='${t}' fill='none' stroke='%23FFF3CF' stroke-width='1.6' stroke-linecap='round'><path d='M4 30C4 14 14 4 30 4'/><path d='M9 22c0-7 6-13 13-13'/><circle cx='9' cy='9' r='2.6' fill='%23FFF3CF' stroke='none'/></g></svg>`).replace(/%2523/g, '%23')}")`;
  const css = document.createElement('style');
  css.textContent = `
  .mf{margin:0;position:relative;display:block;box-sizing:border-box}
  .mf img{display:block;width:100%;height:auto;pointer-events:none;-webkit-user-drag:none;box-sizing:border-box}
  .mf-polaroid{background:#fff;padding:6cqw 6cqw 18cqw;box-shadow:0 3px 10px rgba(86,65,74,.22)}
  .mf-polawashi,.mf-polaoro,.mf-polacorazon,.mf-polamenta,.mf-poladurazno{padding:6cqw 6cqw 18cqw;box-shadow:0 3px 10px rgba(86,65,74,.22)}
  .mf-polawashi{background:#F9D7E3} .mf-polaoro{background:#F7EEDC} .mf-polacorazon{background:#E8DAF3} .mf-polamenta{background:#D6EFE3} .mf-poladurazno{background:#FBDCC8}
  .mf-polamenta::before,.mf-polamenta::after,.mf-poladurazno::before,.mf-poladurazno::after{content:'';position:absolute;width:30cqw;height:9cqw;z-index:1;box-shadow:0 1px 2px rgba(0,0,0,.12);opacity:.92}
  .mf-polamenta::before,.mf-poladurazno::before{top:-2cqw;left:-8cqw;transform:rotate(-38deg)} .mf-polamenta::after,.mf-poladurazno::after{top:-2cqw;right:-8cqw;transform:rotate(38deg)}
  .mf-polamenta::before,.mf-polamenta::after{background:repeating-linear-gradient(90deg,#fff 0 1.6cqw,#8CCBAA 1.6cqw 3.2cqw)}
  .mf-poladurazno::before,.mf-poladurazno::after{background:radial-gradient(circle,#fff 0 .9cqw,transparent 1.1cqw) 0 0/3.6cqw 3.6cqw,#F2A07F}
  .mf-polawashi::before,.mf-polawashi::after,.mf-polaoro::before,.mf-polaoro::after,.mf-polacorazon::before,.mf-polacorazon::after{content:'';position:absolute;width:30cqw;height:9cqw;z-index:1;box-shadow:0 1px 2px rgba(0,0,0,.12);opacity:.92}
  .mf-polawashi::before,.mf-polaoro::before,.mf-polacorazon::before{top:-2cqw;left:-8cqw;transform:rotate(-38deg)}
  .mf-polawashi::after,.mf-polaoro::after,.mf-polacorazon::after{top:-2cqw;right:-8cqw;transform:rotate(38deg)}
  .mf-polawashi::before,.mf-polawashi::after{background:radial-gradient(circle,#fff 0 .9cqw,transparent 1.1cqw) 0 0/3.6cqw 3.6cqw,#EFA3BE}
  .mf-polaoro::before,.mf-polaoro::after{background:repeating-linear-gradient(90deg,rgba(255,255,255,.28) 0 1cqw,transparent 1cqw 3cqw),linear-gradient(180deg,#F3D98E,#D4A646 50%,#E9C670)}
  .mf-polacorazon::before,.mf-polacorazon::after{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M10 16s-6-3.8-6-7.6a3.4 3.4 0 0 1 6-2.1 3.4 3.4 0 0 1 6 2.1C16 12.2 10 16 10 16z' fill='%23C9496F'/%3E%3C/svg%3E") 0 50%/6.5cqw 6.5cqw repeat-x,#F8D3DF}
  .mf-blanco{background:#fff;padding:5cqw;box-shadow:0 3px 10px rgba(86,65,74,.22)}
  .mf-cinta{background:#fff;padding:4cqw;box-shadow:0 3px 10px rgba(86,65,74,.2)}
  .mf-cinta::before{content:'';position:absolute;top:-5cqw;left:50%;width:40cqw;height:11cqw;transform:translateX(-50%) rotate(-4deg);
    background:repeating-linear-gradient(45deg,rgba(255,255,255,.35) 0 2cqw,transparent 2cqw 4cqw),rgba(240,170,198,.78);box-shadow:0 1px 3px rgba(0,0,0,.12);z-index:1}
  .mf-pastel{background:#F6D3DF;padding:6cqw;box-shadow:0 3px 10px rgba(86,65,74,.2);border-radius:2cqw}
  .mf-pastel img{border:1.6cqw solid #fff}
  .mf-vintage{padding:9cqw;background:linear-gradient(135deg,#F5DD9A,#C9973D 35%,#E9C86F 55%,#A8792B 80%,#E2BD62);box-shadow:0 4px 12px rgba(80,50,20,.35),inset 0 0 0 .8cqw rgba(120,80,20,.35)}
  .mf-vintage::before{content:'';position:absolute;inset:3.2cqw;border:.6cqw solid rgba(255,243,207,.75);pointer-events:none}
  .mf-vintage::after{content:'';position:absolute;inset:1.2cqw;pointer-events:none;background:
    ${esq('')} left top/15cqw no-repeat, ${esq('translate(40 0) scale(-1 1)')} right top/15cqw no-repeat,
    ${esq('translate(0 40) scale(1 -1)')} left bottom/15cqw no-repeat, ${esq('translate(40 40) scale(-1 -1)')} right bottom/15cqw no-repeat}
  .mf-vintage img{border:1cqw solid #FFF8E8;box-shadow:0 0 0 .5cqw rgba(110,75,20,.4)}
  .mf-ovalo{padding:5cqw;border-radius:50%;background:linear-gradient(135deg,#F5DD9A,#C9973D 35%,#E9C86F 55%,#A8792B 80%,#E2BD62);box-shadow:0 4px 12px rgba(80,50,20,.3)}
  .mf-ovalo img{border-radius:50%;aspect-ratio:4/5;object-fit:cover;border:1.6cqw solid #FFF8E8}
  .mf-circulo{padding:4cqw;border-radius:50%;background:#fff;box-shadow:0 3px 10px rgba(86,65,74,.22)}
  .mf-circulo img{border-radius:50%;aspect-ratio:1;object-fit:cover}
  .mf-ninguno img{border-radius:1.5cqw;box-shadow:0 3px 10px rgba(86,65,74,.25)}
  .mf-caja{container-type:inline-size}
  #efMarcos{position:fixed;inset:0;z-index:9400;background:rgba(40,20,35,.45);display:flex;align-items:flex-end;justify-content:center;animation:efmEntra .25s ease}
  @keyframes efmEntra{from{opacity:0}}
  #efMarcos .efm-caja{background:#FFFBF8;width:100%;max-width:560px;border-radius:24px 24px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.2)}
  #efMarcos h3{margin:0 0 12px;text-align:center;font:400 2rem 'Great Vibes','GV',cursive;color:#8B4789}
  #efMarcos .efm-rej{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
  #efMarcos button.efm-op{border:2px solid transparent;background:#F8EEF2;border-radius:16px;padding:10px 6px 8px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font:500 .78rem system-ui,sans-serif;color:#5E3A57}
  #efMarcos button.efm-op.on{border-color:#D9AE52;background:#FFF6E2}
  #efMarcos .efm-vista{width:62px;container-type:inline-size;transform:rotate(-2deg)}
  #efMarcos .efm-cerrar{display:block;margin:14px auto 0;border:0;background:none;color:#8B4789;text-decoration:underline;font:.95rem system-ui,sans-serif;cursor:pointer}`;
  document.head.appendChild(css);

  window.efElegirMarco = (src, actual) => new Promise(ok => {
    document.getElementById('efMarcos')?.remove();
    const v = document.createElement('div'); v.id = 'efMarcos';
    v.innerHTML = `<div class="efm-caja"><h3>Escoge el marco</h3><div class="efm-rej">${MARCOS.map(([id, n]) =>
      `<button type="button" class="efm-op${(actual || 'polaroid') === id ? ' on' : ''}" data-m="${id}"><div class="efm-vista">${efMarcoHTML(src, id)}</div>${n}</button>`).join('')}</div>
      <button type="button" class="efm-cerrar">Cancelar</button></div>`;
    const fin = m => { v.remove(); ok(m); };
    v.onclick = e => {
      const b = e.target.closest('[data-m]'); if (b) return fin(b.dataset.m);
      if (e.target === v || e.target.closest('.efm-cerrar')) fin(null);
    };
    document.body.appendChild(v);
  });
})();
