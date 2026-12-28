#!/usr/bin/env python3
import os
import re
import base64
import time
import tienda
import cartas
import uuid
import json
import hmac
import hashlib
import secrets
from datetime import datetime, date, timedelta
from werkzeug.middleware.proxy_fix import ProxyFix
from flask import Flask, request, jsonify, send_from_directory, session, Response, redirect, make_response
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import psycopg2
from psycopg2.extras import RealDictCursor, Json
import stripe
import resend

app = Flask(__name__, static_folder='.')

def _clave_de_sesion():
    """Clave estable para las sesiones. Si no hay SESSION_SECRET, se deriva de la
    conexion a la base de datos para que los 4 workers compartan la misma clave
    (una clave al azar por worker hacia que las sesiones se perdieran)."""
    clave = os.environ.get('SESSION_SECRET') or os.environ.get('SECRET_KEY')
    if clave:
        return clave
    base = os.environ.get('DATABASE_URL') or os.environ.get('PGPASSWORD')
    if base:
        return hashlib.sha256(('aurora-sesion:' + base).encode()).hexdigest()
    return str(uuid.uuid4())

app.secret_key = _clave_de_sesion()

# Los hostings ponen un proxy delante: sin esto todas las usuarias parecen la
# misma IP y los limites por IP (y la lista negra) las afectan a todas juntas.
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1)

# Direccion publica de la app, por ejemplo https://mi-dominio.com (variable APP_URL).
APP_URL = (os.environ.get('APP_URL') or '').strip().rstrip('/')

# Remitente de los emails. El dominio debe estar verificado en Resend.
EMAIL_REMITENTE = os.environ.get('EMAIL_FROM') or 'notificaciones@aurora-tu-guia-de-empoderamiento.digital'

# Configuración de sesiones para que funcionen correctamente
app.config['SESSION_COOKIE_HTTPONLY'] = True
# Tope de lo que se puede enviar de una vez (fotos del diario, collage y tablero)
app.config['MAX_CONTENT_LENGTH'] = 20 * 1024 * 1024  # 20 MB
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'  # Permitir cookies en mismo sitio
app.config['SESSION_COOKIE_SECURE'] = True  # Solo HTTPS (se desactiva al correr "python server.py" en tu computadora)
app.config['PERMANENT_SESSION_LIFETIME'] = 90 * 86400  # 90 días (el acceso ahora pide código por email)

# La app se sirve desde su mismo dominio, asi que solo se permite ese origen.
if APP_URL:
    CORS(app, supports_credentials=True, origins=[APP_URL])

# Rate Limiting - Protección contra bots y abuso
def ip_real():
    # La IP de la persona (detrás de Cloudflare/Render), para que no compartan límite usuarias distintas
    cf = request.headers.get('CF-Connecting-IP')
    if cf:
        return cf.strip()
    xff = request.headers.get('X-Forwarded-For', '')
    if xff:
        return xff.split(',')[0].strip()
    return get_remote_address()

# ---- Visitas: un contador sencillo por día y página (sin cookies ni datos personales) ----
_BOTS = re.compile(r'bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|uptime|curl|wget|python|headless', re.I)
def contar_visita(pagina):
    try:
        ua = request.headers.get('User-Agent', '')
        if not ua or _BOTS.search(ua) or request.args.get('ping'): return
        if es_yo(): return   # la dueña no cuenta en sus propias visitas
        hoy_d = datetime.utcnow().date()
        h = hashlib.sha256(f'{ip_real()}|{ua}|{hoy_d}|{os.environ.get("SESSION_SECRET", "")}'.encode()).hexdigest()[:16]
        conn = get_db(); cur = conn.cursor()
        cur.execute('INSERT INTO visitas_vistos (dia, pagina, h) VALUES (%s,%s,%s) ON CONFLICT DO NOTHING', (hoy_d, pagina, h))
        nueva = cur.rowcount == 1
        cur.execute("""INSERT INTO visitas (dia, pagina, vistas, unicas) VALUES (%s,%s,1,%s)
                       ON CONFLICT (dia, pagina) DO UPDATE SET vistas = visitas.vistas + 1, unicas = visitas.unicas + EXCLUDED.unicas""",
                    (hoy_d, pagina, 1 if nueva else 0))
        if nueva:   # de dónde llegó: Instagram, Facebook, TikTok, Google, WhatsApp… (por el enlace o la página anterior)
            ref = (request.args.get('utm_source') or request.headers.get('Referer') or '').lower()
            fuente = 'directo'
            for k, n in (('instagram', 'instagram'), ('l.instagram', 'instagram'), ('facebook', 'facebook'), ('fb.', 'facebook'), ('tiktok', 'tiktok'),
                         ('google', 'google'), ('whatsapp', 'whatsapp'), ('wa.me', 'whatsapp'), ('pinterest', 'pinterest'), ('youtube', 'youtube'),
                         ('etsy', 'etsy'), ('linktr', 'linktree'), ('ellaflorece', 'interno'), ('naciolareina', 'interno')):
                if k in ref: fuente = n; break
            else:
                if ref: fuente = 'otro'
            if request.args.get('fbclid'): fuente = 'facebook' if fuente in ('directo', 'otro') else fuente
            cur.execute('''INSERT INTO visitas_fuente (dia, pagina, fuente, unicas) VALUES (%s,%s,%s,1)
                           ON CONFLICT (dia, pagina, fuente) DO UPDATE SET unicas = visitas_fuente.unicas + 1''', (hoy_d, pagina, fuente))
        if nueva and secrets.randbelow(50) == 0:
            cur.execute("DELETE FROM visitas_vistos WHERE dia < CURRENT_DATE - 2")
        conn.commit(); cur.close(); conn.close()
    except Exception as e:
        print(f'visita: {e}')

# ---- La dueña no cuenta en las visitas: en sus aparatos queda una marquita (cookie) ----
COOKIE_YO = 'nlr_soy_yo'
def es_yo():
    try:
        if request.cookies.get(COOKIE_YO) == '1' or es_admin():
            return True
        correo = (session.get('email') or '').strip().lower()
        return bool(correo) and correo in _emails_premium_gratis()
    except Exception:
        return False

def marcar_yo(resp, si=True):
    if si:
        resp.set_cookie(COOKIE_YO, '1', max_age=2 * 365 * 86400, secure=True, httponly=True, samesite='Lax')
    else:
        resp.delete_cookie(COOKIE_YO)
    return resp

@app.route('/no-contarme')
def no_contarme():
    quitar = request.args.get('quitar') == '1'
    estado = ('Listo. Desde ahora <b>este aparato vuelve a contar</b> en las visitas.' if quitar else
              'Listo, reina 👑 <b>Tus visitas desde este aparato ya no se cuentan.</b><br>Así las visitas que ves en tu panel son solo de otras personas.')
    otro = ('<a href="/no-contarme">Volver a no contarme</a>' if quitar else
            '<a href="/no-contarme?quitar=1" style="color:#9C8796">Deshacer (que este aparato vuelva a contar)</a>')
    html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Mis visitas · Nació la Reina</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#FBF4F7;font-family:Georgia,serif;color:#4E3B49">
