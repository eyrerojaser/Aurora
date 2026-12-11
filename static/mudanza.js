// Ella Florece ahora es Nació la Reina: en el dominio viejo, el journal y el diario
// avisan cómo llevarse lo escrito (vive en este aparato, atado a ellaflorece.com).
(() => {
  if (!/(^|\.)ellaflorece\.com$/i.test(location.hostname)) return;
  const app = location.pathname.startsWith('/diario') ? 'diario' : 'journal';
  let llave = '';
  try { llave = localStorage.getItem('ef-llave-' + app) || ''; } catch (e) { }
  const destino = 'https://naciolareina.com/' + app + '/' + (llave ? '?llave=' + encodeURIComponent(llave) : '');
  const caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(40,20,35,.55);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Poppins,system-ui,sans-serif';
  caja.innerHTML = `<div style="background:#fff;border-radius:22px;padding:22px;max-width:400px;color:#4E3446;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.25)">
    <div style="font-size:2rem">👑</div>
    <h3 style="margin:.2rem 0 .5rem;font:600 1.45rem Poppins,sans-serif;color:#8B4789">¡Nos mudamos!</h3>
    <p style="font-size:.92rem;line-height:1.5;margin:0 0 .8rem">Ella Florece ahora se llama <b>Nació la Reina</b>. Para llevarte todo lo que escribiste:</p>
    <ol style="text-align:left;font-size:.88rem;line-height:1.55;padding-left:1.2rem;margin:0 0 1rem">
      <li>Toca <b>Guardar mi copia</b> (se guarda en tus descargas).</li>
      <li>Toca <b>Abrir en Nació la Reina</b>.</li>
      <li>Allá ve a <b>Más → Recuperar una copia</b> y escoge el archivo.</li>
    </ol>
    <button type="button" id="mdCopia" style="display:block;width:100%;border:0;border-radius:999px;padding:12px;margin-bottom:8px;font:600 .95rem Poppins,sans-serif;background:linear-gradient(135deg,#B566A8,#8B4789);color:#fff">💾 Guardar mi copia</button>
    <a href="${destino}" style="display:block;border:1.5px solid #E3C3D5;border-radius:999px;padding:11px;font:600 .95rem Poppins,sans-serif;color:#8B4789;text-decoration:none">👑 Abrir en Nació la Reina</a>
    <button type="button" id="mdCerrar" style="margin-top:10px;border:0;background:none;color:#8E7A87;font-size:.82rem;text-decoration:underline">Ahora no</button>
  </div>`;
  const poner = () => {
    document.body.appendChild(caja);
    caja.querySelector('#mdCopia').onclick = () => { const b = document.getElementById('mm-copia'); if (b) b.click(); };
    caja.querySelector('#mdCerrar').onclick = () => caja.remove();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner); else poner();
})();
