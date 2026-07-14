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
phone and laptop. To enable sync, deploy the included sync server and connect
the app to it.

### 1. Deploy the sync server (free, one click)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/astralgenixx/phd-daily-planner)

Click the button, log in with a free Render account, and Render builds and
hosts the server from the `server/` folder (see `render.yaml` at the repo
root). You'll get a URL like `https://phd-planner-sync.onrender.com`.

> Prefer another host? The server is plain Node — see
> [`server/README.md`](server/README.md) for Railway / Fly.io / VPS options.

### 2. Connect the app

1. In the app, click **🔄** in the sidebar footer → **Sync settings**
2. Paste the server URL (from step 1)
3. Enter a **private sync passphrase** — this is *different* from the app
   password (9858) and becomes your account key. Use the same passphrase on
   every device you want to sync.
4. Toggle **Enable sync** → Save

Your full planner state now syncs last-write-wins across every device using
that passphrase. Changes push automatically (debounced) and pull every 15s.

**Privacy:** the server stores only an opaque `sha256(passphrase)`-keyed blob
and never sees your passphrase or data in cleartext. See
[`server/README.md`](server/README.md) to lock the server to a single account
or self-host privately.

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
