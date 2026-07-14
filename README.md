# 🔬 PhD Daily Planner

A responsive, dark/light-themed daily planner designed for PhD scholars managing wet-lab experiments.

## Features

- 🔐 Password-protected access
- 📅 FullCalendar integration for experiment scheduling
- 🧪 Experiment catalog (6 built-in types + **add your own custom types**)
- ✅ Priority task management with drag-to-reorder
- ⏱️ Deadline countdown tracker with progress bars
- 🔧 Troubleshooting reference guide (searchable)
- 🌓 Auto dark/light theme (respects system preference, manual toggle)
- 📱 Fully responsive (mobile + desktop)
- 💾 LocalStorage persistence (no backend required)
- 🔄 **Optional cross-device sync** via your own tiny sync server

## Password

Default password: `9858`

## Usage

1. Open `index.html` in any modern browser
2. Enter the password to unlock
3. Use the sidebar to navigate between views
4. Add experiments to the calendar, manage priorities, track deadlines

### Adding custom experiment types

1. Go to **Experiments** → click **⚙️ Manage Types**
2. Fill in name, icon, color, duration, samples, and description
3. Your custom type appears in the calendar's type dropdown and the catalog
4. Edit or delete custom types anytime from the same dialog
   (You can also create a type on the fly from the calendar's "Add Experiment" → type dropdown → "➕ Add new type…")

## Deployment to GitHub Pages

1. Push this repository to GitHub
2. Go to **Settings → Pages**
3. Set **Source** to "Deploy from a branch"
4. Select branch: `main`, folder: `/ (root)`
5. Your planner will be live at `https://<username>.github.io/<repo>/`

## Cross-device sync (optional)

LocalStorage is per-device, so by default your planner does not sync between
phone and laptop. To enable sync, connect the app to a backend and enter a
**sync passphrase** (different from the app password `9858`). The passphrase
becomes your account key; the full planner state syncs last-write-wins.

Two backends are supported — pick one in **🔄 → Sync settings**:

### Option A — GitHub (no extra account, recommended)

Uses your existing GitHub login. The payload is **AES-GCM encrypted in the
browser** before it leaves your device, so GitHub only ever stores ciphertext
in a private repo you control. The app needs a fine-grained PAT with
`contents: read+write` on that repo.

1. Create a **private** repo for the sync blobs (or reuse the one already made
   for this project: `astralgenixx/phd-planner-sync-data`).
2. Create a fine-grained PAT at github.com/settings/tokens with
   **Repository access** = that repo and **Contents: Read and write**.
3. In the app: **🔄 → Sync settings** → backend **GitHub** → paste the repo
   name (e.g. `astralgenixx/phd-planner-sync-data`) and the PAT → enter your
   **sync passphrase** → Enable sync → Save.
4. Repeat on every device with the **same passphrase**.

The PAT is stored on the device **sealed with your passphrase-derived key**
(not in cleartext). The repo only ever holds encrypted blobs keyed by
`sha256(passphrase)`.

### Option B — Your own server (self-hosted)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/astralgenixx/phd-daily-planner)

Click the button, log in with a free Render account, and Render builds and
hosts the server from the `server/` folder (see `render.yaml` at the repo
root). You'll get a URL like `https://phd-planner-sync.onrender.com`.

> Prefer another host? The server is plain Node — see
> [`server/README.md`](server/README.md) for Railway / Fly.io / VPS options.

Then in the app: **🔄 → Sync settings** → backend **My own server** → paste the
server URL → enter your **sync passphrase** → Enable sync → Save.

### How sync works

- Your **sync passphrase** (not `9858`) is the account key: `key = sha256(passphrase)`.
- For the self-hosted server, `key` is sent as the `X-Planner-Key` header and
  used as the server-side file name.
- For GitHub, `key` is also the AES-256 key: the payload is encrypted before
  upload, so the repo never sees cleartext.
- Changes push automatically (debounced ~800ms) and pull every 15s.
- Use the **same passphrase on every device** you want to keep in sync.

## Tech Stack

- Vanilla HTML5 / CSS3 / JavaScript (ES6+)
- [FullCalendar 6.x](https://fullcalendar.io/) (CDN)
- [Day.js](https://day.js.org/) (CDN)
- CSS Custom Properties for theming
- LocalStorage for data persistence

## File Structure

```
Planer/
├── index.html                  # SPA entry point
├── css/                        # reset, themes, layout, per-view styles, responsive
├── js/
│   ├── storage.js              # LocalStorage abstraction
│   ├── theme.js                # Theme management
│   ├── auth.js                 # Password gate
│   ├── router.js               # Hash-based SPA routing
│   ├── experiment-types.js     # Built-in + custom experiment types
│   ├── experiment-types-ui.js  # Manage custom types modal
│   ├── app.js                  # Orchestrator
│   └── views/                  # dashboard, calendar, experiments, priorities, timeline, troubleshooting
├── assets/favicon.svg
├── server/                     # Optional sync backend (Express)
│   ├── server.js
│   ├── package.json
│   └── README.md
├── render.yaml                 # One-click Render deploy blueprint
└── README.md
```

## License

MIT
