# Put BOCHKE on a server

`compose.yaml` runs three containers: the app, MongoDB and a small one that tries failed emails again.
The server itself needs Docker, a web server for https, and an `.env` file. Building needs about 2 GB of free memory.

## 1. Domain

| DNS record | Points to | For |
|---|---|---|
| `@` | the server | the app: `example.com` |
| `*` | the server | the stores: `name.example.com` |

`*` does not cover `example.com` itself, so both are needed.

## 2. Secrets: `.env` next to `compose.yaml`

Never commit this file. Make each secret with `openssl rand -hex 32`. Use only letters and digits in
`MONGO_PASSWORD`, because it becomes part of an address.

```bash
# Needed
NEXT_PUBLIC_APP_URL=https://example.com
NEXT_PUBLIC_STORES_DOMAIN=example.com
BETTER_AUTH_SECRET=
INQUIRY_HASH_SECRET=
CRON_SECRET=
MONGO_USERNAME=bochke
MONGO_PASSWORD=
MONGODB_DB_NAME=bochke

# Admin area
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=

# Emails
EMAIL_TRANSPORT=resend
RESEND_API_KEY=
EMAIL_FROM=Bochke <hello@mail.example.com>

# Photo uploads (Cloudflare R2). Without these, sellers can only paste photo links.
S3_ENDPOINT=
S3_BUCKET=
S3_REGION=auto
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_BASE_URL=
```

Payments (`POLAR_*`, `PRO_PRICE_EGP`) are in `.env.example`. `BETTER_AUTH_URL` and `MONGODB_URL` are filled in by
`compose.yaml`. `MONGO_USERNAME` and `MONGO_PASSWORD` count only on the first start, when the database is made.

## 3. Start, and later update

```bash
git pull
docker compose up -d --build
docker compose ps        # app and mongo must say "healthy"
docker compose logs -f app
```

`NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_STORES_DOMAIN` are fixed when the app is built: after a change, run the
same command again. For the other values `docker compose up -d` is enough.

## 4. Web server with https

The app listens on `127.0.0.1:3000` only (`APP_PORT` changes the port). The web server in front must:

- answer for both `example.com` and `*.example.com`, with a certificate for both
- pass the original `Host` header: it says which store to show
- replace `X-Forwarded-For` with the visitor's address: login and order limits count by it
- not buffer responses

A wildcard certificate from Let's Encrypt needs the DNS method, so the web server needs access to your DNS provider.

## 5. Backup

```bash
# Save
docker compose exec -T mongo sh -c 'mongodump --quiet --archive --gzip -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD"' > backup.gz
# Bring back: this replaces the data that is there now
docker compose exec -T mongo sh -c 'mongorestore --archive --gzip --drop --nsInclude="bochke.*" -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD"' < backup.gz
```

Run the first one every day with cron and copy the file to another place. `docker compose down` keeps the data;
`docker compose down -v` deletes it.

## If something is wrong

| What you see | Why |
|---|---|
| `mongo` keeps restarting | MongoDB 7 needs a processor with AVX. Some cheap servers hide it: ask the host. |
| Emails do not arrive | `docker compose logs app`. The domain in `EMAIL_FROM` must be verified in Resend. |
| Sign-in fails | `NEXT_PUBLIC_APP_URL` must be the exact address in the browser. Build again after a change. |
| A store shows the app's page | The web server does not pass the `Host` header. |
