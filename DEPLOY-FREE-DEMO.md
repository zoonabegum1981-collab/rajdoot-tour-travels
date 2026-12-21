# Render free demo deployment

`render.yaml` is at the repository root. The app uses Python's standard library only, so no requirements file is needed.

1. Extract this ZIP. The files inside the ZIP are the repository-root contents.
2. Create a GitHub repository and upload these files and folders directly (do not put them inside another nested project folder).
3. In Render choose **New → Blueprint**, connect that repository, and apply the Blueprint.
4. After deployment, open the Render service Shell and create the administrator: `python server.py create-admin --username admin`. Choose a strong unique password; do not put it in GitHub or share it in chat.
5. Test `/api/health`, homepage, logo, admin login and enquiry flow.

## Demo-only warning

This Blueprint intentionally uses Render Free with no persistent disk. Its local SQLite database is ephemeral and may be lost on restart, redeploy or service replacement. Do not collect real customer enquiries or rely on this instance for business records. Before public business use, configure paid persistent storage or a managed durable database, backups, monitoring and recovery testing.


## Database readiness and persistence

`/api/health` now runs a SQLite query and verifies that the required application
tables exist. It returns HTTP 503 when SQLite is unavailable or the schema is
incomplete, so Render will not treat a broken database as healthy.

The free Blueprint remains a demonstration deployment: `/var/lib/rajdoot` is
not durable unless a persistent disk is attached. Render persistent disks require
a paid web-service plan. For real enquiries, upgrade the service and attach a
disk mounted at `/var/lib/rajdoot`; keep `RAJDOOT_DB=/var/lib/rajdoot/rajdoot.sqlite3`.
Then create the administrator on that same persistent volume and configure
regular backups before accepting customer records. Do not switch to a free
instance for production data.
