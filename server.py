#!/usr/bin/env python3
"""Rajdoot Tour & Travels application server (Python standard library only)."""
from __future__ import annotations
import argparse, hashlib, hmac, json, mimetypes, os, secrets, sqlite3, sys, time, re
from datetime import datetime, timezone, timedelta
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get('RAJDOOT_DB', ROOT / 'data' / 'rajdoot.sqlite3'))
SESSION_HOURS = int(os.environ.get('SESSION_HOURS', '12'))
COOKIE_NAME = 'rajdoot_session'
DEFAULT_SETTINGS = {
    'company': 'Rajdoot Tour & Travels', 'phone': '+91 7006838176',
    'whatsapp': '917006838176', 'email': 'hello@rajdoottourandtravels.com',
    'address': '', 'logo': ''
}
STARTER_PACKAGES = [
 {'id':'kashmir-escape','name':'Kashmir Valley Escape','destination':'Srinagar · Gulmarg · Pahalgam','duration':'5 Nights / 6 Days','price':18999,'category':'Family','badge':'Guest favourite','description':'A refreshing valley holiday with lakes, gardens and mountain views.','image':'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80'},
 {'id':'ladakh-road','name':'Ladakh Road Adventure','destination':'Leh · Nubra · Pangong','duration':'6 Nights / 7 Days','price':26999,'category':'Adventure','badge':'Adventure','description':'Discover dramatic landscapes, high passes and unforgettable open roads.','image':'https://images.unsplash.com/photo-1566837497312-7be4a9c7f3f2?auto=format&fit=crop&w=900&q=80'},
 {'id':'royal-rajasthan','name':'Royal Rajasthan Discovery','destination':'Jaipur · Jodhpur · Jaisalmer','duration':'5 Nights / 6 Days','price':21999,'category':'Leisure','badge':'Heritage','description':'A colourful journey through forts, old cities and desert culture.','image':'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=80'}]

def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db=sqlite3.connect(DB_PATH, timeout=15)
    db.row_factory=sqlite3.Row
    db.execute('PRAGMA foreign_keys=ON')
    db.execute('PRAGMA journal_mode=WAL')
    return db

def init_db():
    with connect() as db:
        db.executescript('''
        CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY CHECK(id=1), username TEXT NOT NULL, salt BLOB NOT NULL, password_hash BLOB NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS packages(id TEXT PRIMARY KEY, name TEXT NOT NULL, destination TEXT NOT NULL, duration TEXT NOT NULL DEFAULT '', price INTEGER NOT NULL DEFAULT 0, category TEXT NOT NULL DEFAULT 'Leisure', badge TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS enquiries(id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', destination TEXT NOT NULL DEFAULT '', travellers INTEGER NOT NULL DEFAULT 1, message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'New', created_at TEXT NOT NULL, consent_at TEXT NOT NULL DEFAULT '');
        CREATE INDEX IF NOT EXISTS enquiries_created_idx ON enquiries(created_at DESC);
        ''')
        cols={r['name'] for r in db.execute('PRAGMA table_info(enquiries)').fetchall()}
        if 'consent_at' not in cols: db.execute("ALTER TABLE enquiries ADD COLUMN consent_at TEXT NOT NULL DEFAULT ''")
        if db.execute('SELECT COUNT(*) FROM packages').fetchone()[0] == 0:
            now=utcnow()
            for p in STARTER_PACKAGES: db.execute('INSERT INTO packages VALUES(?,?,?,?,?,?,?,?,?,?)',(p['id'],p['name'],p['destination'],p['duration'],p['price'],p['category'],p['badge'],p['description'],p['image'],now))
        for k,v in DEFAULT_SETTINGS.items(): db.execute('INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)',(k,v))

        admin_username = os.environ.get('RAJDOOT_ADMIN_USERNAME', '').strip()
    admin_password = os.environ.get('RAJDOOT_ADMIN_PASSWORD', '')

    with connect() as db:
        admin_exists = db.execute(
            'SELECT 1 FROM admins WHERE id=1'
        ).fetchone()

    print(
        'ADMIN_DIAGNOSTIC '
        f'username_present={bool(admin_username)} '
        f'password_present={bool(admin_password)} '
        f'admin_exists={bool(admin_exists)} '
        f'db_path={DB_PATH}',
        flush=True
    )

    if admin_username and admin_password:
        if not admin_exists:
            setup_admin(admin_username, admin_password)

    elif admin_username or admin_password:
        raise RuntimeError(
            'Both RAJDOOT_ADMIN_USERNAME and RAJDOOT_ADMIN_PASSWORD must be set.'
        )

