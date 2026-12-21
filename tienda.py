# ===== TIENDA DE PAPELERÍA DIGITAL =====
# Productos con fotos y archivo descargable guardados en Neon (Postgres), pago con Stripe Checkout,
# enlace de descarga que caduca (3 días o 5 descargas) y que solo se crea cuando el webhook de Stripe confirma el pago.
import re, os, json, secrets, unicodedata
from datetime import datetime, timedelta
from flask import request, jsonify, session, Response, send_from_directory, stream_with_context, redirect
from psycopg2.extras import RealDictCursor
import psycopg2

DIAS_DESCARGA = 3
MAX_DESCARGAS = 5
MAX_ARCHIVO = 150 * 1024 * 1024     # 150 MB por archivo
MAX_FOTO = 6 * 1024 * 1024          # las fotos llegan ya achicadas desde el panel
TAM_PARTE = 4 * 1024 * 1024         # el archivo se sube y se guarda en partes de 4 MB
PAISES_ENVIO = [p.strip().upper() for p in os.environ.get('TIENDA_PAISES_ENVIO', 'US').split(',') if p.strip()]

ESQUEMA_TIENDA = '''
CREATE TABLE IF NOT EXISTS tienda_categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    orden INTEGER NOT NULL DEFAULT 0,
    activa BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS tienda_productos (
    id SERIAL PRIMARY KEY,
    categoria_id INTEGER REFERENCES tienda_categorias(id) ON DELETE SET NULL,
    nombre VARCHAR(140) NOT NULL,
    slug VARCHAR(170) UNIQUE,
    descripcion TEXT NOT NULL DEFAULT '',
    precio_cents INTEGER NOT NULL DEFAULT 0,
    formato VARCHAR(40) NOT NULL DEFAULT 'PDF',
    activo BOOLEAN NOT NULL DEFAULT FALSE,
    orden INTEGER NOT NULL DEFAULT 0,
    archivo_id INTEGER,
    creado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS tienda_fotos (
    id SERIAL PRIMARY KEY,
    producto_id INTEGER NOT NULL REFERENCES tienda_productos(id) ON DELETE CASCADE,
    orden INTEGER NOT NULL DEFAULT 0,
    mime VARCHAR(40) NOT NULL,
    datos BYTEA NOT NULL
);
CREATE TABLE IF NOT EXISTS tienda_archivos (
    id SERIAL PRIMARY KEY,
    producto_id INTEGER NOT NULL REFERENCES tienda_productos(id) ON DELETE CASCADE,
    nombre VARCHAR(200) NOT NULL,
    mime VARCHAR(100) NOT NULL DEFAULT 'application/octet-stream',
    tamano BIGINT NOT NULL DEFAULT 0,
    partes INTEGER NOT NULL DEFAULT 0,
    listo BOOLEAN NOT NULL DEFAULT FALSE,
    creado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS tienda_archivo_partes (
    archivo_id INTEGER NOT NULL REFERENCES tienda_archivos(id) ON DELETE CASCADE,
    n INTEGER NOT NULL,
    datos BYTEA NOT NULL,
    PRIMARY KEY (archivo_id, n)
);
CREATE TABLE IF NOT EXISTS tienda_pedidos (
    id SERIAL PRIMARY KEY,
    producto_id INTEGER REFERENCES tienda_productos(id) ON DELETE SET NULL,
    producto_nombre VARCHAR(140) NOT NULL DEFAULT '',
    archivo_id INTEGER,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    email VARCHAR(255),
    monto_cents INTEGER NOT NULL DEFAULT 0,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    stripe_session_id VARCHAR(255) UNIQUE,
    payment_intent VARCHAR(255),
    creado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    pagado_en TIMESTAMP
);
CREATE TABLE IF NOT EXISTS tienda_descargas (
    token VARCHAR(80) PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES tienda_pedidos(id) ON DELETE CASCADE,
    expira TIMESTAMP NOT NULL,
    max_descargas INTEGER NOT NULL DEFAULT 5,
    usadas INTEGER NOT NULL DEFAULT 0,
    creado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tienda_pedidos_usuario ON tienda_pedidos (usuario_id);
CREATE INDEX IF NOT EXISTS idx_tienda_pedidos_email ON tienda_pedidos (lower(email));
CREATE INDEX IF NOT EXISTS idx_tienda_pedidos_pi ON tienda_pedidos (payment_intent);
-- productos físicos (planners impresos de inventario, con envío)
ALTER TABLE tienda_productos ADD COLUMN IF NOT EXISTS tipo VARCHAR(10) NOT NULL DEFAULT 'digital';
ALTER TABLE tienda_productos ADD COLUMN IF NOT EXISTS enlace_canva TEXT;
ALTER TABLE tienda_productos ADD COLUMN IF NOT EXISTS acceso VARCHAR(10);
CREATE TABLE IF NOT EXISTS tienda_llaves (
    llave VARCHAR(24) PRIMARY KEY,
    app VARCHAR(10) NOT NULL,
    pedido_id INTEGER,
    email VARCHAR(255),
    dispositivos TEXT NOT NULL DEFAULT '[]',
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    creado TIMESTAMP DEFAULT NOW()
);
ALTER TABLE tienda_productos ADD COLUMN IF NOT EXISTS stock INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tienda_productos ADD COLUMN IF NOT EXISTS envio_cents INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tienda_pedidos ADD COLUMN IF NOT EXISTS tipo VARCHAR(10) NOT NULL DEFAULT 'digital';
ALTER TABLE tienda_pedidos ADD COLUMN IF NOT EXISTS envio_cents INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tienda_pedidos ADD COLUMN IF NOT EXISTS direccion TEXT;
ALTER TABLE tienda_pedidos ADD COLUMN IF NOT EXISTS enviado_en TIMESTAMP;
ALTER TABLE tienda_pedidos ADD COLUMN IF NOT EXISTS rastreo VARCHAR(200);
-- reseñas: solo quien compró puede dejar una (una por pedido) y Eyre la aprueba antes de que se vea
ALTER TABLE tienda_pedidos ADD COLUMN IF NOT EXISTS resena_token VARCHAR(40);
CREATE UNIQUE INDEX IF NOT EXISTS idx_tienda_pedidos_resena ON tienda_pedidos (resena_token);
CREATE TABLE IF NOT EXISTS tienda_resenas (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER UNIQUE REFERENCES tienda_pedidos(id) ON DELETE CASCADE,
    producto_id INTEGER REFERENCES tienda_productos(id) ON DELETE CASCADE,
    nombre VARCHAR(60) NOT NULL,
    estrellas SMALLINT NOT NULL,
    texto TEXT NOT NULL DEFAULT '',
    aprobada BOOLEAN NOT NULL DEFAULT FALSE,
    creado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tienda_resenas_prod ON tienda_resenas (producto_id) WHERE aprobada;
'''


def _slug(texto):
    t = unicodedata.normalize('NFKD', texto or '').encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:120] or 'producto'


def _nombre_archivo_seguro(nombre):
    base = unicodedata.normalize('NFKD', nombre or 'archivo').encode('ascii', 'ignore').decode()
    base = re.sub(r'[^A-Za-z0-9._ -]+', '', base).strip() or 'archivo'
    return base[:150]