<div style="max-width:420px;margin:20px;background:#fff;border-radius:24px;padding:32px 26px;text-align:center;box-shadow:0 10px 30px rgba(122,62,126,.12)">
<div style="font-size:42px">👑</div><p style="line-height:1.6;font-size:17px">{estado}</p>
<p style="font-size:14px;color:#8E7A87;line-height:1.5">Abre este mismo enlace una vez en cada aparato que uses: tu teléfono, tu iPad y tu computadora.</p>
<p style="margin-top:22px"><a href="/tienda" style="display:inline-block;background:#8E5466;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px">Ir a la tienda</a></p>
<p style="font-size:13px;margin-top:16px">{otro}</p></div></body></html>'''
    return marcar_yo(make_response(html), not quitar)

# ---- ¿Se pueden crear cuentas nuevas? (cerrado hasta el lanzamiento; se cambia en /admin) ----
def registro_abierto():
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute("SELECT valor FROM ajustes WHERE clave = 'registro_abierto'")
        f = cur.fetchone(); cur.close(); conn.close()
        return bool(f and f[0] == '1')
    except Exception:
        return False

# El límite general es alto: la app hace muchas llamadas normales al usarla.
# Los límites estrictos quedan solo en lo sensible (códigos, contraseña, registros).
limiter = Limiter(
    app=app,
    key_func=ip_real,
    default_limits=["20000 per day", "3000 per hour"],
    storage_uri="memory://",
    strategy="fixed-window"
)

# Función helper para obtener email del usuario desde la sesión o base de datos
def get_user_email_from_session():
    """Obtiene el email del usuario de la sesión o la base de datos"""
    if 'email' in session:
        return session['email']
    if 'usuario_id' in session:
        try:
            conn = get_db()
            cur = conn.cursor(cursor_factory=RealDictCursor)
            cur.execute('SELECT email FROM usuarios WHERE id = %s', (session['usuario_id'],))
            result = cur.fetchone()
            cur.close()
            conn.close()
            if result:
                session['email'] = result['email']
                return result['email']
        except Exception as e:
            print(f'Error obteniendo email: {e}')
    return None

# Lista negra de IPs de bots (en memoria). Se usa la IP REAL de la persona y el bloqueo dura 1 hora:
# antes se bloqueaba la IP del proxy (Cloudflare/Render), que comparten muchas usuarias, y la app dejaba entrar a nadie.
ip_blacklist = {}
BLOQUEO_SEG = 3600

@app.before_request
def check_blacklist():
    ip = ip_real()
    hasta = ip_blacklist.get(ip)
    if hasta:
        if hasta > time.time():
            return "Acceso denegado por actividad sospechosa.", 403
        ip_blacklist.pop(ip, None)

# Rutas "Trampa" (Honeypots) para bots
@app.route('/admin.php')
@app.route('/adminfuns.php')
@app.route('/file.php')
@app.route('/wp-login.php')
def honeypot():
    ip = ip_real()
    if request.headers.get('CF-Connecting-IP') or request.headers.get('X-Forwarded-For'):
        ip_blacklist[ip] = time.time() + BLOQUEO_SEG
    print(f"🚫 BOT BLOQUEADO 1h: IP {ip} intentó acceder a {request.path}")
    return "Not Found", 404

# El nombre viejo (ellaflorece.com) manda a la gente al dominio nuevo, con el mismo camino
@app.before_request
def dominio_viejo():
    host = (request.host or '').split(':')[0].lower()
    # solo páginas que se abren en el navegador; los avisos de Stripe (POST a /api/...) siguen funcionando igual.
    # El journal y el diario se quedan: lo escrito vive en el aparato, atado a este dominio, y desde ahí avisan cómo mudarse.
    if host in ('ellaflorece.com', 'www.ellaflorece.com', 'www.naciolareina.com') and request.method in ('GET', 'HEAD') and not request.path.startswith(('/api/', '/journal', '/diario', '/static/')):
        return redirect('https://naciolareina.com' + request.full_path.rstrip('?'), code=301)

# Excluir archivos estáticos de la limitación para evitar errores de carga de interfaz
@app.before_request
def check_static():
    if request.path.startswith('/static/') or request.path.endswith(('.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.json')):
        return None


stripe.api_key = os.environ.get('STRIPE_SECRET_KEY')
resend.api_key = os.environ.get('RESEND_API_KEY')

# ===== CORREOS: Brevo (si está BREVO_API_KEY) y, si no, Resend =====
BREVO_API_KEY = (os.environ.get('BREVO_API_KEY') or '').strip()
BREVO_LISTA_ID = (os.environ.get('BREVO_LISTA_ID') or '').strip()

def _brevo(metodo, ruta, datos):
    import urllib.request
    req = urllib.request.Request('https://api.brevo.com/v3' + ruta, data=json.dumps(datos).encode('utf-8'), method=metodo,
                                 headers={'api-key': BREVO_API_KEY, 'Content-Type': 'application/json', 'Accept': 'application/json'})
    with urllib.request.urlopen(req, timeout=10) as r:
        return r.status

def correo_configurado():
    return bool(BREVO_API_KEY or resend.api_key)

def _enviar_correo(para, asunto, html, remitente='Nació la Reina'):
    """Envía un correo con Brevo; si no hay clave de Brevo, con Resend. Devuelve True si salió."""
    if BREVO_API_KEY:
        try:
            _brevo('POST', '/smtp/email', {'sender': {'name': remitente, 'email': EMAIL_REMITENTE}, 'to': [{'email': para}],
                                          'replyTo': {'email': ADMIN_EMAIL}, 'subject': asunto, 'htmlContent': html})
            return True
        except Exception as e:
            print(f"❌ Brevo no pudo enviar a {para}: {e}")
            if not resend.api_key:
                return False
    if resend.api_key:
        resend.Emails.send({"from": f"{remitente} <{EMAIL_REMITENTE}>", "reply_to": [ADMIN_EMAIL], "to": [para], "subject": asunto, "html": html})
        return True
    print("⚠️ No hay BREVO_API_KEY ni RESEND_API_KEY: no se envió el correo")
    return False

def brevo_agregar_contacto(email, nombre):
    """Guarda a la persona de la lista de espera como contacto en Brevo (para boletines)."""
    if not (BREVO_API_KEY and BREVO_LISTA_ID):
        return False
    try:
        _brevo('POST', '/contacts', {'email': email, 'attributes': {'FIRSTNAME': nombre}, 'listIds': [int(BREVO_LISTA_ID)], 'updateEnabled': True})
        return True
    except Exception as e:
        print(f"⚠️ Brevo no guardó el contacto {email}: {e}")
        return False

ADMIN_EMAIL = (os.environ.get('ADMIN_EMAIL') or 'naciolareina@gmail.com').strip()
# La contraseña del admin SOLO vive en los Secrets de Replit (ADMIN_PASSWORD).
# Si no está configurada, el panel admin queda cerrado.
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', '')
ADMIN_SESION_HORAS = 12

def es_admin():
    """True si esta sesión hizo login de admin hace menos de ADMIN_SESION_HORAS."""
    if not session.get('admin_verified'):
        return False
    try:
        inicio = datetime.fromisoformat(session.get('admin_time', ''))
    except (TypeError, ValueError):
        return False
    return datetime.now() - inicio < timedelta(hours=ADMIN_SESION_HORAS)

JOURNAL_LINK = "https://drive.google.com/file/d/1xugsU4D5UvwICkxYjhlQIpc_HIoY0TCO/view?usp=sharing"

def enviar_email_bienvenida_journal(nombre, email, enlace_regalo='', enlace_diario=''):
    """Correo de bienvenida a la lista de espera, con el regalo (introducción y regla 1 del libro)"""
    try:
        if not correo_configurado():
            print("⚠️ Correo no configurado")
            return False
        from html import escape
        n = escape(nombre.split(' ')[0])
        params = {
            "from": f"Nació la Reina <{EMAIL_REMITENTE}>",
            "reply_to": [ADMIN_EMAIL],
            "to": [email],
            "subject": f"🌸 {nombre.split(' ')[0]}, bienvenida a Nació la Reina (y tu regalo)",
            "html": f"""
            <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 560px; margin: 0 auto; background: #FFF8F8; border-radius: 22px; overflow: hidden; color: #56414A;">
              <div style="background: linear-gradient(160deg, #4E2A52, #6B3B6E); padding: 34px 24px; text-align: center;">
                <p style="margin: 0; color: #F2D28A; font: 700 11px Arial, sans-serif; letter-spacing: 3px;">BIENVENIDA</p>
                <h1 style="margin: 8px 0 0; color: #ffffff; font-size: 34px; font-weight: normal; font-style: italic;">Nació la Reina</h1>
              </div>
              <div style="padding: 28px 26px;">
                <p style="font-size: 18px; color: #8B4789; margin: 0 0 14px;">Hola, {n} 💗</p>
                <p style="font-size: 16px; line-height: 1.6; margin: 0 0 14px;">Gracias por unirte a la lista de espera. Vas a ser de las primeras en saber cuándo salen la app y el libro <em>Florece la Reina: 17 reglas de oro para cultivar el amor propio</em>.</p>
                <p style="font-size: 16px; line-height: 1.6; margin: 0 0 22px;">Mientras tanto, aquí tienes tu regalo: la introducción y la primera regla del libro, para que empieces hoy.</p>
                <div style="text-align: center; margin: 0 0 24px;">
                  <a href="{enlace_regalo}" style="display: inline-block; background: #8B4789; color: #ffffff; padding: 15px 28px; border-radius: 30px; text-decoration: none; font: 700 16px Arial, sans-serif;">📥 Descargar mi regalo</a>
                </div>
                {f'''<div style="background: #FBF4F7; border-radius: 18px; padding: 18px 16px; margin: 0 0 24px; text-align: center;">
                  <p style="font-size: 16px; line-height: 1.5; margin: 0 0 12px;">🎁 <b>Y un regalo más:</b> tu propio <b>Diario 2027</b>, completo y gratis, para escribirte cada día.</p>
                  <a href="{enlace_diario}" style="display: inline-block; background: #C9708F; color: #ffffff; padding: 13px 24px; border-radius: 30px; text-decoration: none; font: 700 15px Arial, sans-serif;">📖 Abrir mi Diario</a>
                  <p style="font-size: 13px; color: #8F7D84; margin: 10px 0 0;">Ábrelo desde el teléfono o la computadora donde lo quieras usar. Sirve en hasta 5 aparatos.</p>
                </div>''' if enlace_diario else ''}
                <p style="font-size: 16px; line-height: 1.6; margin: 0 0 6px;">Con amor,</p>
                <p style="font-size: 22px; color: #8B4789; font-style: italic; margin: 0;">E.R.</p>
              </div>
              <div style="background: #FCE8EF; padding: 16px; text-align: center; font: 13px Arial, sans-serif; color: #8F7D84;">
                Síguenos en Instagram: <a href="https://instagram.com/naciolareina_app" style="color: #8B4789; font-weight: bold; text-decoration: none;">@naciolareina_app</a>
              </div>
            </div>
            """
        }
        ok = _enviar_correo(email, params["subject"], params["html"])
        if ok: print(f"✅ Email de bienvenida enviado a {email}")
        return ok
    except Exception as e:
        print(f"❌ Error enviando email de bienvenida: {e}")
        return False

def enviar_notificacion_lista_espera(nombre, email, telefono, intereses=None):
    """Envía email de notificación cuando alguien se registra en la lista de espera"""
    try:
        if not correo_configurado():
            print("⚠️ Correo no configurado")
            return False
        
        telefono_texto = telefono if telefono else 'No proporcionado'
        fecha_actual = datetime.now().strftime('%d/%m/%Y %H:%M')
        
        params = {
            "from": f"Nació la Reina Lista de Espera <{EMAIL_REMITENTE}>",
            "to": [ADMIN_EMAIL],
            "subject": f"🌸 Nueva inscripción en Nació la Reina: {nombre}",
            "html": f"""
            <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #fff5f8 0%, #fffaf5 100%); border-radius: 20px; padding: 30px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #8b4789; font-size: 28px; margin: 0;">🌸 Nació la Reina</h1>
                    <p style="color: #8b7d7d; margin: 10px 0 0 0;">Nueva inscripción en la lista de espera</p>
                </div>
                
                <div style="background: white; border-radius: 15px; padding: 25px; box-shadow: 0 5px 15px rgba(255, 212, 229, 0.3);">
                    <h2 style="color: #8b4789; margin-top: 0;">✨ Datos del registro:</h2>
                    
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #8b7d7d; font-weight: 600;">👤 Nombre:</td>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #6b3f3f;">{nombre}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #8b7d7d; font-weight: 600;">📧 Email:</td>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #6b3f3f;">{email}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #8b7d7d; font-weight: 600;">📱 Teléfono:</td>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #6b3f3f;">{telefono_texto}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #8b7d7d; font-weight: 600;">💗 Le interesa:</td>
                            <td style="padding: 12px 0; border-bottom: 1px solid #ffd4e5; color: #6b3f3f;">{(intereses or '-').replace(',', ', ')}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px 0; color: #8b7d7d; font-weight: 600;">📅 Fecha:</td>
                            <td style="padding: 12px 0; color: #6b3f3f;">{fecha_actual}</td>
                        </tr>
                    </table>
                </div>
                
                <div style="text-align: center; margin-top: 25px;">
                    <p style="color: #8b7d7d; font-size: 14px;">
                        💫 ¡Tu comunidad de mujeres empoderadas sigue creciendo!
                    </p>
                </div>
            </div>
            """
        }
        
        ok = _enviar_correo(ADMIN_EMAIL, params["subject"], params["html"], 'Nació la Reina Lista de Espera')
        if ok: print(f"✅ Email enviado a {ADMIN_EMAIL} para registro de {nombre}")
        return ok
        
    except Exception as e:
        print(f"❌ Error enviando email: {e}")
        return False

def get_database_url():
    if all(key in os.environ for key in ['PGHOST', 'PGDATABASE', 'PGUSER', 'PGPASSWORD', 'PGPORT']):
        return f"postgresql://{os.environ['PGUSER']}:{os.environ['PGPASSWORD']}@{os.environ['PGHOST']}:{os.environ['PGPORT']}/{os.environ['PGDATABASE']}"
    return os.environ.get('DATABASE_URL')

def get_db():
    try:
        DATABASE_URL = get_database_url()
        conn = psycopg2.connect(DATABASE_URL, connect_timeout=10)
        return conn
    except Exception as e:
        print(f"Error DB: {e}")
        raise


# ===== BASE DE DATOS: crea las tablas si no existen =====
# Asi la app funciona con una base de datos Postgres nueva y vacia, sin pasos manuales.
ESQUEMA_SQL = '''
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS diario_paginas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    pagina_id VARCHAR(40) NOT NULL,
    datos JSONB,
    borrada BOOLEAN NOT NULL DEFAULT FALSE,
    actualizado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id, pagina_id)
);
CREATE TABLE IF NOT EXISTS metas (
    id SERIAL PRIMARY KEY,
    usuario_email VARCHAR(255),
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(50),
    fecha_limite DATE,
    completada BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS vision_board (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    html_content TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_usuario_vision UNIQUE (usuario_id)
);
CREATE TABLE IF NOT EXISTS collage_elementos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    html_content TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_usuario_collage UNIQUE (usuario_id)
);
CREATE TABLE IF NOT EXISTS seccion_datos (
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    clave VARCHAR(30) NOT NULL,
    datos JSONB,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, clave)
);
CREATE TABLE IF NOT EXISTS poder_datos (
    usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    datos JSONB,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS afiliadas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100),
    stripe_account_id VARCHAR(80),
    cobros_listos BOOLEAN DEFAULT FALSE,
    estado VARCHAR(20) DEFAULT 'activa',
    porcentaje INTEGER DEFAULT 30,
    clics INTEGER DEFAULT 0,
    creada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS afiliado_referidos (
    usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    afiliada_id INTEGER REFERENCES afiliadas(id) ON DELETE CASCADE,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS afiliado_comisiones (
    id SERIAL PRIMARY KEY,
    afiliada_id INTEGER REFERENCES afiliadas(id) ON DELETE CASCADE,
    usuario_id INTEGER,
    invoice_id VARCHAR(80) UNIQUE,
    charge_id VARCHAR(80),
    monto_cents INTEGER NOT NULL,
    comision_cents INTEGER NOT NULL,
    estado VARCHAR(20) DEFAULT 'retenida',
    disponible_en TIMESTAMP,
    transfer_id VARCHAR(80),
    pagada_en TIMESTAMP,
    creada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS noche_armados (
    aid VARCHAR(24) PRIMARY KEY,
    uid INTEGER NOT NULL,
    segs TEXT NOT NULL,
    creado TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS pases (
    codigo VARCHAR(8) PRIMARY KEY,
    app VARCHAR(12) NOT NULL,
    datos BYTEA NOT NULL,
    creado TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS planner_avisos (
    id SERIAL PRIMARY KEY,
    disp VARCHAR(64) NOT NULL,
    cita VARCHAR(40) NOT NULL,
    cuando TIMESTAMPTZ NOT NULL,
    titulo VARCHAR(80) NOT NULL,
    texto VARCHAR(80),
    endpoint TEXT NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    enviado BOOLEAN DEFAULT FALSE,
    UNIQUE (disp, cita)
);
CREATE INDEX IF NOT EXISTS idx_planner_avisos_cuando ON planner_avisos (cuando) WHERE NOT enviado;

CREATE TABLE IF NOT EXISTS planner_recetas (
    rid VARCHAR(40) PRIMARY KEY,
    grupo VARCHAR(20),
    titulo VARCHAR(80),
    minutos INTEGER,
    porciones INTEGER,
    ingredientes TEXT,
    pasos TEXT,
    tip TEXT,
    foto BYTEA,
    creado TIMESTAMP DEFAULT NOW(),
    cambiado TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS musica_pistas (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(80) NOT NULL,
    categoria VARCHAR(30) NOT NULL DEFAULT 'calma',
    prompt TEXT,
    duracion INTEGER DEFAULT 0,
    audio BYTEA NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    orden INTEGER DEFAULT 0,
    creado TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS visitas (
    dia DATE NOT NULL,
    pagina VARCHAR(30) NOT NULL,
    vistas INTEGER NOT NULL DEFAULT 0,
    unicas INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (dia, pagina)
);
CREATE TABLE IF NOT EXISTS visitas_fuente (
    dia DATE NOT NULL,
    pagina VARCHAR(30) NOT NULL,
    fuente VARCHAR(20) NOT NULL,
    unicas INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (dia, pagina, fuente)
);
CREATE TABLE IF NOT EXISTS visitas_vistos (
    dia DATE NOT NULL,
    pagina VARCHAR(30) NOT NULL,
    h VARCHAR(20) NOT NULL,
    PRIMARY KEY (dia, pagina, h)
);
CREATE TABLE IF NOT EXISTS ajustes (
    clave VARCHAR(60) PRIMARY KEY,
    valor TEXT
);
CREATE TABLE IF NOT EXISTS diario_portada (
    usuario_email VARCHAR(255) PRIMARY KEY,
    datos TEXT,
    actualizado TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS locutora_saludos (
    clave VARCHAR(160) PRIMARY KEY,
    audio BYTEA NOT NULL,
    creado TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS locutora_audios (
    clave VARCHAR(40) PRIMARY KEY,
    huella VARCHAR(40) NOT NULL,
    audio BYTEA NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS voz_grabaciones (
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    clave VARCHAR(40) NOT NULL,
    titulo VARCHAR(80),
    mime VARCHAR(60) NOT NULL,
    duracion REAL,
    audio BYTEA NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, clave)
);
CREATE TABLE IF NOT EXISTS afirmaciones_personales (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    texto TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cartas_reveladas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    carta_numero INTEGER NOT NULL,
    fecha_revelada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id, carta_numero)
);
CREATE TABLE IF NOT EXISTS premium_usuarios (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    estado VARCHAR(50) DEFAULT 'activo',
    plan VARCHAR(20),
    fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_fin TIMESTAMP
);
ALTER TABLE premium_usuarios ADD COLUMN IF NOT EXISTS plan VARCHAR(20);
ALTER TABLE metas ADD COLUMN IF NOT EXISTS pasos JSONB DEFAULT '[]'::jsonb;
ALTER TABLE metas ADD COLUMN IF NOT EXISTS fecha_logro TIMESTAMP;
CREATE TABLE IF NOT EXISTS lista_espera (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telefono VARCHAR(50),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE lista_espera ADD COLUMN IF NOT EXISTS intereses TEXT;
CREATE TABLE IF NOT EXISTS habitos_calendario (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    habitos_completados JSONB DEFAULT '[]'::jsonb,
    horarios_habitos JSONB,
    UNIQUE (usuario_id, fecha)
);
CREATE TABLE IF NOT EXISTS jardin_usuario (
    usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    puntos INTEGER NOT NULL DEFAULT 0,
    registro JSONB NOT NULL DEFAULT '{}'::jsonb,
    ultima_fecha VARCHAR(10),
    actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS habitos_config (
    usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    habitos JSONB NOT NULL DEFAULT '[]'::jsonb,
    zona VARCHAR(64) DEFAULT 'America/Chicago',
    enviados JSONB NOT NULL DEFAULT '{}'::jsonb,
    actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS mimos_push (
    usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    zona VARCHAR(64) DEFAULT 'America/Chicago',
    proximo TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS push_subscriptions (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id, endpoint)
);
CREATE TABLE IF NOT EXISTS codigos_acceso (
    email VARCHAR(255) PRIMARY KEY,
    codigo_hash VARCHAR(64) NOT NULL,
    expira TIMESTAMP NOT NULL,
    intentos INTEGER NOT NULL DEFAULT 0,
    creado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_metas_usuario_email ON metas (usuario_email);
''' + tienda.ESQUEMA_TIENDA

def inicializar_db():
    if not get_database_url():
        print('⚠️ Falta DATABASE_URL: la app no puede guardar datos hasta que la configures')
        return False
    try:
        conn = get_db()
        cur = conn.cursor()
        # Candado para que varios workers no creen las tablas a la vez
        cur.execute('SELECT pg_advisory_xact_lock(72711)')
        cur.execute(ESQUEMA_SQL)
        conn.commit()
        cur.close()
        conn.close()
        print('✅ Base de datos lista')
        return True
    except Exception as e:
        print(f'⚠️ No se pudieron preparar las tablas: {e}')
        return False

inicializar_db()

def _html_correo(titulo, cuerpo):
    return f'''<div style="background:#FFF9F2;padding:28px 12px;font-family:Georgia,serif;color:#4E3B49">
      <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden;border:1px solid #F1E1E8">
        <div style="background:#8E5466;padding:22px;text-align:center;border-bottom:3px solid #D9B86A">
          <div style="font-size:30px;color:#FFF3E4;font-style:italic">Nació la Reina</div>
          <div style="font-size:11px;letter-spacing:3px;color:#D9B86A;margin-top:4px">PAPELERÍA DE AMOR PROPIO</div></div>
        <div style="padding:26px 26px 30px;line-height:1.6"><h2 style="color:#7A3E7E;font-weight:normal;margin:0 0 12px">{titulo}</h2>{cuerpo}</div></div>
      <p style="text-align:center;color:#9C8796;font-size:12px;margin-top:16px">Nació la Reina · naciolareina.com</p></div>'''

def _avisar_venta(producto, monto_cents, correo_clienta):
    """Cuando alguien compra en la tienda: correo a la dueña y notificación a su teléfono (sin hacer esperar a Stripe)."""
    monto = f'${(monto_cents or 0) / 100:,.2f}'
    def trabajo():
        try:
            _enviar_correo(ADMIN_EMAIL, f'💰 Nueva venta: {producto} · {monto}',
                           _html_correo('¡Vendiste! 🎉', f'<p><b>{producto}</b><br>{monto}</p><p style="color:#7A6372">Clienta: {correo_clienta or "—"}</p>'
                                        f'<p><a href="{APP_URL or "https://naciolareina.com"}/admin/tienda">Ver mis ventas</a></p>'), 'Nació la Reina Tienda')
        except Exception as e:
            print(f'⚠️ Aviso de venta (correo): {e}')
        try:
            duenas = {ADMIN_EMAIL.lower()} | _emails_premium_gratis()
            conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
            cur.execute('''SELECT p.endpoint, p.p256dh, p.auth FROM push_subscriptions p JOIN usuarios u ON u.id = p.usuario_id
                           WHERE lower(u.email) = ANY(%s)''', (list(duenas),))
            subs = cur.fetchall(); cur.close(); conn.close()
            if subs:
                _enviar_push(subs, '💰 ¡Vendiste!', f'{producto} · {monto}', '/admin/tienda')
        except Exception as e:
            print(f'⚠️ Aviso de venta (notificación): {e}')
    import threading
    threading.Thread(target=trabajo, daemon=True).start()

def _avisar_duena(asunto, titulo, cuerpo_html, push_titulo, push_texto, url='/admin'):
    """Aviso general para la dueña: correo + notificación a su teléfono (en segundo plano)."""
    def trabajo():
        try:
            _enviar_correo(ADMIN_EMAIL, asunto, _html_correo(titulo, cuerpo_html), 'Nació la Reina')
        except Exception as e:
            print(f'⚠️ Aviso a la dueña (correo): {e}')
        try:
            duenas = {ADMIN_EMAIL.lower()} | _emails_premium_gratis()
            conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
            cur.execute('''SELECT p.endpoint, p.p256dh, p.auth FROM push_subscriptions p JOIN usuarios u ON u.id = p.usuario_id
                           WHERE lower(u.email) = ANY(%s)''', (list(duenas),))
            subs = cur.fetchall(); cur.close(); conn.close()
            if subs:
                _enviar_push(subs, push_titulo, push_texto, url)
        except Exception as e:
            print(f'⚠️ Aviso a la dueña (notificación): {e}')
    import threading
    threading.Thread(target=trabajo, daemon=True).start()

tienda_confirmar_pago, tienda_anular_reembolso = tienda.instalar(
    app, get_db, es_admin, _enviar_correo, limiter, stripe,
    lambda: APP_URL or request.host_url.rstrip('/'), _html_correo, _avisar_venta, _avisar_duena)

@app.route('/health')
def health():
    return jsonify({"status": "healthy"}), 200

@app.route('/')
@limiter.exempt
def portada():
    # La portada pública (lista de espera) se muestra siempre, también con sesión abierta.
    # La app instalada abre directo en /app, así que nadie pierde el atajo.
    if request.args.get('ir'):
        return redirect('/app?' + request.query_string.decode())
    contar_visita('portada')
    response = send_from_directory('.', 'landing.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response

@app.route('/app')
@limiter.exempt
def app_index():
    contar_visita('app')
    response = send_from_directory('.', 'index.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

@app.route('/lista-espera')
@app.route('/lista')
@app.route('/landing')
@limiter.exempt
def landing():
    contar_visita('portada')
    response = send_from_directory('.', 'landing.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

@app.route('/diario')
@limiter.exempt
def diario_redir():
    return redirect('/diario/')

@app.route('/diario/')
@limiter.exempt
def diario_app():
    # Mi Diario 2027: diario libre fechado (una página por día, láminas, collage, fotos y stickers)
    contar_visita('diario')
    response = send_from_directory('diario', 'index.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response

@app.route('/planner')
@limiter.exempt
def planner_redir():
    return redirect('/planner/')

@app.route('/planner/')
@limiter.exempt
def planner_app():
    # Mi Planner 2027: citas con aviso, hábitos que se pintan con un toque y pendientes (todo en el aparato de ella)
    contar_visita('planner')
    response = send_from_directory('planner', 'index.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response

@app.route('/journal')
@limiter.exempt
def journal_redir():
    return redirect('/journal/')

@app.route('/journal/')
@limiter.exempt
def journal_app():
    # Mi Journal 2027: mini app para escribir, decorar y pasar las hojas (todo se guarda en el aparato de ella)
    contar_visita('journal')
    response = send_from_directory('journal', 'index.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response

@app.route('/regalo/regla-1.pdf')
@limiter.exempt
def regalo_regla_1():
    # Regalo de la lista de espera: introducción y regla 1 del libro
    return send_from_directory('static/regalo', 'Florece-la-Reina-regalo-regla-1.pdf', mimetype='application/pdf',
                               download_name='Florece-la-Reina-regalo-regla-1.pdf')

@app.route('/admin')
@limiter.exempt
def admin_panel():
    response = send_from_directory('.', 'admin-panel.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

# Solo se entregan archivos de la interfaz. El código del servidor, respaldos,
# notas, configuración y carpetas ocultas NO se pueden descargar.
EXTENSIONES_PUBLICAS = {
    '.html', '.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico',
    '.mp3', '.m4a', '.ogg', '.wav', '.mp4', '.woff', '.woff2', '.ttf', '.webmanifest',
}
JSON_PUBLICOS = {'manifest.json', '.well-known/assetlinks.json'}
CARPETAS_PRIVADAS = {'__pycache__', 'node_modules'}

def es_archivo_publico(path):
    partes = [p for p in path.replace('\\', '/').split('/') if p]
    if not partes:
        return False
    if path in JSON_PUBLICOS:
        return True
    if any(p.startswith('.') for p in partes):
        return False
    # De attached_assets solo son públicas las imágenes de fondo y adornos que usa la app
    if partes[0] == 'attached_assets' and partes[1:2] != ['stock_images']:
        return False
    if partes[0] in CARPETAS_PRIVADAS:
        return False
    # las capas y la ficha de las plantillas del armador de catálogo
    if partes[:2] == ['static', 'catalogo'] and os.path.splitext(partes[-1])[1].lower() in ('.pdf', '.json'):
        return True
    return os.path.splitext(partes[-1])[1].lower() in EXTENSIONES_PUBLICAS

@app.route('/<path:path>')
@limiter.exempt
def serve_static(path):
    if not es_archivo_publico(path):
        return "Not Found", 404
    response = send_from_directory('.', path)
    if path.endswith(('.js', '.css', '.html')):
        response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
    return response

# ===== ACCESO CON CÓDIGO POR EMAIL =====
# Antes bastaba escribir un email para entrar a esa cuenta. Ahora se envía un
# código de 6 dígitos a ese email y solo quien lo recibe puede entrar.
CODIGO_MINUTOS = 15
CODIGO_MAX_INTENTOS = 5
CODIGO_ESPERA_REENVIO = 60  # segundos
EMAIL_PATTERN = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'

def _hash_codigo(email, codigo):
    clave = app.secret_key if isinstance(app.secret_key, bytes) else str(app.secret_key).encode()
    return hmac.new(clave, f'{email}:{codigo}'.encode(), hashlib.sha256).hexdigest()

def _asegurar_tabla_codigos(cur):
    cur.execute("""
        CREATE TABLE IF NOT EXISTS codigos_acceso (
            email VARCHAR(255) PRIMARY KEY,
            codigo_hash VARCHAR(64) NOT NULL,
            expira TIMESTAMP NOT NULL,
            intentos INTEGER NOT NULL DEFAULT 0,
            creado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    """)

def enviar_codigo_acceso(email, codigo):
    """Envía el código de acceso de 6 dígitos al email de la usuaria."""
    try:
        if not correo_configurado():
            print("⚠️ Correo no configurado: no se puede enviar el código de acceso")
            return False
        return _enviar_correo(email, f"🌸 Tu código para entrar a Nació la Reina: {codigo}", f"""
            <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: linear-gradient(135deg, #fff5f8 0%, #fffaf5 100%); border-radius: 20px; padding: 30px; text-align: center;">
                <h1 style="color: #8b4789; font-size: 28px; margin: 0;">🌸 Nació la Reina</h1>
                <p style="color: #6b3f3f; font-size: 16px; line-height: 1.6;">Este es tu código para entrar:</p>
                <p style="font-size: 36px; letter-spacing: 8px; font-weight: bold; color: #8b4789; background: white; border: 2px solid #f4c542; border-radius: 15px; padding: 15px; margin: 20px 0;">{codigo}</p>
                <p style="color: #8b7d7d; font-size: 14px;">Vence en {CODIGO_MINUTOS} minutos. Si tú no lo pediste, ignora este mensaje.</p>
            </div>
            """)
    except Exception as e:
        print(f"❌ Error enviando código de acceso: {e}")
        return False

def _iniciar_sesion(usuario):
    session.permanent = True
    session['usuario_id'] = usuario['id']
    session['nombre'] = usuario['nombre']
    session['email'] = usuario['email']

@app.route('/api/registro', methods=['POST'])
@limiter.limit("10 per hour")  # Máximo 10 códigos por IP por hora
def registro():
    """Paso 1: recibe nombre + email y envía un código de acceso a ese email."""
    try:
        data = request.get_json(silent=True) or {}
        nombre = str(data.get('nombre', '')).strip()
        email = str(data.get('email', '')).strip().lower()
        
        if not nombre:
            return jsonify({'error': 'El nombre es requerido'}), 400
        
        if not email:
            return jsonify({'error': 'El email es requerido'}), 400
        
        import re
        if not re.match(EMAIL_PATTERN, email):
            return jsonify({'error': 'Email inválido'}), 400
        
        # Hasta el lanzamiento solo entran las cuentas que ya existen (y la dueña / correos de prueba).
        # A una persona nueva se la anota en la lista de espera.
        if not registro_abierto() and email not in _emails_premium_gratis():
            c0 = get_db(); k0 = c0.cursor()
            k0.execute('SELECT 1 FROM usuarios WHERE LOWER(email) = %s', (email,))
            existe = k0.fetchone() is not None
            if not existe and parece_robot(nombre, email, {}):
                print(f'🤖 Registro: robot descartado ({email})')   # no se anota; recibe la misma respuesta
            elif not existe:
                k0.execute('INSERT INTO lista_espera (nombre, email, intereses) VALUES (%s, %s, %s) ON CONFLICT (email) DO NOTHING', (nombre[:255], email, 'app'))
                c0.commit()
            k0.close(); c0.close()
            if not existe:
                return jsonify({'cerrado': True, 'error': 'Nació la Reina abre muy pronto 🌸 Ya te anotamos en la lista de espera: te avisaremos a tu correo para que seas de las primeras.'}), 403

        # Si este navegador ya tiene sesión con ese mismo email, no hace falta código
        if session.get('usuario_id') and session.get('email') == email:
            return jsonify({
                'success': True,
                'usuario': {'id': session['usuario_id'], 'nombre': session.get('nombre'), 'email': email}
            }), 200
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        _asegurar_tabla_codigos(cur)
        conn.commit()
        
        # No reenviar si se acaba de enviar uno (evita llenar el buzón)
        cur.execute(
            'SELECT 1 FROM codigos_acceso WHERE email = %s AND creado > NOW() - make_interval(secs => %s)',
            (email, CODIGO_ESPERA_REENVIO)
        )
        if cur.fetchone():
            cur.close()
            conn.close()
            return jsonify({'requiere_codigo': True, 'email': email}), 200
        
        codigo = f'{secrets.randbelow(1000000):06d}'
        
        if not enviar_codigo_acceso(email, codigo):
            cur.close()
            conn.close()
            return jsonify({'error': 'No pudimos enviarte el código por email. Intenta de nuevo en unos minutos.'}), 503
        
        cur.execute("""
            INSERT INTO codigos_acceso (email, codigo_hash, expira, intentos, creado)
            VALUES (%s, %s, NOW() + make_interval(mins => %s), 0, NOW())
            ON CONFLICT (email) DO UPDATE
            SET codigo_hash = EXCLUDED.codigo_hash,
                expira = EXCLUDED.expira,
                intentos = 0,
                creado = EXCLUDED.creado
        """, (email, _hash_codigo(email, codigo), CODIGO_MINUTOS))
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({'requiere_codigo': True, 'email': email}), 200
        
    except Exception as e:
        print(f'Error registro: {e}')
        return jsonify({'error': 'Error al registrar'}), 500

@app.route('/api/verificar-codigo', methods=['POST'])
@limiter.limit("30 per hour")
def verificar_codigo():
    """Paso 2: comprueba el código y abre la sesión (crea la cuenta si es nueva)."""
    try:
        data = request.get_json(silent=True) or {}
        nombre = str(data.get('nombre', '')).strip()
        email = str(data.get('email', '')).strip().lower()
        codigo = ''.join(ch for ch in str(data.get('codigo', '')) if ch.isdigit())
        
        if not email or len(codigo) != 6:
            return jsonify({'error': 'Escribe el código de 6 dígitos que te enviamos'}), 400
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        _asegurar_tabla_codigos(cur)
        conn.commit()
        
        cur.execute('SELECT codigo_hash, intentos, (expira < NOW()) AS vencido FROM codigos_acceso WHERE email = %s', (email,))
        fila = cur.fetchone()
        
        if not fila or fila['vencido'] or fila['intentos'] >= CODIGO_MAX_INTENTOS:
            cur.execute('DELETE FROM codigos_acceso WHERE email = %s', (email,))
            conn.commit()
            cur.close()
            conn.close()
            return jsonify({'error': 'El código venció. Pide uno nuevo.', 'codigo_vencido': True}), 400
        
        if not hmac.compare_digest(fila['codigo_hash'], _hash_codigo(email, codigo)):
            cur.execute('UPDATE codigos_acceso SET intentos = intentos + 1 WHERE email = %s', (email,))
            conn.commit()
            cur.close()
            conn.close()
            return jsonify({'error': 'Código incorrecto. Revísalo e intenta de nuevo.'}), 400
        
        cur.execute('DELETE FROM codigos_acceso WHERE email = %s', (email,))
        
        # Buscar usuario por email (más confiable que por nombre)
        cur.execute(
            'SELECT id, nombre, email FROM usuarios WHERE LOWER(email) = LOWER(%s) ORDER BY id DESC LIMIT 1',
            (email,)
        )
        usuario = cur.fetchone()
        estado = 200
        
        if not usuario:
            if not nombre:
                nombre = email.split('@')[0]
            cur.execute(
                'INSERT INTO usuarios (nombre, email) VALUES (%s, %s) RETURNING id, nombre, email',
                (nombre, email)
            )
            usuario = cur.fetchone()
            estado = 201
        
        conn.commit()
        cur.close()
        conn.close()
        
        _iniciar_sesion(usuario)
        
        return jsonify({
            'success': True,
            'usuario': {
                'id': usuario['id'],
                'nombre': usuario['nombre'],
                'email': usuario['email']
            }
        }), estado
        
    except Exception as e:
        print(f'Error verificar código: {e}')
        return jsonify({'error': 'Error al verificar el código'}), 500

@app.route('/api/sesion', methods=['GET'])
def obtener_sesion():
    if 'usuario_id' in session:
        return jsonify({
            'logueado': True,
            'usuario': {
                'id': session['usuario_id'],
                'nombre': session['nombre'],
                'email': session.get('email')
            }
        }), 200
    return jsonify({'logueado': False}), 200

@app.route('/api/usuario/nombre', methods=['PUT'])
@limiter.limit("20 per hour")
def cambiar_nombre():
    if 'usuario_id' not in session:
        return jsonify({'error': 'No autenticado'}), 401
    nombre = re.sub(r'\s+', ' ', str((request.get_json(silent=True) or {}).get('nombre', ''))).strip()[:40]
    if not nombre or not re.search(r'[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]', nombre) or re.search(r'[<>{}]', nombre):
        return jsonify({'error': 'Escribe tu nombre'}), 400
    conn = get_db(); cur = conn.cursor()
    try:
        cur.execute('UPDATE usuarios SET nombre = %s WHERE id = %s', (nombre, session['usuario_id']))
        conn.commit()
    finally:
        cur.close(); conn.close()
    session['nombre'] = nombre
    return jsonify({'ok': True, 'nombre': nombre})

@app.route('/api/sesion', methods=['DELETE'])
def cerrar_sesion():
    session.clear()
    return jsonify({'success': True}), 200

@app.route('/api/datos', methods=['DELETE'])
def eliminar_todos_datos():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        
        usuario_id = session['usuario_id']
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Obtener el email del usuario para metas (sistema antiguo)
        cur.execute('SELECT email FROM usuarios WHERE id = %s', (usuario_id,))
        usuario = cur.fetchone()
        usuario_email = usuario['email'] if usuario and usuario['email'] else f'user_{usuario_id}'
        
        # Eliminar todos los datos del usuario
        cur.execute('DELETE FROM diario_paginas WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM habitos_calendario WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM push_subscriptions WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM habitos_config WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM jardin_usuario WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM metas WHERE usuario_email = %s', (usuario_email,))
        cur.execute('DELETE FROM diario_portada WHERE usuario_email = %s', (usuario_email,))
        cur.execute('DELETE FROM vision_board WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM collage_elementos WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM poder_datos WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM seccion_datos WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM voz_grabaciones WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM afirmaciones_personales WHERE usuario_id = %s', (usuario_id,))
        cur.execute('DELETE FROM cartas_reveladas WHERE usuario_id = %s', (usuario_id,))
        
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({'success': True}), 200
        
    except Exception as e:
        print(f'Error eliminar datos: {e}')
        return jsonify({'error': str(e)}), 500

# ===== DIARIO EN LA NUBE =====
# Cada página del diario se guarda tal como la arma la app (texto, ánimo, gratitudes...).
# Al borrar una página se vacía su contenido y queda marcada, para que también
# desaparezca de los otros dispositivos de la usuaria.
DIARIO_MAX_PAGINA = 600 * 1024   # tamaño máximo de una página (bytes, con hasta 2 fotos)
DIARIO_MAX_PAGINAS = 5000        # páginas por usuaria

def _id_pagina_valido(pid):
    return isinstance(pid, str) and 1 <= len(pid) <= 40 and re.fullmatch(r'[A-Za-z0-9_-]+', pid) is not None

@app.route('/api/diario/paginas', methods=['GET'])
def diario_listar():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("""
            SELECT pagina_id, datos, borrada
            FROM diario_paginas
            WHERE usuario_id = %s
            ORDER BY actualizado DESC
        """, (session['usuario_id'],))
        filas = cur.fetchall()
        cur.close()
        conn.close()
        return jsonify({
            'usuario_id': session['usuario_id'],
            'paginas': [f['datos'] for f in filas if not f['borrada'] and f['datos']],
            'borradas': [f['pagina_id'] for f in filas if f['borrada']]
        }), 200
    except Exception as e:
        print(f'Error listar diario: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/diario/paginas', methods=['PUT'])
def diario_guardar():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        pagina = request.get_json(silent=True)
        if not isinstance(pagina, dict):
            return jsonify({'error': 'Página inválida'}), 400
        pid = str(pagina.get('id', ''))
        if not _id_pagina_valido(pid) or not isinstance(pagina.get('texto'), str):
            return jsonify({'error': 'Página inválida'}), 400
        pagina['id'] = pid
        if len(json.dumps(pagina)) > DIARIO_MAX_PAGINA:
            return jsonify({'error': 'La página es demasiado grande'}), 413
        
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT COUNT(*) FROM diario_paginas WHERE usuario_id = %s', (session['usuario_id'],))
        if cur.fetchone()[0] >= DIARIO_MAX_PAGINAS:
            cur.close()
            conn.close()
            return jsonify({'error': 'Llegaste al máximo de páginas'}), 400
        # Una página ya borrada no se vuelve a crear (evita que "reviva" desde otro dispositivo)
        cur.execute("""
            INSERT INTO diario_paginas (usuario_id, pagina_id, datos, borrada, actualizado)
            VALUES (%s, %s, %s, FALSE, NOW())
            ON CONFLICT (usuario_id, pagina_id) DO UPDATE
            SET datos = EXCLUDED.datos, actualizado = NOW()
            WHERE diario_paginas.borrada = FALSE
        """, (session['usuario_id'], pid, Json(pagina)))
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f'Error guardar diario: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/diario/paginas/<pagina_id>', methods=['DELETE'])
def diario_borrar(pagina_id):
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        if not _id_pagina_valido(pagina_id):
            return jsonify({'error': 'Página inválida'}), 400
        conn = get_db()
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO diario_paginas (usuario_id, pagina_id, datos, borrada, actualizado)
            VALUES (%s, %s, NULL, TRUE, NOW())
            ON CONFLICT (usuario_id, pagina_id) DO UPDATE
            SET datos = NULL, borrada = TRUE, actualizado = NOW()
        """, (session['usuario_id'], pagina_id))
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f'Error borrar diario: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

CATEGORIAS_META = {'salud', 'belleza', 'desarrollo', 'trabajo', 'relaciones', 'hobbies', 'dinero', 'espiritu'}

def _limpiar_pasos(pasos):
    """lista de pasos pequeños: [{'t': texto, 'hecho': bool}], máximo 10"""
    limpios = []
    for p in (pasos if isinstance(pasos, list) else [])[:10]:
        if isinstance(p, dict):
            t = str(p.get('t', '')).strip()[:140]
            if t:
                limpios.append({'t': t, 'hecho': bool(p.get('hecho'))})
    return limpios

def _fecha_o_nada(valor):
    valor = (valor or '').strip() if isinstance(valor, str) else ''
    return valor if re.fullmatch(r'\d{4}-\d{2}-\d{2}', valor) else None

def _meta_json(m):
    if not m:
        return m
    m = dict(m)
    for k in ('fecha_limite', 'fecha_creacion', 'fecha_logro'):
        if m.get(k) is not None:
            m[k] = m[k].isoformat()
    return m

COLUMNAS_META = 'id, titulo, descripcion, categoria, fecha_limite, completada, fecha_creacion, pasos, fecha_logro'

# ---------- portada de Mi diario (nombre, color, flor, stickers) ----------
@app.route('/api/diario/portada', methods=['GET', 'PUT'])
def diario_portada():
    if 'usuario_id' not in session:
        return jsonify({'error': 'No autenticado'}), 401
    email = get_user_email_from_session()
    if not email:
        return jsonify({'error': 'No autenticado'}), 401
    try:
        conn = get_db(); cur = conn.cursor()
        if request.method == 'GET':
            cur.execute('SELECT datos FROM diario_portada WHERE usuario_email=%s', (email,))
            f = cur.fetchone(); cur.close(); conn.close()
            try:
                return jsonify(json.loads(f[0]) if f and f[0] else {}), 200
            except Exception:
                return jsonify({}), 200
        crudo = request.get_data(as_text=True) or '{}'
        if len(crudo) > 400000:
            cur.close(); conn.close()
            return jsonify({'error': 'La portada pesa mucho. Prueba con una foto más pequeña.'}), 413
        datos = json.loads(crudo)
        if not isinstance(datos, dict):
            raise ValueError('formato')
        cur.execute('''INSERT INTO diario_portada (usuario_email, datos, actualizado) VALUES (%s, %s, NOW())
                       ON CONFLICT (usuario_email) DO UPDATE SET datos=EXCLUDED.datos, actualizado=NOW()''',
                    (email, json.dumps(datos)))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': True}), 200
    except Exception as e:
        print(f'Error portada diario: {e}')
        return jsonify({'error': 'No se pudo guardar'}), 500

@app.route('/api/metas', methods=['POST'])
def crear_meta():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        usuario_email = get_user_email_from_session()
        if not usuario_email:
            return jsonify({'error': 'No autenticado'}), 401
        data = request.get_json(silent=True) or {}
        titulo = str(data.get('titulo') or '').strip()[:200]
        if not titulo:
            return jsonify({'error': 'Escribe qué quieres lograr'}), 400
        descripcion = str(data.get('descripcion') or '').strip()[:1000]
        categoria = data.get('categoria') if data.get('categoria') in CATEGORIAS_META else 'desarrollo'
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(f'''
            INSERT INTO metas (usuario_email, titulo, descripcion, categoria, fecha_limite, pasos)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING {COLUMNAS_META}
        ''', (usuario_email, titulo, descripcion, categoria, _fecha_o_nada(data.get('fecha_limite')),
              json.dumps(_limpiar_pasos(data.get('pasos')))))
        meta = cur.fetchone()
        conn.commit()
        cur.close(); conn.close()
        return jsonify(_meta_json(meta)), 201
    except Exception as e:
        print(f'Error crear meta: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/metas', methods=['GET'])
def obtener_metas():
    try:
        if 'usuario_id' not in session:
            return jsonify([]), 200
        usuario_email = get_user_email_from_session()
        if not usuario_email:
            return jsonify([]), 200
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(f'''
            SELECT {COLUMNAS_META}
            FROM metas
            WHERE usuario_email = %s
            ORDER BY completada ASC, fecha_logro DESC NULLS LAST, fecha_limite ASC NULLS LAST, id DESC
        ''', (usuario_email,))
        metas = cur.fetchall()
        cur.close(); conn.close()
        return jsonify([_meta_json(m) for m in metas]), 200
    except Exception as e:
        print(f'Error obtener metas: {e}')
        return jsonify([]), 200

@app.route('/api/metas/<int:meta_id>', methods=['PUT'])
def actualizar_meta(meta_id):
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        usuario_email = get_user_email_from_session()
        if not usuario_email:
            return jsonify({'error': 'No autenticado'}), 401
        data = request.get_json(silent=True) or {}
        cambios, valores = [], []
        if 'titulo' in data:
            titulo = str(data.get('titulo') or '').strip()[:200]
            if not titulo:
                return jsonify({'error': 'Escribe qué quieres lograr'}), 400
            cambios.append('titulo = %s'); valores.append(titulo)
        if 'descripcion' in data:
            cambios.append('descripcion = %s'); valores.append(str(data.get('descripcion') or '').strip()[:1000])
        if 'categoria' in data and data.get('categoria') in CATEGORIAS_META:
            cambios.append('categoria = %s'); valores.append(data['categoria'])
        if 'fecha_limite' in data:
            cambios.append('fecha_limite = %s'); valores.append(_fecha_o_nada(data.get('fecha_limite')))
        if 'pasos' in data:
            cambios.append('pasos = %s'); valores.append(json.dumps(_limpiar_pasos(data.get('pasos'))))
        if 'completada' in data:
            hecha = bool(data.get('completada'))
            cambios.append('completada = %s'); valores.append(hecha)
            cambios.append('fecha_logro = ' + ('NOW()' if hecha else 'NULL'))
        if not cambios:
            return jsonify({'error': 'Nada que cambiar'}), 400
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(f'''UPDATE metas SET {', '.join(cambios)}
                       WHERE id = %s AND usuario_email = %s RETURNING {COLUMNAS_META}''',
                    (*valores, meta_id, usuario_email))
        meta = cur.fetchone()
        conn.commit()
        cur.close(); conn.close()
        if not meta:
            return jsonify({'error': 'No encontrada'}), 404
        return jsonify(_meta_json(meta)), 200
    except Exception as e:
        print(f'Error actualizar meta: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/metas/<int:meta_id>', methods=['DELETE'])
def borrar_meta(meta_id):
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        usuario_email = get_user_email_from_session()
        if not usuario_email:
            return jsonify({'error': 'No autenticado'}), 401
        conn = get_db()
        cur = conn.cursor()
        cur.execute('DELETE FROM metas WHERE id = %s AND usuario_email = %s', (meta_id, usuario_email))
        conn.commit()
        cur.close(); conn.close()
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f'Error borrar meta: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/vision-board', methods=['POST'])
def guardar_vision_board():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401

        no_premium = respuesta_si_no_es_premium()
        if no_premium:
            return no_premium
            
        data = request.get_json()
        html_content = data.get('html_content', '')
        
        conn = get_db()
        cur = conn.cursor()
        
        # Guardar vision board con usuario_id de la sesión
        cur.execute('''
            INSERT INTO vision_board (usuario_id, html_content, updated_at)
            VALUES (%s, %s, NOW())
            ON CONFLICT ON CONSTRAINT unique_usuario_vision DO UPDATE
            SET html_content = EXCLUDED.html_content,
                updated_at = NOW()
        ''', (session['usuario_id'], html_content))
        
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({'success': True}), 200
        
    except Exception as e:
        print(f'Error guardar vision board: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/vision-board', methods=['GET'])
def obtener_vision_board():
    try:
        usuario_id = session.get('usuario_id')
        if not usuario_id:
            return jsonify(None), 200

        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            SELECT html_content, updated_at
            FROM vision_board
            WHERE usuario_id = %s
        ''', (usuario_id,))
        
        vision_board = cur.fetchone()
        cur.close()
        conn.close()
        if vision_board and vision_board.get('updated_at'):
            vision_board = dict(vision_board); vision_board['updated_at'] = vision_board['updated_at'].isoformat()
        return jsonify(vision_board), 200
        
    except Exception as e:
        print(f'Error obtener vision board: {e}')
        return jsonify(None), 200

@app.route('/api/collage', methods=['POST'])
def guardar_collage():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401

        no_premium = respuesta_si_no_es_premium()
        if no_premium:
            return no_premium
            
        data = request.get_json()
        html_content = data.get('html_content', '')
        
        conn = get_db()
        cur = conn.cursor()
        
        # Guardar collage con usuario_id de la sesión
        cur.execute('''
            INSERT INTO collage_elementos (usuario_id, html_content, updated_at)
            VALUES (%s, %s, NOW())
            ON CONFLICT ON CONSTRAINT unique_usuario_collage DO UPDATE
            SET html_content = EXCLUDED.html_content,
                updated_at = NOW()
        ''', (session['usuario_id'], html_content))
        
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({'success': True}), 200
        
    except Exception as e:
        print(f'Error guardar collage: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/collage', methods=['GET'])
def obtener_collage():
    try:
        usuario_id = session.get('usuario_id')
        if not usuario_id:
            return jsonify(None), 200

        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            SELECT html_content, updated_at
            FROM collage_elementos
            WHERE usuario_id = %s
        ''', (usuario_id,))
        
        collage = cur.fetchone()
        cur.close()
        conn.close()
        
        return jsonify(collage), 200
        
    except Exception as e:
        print(f'Error obtener collage: {e}')
        return jsonify(None), 200

# ===== EMPODERAMIENTO (reto del día, voz, límites, frasco de valentía) =====
PODER_MAX = 400 * 1024

@app.route('/api/poder', methods=['GET'])
def obtener_poder():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify(None), 200
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT datos FROM poder_datos WHERE usuario_id = %s', (usuario_id,))
        fila = cur.fetchone(); cur.close(); conn.close()
        return jsonify(fila[0] if fila else None), 200
    except Exception as e:
        print(f'Error obtener poder: {e}')
        return jsonify(None), 200

@app.route('/api/poder', methods=['PUT'])
def guardar_poder():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict) or datos.get('v') != 1:
        return jsonify({'error': 'Datos no válidos'}), 400
    texto = json.dumps(datos, ensure_ascii=False)
    if len(texto.encode('utf-8')) > PODER_MAX:
        return jsonify({'error': 'Demasiado grande'}), 413
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('''INSERT INTO poder_datos (usuario_id, datos, updated_at) VALUES (%s, %s::jsonb, NOW())
                       ON CONFLICT (usuario_id) DO UPDATE SET datos = EXCLUDED.datos, updated_at = NOW()''', (usuario_id, texto))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f'Error guardar poder: {e}')
        return jsonify({'error': 'No se pudo guardar'}), 500

# ===== MI VOZ (grabaciones de la usuaria con su propia voz) =====
VOZ_MAX_BYTES = 1024 * 1024      # ~2 minutos de audio comprimido
VOZ_MAX_GRABACIONES = 30
VOZ_TIPOS = ('audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/aac', 'audio/x-m4a')

def _clave_voz(c):
    return isinstance(c, str) and re.fullmatch(r'[a-z0-9_-]{1,40}', c) is not None

@app.route('/api/voz', methods=['GET'])
def lista_voz():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify([]), 200
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT clave, titulo, duracion, EXTRACT(EPOCH FROM updated_at)::bigint FROM voz_grabaciones WHERE usuario_id = %s ORDER BY updated_at', (usuario_id,))
        filas = cur.fetchall(); cur.close(); conn.close()
        return jsonify([{'clave': c, 'titulo': t or '', 'dur': d or 0, 'act': a} for c, t, d, a in filas]), 200
    except Exception as e:
        print(f'Error lista voz: {e}')
        return jsonify([]), 200

@app.route('/api/voz/<clave>', methods=['GET'])
def obtener_voz(clave):
    usuario_id = session.get('usuario_id')
    if not usuario_id or not _clave_voz(clave):
        return jsonify({'error': 'No encontrado'}), 404
    conn = get_db(); cur = conn.cursor()
    cur.execute('SELECT mime, audio FROM voz_grabaciones WHERE usuario_id = %s AND clave = %s', (usuario_id, clave))
    fila = cur.fetchone(); cur.close(); conn.close()
    if not fila:
        return jsonify({'error': 'No encontrado'}), 404
    return Response(bytes(fila[1]), mimetype=fila[0], headers={'Cache-Control': 'private, max-age=0'})

@app.route('/api/voz/<clave>', methods=['PUT'])
def guardar_voz(clave):
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    if not _clave_voz(clave):
        return jsonify({'error': 'Clave no válida'}), 400
    mime = (request.content_type or '').split(';')[0].strip().lower()
    if mime not in VOZ_TIPOS:
        return jsonify({'error': 'Formato no válido'}), 400
    audio = request.get_data(cache=False)
    if not audio or len(audio) > VOZ_MAX_BYTES:
        return jsonify({'error': 'La grabación es muy larga'}), 413
    from urllib.parse import unquote
    titulo = unquote(request.headers.get('X-Titulo', ''))[:80]
    try:
        dur = max(0.0, min(600.0, float(request.headers.get('X-Duracion', '0'))))
    except ValueError:
        dur = 0.0
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT COUNT(*) FROM voz_grabaciones WHERE usuario_id = %s AND clave <> %s', (usuario_id, clave))
        if cur.fetchone()[0] >= VOZ_MAX_GRABACIONES:
            cur.close(); conn.close()
            return jsonify({'error': 'Ya tienes muchas grabaciones. Borra alguna para grabar otra.'}), 409
        cur.execute('''INSERT INTO voz_grabaciones (usuario_id, clave, titulo, mime, duracion, audio, updated_at)
                       VALUES (%s, %s, %s, %s, %s, %s, NOW())
                       ON CONFLICT (usuario_id, clave) DO UPDATE SET titulo = EXCLUDED.titulo, mime = EXCLUDED.mime,
                       duracion = EXCLUDED.duracion, audio = EXCLUDED.audio, updated_at = NOW()''',
                    (usuario_id, clave, titulo, mime, dur, psycopg2.Binary(audio)))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f'Error guardar voz: {e}')
        return jsonify({'error': 'No se pudo guardar'}), 500

@app.route('/api/voz/<clave>', methods=['DELETE'])
def borrar_voz(clave):
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    if not _clave_voz(clave):
        return jsonify({'error': 'Clave no válida'}), 400
    conn = get_db(); cur = conn.cursor()
    cur.execute('DELETE FROM voz_grabaciones WHERE usuario_id = %s AND clave = %s', (usuario_id, clave))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'success': True}), 200

# ===== DATOS DE SECCIONES (autoestima y las que vengan): un JSON por usuaria y sección =====
SECCIONES_DATOS = ('autoestima', 'amorpropio', 'afirmaciones', 'perfil', 'reto21', 'reglas', 'ritual', 'librero')
import re as _re_sec
def _seccion_valida(clave):
    # las notas y fotos de los hábitos se guardan un mes por clave: habd-2026-12
    return clave in SECCIONES_DATOS or bool(_re_sec.fullmatch(r'habd-\d{4}-\d{2}', clave or ''))
def _seccion_limite(clave):
    return 2 * 1024 * 1024 if clave.startswith('habd-') else 300 * 1024

@app.route('/api/seccion/<clave>', methods=['GET'])
def obtener_seccion(clave):
    usuario_id = session.get('usuario_id')
    if not usuario_id or not _seccion_valida(clave):
        return jsonify(None), 200
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT datos FROM seccion_datos WHERE usuario_id = %s AND clave = %s', (usuario_id, clave))
        fila = cur.fetchone(); cur.close(); conn.close()
        return jsonify(fila[0] if fila else None), 200
    except Exception as e:
        print(f'Error obtener sección: {e}')
        return jsonify(None), 200

@app.route('/api/seccion/<clave>', methods=['PUT'])
def guardar_seccion(clave):
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    if not _seccion_valida(clave):
        return jsonify({'error': 'Sección no válida'}), 400
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return jsonify({'error': 'Datos no válidos'}), 400
    texto = json.dumps(datos, ensure_ascii=False)
    if len(texto.encode('utf-8')) > _seccion_limite(clave):
        return jsonify({'error': 'Demasiado grande'}), 413
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('''INSERT INTO seccion_datos (usuario_id, clave, datos, updated_at) VALUES (%s, %s, %s::jsonb, NOW())
                       ON CONFLICT (usuario_id, clave) DO UPDATE SET datos = EXCLUDED.datos, updated_at = NOW()''', (usuario_id, clave, texto))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f'Error guardar sección: {e}')
        return jsonify({'error': 'No se pudo guardar'}), 500

# ===== MI PROGRESO: un resumen de todo lo que la usuaria ha hecho en la app =====
@app.route('/api/progreso', methods=['GET'])
def obtener_progreso():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        r = {}
        cur.execute('SELECT nombre, email, fecha_registro FROM usuarios WHERE id = %s', (usuario_id,))
        u = cur.fetchone() or {}
        r['desde'] = u['fecha_registro'].strftime('%Y-%m-%d') if u.get('fecha_registro') else None
        cur.execute('SELECT puntos, registro FROM jardin_usuario WHERE usuario_id = %s', (usuario_id,))
        j = cur.fetchone() or {}
        reg = j.get('registro') or {}
        r['gotas'] = j.get('puntos') or 0
        r['dias'] = {f: sum(v.values()) if isinstance(v, dict) else 1 for f, v in reg.items()}
        r['metas'] = {'total': 0, 'logradas': 0, 'pasos': 0}
        if u.get('email'):
            cur.execute("SELECT COUNT(*) AS t, COUNT(*) FILTER (WHERE completada) AS l, COALESCE(SUM((SELECT COUNT(*) FROM jsonb_array_elements(COALESCE(pasos, '[]'::jsonb)) x WHERE (x->>'hecho')::boolean)),0) AS p FROM metas WHERE usuario_email = %s", (u['email'],))
            m = cur.fetchone(); r['metas'] = {'total': m['t'], 'logradas': m['l'], 'pasos': int(m['p'])}
        cur.execute('SELECT COUNT(*) AS n FROM diario_paginas WHERE usuario_id = %s AND NOT borrada', (usuario_id,))
        r['diario'] = cur.fetchone()['n']
        cur.execute("SELECT fecha::text AS f, jsonb_array_length(COALESCE(habitos_completados, '[]'::jsonb)) AS n FROM habitos_calendario WHERE usuario_id = %s AND fecha > CURRENT_DATE - 400", (usuario_id,))
        r['habitos'] = {x['f']: x['n'] for x in cur.fetchall() if x['n']}
        cur.execute('SELECT COUNT(*) AS n FROM cartas_reveladas WHERE usuario_id = %s', (usuario_id,))
        r['cartas_poder'] = cur.fetchone()['n']
        cur.execute('SELECT datos FROM poder_datos WHERE usuario_id = %s', (usuario_id,))
        pd = (cur.fetchone() or {}).get('datos') or {}
        logros = pd.get('logros') or []
        r['poder'] = {'logros': len(logros), 'retos': sum(1 for l in logros if l.get('tipo') == 'reto')}
        cur.execute('SELECT clave, datos FROM seccion_datos WHERE usuario_id = %s', (usuario_id,))
        s = {x['clave']: (x['datos'] or {}) for x in cur.fetchall()}
        ae, ap, af = s.get('autoestima', {}), s.get('amorpropio', {}), s.get('afirmaciones', {})
        r['animo'] = ae.get('animo') or {}
        r['autoestima'] = {'voz': len(ae.get('voz') or []), 'pruebas': len(ae.get('pruebas') or []), 'ejercicios': sum(1 for v in (ae.get('ejercicios') or {}).values() if isinstance(v, dict) and v.get('hecho'))}
        r['amor'] = {'mimos': sum(len(v) for v in (ap.get('mimos') or {}).values() if isinstance(v, list)), 'cartas': len(ap.get('cartas') or []), 'celebro': len(ap.get('celebro') or [])}
        r['afirmaciones'] = {'dias': len(af.get('dichas') or {}), 'favs': len(af.get('favs') or []), 'mias': len(af.get('mias') or [])}
        cur.close(); conn.close()
        return jsonify(r), 200
    except Exception as e:
        print(f'Error progreso: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/afirmaciones', methods=['POST'])
def guardar_afirmacion():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        
        data = request.get_json()
        texto = data.get('texto')
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            INSERT INTO afirmaciones_personales (usuario_id, texto)
            VALUES (%s, %s)
            RETURNING id, texto, created_at
        ''', (session['usuario_id'], texto))
        
        afirmacion = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify(afirmacion), 201
        
    except Exception as e:
        print(f'Error guardar afirmación: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/afirmaciones', methods=['GET'])
def obtener_afirmaciones():
    try:
        if 'usuario_id' not in session:
            return jsonify([]), 200
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            SELECT id, texto, created_at
            FROM afirmaciones_personales
            WHERE usuario_id = %s
            ORDER BY created_at DESC
        ''', (session['usuario_id'],))
        
        afirmaciones = cur.fetchall()
        cur.close()
        conn.close()
        
        return jsonify(afirmaciones), 200
        
    except Exception as e:
        print(f'Error obtener afirmaciones: {e}')
        return jsonify([]), 200

@app.route('/api/cartas/revelar', methods=['POST'])
def revelar_carta():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        
        data = request.get_json()
        carta_numero = data.get('carta_numero')
        
        conn = get_db()
        cur = conn.cursor()
        
        cur.execute('''
            INSERT INTO cartas_reveladas (usuario_id, carta_numero)
            VALUES (%s, %s)
            ON CONFLICT (usuario_id, carta_numero) DO NOTHING
        ''', (session['usuario_id'], carta_numero))
        
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({'success': True}), 200
        
    except Exception as e:
        print(f'Error revelar carta: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/cartas/reveladas', methods=['GET'])
def obtener_cartas_reveladas():
    try:
        if 'usuario_id' not in session:
            return jsonify([]), 200
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            SELECT carta_numero, fecha_revelada
            FROM cartas_reveladas
            WHERE usuario_id = %s
            ORDER BY fecha_revelada DESC
        ''', (session['usuario_id'],))
        
        cartas = cur.fetchall()
        cur.close()
        conn.close()
        
        return jsonify(cartas), 200
        
    except Exception as e:
        print(f'Error obtener cartas reveladas: {e}')
        return jsonify([]), 200

# ===== PREMIUM: se comprueba en el servidor, no solo en la pantalla =====
def _emails_premium_gratis():
    """Emails con Premium sin pagar (la dueña, pruebas). Variable PREMIUM_EMAILS, separados por coma."""
    lista = {e.strip().lower() for e in (os.environ.get('PREMIUM_EMAILS') or os.environ.get('PREMIUN_EMAILS') or '').split(',') if e.strip()}
    lista.add(ADMIN_EMAIL.lower())   # la dueña siempre entra a todo
    return lista

# Mientras la app se prepara, todo está abierto para todas (sin candados ni pagos).
# Para activar las suscripciones al lanzar: en Render poner PREMIUM_ACTIVO = 1
TODO_ABIERTO = os.environ.get('PREMIUM_ACTIVO', '0').strip() != '1'

def usuario_es_premium(usuario_id, email=None):
    if TODO_ABIERTO:
        return True
    if email and email.strip().lower() in _emails_premium_gratis():
        return True
    if not usuario_id:
        return False
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT 1 FROM premium_usuarios WHERE usuario_id = %s AND estado = 'activo'", (usuario_id,))
        fila = cur.fetchone()
        cur.close()
        conn.close()
        return fila is not None
    except Exception as e:
        print(f'Error comprobando premium: {e}')
        return False

def respuesta_si_no_es_premium():
    """Devuelve la respuesta 403 si la usuaria de esta sesión no es Premium; None si lo es."""
    if usuario_es_premium(session.get('usuario_id'), get_user_email_from_session()):
        return None
    return jsonify({'error': 'Esta función es parte de Nació la Reina Premium', 'premium_requerido': True}), 403

@app.route('/api/premium/status', methods=['GET'])
def verificar_premium():
    if TODO_ABIERTO:
        return jsonify({'premium': True, 'abierto': True}), 200
    try:
        usuario_id = None
        email_param = request.args.get('email', '').strip().lower()
        
        if 'usuario_id' in session:
            usuario_id = session['usuario_id']
            print(f'🔍 Premium check por sesión, usuario_id: {usuario_id}')
        elif email_param:
            conn = get_db()
            cur = conn.cursor(cursor_factory=RealDictCursor)
            cur.execute('SELECT id FROM usuarios WHERE LOWER(email) = %s', (email_param,))
            user = cur.fetchone()
            cur.close()
            conn.close()
            if user:
                usuario_id = user['id']
                print(f'🔍 Premium check por email {email_param}, usuario_id: {usuario_id}')
        
        if not usuario_id:
            print(f'⚠️ Premium check: No hay usuario identificado')
            return jsonify({'premium': bool(email_param and email_param in _emails_premium_gratis())}), 200
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            SELECT estado, plan, fecha_inicio, fecha_fin 
            FROM premium_usuarios 
            WHERE usuario_id = %s AND estado = 'activo'
        ''', (usuario_id,))
        
        premium = cur.fetchone()
        cur.close()
        conn.close()
        
        email_actual = (get_user_email_from_session() or email_param or '').strip().lower()
        es_premium = premium is not None or bool(email_actual and email_actual in _emails_premium_gratis())
        print(f'✅ Usuario {usuario_id} es Premium: {es_premium}')
        
        return jsonify({
            'premium': es_premium,
            'detalles': premium if premium else None
        }), 200
        
    except Exception as e:
        print(f'Error verificar premium: {e}')
        return jsonify({'premium': False}), 200

# Planes de Aurora Premium. Los precios los fija el servidor (en centavos de dólar).
PLANES_PREMIUM = {
    'mensual': {'monto': 999, 'intervalo': 'month', 'descripcion': 'Suscripción mensual a Nació la Reina Premium - Tu Guía de Empoderamiento'},
    'anual': {'monto': 9999, 'intervalo': 'year', 'descripcion': 'Suscripción anual a Nació la Reina Premium - Tu Guía de Empoderamiento'},
}
DIAS_PRUEBA_GRATIS = 7   # solo la primera vez que alguien se suscribe

@app.route('/api/premium/checkout', methods=['POST'])
def crear_checkout():
    if TODO_ABIERTO:
        return jsonify({'error': 'Las suscripciones todavía no están disponibles'}), 400
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        
        if not stripe.api_key:
            return jsonify({'error': 'Stripe no configurado'}), 500
        
        datos = request.get_json(silent=True) or {}
        plan = datos.get('plan') or 'mensual'
        if plan not in PLANES_PREMIUM:
            return jsonify({'error': 'Plan no válido'}), 400
        info = PLANES_PREMIUM[plan]
        
        # A donde vuelve la usuaria despues de pagar
        base_url = APP_URL or request.host_url.rstrip('/')
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('SELECT stripe_customer_id, stripe_subscription_id, estado FROM premium_usuarios WHERE usuario_id = %s', 
                   (session['usuario_id'],))
        existing = cur.fetchone()
        cur.close()
        conn.close()
        
        if existing and existing['estado'] == 'activo':
            return jsonify({'error': 'Ya tienes Nació la Reina Premium activo'}), 400
        
        customer_id = existing['stripe_customer_id'] if existing else None
        # La prueba gratis es solo para quien nunca ha tenido una suscripción
        con_prueba = not (existing and existing['stripe_subscription_id'])
        
        if not customer_id:
            customer = stripe.Customer.create(
                metadata={'usuario_id': session['usuario_id']}
            )
            customer_id = customer.id
        
        extra = {}
        if con_prueba:
            extra['subscription_data'] = {'trial_period_days': DIAS_PRUEBA_GRATIS}
        
        checkout_session = stripe.checkout.Session.create(
            customer=customer_id,
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'product_data': {
                        'name': 'Nació la Reina Premium',
                        'description': info['descripcion']
                    },
                    'unit_amount': info['monto'],
                    'recurring': {
                        'interval': info['intervalo']
                    }
                },
                'quantity': 1,
            }],
            mode='subscription',
            success_url=f'{base_url}/app?premium=success',
            cancel_url=f'{base_url}/app?premium=cancelled',
            metadata={'usuario_id': session['usuario_id'], 'plan': plan},
            **extra
        )
        
        return jsonify({'url': checkout_session.url, 'plan': plan, 'prueba_gratis': con_prueba}), 200
        
    except Exception as e:
        print(f'Error checkout: {e}')
        return jsonify({'error': 'No se pudo iniciar el pago'}), 500

@app.route('/api/premium/webhook', methods=['POST'])
def stripe_webhook():
    try:
        payload = request.get_data()
        sig_header = request.headers.get('Stripe-Signature')
        
        event = stripe.Webhook.construct_event(
            payload, sig_header, os.environ.get('STRIPE_WEBHOOK_SECRET', '')
        )
        
        conn = get_db()
        cur = conn.cursor()
        
        if event['type'] in ('checkout.session.completed', 'checkout.session.async_payment_succeeded') and (event['data']['object'].get('metadata') or {}).get('tienda_pedido'):
            # Compra en la tienda: se confirma aquí, y recién entonces se crea el enlace de descarga
            tienda_confirmar_pago(cur, event['data']['object'])

        elif event['type'] in ('checkout.session.completed', 'checkout.session.async_payment_succeeded') and (event['data']['object'].get('metadata') or {}).get('carta'):
            # Carta de regalo pagada
            cartas_confirmar(cur, event['data']['object'])

        elif event['type'] == 'checkout.session.completed':
            session_data = event['data']['object']
            metadata = session_data.get('metadata', {})
            
            # Pago de Premium
            if 'usuario_id' in metadata:
                usuario_id = metadata['usuario_id']
                customer_id = session_data.get('customer')
                subscription_id = session_data.get('subscription')
                print(f'💎 Pago Premium recibido - usuario_id: {usuario_id}')
                
                plan = metadata.get('plan') if metadata.get('plan') in PLANES_PREMIUM else 'mensual'
                cur.execute('''
                    INSERT INTO premium_usuarios (usuario_id, stripe_customer_id, stripe_subscription_id, estado, plan)
                    VALUES (%s, %s, %s, 'activo', %s)
                    ON CONFLICT (usuario_id) 
                    DO UPDATE SET 
                        stripe_customer_id = EXCLUDED.stripe_customer_id,
                        stripe_subscription_id = EXCLUDED.stripe_subscription_id,
                        estado = 'activo',
                        plan = EXCLUDED.plan,
                        fecha_inicio = CURRENT_TIMESTAMP,
                        fecha_fin = NULL
                ''', (usuario_id, customer_id, subscription_id, plan))
                print(f'✅ Usuario {usuario_id} activado como Premium')
            
        elif event['type'] == 'invoice.paid':
            afi_registrar_cobro(cur, event['data']['object'])

        elif event['type'] == 'charge.refunded':
            afi_anular_por_reembolso(cur, event['data']['object'])
            tienda_anular_reembolso(cur, event['data']['object'])

        elif event['type'] == 'customer.subscription.deleted':
            subscription = event['data']['object']
            cur.execute('''
                UPDATE premium_usuarios 
                SET estado = 'cancelado', fecha_fin = CURRENT_TIMESTAMP
                WHERE stripe_subscription_id = %s
            ''', (subscription['id'],))
        
        elif event['type'] == 'customer.subscription.updated':
            # Stripe avisa cuando la prueba termina, el cobro falla o la suscripción se reactiva
            subscription = event['data']['object']
            estado_stripe = subscription.get('status')
            if estado_stripe in ('active', 'trialing'):
                fin = subscription.get('cancel_at') if subscription.get('cancel_at_period_end') or subscription.get('cancel_at') else None
                cur.execute('''
                    UPDATE premium_usuarios SET estado = 'activo', fecha_fin = CASE WHEN %s::bigint IS NULL THEN NULL ELSE to_timestamp(%s::bigint) END
                    WHERE stripe_subscription_id = %s
                ''', (fin, fin, subscription['id']))
            elif estado_stripe in ('unpaid', 'canceled', 'incomplete_expired'):
                cur.execute('''
                    UPDATE premium_usuarios SET estado = 'cancelado', fecha_fin = CURRENT_TIMESTAMP
                    WHERE stripe_subscription_id = %s
                ''', (subscription['id'],))
        
        conn.commit()
        cur.close()
        conn.close()
        afi_pagar_vencidas()   # aprovecha cada aviso de Stripe para pagar comisiones vencidas
        
        return jsonify({'success': True}), 200
        
    except Exception as e:
        print(f'Error webhook: {e}')
        return jsonify({'error': str(e)}), 400

@app.route('/api/premium/cancel', methods=['POST'])
def cancelar_premium():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            SELECT stripe_subscription_id 
            FROM premium_usuarios 
            WHERE usuario_id = %s AND estado = 'activo'
        ''', (session['usuario_id'],))
        
        premium = cur.fetchone()
        
        if premium and premium['stripe_subscription_id']:
            # Se cancela al final del período ya pagado (o de la prueba): sigue siendo Premium hasta ese día
            # y no se le vuelve a cobrar. Cuando llega la fecha, Stripe avisa (customer.subscription.deleted)
            # y ahí se marca como cancelado.
            sub = stripe.Subscription.modify(premium['stripe_subscription_id'], cancel_at_period_end=True)
            fin = sub.get('cancel_at') or sub.get('current_period_end')
            if fin:
                cur.execute('UPDATE premium_usuarios SET fecha_fin = to_timestamp(%s) WHERE usuario_id = %s AND estado = %s',
                            (fin, session['usuario_id'], 'activo'))
            conn.commit()
        
        cur.close()
        conn.close()
        
        return jsonify({'success': True}), 200
        
    except Exception as e:
        print(f'Error cancelar: {e}')
        return jsonify({'error': str(e)}), 500

# ===== AI COACH PREMIUM =====
RESPUESTAS_COACH = {
    'autoestima': [
        "La autoestima se construye día a día con pequeñas acciones de amor propio. Empieza por reconocer 3 cosas que te gustan de ti cada mañana. No tienen que ser logros grandes - puede ser tu sonrisa, tu perseverancia, o cómo cuidas a los demás. 💜",
        "Recuerda: tu valor no depende de lo que otros piensen. Eres valiosa por el simple hecho de existir. Practica hablarte como le hablarías a tu mejor amiga - con compasión y cariño.",
        "Un ejercicio poderoso: escribe una carta de amor a ti misma. Menciona todo lo que admiras de ti, tus fortalezas, y las dificultades que has superado. Léela cuando necesites recordar quién eres realmente. ✨"
    ],
    'mindfulness': [
        "Aquí tienes un ejercicio de 5 minutos: Siéntate cómoda, cierra los ojos y respira profundo 3 veces. Inhala contando hasta 4, sostén 4 segundos, exhala contando hasta 6. Imagina que con cada exhalación sueltas preocupaciones. 🧘‍♀️",
        "El mindfulness es estar presente. Ahora mismo, nota 5 cosas que puedes ver, 4 que puedes tocar, 3 que puedes oír, 2 que puedes oler, y 1 que puedes saborear. Esta técnica de anclaje te trae al momento presente.",
        "Prueba la meditación del 'escaneo corporal': Acuéstate y mentalmente recorre tu cuerpo desde los pies hasta la cabeza, notando sensaciones sin juzgar. Esto te ayuda a reconectar contigo misma. 💫"
    ],
    'motivacion': [
        "¡Hoy es un nuevo día lleno de posibilidades! Recuerda: no necesitas sentirte motivada para actuar - a veces la motivación viene DESPUÉS de dar el primer paso. ¿Cuál es UNA pequeña acción que puedes hacer ahora mismo? 🌟",
        "Has superado el 100% de tus días difíciles hasta ahora. Eso habla de tu fuerza interior. La mujer que serás mañana está orgullosa de que hoy sigas intentándolo.",
        "La motivación es como una llama: necesita combustible constante. Rodéate de personas que te inspiren, consume contenido que te eleve, y celebra cada pequeño logro. ¡Tú puedes con esto! ✨"
    ],
    'miedos': [
        "El miedo es normal - significa que estás a punto de hacer algo que importa. La valentía no es ausencia de miedo, es actuar A PESAR del miedo. ¿Qué harías si supieras que no puedes fallar? 💪",
        "Técnica para superar el miedo: Pregúntate '¿Cuál es lo peor que puede pasar?' y luego '¿Podría sobrevivir a eso?'. Casi siempre la respuesta es sí. Los miedos pierden poder cuando los enfrentamos con lógica.",
        "Recuerda: el fracaso no es lo opuesto al éxito, es parte del camino hacia él. Cada 'no', cada tropiezo, te acerca más a donde quieres estar. El único fracaso real es no intentarlo. 🦋"
    ],
    'amor_propio': [
        "El amor propio es tratarte como tratarías a alguien que amas profundamente. Hoy, ¿cómo puedes mostrarte más compasión? Puede ser descansar sin culpa, decir 'no' a lo que no te sirve, o simplemente respirar con calma. 💖",
        "Practica poner límites saludables. Decir 'no' a los demás es decirte 'sí' a ti misma. No necesitas explicaciones largas ni disculpas. Un simple 'eso no funciona para mí' es suficiente.",
        "Ejercicio de amor propio: Mírate al espejo y di en voz alta 3 afirmaciones positivas. Al principio puede sentirse raro, pero con el tiempo, tu cerebro empezará a creerlo. Eres digna de amor, empezando por el tuyo. ✨"
    ],
    'general': [
        "Gracias por compartir eso conmigo. Recuerda que cada día es una oportunidad para crecer y brillar. ¿Hay algo específico en lo que pueda ayudarte hoy? 💜",
        "Te escucho. A veces solo necesitamos un espacio seguro para expresarnos. Estoy aquí para ti. ¿Quieres que exploremos juntas algunas herramientas de bienestar? ✨",
        "Lo que sientes es válido. No tienes que tener todas las respuestas ahora. Ve paso a paso, respira, y recuerda: eres más fuerte de lo que crees. ¿En qué área te gustaría enfocarte? 🌸"
    ]
}

import random

def detectar_tema(mensaje):
    mensaje_lower = mensaje.lower()
    
    if any(word in mensaje_lower for word in ['autoestima', 'valor', 'suficiente', 'insegura', 'comparar']):
        return 'autoestima'
    elif any(word in mensaje_lower for word in ['mindfulness', 'meditar', 'respirar', 'calmar', 'ansiedad', 'estrés', 'presente']):
        return 'mindfulness'
    elif any(word in mensaje_lower for word in ['motivación', 'motivar', 'energía', 'ganas', 'ánimo', 'inspirar']):
        return 'motivacion'
    elif any(word in mensaje_lower for word in ['miedo', 'fracaso', 'fallar', 'temor', 'pánico', 'superar']):
        return 'miedos'
    elif any(word in mensaje_lower for word in ['amor', 'propio', 'querer', 'cuidar', 'límite']):
        return 'amor_propio'
    else:
        return 'general'

@app.route('/api/ai-coach', methods=['POST'])
def ai_coach():
    try:
        if 'usuario_id' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        
        premium = usuario_es_premium(session['usuario_id'], get_user_email_from_session())
        
        if not premium:
            return jsonify({
                'respuesta': 'Los mensajes de apoyo de Nació la Reina son una función Premium. 💜'
            }), 200
        
        data = request.get_json()
        mensaje = data.get('mensaje', '')
        
        if not mensaje:
            return jsonify({'respuesta': '¿En qué puedo ayudarte hoy? 💜'}), 200
        
        tema = detectar_tema(mensaje)
        respuestas = RESPUESTAS_COACH.get(tema, RESPUESTAS_COACH['general'])
        respuesta = random.choice(respuestas)
        
        return jsonify({'respuesta': respuesta}), 200
        
    except Exception as e:
        print(f'Error AI Coach: {e}')
        return jsonify({
            'respuesta': 'Disculpa, tuve un pequeño problema. ¿Puedes intentar de nuevo? 💜'
        }), 200

# ===== LISTA DE ESPERA =====
def parece_robot(nombre, email, data=None):
    """Inscripciones de robots: nombre de letras al azar, gmail con muchos puntos, campo trampa lleno o enviado en menos de 3 s."""
    data = data or {}
    if str(data.get('sitio') or '').strip():
        return True
    if data is not None and 'ms' in data:
        try:
            if float(data.get('ms') or 0) < 3000:
                return True
        except (TypeError, ValueError):
            return True
    elif data is not None and request.path == '/api/lista-espera':
        return True   # los formularios de verdad siempre mandan cuánto tardó
    n = (nombre or '').strip()
    if re.fullmatch(r'[A-Za-z]{10,}', n) and sum(1 for c in n[1:] if c.isupper()) >= 3:
        return True
    local, _, dom = (email or '').partition('@')
    if dom in ('gmail.com', 'googlemail.com') and local.count('.') >= 3:
        return True
    return False

@app.route('/api/lista-espera', methods=['POST'])
@limiter.limit("3 per hour")  # Máximo 3 registros en lista de espera por IP por hora
def registrar_lista_espera():
    try:
        data = request.get_json(silent=True) or {}
        nombre = str(data.get('nombre', '')).strip()[:80]
        email = str(data.get('email', '')).strip().lower()[:160]
        telefono = str(data.get('telefono', '')).strip()[:30]
        intereses = [i for i in (data.get('intereses') or []) if i in ('app', 'libro', 'planners', 'papeleria')]
        intereses_txt = ','.join(intereses) or None

        if not nombre or not email:
            return jsonify({'error': 'Escribe tu nombre y tu correo'}), 400
        if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', email):
            return jsonify({'error': 'Revisa tu correo, parece que le falta algo.'}), 400
        if parece_robot(nombre, email, data):
            print(f'🤖 Lista de espera: robot descartado ({email})')
            return jsonify({'success': True, 'mensaje': 'Registro exitoso'}), 201   # no se guarda ni avisa

        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('SELECT id FROM lista_espera WHERE email = %s', (email,))
        if cur.fetchone():
            conn.close()
            return jsonify({'error': 'EMAIL_YA_REGISTRADO'}), 400
        cur.execute('''
            INSERT INTO lista_espera (nombre, email, telefono, intereses)
            VALUES (%s, %s, %s, %s)
            RETURNING id, nombre, email, telefono, intereses, fecha_registro
        ''', (nombre, email, telefono or None, intereses_txt))
        nuevo_registro = cur.fetchone()
        conn.commit()
        conn.close()

        base = (APP_URL or request.host_url).rstrip('/')
        enlace_regalo = base + '/regalo/regla-1.pdf'
        enlace_diario = ''
        try:   # regalo automático: su Diario 2027 con su propia llave (solo le llega a ese correo)
            k = tienda.instalar.regalar_llave(email, 'diario')
            if k: enlace_diario = f'{base}/diario/?llave={k}'
        except Exception as e:
            print(f'⚠️ Lista de espera: no se pudo crear la llave de regalo: {e}')
        enviar_email_bienvenida_journal(nombre, email, enlace_regalo, enlace_diario)
        enviar_notificacion_lista_espera(nombre, email, telefono, intereses_txt)
        try:
            from html import escape as _e
            _avisar_duena(f'🌸 Nueva en la lista de espera: {nombre}', '¡Alguien nuevo se unió! 🌸',
                          f'<p><b>{_e(nombre)}</b><br>{_e(email)}</p><p style="color:#7A6372">{"Ya le llegó su regalo: la regla 1 del libro y su Diario 2027 con su llave." if enlace_diario else "Ya le llegó su regalo: la regla 1 del libro."}</p>',
                          '🌸 ¡Nueva en tu lista!', f'{nombre} se unió a Nació la Reina', '/admin')
        except Exception as e:
            print(f'⚠️ Lista de espera: aviso a la dueña: {e}')
        brevo_agregar_contacto(email, nombre)

        return jsonify({'success': True, 'mensaje': 'Registro exitoso'}), 201
    except Exception as e:
        print(f"Error al registrar lista espera: {e}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/lista-espera', methods=['GET'])
def obtener_lista_espera():
    try:
        # Solo con sesión de admin (login con ADMIN_PASSWORD)
        if not es_admin():
            return jsonify({'error': 'No autorizado'}), 401
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('''
            SELECT id, nombre, email, telefono, intereses, fecha_registro
            FROM lista_espera
            ORDER BY fecha_registro DESC
        ''')
        
        registros = cur.fetchall()
        conn.close()
        
        return jsonify({
            'total': len(registros),
            'registros': [dict(r) for r in registros]
        }), 200
        
    except Exception as e:
        print(f"Error al obtener lista espera: {e}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/admin/lista-espera/regalar', methods=['POST'])
def regalar_lista_espera():
    """Manda el Diario de regalo a las de la lista de espera que todavía no lo tienen."""
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
    cur.execute('SELECT nombre, email FROM lista_espera ORDER BY id')
    filas = cur.fetchall(); cur.close(); conn.close()
    base = (APP_URL or request.host_url).rstrip('/')
    enviadas = []
    for f in filas:
        try:
            k = tienda.instalar.regalar_llave(f['email'], 'diario')
            if not k: continue
            n = (f['nombre'] or '').split(' ')[0]
            cuerpo = (f'<p style="font-size:16px">Hola, {n} 💗</p>'
                      f'<p>Gracias por estar en la lista de espera de Nació la Reina. Por ser de las primeras, te tengo un regalo: tu propio <b>Diario 2027</b>, completo y gratis.</p>'
                      f'<p style="text-align:center;margin:24px 0"><a href="{base}/diario/?llave={k}" style="background:#8E5466;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">📖 Abrir mi Diario</a></p>'
                      f'<p style="color:#7A6372;font-size:14px">Tu llave personal es <b>{k}</b>. Sirve en hasta 5 aparatos. Consejo: al abrirlo, toca «Agregar a la pantalla de inicio» para tenerlo como una app.</p>'
                      f'<p>Con amor,<br><i>E.R.</i></p>')
            if _enviar_correo(f['email'], f'🎁 {n}, tu Diario 2027 de regalo', _html_correo('¡Un regalo para ti!', cuerpo)):
                enviadas.append(f['email'])
            else:   # si el correo no salió, la llave se borra para poder intentarlo otra vez
                c2 = get_db(); k2 = c2.cursor(); k2.execute('DELETE FROM tienda_llaves WHERE llave = %s', (k,)); c2.commit(); k2.close(); c2.close()
        except Exception as e:
            print(f'⚠️ Regalo a la lista: {f["email"]}: {e}')
    return jsonify({'ok': True, 'enviadas': enviadas})

@app.route('/api/admin/lista-espera/<int:rid>', methods=['DELETE'])
def borrar_lista_espera(rid):
    if not es_admin():
        return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor()
    cur.execute('DELETE FROM lista_espera WHERE id = %s', (rid,)); conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True}), 200

@app.route('/api/admin/lista-espera/robots', methods=['DELETE'])
def borrar_robots_lista():
    if not es_admin():
        return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor()
    cur.execute('SELECT id, nombre, email FROM lista_espera')
    ids = [i for i, n, e in cur.fetchall() if parece_robot(n, e, {'ms': 99999})]
    if ids:
        cur.execute('DELETE FROM lista_espera WHERE id = ANY(%s)', (ids,)); conn.commit()
    cur.close(); conn.close()
    return jsonify({'ok': True, 'borrados': len(ids)}), 200

@app.route('/admin/lista-espera')
def admin_lista_espera():
    response = send_from_directory('.', 'admin-lista-espera.html')
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response


# ============ CALENDARIO DE HÁBITOS ============
@app.route('/api/habitos-calendario', methods=['GET'])
def obtener_habitos_calendario():
    try:
        usuario_id = session.get('usuario_id')
        if not usuario_id:
            return jsonify({'error': 'No autenticado'}), 401
        
        # Obtener mes y año (opcional, default = mes actual)
        mes = request.args.get('mes', datetime.now().month)
        anio = request.args.get('anio', datetime.now().year)
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Obtener todos los hábitos del mes
        cur.execute('''
            SELECT fecha, habitos_completados, horarios_habitos
            FROM habitos_calendario
            WHERE usuario_id = %s 
            AND EXTRACT(MONTH FROM fecha) = %s
            AND EXTRACT(YEAR FROM fecha) = %s
            ORDER BY fecha
        ''', (usuario_id, mes, anio))
        
        habitos_mes = cur.fetchall()
        conn.close()
        
        return jsonify({
            'habitos': [dict(h) for h in habitos_mes]
        }), 200
        
    except Exception as e:
        print(f"Error obtener hábitos calendario: {e}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/habitos-calendario', methods=['POST'])
def guardar_habitos_calendario():
    try:
        usuario_id = session.get('usuario_id')
        if not usuario_id:
            return jsonify({'error': 'No autenticado'}), 401

        no_premium = respuesta_si_no_es_premium()
        if no_premium:
            return no_premium
        
        data = request.get_json()
        fecha = data.get('fecha')
        habitos_completados = data.get('habitos_completados', [])
        horarios_habitos = data.get('horarios_habitos')
        
        if not fecha:
            return jsonify({'error': 'Fecha requerida'}), 400
        
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Insertar o actualizar hábitos del día
        if horarios_habitos is not None:
            cur.execute('''
                INSERT INTO habitos_calendario (usuario_id, fecha, habitos_completados, horarios_habitos)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (usuario_id, fecha)
                DO UPDATE SET 
                    habitos_completados = EXCLUDED.habitos_completados,
                    horarios_habitos = EXCLUDED.horarios_habitos
                RETURNING id, fecha, habitos_completados, horarios_habitos
            ''', (usuario_id, fecha, json.dumps(habitos_completados), json.dumps(horarios_habitos)))
        else:
            cur.execute('''
                INSERT INTO habitos_calendario (usuario_id, fecha, habitos_completados)
                VALUES (%s, %s, %s)
                ON CONFLICT (usuario_id, fecha)
                DO UPDATE SET habitos_completados = EXCLUDED.habitos_completados
                RETURNING id, fecha, habitos_completados, horarios_habitos
            ''', (usuario_id, fecha, json.dumps(habitos_completados)))
        
        resultado = cur.fetchone()
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'habito': dict(resultado)
        }), 200
        
    except Exception as e:
        print(f"Error guardar hábitos calendario: {e}")
        return jsonify({'error': 'Error en el servidor'}), 500

# ============ MI JARDÍN: la flor crece con cada cosa que la usuaria hace por ella ============
# Gotas que da cada acción y cuántas veces al día cuenta
JARDIN_ACCIONES = {
    'visita': (1, 1), 'animo': (1, 1), 'carta': (1, 1), 'reto': (2, 1),
    'diario': (3, 1), 'habito': (1, 6), 'calma': (1, 2),
    'meta_paso': (1, 4), 'meta_logro': (5, 2), 'poder': (2, 3), 'autoestima': (1, 3), 'amor': (1, 3), 'afirmacion': (1, 1), 'reto21': (2, 1), 'reglas': (2, 2), 'ritual': (1, 3),
}

def _jardin_fila(cur, usuario_id):
    cur.execute('SELECT puntos, registro, ultima_fecha FROM jardin_usuario WHERE usuario_id = %s', (usuario_id,))
    return cur.fetchone()

@app.route('/api/jardin', methods=['GET'])
def obtener_jardin():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        fila = _jardin_fila(cur, usuario_id)
        cur.close(); conn.close()
        if not fila:
            return jsonify({'puntos': 0, 'ultima_fecha': None, 'hoy': {}}), 200
        fecha = request.args.get('fecha', '')
        return jsonify({'puntos': fila['puntos'], 'ultima_fecha': fila['ultima_fecha'],
                        'hoy': (fila['registro'] or {}).get(fecha, {})}), 200
    except Exception as e:
        print(f'Error obtener jardín: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/jardin/regar', methods=['POST'])
@limiter.limit('120 per hour')
def regar_jardin():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    datos = request.get_json(silent=True) or {}
    accion = str(datos.get('accion', ''))
    fecha = str(datos.get('fecha', ''))
    if accion not in JARDIN_ACCIONES or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', fecha):
        return jsonify({'error': 'Acción no válida'}), 400
    gotas, maximo = JARDIN_ACCIONES[accion]
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('INSERT INTO jardin_usuario (usuario_id) VALUES (%s) ON CONFLICT (usuario_id) DO NOTHING', (usuario_id,))
        cur.execute('SELECT puntos, registro FROM jardin_usuario WHERE usuario_id = %s FOR UPDATE', (usuario_id,))
        fila = cur.fetchone()
        registro = dict(fila['registro'] or {})
        dia = dict(registro.get(fecha, {}))
        ganadas = 0
        if dia.get(accion, 0) < maximo:
            dia[accion] = dia.get(accion, 0) + 1
            ganadas = gotas
        registro[fecha] = dia
        # solo se guardan los últimos 60 días del registro
        for f in sorted(registro)[:-60]:
            registro.pop(f, None)
        puntos = fila['puntos'] + ganadas
        cur.execute('UPDATE jardin_usuario SET puntos = %s, registro = %s, ultima_fecha = %s, actualizado = CURRENT_TIMESTAMP WHERE usuario_id = %s',
                    (puntos, json.dumps(registro), fecha, usuario_id))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'puntos': puntos, 'ganadas': ganadas}), 200
    except Exception as e:
        print(f'Error regar jardín: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

# ============ MIS HÁBITOS: lista propia de cada usuaria y recordatorios ============
# Cada hábito: {"id", "emoji", "nombre", "hora": "HH:MM" o ""}
def _limpiar_habitos(lista):
    limpios, vistos = [], set()
    for h in (lista or [])[:30]:
        if not isinstance(h, dict):
            continue
        hid = re.sub(r'[^a-z0-9_-]', '', str(h.get('id', '')).lower())[:40]
        nombre = str(h.get('nombre', '')).strip()[:60]
        if not hid or not nombre or hid in vistos:
            continue
        hora = str(h.get('hora', '') or '')
        if not re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', hora):
            hora = ''
        vistos.add(hid)
        limpios.append({'id': hid, 'emoji': str(h.get('emoji', '🌸'))[:8], 'nombre': nombre, 'hora': hora})
    return limpios

@app.route('/api/habitos/config', methods=['GET'])
def obtener_config_habitos():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('SELECT habitos, zona FROM habitos_config WHERE usuario_id = %s', (usuario_id,))
        fila = cur.fetchone()
        cur.close(); conn.close()
        return jsonify({'habitos': fila['habitos'] if fila else None, 'zona': fila['zona'] if fila else None}), 200
    except Exception as e:
        print(f'Error obtener config hábitos: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/habitos/config', methods=['PUT'])
def guardar_config_habitos():
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    datos = request.get_json(silent=True) or {}
    habitos = _limpiar_habitos(datos.get('habitos'))
    zona = str(datos.get('zona') or 'America/Chicago')[:64]
    try:
        from zoneinfo import ZoneInfo
        ZoneInfo(zona)
    except Exception:
        zona = 'America/Chicago'
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            INSERT INTO habitos_config (usuario_id, habitos, zona, actualizado)
            VALUES (%s, %s, %s, CURRENT_TIMESTAMP)
            ON CONFLICT (usuario_id) DO UPDATE
            SET habitos = EXCLUDED.habitos, zona = EXCLUDED.zona, actualizado = CURRENT_TIMESTAMP
        ''', (usuario_id, json.dumps(habitos), zona))
        conn.commit(); cur.close(); conn.close()
        _avisar_revisar_pronto()
        return jsonify({'success': True, 'habitos': habitos}), 200
    except Exception as e:
        print(f'Error guardar config hábitos: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

def _enviar_push(subs, titulo, cuerpo, url='/app'):
    """Manda una notificación a todas las suscripciones dadas. Devuelve (enviadas, vencidas)."""
    from pywebpush import webpush, WebPushException
    privada = os.environ.get('VAPID_PRIVATE_KEY')
    if not privada:
        return 0, []
    email = os.environ.get('VAPID_EMAIL', 'mailto:naciolareina@gmail.com')
    if not email.startswith('mailto:'):
        email = 'mailto:' + email
    mensaje = json.dumps({'title': titulo, 'body': cuerpo, 'icon': '/icon-512.png?v=2', 'url': url})
    enviadas, vencidas = 0, []
    for s in subs:
        try:
            webpush(subscription_info={'endpoint': s['endpoint'], 'keys': {'p256dh': s['p256dh'], 'auth': s['auth']}},
                    data=mensaje, vapid_private_key=privada, vapid_claims={'sub': email}, ttl=3600,
                    headers={'Urgency': 'high'})
            enviadas += 1
        except WebPushException as e:
            codigo = getattr(getattr(e, 'response', None), 'status_code', None)
            if codigo in (404, 410):
                vencidas.append(s['endpoint'])
            print(f'Error enviando push: {e}')
        except Exception as e:
            print(f'Error enviando push: {e}')
    return enviadas, vencidas

FRASES_RECORDATORIO = [
    'Es tu momento. Un pasito hoy también cuenta 🌸',
    'Tu hada madrina te recuerda: tú puedes ✨',
    'Cuidarte es tu prioridad hoy 💗',
    'Pequeños hábitos, grandes cambios 🌷',
]

# Cuándo hay que volver a mirar la base de datos (hora UTC). Mientras no llegue ese momento,
# el reloj no toca la base: así Neon (plan gratis) puede dormirse y no gasta horas de cómputo.
_PROXIMO_REVISAR = {'cuando': None}

def _avisar_revisar_pronto():
    """Alguien cambió sus hábitos: este proceso revisa en el próximo minuto."""
    _PROXIMO_REVISAR['cuando'] = None

def _toca_revisar():
    from datetime import timezone as _tz
    cuando = _PROXIMO_REVISAR['cuando']
    return cuando is None or datetime.now(_tz.utc) >= cuando

def _enviar_recordatorios_ahora():
    """Manda los recordatorios cuya hora ya llegó (hasta 60 minutos de atraso),
    una sola vez al día y solo si el hábito no está hecho. Devuelve cuántos mandó, o None si no pudo.
    De paso calcula cuándo toca el siguiente recordatorio (_PROXIMO_REVISAR)."""
    if not os.environ.get('VAPID_PRIVATE_KEY'):
        return None
    from zoneinfo import ZoneInfo
    from datetime import timedelta, timezone as _tz
    enviados_total = 0
    utc_ahora = datetime.now(_tz.utc)
    proximo = utc_ahora + timedelta(hours=3)        # como máximo, se revisa cada 3 horas
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)
        # un solo envío a la vez aunque haya varios procesos del servidor
        cur.execute('SELECT pg_try_advisory_xact_lock(424242) AS libre')
        if not cur.fetchone()['libre']:
            conn.rollback()
            _PROXIMO_REVISAR['cuando'] = utc_ahora + timedelta(minutes=2)
            return 0
        cur.execute('''
            SELECT c.usuario_id, c.habitos, c.zona, c.enviados
            FROM habitos_config c
            WHERE EXISTS (SELECT 1 FROM push_subscriptions p WHERE p.usuario_id = c.usuario_id)
        ''')
        for c in cur.fetchall():
            try:
                zona = ZoneInfo(c['zona'] or 'America/Chicago')
            except Exception:
                zona = ZoneInfo('America/Chicago')
            ahora = datetime.now(zona)
            hoy = ahora.strftime('%Y-%m-%d')
            minutos_ahora = ahora.hour * 60 + ahora.minute
            enviados = dict(c['enviados'] or {})
            pendientes = []
            for h in c['habitos'] or []:
                hora = h.get('hora') or ''
                if not hora:
                    continue
                min_hora = int(hora[:2]) * 60 + int(hora[3:])
                # cuándo vuelve a tocar este hábito: hoy si aún no llega su hora, si no mañana
                cita = ahora.replace(hour=min_hora // 60, minute=min_hora % 60, second=0, microsecond=0)
                if cita <= ahora:
                    cita = cita + timedelta(days=1)
                proximo = min(proximo, cita.astimezone(_tz.utc))
                if enviados.get(h['id']) == hoy:
                    continue
                atraso = minutos_ahora - min_hora
                if 0 <= atraso <= 60:
                    pendientes.append(h)
            if not pendientes:
                continue
            cur.execute('SELECT habitos_completados FROM habitos_calendario WHERE usuario_id = %s AND fecha = %s', (c['usuario_id'], hoy))
            fila = cur.fetchone()
            hechos = set((fila or {}).get('habitos_completados') or [])
            cur.execute('SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE usuario_id = %s', (c['usuario_id'],))
            subs = cur.fetchall()
            for h in pendientes:
                enviados[h['id']] = hoy
                if h['id'] in hechos:
                    continue
                n, vencidas = _enviar_push(subs, f"{h.get('emoji', '🌸')} {h['nombre']}", random.choice(FRASES_RECORDATORIO), '/app?ir=habitos')
                enviados_total += n
                for ep in vencidas:
                    cur.execute('DELETE FROM push_subscriptions WHERE usuario_id = %s AND endpoint = %s', (c['usuario_id'], ep))
            cur.execute('UPDATE habitos_config SET enviados = %s WHERE usuario_id = %s', (json.dumps(enviados), c['usuario_id']))
        conn.commit()
        _PROXIMO_REVISAR['cuando'] = proximo
        return enviados_total
    finally:
        conn.close()

@app.route('/api/recordatorios/enviar', methods=['GET', 'POST'])
@limiter.limit('30 per hour')
def enviar_recordatorios():
    try:
        if not _toca_revisar():
            # no hay nada pendiente: no se despierta la base de datos
            return jsonify({'ok': True, 'enviados': 0, 'proximo': _PROXIMO_REVISAR['cuando'].isoformat()}), 200
        n = _enviar_recordatorios_ahora()
        if n is None:
            return jsonify({'ok': False, 'motivo': 'faltan las claves VAPID'}), 200
        return jsonify({'ok': True, 'enviados': n}), 200
    except Exception as e:
        print(f'Error enviando recordatorios: {e}')
        return jsonify({'ok': False}), 500

# Reloj de los recordatorios dentro del servidor: cada minuto revisa si hay recordatorios
# que mandar. Cada 10 minutos se visita a sí mismo por su dirección pública, para que
# ---------- Avisos de las citas de Mi Planner ----------
# Solo se guarda lo necesario para avisar (título, hora y la dirección del teléfono); se borra al mandarse.
_PLANNER_PROX = {'cuando': None}   # None = hay que mirar la base; así el reloj no la toca cada minuto

# ---------- 📲 Pasar el journal o el diario a otro aparato con un código ----------
# La copia vive aquí solo 15 minutos y se borra en cuanto el otro aparato la recibe: no se acumula nada.
_LETRAS_PASE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
_APPS_PASE = ('journal', 'diario', 'planner')

@app.route('/api/pase', methods=['POST'])
@limiter.limit("12 per hour")
def pase_crear():
    app_ = request.args.get('app', '')
    if app_ not in _APPS_PASE: return jsonify({'error': 'App no válida'}), 400
    datos = request.get_data(cache=False)
    if not datos or len(datos) < 20: return jsonify({'error': 'No llegó la copia'}), 400
    conn = get_db(); cur = conn.cursor()
    try:
        cur.execute("DELETE FROM pases WHERE creado < NOW() - INTERVAL '15 minutes'")
        for _ in range(8):
            codigo = ''.join(secrets.choice(_LETRAS_PASE) for _ in range(6))
            cur.execute('INSERT INTO pases (codigo, app, datos) VALUES (%s, %s, %s) ON CONFLICT DO NOTHING', (codigo, app_, psycopg2.Binary(datos)))
            if cur.rowcount: break
        conn.commit()
        return jsonify({'ok': True, 'codigo': codigo, 'minutos': 15})
    finally:
        cur.close(); conn.close()

@app.route('/api/pase/<codigo>', methods=['GET'])
@limiter.limit("20 per hour")
def pase_recibir(codigo):
    app_ = request.args.get('app', '')
    codigo = re.sub(r'[^A-Za-z0-9]', '', codigo or '').upper()[:8]
    if app_ not in _APPS_PASE or len(codigo) != 6: return jsonify({'error': 'Código no válido'}), 400
    conn = get_db(); cur = conn.cursor()
    try:
        cur.execute("DELETE FROM pases WHERE codigo = %s AND app = %s AND creado > NOW() - INTERVAL '15 minutes' RETURNING datos", (codigo, app_))
        f = cur.fetchone(); conn.commit()
        if not f: return jsonify({'error': 'Ese código no existe o ya venció'}), 404
        return Response(bytes(f[0]), mimetype='application/octet-stream', headers={'Cache-Control': 'no-store'})
    finally:
        cur.close(); conn.close()

@app.route('/api/planner/aviso', methods=['POST', 'DELETE'])
@limiter.limit("60 per hour")
def planner_aviso():
    from datetime import timezone as _tz
    d = request.get_json(silent=True) or {}
    disp = str(d.get('disp') or '')[:64]; cita = str(d.get('id') or '')[:40]
    if not disp or not cita:
        return jsonify({'error': 'Faltan datos'}), 400
    conn = get_db(); cur = conn.cursor()
    try:
        if request.method == 'DELETE':
            cur.execute('DELETE FROM planner_avisos WHERE disp = %s AND cita = %s', (disp, cita)); conn.commit()
            return jsonify({'ok': True})
        sub = d.get('sub') or {}; llaves = sub.get('keys') or {}
        ep, p, a = str(sub.get('endpoint') or ''), str(llaves.get('p256dh') or ''), str(llaves.get('auth') or '')
        if not ep.startswith('https://') or not p or not a:
            return jsonify({'error': 'Falta el permiso de notificaciones'}), 400
        try:
            cuando = datetime.fromisoformat(str(d.get('cuando')).replace('Z', '+00:00'))
        except Exception:
            return jsonify({'error': 'Hora no válida'}), 400
        if cuando.tzinfo is None: cuando = cuando.replace(tzinfo=_tz.utc)
        if cuando < datetime.now(_tz.utc):
            return jsonify({'ok': True, 'pasada': True})
        cur.execute('SELECT COUNT(*) FROM planner_avisos WHERE disp = %s AND NOT enviado', (disp,))
        if cur.fetchone()[0] >= 300:
            return jsonify({'error': 'Demasiados avisos'}), 429
        cur.execute('''INSERT INTO planner_avisos (disp, cita, cuando, titulo, texto, endpoint, p256dh, auth)
                       VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                       ON CONFLICT (disp, cita) DO UPDATE SET cuando = EXCLUDED.cuando, titulo = EXCLUDED.titulo, texto = EXCLUDED.texto,
                         endpoint = EXCLUDED.endpoint, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, enviado = FALSE''',
                    (disp, cita, cuando, str(d.get('titulo') or 'Tu cita')[:80], str(d.get('texto') or '')[:80], ep, p, a))
        conn.commit()
        prox = _PLANNER_PROX['cuando']
        if prox is not None and cuando < prox: _PLANNER_PROX['cuando'] = cuando
        return jsonify({'ok': True})
    finally:
        cur.close(); conn.close()

def _planner_avisar_ahora():
    from datetime import timezone as _tz, timedelta
    ahora = datetime.now(_tz.utc); prox = _PLANNER_PROX['cuando']
    if prox is not None and ahora < prox:
        return
    conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute('SELECT * FROM planner_avisos WHERE NOT enviado AND cuando <= %s LIMIT 200', (ahora,))
        for a in cur.fetchall():
            _enviar_push([a], '🔔 ' + a['titulo'], a['texto'] or 'Tienes una cita', '/planner/')
            cur.execute('DELETE FROM planner_avisos WHERE id = %s', (a['id'],))
        # avisos que se quedaron atrás más de un día (teléfono apagado, etc.) ya no sirven
        cur.execute("DELETE FROM planner_avisos WHERE cuando < %s", (ahora - timedelta(days=1),))
        conn.commit()
        cur.execute('SELECT MIN(cuando) AS m FROM planner_avisos WHERE NOT enviado')
        m = cur.fetchone()['m']
        _PLANNER_PROX['cuando'] = m or (ahora + timedelta(hours=6))
    finally:
        cur.close(); conn.close()

# Render (plan gratis) no lo duerma y el reloj siga andando.
# ---------- 💌 Mensajitos de cariño (Mi evolución): llegan solos, cada 2 a 4 días, a una hora distinta ----------
MIMOS_PUSH = [
    '¿Ya te arreglaste el cabello hoy, {n}? 💇‍♀️',
    'Hoy es un buen día para mimarte 🌸',
    'Ponte bonita para ti. No necesitas una ocasión especial 💄',
    'Mírate en el espejo, sonríe y captura ese momento 📸',
    '{n}, ¿ya tomaste agua hoy? Tu piel te lo va a agradecer 💧',
    'Hoy te toca tu día de spa en casa, hermosa 🛁',
    'Ponte tu perfume favorito, aunque no salgas ✨',
    '¿Hace cuánto no te pintas las uñas? Hoy es buen día 💅',
    'Una foto tuya de hoy, para tu evolución 💗',
    'Sal a caminar un ratito y mira el cielo, {n} ☁️',
    'Hoy regálate 10 minutos solo para ti 🕯️',
    'Te ves más bonita cuando te sientes bien. ¿Qué te regalas hoy? 🎀',
]

def _mimos_proximo(zona, desde=None):
    """Próximo mensajito: dentro de 2 a 4 días, entre las 10 de la mañana y las 7 de la noche (hora de ella)."""
    from datetime import timedelta, timezone as _tz
    from zoneinfo import ZoneInfo
    try: z = ZoneInfo(zona or 'America/Chicago')
    except Exception: z = ZoneInfo('America/Chicago')
    base = (desde or datetime.now(_tz.utc)).astimezone(z)
    dia = base + timedelta(days=random.randint(2, 4))
    hora = dia.replace(hour=random.randint(10, 18), minute=random.randint(0, 59), second=0, microsecond=0)
    return hora.astimezone(_tz.utc)

@app.route('/api/mimos-push', methods=['GET', 'POST'])
@limiter.limit('60 per hour')
def mimos_push_config():
    uid = session.get('usuario_id')
    if not uid: return jsonify({'error': 'Entra a tu cuenta'}), 401
    conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        if request.method == 'GET':
            cur.execute('SELECT activo FROM mimos_push WHERE usuario_id = %s', (uid,))
            f = cur.fetchone()
            return jsonify({'activo': bool(f and f['activo'])})
        d = request.get_json(silent=True) or {}
        activo = bool(d.get('activo')); zona = str(d.get('zona') or 'America/Chicago')[:64]
        from datetime import timedelta, timezone as _tz
        # el primero llega mañana o pasado, para que se sienta espontáneo
        prox = _mimos_proximo(zona, datetime.now(_tz.utc) - timedelta(days=1)) if activo else None
        cur.execute('''INSERT INTO mimos_push (usuario_id, activo, zona, proximo) VALUES (%s, %s, %s, %s)
                       ON CONFLICT (usuario_id) DO UPDATE SET activo = EXCLUDED.activo, zona = EXCLUDED.zona,
                         proximo = CASE WHEN EXCLUDED.activo AND (mimos_push.proximo IS NULL OR NOT mimos_push.activo) THEN EXCLUDED.proximo
                                        WHEN EXCLUDED.activo THEN mimos_push.proximo ELSE NULL END''', (uid, activo, zona, prox))
        conn.commit()
        return jsonify({'ok': True, 'activo': activo})
    finally:
        cur.close(); conn.close()

def _mimos_push_ahora():
    """Manda los mensajitos que ya tocan. Cada uno se marca antes de mandarse, así nunca sale dos veces."""
    if not os.environ.get('VAPID_PRIVATE_KEY'): return
    conn = get_db(); cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute('''SELECT m.usuario_id, m.zona, u.nombre FROM mimos_push m JOIN usuarios u ON u.id = m.usuario_id
                       WHERE m.activo AND m.proximo IS NOT NULL AND m.proximo <= NOW()
                       ORDER BY m.proximo LIMIT 200 FOR UPDATE OF m SKIP LOCKED''')
        filas = cur.fetchall()
        for f in filas:
            cur.execute('UPDATE mimos_push SET proximo = %s WHERE usuario_id = %s', (_mimos_proximo(f['zona']), f['usuario_id']))
        conn.commit()
        for f in filas:
            cur.execute('SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE usuario_id = %s', (f['usuario_id'],))
            subs = cur.fetchall()
            if not subs: continue
            n = re.sub(r'[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]', '', ((f['nombre'] or '').strip().split(' ') or [''])[0])[:20] or 'hermosa'
            n = n[0].upper() + n[1:].lower()
            texto = random.choice(MIMOS_PUSH).replace('{n}', n)
            _, vencidas = _enviar_push(subs, 'Nació la Reina 💗', texto, '/app?ir=evolucion')
            for ep in vencidas:
                cur.execute('DELETE FROM push_subscriptions WHERE usuario_id = %s AND endpoint = %s', (f['usuario_id'], ep))
        conn.commit()
    finally:
        cur.close(); conn.close()

def _reloj_recordatorios():
    import threading, urllib.request
    def ciclo():
        time.sleep(20)
        vueltas = 0
        while True:
            try:
                if _toca_revisar():          # sin recordatorios pendientes no se toca la base de datos
                    _enviar_recordatorios_ahora()
                try:
                    _planner_avisar_ahora()
                except Exception as e:
                    print(f'Avisos del planner: {e}')
                if vueltas % 10 == 5:   # los mensajitos de cariño no son a la hora exacta: se revisan cada 10 minutos
                    try:
                        _mimos_push_ahora()
                    except Exception as e:
                        print(f'Mensajitos de cariño: {e}')
            except Exception as e:
                print(f'Reloj de recordatorios: {e}')
                from datetime import timedelta, timezone as _tz
                _PROXIMO_REVISAR['cuando'] = datetime.now(_tz.utc) + timedelta(minutes=5)
            url = os.environ.get('RENDER_EXTERNAL_URL') or os.environ.get('APP_URL')
            if url and vueltas % 10 == 0:
                try:
                    urllib.request.urlopen(url.rstrip('/') + '/manifest.json', timeout=20).read(64)
                except Exception:
                    pass
            vueltas += 1
            time.sleep(60)
    threading.Thread(target=ciclo, daemon=True, name='reloj-recordatorios').start()

if os.environ.get('RELOJ_RECORDATORIOS', '1') == '1' and os.environ.get('DATABASE_URL'):
    _reloj_recordatorios()

# ===== NOTIFICACIONES PUSH =====
@app.route('/api/vapid-public-key')
def get_vapid_public_key():
    """Devuelve la clave pública VAPID para suscribirse a push"""
    return jsonify({
        'publicKey': os.environ.get('VAPID_PUBLIC_KEY', '')
    })

@app.route('/api/push/subscribe', methods=['POST'])
def subscribe_push():
    """Guarda la suscripción push de un usuario"""
    try:
        data = request.get_json()
        subscription = data.get('subscription', {})
        
        usuario_id = session.get('usuario_id')
        if not usuario_id:
            return jsonify({'error': 'No hay sesión activa'}), 401
        
        endpoint = subscription.get('endpoint')
        keys = subscription.get('keys', {})
        p256dh = keys.get('p256dh')
        auth = keys.get('auth')
        
        if not endpoint or not p256dh or not auth:
            return jsonify({'error': 'Datos de suscripción incompletos'}), 400
        
        conn = get_db()
        cur = conn.cursor()
        
        cur.execute('''
            INSERT INTO push_subscriptions (usuario_id, endpoint, p256dh, auth)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (usuario_id, endpoint) DO UPDATE SET p256dh = %s, auth = %s
        ''', (usuario_id, endpoint, p256dh, auth, p256dh, auth))
        
        conn.commit()
        conn.close()
        _avisar_revisar_pronto()
        return jsonify({'success': True, 'mensaje': 'Suscripción guardada'})
        
    except Exception as e:
        print(f"Error guardar suscripción push: {e}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/push/test', methods=['POST'])
def test_push_notification():
    """Envía una notificación de prueba a la usuaria de esta sesión y dice qué pasó"""
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No hay sesión activa'}), 401
    if not os.environ.get('VAPID_PRIVATE_KEY'):
        return jsonify({'success': False, 'motivo': 'servidor'}), 200
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE usuario_id = %s', (usuario_id,))
        subs = cur.fetchall()
        if not subs:
            cur.close(); conn.close()
            return jsonify({'success': False, 'motivo': 'sin_suscripcion'}), 200
        n, vencidas = _enviar_push(subs, '🌸 ¡Listo!', 'Así te van a llegar los recordatorios de tus hábitos.', '/app?ir=habitos')
        for ep in vencidas:
            cur.execute('DELETE FROM push_subscriptions WHERE usuario_id = %s AND endpoint = %s', (usuario_id, ep))
        conn.commit(); cur.close(); conn.close()
        return jsonify({'success': n > 0, 'enviados': n, 'vencidas': len(vencidas), 'total': len(subs),
                        'motivo': None if n > 0 else ('vencida' if vencidas else 'fallo')})
    except Exception as e:
        print(f"Error test push: {e}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/recordatorios/estado', methods=['GET'])
def estado_recordatorios():
    """Para revisar desde la app por qué no llega un recordatorio."""
    usuario_id = session.get('usuario_id')
    if not usuario_id:
        return jsonify({'error': 'No autenticado'}), 401
    from zoneinfo import ZoneInfo
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute('SELECT COUNT(*) AS n FROM push_subscriptions WHERE usuario_id = %s', (usuario_id,))
        n = cur.fetchone()['n']
        cur.execute('SELECT habitos, zona, enviados FROM habitos_config WHERE usuario_id = %s', (usuario_id,))
        c = cur.fetchone() or {}
        cur.close(); conn.close()
        try:
            zona = ZoneInfo(c.get('zona') or 'America/Chicago')
        except Exception:
            zona = ZoneInfo('America/Chicago')
        ahora = datetime.now(zona)
        hoy = ahora.strftime('%Y-%m-%d')
        enviados = c.get('enviados') or {}
        habitos = [{'nombre': h.get('nombre'), 'emoji': h.get('emoji'), 'hora': h.get('hora'), 'enviado_hoy': enviados.get(h.get('id')) == hoy}
                   for h in (c.get('habitos') or []) if h.get('hora')]
        prox = _PROXIMO_REVISAR['cuando']
        return jsonify({'vapid': bool(os.environ.get('VAPID_PRIVATE_KEY')), 'suscripciones': n,
                        'zona': c.get('zona'), 'hora_en_tu_zona': ahora.strftime('%H:%M'), 'habitos': habitos,
                        'proximo': prox.astimezone(zona).strftime('%H:%M') if prox else None}), 200
    except Exception as e:
        print(f'Error estado recordatorios: {e}')
        return jsonify({'error': 'Error en el servidor'}), 500

@app.after_request
def add_no_cache_headers(response):
    """Agrega headers anti-caché a todos los archivos HTML para forzar actualizaciones"""
    if response.content_type and 'html' in response.content_type:
        response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
    return response

@app.route('/api/admin/sesion', methods=['GET'])
def admin_sesion():
    return jsonify({'admin': es_admin()})

@app.route('/api/admin/logout', methods=['POST'])
def admin_logout():
    session.pop('admin_verified', None)
    session.pop('admin_time', None)
    return jsonify({'success': True})

@app.route('/api/admin/login', methods=['POST'])
@limiter.limit("10 per hour")  # Frena los intentos de adivinar la contraseña
def admin_login():
    """Verificar contraseña de admin de forma segura en el servidor"""
    try:
        data = request.get_json(silent=True) or {}
        password = str(data.get('password', ''))
        
        if not ADMIN_PASSWORD:
            print('⚠️ ADMIN_PASSWORD no está configurada en los Secrets: panel admin cerrado')
            return jsonify({'success': False, 'message': '❌ Falta configurar ADMIN_PASSWORD en los Secrets'}), 503
        
        if hmac.compare_digest(password.encode(), ADMIN_PASSWORD.encode()):
            session['admin_verified'] = True
            session['admin_time'] = datetime.now().isoformat()
            return marcar_yo(jsonify({'success': True, 'message': '✅ Acceso Admin concedido'}))
        else:
            return jsonify({'success': False, 'message': '❌ Contraseña incorrecta'}), 401
    except Exception as e:
        print(f"Error admin login: {e}")
        return jsonify({'error': str(e)}), 500

# ============ VOZ DE LOCUTORA (ElevenLabs) ============
# Los mensajes de «Escúchate» con voz natural. La clave de ElevenLabs vive solo en Render (ELEVENLABS_API_KEY).
ELEVEN_KEY = lambda: (os.environ.get('ELEVENLABS_API_KEY') or '').strip()
_CLAVE_LOC = re.compile(r'^l-[a-z]{2,8}-\d{1,3}$')

def _eleven(ruta, datos=None, aceptar='application/json', timeout=60):
    import urllib.request, urllib.error
    req = urllib.request.Request('https://api.elevenlabs.io/v1' + ruta,
                                 data=json.dumps(datos).encode('utf-8') if datos is not None else None,
                                 method='POST' if datos is not None else 'GET',
                                 headers={'xi-api-key': ELEVEN_KEY(), 'Content-Type': 'application/json', 'Accept': aceptar})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception as e:
        return 599, str(e).encode()

def _eleven_hablar(voice_id, texto):
    voice_id = re.sub(r'[^A-Za-z0-9]', '', str(voice_id or ''))[:40]
    return _eleven(f'/text-to-speech/{voice_id}?output_format=mp3_44100_128', {
        'text': str(texto or '')[:1200], 'model_id': 'eleven_multilingual_v2',
        'voice_settings': {'stability': 0.55, 'similarity_boost': 0.75, 'style': 0.15, 'use_speaker_boost': True}}, 'audio/mpeg', 90)

@app.route('/api/locutora', methods=['GET'])
def locutora_lista():
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT clave, huella FROM locutora_audios')
        filas = cur.fetchall(); cur.close(); conn.close()
        return jsonify({c: h for c, h in filas})
    except Exception as e:
        print(f'locutora lista: {e}'); return jsonify({})

@app.route('/api/locutora/<clave>.mp3', methods=['GET'])
def locutora_audio(clave):
    if not _CLAVE_LOC.match(clave or ''):
        return jsonify({'error': 'No encontrado'}), 404
    conn = get_db(); cur = conn.cursor()
    cur.execute('SELECT audio FROM locutora_audios WHERE clave = %s', (clave,))
    fila = cur.fetchone(); cur.close(); conn.close()
    if not fila:
        return jsonify({'error': 'No encontrado'}), 404
    return Response(bytes(fila[0]), mimetype='audio/mpeg', headers={'Cache-Control': 'public, max-age=604800'})

@app.route('/api/admin/locutora/estado', methods=['GET'])
def locutora_estado():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    return jsonify({'clave': bool(ELEVEN_KEY())})

@app.route('/api/admin/locutora/voces', methods=['GET'])
def locutora_voces():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    if not ELEVEN_KEY(): return jsonify({'error': 'Falta ELEVENLABS_API_KEY en Render'}), 400
    st, cuerpo = _eleven('/voices')
    if st != 200: return jsonify({'error': f'ElevenLabs respondió {st}', 'detalle': cuerpo[:300].decode('utf-8', 'ignore')}), 502
    voces = json.loads(cuerpo).get('voices', [])
    return jsonify([{'id': v.get('voice_id'), 'nombre': v.get('name'), 'etiquetas': v.get('labels') or {}, 'muestra': v.get('preview_url')} for v in voces])

@app.route('/api/admin/locutora/probar', methods=['POST'])
@limiter.limit("60 per hour")
def locutora_probar():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    d = request.get_json(silent=True) or {}
    st, cuerpo = _eleven_hablar(d.get('voz'), d.get('texto'))
    if st != 200: return jsonify({'error': f'ElevenLabs respondió {st}', 'detalle': cuerpo[:300].decode('utf-8', 'ignore')}), 502
    return Response(cuerpo, mimetype='audio/mpeg')

SQL_LOC = ("INSERT INTO locutora_audios (clave, huella, audio, updated_at) VALUES (%s, %s, %s, NOW()) "
           "ON CONFLICT (clave) DO UPDATE SET huella = EXCLUDED.huella, audio = EXCLUDED.audio, updated_at = NOW()")

@app.route('/api/admin/locutora/<clave>', methods=['PUT', 'DELETE'])
@limiter.limit("300 per hour")
def locutora_guardar(clave):
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    if not _CLAVE_LOC.match(clave or ''): return jsonify({'error': 'Clave no válida'}), 400
    if request.method == 'DELETE':
        conn = get_db(); cur = conn.cursor()
        cur.execute('DELETE FROM locutora_audios WHERE clave = %s', (clave,)); conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': True})
    d = request.get_json(silent=True) or {}
    st, cuerpo = _eleven_hablar(d.get('voz'), d.get('texto'))
    if st != 200:
        return jsonify({'error': f'ElevenLabs respondió {st}', 'detalle': cuerpo[:300].decode('utf-8', 'ignore')}), 502
    conn = get_db(); cur = conn.cursor()
    cur.execute(SQL_LOC, (clave, str(d.get('huella') or '')[:40], psycopg2.Binary(cuerpo)))
    # la voz elegida queda guardada: el saludo con el nombre de cada usuaria usa la misma
    cur.execute("INSERT INTO ajustes (clave, valor) VALUES ('locutora_voz', %s) ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor",
                (re.sub(r'[^A-Za-z0-9]', '', str(d.get('voz') or ''))[:40],))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True, 'bytes': len(cuerpo)})


# Saludo del ritual de la mañana con el nombre de la usuaria («Buenos días, Vanesa.»).
# Se hace con la voz de locutora la primera vez y se guarda: cada nombre se paga una sola vez.
SALUDOS_RITUAL = {
    "rtcalm": [
        "{n}, respira.",
        "Buenos días, {n}.",
        "{n}, hoy hazlo todo un poquito más lento.",
        "Hola, {n}."
    ],
    "rtenfo": [
        "Hola, {n}.",
        "Buenos días, {n}.",
        "{n}, ¿te acuerdas de ese sueño que tienes?",
        "Arriba, {n}."
    ],
    "rtvali": [
        "{n}, arriba.",
        "Buenos días, {n}.",
        "{n}, mírate al espejo y sostente la mirada.",
        "Hola, {n}."
    ],
    "rtaleg": [
        "Buenos días, {n}.",
        "¡Buenos días, {n}!",
        "{n}, hoy busca las cosas bonitas.",
        "Hola, {n}."
    ],
    "rtamor": [
        "Buen día, {n}.",
        "Buenos días, {n}.",
        "{n}, hoy piensa en alguien que quieres y mándale un mensaje bonito.",
        "Hola, {n}."
    ],
    "rtcrea": [
        "¡{n}!",
        "Buenos días, {n}.",
        "{n}, hoy cambia algo de tu rutina.",
        "Hola, {n}."
    ]
}

# El espejo del alma: las líneas del diálogo que llevan el nombre (las demás van en null)
SALUDOS_RITUAL.update({"esp0": ["Buenos días, {n}.", None, None, None, None, None, None, None, None, None, None, None], "esp1": ["Hola, {n}.", None, None, None, None, None, None, None, None, None, "Ve y brilla, {n}.", None], "esp2": ["Buen día, {n}.", None, None, None, None, None, None, None, None, None, "Disfruta esta calma, {n}.", None], "esp3": ["Hola, {n}.", None, None, None, None, None, None, None, None, None, None, "Llévate este amor todo el día, {n}."], "esp4": ["¡Arriba, {n}!", None, None, None, None, None, None, None, None, None, None, "Sal y conquista tu día, {n}.", None]})

SALUDOS_RITUAL['noche'] = ['Hola, {n}.', 'Buenas noches, {n}.', 'Sueña bonito, {n}.', 'Que tengas una linda noche, {n}.', 'Dulces sueños, {n}.', 'Que descanses, {n}.', 'Hasta mañana, {n}.']   # lecturas para la noche (noche-libro.js)
SALUDOS_RITUAL['carta'] = ['Querida {n}:']   # «Una carta para ti» (amorpropio.js)

def _saludo_audio(uid, e, v):
    """El saludo con el nombre de la usuaria, hecho una vez con ElevenLabs y guardado."""
    if not uid or e not in SALUDOS_RITUAL or not 0 <= v < len(SALUDOS_RITUAL[e]) or not SALUDOS_RITUAL[e][v]: return None
    conn = get_db(); cur = conn.cursor()
    try:
        cur.execute('SELECT nombre FROM usuarios WHERE id = %s', (uid,))
        f = cur.fetchone()
        nombre = re.sub(r'[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]', '', ((f[0] if f else '') or '').strip().split(' ')[0])[:20]
        cur.execute("SELECT valor FROM ajustes WHERE clave = 'locutora_voz'")
        fv = cur.fetchone(); voz = (fv[0] if fv else '') or ''
        if not nombre or not voz: return None
        nombre = nombre[0].upper() + nombre[1:].lower()
        texto = SALUDOS_RITUAL[e][v].replace('{n}', nombre)
        clave = f'{texto.lower()}|{voz}'[:160]   # el mismo saludo se reusa entre secciones
        cur.execute('SELECT audio FROM locutora_saludos WHERE clave = %s', (clave,))
        a = cur.fetchone()
        if a: return bytes(a[0])
        if not ELEVEN_KEY(): return None
        st, datos = _eleven_hablar(voz, texto)
        if st != 200: return None
        cur.execute('INSERT INTO locutora_saludos (clave, audio) VALUES (%s, %s) ON CONFLICT (clave) DO NOTHING', (clave, psycopg2.Binary(datos)))
        conn.commit()
        return datos
    finally:
        cur.close(); conn.close()

@app.route('/api/locutora/saludo/<e>/<int:v>.mp3', methods=['GET'])
@limiter.limit("90 per hour")
def locutora_saludo(e, v):
    datos = _saludo_audio(session.get('usuario_id'), e, v)
    if not datos: return jsonify({'error': 'No disponible'}), 404
    return Response(datos, mimetype='audio/mpeg', headers={'Cache-Control': 'private, max-age=604800'})

# ---------- 💌 Carta de regalo (demo): la voz lee la carta de muestra ----------
# Texto fijo (no se puede pedir otro), se hace una sola vez con la voz de la locutora y queda guardado.
REGALO_DEMO_TEXTO = ('Querida María. Hay personas que llegan a nuestra vida y la hacen más bonita sin darse cuenta. Tú eres una de ellas. '
    'Admiro cómo cuidas a los que amas, y cómo sigues adelante aunque estés cansada. Pero no olvides que tú también mereces ese cuidado: '
    'descansar, que te abracen, que te celebren. Naciste reina, María. No por lo que tienes, sino por quien eres. '
    'Gracias por existir en mi vida. Aquí estoy, siempre. Con todo mi cariño, Ana.')
REGALO_DEMO_EN = ('Dear Maria. Some people come into our lives and make them more beautiful without even realizing it. You are one of them. '
    'I admire how you take care of the people you love and how you keep going even when you are tired. But do not forget that you deserve that care too: '
    'to rest, to be held, to be celebrated. You were born a queen, Maria. Not for what you have, but for who you are. '
    'Thank you for being in my life. I am here, always. With all my love, Anna.')
REGALO_DEMO_NUEVO_EN = ('Dear Mom. Before this new year begins, I wanted to say thank you. Thank you for every hug, every piece of advice, '
    'and every time you believed in me when I could not. May this year bring you peace, health, and lots of moments just for you. You deserve it all. '
    'Here is to you, Mom. To another year together. With all my love, Sophia.')
REGALO_DEMO_MALETA_EN = ('Dear Maria. I am giving you this suitcase full of dreams, so you can make every one of them come true. '
    'You deserve every beautiful thing life has to offer. Here are my wishes for you: open them one by one, and go after each one. '
    'May you visit that place you have always dreamed of. May your family stay close and happy. May your business grow beyond what you imagine. '
    'May this be the year you get the keys to your home. May you never forget the queen you are. May you take care of yourself and treat yourself without guilt. '
    'With all my love, Anna.')
REGALO_DEMO_MALETA = ('Querida María. Te regalo esta maleta llena de sueños, para que los cumplas todos. '
    'Te mereces todo lo bonito que la vida tiene. Aquí van mis deseos para ti: ábrelos uno por uno, y ve por cada uno. '
    'Que conozcas ese lugar que siempre soñaste. Que tu familia siga unida y feliz. Que tu negocio crezca más de lo que imaginas. '
    'Que este año tengas la llave de tu casa. Que nunca olvides la reina que eres. Que te cuides y te consientas sin culpa. '
    'Con todo mi cariño, Ana.')
REGALO_DEMO_NUEVO = ('Querida Mamá. Antes de que empiece este año nuevo, quería decirte gracias. '
    'Gracias por cada abrazo, cada consejo, y cada vez que creíste en mí cuando yo no podía. '
    'Que este año te traiga paz, salud, y muchos momentos solo para ti. Te lo mereces todo. '
    'Brindo por ti, mamá. Por otro año juntas. Con todo mi cariño, Sofía.')

REGALO_DEMO_CUMPLE = ('Querida María. Hoy el mundo celebra que naciste, y yo celebro tenerte en mi vida. '
    'Gracias por tu risa, por tus abrazos y por ser como eres. Que este nuevo año te traiga paz, salud y todo lo que tu corazón sueña. '
    'Naciste reina, María. Hoy y siempre. ¡Feliz cumpleaños! Con todo mi cariño, Ana.')
REGALO_DEMO_MADRES = ('Querida Mamá. Hoy quiero darte las gracias por todo lo que haces sin que nadie lo vea. '
    'Por cada desvelo, cada consejo y cada abrazo que me sostuvo cuando más lo necesitaba. '
    'Todo lo bueno que hay en mí empezó en ti. Feliz Día de las Madres. Te amo. Con todo mi cariño, Sofía.')
REGALO_DEMO_CUMPLE_EN = ('Dear Maria. Today the world celebrates the day you were born, and I celebrate having you in my life. '
    'Thank you for your laugh, your hugs, and for being exactly who you are. May this new year bring you peace, health, and everything your heart dreams of. '
    'You were born a queen, Maria. Today and always. Happy birthday! With all my love, Anna.')
REGALO_DEMO_MADRES_EN = ('Dear Mom. Today I want to thank you for everything you do that no one sees. '
    'For every sleepless night, every piece of advice, and every hug that held me up when I needed it most. '
    'Everything good in me started with you. Happy Mother’s Day. I love you. With all my love, Sophia.')

REGALO_DEMO_CUMPLE_EL = ('Querido Juan. Hoy celebramos el día en que llegaste a este mundo, y yo celebro tenerte en mi vida. '
    'Gracias por tu apoyo, por tus consejos y por estar siempre. Que este nuevo año te traiga salud, paz y todo lo que te propongas. '
    '¡Feliz cumpleaños! Con todo mi cariño, Ana.')
REGALO_DEMO_PADRES = ('Querido Papá. Gracias por cada madrugada, cada sacrificio y cada consejo que me hizo quien soy. '
    'Eres mi ejemplo y mi orgullo. Feliz Día de los Padres. Te quiero mucho. Con todo mi cariño, Sofía.')
REGALO_DEMO_CUMPLE_EL_EN = ('Dear John. Today we celebrate the day you came into this world, and I celebrate having you in my life. '
    'Thank you for your support, your advice, and for always being there. May this new year bring you health, peace, and everything you set out to do. '
    'Happy birthday! With all my love, Anna.')
REGALO_DEMO_PADRES_EN = ('Dear Dad. Thank you for every early morning, every sacrifice, and every piece of advice that made me who I am. '
    'You are my example and my pride. Happy Father’s Day. I love you so much. With all my love, Sophia.')

REGALO_DEMO_VALENTIN = ('Querido Daniel. Hay días buenos y días difíciles, pero contigo todos valen la pena. '
    'Gracias por tu paciencia, por hacerme reír y por quererme tal como soy. '
    'Esta caja guarda algunas de las razones por las que te quiero. Feliz San Valentín, mi amor. Con todo mi cariño, Sofía.')
REGALO_DEMO_VALENTIN_EN = ('Dear Daniel. There are good days and hard days, but with you every one of them is worth it. '
    'Thank you for your patience, for making me laugh, and for loving me just as I am. '
    'This box holds a few of the reasons why I love you. Happy Valentine’s Day, my love. With all my love, Sophia.')

@app.route('/api/regalo/demo-voz.mp3', methods=['GET'])
@limiter.limit("60 per hour")
def regalo_demo_voz():
    conn = get_db(); cur = conn.cursor()
    try:
        cur.execute("SELECT valor FROM ajustes WHERE clave = 'locutora_voz'")
        fv = cur.fetchone(); voz = (fv[0] if fv else '') or ''
        if not voz: return jsonify({'error': 'Sin voz'}), 404
        tema = request.args.get('tema') if request.args.get('tema') in ('nuevo', 'maleta', 'en', 'nuevo-en', 'maleta-en', 'cumple', 'madres', 'cumple-en', 'madres-en', 'cumple-el', 'padres', 'cumple-el-en', 'padres-en', 'valentin', 'valentin-en') else ''
        clave = f'regalo-demo-{tema or "1"}|{voz}'
        cur.execute('SELECT audio FROM locutora_saludos WHERE clave = %s', (clave,))
        a = cur.fetchone()
        if a: datos = bytes(a[0])
        else:
            if not ELEVEN_KEY(): return jsonify({'error': 'Sin clave'}), 404
            st, datos = _eleven_hablar(voz, {'nuevo': REGALO_DEMO_NUEVO, 'maleta': REGALO_DEMO_MALETA, 'en': REGALO_DEMO_EN, 'nuevo-en': REGALO_DEMO_NUEVO_EN, 'maleta-en': REGALO_DEMO_MALETA_EN, 'cumple': REGALO_DEMO_CUMPLE, 'madres': REGALO_DEMO_MADRES, 'cumple-en': REGALO_DEMO_CUMPLE_EN, 'madres-en': REGALO_DEMO_MADRES_EN, 'cumple-el': REGALO_DEMO_CUMPLE_EL, 'padres': REGALO_DEMO_PADRES, 'cumple-el-en': REGALO_DEMO_CUMPLE_EL_EN, 'padres-en': REGALO_DEMO_PADRES_EN, 'valentin': REGALO_DEMO_VALENTIN, 'valentin-en': REGALO_DEMO_VALENTIN_EN}.get(tema, REGALO_DEMO_TEXTO))
            if st != 200: return jsonify({'error': 'No se pudo'}), 502
            cur.execute('INSERT INTO locutora_saludos (clave, audio) VALUES (%s, %s) ON CONFLICT (clave) DO NOTHING', (clave, psycopg2.Binary(datos)))
            conn.commit()
        return Response(datos, mimetype='audio/mpeg', headers={'Cache-Control': 'public, max-age=86400'})
    finally:
        cur.close(); conn.close()

def _carta_hablar(voz, texto):
    """La voz de la carta, en un mp3 liviano (la voz se oye bien y ocupa poco en la base de datos)."""
    voice_id = re.sub(r'[^A-Za-z0-9]', '', str(voz or ''))[:40]
    return _eleven(f'/text-to-speech/{voice_id}?output_format=mp3_22050_32', {
        'text': str(texto or '')[:1200], 'model_id': 'eleven_multilingual_v2',
        'voice_settings': {'stability': 0.55, 'similarity_boost': 0.75, 'style': 0.15, 'use_speaker_boost': True}}, 'audio/mpeg', 90)

def _voz_locutora(cur):
    if not ELEVEN_KEY(): return ''
    cur.execute("SELECT valor FROM ajustes WHERE clave = 'locutora_voz'")
    f = cur.fetchone(); return (f[0] if f else '') or ''

cartas_confirmar = cartas.instalar(app, get_db, limiter, stripe, lambda: APP_URL or request.host_url.rstrip('/'),
                                   _carta_hablar, _voz_locutora, _avisar_venta, es_duena=es_admin)

# ---------- 📖 Lecturas para la noche: todo el capítulo en un solo audio ----------
# Un solo archivo sigue sonando con la pantalla apagada (frase por frase, el teléfono lo cortaría).
_MP3_BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
_MP3_BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
_MP3_SR = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}

def _mp3_limpio(b):
    """Quita etiquetas ID3 y el cuadro Xing/Info (si quedara en medio, el teléfono creería que el audio termina antes).
    Devuelve (bytes, segundos, mono)."""
    b = bytes(b or b'')
    if b[:3] == b'ID3' and len(b) > 10:
        b = b[10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | (b[9] & 127)):]
    if b[-128:-125] == b'TAG': b = b[:-128]
    out, i, seg, mono, primero = bytearray(), 0, 0.0, None, True
    n = len(b)
    while i + 4 <= n:
        if b[i] != 0xFF or (b[i + 1] & 0xE0) != 0xE0:
            i += 1; continue
        ver, capa = (b[i + 1] >> 3) & 3, (b[i + 1] >> 1) & 3
        bri, sri, pad = b[i + 2] >> 4, (b[i + 2] >> 2) & 3, (b[i + 2] >> 1) & 1
        if ver == 1 or capa != 1 or bri in (0, 15) or sri == 3:
            i += 1; continue
        sr = _MP3_SR[ver][sri]
        br = (_MP3_BR1 if ver == 3 else _MP3_BR2)[bri] * 1000
        largo = (144 if ver == 3 else 72) * br // sr + pad
        if largo < 24 or i + largo > n + 4:
            i += 1; continue
        cuadro = b[i:i + largo]
        if primero and (b'Xing' in cuadro[:64] or b'Info' in cuadro[:64] or b'VBRI' in cuadro[:64]):
            primero = False; i += largo; continue
        primero = False
        if mono is None: mono = (b[i + 3] >> 6) == 3
        out += cuadro; seg += (1152 if ver == 3 else 576) / sr; i += largo
    return bytes(out), seg, bool(mono)

_SILENCIO = {}
def _silencio(mono, segundos):
    k = 1 if mono else 2
    if k not in _SILENCIO:
        try:
            with open(os.path.join(app.root_path, 'static', 'audio', f'silencio-{k}.mp3'), 'rb') as f:
                _SILENCIO[k] = _mp3_limpio(f.read())
        except Exception:
            _SILENCIO[k] = (b'', 1.0, mono)
    datos, dur, _ = _SILENCIO[k]
    if not datos or segundos <= 0: return b'', 0.0
    veces = max(1, int(round(segundos / (dur or 1))))
    return datos * veces, dur * veces

_NOCHE_CACHE = {}   # id -> bytes (los últimos capítulos armados, en memoria de este trabajador)
# Render corre 2 trabajadores y se reinicia en cada cambio: por eso se guarda una notita chiquita (qué partes van,
# nunca el audio) para que cualquier trabajador pueda volver a armar el capítulo. Se borra sola a los 2 días.

def _noche_construir(uid, segs):
    claves = [str(x.get('c')) for x in segs if isinstance(x, dict) and x.get('c') and _CLAVE_LOC.match(str(x.get('c')))]
    audios = {}
    if claves:
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT clave, huella, audio FROM locutora_audios WHERE clave = ANY(%s)', (claves,))
        audios = {c: (h, bytes(a)) for c, h, a in cur.fetchall()}
        cur.close(); conn.close()
    trozos, tiempos, t, mono, con_voz = [], [], 0.0, None, 0
    for x in segs:
        if not isinstance(x, dict): tiempos.append(None); continue
        crudo = None
        if 's' in x:
            try: crudo = _saludo_audio(uid, 'noche', int(x.get('s')))
            except Exception: crudo = None
            if not crudo and x.get('c') in audios: crudo = audios[x['c']][1]
        elif x.get('c') in audios and (not x.get('h') or audios[x['c']][0] == x.get('h')):
            crudo = audios[x['c']][1]
        if not crudo: tiempos.append(None); continue
        datos, dur, m = _mp3_limpio(crudo)
        if not datos: tiempos.append(None); continue
        if mono is None: mono = m
        tiempos.append(round(t, 2)); trozos.append(datos); t += dur; con_voz += 1
        try: pausa = min(4.0, max(0.0, float(x.get('p', 1))))
        except (TypeError, ValueError): pausa = 1.0
        sil, ds = _silencio(mono, pausa)
        if sil: trozos.append(sil); t += ds
    return b''.join(trozos), tiempos, t, con_voz

def _noche_guardar_cache(aid, datos):
    _NOCHE_CACHE[aid] = datos
    while len(_NOCHE_CACHE) > 6: _NOCHE_CACHE.pop(next(iter(_NOCHE_CACHE)))

@app.route('/api/noche/armar', methods=['POST'])
@limiter.limit("60 per hour")
def noche_armar():
    uid = session.get('usuario_id')
    if not uid: return jsonify({'error': 'No autenticado'}), 401
    segs = (request.get_json(silent=True) or {}).get('segs') or []
    if not isinstance(segs, list) or not segs or len(segs) > 160:
        return jsonify({'error': 'Datos inválidos'}), 400
    segs = [{k: x[k] for k in ('c', 'h', 'p', 's') if k in x} for x in segs if isinstance(x, dict)]
    datos, tiempos, t, con_voz = _noche_construir(uid, segs)
    if not con_voz: return jsonify({'ok': False, 'tiempos': tiempos}), 200
    aid = hashlib.sha256(json.dumps([uid, segs], sort_keys=True).encode() + datos[:4096] + str(len(datos)).encode()).hexdigest()[:20]
    _noche_guardar_cache(aid, datos)
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute("DELETE FROM noche_armados WHERE creado < NOW() - INTERVAL '2 days'")
        cur.execute('INSERT INTO noche_armados (aid, uid, segs) VALUES (%s, %s, %s) ON CONFLICT (aid) DO UPDATE SET creado = NOW()', (aid, uid, json.dumps(segs)))
        conn.commit(); cur.close(); conn.close()
    except Exception as e:
        print(f'noche armados: {e}')
    return jsonify({'ok': True, 'id': aid, 'tiempos': tiempos, 'duracion': round(t, 2)}), 200

@app.route('/api/noche/<aid>.mp3', methods=['GET'])
def noche_audio(aid):
    datos = _NOCHE_CACHE.get(aid)
    if not datos and re.fullmatch(r'[0-9a-f]{20}', aid or ''):   # lo armó el otro trabajador o el servidor se reinició: se vuelve a armar
        try:
            conn = get_db(); cur = conn.cursor()
            cur.execute('SELECT uid, segs FROM noche_armados WHERE aid = %s', (aid,))
            f = cur.fetchone(); cur.close(); conn.close()
            if f:
                segs = f[1] if isinstance(f[1], list) else json.loads(f[1])
                d, _, _, cv = _noche_construir(f[0], segs)
                if cv: datos = d; _noche_guardar_cache(aid, datos)
        except Exception as e:
            print(f'noche rearmar: {e}')
    if not datos: return jsonify({'error': 'Vuelve a abrir la lectura'}), 404
    rango, total = request.headers.get('Range'), len(datos)
    if rango:
        m = re.match(r'bytes=(\d*)-(\d*)', rango)
        if m:
            ini = int(m.group(1)) if m.group(1) else max(0, total - int(m.group(2) or 0))
            fin = int(m.group(2)) if m.group(1) and m.group(2) else total - 1
            fin = min(fin, total - 1)
            if ini <= fin:
                r = Response(datos[ini:fin + 1], 206, mimetype='audio/mpeg')
                r.headers['Content-Range'] = f'bytes {ini}-{fin}/{total}'; r.headers['Accept-Ranges'] = 'bytes'
                r.headers['Cache-Control'] = 'private, max-age=3600'
                return r
    r = Response(datos, mimetype='audio/mpeg'); r.headers['Accept-Ranges'] = 'bytes'; r.headers['Cache-Control'] = 'private, max-age=3600'
    return r

@app.before_request
def _contar_tienda():
    if request.method == 'GET' and request.path in ('/tienda', '/papeleria'):
        contar_visita('tienda')

# ============ FLIPBOOK: el PDF vive en el Google Drive de la clienta, aquí solo se muestra ============
# No se guarda nada en la base de datos. Solo una copia corta en memoria para no pedirlo a Drive a cada rato.
FLIPBOOK_MAX = 40 * 1024 * 1024
_fb_cache = {}   # id -> (hora, bytes)
def _fb_drive(fid):
    import urllib.request
    ahora = time.time()
    c = _fb_cache.get(fid)
    if c and ahora - c[0] < 600: return 200, c[1]
    urls = [f'https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t',
            f'https://drive.google.com/uc?export=download&id={fid}']
    for u in urls:
        try:
            req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (NacioLaReina Flipbook)'})
            with urllib.request.urlopen(req, timeout=40) as r:
                datos = r.read(FLIPBOOK_MAX + 1)
            if len(datos) > FLIPBOOK_MAX: return 413, b''
            if datos[:5] == b'%PDF-':
                # memoria corta: como mucho ~60 MB entre todos
                while _fb_cache and sum(len(v[1]) for v in _fb_cache.values()) + len(datos) > 60 * 1024 * 1024:
                    _fb_cache.pop(min(_fb_cache, key=lambda k: _fb_cache[k][0]))
                _fb_cache[fid] = (ahora, datos)
                return 200, datos
        except Exception as e:
            print(f'flipbook drive {fid}: {e}')
    return 404, b''

@app.route('/api/flipbook/drive/<fid>.pdf', methods=['GET'])
@limiter.limit("120 per hour")
def flipbook_drive(fid):
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,80}', fid):
        return jsonify({'error': 'Enlace no válido'}), 400
    st, datos = _fb_drive(fid)
    if st == 413: return jsonify({'error': 'El PDF pesa más de 40 MB'}), 413
    if st != 200: return jsonify({'error': 'No pudimos abrir el PDF. Revisa que en Drive esté compartido con «Cualquier persona con el enlace».'}), 404
    return Response(datos, mimetype='application/pdf', headers={'Cache-Control': 'public, max-age=600', 'Content-Disposition': 'inline'})

@app.route('/catalogo')
@limiter.exempt
def catalogo_pagina():
    contar_visita('catalogo')
    r = send_from_directory('.', 'catalogo.html')
    r.headers['Cache-Control'] = 'no-cache'
    return r

@app.route('/flipbook')
@limiter.exempt
def flipbook_pagina():
    contar_visita('flipbook')
    r = send_from_directory('.', 'flipbook.html')
    r.headers['Cache-Control'] = 'no-cache'
    return r

@app.route('/api/estado-publico', methods=['GET'])
@limiter.exempt
def estado_publico():
    return jsonify({'registro_abierto': registro_abierto()})

@app.route('/api/admin/panel', methods=['GET'])
def admin_panel_datos():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor()
    def uno(sql, a=()):
        try: cur.execute(sql, a); f = cur.fetchone(); return (f[0] if f else 0) or 0
        except Exception: conn.rollback(); return 0
    def filas(sql, a=()):
        try: cur.execute(sql, a); return cur.fetchall()
        except Exception: conn.rollback(); return []
    d = {
        'registro_abierto': registro_abierto(),
        'premium_activo': not TODO_ABIERTO,
        'usuarias': {'total': uno('SELECT COUNT(*) FROM usuarios'),
                     'hoy': uno("SELECT COUNT(*) FROM usuarios WHERE fecha_registro >= CURRENT_DATE"),
                     'semana': uno("SELECT COUNT(*) FROM usuarios WHERE fecha_registro >= NOW() - INTERVAL '7 days'"),
                     'mes': uno("SELECT COUNT(*) FROM usuarios WHERE fecha_registro >= NOW() - INTERVAL '30 days'"),
                     'recientes': [{'nombre': n, 'email': e, 'fecha': f.isoformat() if f else None} for n, e, f in
                                   filas('SELECT nombre, email, fecha_registro FROM usuarios ORDER BY fecha_registro DESC NULLS LAST LIMIT 12')]},
        'lista': {'total': uno('SELECT COUNT(*) FROM lista_espera'),
                  'semana': uno("SELECT COUNT(*) FROM lista_espera WHERE fecha_registro >= NOW() - INTERVAL '7 days'"),
                  'recientes': [{'nombre': n, 'email': e, 'fecha': f.isoformat() if f else None} for n, e, f in
                                filas('SELECT nombre, email, fecha_registro FROM lista_espera ORDER BY fecha_registro DESC LIMIT 12')]},
        'premium': uno("SELECT COUNT(*) FROM premium_usuarios WHERE estado = 'activo'"),
        'tienda': {'ventas': uno("SELECT COUNT(*) FROM tienda_pedidos WHERE estado IN ('pagado','enviado')"),
                   'total_cents': uno("SELECT COALESCE(SUM(monto_cents),0) FROM tienda_pedidos WHERE estado IN ('pagado','enviado')")},
        'visitas': {},
        'dias': [],
    }
    d['fuentes'] = [{'fuente': f_, 'n': n_} for f_, n_ in filas("SELECT fuente, SUM(unicas) FROM visitas_fuente WHERE dia > CURRENT_DATE - 30 AND fuente <> 'interno' GROUP BY fuente ORDER BY 2 DESC")]
    d['llaves'] = {'vendidas': uno("SELECT COUNT(*) FROM tienda_llaves WHERE pedido_id IS NOT NULL AND activa"), 'regaladas': uno("SELECT COUNT(*) FROM tienda_llaves WHERE pedido_id IS NULL")}
    for pag in ('portada', 'app', 'tienda', 'journal', 'diario', 'flipbook', 'catalogo', 'planner'):
        d['visitas'][pag] = {
            'hoy': uno("SELECT COALESCE(SUM(unicas),0) FROM visitas WHERE pagina = %s AND dia = CURRENT_DATE", (pag,)),
            'semana': uno("SELECT COALESCE(SUM(unicas),0) FROM visitas WHERE pagina = %s AND dia > CURRENT_DATE - 7", (pag,)),
            'mes': uno("SELECT COALESCE(SUM(unicas),0) FROM visitas WHERE pagina = %s AND dia > CURRENT_DATE - 30", (pag,)),
            'vistas_mes': uno("SELECT COALESCE(SUM(vistas),0) FROM visitas WHERE pagina = %s AND dia > CURRENT_DATE - 30", (pag,)),
        }
    por_dia = {(str(dd), p): u for dd, p, u in filas("SELECT dia, pagina, unicas FROM visitas WHERE dia > CURRENT_DATE - 14")}
    regs = {str(dd): n for dd, n in filas("SELECT fecha_registro::date, COUNT(*) FROM lista_espera WHERE fecha_registro > CURRENT_DATE - 14 GROUP BY 1")}
    for k in range(13, -1, -1):
        dd = str(date.today() - timedelta(days=k))
        d['dias'].append({'dia': dd, 'portada': por_dia.get((dd, 'portada'), 0), 'app': por_dia.get((dd, 'app'), 0), 'lista': regs.get(dd, 0)})
    cur.close(); conn.close()
    return jsonify(d)

@app.route('/api/admin/registro', methods=['POST'])
def admin_registro():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    abierto = bool((request.get_json(silent=True) or {}).get('abierto'))
    conn = get_db(); cur = conn.cursor()
    cur.execute("INSERT INTO ajustes (clave, valor) VALUES ('registro_abierto', %s) ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor", ('1' if abierto else '0',))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True, 'registro_abierto': abierto})

@app.route('/admin/voz')
@limiter.exempt
def admin_voz():
    r = send_from_directory('.', 'admin-voz.html')
    r.headers['Cache-Control'] = 'no-store'
    return r


# ============ MÚSICA (Eleven Music, sin problemas de derechos) ============
# Eyre genera las pistas desde /admin/musica; se guardan en Neon y la app las reproduce.
MUSICA_CATS = {'calma': 'Calma', 'meditar': 'Meditar', 'dormir': 'Dormir', 'energia': 'Energía', 'amor': 'Amor propio', 'orar': 'Orar'}

@app.route('/api/musica', methods=['GET'])
def musica_lista():
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('SELECT id, titulo, categoria, duracion FROM musica_pistas WHERE activo ORDER BY orden, id')
        filas = cur.fetchall(); cur.close(); conn.close()
        return jsonify([{'id': i, 'titulo': t, 'categoria': c, 'cat_nombre': MUSICA_CATS.get(c, c), 'duracion': d} for i, t, c, d in filas])
    except Exception as e:
        print(f'musica lista: {e}'); return jsonify([])

@app.route('/api/musica/<int:pid>.mp3', methods=['GET'])
@limiter.exempt
def musica_audio(pid):
    conn = get_db(); cur = conn.cursor()
    cur.execute('SELECT audio FROM musica_pistas WHERE id = %s', (pid,))
    fila = cur.fetchone(); cur.close(); conn.close()
    if not fila: return jsonify({'error': 'No encontrado'}), 404
    datos = bytes(fila[0]); total = len(datos)
    cab = {'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=2592000'}
    m = re.match(r'bytes=(\d*)-(\d*)$', request.headers.get('Range', ''))
    if m and (m.group(1) or m.group(2)):
        if m.group(1):
            ini = int(m.group(1)); fin = min(int(m.group(2)) if m.group(2) else total - 1, total - 1)
        else:
            ini = max(0, total - int(m.group(2))); fin = total - 1
        if ini >= total or ini > fin:
            return Response(status=416, headers={'Content-Range': f'bytes */{total}'})
        cab['Content-Range'] = f'bytes {ini}-{fin}/{total}'
        return Response(datos[ini:fin + 1], 206, mimetype='audio/mpeg', headers=cab)
    return Response(datos, mimetype='audio/mpeg', headers=cab)

@app.route('/api/admin/musica', methods=['GET'])
def musica_admin_lista():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor()
    cur.execute('SELECT id, titulo, categoria, prompt, duracion, activo, orden, octet_length(audio) FROM musica_pistas ORDER BY orden, id')
    filas = cur.fetchall(); cur.close(); conn.close()
    return jsonify({'clave': bool(ELEVEN_KEY()), 'categorias': MUSICA_CATS, 'pistas': [
        {'id': f[0], 'titulo': f[1], 'categoria': f[2], 'prompt': f[3], 'duracion': f[4], 'activo': f[5], 'orden': f[6], 'bytes': f[7]} for f in filas]})

@app.route('/api/admin/musica/generar', methods=['POST'])
@limiter.limit("30 per hour")
def musica_generar():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    if not ELEVEN_KEY(): return jsonify({'error': 'Falta ELEVENLABS_API_KEY en Render'}), 400
    d = request.get_json(silent=True) or {}
    titulo = str(d.get('titulo') or '').strip()[:80]
    prompt = str(d.get('prompt') or '').strip()[:2000]
    cat = d.get('categoria') if d.get('categoria') in MUSICA_CATS else 'calma'
    seg = max(30, min(180, int(d.get('segundos') or 120)))
    if not titulo or not prompt: return jsonify({'error': 'Ponle título y descripción'}), 400
    st, cuerpo = _eleven('/music?output_format=mp3_44100_128',
                         {'prompt': prompt, 'music_length_ms': seg * 1000, 'force_instrumental': True}, 'audio/mpeg', 110)
    if st != 200 or len(cuerpo) < 1000:
        return jsonify({'error': f'ElevenLabs respondió {st}', 'detalle': cuerpo[:400].decode('utf-8', 'ignore')}), 502
    conn = get_db(); cur = conn.cursor()
    cur.execute('INSERT INTO musica_pistas (titulo, categoria, prompt, duracion, audio, orden) VALUES (%s,%s,%s,%s,%s,(SELECT COALESCE(MAX(orden),0)+1 FROM musica_pistas)) RETURNING id',
                (titulo, cat, prompt, seg, psycopg2.Binary(cuerpo)))
    pid = cur.fetchone()[0]; conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True, 'id': pid, 'bytes': len(cuerpo)})

@app.route('/api/admin/musica/<int:pid>', methods=['PATCH', 'DELETE'])
def musica_editar(pid):
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor()
    if request.method == 'DELETE':
        cur.execute('DELETE FROM musica_pistas WHERE id = %s', (pid,))
    else:
        d = request.get_json(silent=True) or {}
        if 'titulo' in d and str(d['titulo']).strip():
            cur.execute('UPDATE musica_pistas SET titulo = %s WHERE id = %s', (str(d['titulo']).strip()[:80], pid))
        if d.get('categoria') in MUSICA_CATS:
            cur.execute('UPDATE musica_pistas SET categoria = %s WHERE id = %s', (d['categoria'], pid))
        if 'activo' in d:
            cur.execute('UPDATE musica_pistas SET activo = %s WHERE id = %s', (bool(d['activo']), pid))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True})

@app.route('/admin/musica')
@limiter.exempt
def admin_musica():
    r = send_from_directory('.', 'admin-musica.html')
    r.headers['Cache-Control'] = 'no-store'
    return r


# ============ RECETAS DEL PLANNER ============
# Eyre sube fotos para las recetas que ya trae el planner y agrega recetas nuevas desde /admin/recetas.
# Fila con rid de una receta de fábrica (r-fresa…) = solo cambia la foto; rid «n-…» = receta nueva.
REC_GRUPOS = ('Smoothies', 'Bowls', 'Desayunos')

def _rec_lineas(v, n=20, largo=200):
    if isinstance(v, list): v = '\n'.join(str(x) for x in v)
    return [x.strip()[:largo] for x in str(v or '').splitlines() if x.strip()][:n]

@app.route('/api/planner/recetas', methods=['GET'])
@limiter.exempt
def planner_recetas():
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute("""SELECT rid, grupo, titulo, minutos, porciones, ingredientes, pasos, tip, foto IS NOT NULL,
                       EXTRACT(EPOCH FROM cambiado)::BIGINT, EXTRACT(EPOCH FROM creado)::BIGINT FROM planner_recetas ORDER BY creado""")
        filas = cur.fetchall(); cur.close(); conn.close()
        r = jsonify([{'id': f[0], 'g': f[1], 't': f[2], 'min': f[3], 'por': f[4], 'i': _rec_lineas(f[5]), 'p': _rec_lineas(f[6]), 'tip': f[7] or '',
                      'foto': f'/api/planner/receta-foto/{f[0]}.jpg?v={f[9]}' if f[8] else None, 'creado': f[10]} for f in filas])
        r.headers['Cache-Control'] = 'no-store'
        return r
    except Exception as e:
        print(f'recetas lista: {e}'); return jsonify([])

@app.route('/api/planner/receta-foto/<rid>.jpg', methods=['GET'])
@limiter.exempt
def planner_receta_foto(rid):
    conn = get_db(); cur = conn.cursor()
    cur.execute('SELECT foto FROM planner_recetas WHERE rid = %s AND foto IS NOT NULL', (rid[:40],))
    f = cur.fetchone(); cur.close(); conn.close()
    if not f: return jsonify({'error': 'No encontrada'}), 404
    return Response(bytes(f[0]), mimetype='image/jpeg', headers={'Cache-Control': 'public, max-age=31536000, immutable'})

@app.route('/api/admin/recetas', methods=['POST'])
def planner_receta_guardar():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    d = request.get_json(silent=True) or {}
    if d.get('comprobar'): return jsonify({'ok': True})
    rid = re.sub(r'[^a-z0-9-]', '', str(d.get('id') or '').lower())[:40]
    nueva = not rid
    if nueva: rid = 'n-' + secrets.token_hex(4)
    foto = None
    if d.get('foto'):
        try: foto = base64.b64decode(str(d['foto']).split(',')[-1])
        except Exception: return jsonify({'error': 'La foto no se pudo leer'}), 400
        if len(foto) > 900 * 1024 or foto[:3] != b'\xff\xd8\xff': return jsonify({'error': 'La foto debe ser JPG y liviana'}), 400
    conn = get_db(); cur = conn.cursor()
    if rid.startswith('n-'):
        t = str(d.get('t') or '').strip()[:80]
        ingr, pasos = _rec_lineas(d.get('i')), _rec_lineas(d.get('p'))
        if not t or not ingr or not pasos: cur.close(); conn.close(); return jsonify({'error': 'Ponle nombre, ingredientes y pasos'}), 400
        g = d.get('g') if d.get('g') in REC_GRUPOS else 'Desayunos'
        mins = max(1, min(240, int(d.get('min') or 10))); por = max(1, min(12, int(d.get('por') or 1)))
        cur.execute("""INSERT INTO planner_recetas (rid, grupo, titulo, minutos, porciones, ingredientes, pasos, tip, foto)
                       VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                       ON CONFLICT (rid) DO UPDATE SET grupo=EXCLUDED.grupo, titulo=EXCLUDED.titulo, minutos=EXCLUDED.minutos, porciones=EXCLUDED.porciones,
                       ingredientes=EXCLUDED.ingredientes, pasos=EXCLUDED.pasos, tip=EXCLUDED.tip, foto=COALESCE(EXCLUDED.foto, planner_recetas.foto), cambiado=NOW()""",
                    (rid, g, t, mins, por, '\n'.join(ingr), '\n'.join(pasos), str(d.get('tip') or '').strip()[:300], psycopg2.Binary(foto) if foto else None))
    else:
        if not foto: cur.close(); conn.close(); return jsonify({'error': 'Escoge una foto'}), 400
        cur.execute("""INSERT INTO planner_recetas (rid, foto) VALUES (%s,%s)
                       ON CONFLICT (rid) DO UPDATE SET foto=EXCLUDED.foto, cambiado=NOW()""", (rid, psycopg2.Binary(foto)))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True, 'id': rid})

@app.route('/api/admin/recetas/<rid>', methods=['DELETE'])
def planner_receta_borrar(rid):
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor()
    cur.execute('DELETE FROM planner_recetas WHERE rid = %s', (rid[:40],))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True})

@app.route('/admin/recetas')
@limiter.exempt
def admin_recetas():
    r = send_from_directory('.', 'admin-recetas.html')
    r.headers['Cache-Control'] = 'no-store'
    return r


# ============ PROGRAMA DE AFILIADAS (automático con Stripe Connect) ============
# 1) Cada afiliada tiene un enlace naciolareina.com/?ref=CODIGO.
# 2) Quien entra por ese enlace y se registra queda anotada a nombre de la afiliada.
# 3) Cada cobro de Premium de esa persona (invoice.paid) genera una comisión.
# 4) La comisión espera AFILIADO_DIAS_RETENCION días (por si hay reembolso) y luego
#    se transfiere sola a la cuenta Stripe de la afiliada (Stripe Connect Express).
AFI_PORCENTAJE = lambda: max(0, min(90, int(os.environ.get('AFILIADO_PORCENTAJE', '30') or 30)))
AFI_DIAS = lambda: max(0, int(os.environ.get('AFILIADO_DIAS_RETENCION', '30') or 30))
AFI_PAIS = lambda: (os.environ.get('AFILIADO_PAIS', 'US') or 'US').strip().upper()[:2]
_COD_AFI = re.compile(r'^[A-Z0-9]{3,20}$')

def _afi_codigo_nuevo(cur, nombre):
    import unicodedata
    plano = unicodedata.normalize('NFD', (nombre or 'ELLA').split()[0] if (nombre or '').split() else 'ELLA')
    plano = ''.join(ch for ch in plano if unicodedata.category(ch) != 'Mn')
    base = re.sub(r'[^A-Z0-9]', '', plano.upper())[:10] or 'ELLA'
    for i in range(50):
        cod = base if i == 0 else f'{base}{secrets.randbelow(900) + 100}'
        if len(cod) < 3: cod = (cod + 'FLOR')[:6]
        cur.execute('SELECT 1 FROM afiliadas WHERE codigo = %s', (cod,))
        if not cur.fetchone(): return cod
    return 'EF' + secrets.token_hex(4).upper()

@app.route('/api/afiliados/clic', methods=['POST'])
@limiter.limit("120 per hour")
def afi_clic():
    cod = str((request.get_json(silent=True) or {}).get('codigo', '')).upper()
    if not _COD_AFI.match(cod): return jsonify({'ok': False})
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute("UPDATE afiliadas SET clics = clics + 1 WHERE codigo = %s AND estado = 'activa'", (cod,))
        ok = cur.rowcount > 0; conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': ok})
    except Exception as e:
        print(f'afi clic: {e}'); return jsonify({'ok': False})

@app.route('/api/afiliados/atribuir', methods=['POST'])
def afi_atribuir():
    """Anota que esta usuaria llegó por el enlace de una afiliada (solo la primera vez)."""
    uid = session.get('usuario_id')
    cod = str((request.get_json(silent=True) or {}).get('codigo', '')).upper()
    if not uid or not _COD_AFI.match(cod): return jsonify({'ok': False})
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute("SELECT id, usuario_id FROM afiliadas WHERE codigo = %s AND estado = 'activa'", (cod,))
        a = cur.fetchone()
        ok = False
        if a and a[1] != uid:
            cur.execute('SELECT 1 FROM premium_usuarios WHERE usuario_id = %s AND stripe_subscription_id IS NOT NULL', (uid,))
            if not cur.fetchone():   # solo cuentan personas que todavía no habían pagado nunca
                cur.execute('INSERT INTO afiliado_referidos (usuario_id, afiliada_id) VALUES (%s, %s) ON CONFLICT (usuario_id) DO NOTHING', (uid, a[0]))
                ok = cur.rowcount > 0
        conn.commit(); cur.close(); conn.close()
        return jsonify({'ok': ok})
    except Exception as e:
        print(f'afi atribuir: {e}'); return jsonify({'ok': False})

def _afi_de_usuaria(cur, uid):
    cur.execute('SELECT id, codigo, nombre, stripe_account_id, estado, porcentaje, clics, cobros_listos FROM afiliadas WHERE usuario_id = %s', (uid,))
    return cur.fetchone()

@app.route('/api/afiliados/yo', methods=['GET'])
def afi_yo():
    uid = session.get('usuario_id')
    if not uid: return jsonify({'error': 'No autenticado'}), 401
    afi_pagar_vencidas()
    conn = get_db(); cur = conn.cursor()
    a = _afi_de_usuaria(cur, uid)
    if not a:
        cur.close(); conn.close()
        return jsonify({'afiliada': False, 'porcentaje': AFI_PORCENTAJE(), 'dias': AFI_DIAS()})
    aid = a[0]
    # si conectó Stripe, revisar si ya puede recibir pagos
    listos = a[7]
    if a[3] and not listos and stripe.api_key:
        try:
            acc = stripe.Account.retrieve(a[3])
            listos = bool(acc.get('payouts_enabled'))
            if listos: cur.execute('UPDATE afiliadas SET cobros_listos = TRUE WHERE id = %s', (aid,)); conn.commit()
        except Exception as e: print(f'afi cuenta: {e}')
    cur.execute('SELECT COUNT(*) FROM afiliado_referidos WHERE afiliada_id = %s', (aid,)); registradas = cur.fetchone()[0]
    cur.execute('''SELECT COUNT(*) FROM afiliado_referidos r JOIN premium_usuarios p ON p.usuario_id = r.usuario_id
                   WHERE r.afiliada_id = %s AND p.estado = 'activo' ''', (aid,)); activas = cur.fetchone()[0]
    cur.execute('''SELECT estado, COALESCE(SUM(comision_cents), 0) FROM afiliado_comisiones WHERE afiliada_id = %s GROUP BY estado''', (aid,))
    sumas = {e: int(v) for e, v in cur.fetchall()}
    cur.execute('''SELECT comision_cents, estado, creada, disponible_en FROM afiliado_comisiones WHERE afiliada_id = %s ORDER BY creada DESC LIMIT 20''', (aid,))
    ult = [{'monto': c, 'estado': e, 'fecha': f.isoformat() if f else None, 'disponible': d.isoformat() if d else None} for c, e, f, d in cur.fetchall()]
    cur.close(); conn.close()
    base = APP_URL or request.host_url.rstrip('/')
    return jsonify({'afiliada': True, 'codigo': a[1], 'enlace': f'{base}/?ref={a[1]}', 'estado': a[4], 'porcentaje': a[5], 'dias': AFI_DIAS(),
                    'stripe': bool(a[3]), 'cobros_listos': bool(listos), 'clics': a[6], 'registradas': registradas, 'activas': activas,
                    'pendiente': sumas.get('retenida', 0), 'pagado': sumas.get('pagada', 0), 'ultimas': ult})

@app.route('/api/afiliados/unirme', methods=['POST'])
@limiter.limit("10 per hour")
def afi_unirme():
    uid = session.get('usuario_id')
    if not uid: return jsonify({'error': 'No autenticado'}), 401
    conn = get_db(); cur = conn.cursor()
    if _afi_de_usuaria(cur, uid):
        cur.close(); conn.close(); return jsonify({'ok': True})
    cur.execute('SELECT nombre FROM usuarios WHERE id = %s', (uid,)); fila = cur.fetchone()
    cod = _afi_codigo_nuevo(cur, fila[0] if fila else '')
    cur.execute('INSERT INTO afiliadas (usuario_id, codigo, nombre, porcentaje) VALUES (%s, %s, %s, %s)', (uid, cod, fila[0] if fila else '', AFI_PORCENTAJE()))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True, 'codigo': cod})

@app.route('/api/afiliados/conectar', methods=['POST'])
@limiter.limit("20 per hour")
def afi_conectar():
    """Abre el registro de Stripe para que la afiliada ponga sus datos y su banco."""
    uid = session.get('usuario_id')
    if not uid: return jsonify({'error': 'No autenticado'}), 401
    if not stripe.api_key: return jsonify({'error': 'Los cobros todavía no están activos. Vuelve pronto 💗'}), 400
    conn = get_db(); cur = conn.cursor()
    a = _afi_de_usuaria(cur, uid)
    if not a: cur.close(); conn.close(); return jsonify({'error': 'Primero únete al programa'}), 400
    try:
        acc_id = a[3]
        if not acc_id:
            cur.execute('SELECT email FROM usuarios WHERE id = %s', (uid,)); em = (cur.fetchone() or [None])[0]
            acc = stripe.Account.create(type='express', country=AFI_PAIS(), email=em or None,
                                        capabilities={'transfers': {'requested': True}},
                                        business_profile={'product_description': 'Afiliada de Nació la Reina'},
                                        metadata={'usuario_id': uid, 'codigo': a[1]})
            acc_id = acc.id
            cur.execute('UPDATE afiliadas SET stripe_account_id = %s WHERE id = %s', (acc_id, a[0])); conn.commit()
        base = APP_URL or request.host_url.rstrip('/')
        if a[7]:
            enlace = stripe.Account.create_login_link(acc_id).url   # ya conectada: su panel de Stripe
        else:
            enlace = stripe.AccountLink.create(account=acc_id, refresh_url=f'{base}/app?afiliada=reintentar',
                                               return_url=f'{base}/app?afiliada=listo', type='account_onboarding').url
        cur.close(); conn.close()
        return jsonify({'url': enlace})
    except Exception as e:
        cur.execute('SELECT email FROM usuarios WHERE id = %s', (uid,)); _em = ((cur.fetchone() or [''])[0] or '').lower()
        cur.close(); conn.close(); print(f'afi conectar: {e}')
        detalle = (getattr(e, 'user_message', None) or str(e) or '').strip() if _em in _emails_premium_gratis() else ''   # el detalle técnico solo lo ve la dueña
        return jsonify({'error': 'No se pudo abrir Stripe. Intenta de nuevo en un rato.' + (f'\n\nStripe dice: {detalle[:300]}' if detalle else '')}), 500

def afi_registrar_cobro(cur, invoice):
    """Llamado desde el webhook cuando Stripe cobra una factura de Premium."""
    pagado = int(invoice.get('amount_paid') or 0)
    if pagado <= 0: return
    cur.execute('SELECT usuario_id FROM premium_usuarios WHERE stripe_customer_id = %s', (invoice.get('customer'),))
    u = cur.fetchone()
    if not u:   # el aviso del cobro puede llegar antes que el del checkout: se busca en el cliente de Stripe
        try:
            uid = int((stripe.Customer.retrieve(invoice.get('customer')).get('metadata') or {}).get('usuario_id') or 0)
            u = (uid,) if uid else None
        except Exception as e:
            print(f'afi cliente: {e}'); u = None
    if not u: return
    cur.execute('''SELECT a.id, a.porcentaje FROM afiliado_referidos r JOIN afiliadas a ON a.id = r.afiliada_id
                   WHERE r.usuario_id = %s AND a.estado = 'activa' ''', (u[0],))
    a = cur.fetchone()
    if not a: return
    comision = pagado * int(a[1]) // 100
    cur.execute('''INSERT INTO afiliado_comisiones (afiliada_id, usuario_id, invoice_id, charge_id, monto_cents, comision_cents, disponible_en)
                   VALUES (%s, %s, %s, %s, %s, %s, NOW() + make_interval(days => %s)) ON CONFLICT (invoice_id) DO NOTHING''',
                (a[0], u[0], invoice.get('id'), invoice.get('charge'), pagado, comision, AFI_DIAS()))

def afi_anular_por_reembolso(cur, charge):
    cur.execute("UPDATE afiliado_comisiones SET estado = 'anulada' WHERE (charge_id = %s OR invoice_id = %s) AND estado = 'retenida'",
                (charge.get('id'), charge.get('invoice') or '-'))

_afi_ultimo_pago = [0]
def afi_pagar_vencidas(forzar=False):
    """Transfiere a cada afiliada las comisiones que ya pasaron su tiempo de espera. Corre como mucho una vez por hora."""
    if not stripe.api_key: return 0
    if not forzar and time.time() - _afi_ultimo_pago[0] < 3600: return 0
    _afi_ultimo_pago[0] = time.time()
    hechas = 0
    try:
        conn = get_db(); cur = conn.cursor()
        cur.execute('''SELECT c.afiliada_id, a.stripe_account_id, SUM(c.comision_cents), array_agg(c.id)
                       FROM afiliado_comisiones c JOIN afiliadas a ON a.id = c.afiliada_id
                       WHERE c.estado = 'retenida' AND c.disponible_en <= NOW() AND a.stripe_account_id IS NOT NULL AND a.cobros_listos AND a.estado = 'activa'
                       GROUP BY c.afiliada_id, a.stripe_account_id''')
        for aid, acc, total, ids in cur.fetchall():
            if not total or total < 50: continue   # Stripe pide un mínimo; se junta con el próximo mes
            try:
                tr = stripe.Transfer.create(amount=int(total), currency='usd', destination=acc,
                                            description='Comisiones Nació la Reina', metadata={'afiliada_id': aid},
                                            idempotency_key=f'afi-{aid}-{min(ids)}-{max(ids)}-{len(ids)}')
                cur.execute("UPDATE afiliado_comisiones SET estado = 'pagada', transfer_id = %s, pagada_en = NOW() WHERE id = ANY(%s)", (tr.id, ids))
                conn.commit(); hechas += 1
            except Exception as e:
                conn.rollback(); print(f'afi transferencia {aid}: {e}')
        cur.close(); conn.close()
    except Exception as e:
        print(f'afi pagar: {e}')
    return hechas

@app.route('/api/admin/afiliadas', methods=['GET'])
def admin_afiliadas():
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    conn = get_db(); cur = conn.cursor()
    cur.execute('''SELECT a.id, a.codigo, a.nombre, u.email, a.estado, a.porcentaje, a.clics, a.cobros_listos,
                          (SELECT COUNT(*) FROM afiliado_referidos r WHERE r.afiliada_id = a.id),
                          COALESCE((SELECT SUM(comision_cents) FROM afiliado_comisiones c WHERE c.afiliada_id = a.id AND c.estado = 'retenida'), 0),
                          COALESCE((SELECT SUM(comision_cents) FROM afiliado_comisiones c WHERE c.afiliada_id = a.id AND c.estado = 'pagada'), 0),
                          a.creada
                   FROM afiliadas a LEFT JOIN usuarios u ON u.id = a.usuario_id ORDER BY a.creada DESC''')
    filas = [dict(zip(['id', 'codigo', 'nombre', 'email', 'estado', 'porcentaje', 'clics', 'cobros_listos', 'registradas', 'pendiente', 'pagado', 'creada'], f)) for f in cur.fetchall()]
    for f in filas: f['creada'] = f['creada'].isoformat() if f['creada'] else None
    cur.close(); conn.close()
    return jsonify(filas)

@app.route('/api/admin/afiliadas/<int:aid>', methods=['PATCH'])
def admin_afiliada_cambiar(aid):
    if not es_admin(): return jsonify({'error': 'No autorizado'}), 401
    d = request.get_json(silent=True) or {}
    conn = get_db(); cur = conn.cursor()
    if d.get('estado') in ('activa', 'pausada'):
        cur.execute('UPDATE afiliadas SET estado = %s WHERE id = %s', (d['estado'], aid))
    if isinstance(d.get('porcentaje'), int) and 0 <= d['porcentaje'] <= 90:
        cur.execute('UPDATE afiliadas SET porcentaje = %s WHERE id = %s', (d['porcentaje'], aid))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'ok': True})

@app.route('/admin/afiliadas')
@limiter.exempt
def admin_afiliadas_pagina():
    r = send_from_directory('.', 'admin-afiliadas.html')
    r.headers['Cache-Control'] = 'no-store'
    return r


if __name__ == '__main__':
    # Solo para probar en tu computadora (sin HTTPS)
    app.config['SESSION_COOKIE_SECURE'] = False
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)), debug=False)
