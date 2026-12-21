# Rajdoot Tour & Travels

A standalone website and small server-side application. It uses only Python's standard library and SQLite; no Apper subscription, paid website builder, Node packages or third-party backend SDK is required.

## Included

- Responsive emerald/green and gold travel website.
- Kashmir, Ladakh and Rajasthan starter package catalogue.
- Customer enquiry form stored server-side in SQLite, with required privacy consent.
- Secure administrator sign-in; password hashes use PBKDF2-HMAC-SHA256 (310,000 iterations), random salts, and passwords are never stored in plaintext.
- HttpOnly, SameSite=Strict session cookie, 12-hour default session expiry, server-side session revocation on logout, origin checks and basic login/enquiry rate limits.
- Admin enquiry inbox with status tracking and CSV export.
- Shared package management, CSV import/export, and editable company contact settings.
- Dockerfile for deployment to a Python-capable host with persistent disk storage.

## Run locally on Windows

Requires Python 3.10 or newer. Open PowerShell in this folder:

```powershell
python --version
python server.py create-admin --username admin
```

Enter a strong password of at least 14 characters when prompted. Then start the server:

```powershell
python server.py serve
```

Open <http://127.0.0.1:8000>. Use the **Management** link at the bottom to sign in. The default username is `admin`; the password is the one you created. There is no default password.

To change/reset the admin password later, run `python server.py create-admin --username admin` again. This revokes all existing admin sessions.

## Database and backups

By default, SQLite is stored at `data/rajdoot.sqlite3`. Set `RAJDOOT_DB` to a durable path on the hosting platform. Back up this database file regularly; stop writes or use SQLite's backup mechanism for consistent backups. Never commit the database or `.env` file.

## Deploy

Deploy the folder as a Docker application on a host that supports persistent storage. The included Dockerfile listens on `0.0.0.0:$PORT` and expects a persistent volume mounted at `/var/lib/rajdoot`. Set `COOKIE_SECURE=true` when served over HTTPS (the Dockerfile default). Create the administrator once after the persistent volume is attached, using the host's shell/console:

```sh
python server.py create-admin --username admin
```

Do not deploy this as a static-only site (for example, plain GitHub Pages or Cloudflare Pages static hosting): the enquiry API, authentication and database require the Python server. A free static hosting plan alone cannot run this backend or guarantee durable customer enquiry storage. No public hosting account, credentials or persistent cloud database was available in this build session, so no public URL has been deployed or reserved.

## Logo

The owner-supplied official Rajdoot eagle crest is installed at `assets/rajdoot-crest.webp` and displayed in the site header and footer. Company settings may optionally override it with a safe image URL.

## Production launch checklist

- Verify the business address and email before public launch.
- Deploy behind HTTPS with a persistent disk and configure `COOKIE_SECURE=true`.
- Create the administrator password via the server console; do not share it in chat or source control.
- Set up automated encrypted database backups and test restoration.
- Add monitoring, a spam-control strategy (for example CAPTCHA/edge protection), and a formal retention/deletion schedule.
- Have the privacy notice and applicable Indian data-protection obligations reviewed by the business owner/legal adviser.
- Test on the actual hosting provider, custom domain (later), mobile devices and real enquiry delivery before advertising the site.

## API overview

- `GET /api/health` (checks SQLite connectivity and required tables; returns 503 if unavailable), `/api/packages`, `/api/settings`
- `POST /api/enquiries` (public; requires privacy consent)
- `POST /api/admin/login`, `POST /api/admin/logout`
- `GET /api/admin/session`, `/api/admin/enquiries`
- `POST /api/admin/packages`, `DELETE /api/admin/packages/{id}`
- `PATCH /api/admin/enquiries/{id}` (status), `DELETE /api/admin/enquiries/{id}`
- `POST /api/admin/settings`

The admin APIs require a valid server-side session.
