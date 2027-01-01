# ===== 💌 CARTAS DE REGALO =====
# Una mujer escribe una carta para otra (mensaje, firma y foto opcional), la paga con Stripe y recibe un enlace
# para mandarlo por WhatsApp. Quien la recibe abre el sobre, lee la carta y escucha la voz de la locutora.
# Todo se guarda en Neon: el texto, la foto achicada y el audio (se hace una sola vez, la primera vez que se escucha).
import json
import re, os, secrets, base64
from datetime import datetime
from flask import request, jsonify, Response, send_from_directory, redirect
from psycopg2.extras import RealDictCursor
import psycopg2

PRECIO_CENTS = lambda: int(os.environ.get('CARTAS_PRECIO_CENTS') or 1200)            # carta de regalo: $12
PRECIO_VALENTIN_CENTS = lambda: int(os.environ.get('CARTAS_PRECIO_VALENTIN_CENTS') or 1499)   # San Valentín: $14.99
PRECIO_MALETA_CENTS = lambda: int(os.environ.get('CARTAS_PRECIO_MALETA_CENTS') or 900)        # maleta de sueños: $9
PRECIO_VIDEO_CENTS = lambda: int(os.environ.get('CARTAS_PRECIO_VIDEO_CENTS') or 1999)   # con el video de la familia: $19.99

def precio_carta(tema, ocasion, grab_tipo):
    if grab_tipo == 'video': return PRECIO_VIDEO_CENTS()
    if tema == 'maleta': return PRECIO_MALETA_CENTS()
    if (ocasion or '').startswith('valentin'): return PRECIO_VALENTIN_CENTS()
    return PRECIO_CENTS()   # la carta con el video de la familia
MAX_MENSAJE = 600
MAX_FOTO = 450 * 1024        # la foto llega ya achicada desde el teléfono
MAX_VOZ = 2 * 1024 * 1024     # 1 minuto de voz grabada
MAX_VIDEO = 8 * 1024 * 1024   # un video rápido: hasta 30 segundos, grabado liviano
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

ESQUEMA = '''
CREATE TABLE IF NOT EXISTS cartas_regalo (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(24) UNIQUE NOT NULL,
    para VARCHAR(40) NOT NULL,
    de VARCHAR(40) NOT NULL,
    mensaje TEXT NOT NULL,
    foto BYTEA,
    foto_mime VARCHAR(20),
    audio BYTEA,
    estado VARCHAR(12) NOT NULL DEFAULT 'borrador',
    stripe_session_id VARCHAR(200),
    email VARCHAR(200),
    monto_cents INTEGER NOT NULL DEFAULT 0,
    creada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    pagada_en TIMESTAMP,
    abierta_en TIMESTAMP
);
CREATE INDEX IF NOT EXISTS cartas_regalo_sesion ON cartas_regalo (stripe_session_id);
-- hasta 4 fotos: con una sale una polaroid, con 2 a 4 sale una tira de fotos de cabina
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS foto2 BYTEA;
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS foto3 BYTEA;
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS foto4 BYTEA;
-- San Valentín: el collage del libro admite hasta 6 fotos
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS foto5 BYTEA;
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS foto6 BYTEA;
-- San Valentín: el color del ramo (rosa, negra o crema)
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS estilo VARCHAR(20);
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS tema VARCHAR(16) NOT NULL DEFAULT '';
-- la maleta de sueños: la lista de sueños que van dentro, en JSON
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS suenos TEXT;
-- su propia voz o un video grabado por quien la envía (en vez de la voz de Nació la Reina)
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS grabacion BYTEA;
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS grabacion_mime VARCHAR(60);
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS grabacion_tipo VARCHAR(8);
-- Año Nuevo: la carta no se abre hasta las 12 de la noche del 31 (en la hora de quien la recibe)
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS abre_ano INT;
-- el idioma de la carta: es (español) o en (inglés)
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS idioma VARCHAR(2) NOT NULL DEFAULT 'es';
-- la carta de regalo (caja con lazo): cumple, madres o amor (porque sí). Vacío = el sobre de antes
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS ocasion VARCHAR(10);
ALTER TABLE cartas_regalo ALTER COLUMN ocasion TYPE VARCHAR(20);
-- la fecha que sale en la carta (la escoge quien la crea; si no, sale el día en que la abren)
ALTER TABLE cartas_regalo ADD COLUMN IF NOT EXISTS fecha_carta DATE;
'''

