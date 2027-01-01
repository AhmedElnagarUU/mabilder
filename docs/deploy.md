# Put BOCHKE on a server

`compose.yaml` runs two containers: the app and a small one that tries failed emails again.
The database is MongoDB Atlas.
The server itself needs Docker, a web server for https, and an `.env` file. Building needs about 2 GB of free memory.

## 1. Domain

| DNS record | Points to | For |
|---|---|---|
| `@` | the server | the app: `example.com` |
| `*` | the server | the stores: `name.example.com` |

`*` does not cover `example.com` itself, so both are needed.

## 2. Secrets: `.env` next to `compose.yaml`

Never commit this file. Make each secret with `openssl rand -hex 32`.

```bash
# Needed
NEXT_PUBLIC_APP_URL=https://example.com
NEXT_PUBLIC_STORES_DOMAIN=example.com
BETTER_AUTH_SECRET=
INQUIRY_HASH_SECRET=
CRON_SECRET=
MONGODB_URL=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/
MONGODB_DB_NAME=bochke

# Admin area
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=

# Emails
EMAIL_TRANSPORT=resend
RESEND_API_KEY=
EMAIL_FROM="Bochke <hello@mail.example.com>"

# Photo uploads (Cloudflare R2). Without these, sellers can only paste photo links.
S3_ENDPOINT=
S3_BUCKET=
S3_REGION=auto
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_BASE_URL=
# Payment screenshots: a second bucket with no public address
S3_PRIVATE_BUCKET=

# "no" when the site is not behind Cloudflare (the orange cloud in its DNS)
BEHIND_CLOUDFLARE=
```

For photos, `S3_ENDPOINT` has no bucket name in it, and `S3_PUBLIC_BASE_URL` is the bucket's custom domain (R2 → bucket →
Settings). The bucket's CORS rules must allow `PUT` from `NEXT_PUBLIC_APP_URL` with the header `Content-Type`. If the custom
domain is next to the stores (`image.example.com`), its name must be in `reservedSlugs` (`stores/store-url.ts`).

`S3_PRIVATE_BUCKET` is a second bucket for payment screenshots. Give it **no** custom domain and no public access, the same
CORS rules, and let the same key read and write it. While it is empty, sellers cannot send a screenshot.

`BEHIND_CLOUDFLARE=no` when visitors reach the server directly. If the site is behind Cloudflare, leave it empty and let the
firewall accept ports 80 and 443 only from Cloudflare's addresses. Sign-in and order limits count visitors by this.

`ADMIN_EMAIL` and `ADMIN_PASSWORD` may stay empty while this is a test app: the image then uses the login in `Dockerfile`,
which is public. Before real sellers use the site, set all three `ADMIN_` values here and take that login out of `Dockerfile`.

Payments (`POLAR_*`, `PRO_PRICE_EGP`) are in `.env.example`. `BETTER_AUTH_URL` is filled in by `compose.yaml`.

In Atlas, under Network Access, allow the address of the server and nothing else. Give BOCHKE a database of its own:
another app in the same one could mix its users with ours.

## 3. Start, and later update

**With the ready image.** Every push to `main` builds the image and sends it to Docker Hub
(`.github/workflows/docker.yml`), after every check and test has passed; a failed test stops it. GitHub needs one repository secret for it: `DOCKERHUB_TOKEN`,
a Docker Hub access token that can read and write. The two public addresses are in that file. The server only
needs `compose.yaml` and `.env` with `APP_IMAGE=ahmedooelnagar/bochke:latest`:

```bash
docker compose pull app
docker compose up -d --no-build
docker compose ps        # app must say "healthy"
```

To go back to an older version, put its commit id in place of `latest`.

**Or build on the server**, without `APP_IMAGE`:

```bash
git pull
docker compose up -d --build
docker compose ps        # app must say "healthy"
docker compose logs -f app
```

`NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_STORES_DOMAIN` are fixed when the app is built: after a change, build again
(for the ready image, change them in the workflow file). For the other values `docker compose up -d` is enough.

### Check that the AI agent tools work

Make an account on the site only for this, and no store in it. Then, on any computer with this repository and Node:

```bash
npm ci
read -rs CHECK_PASSWORD; export CHECK_PASSWORD      # type the password of that account
CHECK_EMAIL=check@example.com npm run check:agents -- https://example.com
```

It prints `OK` or `FAILED` for each tool. It works in an unpublished store named "BOCHKE check", deletes the products and the
landing page it made, puts nothing online, and stops before any change if the account has another store. Its trial ends like any
other: extend it in the admin area.

## 4. Web server with https

The app listens on `127.0.0.1:3000` only (`APP_PORT` changes the port). The web server in front must do the following.
`docs/nginx.conf` is a ready file for nginx that does all of it:

- answer for both `example.com` and `*.example.com`, with a certificate for both
  (landing pages use `go.example.com`, which the same `*` covers)
- pass the original `Host` header: it says which store to show
- add the address it saw at the end of `X-Forwarded-For`: login and order limits count by it (Cloudflare's own are skipped)
- send `http://` to `https://` for the stores too, and `www` to the main address
- not buffer responses
- speak HTTP/2, so that the files of a page come together

The app makes smaller sizes of store photos itself and keeps up to 500 MB of them in the container. A new container makes them
again when they are first asked for.

A wildcard certificate from Let's Encrypt needs the DNS method, so the web server needs access to your DNS provider.

## 5. Backup

Check in Atlas whether your plan makes backups. If it does not, make them yourself:

```bash
set -a; . ./.env; set +a
# Save
docker run --rm mongo:7 mongodump --quiet --archive --gzip --uri "$MONGODB_URL" --db "$MONGODB_DB_NAME" > backup.gz
# Bring back: this replaces the data that is there now
docker run --rm -i mongo:7 mongorestore --archive --gzip --drop --uri "$MONGODB_URL" --nsInclude "$MONGODB_DB_NAME.*" < backup.gz
```

Run the first one every day with cron and copy the file to another place. `EMAIL_FROM` needs quotes in `.env` for
this: `EMAIL_FROM="Bochke <hello@mail.example.com>"`.

## If something is wrong

| What you see | Why |
|---|---|
| "The service is busy" on every page | The app cannot reach the database: check Network Access in Atlas and the password in `MONGODB_URL`. |
| Dashboard pages take more than a second | The database is far from the server: choose an Atlas region next to it. |
| "This store isn't open yet" | The seller has not published the store. |
| Uploading photos is not available | An `S3_` value is empty. `docker compose logs app` names it: "Photo uploads are off. Empty in the server settings: …". After changing `.env` run `docker compose up -d --no-build`; a plain restart keeps the old values. |
| Store photos are missing, but open at their own address | The app cannot read the bucket: `docker compose logs app`. Its key needs read access, and the server must reach `S3_PUBLIC_BASE_URL`. |
| Emails do not arrive | `docker compose logs app`. The domain in `EMAIL_FROM` must be verified in Resend. |
| Sign-in fails | `NEXT_PUBLIC_APP_URL` must be the exact address in the browser. Build again after a change. |
| A store shows the app's page | The web server does not pass the `Host` header. |