def instalar(app, get_db, es_admin, enviar_correo, limiter, stripe, base_url, html_correo, avisar_venta=None, avisar_duena=None):
    """Registra todas las rutas de la tienda en la app."""

    def admin_o_401():
        return None if es_admin() else (jsonify({'error': 'No autorizado'}), 401)

    def pagina(nombre):
        r = send_from_directory('.', nombre)
        r.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
        return r

    # ---------- páginas ----------
    @app.route('/tienda')
    @app.route('/papeleria')
    @app.route('/tienda/<slug>')
    @limiter.exempt
    def tienda_pagina(slug=None):
        # enlace directo a un producto (/tienda/<slug> o /tienda?p=<slug>): la vista previa en
        # Facebook, Pinterest o WhatsApp sale con la foto, el nombre y el precio de ESE producto
        slug = (slug or request.args.get('p') or '').strip()[:160]
        if not slug:
            return pagina('tienda.html')
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT p.slug, p.nombre, p.descripcion, p.precio_cents,
                              (SELECT id FROM tienda_fotos WHERE producto_id = p.id ORDER BY orden, id LIMIT 1) AS foto
                       FROM tienda_productos p WHERE p.slug = %s AND p.activo''', (slug,))
        pr = cur.fetchone()
        if not pr:
            # enlace viejo (el producto cambió de nombre): el número del final sigue siendo el mismo
            m = re.search(r'-(\d+)$', slug)
            if m:
                cur.execute('SELECT slug FROM tienda_productos WHERE id = %s AND activo', (int(m.group(1)),))
                nuevo = cur.fetchone()
                if nuevo and nuevo['slug'] != slug:
                    cur.close(); conn.close()
                    return redirect(f"/tienda/{nuevo['slug']}", code=301)
            cur.close(); conn.close()
            return redirect('/tienda')
        cur.close(); conn.close()
        import html as _h
        base = base_url().rstrip('/')
        t = _h.escape(pr['nombre'], quote=True)
        d = _h.escape(' '.join((pr['descripcion'] or '').split())[:200], quote=True)
        img = f"{base}/api/tienda/foto/{pr['foto']}" if pr['foto'] else f'{base}/static/images/papeleria/portada-journal.webp?v=3'
        url = f"{base}/tienda/{pr['slug']}"
        precio = f"{pr['precio_cents'] / 100:.2f}"
        doc = open('tienda.html', encoding='utf-8').read()
        doc = re.sub(r'<title>.*?</title>', f'<title>{t} · Nació la Reina</title>', doc, count=1, flags=re.S)
        doc = re.sub(r'<meta property="og:title"[^>]*>', f'<meta property="og:title" content="{t}">', doc, count=1)
        doc = re.sub(r'<meta property="og:description"[^>]*>', f'<meta property="og:description" content="{d}">', doc, count=1)
        doc = re.sub(r'<meta property="og:image"[^>]*>', f'''<meta property="og:image" content="{img}">
  <meta property="og:url" content="{url}">
  <meta property="og:type" content="product">
  <meta property="og:site_name" content="Nació la Reina">
  <meta property="product:price:amount" content="{precio}">
  <meta property="product:price:currency" content="USD">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="{url}">
  <script>window.EF_PRODUCTO = {json.dumps(pr['slug'])};</script>''', doc, count=1)
        r = Response(doc, mimetype='text/html')
        r.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
        return r

    @app.route('/tienda/politicas')
    @limiter.exempt
    def tienda_politicas_pagina():
        return pagina('tienda-politicas.html')

    @app.route('/tienda/resena/<tok>')
    @limiter.exempt
    def tienda_resena_pagina(tok):
        return pagina('tienda-resena.html')

    @app.route('/tienda/gracias')
    @limiter.exempt
    def tienda_gracias_pagina():
        return pagina('tienda-gracias.html')

    @app.route('/admin/tienda')
    @limiter.exempt
    def tienda_admin_pagina():
        return pagina('admin-tienda.html')

    # ---------- catálogo público ----------
    @app.route('/api/tienda/catalogo')
    @limiter.exempt
    def tienda_catalogo():
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('SELECT id, nombre FROM tienda_categorias WHERE activa ORDER BY orden, id')
        cats = cur.fetchall()
        cur.execute('''SELECT p.id, p.slug, p.nombre, p.descripcion, p.precio_cents, p.formato, p.categoria_id,
                              p.tipo, p.envio_cents, (p.tipo = 'fisico' AND p.stock <= 0) AS agotado, (p.enlace_canva IS NOT NULL) AS canva, p.acceso,
                              COALESCE(array_agg(f.id ORDER BY f.orden, f.id) FILTER (WHERE f.id IS NOT NULL), '{}') AS fotos,
                              (SELECT count(*) FROM tienda_resenas r WHERE r.producto_id = p.id AND r.aprobada) AS resenas,
                              (SELECT round(avg(estrellas)::numeric, 1)::float FROM tienda_resenas r WHERE r.producto_id = p.id AND r.aprobada) AS estrellas
                       FROM tienda_productos p LEFT JOIN tienda_fotos f ON f.producto_id = p.id
                       LEFT JOIN tienda_categorias c ON c.id = p.categoria_id
                       WHERE p.activo AND (p.archivo_id IS NOT NULL OR p.tipo = 'fisico' OR p.enlace_canva IS NOT NULL OR p.acceso IS NOT NULL) AND (c.id IS NULL OR c.activa)
                       GROUP BY p.id ORDER BY p.orden, p.id DESC''')
        prods = cur.fetchall(); cur.close(); conn.close()
        usadas = {p['categoria_id'] for p in prods}
        return jsonify({'categorias': [c for c in cats if c['id'] in usadas], 'productos': prods,
                        'cobros': bool(stripe.api_key)})

    @app.route('/api/tienda/foto/<int:fid>')
    @limiter.exempt
    def tienda_foto(fid):
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT mime, datos FROM tienda_fotos WHERE id = %s', (fid,))
        f = cur.fetchone(); cur.close(); conn.close()
        if not f:
            return 'No encontrada', 404
        r = Response(bytes(f[1]), mimetype=f[0])
        r.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        return r

    # ---------- comprar ----------
    @app.route('/api/tienda/comprar', methods=['POST'])
    @limiter.limit('40 per hour')
    def tienda_comprar():
        d = request.get_json(silent=True) or {}
        r, st = crear_pago(d.get('producto_id'))
        return jsonify(r), st

    def url_app(a, llave):   # dónde se abre cada compra con llave
        return f'{base_url()}/catalogo?llave={llave}' if a == 'catalogo' else f'{base_url()}/{a}/?llave={llave}'

    # botón "Conseguir el mío" del journal / diario: va directo al pago de Stripe
    @app.route('/tienda/llevar/<app_>')
    @limiter.limit('40 per hour')
    def tienda_llevar(app_):
        if app_ not in ('journal', 'diario', 'catalogo', 'planner'):
            return redirect('/tienda')
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT id, slug FROM tienda_productos WHERE activo AND acceso IN (%s, 'ambos')
                       ORDER BY (acceso = %s) DESC, orden, id DESC LIMIT 1''', (app_, app_))
        p = cur.fetchone(); cur.close(); conn.close()
        if not p:
            return redirect('/tienda')
        r, st = crear_pago(p['id'])
        return redirect(r['url'], code=303) if r.get('url') else redirect(f"/tienda?p={p['slug']}")

    def crear_pago(producto_id):
        if not stripe.api_key:
            return {'error': 'Los pagos se activan muy pronto 💗'}, 400
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT p.id, p.nombre, p.slug, p.descripcion, p.precio_cents, p.formato, p.archivo_id, p.tipo, p.stock, p.envio_cents,
                              (SELECT id FROM tienda_fotos WHERE producto_id = p.id ORDER BY orden, id LIMIT 1) AS foto
                       FROM tienda_productos p WHERE p.id = %s AND p.activo AND (p.archivo_id IS NOT NULL OR p.tipo = 'fisico' OR p.enlace_canva IS NOT NULL OR p.acceso IS NOT NULL)''', (producto_id,))
        p = cur.fetchone()
        if not p or p['precio_cents'] < 50:
            cur.close(); conn.close()
            return {'error': 'Este producto no está disponible'}, 404
        fisico = p['tipo'] == 'fisico'
        if fisico and p['stock'] <= 0:
            cur.close(); conn.close()
            return {'error': 'Se agotó por ahora 💗 Vuelve pronto.'}, 409
        usuario_id = session.get('usuario_id'); email = None
        if usuario_id:
            cur.execute('SELECT email FROM usuarios WHERE id = %s', (usuario_id,))
            u = cur.fetchone(); email = u['email'] if u else None
        cur.execute('''INSERT INTO tienda_pedidos (producto_id, producto_nombre, archivo_id, usuario_id, email, monto_cents, tipo, envio_cents)
                       VALUES (%s, %s, %s, %s, %s, %s, %s, %s) RETURNING id''',
                    (p['id'], p['nombre'], None if fisico else p['archivo_id'], usuario_id, email, p['precio_cents'], p['tipo'], p['envio_cents'] if fisico else 0))
        pedido_id = cur.fetchone()['id']; conn.commit()
        base = base_url()
        try:
            datos_prod = {'name': p['nombre'], 'description': 'Producto impreso, con envío a tu casa' if fisico else f"Producto digital · {p['formato']}"}
            if p['foto'] and base.startswith('https://'):
                datos_prod['images'] = [f"{base}/api/tienda/foto/{p['foto']}"]
            extra = {'customer_email': email} if email else {}
            if fisico:   # se pide la dirección de envío y se cobra el envío
                extra['shipping_address_collection'] = {'allowed_countries': PAISES_ENVIO or ['US']}
                extra['phone_number_collection'] = {'enabled': True}
                extra['shipping_options'] = [{'shipping_rate_data': {'type': 'fixed_amount', 'display_name': 'Envío' if p['envio_cents'] else 'Envío gratis',
                                                                     'fixed_amount': {'amount': p['envio_cents'], 'currency': 'usd'}}}]
            ses = stripe.checkout.Session.create(
                mode='payment',
                line_items=[{'price_data': {'currency': 'usd', 'product_data': datos_prod, 'unit_amount': p['precio_cents']}, 'quantity': 1}],
                success_url=f'{base}/tienda/gracias?s={{CHECKOUT_SESSION_ID}}',
                cancel_url=f"{base}/tienda?p={p['slug']}",
                metadata={'tienda_pedido': str(pedido_id)},
                payment_intent_data={'metadata': {'tienda_pedido': str(pedido_id)}},
                **extra)
        except Exception as e:
            print(f'❌ Tienda: Stripe no creó el pago: {e}')
            cur.execute("UPDATE tienda_pedidos SET estado = 'error' WHERE id = %s", (pedido_id,)); conn.commit()
            cur.close(); conn.close()
            return {'error': 'No se pudo abrir el pago. Inténtalo otra vez en un momentito.'}, 500
        cur.execute('UPDATE tienda_pedidos SET stripe_session_id = %s WHERE id = %s', (ses.id, pedido_id))
        conn.commit(); cur.close(); conn.close()
        return {'url': ses.url}, 200

    # ---------- después de pagar ----------
    @app.route('/api/tienda/pedido')
    @limiter.limit('300 per hour')
    def tienda_pedido_estado():
        sid = (request.args.get('s') or '').strip()
        if not sid.startswith('cs_'):
            return jsonify({'estado': 'desconocido'}), 404
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT p.id, p.estado, p.email, p.producto_nombre, p.tipo,
                              (SELECT token FROM tienda_descargas d WHERE d.pedido_id = p.id ORDER BY creado LIMIT 1) AS token
                       FROM tienda_pedidos p WHERE p.stripe_session_id = %s''', (sid,))
        p = cur.fetchone(); cur.close(); conn.close()
        if not p:
            return jsonify({'estado': 'desconocido'}), 404
        if p['estado'] == 'pagado' and p['tipo'] == 'fisico':
            return jsonify({'estado': 'pagado', 'tipo': 'fisico', 'producto': p['producto_nombre'], 'email': p['email']})
        if p['estado'] != 'pagado' or not p['token']:
            return jsonify({'estado': p['estado'], 'producto': p['producto_nombre']})   # todavía esperando al webhook
        return jsonify({'estado': 'pagado', 'producto': p['producto_nombre'], 'email': p['email'],
                        'descarga': f"/descarga/{p['token']}", 'dias': DIAS_DESCARGA, 'max': MAX_DESCARGAS})

    def crear_enlace(cur, pedido_id):
        token = secrets.token_urlsafe(32)
        cur.execute('INSERT INTO tienda_descargas (token, pedido_id, expira, max_descargas) VALUES (%s, %s, %s, %s)',
                    (token, pedido_id, datetime.utcnow() + timedelta(days=DIAS_DESCARGA), MAX_DESCARGAS))
        return token

    def info_enlace(cur, token):
        cur.execute('''SELECT d.token, d.pedido_id, d.expira, d.max_descargas, d.usadas, p.estado, p.producto_nombre, p.archivo_id,
                              a.nombre AS archivo, a.tamano, a.mime, a.partes, a.listo, pr.enlace_canva, pr.acceso,
                              (SELECT llave FROM tienda_llaves l WHERE l.pedido_id = p.id AND l.activa LIMIT 1) AS llave
                       FROM tienda_descargas d JOIN tienda_pedidos p ON p.id = d.pedido_id
                       LEFT JOIN tienda_archivos a ON a.id = p.archivo_id
                       LEFT JOIN tienda_productos pr ON pr.id = p.producto_id WHERE d.token = %s''', (token,))
        return cur.fetchone()

    @app.route('/descarga/<token>')
    @limiter.limit('120 per hour')
    def tienda_descarga_pagina(token):
        # Página con botón (los revisores de enlaces de los correos no gastan descargas)
        return pagina('tienda-descarga.html')

    @app.route('/api/tienda/descarga/<token>')
    @limiter.limit('200 per hour')
    def tienda_descarga_info(token):
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        e = info_enlace(cur, token)
        resena = None
        if e and e['estado'] == 'pagado':
            resena = f"/tienda/resena/{token_resena(cur, e['pedido_id'])}"; conn.commit()
        cur.close(); conn.close()
        if not e or e['estado'] != 'pagado':
            return jsonify({'ok': False, 'motivo': 'invalido'}), 404
        quedan = max(0, e['max_descargas'] - e['usadas'])
        vencido = e['expira'] < datetime.utcnow() or quedan == 0
        # la plantilla de Canva no gasta descargas: solo se ve mientras el enlace esté vigente por fecha
        canva = e['enlace_canva'] if e['expira'] >= datetime.utcnow() else None
        # puede traer varias plantillas: una por línea, «Nombre: enlace» o solo el enlace
        canvas = []
        for linea in (canva or '').splitlines():
            m = re.search(r'https?://([\w-]+\.)*canva\.(com|link)/\S+', linea)
            if m:
                nom = linea[:m.start()].strip().rstrip(':·-–—').strip()
                canvas.append({'nombre': nom[:60], 'url': m.group(0)})
        canva = canvas[0]['url'] if canvas else None
        # Journal / Mi Diario: la llave no caduca (es su compra para siempre)
        apps = {'journal': ['journal'], 'diario': ['diario'], 'ambos': ['journal', 'diario'], 'catalogo': ['catalogo'], 'planner': ['planner']}.get(e.get('acceso') or '', [])
        accesos = [{'app': a, 'url': url_app(a, e['llave'])} for a in apps] if e.get('llave') else []
        tiene_archivo = bool(e['listo']) and quedan > 0
        ok = (tiene_archivo and e['expira'] >= datetime.utcnow()) or bool(canva) or bool(accesos)
        return jsonify({'ok': ok, 'motivo': '' if ok else ('vencido' if (e['expira'] < datetime.utcnow() or quedan == 0) else 'archivo'),
                        'producto': e['producto_nombre'], 'archivo': e['archivo'] if tiene_archivo else None, 'tamano': e['tamano'],
                        'canva': canva, 'canvas': canvas, 'accesos': accesos, 'llave': e.get('llave') if accesos else None,
                        'quedan': quedan, 'expira': e['expira'].isoformat() + 'Z', 'resena': resena})

    @app.route('/descarga/<token>/archivo')
    @limiter.limit('60 per hour')
    def tienda_descarga_archivo(token):
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        # suma una descarga solo si el enlace sigue vigente (en una sola operación, sin carreras)
        cur.execute('''UPDATE tienda_descargas d SET usadas = usadas + 1
                       FROM tienda_pedidos p WHERE p.id = d.pedido_id AND d.token = %s AND p.estado = 'pagado'
                         AND d.expira > %s AND d.usadas < d.max_descargas
                       RETURNING d.pedido_id''', (token, datetime.utcnow()))
        ok = cur.fetchone()
        if not ok:
            conn.rollback(); cur.close(); conn.close()
            return redirect(f'/descarga/{token}')
        e = info_enlace(cur, token)
        if not e or not e['listo']:
            conn.rollback(); cur.close(); conn.close()
            return redirect(f'/descarga/{token}')
        conn.commit(); cur.close(); conn.close()
        archivo_id, partes = e['archivo_id'], e['partes']

        def generar():
            c2 = get_db(); k = c2.cursor()
            try:
                for n in range(partes):
                    k.execute('SELECT datos FROM tienda_archivo_partes WHERE archivo_id = %s AND n = %s', (archivo_id, n))
                    fila = k.fetchone()
                    if fila:
                        yield bytes(fila[0])
            finally:
                k.close(); c2.close()

        nombre = _nombre_archivo_seguro(e['archivo'])
        r = Response(stream_with_context(generar()), mimetype=e['mime'] or 'application/octet-stream')
        r.headers['Content-Disposition'] = f'attachment; filename="{nombre}"'
        r.headers['Content-Length'] = str(e['tamano'])
        r.headers['Cache-Control'] = 'no-store'
        return r

    # ---------- reseñas ----------
    def token_resena(cur, pedido_id):
        cur.execute('SELECT resena_token FROM tienda_pedidos WHERE id = %s', (pedido_id,))
        f = cur.fetchone()
        tok = f and (f['resena_token'] if isinstance(f, dict) else f[0])
        if not tok:
            tok = secrets.token_urlsafe(18)
            cur.execute('UPDATE tienda_pedidos SET resena_token = %s WHERE id = %s', (tok, pedido_id))
        return tok

    def pedido_de_resena(cur, tok):
        cur.execute('''SELECT p.id, p.producto_id, p.producto_nombre,
                              (SELECT id FROM tienda_fotos WHERE producto_id = p.producto_id ORDER BY orden, id LIMIT 1) AS foto
                       FROM tienda_pedidos p WHERE p.resena_token = %s AND p.estado = 'pagado' AND p.producto_id IS NOT NULL''', (tok,))
        return cur.fetchone()

    @app.route('/api/tienda/resena/<tok>', methods=['GET', 'POST'])
    @limiter.limit('60 per hour')
    def tienda_resena(tok):
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        p = pedido_de_resena(cur, (tok or '')[:40])
        if not p:
            cur.close(); conn.close()
            return jsonify({'error': 'Este enlace de reseña no es válido'}), 404
        if request.method == 'GET':
            cur.execute('SELECT nombre, estrellas, texto, aprobada FROM tienda_resenas WHERE pedido_id = %s', (p['id'],))
            r = cur.fetchone(); cur.close(); conn.close()
            return jsonify({'producto': p['producto_nombre'], 'foto': p['foto'], 'resena': r})
        d = request.get_json(silent=True) or {}
        nombre = ' '.join(str(d.get('nombre') or '').split())[:60]
        texto = str(d.get('texto') or '').strip()[:1500]
        try: estrellas = int(d.get('estrellas'))
        except (TypeError, ValueError): estrellas = 0
        if not nombre or not 1 <= estrellas <= 5:
            cur.close(); conn.close()
            return jsonify({'error': 'Escribe tu nombre y elige las estrellas'}), 400
        cur.execute('''INSERT INTO tienda_resenas (pedido_id, producto_id, nombre, estrellas, texto)
                       VALUES (%s, %s, %s, %s, %s)
                       ON CONFLICT (pedido_id) DO UPDATE SET nombre = EXCLUDED.nombre, estrellas = EXCLUDED.estrellas,
                           texto = EXCLUDED.texto, aprobada = FALSE, creado = CURRENT_TIMESTAMP''',
                    (p['id'], p['producto_id'], nombre, estrellas, texto))
        conn.commit(); cur.close(); conn.close()
        aviso = os.environ.get('TIENDA_AVISOS_EMAIL', '').strip()
        if aviso:
            import html as _h
            try:
                enviar_correo(aviso, f"⭐ Nueva reseña de {p['producto_nombre']}", html_correo('Tienes una reseña nueva',
                              f"<p><b>{_h.escape(nombre)}</b> · {'★' * estrellas}{'☆' * (5 - estrellas)}</p><p>{_h.escape(texto)}</p>"
                              f"<p>Apruébala en tu panel de la tienda, pestaña Reseñas, para que se vea.</p>"))
            except Exception as e:
                print(f'⚠️ Tienda: no salió el aviso de reseña: {e}')
        return jsonify({'ok': True})

    @app.route('/api/tienda/resenas/<int:pid>')
    @limiter.exempt
    def tienda_resenas_producto(pid):
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT nombre, estrellas, texto, creado FROM tienda_resenas
                       WHERE producto_id = %s AND aprobada ORDER BY creado DESC LIMIT 100''', (pid,))
        filas = cur.fetchall(); cur.close(); conn.close()
        for f in filas:
            f['creado'] = f['creado'].isoformat()
        return jsonify(filas)

    @app.route('/api/admin/tienda/resenas')
    def tienda_admin_resenas():
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT r.id, r.nombre, r.estrellas, r.texto, r.aprobada, r.creado, pr.nombre AS producto, p.email
                       FROM tienda_resenas r LEFT JOIN tienda_productos pr ON pr.id = r.producto_id
                       LEFT JOIN tienda_pedidos p ON p.id = r.pedido_id
                       ORDER BY r.aprobada, r.creado DESC LIMIT 500''')
        filas = cur.fetchall(); cur.close(); conn.close()
        for f in filas:
            f['creado'] = f['creado'].isoformat()
        return jsonify(filas)

    @app.route('/api/admin/tienda/resenas/<int:rid>', methods=['PATCH', 'DELETE'])
    def tienda_admin_resena(rid):
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor()
        if request.method == 'DELETE':
            cur.execute('DELETE FROM tienda_resenas WHERE id = %s', (rid,))
        else:
            cur.execute('UPDATE tienda_resenas SET aprobada = %s WHERE id = %s',
                        (bool((request.get_json(silent=True) or {}).get('aprobada')), rid))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': True})

    # ---------- mis compras ----------
    @app.route('/api/tienda/mis-compras')
    def tienda_mis_compras():
        uid = session.get('usuario_id')
        if not uid:
            return jsonify({'error': 'No autenticado'}), 401
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT p.id, p.producto_id, p.producto_nombre, p.monto_cents, p.pagado_en, pr.formato, p.tipo, p.enviado_en, p.rastreo,
                              (SELECT id FROM tienda_fotos WHERE producto_id = p.producto_id ORDER BY orden, id LIMIT 1) AS foto
                       FROM tienda_pedidos p LEFT JOIN tienda_productos pr ON pr.id = p.producto_id
                       WHERE p.estado = 'pagado' AND (p.usuario_id = %s OR lower(p.email) = (SELECT lower(email) FROM usuarios WHERE id = %s))
                       ORDER BY p.pagado_en DESC''', (uid, uid))
        filas = cur.fetchall()
        for f in filas:   # enlace para dejar su reseña (lo físico, cuando ya salió)
            f['resena'] = f"/tienda/resena/{token_resena(cur, f['id'])}" if (f['tipo'] != 'fisico' or f['enviado_en']) and f.get('producto_id') else None
        conn.commit(); cur.close(); conn.close()
        for f in filas:
            f['pagado_en'] = f['pagado_en'].isoformat() if f['pagado_en'] else None
            f['enviado_en'] = f['enviado_en'].isoformat() if f['enviado_en'] else None
        return jsonify(filas)

    @app.route('/api/tienda/mis-compras/<int:pid>/enlace', methods=['POST'])
    @limiter.limit('30 per hour')
    def tienda_mis_compras_enlace(pid):
        uid = session.get('usuario_id')
        if not uid:
            return jsonify({'error': 'No autenticado'}), 401
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT id FROM tienda_pedidos WHERE id = %s AND estado = 'pagado' AND tipo = 'digital'
                       AND (usuario_id = %s OR lower(email) = (SELECT lower(email) FROM usuarios WHERE id = %s))''', (pid, uid, uid))
        if not cur.fetchone():
            cur.close(); conn.close()
            return jsonify({'error': 'No encontrada'}), 404
        token = crear_enlace(cur, pid); conn.commit(); cur.close(); conn.close()
        return jsonify({'url': f'/descarga/{token}'})

    # ---------- webhook (lo llama el webhook general de Stripe) ----------
    def correo_llave(correo, acceso, llave, producto, regalo=False):
        apps = {'journal': [('journal', 'Mi Journal de Amor Propio')], 'diario': [('diario', 'Mi Diario')],
                'ambos': [('journal', 'Mi Journal de Amor Propio'), ('diario', 'Mi Diario')], 'catalogo': [('catalogo', 'el Armador de catálogo')], 'planner': [('planner', 'Mi Planner de Autocuidado')]}[acceso]
        botones = ''.join(f'''<p style="text-align:center;margin:18px 0"><a href="{url_app(a, llave)}" style="background:#8E5466;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">Abrir {n}</a></p>''' for a, n in apps)
        cuerpo = f'''<p style="font-size:16px">{'¡Tienes un regalo! 🎁' if regalo else '¡Gracias por tu compra! 💗'}</p>
          <p>Ya puedes abrir tu <b>{producto}</b>. Toca el botón desde el teléfono, la tablet o la computadora donde lo quieras usar:</p>
          {botones}
          <p style="color:#7A6372;font-size:14px">Tu llave personal es <b style="font-size:16px;letter-spacing:1px;color:#4E3446">{llave}</b>. Guárdala: sirve en hasta 5 aparatos.
          Si algún día cambias de teléfono, abre el mismo botón otra vez.</p>
          <p style="color:#7A6372;font-size:14px">Consejo: al abrirlo, en el menú del navegador toca <b>«Agregar a la pantalla de inicio»</b> para tenerlo como una app.</p>'''
        return enviar_correo(correo, f'Tu {producto} está listo 🌸', html_correo('¡Un regalo para ti!' if regalo else '¡Ya es tuyo!', cuerpo))

    def crear_llave(cur, app_, pid, correo):
        abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
        for _ in range(8):
            k = 'EF-' + ''.join(secrets.choice(abc) for _ in range(4)) + '-' + ''.join(secrets.choice(abc) for _ in range(4))
            cur.execute('INSERT INTO tienda_llaves (llave, app, pedido_id, email) VALUES (%s,%s,%s,%s) ON CONFLICT DO NOTHING RETURNING llave', (k, app_, pid, correo))
            if cur.fetchone(): return k
        raise RuntimeError('no se pudo crear la llave')

    def confirmar_pago(cur, ses):
        pedido_id = (ses.get('metadata') or {}).get('tienda_pedido')
        if not pedido_id or ses.get('payment_status') != 'paid':
            return False
        email = ((ses.get('customer_details') or {}).get('email') or ses.get('customer_email') or '').strip().lower() or None
        cur.execute('''UPDATE tienda_pedidos SET estado = 'pagado', pagado_en = CURRENT_TIMESTAMP,
                              email = COALESCE(email, %s), payment_intent = %s
                       WHERE id = %s AND estado IN ('pendiente', 'error') RETURNING id, email, producto_nombre, usuario_id, tipo, producto_id''',
                    (email, ses.get('payment_intent'), int(pedido_id)))
        p = cur.fetchone()
        if not p:
            return False   # ya estaba confirmado (Stripe puede avisar dos veces)
        pid, correo, producto, uid, tipo, prod_id = p
        if ses.get('amount_total'):
            cur.execute('UPDATE tienda_pedidos SET monto_cents = %s WHERE id = %s', (int(ses['amount_total']), pid))
        if not uid and correo:
            cur.execute('UPDATE tienda_pedidos SET usuario_id = (SELECT id FROM usuarios WHERE lower(email) = %s LIMIT 1) WHERE id = %s', (correo, pid))
        if avisar_venta:   # aviso a la dueña: correo y notificación en su teléfono
            try: avisar_venta(producto, ses.get('amount_total') or 0, correo)
            except Exception as e: print(f'⚠️ Tienda: no salió el aviso de venta: {e}')
        if tipo == 'fisico':
            return confirmar_fisico(cur, ses, pid, correo, producto, prod_id)
        token = crear_enlace(cur, pid)
        print(f'🛍️ Tienda: pago confirmado del pedido {pid} ({producto})')
        cur.execute('SELECT enlace_canva, archivo_id, acceso FROM tienda_productos WHERE id = %s', (prod_id,))
        pr = cur.fetchone() or (None, None, None)
        es_canva = bool(pr[0])
        if pr[2]:   # da acceso al Journal y/o a Mi Diario: una llave personal
            llave = crear_llave(cur, pr[2], pid, correo)
            if correo:
                try:
                    correo_llave(correo, pr[2], llave, producto)
                except Exception as e:
                    print(f'⚠️ Tienda: no salió el correo del pedido {pid}: {e}')
            return True
        if correo:
            enlace = f'{base_url()}/descarga/{token}'
            boton = '🎨 Abrir mi plantilla' if es_canva and not pr[1] else ('Descargar y abrir mi plantilla' if es_canva else 'Descargar mi archivo')
            extra_canva = ('''<p style="color:#7A6372;font-size:14px">🎨 <b>Tu plantilla de Canva:</b> al abrirla, Canva te crea tu propia copia (sirve la cuenta gratis).
              Cámbiale fotos, textos y colores, y descárgala en PDF. Si quieres verla como libro que pasa las páginas,
              sube ese PDF a tu Google Drive y pega el enlace en <a href="''' + base_url() + '''/flipbook">''' + base_url().replace('https://', '') + '''/flipbook</a>.</p>''') if es_canva else ''
            cuerpo = f'''<p style="font-size:16px">¡Gracias por tu compra! 💗</p>
              <p>Aquí está tu <b>{producto}</b>. Toca el botón:</p>
              <p style="text-align:center;margin:28px 0"><a href="{enlace}" style="background:#8E5466;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">{boton}</a></p>
              {extra_canva}
              <p style="color:#7A6372;font-size:14px">El enlace funciona por {DIAS_DESCARGA} días y hasta {MAX_DESCARGAS} descargas. Guarda tu archivo en tu teléfono o computadora.</p>
              <p style="color:#7A6372;font-size:14px">Si tienes cuenta en Nació la Reina con este correo, tu compra también queda guardada en <b>Yo → Mis compras</b>, y desde ahí puedes pedir un enlace nuevo cuando lo necesites.</p>'''
            try:
                enviar_correo(correo, f'Tu descarga: {producto} 🌸', html_correo('Tu compra está lista', cuerpo))
            except Exception as e:
                print(f'⚠️ Tienda: no salió el correo del pedido {pid}: {e}')
        return True

    def direccion_de(ses):
        envio = ses.get('shipping_details') or (ses.get('collected_information') or {}).get('shipping_details') or {}
        cd = ses.get('customer_details') or {}
        dire = envio.get('address') or cd.get('address') or {}
        partes = [envio.get('name') or cd.get('name') or '', dire.get('line1') or '', dire.get('line2') or '',
                  ' '.join(x for x in [dire.get('city') or '', dire.get('state') or '', dire.get('postal_code') or ''] if x),
                  dire.get('country') or '', ('Tel. ' + cd['phone']) if cd.get('phone') else '']
        return '\n'.join(x for x in partes if x.strip())

    def confirmar_fisico(cur, ses, pid, correo, producto, prod_id):
        dire = direccion_de(ses)
        cur.execute('UPDATE tienda_pedidos SET direccion = %s WHERE id = %s', (dire, pid))
        cur.execute('UPDATE tienda_productos SET stock = GREATEST(stock - 1, 0) WHERE id = %s', (prod_id,))
        print(f'📦 Tienda: pedido físico {pid} pagado ({producto})')
        dire_html = dire.replace('&', '&amp;').replace('<', '&lt;').replace('\n', '<br>')
        if correo:
            cuerpo = f'''<p style="font-size:16px">¡Gracias por tu compra! 💗</p>
              <p>Recibimos tu pedido de <b>{producto}</b>. Lo preparamos con mucho cariño y te avisamos por correo cuando salga hacia tu casa.</p>
              <p style="background:#FBF4F7;border-radius:12px;padding:12px 16px;color:#5A3A55"><b>Se envía a:</b><br>{dire_html}</p>
              <p style="color:#7A6372;font-size:14px">Si algo de la dirección no está bien, responde a este correo lo antes posible.</p>'''
            try:
                enviar_correo(correo, f'Recibimos tu pedido: {producto} 📦', html_correo('Tu pedido está confirmado', cuerpo))
            except Exception as e:
                print(f'⚠️ Tienda: no salió el correo del pedido {pid}: {e}')
        aviso = os.environ.get('TIENDA_AVISOS_EMAIL', '').strip()
        if aviso:   # aviso para Eyre: hay un paquete por enviar
            try:
                enviar_correo(aviso, f'📦 Nuevo pedido para enviar: {producto}', html_correo('Tienes un paquete por enviar',
                              f'<p><b>{producto}</b></p><p>{dire_html}</p><p>Correo de la clienta: {correo or "—"}</p><p>Márcalo como enviado en tu panel de la tienda.</p>'))
            except Exception as e:
                print(f'⚠️ Tienda: no salió el aviso del pedido {pid}: {e}')
        return True

    def anular_por_reembolso(cur, cargo):
        pi = cargo.get('payment_intent')
        if not pi:
            return
        cur.execute("UPDATE tienda_pedidos SET estado = 'reembolsado' WHERE payment_intent = %s RETURNING id", (pi,))
        for (pid,) in cur.fetchall():
            cur.execute('DELETE FROM tienda_descargas WHERE pedido_id = %s', (pid,))
            cur.execute('UPDATE tienda_llaves SET activa = FALSE WHERE pedido_id = %s', (pid,))

    # ---------- llave del Journal / Mi Diario ----------
    MAX_APARATOS = 5   # en iPhone, Safari y la app de la pantalla de inicio cuentan como dos
    @app.route('/api/llave', methods=['POST'])
    @limiter.limit("60 per hour")
    def llave_verificar():
        d = request.get_json(silent=True) or {}
        app_ = d.get('app') if d.get('app') in ('journal', 'diario', 'catalogo', 'planner') else None
        if not app_: return jsonify({'ok': False}), 400
        if es_admin(): return jsonify({'ok': True, 'admin': True})
        bruto = str(d.get('llave') or '').upper()
        m = re.search(r'EF[\s-]*([A-Z0-9]{4})[\s-]*([A-Z0-9]{4})', bruto.split('LLAVE=')[-1])   # aunque peguen el enlace completo o sin guiones
        llave = f'EF-{m.group(1)}-{m.group(2)}' if m else re.sub(r'[^A-Z0-9-]', '', bruto)[:24]
        disp = re.sub(r'[^A-Za-z0-9-]', '', str(d.get('disp') or ''))[:40]
        if not llave or not disp: return jsonify({'ok': False, 'motivo': 'sin_llave'})
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute("SELECT llave, app, dispositivos, activa, pedido_id, email FROM tienda_llaves WHERE llave = %s FOR UPDATE", (llave,))
            k = cur.fetchone()
            if k and k['activa'] and k['app'] != app_ and not (k['app'] == 'ambos' and app_ in ('journal', 'diario')):
                otra = 'journal' if k['app'] == 'ambos' else k['app']   # la llave es buena, pero de otro producto
                return jsonify({'ok': False, 'motivo': 'otra_app', 'de': k['app'], 'enlace': url_app(otra, llave)})
            if not k or not k['activa']:
                return jsonify({'ok': False, 'motivo': 'no_vale'})
            lista = json.loads(k['dispositivos'] or '[]')
            if disp not in lista:
                if len(lista) >= MAX_APARATOS:
                    return jsonify({'ok': False, 'motivo': 'limite'})
                primera = not lista
                lista.append(disp)
                cur.execute('UPDATE tienda_llaves SET dispositivos = %s WHERE llave = %s', (json.dumps(lista), llave))
                conn.commit()
                if primera and k['pedido_id'] is None and avisar_duena:   # una llave regalada se abre por primera vez
                    quien = k['email'] or llave
                    nombres = {'journal': 'el Journal', 'diario': 'Mi Diario', 'ambos': 'el Journal y Mi Diario', 'catalogo': 'el Armador de catálogo', 'planner': 'el Planner'}
                    que = nombres.get(app_, app_)
                    try:
                        import html as _h
                        avisar_duena(f'🎁 {quien} ya abrió su regalo', '¡Abrieron tu regalo! 🎁',
                                     f'<p><b>{_h.escape(quien)}</b> acaba de abrir {que} con la llave <b>{llave}</b>.</p><p style="color:#7A6372">Le funcionó sin pagar nada. Es buen momento para escribirle y preguntarle qué le parece.</p>',
                                     '🎁 ¡Abrieron tu regalo!', f'{quien} ya abrió {que}', '/admin')
                    except Exception as e:
                        print(f'⚠️ Aviso de llave regalada: {e}')
            return jsonify({'ok': True})
        finally:
            cur.close(); conn.close()

    @app.route('/api/admin/llaves/liberar', methods=['POST'])
    def llave_liberar():   # por si una clienta cambió de teléfono: borra los aparatos y la llave vuelve a servir
        no = admin_o_401()
        if no: return no
        bruto = str((request.get_json(silent=True) or {}).get('llave') or '').upper()
        m = re.search(r'EF[\s-]*([A-Z0-9]{4})[\s-]*([A-Z0-9]{4})', bruto.split('LLAVE=')[-1])
        if not m: return jsonify({'ok': False, 'error': 'Escribe la llave (EF-XXXX-XXXX)'}), 400
        llave = f'EF-{m.group(1)}-{m.group(2)}'
        conn = get_db(); cur = conn.cursor()
        cur.execute("UPDATE tienda_llaves SET dispositivos = '[]' WHERE llave = %s RETURNING app, email", (llave,))
        f = cur.fetchone(); conn.commit(); cur.close(); conn.close()
        if not f: return jsonify({'ok': False, 'error': 'No encontré esa llave'}), 404
        return jsonify({'ok': True, 'llave': llave, 'app': f[0], 'email': f[1]})

    @app.route('/api/admin/llaves', methods=['GET'])
    def llaves_regaladas():   # las llaves que Eyre regaló y si ya las abrieron
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT k.llave, k.app, k.email, k.dispositivos, k.activa, k.creado, le.telefono, le.nombre
                       FROM tienda_llaves k LEFT JOIN lista_espera le ON lower(le.email) = lower(k.email)
                       WHERE k.pedido_id IS NULL ORDER BY k.creado DESC LIMIT 100''')
        filas = cur.fetchall(); cur.close(); conn.close()
        for f in filas:
            f['aparatos'] = len(json.loads(f.pop('dispositivos') or '[]'))
            f['creado'] = f['creado'].isoformat() if f['creado'] else None
            tel = re.sub(r'\D', '', f.get('telefono') or '')
            if len(tel) == 10: tel = '1' + tel   # número de EE. UU. sin el 1
            f['wa'] = tel if len(tel) >= 10 else ''
            f['enlace'] = url_app(f['app'] if f['app'] in ('journal', 'diario', 'catalogo') else 'journal', f['llave'])
        return jsonify(filas)

    @app.route('/api/admin/llaves', methods=['POST'])
    def llave_regalar():
        no = admin_o_401()
        if no: return no
        d = request.get_json(silent=True) or {}
        app_ = d.get('app') if d.get('app') in ('journal', 'diario', 'ambos', 'catalogo', 'planner') else 'journal'
        conn = get_db(); cur = conn.cursor()
        correo = str(d.get('email') or '').strip().lower()[:255] or None
        k = crear_llave(cur, app_, None, correo)
        conn.commit(); cur.close(); conn.close()
        enviado = False
        if correo and '@' in correo:   # antes solo se guardaba el correo: ahora también se le manda
            nombres = {'journal': 'Mi Journal de Amor Propio 2027', 'diario': 'Mi Diario 2027', 'ambos': 'Journal y Diario 2027', 'catalogo': 'Armador de catálogo', 'planner': 'Mi Planner de Autocuidado'}
            try: enviado = bool(correo_llave(correo, app_, k, nombres[app_], regalo=True))
            except Exception as e: print(f'⚠️ Llave regalada: no salió el correo a {correo}: {e}')
        return jsonify({'ok': True, 'llave': k, 'correo': enviado, 'enlaces': [url_app(a, k) for a in (['journal', 'diario'] if app_ == 'ambos' else [app_])]})

    # ---------- panel de administración ----------
    @app.route('/api/admin/tienda/categorias', methods=['GET', 'POST'])
    def tienda_admin_categorias():
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        if request.method == 'POST':
            nombre = str((request.get_json(silent=True) or {}).get('nombre', '')).strip()[:80]
            if not nombre:
                cur.close(); conn.close(); return jsonify({'error': 'Escribe el nombre'}), 400
            cur.execute('INSERT INTO tienda_categorias (nombre, orden) VALUES (%s, (SELECT COALESCE(MAX(orden), 0) + 1 FROM tienda_categorias)) RETURNING id', (nombre,))
            conn.commit()
        cur.execute('''SELECT c.id, c.nombre, c.orden, c.activa, COUNT(p.id) AS productos
                       FROM tienda_categorias c LEFT JOIN tienda_productos p ON p.categoria_id = c.id GROUP BY c.id ORDER BY c.orden, c.id''')
        filas = cur.fetchall(); cur.close(); conn.close()
        return jsonify(filas)

    @app.route('/api/admin/tienda/categorias/<int:cid>', methods=['PATCH', 'DELETE'])
    def tienda_admin_categoria(cid):
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor()
        if request.method == 'DELETE':
            cur.execute('DELETE FROM tienda_categorias WHERE id = %s', (cid,))
        else:
            d = request.get_json(silent=True) or {}
            if 'nombre' in d: cur.execute('UPDATE tienda_categorias SET nombre = %s WHERE id = %s', (str(d['nombre']).strip()[:80] or 'Sin nombre', cid))
            if 'activa' in d: cur.execute('UPDATE tienda_categorias SET activa = %s WHERE id = %s', (bool(d['activa']), cid))
            if 'orden' in d: cur.execute('UPDATE tienda_categorias SET orden = %s WHERE id = %s', (int(d['orden']), cid))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': True})

    def producto_admin(cur, pid=None):
        cur.execute(f'''SELECT p.*, a.nombre AS archivo_nombre, a.tamano AS archivo_tamano,
                               COALESCE((SELECT array_agg(id ORDER BY orden, id) FROM tienda_fotos WHERE producto_id = p.id), '{{}}') AS fotos,
                               (SELECT COUNT(*) FROM tienda_pedidos WHERE producto_id = p.id AND estado = 'pagado') AS ventas,
                               (SELECT COALESCE(SUM(monto_cents), 0) FROM tienda_pedidos WHERE producto_id = p.id AND estado = 'pagado') AS total
                        FROM tienda_productos p LEFT JOIN tienda_archivos a ON a.id = p.archivo_id AND a.listo
                        {'WHERE p.id = %s' if pid else ''} ORDER BY p.orden, p.id DESC''', (pid,) if pid else None)
        filas = cur.fetchall()
        for f in filas:
            f['creado'] = f['creado'].isoformat() if f.get('creado') else None
        return filas

    @app.route('/api/admin/tienda/productos', methods=['GET', 'POST'])
    def tienda_admin_productos():
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        if request.method == 'POST':
            d = request.get_json(silent=True) or {}
            nombre = str(d.get('nombre', '')).strip()[:140] or 'Producto nuevo'
            cur.execute('INSERT INTO tienda_productos (nombre, activo) VALUES (%s, FALSE) RETURNING id', (nombre,))
            pid = cur.fetchone()['id']
            cur.execute('UPDATE tienda_productos SET slug = %s WHERE id = %s', (f'{_slug(nombre)}-{pid}', pid))
            conn.commit()
            fila = producto_admin(cur, pid)[0]; cur.close(); conn.close()
            return jsonify(fila)
        filas = producto_admin(cur); cur.close(); conn.close()
        return jsonify(filas)

    @app.route('/api/admin/tienda/productos/<int:pid>', methods=['PATCH', 'DELETE'])
    def tienda_admin_producto(pid):
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        if request.method == 'DELETE':
            cur.execute("SELECT COUNT(*) AS n FROM tienda_pedidos WHERE producto_id = %s AND estado = 'pagado'", (pid,))
            if cur.fetchone()['n']:
                cur.close(); conn.close()
                return jsonify({'error': 'Este producto ya tiene ventas: mejor ocúltalo para que las clientas sigan pudiendo descargarlo.'}), 400
            cur.execute('DELETE FROM tienda_productos WHERE id = %s', (pid,)); conn.commit(); cur.close(); conn.close()
            return jsonify({'ok': True})
        d = request.get_json(silent=True) or {}
        campos = []
        if 'nombre' in d:
            n = str(d['nombre']).strip()[:140] or 'Producto'
            campos += [('nombre', n), ('slug', f'{_slug(n)}-{pid}')]
        if 'descripcion' in d: campos.append(('descripcion', str(d['descripcion'])[:6000]))
        if 'precio' in d:
            try: campos.append(('precio_cents', max(0, int(round(float(str(d['precio']).replace(',', '.')) * 100)))))
            except ValueError: pass
        if 'formato' in d: campos.append(('formato', str(d['formato']).strip()[:40] or 'PDF'))
        if 'categoria_id' in d: campos.append(('categoria_id', int(d['categoria_id']) if d['categoria_id'] else None))
        if 'orden' in d: campos.append(('orden', int(d['orden'])))
        if 'tipo' in d: campos.append(('tipo', 'fisico' if d['tipo'] == 'fisico' else 'digital'))
        if 'acceso' in d:
            campos.append(('acceso', d['acceso'] if d['acceso'] in ('journal', 'diario', 'ambos', 'catalogo', 'planner') else None))
        if 'enlace_canva' in d:
            lineas = []
            for l in str(d['enlace_canva'] or '').splitlines():
                l = l.strip()
                if not l: continue
                l = re.sub(r'(?<![/\w.])((?:www\.)?canva\.(?:com|link)/)', r'https://\1', l)   # si lo pegó sin https://
                if not re.search(r'https?://([\w-]+\.)*canva\.(com|link)/\S+', l):
                    cur.close(); conn.close(); return jsonify({'error': 'No reconozco este enlace de Canva: «' + l[:80] + '». Cópialo en Canva con Compartir → Más → Enlace de plantilla.'}), 400
                lineas.append(l)
            u = '\n'.join(lineas)
            campos.append(('enlace_canva', u[:3000] or None))
        if 'stock' in d:
            try: campos.append(('stock', max(0, int(d['stock'] or 0))))
            except ValueError: pass
        if 'envio' in d:
            try: campos.append(('envio_cents', max(0, int(round(float(str(d['envio'] or 0).replace(',', '.')) * 100)))))
            except ValueError: pass
        if campos:
            for k, v in campos:
                cur.execute(f'UPDATE tienda_productos SET {k} = %s WHERE id = %s', (v, pid))
            campos = []
        if 'activo' in d:
            if d['activo']:
                cur.execute('SELECT archivo_id, precio_cents, tipo, enlace_canva, acceso FROM tienda_productos WHERE id = %s', (pid,))
                p = cur.fetchone()
                if not p or (p['tipo'] != 'fisico' and not p['archivo_id'] and not p['enlace_canva'] and not p['acceso']):
                    cur.close(); conn.close(); return jsonify({'error': 'Primero sube el archivo descargable o pega el enlace de la plantilla de Canva.'}), 400
                if p['precio_cents'] < 50:
                    cur.close(); conn.close(); return jsonify({'error': 'Ponle un precio de al menos $0.50.'}), 400
            campos.append(('activo', bool(d['activo'])))
        for k, v in campos:
            cur.execute(f'UPDATE tienda_productos SET {k} = %s WHERE id = %s', (v, pid))
        conn.commit()
        fila = producto_admin(cur, pid); cur.close(); conn.close()
        return jsonify(fila[0] if fila else {})

    @app.route('/api/admin/tienda/productos/<int:pid>/fotos', methods=['POST'])
    def tienda_admin_foto_subir(pid):
        no = admin_o_401()
        if no: return no
        f = request.files.get('foto')
        if not f:
            return jsonify({'error': 'Falta la foto'}), 400
        datos = f.read(MAX_FOTO + 1)
        if len(datos) > MAX_FOTO:
            return jsonify({'error': 'La foto es muy pesada'}), 400
        mime = f.mimetype if f.mimetype in ('image/jpeg', 'image/png', 'image/webp') else 'image/jpeg'
        conn = get_db(); cur = conn.cursor()
        cur.execute('INSERT INTO tienda_fotos (producto_id, orden, mime, datos) VALUES (%s, (SELECT COALESCE(MAX(orden), 0) + 1 FROM tienda_fotos WHERE producto_id = %s), %s, %s) RETURNING id',
                    (pid, pid, mime, psycopg2.Binary(datos)))
        fid = cur.fetchone()[0]; conn.commit(); cur.close(); conn.close()
        return jsonify({'id': fid})

    @app.route('/api/admin/tienda/fotos/<int:fid>', methods=['DELETE', 'PATCH'])
    def tienda_admin_foto(fid):
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor()
        if request.method == 'DELETE':
            cur.execute('DELETE FROM tienda_fotos WHERE id = %s', (fid,))
        else:   # pasarla a primera (portada)
            cur.execute('UPDATE tienda_fotos SET orden = (SELECT COALESCE(MIN(orden), 0) - 1 FROM tienda_fotos t WHERE t.producto_id = tienda_fotos.producto_id) WHERE id = %s', (fid,))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': True})

    @app.route('/api/admin/tienda/productos/<int:pid>/archivo', methods=['POST'])
    def tienda_admin_archivo_inicio(pid):
        no = admin_o_401()
        if no: return no
        d = request.get_json(silent=True) or {}
        tamano = int(d.get('tamano') or 0)
        if tamano <= 0 or tamano > MAX_ARCHIVO:
            return jsonify({'error': f'El archivo debe pesar menos de {MAX_ARCHIVO // (1024 * 1024)} MB'}), 400
        partes = -(-tamano // TAM_PARTE)
        conn = get_db(); cur = conn.cursor()
        cur.execute('INSERT INTO tienda_archivos (producto_id, nombre, mime, tamano, partes) VALUES (%s, %s, %s, %s, %s) RETURNING id',
                    (pid, _nombre_archivo_seguro(d.get('nombre')), str(d.get('mime') or 'application/octet-stream')[:100], tamano, partes))
        aid = cur.fetchone()[0]; conn.commit(); cur.close(); conn.close()
        return jsonify({'id': aid, 'tam_parte': TAM_PARTE, 'partes': partes})

    @app.route('/api/admin/tienda/archivos/<int:aid>/parte/<int:n>', methods=['POST'])
    def tienda_admin_archivo_parte(aid, n):
        no = admin_o_401()
        if no: return no
        datos = request.get_data(cache=False)
        if not datos or len(datos) > TAM_PARTE:
            return jsonify({'error': 'Parte inválida'}), 400
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT partes FROM tienda_archivos WHERE id = %s AND NOT listo', (aid,))
        a = cur.fetchone()
        if not a or n >= a[0]:
            cur.close(); conn.close(); return jsonify({'error': 'Archivo no encontrado'}), 404
        cur.execute('INSERT INTO tienda_archivo_partes (archivo_id, n, datos) VALUES (%s, %s, %s) ON CONFLICT (archivo_id, n) DO UPDATE SET datos = EXCLUDED.datos',
                    (aid, n, psycopg2.Binary(datos)))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': True})

    @app.route('/api/admin/tienda/archivos/<int:aid>/listo', methods=['POST'])
    def tienda_admin_archivo_listo(aid):
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor()
        cur.execute('''SELECT a.producto_id, a.partes, a.tamano, COUNT(p.n), COALESCE(SUM(length(p.datos)), 0)
                       FROM tienda_archivos a LEFT JOIN tienda_archivo_partes p ON p.archivo_id = a.id WHERE a.id = %s GROUP BY a.id''', (aid,))
        a = cur.fetchone()
        if not a or a[3] != a[1] or a[4] != a[2]:
            cur.close(); conn.close(); return jsonify({'error': 'El archivo no llegó completo. Súbelo otra vez.'}), 400
        pid = a[0]
        cur.execute('UPDATE tienda_archivos SET listo = TRUE WHERE id = %s', (aid,))
        cur.execute('UPDATE tienda_productos SET archivo_id = %s WHERE id = %s', (aid, pid))
        # los archivos viejos se borran solo si ningún pedido los usa (así las compras anteriores siguen funcionando)
        cur.execute('''DELETE FROM tienda_archivos WHERE producto_id = %s AND id <> %s
                       AND id NOT IN (SELECT archivo_id FROM tienda_pedidos WHERE archivo_id IS NOT NULL)''', (pid, aid))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': True})

    @app.route('/api/admin/tienda/ventas')
    def tienda_admin_ventas():
        no = admin_o_401()
        if no: return no
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''SELECT p.id, p.producto_nombre, p.email, p.monto_cents, p.estado, p.pagado_en, p.tipo, p.direccion, p.enviado_en, p.rastreo,
                              (SELECT COALESCE(SUM(usadas), 0) FROM tienda_descargas d WHERE d.pedido_id = p.id) AS descargas
                       FROM tienda_pedidos p WHERE p.estado IN ('pagado', 'reembolsado') ORDER BY p.pagado_en DESC NULLS LAST LIMIT 500''')
        filas = cur.fetchall()
        cur.execute('''SELECT COUNT(*) AS ventas, COALESCE(SUM(monto_cents), 0) AS total,
                              COALESCE(SUM(monto_cents) FILTER (WHERE pagado_en >= date_trunc('month', CURRENT_TIMESTAMP)), 0) AS mes
                       FROM tienda_pedidos WHERE estado = 'pagado' ''')
        res = cur.fetchone(); cur.close(); conn.close()
        for f in filas:
            f['pagado_en'] = f['pagado_en'].isoformat() if f['pagado_en'] else None
            f['enviado_en'] = f['enviado_en'].isoformat() if f['enviado_en'] else None
        return jsonify({'resumen': res, 'ventas': filas})

    @app.route('/api/admin/tienda/pedidos/<int:pid>/enviado', methods=['POST'])
    def tienda_admin_enviado(pid):
        no = admin_o_401()
        if no: return no
        rastreo = str((request.get_json(silent=True) or {}).get('rastreo') or '').strip()[:200]
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('''UPDATE tienda_pedidos SET enviado_en = CURRENT_TIMESTAMP, rastreo = %s
                       WHERE id = %s AND tipo = 'fisico' AND estado = 'pagado' AND enviado_en IS NULL RETURNING email, producto_nombre''', (rastreo or None, pid))
        p = cur.fetchone()
        tok = token_resena(cur, pid) if p else None
        conn.commit(); cur.close(); conn.close()
        if not p:
            return jsonify({'error': 'Ese pedido ya estaba marcado o no existe'}), 400
        if p['email']:
            seg = f'<p>Tu número de rastreo es: <b>{rastreo}</b></p>' if rastreo else ''
            try:
                enviar_correo(p['email'], f"¡Tu {p['producto_nombre']} va en camino! 📦", html_correo('Tu pedido va en camino',
                              f"<p>¡Buenas noticias! 💗 Tu <b>{p['producto_nombre']}</b> ya salió hacia tu casa.</p>{seg}<p>Gracias por apoyar a Nació la Reina. ¡Que lo disfrutes mucho!</p>"
                              f"<p>Cuando lo tengas en tus manos, nos encantaría saber qué te pareció: <a href=\"{base_url()}/tienda/resena/{tok}\">deja tu reseña aquí ⭐</a></p>"))
            except Exception as e:
                print(f'⚠️ Tienda: no salió el correo de envío del pedido {pid}: {e}')
        return jsonify({'ok': True})

    def regalar_llave(correo, app_='diario'):
        """Regalo automático (lista de espera): una llave por correo. Devuelve la llave o None si ya tenía una."""
        correo = (correo or '').strip().lower()
        if not correo: return None
        conn = get_db(); cur = conn.cursor()
        try:
            cur.execute('SELECT llave FROM tienda_llaves WHERE lower(email) = %s AND pedido_id IS NULL AND app IN (%s, %s) LIMIT 1', (correo, app_, 'ambos'))
            if cur.fetchone(): return None
            k = crear_llave(cur, app_, None, correo); conn.commit()
            return k
        finally:
            cur.close(); conn.close()

    instalar.regalar_llave = regalar_llave
    instalar.url_app = url_app
    return confirmar_pago, anular_por_reembolso