_CODIGO = re.compile(r'^[A-Za-z0-9_-]{8,24}$')

def _limpio(t, n):
    t = re.sub(r'[\x00-\x08\x0b-\x1f\x7f<>]', '', str(t or '')).strip()
    return t[:n]

# ---------- la maleta de sueños ----------
SUENOS = {'viaje': 'Viajar', 'familia': 'Familia', 'negocio': 'Tu negocio', 'casa': 'Tu casa', 'reina': 'Empoderamiento', 'cuidado': 'Cuidarte', 'amor': 'Amor', 'salud': 'Salud'}
NOMBRES = {'': 'Carta para {para} 💌', 'nuevo': 'Carta de Año Nuevo para {para} 🥂', 'nuevo-rojo': 'Carta de Año Nuevo para {para} 🥂', 'maleta': 'Maleta de sueños para {para} 🧳'}
PAGINAS = {'': '/carta', 'nuevo': '/carta/nuevo-comienzo', 'nuevo-rojo': '/carta/nuevo-comienzo', 'maleta': '/maleta'}
# en inglés (para el público de Estados Unidos)
NAMES = {'': 'A letter for {para} 💌', 'nuevo': 'A New Year letter for {para} 🥂', 'nuevo-rojo': 'A New Year letter for {para} 🥂', 'maleta': 'A suitcase full of dreams for {para} 🧳'}
OCASIONES = {'valentin': ('San Valentín para {para} 💘', 'A Valentine for {para} 💘'), 'valentin-el': ('San Valentín para {para} 💘', 'A Valentine for {para} 💘'), 'cumple': ('Regalo de cumpleaños para {para} 🎂', 'A birthday gift for {para} 🎂'), 'madres': ('Regalo del Día de las Madres para {para} 💐', 'A Mother’s Day gift for {para} 💐'), 'amor': ('Un regalo para {para} 💝', 'A gift for {para} 💝'), 'cumple-el': ('Regalo de cumpleaños para {para} 🎂', 'A birthday gift for {para} 🎂'), 'padres': ('Regalo del Día de los Padres para {para} 👔', 'A Father’s Day gift for {para} 👔'), 'amor-el': ('Un regalo para {para} 💙', 'A gift for {para} 💙')}
PAGES = {'': '/letter', 'nuevo': '/letter/new-year', 'nuevo-rojo': '/letter/new-year', 'maleta': '/dreams'}


def maleta_texto(para, de, mensaje, suenos, en=False):
    """Lo que la voz lee al abrir la maleta: el mensaje y cada sueño."""
    partes = [f'Dear {para}. I\'m giving you this suitcase full of dreams, so you can make every one of them come true.' if en else
              f'Querida {para}. Te regalo esta maleta llena de sueños, para que los cumplas todos.']
    if mensaje: partes.append(mensaje)
    partes += [x.get('t', '') for x in suenos if x.get('t')]
    partes.append(f'With all my love, {de}.' if en else f'Con todo mi cariño, {de}.')
    return ' '.join(p if p.rstrip()[-1:] in '.!?…' else p + '.' for p in partes)


