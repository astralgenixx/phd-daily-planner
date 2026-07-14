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
└── README.md
```

## License

MIT