def utcnow(): return datetime.now(timezone.utc).isoformat(timespec='seconds')
def safe_media_url(value):
    value=str(value or '').strip()
    if not value: return ''
    if value.startswith('/assets/') and not any(c in value for c in '\\\"\'<> '): return value[:1000]
    if value.startswith('https://') and not any(c in value for c in '\\\"\'<> '): return value[:1000]
    return ''
def hash_password(password, salt=None):
    salt=salt or secrets.token_bytes(16)
    return salt, hashlib.pbkdf2_hmac('sha256',password.encode(),salt,310000)
def setup_admin(username,password):
    if len(password)<14: raise SystemExit('Use an administrator password of at least 14 characters.')
    salt,digest=hash_password(password)
    with connect() as db:
        db.execute('INSERT INTO admins(id,username,salt,password_hash,created_at) VALUES(1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET username=excluded.username,salt=excluded.salt,password_hash=excluded.password_hash,created_at=excluded.created_at',(username,salt,digest,utcnow()))
        db.execute('DELETE FROM sessions')
    print('Administrator credentials saved. Existing sessions have been revoked.')

LOGIN_ATTEMPTS={}
PUBLIC_ATTEMPTS={}

class Handler(SimpleHTTPRequestHandler):
    server_version='RajdootWeb/1.0'
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
    def log_message(self,fmt,*args): print('%s - %s'%(self.address_string(),fmt%args))
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Referrer-Policy','strict-origin-when-cross-origin')
        self.send_header('X-Frame-Options','DENY'); self.send_header('Permissions-Policy','camera=(), microphone=(), geolocation=()')
        if os.environ.get('COOKIE_SECURE','').lower() in ('1','true','yes'): self.send_header('Strict-Transport-Security','max-age=31536000; includeSubDomains')
        self.send_header('Content-Security-Policy',"default-src 'self' https: data:; img-src 'self' https: data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'")
        super().end_headers()
    def send_json(self,obj,status=200,headers=None):
        body=json.dumps(obj,ensure_ascii=False).encode(); self.send_response(status); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Cache-Control','no-store'); self.send_header('Content-Length',str(len(body)))
        for k,v in (headers or {}).items(): self.send_header(k,v)
        self.end_headers(); self.wfile.write(body)
    def body_json(self):
        n=int(self.headers.get('Content-Length','0'))
        if n>1_000_000: raise ValueError('Request too large')
        return json.loads(self.rfile.read(n) or b'{}')
    def origin_ok(self):
        origin=self.headers.get('Origin')
        if not origin: return True
        return urlparse(origin).netloc == self.headers.get('Host')
    def session(self):
        raw=''
        for part in self.headers.get('Cookie','').split(';'):
            k,_,v=part.strip().partition('=')
            if k==COOKIE_NAME: raw=v
        if not raw: return False
        digest=hashlib.sha256(raw.encode()).hexdigest(); now=int(time.time())
        with connect() as db:
            row=db.execute('SELECT expires_at FROM sessions WHERE token_hash=?',(digest,)).fetchone()
            if not row or row['expires_at']<now:
                db.execute('DELETE FROM sessions WHERE token_hash=?',(digest,)); return False
        return True
    def require_admin(self):
        if not self.session(): self.send_json({'error':'Authentication required'},401); return False
        return True
    def do_GET(self):
        path=urlparse(self.path).path
        if path == '/api/health':
            # A healthy process is not enough: verify SQLite is readable and the
            # application schema has been initialized before reporting readiness.
            try:
                with connect() as db:
                    db.execute('SELECT 1').fetchone()
                    required = {'admins', 'sessions', 'packages', 'settings', 'enquiries'}
                    present = {
                        row['name']
                        for row in db.execute(
                            "SELECT name FROM sqlite_master WHERE type='table'"
                        ).fetchall()
                    }
                    missing = sorted(required - present)
                    if missing:
                        raise sqlite3.DatabaseError(
                            'Missing application tables: ' + ', '.join(missing)
                        )
                return self.send_json({
                    'ok': True,
                    'service': 'rajdoot-tour-travels',
                    'database': 'sqlite',
                    'database_status': 'ready'
                })
            except (sqlite3.Error, OSError) as exc:
                print(f'Health check database failure: {exc}', file=sys.stderr)
                return self.send_json({
                    'ok': False,
                    'service': 'rajdoot-tour-travels',
                    'database': 'unavailable'
                }, 503)
        if path=='/api/packages':
            with connect() as db: rows=db.execute('SELECT * FROM packages ORDER BY name').fetchall()
            return self.send_json([dict(r) for r in rows])
        if path=='/api/settings':
            with connect() as db: rows=db.execute('SELECT key,value FROM settings').fetchall()
            return self.send_json({r['key']:r['value'] for r in rows})
        if path=='/api/admin/session': return self.send_json({'authenticated':self.session()})
        if path.startswith('/api/admin/'):
            if not self.require_admin(): return
            if path=='/api/admin/enquiries':
                with connect() as db: rows=db.execute('SELECT * FROM enquiries ORDER BY created_at DESC').fetchall()
                return self.send_json([dict(r) for r in rows])
            return self.send_json({'error':'Not found'},404)
        return super().do_GET()
    def do_POST(self):
        path=urlparse(self.path).path
        try: data=self.body_json()
        except Exception as e: return self.send_json({'error':str(e)},400)
        if path=='/api/enquiries':
            ip=self.client_address[0]; now=time.time(); recent=[t for t in PUBLIC_ATTEMPTS.get(ip,[]) if now-t<3600]
            if len(recent)>=12: return self.send_json({'error':'Too many enquiries from this connection. Please try again later or contact us on WhatsApp.'},429)
            recent.append(now); PUBLIC_ATTEMPTS[ip]=recent
            name=str(data.get('name','')).strip(); phone=str(data.get('phone','')).strip()
            if not name or len(name)>120 or not phone or len(phone)>30: return self.send_json({'error':'Please provide a valid name and phone number.'},400)
            if data.get('consent') is not True: return self.send_json({'error':'Please accept the privacy notice before submitting.'},400)
            if data.get('email') and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+",str(data.get('email')).strip()): return self.send_json({'error':'Please enter a valid email address.'},400)
            email=str(data.get('email','')).strip(); dest=str(data.get('destination','')).strip(); message=str(data.get('message','')).strip()
            try: travellers=max(1,min(100,int(data.get('travellers',1))))
            except: travellers=1
            eid=secrets.token_urlsafe(18); created=utcnow()
            with connect() as db: db.execute('INSERT INTO enquiries(id,name,phone,email,destination,travellers,message,created_at,consent_at) VALUES(?,?,?,?,?,?,?,?,?)',(eid,name,phone,email[:200],dest[:200],travellers,message[:4000],created,created))
            return self.send_json({'ok':True,'id':eid,'createdAt':created},201)
        if path=='/api/admin/login':
            if not self.origin_ok(): return self.send_json({'error':'Invalid request origin'},403)
            ip=self.client_address[0]; now=time.time(); recent=[t for t in LOGIN_ATTEMPTS.get(ip,[]) if now-t<900]
            if len(recent)>=5: return self.send_json({'error':'Too many sign-in attempts. Wait 15 minutes before trying again.'},429)
            with connect() as db: admin=db.execute('SELECT * FROM admins WHERE id=1').fetchone()
            if not admin: return self.send_json({'error':'Administrator is not configured. Run python server.py create-admin.'},503)
            salt,digest=hash_password(str(data.get('password','')),bytes(admin['salt']))
            if str(data.get('username',''))!=admin['username'] or not hmac.compare_digest(digest,bytes(admin['password_hash'])):
                recent.append(now); LOGIN_ATTEMPTS[ip]=recent
                return self.send_json({'error':'Invalid username or password.'},401)
            LOGIN_ATTEMPTS.pop(ip,None)
            token=secrets.token_urlsafe(32); expires=int(time.time())+SESSION_HOURS*3600; token_hash=hashlib.sha256(token.encode()).hexdigest()
            with connect() as db: db.execute('INSERT INTO sessions VALUES(?,?,?)',(token_hash,int(time.time()),expires))
            secure='; Secure' if os.environ.get('COOKIE_SECURE','').lower() in ('1','true','yes') else ''
            return self.send_json({'ok':True},{'status':200} if False else 200,{'Set-Cookie':f'{COOKIE_NAME}={token}; HttpOnly; SameSite=Strict; Path=/; Max-Age={SESSION_HOURS*3600}{secure}'})
        if path.startswith('/api/admin/'):
            if not self.origin_ok(): return self.send_json({'error':'Invalid request origin'},403)
            if not self.require_admin(): return
            if path=='/api/admin/packages':
                required=('id','name','destination','price')
                if any(not str(data.get(k,'')).strip() for k in required): return self.send_json({'error':'Package ID, name, destination and price are required.'},400)
                try: price=max(0,int(data['price']))
                except: return self.send_json({'error':'Price must be a whole number.'},400)
                vals=[str(data.get(k,''))[:4000] for k in ('id','name','destination','duration')]+[price]+[str(data.get(k,''))[:4000] for k in ('category','badge','description')]+[safe_media_url(data.get('image'))]+[utcnow()]
                with connect() as db: db.execute('INSERT INTO packages VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,destination=excluded.destination,duration=excluded.duration,price=excluded.price,category=excluded.category,badge=excluded.badge,description=excluded.description,image=excluded.image,updated_at=excluded.updated_at',vals)
                return self.send_json({'ok':True})
            if path=='/api/admin/settings':
                allowed=set(DEFAULT_SETTINGS)
                with connect() as db:
                    for k,v in data.items():
                        if k in allowed:
                            value=safe_media_url(v) if k=='logo' else str(v)[:4000]
                            db.execute('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',(k,value))
                return self.send_json({'ok':True})
        return self.send_json({'error':'Not found'},404)
    def do_DELETE(self):
        path=urlparse(self.path).path
        if not self.origin_ok(): return self.send_json({'error':'Invalid request origin'},403)
        if not self.require_admin(): return
        if path.startswith('/api/admin/packages/'):
            pid=unquote(path.rsplit('/',1)[-1])
            with connect() as db: db.execute('DELETE FROM packages WHERE id=?',(pid,))
            return self.send_json({'ok':True})
        if path.startswith('/api/admin/enquiries/'):
            eid=unquote(path.rsplit('/',1)[-1])
            with connect() as db: db.execute('DELETE FROM enquiries WHERE id=?',(eid,))
            return self.send_json({'ok':True})
        return self.send_json({'error':'Not found'},404)
    def do_PATCH(self):
        path=urlparse(self.path).path
        if not self.origin_ok(): return self.send_json({'error':'Invalid request origin'},403)
        if not self.require_admin(): return
        try: data=self.body_json()
        except Exception as e: return self.send_json({'error':str(e)},400)
        if path.startswith('/api/admin/enquiries/'):
            eid=unquote(path.rsplit('/',1)[-1]); status=str(data.get('status','New'))
            if status not in ('New','Contacted','Quoted','Closed'): return self.send_json({'error':'Invalid status'},400)
            with connect() as db: db.execute('UPDATE enquiries SET status=? WHERE id=?',(status,eid))
            return self.send_json({'ok':True})
        return self.send_json({'error':'Not found'},404)
    def do_DELETE_SESSION(self): pass
    def do_PUT(self): return self.send_json({'error':'Method not allowed'},405)
    def do_OPTIONS(self): self.send_response(204); self.send_header('Allow','GET, POST, PATCH, DELETE, OPTIONS'); self.end_headers()
    def do_HEAD(self): return super().do_HEAD()