def instalar(app, get_db, limiter, stripe, base_url, hablar, voz_actual, avisar_venta=None, es_duena=None):
    """hablar(voz, texto) -> (status, bytes mp3); voz_actual(cur) -> id de la voz de la locutora."""
    try:
        conn = get_db(); cur = conn.cursor(); cur.execute(ESQUEMA); conn.commit(); cur.close(); conn.close()
    except Exception as e:
        print(f'⚠️ Cartas: no se creó la tabla: {e}')

    # ---------- las páginas ----------
    @app.route('/carta')
    @app.route('/regalo')
    def carta_crear_pagina():
        return send_from_directory('static/regalo', 'crear.html')

    @app.route('/carta/nuevo-comienzo')
    def carta_crear_nuevo_pagina():
        return send_from_directory('static/regalo', 'crear.html')

    # los enlaces viejos (y "año" con ñ, o el atajo /brindis) llevan a la carta de Año Nuevo
    @app.route('/carta/ano-nuevo', defaults={'resto': ''})
    @app.route('/carta/ano-nuevo/<path:resto>')
    @app.route('/carta/año-nuevo', defaults={'resto': ''})
    @app.route('/carta/año-nuevo/<path:resto>')
    @app.route('/brindis', defaults={'resto': ''})
    def carta_nuevo_viejo(resto):
        q = request.query_string.decode()
        return redirect('/carta/nuevo-comienzo' + ('/' + resto if resto else '') + ('?' + q if q else ''), code=301)

    # San Valentín: /valentin para crearlo, /valentin/ejemplo para verlo (y en inglés /valentine)
    @app.route('/valentin')
    def valentin_crear():
        return redirect('/carta?ocasion=valentin', code=302)

    @app.route('/valentine')
    def valentine_crear():
        return redirect('/letter?ocasion=valentin', code=302)

    @app.route('/valentin/ejemplo')
    @app.route('/valentine/example')
    def valentin_ejemplo():
        return send_from_directory('static/regalo', 'valentin.html')

    # atajos cortos, fáciles de recordar: /nuevo y /ano llevan a la carta de Año Nuevo
    @app.route('/nuevo')
    @app.route('/ano')
    def carta_nuevo_atajo():
        q = request.query_string.decode()
        return redirect('/carta/nuevo-comienzo' + ('?' + q if q else ''), code=302)

    @app.route('/letter')
    @app.route('/letter/new-year')
    def letter_crear_pagina():
        return send_from_directory('static/regalo', 'crear.html')

    @app.route('/letter/example')
    @app.route('/letter/new-year/example')
    def letter_ejemplo_pagina():
        return send_from_directory('static/regalo', 'carta.html')

    @app.route('/dreams')
    def dreams_crear_pagina():
        return send_from_directory('static/regalo', 'crear-maleta.html')

    @app.route('/dreams/example')
    def dreams_ejemplo_pagina():
        return send_from_directory('static/regalo', 'maleta.html')

    @app.route('/gifts')
    def gifts_pagina():
        return send_from_directory('static/regalo', 'gifts.html')

    @app.route('/maleta')
    def maleta_crear_pagina():
        return send_from_directory('static/regalo', 'crear-maleta.html')

    @app.route('/maleta/ejemplo')
    def maleta_ejemplo_pagina():
        return send_from_directory('static/regalo', 'maleta.html')

    @app.route('/ejemplo')
    @app.route('/carta/ejemplo')
    @app.route('/carta/nuevo-comienzo/ejemplo')
    def carta_ejemplo_pagina():
        return send_from_directory('static/regalo', 'carta.html')

    @app.route('/c/<codigo>')
    def carta_ver_pagina(codigo):
        if not _CODIGO.match(codigo or ''): return redirect('/carta')
        pagina = 'carta.html'
        if request.args.get('v') == '1': return send_from_directory('static/regalo', 'valentin.html')   # vista previa de San Valentín
        try:   # la maleta de sueños se abre con su propia página
            conn = get_db(); cur = conn.cursor()
            cur.execute('SELECT tema, ocasion FROM cartas_regalo WHERE codigo = %s', (codigo,)); f = cur.fetchone(); cur.close(); conn.close()
            if f and f[0] == 'maleta': pagina = 'maleta.html'
            if f and (f[1] or '').startswith('valentin'): pagina = 'valentin.html'   # San Valentín: el cielo, el frasco y el libro
            if f and f[0] == 'nuevo' and pagina == 'carta.html':   # Año Nuevo azul: la vista previa del mensaje lleva el sobre azul con su sello
                html = open(os.path.join(app.root_path, 'static/regalo/carta.html'), encoding='utf-8').read().replace('og-carta.jpg', 'og-carta-noche.jpg')
                return Response(html, mimetype='text/html')
        except Exception: pass
        return send_from_directory('static/regalo', pagina)

    # ---------- crear la carta y abrir el pago ----------
    @app.route('/api/carta/crear', methods=['POST'])
    @limiter.limit('20 per hour')
    def carta_crear():
        d = request.get_json(silent=True) or {}
        para, de = _limpio(d.get('para'), 30), _limpio(d.get('de'), 30)
        mensaje = re.sub(r'\n{3,}', '\n\n', _limpio(d.get('mensaje'), MAX_MENSAJE))
        tema = d.get('tema') if d.get('tema') in ('nuevo', 'nuevo-rojo', 'maleta') else ''
        suenos = None
        if tema == 'maleta':
            lista_s = [x for x in (d.get('suenos') or []) if isinstance(x, dict) and x.get('k') in SUENOS][:6]
            suenos = [{'k': x['k'], 't': _limpio(x.get('t'), 90)} for x in lista_s if _limpio(x.get('t'), 90)]
            if not para or not de or not suenos:
                return jsonify({'error': 'Falta el nombre, la firma o los sueños 💗'}), 400
        elif tema.startswith('nuevo') and isinstance(d.get('suenos'), list):   # las 12 uvas: un deseo por mes
            suenos = [{'k': 'uva', 't': _limpio(x.get('t') if isinstance(x, dict) else x, 80)} for x in d['suenos'][:12]]
            suenos = [x for x in suenos if x['t']] or None
        if tema != 'maleta' and (not para or not de or len(mensaje) < 20):
            return jsonify({'error': 'Falta el nombre, la firma o el mensaje 💗'}), 400
        lista = d.get('fotos') if isinstance(d.get('fotos'), list) else ([d.get('foto')] if d.get('foto') else [])
        fotos, mime = [], None
        estilo = d.get('estilo') if d.get('estilo') in ('rosa', 'negra', 'crema', 'el') else None   # 'el' = carta de Año Nuevo para un hombre
        max_fotos = 6 if str(d.get('ocasion') or '').startswith('valentin') else 4
        for f in [str(x or '') for x in lista[:max_fotos] if x]:
            m = re.match(r'^data:(image/(?:jpeg|webp|png));base64,(.+)$', f)
            if not m: return jsonify({'error': 'Una foto no se pudo leer. Prueba con otra.'}), 400
            b = base64.b64decode(m.group(2))
            if len(b) > MAX_FOTO: return jsonify({'error': 'Una foto es muy grande. Prueba con otra.'}), 400
            fotos.append(b); mime = mime or m.group(1)
        fotos += [None] * (6 - len(fotos))
        grab, grab_mime, grab_tipo = None, None, None
        g = d.get('grabacion') if isinstance(d.get('grabacion'), dict) else None
        if g and g.get('datos'):
            m = re.match(r'^data:((?:audio|video)/[a-z0-9.+-]+)(?:;[^,]*)?;base64,(.+)$', str(g['datos']))
            if not m: return jsonify({'error': 'La grabación no se pudo leer. Grábala otra vez.'}), 400
            grab_tipo = 'video' if m.group(1).startswith('video') else 'voz'
            grab = base64.b64decode(m.group(2)); grab_mime = m.group(1)
            if len(grab) > (MAX_VIDEO if grab_tipo == 'video' else MAX_VOZ):
                return jsonify({'error': 'La grabación es muy larga. Grábala un poquito más corta.'}), 400
        hoy = datetime.utcnow()
        abre_ano = hoy.year + 1 if tema.startswith('nuevo') and d.get('candado') and hoy.month == 12 else None
        idioma = 'en' if d.get('idioma') == 'en' else 'es'
        ocasion = d.get('ocasion') if tema == '' and d.get('ocasion') in OCASIONES else None
        fecha_carta = d.get('fecha') if ocasion and re.match(r'^20\d\d-\d\d-\d\d$', str(d.get('fecha') or '')) else None
        if ocasion and isinstance(d.get('vales'), list):   # los regalitos (vales) que salen de la caja
            suenos = [{'k': 'vale', 't': _limpio(x, 60)} for x in d['vales'][:6 if ocasion.startswith('valentin') else 3] if _limpio(x, 60)] or None
        duena = bool(es_duena and es_duena())   # la dueña (con sesión de admin) crea sus cartas gratis, sin pasar por Stripe
        if not stripe.api_key and not duena:
            return jsonify({'error': 'Los pagos se activan muy pronto 💗'}), 400
        codigo = secrets.token_urlsafe(9)
        conn = get_db(); cur = conn.cursor()
        try:
            # limpieza: borradores sin pagar de hace más de 2 días
            cur.execute("DELETE FROM cartas_regalo WHERE estado = 'borrador' AND creada < NOW() - INTERVAL '2 days'")
            cur.execute('INSERT INTO cartas_regalo (codigo, para, de, mensaje, foto, foto2, foto3, foto4, foto5, foto6, foto_mime, tema, suenos, grabacion, grabacion_mime, grabacion_tipo, abre_ano, idioma, ocasion, fecha_carta, estilo) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)',
                        (codigo, para, de, mensaje, *[psycopg2.Binary(f) if f else None for f in fotos], mime, tema, json.dumps(suenos, ensure_ascii=False) if suenos else None,
                         psycopg2.Binary(grab) if grab else None, grab_mime, grab_tipo, abre_ano, idioma, ocasion, fecha_carta, estilo))
            conn.commit()
            base = base_url()
            if duena:
                cur.execute("UPDATE cartas_regalo SET estado = 'pagada', pagada_en = NOW(), monto_cents = 0, email = 'duena' WHERE codigo = %s", (codigo,)); conn.commit()
                return jsonify({'listo': codigo, 'pagina': (PAGES if idioma == 'en' else PAGINAS)[tema]})
            ses = stripe.checkout.Session.create(
                mode='payment',
                line_items=[{'price_data': {'currency': 'usd', 'unit_amount': precio_carta(tema, ocasion, grab_tipo),
                             'product_data': {'name': (OCASIONES[ocasion][idioma == 'en'] if ocasion else (NAMES if idioma == 'en' else NOMBRES)[tema]).format(para=para) + ((' · with video 🎥' if idioma == 'en' else ' · con video 🎥') if grab_tipo == 'video' else ''), 'description': 'A gift with a voice, from Nació la Reina' if idioma == 'en' else 'Un regalo con voz, de Nació la Reina'}}, 'quantity': 1}],
                success_url=f'{base}{(PAGES if idioma == "en" else PAGINAS)[tema]}?listo={codigo}&s={{CHECKOUT_SESSION_ID}}',
                cancel_url=f'{base}{(PAGES if idioma == "en" else PAGINAS)[tema]}',
                metadata={'carta': codigo}, payment_intent_data={'metadata': {'carta': codigo}})
            cur.execute('UPDATE cartas_regalo SET stripe_session_id = %s WHERE codigo = %s', (ses.id, codigo)); conn.commit()
            return jsonify({'url': ses.url})
        except Exception as e:
            print(f'❌ Cartas: no se abrió el pago: {e}')
            return jsonify({'error': 'No se pudo abrir el pago. Inténtalo otra vez en un momentito.'}), 500
        finally:
            cur.close(); conn.close()

    def confirmar(cur, ses):
        codigo = (ses.get('metadata') or {}).get('carta')
        if not codigo or ses.get('payment_status') != 'paid': return False
        email = ((ses.get('customer_details') or {}).get('email') or '').strip().lower() or None
        cur.execute('''UPDATE cartas_regalo SET estado = 'pagada', pagada_en = CURRENT_TIMESTAMP, email = %s, monto_cents = %s
                       WHERE codigo = %s AND estado = 'borrador' RETURNING para, tema''', (email, int(ses.get('amount_total') or 0), codigo))
        f = cur.fetchone()
        if not f: return False   # ya estaba confirmada (Stripe puede avisar dos veces)
        print(f'💌 Cartas: carta pagada para {f[0]}')
        if avisar_venta:
            try: avisar_venta(('Maleta de sueños para ' if f[1] == 'maleta' else 'Carta para ') + f[0], ses.get('amount_total') or 0, email)
            except Exception as e: print(f'⚠️ Cartas: no salió el aviso de venta: {e}')
        return True

    # después de pagar: si el webhook todavía no llegó, se le pregunta a Stripe directamente
    @app.route('/api/carta/estado')
    @limiter.limit('200 per hour')
    def carta_estado():
        codigo, sid = (request.args.get('c') or '').strip(), (request.args.get('s') or '').strip()
        if not _CODIGO.match(codigo): return jsonify({'estado': 'desconocido'}), 404
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute('SELECT estado, para, stripe_session_id FROM cartas_regalo WHERE codigo = %s', (codigo,))
            c = cur.fetchone()
            if not c: return jsonify({'estado': 'desconocido'}), 404
            if c['estado'] == 'borrador' and sid and sid == c['stripe_session_id'] and stripe.api_key:
                try:
                    ses = stripe.checkout.Session.retrieve(sid)
                    cur2 = conn.cursor()
                    if confirmar(cur2, ses): conn.commit(); c['estado'] = 'pagada'
                    cur2.close()
                except Exception as e:
                    print(f'⚠️ Cartas: no se pudo revisar el pago: {e}')
            return jsonify({'estado': c['estado'], 'para': c['para'], 'enlace': f'{base_url()}/c/{codigo}' if c['estado'] == 'pagada' else None})
        finally:
            cur.close(); conn.close()

    @app.route('/api/carta/duena')
    def carta_soy_duena():
        return jsonify({'duena': bool(es_duena and es_duena())})

    # ---------- las cartas guardadas de la dueña: las crea con calma y las envía el día que quiera ----------
    @app.route('/mis-cartas')
    def mis_cartas_pagina():
        return send_from_directory('static/regalo', 'mis-cartas.html')

    @app.route('/api/carta/mias')
    def cartas_mias():
        if not (es_duena and es_duena()): return jsonify({'error': 'Entra primero como dueña'}), 403
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute("SELECT codigo, para, de, tema, ocasion, idioma, abre_ano, creada, abierta_en FROM cartas_regalo WHERE email = 'duena' AND estado = 'pagada' ORDER BY creada DESC LIMIT 200")
            return jsonify({'base': base_url(), 'cartas': [{'codigo': c['codigo'], 'para': c['para'], 'de': c['de'], 'tema': c['tema'] or '', 'ocasion': c['ocasion'] or '', 'idioma': c['idioma'] or 'es',
                'candado': bool(c['abre_ano']), 'creada': c['creada'].strftime('%Y-%m-%d'), 'abierta': bool(c['abierta_en'])} for c in cur.fetchall()]})
        finally:
            cur.close(); conn.close()

    # ---------- la carta para quien la recibe ----------
    @app.route('/api/carta/<codigo>')
    @limiter.limit('300 per hour')
    def carta_datos(codigo):
        if not _CODIGO.match(codigo or ''): return jsonify({'error': 'No encontrada'}), 404
        conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute("SELECT para, de, mensaje, foto IS NOT NULL AS foto, (foto IS NOT NULL)::int + (foto2 IS NOT NULL)::int + (foto3 IS NOT NULL)::int + (foto4 IS NOT NULL)::int + (foto5 IS NOT NULL)::int + (foto6 IS NOT NULL)::int AS nfotos, tema, suenos, grabacion_tipo, abre_ano, idioma, ocasion, fecha_carta, estilo, pagada_en, abierta_en FROM cartas_regalo WHERE codigo = %s AND estado = 'pagada'", (codigo,))
            c = cur.fetchone()
            if not c: return jsonify({'error': 'No encontrada'}), 404
            if not c['abierta_en'] and request.args.get('abrir'):
                cur.execute('UPDATE cartas_regalo SET abierta_en = CURRENT_TIMESTAMP WHERE codigo = %s', (codigo,)); conn.commit()
            f = c['pagada_en'] or datetime.utcnow()
            return jsonify({'para': c['para'], 'de': c['de'], 'mensaje': c['mensaje'], 'foto': c['foto'], 'fotos': c['nfotos'], 'tema': c['tema'] or '', 'suenos': json.loads(c['suenos']) if c['suenos'] else [], 'grabacion': c['grabacion_tipo'] or '', 'abre': c['abre_ano'], 'idioma': c['idioma'] or 'es', 'ocasion': c['ocasion'] or '', 'fechaIso': c['fecha_carta'].isoformat() if c['fecha_carta'] else '', 'estilo': c['estilo'] or '',
                            'fecha': f'{f.day} de {MESES[f.month - 1]} de {f.year}'})
        finally:
            cur.close(); conn.close()

    @app.route('/api/carta/<codigo>/foto')
    def carta_foto(codigo):
        if not _CODIGO.match(codigo or ''): return '', 404
        conn = get_db(); cur = conn.cursor()
        n = request.args.get('n', '1'); col = {'1': 'foto', '2': 'foto2', '3': 'foto3', '4': 'foto4', '5': 'foto5', '6': 'foto6'}.get(n, 'foto')
        cur.execute(f"SELECT {col}, foto_mime FROM cartas_regalo WHERE codigo = %s AND estado = 'pagada'", (codigo,))
        f = cur.fetchone(); cur.close(); conn.close()
        if not f or not f[0]: return '', 404
        return Response(bytes(f[0]), mimetype=f[1] or 'image/jpeg', headers={'Cache-Control': 'public, max-age=604800'})

    @app.route('/api/carta/<codigo>/grabacion')
    @limiter.limit('300 per hour')
    def carta_grabacion(codigo):
        """La voz o el video que grabó quien la envió. Responde por partes (Range): Safari lo necesita para los videos."""
        if not _CODIGO.match(codigo or ''): return '', 404
        conn = get_db(); cur = conn.cursor()
        cur.execute("SELECT grabacion, grabacion_mime FROM cartas_regalo WHERE codigo = %s AND estado = 'pagada'", (codigo,))
        f = cur.fetchone(); cur.close(); conn.close()
        if not f or not f[0]: return '', 404
        datos, mime, total = bytes(f[0]), f[1] or 'video/mp4', len(f[0])
        cab = {'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800'}
        if request.args.get('descargar'):   # para guardarlo en el teléfono
            ext = {'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mp4': 'm4a', 'audio/webm': 'webm', 'audio/mpeg': 'mp3'}.get(mime, 'mp4')
            cab['Content-Disposition'] = f'attachment; filename="carta-nacio-la-reina.{ext}"'
        r = re.match(r'bytes=(\d*)-(\d*)', request.headers.get('Range', ''))
        if r and (r.group(1) or r.group(2)):
            if r.group(1): ini = int(r.group(1)); fin = int(r.group(2)) if r.group(2) else total - 1
            else: ini = max(0, total - int(r.group(2))); fin = total - 1
            fin = min(fin, total - 1)
            if ini > fin: return Response(status=416, headers={'Content-Range': f'bytes */{total}'})
            cab['Content-Range'] = f'bytes {ini}-{fin}/{total}'
            return Response(datos[ini:fin + 1], status=206, mimetype=mime, headers=cab)
        return Response(datos, mimetype=mime, headers=cab)

    @app.route('/api/carta/<codigo>/voz.mp3')
    @limiter.limit('60 per hour')
    def carta_voz(codigo):
        if not _CODIGO.match(codigo or ''): return '', 404
        conn = get_db(); cur = conn.cursor()
        try:
            cur.execute("SELECT para, de, mensaje, audio, tema, suenos, idioma, ocasion, estilo FROM cartas_regalo WHERE codigo = %s AND estado = 'pagada'", (codigo,))
            f = cur.fetchone()
            if not f: return '', 404
            if f[3]: datos = bytes(f[3])
            else:
                voz = voz_actual(cur)
                if not voz: return '', 404
                en = f[6] == 'en'
                if f[4] == 'maleta':
                    texto = maleta_texto(f[0], f[1], f[2], json.loads(f[5] or '[]'), en)
                else:
                    el = (f[7] or '') in ('cumple-el', 'padres', 'amor-el', 'valentin-el') or f[8] == 'el'   # para él: "Querido"
                    texto = f'Dear {f[0]}. {f[2]} With all my love, {f[1]}.' if en else f'{"Querido" if el else "Querida"} {f[0]}. {f[2]} Con todo mi cariño, {f[1]}.'
                st, datos = hablar(voz, texto)
                if st != 200: return '', 502
                cur.execute('UPDATE cartas_regalo SET audio = %s WHERE codigo = %s', (psycopg2.Binary(datos), codigo)); conn.commit()
            return Response(datos, mimetype='audio/mpeg', headers={'Cache-Control': 'public, max-age=604800'})
        finally:
            cur.close(); conn.close()

    return confirmar
