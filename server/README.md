# PhD Planner — Sync Server

A tiny, dependency-light Node/Express backend that lets the
[PhD Daily Planner](https://github.com/astralgenixx/phd-daily-planner) sync its
LocalStorage state across devices (phone + laptop).

It stores one JSON blob per account key and serves it over two endpoints:

| Method | Path         | Auth                       | Body            | Returns                     |
|--------|--------------|----------------------------|-----------------|-----------------------------|
| GET    | `/api/state` | `X-Planner-Key: <sha256>`  | —               | `{ updatedAt, data }` (404 if empty) |
| PUT    | `/api/state` | `X-Planner-Key: <sha256>`  | `{ data }`      | `{ updatedAt }`             |

The account key is `sha256(syncPassphrase + ":phd-planner-sync-v1")`, computed
in the browser. The sync passphrase is **private to you** and is *not* the app
password (9858). Data is stored in `DATA_DIR/<key>.json` (the key is a 64-char
hex sha256, so filenames are safe).

## Environment variables

| Var             | Default | Purpose                                              |
|-----------------|---------|------------------------------------------------------|
| `PORT`          | `3000` | Listen port                                          |
| `DATA_DIR`      | `./data` | Where per-key JSON files are written               |
| `ALLOWED_ORIGIN`| `*`    | CORS `Access-Control-Allow-Origin`                  |
| `REQUIRED_KEY`  | _(empty)_ | If set, only this exact key is accepted (403 else) |

## Run locally

```bash
npm install
npm start
# -> http://localhost:3000
```

Test it:

```bash
KEY=$(node -e "console.log(require('crypto').createHash('sha256').update('mypass:phd-planner-sync-v1').digest('hex'))")
curl -X PUT http://localhost:3000/api/state \
  -H "Content-Type: application/json" -H "X-Planner-Key: $KEY" \
  -d '{"data":{"phd_planner_events":[{"id":1}]}}'
curl http://localhost:3000/api/state -H "X-Planner-Key: $KEY"
```

## Deploy (one click)

The repo root has a `render.yaml` blueprint. Click **Deploy to Render** on the
main README (or visit `https://render.com/deploy?repo=https://github.com/astralgenixx/phd-daily-planner`)
and log in with a free Render account. Render builds and hosts it for free.

After deploy you get a URL like `https://phd-planner-sync.onrender.com`. Paste
it into the app's **🔄 Sync settings** (sidebar) together with your private sync
passphrase, enable sync, and your planner is shared across devices.

### Other free hosts

The server is plain Node — deploy it anywhere:

- **Railway:** `railway init` → `railway up` (set `ALLOWED_ORIGIN`).
- **Fly.io:** `fly launch` (uses the included `package.json` start script).
- **Any VPS / Raspberry Pi:** `npm install && npm start` behind a reverse proxy
  (Caddy/Nginx) with TLS. Set `ALLOWED_ORIGIN` to your GitHub Pages URL.

> Note: free tiers (e.g. Render free) spin down after inactivity; the first
> request after a pause can take ~30s to wake. The app handles this gracefully
> (sync just retries on the next change/poll).

## Privacy

- The server stores only opaque sha256-keyed blobs. It never sees your
  passphrase or plaintext data contents.
- Set `REQUIRED_KEY` to lock the server to a single account (generate the hex
  with the command in `render.yaml`).
- For a truly private instance, run it on your own VPS and set
  `ALLOWED_ORIGIN` to your Pages URL.