# Logout is handled as a POST so cookies cannot be cleared cross-site via a GET.
_original_post=Handler.do_POST
def post_with_logout(self):
    if urlparse(self.path).path=='/api/admin/logout':
        if not self.origin_ok(): return self.send_json({'error':'Invalid request origin'},403)
        raw=''
        for part in self.headers.get('Cookie','').split(';'):
            k,_,v=part.strip().partition('=')
            if k==COOKIE_NAME: raw=v
        if raw:
            with connect() as db: db.execute('DELETE FROM sessions WHERE token_hash=?',(hashlib.sha256(raw.encode()).hexdigest(),))
        return self.send_json({'ok':True},200,{'Set-Cookie':f'{COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'})
    return _original_post(self)
Handler.do_POST=post_with_logout

class Server(ThreadingHTTPServer): daemon_threads=True

def main():
    parser=argparse.ArgumentParser(); sub=parser.add_subparsers(dest='cmd')
    c=sub.add_parser('create-admin'); c.add_argument('--username',default='admin'); c.add_argument('--password')
    sub.add_parser('serve'); args=parser.parse_args(); init_db()
    if args.cmd=='create-admin':
        import getpass
        pw=args.password or getpass.getpass('New admin password (min 14 chars): '); setup_admin(args.username,pw); return
    host=os.environ.get('HOST','127.0.0.1'); port=int(os.environ.get('PORT','8000'))
    print(f'Rajdoot running at http://{host}:{port}  |  DB: {DB_PATH}')
    Server((host,port),Handler).serve_forever()
if __name__=='__main__': main()
