# PhD Daily Planner — Implementation Plan

> **For agentic workers:** Use subagent-driven-development or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a responsive, dark/light-themed PhD Daily Planner SPA hosted on GitHub Pages with password protection, LocalStorage persistence, FullCalendar integration, experiment scheduling, priority lists, troubleshooting references, and deadline tracking.

**Architecture:** Single-page application using vanilla HTML/CSS/JS with CDN libraries. Hash-based routing (`#dashboard`, `#calendar`, etc.) switches between views. A password gate overlays the app until authenticated. All state persists in LocalStorage as JSON. CSS custom properties drive dark/light theming based on `prefers-color-scheme`.

**Tech Stack:** HTML5, CSS3 (custom properties, grid, flexbox), Vanilla JavaScript (ES6+), FullCalendar 6.x (CDN), Day.js (CDN), GitHub Pages (static hosting).

## Global Constraints

- Password: `9858` (hardcoded, obfuscated in JS — not security-critical)
- No backend — all persistence via LocalStorage
- Must work on GitHub Pages (static files only, no build step)
- Mobile-first responsive design (320px → 1920px+)
- Auto theme: respect `prefers-color-scheme` media query, with manual toggle override
- All CDN links must use stable versioned URLs (no `@latest`)
- No npm, no build tools, no framework — pure vanilla stack

## File Structure

```
Planer/
├── index.html                 # SPA entry point: login gate + app shell + all views
├── css/
│   ├── reset.css              # Minimal CSS reset (box-sizing, margin, font)
│   ├── themes.css             # CSS custom properties for light/dark themes
│   ├── layout.css             # App shell: sidebar, header, main content area
│   ├── calendar.css           # Calendar view overrides for FullCalendar
│   ├── experiments.css        # Experiment catalog cards and detail views
│   ├── priorities.css         # Priority list styling, drag states
│   ├── timeline.css           # Deadline countdown cards
│   ├── responsive.css         # Media queries for mobile/tablet/desktop
├── js/
│   ├── storage.js             # LocalStorage abstraction (get, set, remove, migrate)
│   ├── theme.js               # Theme init, toggle, persist preference
│   ├── auth.js                # Password gate logic
│   ├── router.js              # Hash-based SPA router
│   ├── app.js                 # Main controller: init sequence, view lifecycle
│   ├── calendar-view.js       # FullCalendar setup, event CRUD, date handling
│   ├── experiments.js         # Experiment catalog data + UI rendering
│   ├── priorities.js          # Priority task list: add, reorder, complete, delete
│   ├── timeline.js            # Deadline tracker: countdown, progress bars
│   └── troubleshooting.js     # Troubleshooting reference data + search/filter UI
├── assets/
│   └── favicon.svg            # Simple flask/beaker icon
└── README.md                  # Setup, usage, deployment instructions
```

---

### Task 1: Project Scaffold + CSS Reset + Theme System

**Files:**
- Create: `Planer/index.html`
- Create: `Planer/css/reset.css`
- Create: `Planer/css/themes.css`
- Create: `Planer/assets/favicon.svg`

**Interfaces:**
- Produces: CSS custom properties `--bg-primary`, `--bg-secondary`, `--text-primary`, `--text-secondary`, `--accent`, `--border`, `--shadow` available to all downstream CSS files.

- [ ] **Step 1: Create `assets/favicon.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <text y=".9em" font-size="80">🔬</text>
</svg>
```

- [ ] **Step 2: Create `css/reset.css`**

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-text-size-adjust: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  line-height: 1.6;
  min-height: 100vh;
  transition: background-color 0.3s ease, color 0.3s ease;
}

a { color: inherit; text-decoration: none; }
button { cursor: pointer; font: inherit; }
input, textarea, select { font: inherit; }
ul, ol { list-style: none; }
img { max-width: 100%; display: block; }
```

- [ ] **Step 3: Create `css/themes.css`**

```css
:root {
  /* Light theme (default) */
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --bg-tertiary: #e9ecef;
  --text-primary: #212529;
  --text-secondary: #6c757d;
  --text-muted: #adb5bd;
  --accent: #4361ee;
  --accent-hover: #3a56d4;
  --accent-light: #eef0ff;
  --success: #2ec4b6;
  --warning: #ff9f1c;
  --danger: #e71d36;
  --border: #dee2e6;
  --shadow: 0 1px 3px rgba(0,0,0,0.08);
  --shadow-lg: 0 4px 12px rgba(0,0,0,0.1);
  --radius: 8px;
  --radius-lg: 12px;
  --sidebar-width: 260px;
  --header-height: 60px;
  --transition: 0.2s ease;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg-primary: #1a1b2e;
    --bg-secondary: #232440;
    --bg-tertiary: #2d2f54;
    --text-primary: #e4e6f0;
    --text-secondary: #a0a3bd;
    --text-muted: #6b6f8d;
    --accent: #7c8cf8;
    --accent-hover: #9aa4fb;
    --accent-light: #2d2f54;
    --success: #2ec4b6;
    --warning: #ff9f1c;
    --danger: #e71d36;
    --border: #3d3f6b;
    --shadow: 0 1px 3px rgba(0,0,0,0.3);
    --shadow-lg: 0 4px 12px rgba(0,0,0,0.4);
  }
}

[data-theme="dark"] {
  --bg-primary: #1a1b2e;
  --bg-secondary: #232440;
  --bg-tertiary: #2d2f54;
  --text-primary: #e4e6f0;
  --text-secondary: #a0a3bd;
  --text-muted: #6b6f8d;
  --accent: #7c8cf8;
  --accent-hover: #9aa4fb;
  --accent-light: #2d2f54;
  --success: #2ec4b6;
  --warning: #ff9f1c;
  --danger: #e71d36;
  --border: #3d3f6b;
  --shadow: 0 1px 3px rgba(0,0,0,0.3);
  --shadow-lg: 0 4px 12px rgba(0,0,0,0.4);
}
```

- [ ] **Step 4: Create `index.html` with CDN links and CSS imports**

```html
<!DOCTYPE html>
<html lang="en" data-theme="auto">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PhD Daily Planner</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">

  <!-- CSS -->
  <link rel="stylesheet" href="css/reset.css">
  <link rel="stylesheet" href="css/themes.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/calendar.css">
  <link rel="stylesheet" href="css/experiments.css">
  <link rel="stylesheet" href="css/priorities.css">
  <link rel="stylesheet" href="css/timeline.css">
  <link rel="stylesheet" href="css/responsive.css">

  <!-- FullCalendar 6.x CDN -->
  <link href="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.15/index.global.min.css" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.15/index.global.min.js"></script>

  <!-- Day.js CDN -->
  <script src="https://cdn.jsdelivr.net/npm/dayjs@1.11.13/dayjs.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/dayjs@1.11.13/plugin/relativeTime.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/dayjs@1.11.13/plugin/isBetween.js"></script>
</head>
<body>
  <!-- PASSWORD GATE (Task 2) -->
  <div id="auth-gate" class="auth-gate">
    <div class="auth-card">
      <div class="auth-icon">🔬</div>
      <h1>PhD Daily Planner</h1>
      <p>Enter password to continue</p>
      <form id="auth-form">
        <input type="password" id="auth-password" placeholder="Password" autocomplete="off" required>
        <button type="submit" class="btn btn-primary">Unlock</button>
        <p id="auth-error" class="auth-error"></p>
      </form>
    </div>
  </div>

  <!-- APP SHELL (hidden until authenticated) -->
  <div id="app" class="app hidden">
    <!-- Sidebar -->
    <aside id="sidebar" class="sidebar">
      <div class="sidebar-header">
        <span class="sidebar-logo">🔬</span>
        <h2>PhD Planner</h2>
      </div>
      <nav class="sidebar-nav">
        <a href="#dashboard" class="nav-item active" data-view="dashboard">
          <span class="nav-icon">📊</span> Dashboard
        </a>
        <a href="#calendar" class="nav-item" data-view="calendar">
          <span class="nav-icon">📅</span> Calendar
        </a>
        <a href="#experiments" class="nav-item" data-view="experiments">
          <span class="nav-icon">🧪</span> Experiments
        </a>
        <a href="#priorities" class="nav-item" data-view="priorities">
          <span class="nav-icon">✅</span> Priorities
        </a>
        <a href="#timeline" class="nav-item" data-view="timeline">
          <span class="nav-icon">⏱️</span> Timeline
        </a>
        <a href="#troubleshooting" class="nav-item" data-view="troubleshooting">
          <span class="nav-icon">🔧</span> Troubleshooting
        </a>
      </nav>
      <div class="sidebar-footer">
        <button id="theme-toggle" class="theme-toggle" title="Toggle theme">🌙</button>
        <span class="sidebar-version">v1.0</span>
      </div>
    </aside>

    <!-- Mobile header -->
    <header id="mobile-header" class="mobile-header">
      <button id="menu-toggle" class="menu-toggle">☰</button>
      <h1>PhD Planner</h1>
      <button id="mobile-theme-toggle" class="theme-toggle">🌙</button>
    </header>

    <!-- Main content area -->
    <main id="main-content" class="main-content">
      <!-- Views injected here by router -->
    </main>
  </div>

  <!-- JS (order matters) -->
  <script src="js/storage.js"></script>
  <script src="js/theme.js"></script>
  <script src="js/auth.js"></script>
  <script src="js/router.js"></script>
  <script src="js/experiments.js"></script>
  <script src="js/calendar-view.js"></script>
  <script src="js/priorities.js"></script>
  <script src="js/timeline.js"></script>
  <script src="js/troubleshooting.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 5: Verify**

Open `index.html` in browser. Expected: password gate visible with dark background, emoji icon, password input, and submit button. No JS errors in console.

- [ ] **Step 6: Commit**

```bash
git init
git add .
git commit -m "feat: project scaffold with CSS reset, theme system, and HTML shell"
```

---

### Task 2: LocalStorage Abstraction + Auth Gate

**Files:**
- Create: `Planer/js/storage.js`
- Create: `Planer/js/auth.js`
- Create: `Planer/css/layout.css` (auth gate styles + app shell skeleton)

**Interfaces:**
- `Storage.get(key, defaultVal)` → parsed JSON or default
- `Storage.set(key, val)` → void
- `Storage.remove(key)` → void
- `Storage.getAll()` → object of all keys
- `Auth.init()` → void (sets up form listener)
- `Auth.isAuthenticated()` → boolean
- `Auth.logout()` → void

- [ ] **Step 1: Create `js/storage.js`**

```javascript
const Storage = {
  PREFIX: 'phd_planner_',

  get(key, defaultVal = null) {
    try {
      const raw = localStorage.getItem(this.PREFIX + key);
      return raw ? JSON.parse(raw) : defaultVal;
    } catch {
      return defaultVal;
    }
  },

  set(key, val) {
    try {
      localStorage.setItem(this.PREFIX + key, JSON.stringify(val));
    } catch (e) {
      console.warn('Storage full or unavailable:', e);
    }
  },

  remove(key) {
    localStorage.removeItem(this.PREFIX + key);
  },

  getAll() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(this.PREFIX)) {
        data[k.replace(this.PREFIX, '')] = JSON.parse(localStorage.getItem(k));
      }
    }
    return data;
  },

  clear() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(this.PREFIX)) keys.push(k);
    }
    keys.forEach(k => localStorage.removeItem(k));
  }
};
```

- [ ] **Step 2: Create `js/auth.js`**

```javascript
const Auth = {
  PASSWORD: '9858',
  SESSION_KEY: 'authenticated',

  init() {
    const form = document.getElementById('auth-form');
    const input = document.getElementById('auth-password');
    const error = document.getElementById('auth-error');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value === this.PASSWORD) {
        Storage.set(this.SESSION_KEY, true);
        this.showApp();
      } else {
        error.textContent = 'Incorrect password. Try again.';
        input.value = '';
        input.focus();
      }
    });

    // Check if already authenticated this session
    if (Storage.get(this.SESSION_KEY)) {
      this.showApp();
    }
  },

  isAuthenticated() {
    return Storage.get(this.SESSION_KEY) === true;
  },

  showApp() {
    document.getElementById('auth-gate').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    // Trigger app init after showing
    if (typeof App !== 'undefined' && App.onAuth) {
      App.onAuth();
    }
  },

  logout() {
    Storage.remove(this.SESSION_KEY);
    location.reload();
  }
};
```

- [ ] **Step 3: Create `css/layout.css` (auth gate + app shell)**

```css
/* Utility */
.hidden { display: none !important; }

/* Auth Gate */
.auth-gate {
  position: fixed;
  inset: 0;
  background: var(--bg-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.auth-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 2.5rem;
  width: 90%;
  max-width: 380px;
  text-align: center;
  box-shadow: var(--shadow-lg);
}

.auth-icon { font-size: 3rem; margin-bottom: 0.5rem; }
.auth-card h1 { font-size: 1.5rem; margin-bottom: 0.25rem; color: var(--text-primary); }
.auth-card p { color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.9rem; }
.auth-error { color: var(--danger); font-size: 0.85rem; margin-top: 0.75rem; min-height: 1.2em; }

.auth-card input[type="password"] {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 1rem;
  margin-bottom: 1rem;
  outline: none;
  transition: border-color var(--transition);
}

.auth-card input:focus { border-color: var(--accent); }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: var(--radius);
  font-weight: 600;
  font-size: 0.95rem;
  transition: all var(--transition);
  width: 100%;
}

.btn-primary {
  background: var(--accent);
  color: #fff;
}

.btn-primary:hover { background: var(--accent-hover); }

/* App Shell */
.app {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  grid-template-rows: 1fr;
  min-height: 100vh;
}

.sidebar {
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 1.5rem 0;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1.5rem 1.5rem;
  border-bottom: 1px solid var(--border);
}

.sidebar-logo { font-size: 1.75rem; }
.sidebar-header h2 { font-size: 1.1rem; color: var(--text-primary); }

.sidebar-nav { flex: 1; padding: 1rem 0; }

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 1.5rem;
  color: var(--text-secondary);
  font-weight: 500;
  transition: all var(--transition);
  border-left: 3px solid transparent;
}

.nav-item:hover { background: var(--bg-tertiary); color: var(--text-primary); }
.nav-item.active { color: var(--accent); border-left-color: var(--accent); background: var(--accent-light); }

.sidebar-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem 0;
  border-top: 1px solid var(--border);
}

.theme-toggle {
  background: none;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  transition: all var(--transition);
}

.theme-toggle:hover { background: var(--bg-tertiary); }

.sidebar-version { font-size: 0.75rem; color: var(--text-muted); }

/* Mobile header */
.mobile-header {
  display: none;
  align-items: center;
  justify-content: space-between;
  padding: 0 1rem;
  height: var(--header-height);
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
}

.mobile-header h1 { font-size: 1.1rem; }

.menu-toggle {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-primary);
}

/* Main content */
.main-content {
  padding: 2rem;
  overflow-y: auto;
  max-height: 100vh;
}

/* Shared card style */
.card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.card-header h2 { font-size: 1.15rem; color: var(--text-primary); }
.card-header h3 { font-size: 1rem; color: var(--text-primary); }
```

- [ ] **Step 4: Verify**

Open in browser. Enter `9858` → app shell appears (sidebar + empty main area). Enter wrong password → error message. Close/reopen → stays authenticated (LocalStorage).

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: LocalStorage abstraction, password auth gate, and app shell layout"
```

---

### Task 3: Theme System + Hash Router

**Files:**
- Create: `Planer/js/theme.js`
- Create: `Planer/js/router.js`

**Interfaces:**
- `Theme.init()` → void (reads preference, sets up toggles)
- `Theme.toggle()` → void
- `Theme.get()` → 'light' | 'dark'
- `Router.init(routes)` → void (registers routes, starts listening)
- `Router.navigate(hash)` → void
- `Router.current` → string (current view name)

- [ ] **Step 1: Create `js/theme.js`**

```javascript
const Theme = {
  STORAGE_KEY: 'theme_preference',

  init() {
    const stored = Storage.get(this.STORAGE_KEY, 'auto');
    this.apply(stored);

    // Bind toggle buttons
    const toggles = document.querySelectorAll('#theme-toggle, #mobile-theme-toggle');
    toggles.forEach(btn => btn.addEventListener('click', () => this.toggle()));
  },

  apply(preference) {
    Storage.set(this.STORAGE_KEY, preference);
    const html = document.documentElement;

    if (preference === 'auto') {
      html.removeAttribute('data-theme');
    } else {
      html.setAttribute('data-theme', preference);
    }

    this.updateIcons(preference);
  },

  toggle() {
    const current = this.get();
    const next = current === 'dark' ? 'light' : 'dark';
    this.apply(next);
  },

  get() {
    const stored = Storage.get(this.STORAGE_KEY, 'auto');
    if (stored === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return stored;
  },

  updateIcons(preference) {
    const icon = preference === 'dark' ? '☀️' : '🌙';
    document.querySelectorAll('.theme-toggle').forEach(btn => btn.textContent = icon);
  }
};

// Listen for system theme changes when in auto mode
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (Storage.get('theme_preference', 'auto') === 'auto') {
    Theme.updateIcons('auto');
  }
});
```

- [ ] **Step 2: Create `js/router.js`**

```javascript
const Router = {
  routes: {},
  current: null,

  init(routes) {
    this.routes = routes;

    window.addEventListener('hashchange', () => this.resolve());

    // Initial route
    if (!location.hash) {
      location.hash = '#dashboard';
    } else {
      this.resolve();
    }
  },

  resolve() {
    const hash = location.hash.slice(1) || 'dashboard';
    const viewName = hash.split('/')[0];

    if (this.routes[viewName]) {
      this.current = viewName;
      this.render(viewName);
      this.updateNav(viewName);
    } else {
      // Fallback to dashboard
      location.hash = '#dashboard';
    }
  },

  render(viewName) {
    const main = document.getElementById('main-content');
    const route = this.routes[viewName];

    if (route && typeof route.render === 'function') {
      main.innerHTML = route.render();
      if (typeof route.init === 'function') {
        route.init();
      }
    }
  },

  updateNav(viewName) {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.view === viewName);
    });
  },

  navigate(hash) {
    location.hash = hash;
  }
};
```

- [ ] **Step 3: Create placeholder route stubs in `app.js`**

Create `Planer/js/app.js`:

```javascript
const App = {
  init() {
    // Initialize storage
    console.log('PhD Planner: Initializing...');

    // Initialize theme
    Theme.init();

    // Initialize auth
    Auth.init();
  },

  onAuth() {
    // Called after successful authentication
    // Initialize router with view modules
    Router.init({
      dashboard: {
        render: () => '<div class="card"><h2>📊 Dashboard</h2><p>Coming in Task 4...</p></div>',
        init: () => {}
      },
      calendar: {
        render: () => '<div class="card"><h2>📅 Calendar</h2><p>Coming in Task 5...</p></div>',
        init: () => {}
      },
      experiments: {
        render: () => '<div class="card"><h2>🧪 Experiments</h2><p>Coming in Task 6...</p></div>',
        init: () => {}
      },
      priorities: {
        render: () => '<div class="card"><h2>✅ Priorities</h2><p>Coming in Task 7...</p></div>',
        init: () => {}
      },
      timeline: {
        render: () => '<div class="card"><h2>⏱️ Timeline</h2><p>Coming in Task 8...</p></div>',
        init: () => {}
      },
      troubleshooting: {
        render: () => '<div class="card"><h2>🔧 Troubleshooting</h2><p>Coming in Task 9...</p></div>',
        init: () => {}
      }
    });

    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
      });
    }

    // Close sidebar on nav click (mobile)
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        sidebar.classList.remove('open');
      });
    });
  }
};

// Boot
document.addEventListener('DOMContentLoaded', () => App.init());
```

- [ ] **Step 4: Verify**

Open in browser → enter password → sidebar navigation works, clicking items changes hash and updates active state. Theme toggle switches between light/dark. Mobile menu button works (resize browser to test).

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: theme system with auto/manual toggle and hash-based SPA router"
```

---

### Task 4: Dashboard View

**Files:**
- Modify: `Planer/js/app.js` (replace dashboard stub with real module)
- Create: `Planer/js/dashboard.js` (optional, or inline in app.js routes)

**Interfaces:**
- Consumes: `Storage.get()`, `dayjs()` from CDN
- Produces: Dashboard HTML with stats cards, today's schedule, upcoming deadlines

- [ ] **Step 1: Replace dashboard route in `app.js` with real implementation**

Update the `dashboard` route in `Router.init()`:

```javascript
dashboard: {
  render() {
    const events = Storage.get('events', []);
    const priorities = Storage.get('priorities', []);
    const today = dayjs().format('YYYY-MM-DD');

    // Today's events
    const todayEvents = events.filter(e => e.date === today);
    // Upcoming events (next 7 days)
    const upcoming = events.filter(e => {
      const d = dayjs(e.date);
      return d.isAfter(dayjs()) && d.isBefore(dayjs().add(7, 'day'));
    }).sort((a, b) => a.date.localeCompare(b.date));

    // Active priorities (not completed)
    const activePriorities = priorities.filter(p => !p.completed);

    // Stats
    const totalEvents = events.length;
    const completedTasks = priorities.filter(p => p.completed).length;

    return `
      <div class="dashboard">
        <div class="dashboard-header">
          <h1>📊 Dashboard</h1>
          <p class="dashboard-date">${dayjs().format('dddd, MMMM D, YYYY')}</p>
        </div>

        <!-- Stats row -->
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-icon">📅</span>
            <div class="stat-info">
              <span class="stat-value">${totalEvents}</span>
              <span class="stat-label">Total Experiments</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">🧪</span>
            <div class="stat-info">
              <span class="stat-value">${todayEvents.length}</span>
              <span class="stat-label">Today's Tasks</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">✅</span>
            <div class="stat-info">
              <span class="stat-value">${completedTasks}</span>
              <span class="stat-label">Tasks Done</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">📋</span>
            <div class="stat-info">
              <span class="stat-value">${activePriorities.length}</span>
              <span class="stat-label">Open Items</span>
            </div>
          </div>
        </div>

        <!-- Today's schedule -->
        <div class="card">
          <div class="card-header">
            <h2>🧪 Today's Schedule</h2>
          </div>
          ${todayEvents.length === 0
            ? '<p class="empty-state">No experiments scheduled for today. <a href="#calendar">Add one →</a></p>'
            : `<div class="event-list">
                ${todayEvents.map(e => `
                  <div class="event-item" style="border-left-color: ${getExperimentColor(e.type)}">
                    <span class="event-time">${e.time || 'All day'}</span>
                    <span class="event-title">${e.title}</span>
                    <span class="event-type badge" style="background: ${getExperimentColor(e.type)}20; color: ${getExperimentColor(e.type)}">${e.type}</span>
                  </div>
                `).join('')}
              </div>`
          }
        </div>

        <!-- Upcoming this week -->
        <div class="card">
          <div class="card-header">
            <h2>📆 Upcoming (7 Days)</h2>
          </div>
          ${upcoming.length === 0
            ? '<p class="empty-state">Nothing scheduled in the next 7 days.</p>'
            : `<div class="event-list">
                ${upcoming.map(e => `
                  <div class="event-item">
                    <span class="event-date">${dayjs(e.date).format('MMM D')}</span>
                    <span class="event-title">${e.title}</span>
                    <span class="event-type badge" style="background: ${getExperimentColor(e.type)}20; color: ${getExperimentColor(e.type)}">${e.type}</span>
                  </div>
                `).join('')}
              </div>`
          }
        </div>

        <!-- Quick links -->
        <div class="quick-links">
          <a href="#calendar" class="quick-link">📅 Open Calendar</a>
          <a href="#experiments" class="quick-link">🧪 Browse Experiments</a>
          <a href="#priorities" class="quick-link">✅ Manage Priorities</a>
        </div>
      </div>
    `;
  },
  init() {}
}
```

- [ ] **Step 2: Add helper function `getExperimentColor` and dashboard CSS**

Add to top of `app.js` (before the App object):

```javascript
function getExperimentColor(type) {
  const colors = {
    'ICC': '#7c8cf8',
    'Western Blot': '#e71d36',
    'Exosome Isolation': '#2ec4b6',
    'miRNA Isolation': '#ff9f1c',
    'cDNA Synthesis': '#9b5de5',
    'RT-qPCR': '#f15bb5'
  };
  return colors[type] || '#6c757d';
}
```

Create `Planer/css/dashboard.css` — add to index.html `<head>`:

```css
/* Dashboard */
.dashboard { max-width: 1200px; }

.dashboard-header { margin-bottom: 2rem; }
.dashboard-header h1 { font-size: 1.75rem; color: var(--text-primary); }
.dashboard-date { color: var(--text-secondary); margin-top: 0.25rem; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: var(--shadow);
}

.stat-icon { font-size: 2rem; }
.stat-value { font-size: 1.75rem; font-weight: 700; color: var(--text-primary); display: block; }
.stat-label { font-size: 0.8rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }

.dashboard .card { margin-bottom: 1.5rem; }

.event-list { display: flex; flex-direction: column; gap: 0.5rem; }

.event-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: var(--bg-primary);
  border-radius: var(--radius);
  border-left: 3px solid var(--accent);
}

.event-time, .event-date {
  font-size: 0.8rem;
  color: var(--text-muted);
  min-width: 60px;
  font-weight: 600;
}

.event-title { flex: 1; color: var(--text-primary); font-weight: 500; }

.badge {
  font-size: 0.7rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  font-weight: 600;
  white-space: nowrap;
}

.empty-state {
  color: var(--text-muted);
  text-align: center;
  padding: 2rem;
}

.empty-state a { color: var(--accent); font-weight: 600; }

.quick-links {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.quick-link {
  flex: 1;
  padding: 1rem;
  background: var(--accent-light);
  color: var(--accent);
  border-radius: var(--radius);
  font-weight: 600;
  text-align: center;
  transition: all var(--transition);
}

.quick-link:hover { background: var(--accent); color: #fff; }
```

- [ ] **Step 3: Verify**

Dashboard shows stat cards (all zeros initially), empty schedule messages, and quick links. All navigation works.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: dashboard view with stats, today's schedule, and quick links"
```

---

### Task 5: Calendar View (FullCalendar Integration)

**Files:**
- Modify: `Planer/js/app.js` (replace calendar stub)
- Create: `Planer/css/calendar.css`

**Interfaces:**
- Consumes: `FullCalendar` global (CDN), `Storage.get/set('events')`, `dayjs()`
- Produces: Calendar with clickable dates, modal for adding/editing experiment events

- [ ] **Step 1: Replace calendar route in `app.js`**

```javascript
calendar: {
  render() {
    return `
      <div class="calendar-view">
        <div class="card-header">
          <h2>📅 Experiment Calendar</h2>
          <button class="btn btn-primary btn-sm" id="add-event-btn">+ Add Experiment</button>
        </div>
        <div id="fullcalendar"></div>
      </div>

      <!-- Event Modal -->
      <div id="event-modal" class="modal hidden">
        <div class="modal-overlay"></div>
        <div class="modal-content">
          <div class="modal-header">
            <h3 id="modal-title">Add Experiment</h3>
            <button class="modal-close" id="modal-close">×</button>
          </div>
          <form id="event-form">
            <input type="hidden" id="event-id">
            <div class="form-group">
              <label for="event-title">Experiment Title</label>
              <input type="text" id="event-title" required placeholder="e.g., Western Blot - Sample Batch 3">
            </div>
            <div class="form-group">
              <label for="event-type">Experiment Type</label>
              <select id="event-type" required>
                <option value="">Select type...</option>
                <option value="ICC">ICC (Immunocytochemistry)</option>
                <option value="Western Blot">Western Blotting</option>
                <option value="Exosome Isolation">Exosome Isolation</option>
                <option value="miRNA Isolation">miRNA Isolation</option>
                <option value="cDNA Synthesis">cDNA Synthesis</option>
                <option value="RT-qPCR">RT-qPCR</option>
              </select>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="event-date">Date</label>
                <input type="date" id="event-date" required>
              </div>
              <div class="form-group">
                <label for="event-time">Time (optional)</label>
                <input type="time" id="event-time">
              </div>
            </div>
            <div class="form-group">
              <label for="event-notes">Notes</label>
              <textarea id="event-notes" rows="3" placeholder="Protocol details, sample info, etc."></textarea>
            </div>
            <div class="form-group">
              <label for="event-samples">Number of Samples</label>
              <input type="number" id="event-samples" min="1" placeholder="e.g., 60">
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" id="event-delete" style="display:none">Delete</button>
              <button type="submit" class="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  init() {
    const calendarEl = document.getElementById('fullcalendar');
    if (!calendarEl) return;

    const events = Storage.get('events', []);

    const calendar = new FullCalendar.Calendar(calendarEl, {
      initialView: 'dayGridMonth',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay'
      },
      height: 'auto',
      editable: true,
      selectable: true,
      dayMaxEvents: 3,
      events: events.map(e => ({
        id: e.id,
        title: e.title,
        start: e.date + (e.time ? 'T' + e.time : ''),
        backgroundColor: getExperimentColor(e.type),
        borderColor: getExperimentColor(e.type),
        extendedProps: { type: e.type, notes: e.notes, samples: e.samples }
      })),
      dateClick(info) {
        openModal(null, info.dateStr);
      },
      eventClick(info) {
        const event = events.find(e => e.id === info.event.id);
        openModal(event);
      },
      eventDrop(info) {
        // Update date when dragged
        const updated = events.map(e => {
          if (e.id === info.event.id) {
            return { ...e, date: info.event.startStr.split('T')[0] };
          }
          return e;
        });
        Storage.set('events', updated);
      }
    });

    calendar.render();

    // Modal handling
    const modal = document.getElementById('event-modal');
    const form = document.getElementById('event-form');

    document.getElementById('add-event-btn').addEventListener('click', () => openModal(null));
    document.getElementById('modal-close').addEventListener('click', () => closeModal());
    document.querySelector('.modal-overlay').addEventListener('click', () => closeModal());

    function openModal(event, prefillDate) {
      document.getElementById('modal-title').textContent = event ? 'Edit Experiment' : 'Add Experiment';
      document.getElementById('event-id').value = event ? event.id : '';
      document.getElementById('event-title').value = event ? event.title : '';
      document.getElementById('event-type').value = event ? event.type : '';
      document.getElementById('event-date').value = event ? event.date : (prefillDate || dayjs().format('YYYY-MM-DD'));
      document.getElementById('event-time').value = event ? (event.time || '') : '';
      document.getElementById('event-notes').value = event ? (event.notes || '') : '';
      document.getElementById('event-samples').value = event ? (event.samples || '') : '';
      document.getElementById('event-delete').style.display = event ? 'block' : 'none';
      modal.classList.remove('hidden');
    }

    function closeModal() {
      modal.classList.add('hidden');
      form.reset();
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('event-id').value || 'evt_' + Date.now();
      const newEvent = {
        id,
        title: document.getElementById('event-title').value,
        type: document.getElementById('event-type').value,
        date: document.getElementById('event-date').value,
        time: document.getElementById('event-time').value || null,
        notes: document.getElementById('event-notes').value,
        samples: document.getElementById('event-samples').value ? parseInt(document.getElementById('event-samples').value) : null
      };

      let updated;
      if (document.getElementById('event-id').value) {
        updated = events.map(e => e.id === id ? newEvent : e);
      } else {
        updated = [...events, newEvent];
      }
      Storage.set('events', updated);
      closeModal();
      // Refresh calendar
      calendar.removeAllEvents();
      updated.forEach(e => calendar.addEvent({
        id: e.id,
        title: e.title,
        start: e.date + (e.time ? 'T' + e.time : ''),
        backgroundColor: getExperimentColor(e.type),
        borderColor: getExperimentColor(e.type),
        extendedProps: { type: e.type, notes: e.notes, samples: e.samples }
      }));
    });

    document.getElementById('event-delete').addEventListener('click', () => {
      const id = document.getElementById('event-id').value;
      if (id && confirm('Delete this experiment?')) {
        const updated = events.filter(e => e.id !== id);
        Storage.set('events', updated);
        closeModal();
        calendar.removeAllEvents();
        updated.forEach(e => calendar.addEvent({
          id: e.id,
          title: e.title,
          start: e.date + (e.time ? 'T' + e.time : ''),
          backgroundColor: getExperimentColor(e.type),
          borderColor: getExperimentColor(e.type),
          extendedProps: { type: e.type, notes: e.notes, samples: e.samples }
        }));
      }
    });
  }
}
```

- [ ] **Step 2: Create `css/calendar.css`**

```css
.calendar-view { max-width: 1100px; }

.calendar-view .card-header { margin-bottom: 1.5rem; }

#fullcalendar {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1rem;
}

/* FullCalendar theme overrides */
.fc {
  --fc-border-color: var(--border);
  --fc-button-bg-color: var(--accent);
  --fc-button-border-color: var(--accent);
  --fc-button-hover-bg-color: var(--accent-hover);
  --fc-button-hover-border-color: var(--accent-hover);
  --fc-today-bg-color: var(--accent-light);
  --fc-page-bg-color: var(--bg-secondary);
  --fc-neutral-bg-color: var(--bg-tertiary);
  font-family: inherit;
}

.fc .fc-toolbar-title { font-size: 1.2rem; color: var(--text-primary); }
.fc .fc-button { border-radius: var(--radius); font-weight: 600; font-size: 0.85rem; }
.fc .fc-button-active { background: var(--accent-hover) !important; }
.fc .fc-daygrid-day-number { color: var(--text-primary); padding: 0.5rem; }
.fc .fc-col-header-cell-cushion { color: var(--text-secondary); padding: 0.75rem 0; font-weight: 600; }
.fc .fc-event { border-radius: 4px; padding: 2px 6px; font-size: 0.8rem; cursor: pointer; }
.fc .fc-daygrid-day.fc-day-today { background: var(--accent-light) !important; }
.fc .fc-scrollgrid { border-color: var(--border); }
.fc td, .fc th { border-color: var(--border) !important; }

/* Modal */
.modal {
  position: fixed;
  inset: 0;
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(4px);
}

.modal-content {
  position: relative;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  padding: 1.5rem;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.modal-header h3 { color: var(--text-primary); }

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-muted);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
}

.modal-close:hover { background: var(--bg-tertiary); color: var(--text-primary); }

.form-group { margin-bottom: 1rem; }
.form-group label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 0.35rem;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.9rem;
  outline: none;
  transition: border-color var(--transition);
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus { border-color: var(--accent); }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

.form-actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn-sm { padding: 0.5rem 1rem; font-size: 0.85rem; width: auto; }
.btn-secondary { background: var(--bg-tertiary); color: var(--text-primary); border: 1px solid var(--border); }
.btn-secondary:hover { background: var(--border); }
.btn-danger { background: var(--danger); color: #fff; }
.btn-danger:hover { opacity: 0.9; }
```

- [ ] **Step 3: Verify**

Calendar renders with month/week/day views. Click a date → modal opens with form. Fill in experiment details → saves to LocalStorage, appears as colored event. Drag events to reschedule. Click event → edit/delete. Refresh page → events persist.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: FullCalendar integration with event CRUD modal and experiment color coding"
```

---

### Task 6: Experiments Catalog

**Files:**
- Modify: `Planer/js/app.js` (replace experiments stub)
- Create: `Planer/css/experiments.css`

**Interfaces:**
- Consumes: experiment data objects
- Produces: Grid of experiment cards with type, description, estimated duration, sample capacity, and common issues

- [ ] **Step 1: Replace experiments route in `app.js`**

```javascript
experiments: {
  render() {
    const experimentCatalog = [
      {
        name: 'ICC',
        fullName: 'Immunocytochemistry',
        emoji: '🔬',
        color: '#7c8cf8',
        duration: '2-3 days',
        samples: 'Sputum slides',
        description: 'Detection of specific proteins in sputum cell samples using antibodies.',
        steps: ['Fix cells on slides', 'Permeabilize & block', 'Primary antibody incubation', 'Secondary antibody incubation', 'Counterstain & mount', 'Microscopy imaging'],
        tips: ['Use fresh sputum samples for best morphology', 'Include positive and negative controls', 'Optimize antibody concentration with titration']
      },
      {
        name: 'Western Blot',
        fullName: 'Western Blotting',
        emoji: '🧬',
        color: '#e71d36',
        duration: '1-2 days',
        samples: 'Cell/tissue lysates',
        description: 'Protein separation by SDS-PAGE and detection with specific antibodies.',
        steps: ['Protein extraction & quantification', 'SDS-PAGE gel preparation', 'Electrophoresis transfer', 'Membrane blocking', 'Antibody incubation', 'Detection & analysis'],
        tips: ['Keep samples on ice throughout', 'Use fresh transfer buffer', 'Optimize exposure time for detection']
      },
      {
        name: 'Exosome Isolation',
        fullName: 'Exosome Isolation from Blood Serum',
        emoji: '🩸',
        color: '#2ec4b6',
        duration: '1-2 days',
        samples: 'Blood serum',
        description: 'Isolation of exosomes from blood serum using differential ultracentrifugation.',
        steps: ['Blood collection & serum separation', 'Sequential centrifugation', 'Ultracentrifugation', 'PBS wash', 'Exosome pellet resuspension', 'Characterization (NTA/Western blot)'],
        tips: ['Process serum quickly to prevent degradation', 'Use ultra-clear centrifuge tubes', 'Store pellets at -80°C if not proceeding immediately']
      },
      {
        name: 'miRNA Isolation',
        fullName: 'miRNA Isolation from Exosomes',
        emoji: '🧪',
        color: '#ff9f1c',
        duration: '1 day',
        samples: 'Exosome pellets',
        description: 'Extraction of miRNA from isolated exosome samples.',
        steps: ['Lysis buffer addition', 'Phase separation (phenol-chloroform)', 'RNA binding column purification', 'Wash steps', 'Elution of purified miRNA', 'Quality assessment (Bioanalyzer)'],
        tips: ['Use RNase-free reagents throughout', 'Work in a designated RNase-free area', 'Quantify RNA before proceeding to cDNA synthesis']
      },
      {
        name: 'cDNA Synthesis',
        fullName: 'cDNA Synthesis from RNA',
        emoji: '🔄',
        color: '#9b5de5',
        duration: '半天 (Half day)',
        samples: 'Total RNA / miRNA',
        description: 'Reverse transcription of RNA to complementary DNA for downstream applications.',
        steps: ['RNA quantification & quality check', 'Primer annealing', 'Reverse transcription reaction', 'cDNA cleanup/quantification', 'Storage at -20°C'],
        tips: ['Use appropriate primers (oligo-dT, random hexamers, or gene-specific)', 'Include no-RT control', 'Avoid repeated freeze-thaw cycles']
      },
      {
        name: 'RT-qPCR',
        fullName: 'Quantitative Real-Time PCR',
        emoji: '📊',
        color: '#f15bb5',
        duration: '1 day',
        samples: '60 samples total',
        description: 'Quantitative amplification and measurement of target gene expression.',
        steps: ['Primer design & validation', 'Master mix preparation', 'Sample loading (96/384-well plate)', 'qPCR run setup', 'Data acquisition & analysis', 'Relative quantification (ΔΔCt)'],
        tips: ['Run technical replicates (minimum triplicates)', 'Include no-template and no-RT controls', 'Validate primer efficiency before running samples', 'Process 60 samples in batches to avoid pipetting errors']
      }
    ];

    return `
      <div class="experiments-view">
        <div class="card-header">
          <h2>🧪 Experiment Catalog</h2>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">Reference protocols and details for your experiments</p>
        </div>
        <div class="experiment-grid">
          ${experimentCatalog.map(exp => `
            <div class="experiment-card" style="--exp-color: ${exp.color}">
              <div class="experiment-card-header">
                <span class="experiment-emoji">${exp.emoji}</span>
                <div>
                  <h3>${exp.name}</h3>
                  <span class="experiment-fullname">${exp.fullName}</span>
                </div>
              </div>
              <p class="experiment-desc">${exp.description}</p>
              <div class="experiment-meta">
                <span>⏱️ ${exp.duration}</span>
                <span>🧪 ${exp.samples}</span>
              </div>
              <details class="experiment-details">
                <summary>Protocol Steps</summary>
                <ol class="experiment-steps">
                  ${exp.steps.map(s => `<li>${s}</li>`).join('')}
                </ol>
              </details>
              <div class="experiment-tips">
                <strong>💡 Tips:</strong>
                <ul>
                  ${exp.tips.map(t => `<li>${t}</li>`).join('')}
                </ul>
              </div>
              <button class="btn btn-primary btn-sm" onclick="Router.navigate('#calendar')">📅 Schedule This</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },
  init() {}
}
```

- [ ] **Step 2: Create `css/experiments.css`**

```css
.experiments-view { max-width: 1200px; }

.experiment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 1.25rem;
  margin-top: 1.5rem;
}

.experiment-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow);
  border-top: 3px solid var(--exp-color, var(--accent));
  transition: transform var(--transition), box-shadow var(--transition);
}

.experiment-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.experiment-card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.experiment-emoji { font-size: 2rem; }
.experiment-card-header h3 { font-size: 1.1rem; color: var(--text-primary); }
.experiment-fullname { font-size: 0.8rem; color: var(--text-muted); }

.experiment-desc {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.experiment-meta {
  display: flex;
  gap: 1.5rem;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 1rem;
}

.experiment-details {
  margin-bottom: 1rem;
}

.experiment-details summary {
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--accent);
  cursor: pointer;
  padding: 0.5rem 0;
}

.experiment-steps {
  list-style: decimal;
  padding-left: 1.25rem;
  margin-top: 0.5rem;
}

.experiment-steps li {
  font-size: 0.85rem;
  color: var(--text-secondary);
  padding: 0.2rem 0;
}

.experiment-tips {
  background: var(--accent-light);
  border-radius: var(--radius);
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  font-size: 0.85rem;
}

.experiment-tips strong { color: var(--accent); display: block; margin-bottom: 0.35rem; }

.experiment-tips ul {
  list-style: disc;
  padding-left: 1rem;
  color: var(--text-secondary);
}

.experiment-tips li { padding: 0.15rem 0; }

.experiment-card .btn { margin-top: 0.5rem; }
```

- [ ] **Step 3: Verify**

Experiments page shows 6 color-coded cards. Click "Protocol Steps" to expand. "Schedule This" navigates to calendar. Cards hover-animate. Responsive on mobile.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: experiment catalog with protocols, tips, and schedule linking"
```

---

### Task 7: Priority Task List

**Files:**
- Modify: `Planer/js/app.js` (replace priorities stub)
- Create: `Planer/css/priorities.css`

**Interfaces:**
- Consumes: `Storage.get/set('priorities')`
- Produces: CRUD priority list with drag-to-reorder, completion toggle, filtering

- [ ] **Step 1: Replace priorities route in `app.js`**

```javascript
priorities: {
  render() {
    const priorities = Storage.get('priorities', []);
    const completed = priorities.filter(p => p.completed).length;
    const total = priorities.length;

    return `
      <div class="priorities-view">
        <div class="card-header">
          <h2>✅ Priority Tasks</h2>
          <span class="priority-count">${completed}/${total} completed</span>
        </div>

        <!-- Add task form -->
        <div class="card priority-add-card">
          <form id="priority-form" class="priority-form">
            <input type="text" id="priority-text" placeholder="Add a new priority task..." required>
            <select id="priority-level">
              <option value="high">🔴 High</option>
              <option value="medium" selected>🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
            <button type="submit" class="btn btn-primary btn-sm">Add</button>
          </form>
        </div>

        <!-- Filter tabs -->
        <div class="priority-filters">
          <button class="filter-btn active" data-filter="all">All (${total})</button>
          <button class="filter-btn" data-filter="active">Active (${total - completed})</button>
          <button class="filter-btn" data-filter="completed">Completed (${completed})</button>
        </div>

        <!-- Task list -->
        <div class="card">
          <div id="priority-list" class="priority-list">
            ${priorities.length === 0
              ? '<p class="empty-state">No priorities yet. Add one above!</p>'
              : priorities.map((p, i) => `
                <div class="priority-item ${p.completed ? 'completed' : ''}" data-id="${p.id}" data-level="${p.level}" draggable="true">
                  <span class="drag-handle">⠿</span>
                  <button class="priority-check" data-id="${p.id}">${p.completed ? '☑️' : '⬜'}</button>
                  <span class="priority-text">${p.text}</span>
                  <span class="priority-level-badge level-${p.level}">
                    ${p.level === 'high' ? '🔴' : p.level === 'medium' ? '🟡' : '🟢'}
                  </span>
                  <button class="priority-delete" data-id="${p.id}">×</button>
                </div>
              `).join('')
            }
          </div>
        </div>
      </div>
    `;
  },

  init() {
    const form = document.getElementById('priority-form');
    const list = document.getElementById('priority-list');

    // Add task
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = document.getElementById('priority-text').value.trim();
      const level = document.getElementById('priority-level').value;
      if (!text) return;

      const priorities = Storage.get('priorities', []);
      priorities.push({
        id: 'pri_' + Date.now(),
        text,
        level,
        completed: false,
        createdAt: new Date().toISOString()
      });
      Storage.set('priorities', priorities);
      document.getElementById('priority-text').value = '';
      // Re-render
      Router.resolve();
    });

    // Toggle complete / Delete
    list.addEventListener('click', (e) => {
      const priorities = Storage.get('priorities', []);

      if (e.target.classList.contains('priority-check')) {
        const id = e.target.dataset.id;
        const updated = priorities.map(p =>
          p.id === id ? { ...p, completed: !p.completed } : p
        );
        Storage.set('priorities', updated);
        Router.resolve();
      }

      if (e.target.classList.contains('priority-delete')) {
        const id = e.target.dataset.id;
        const updated = priorities.filter(p => p.id !== id);
        Storage.set('priorities', updated);
        Router.resolve();
      }
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.priority-item').forEach(item => {
          if (filter === 'all') {
            item.style.display = '';
          } else if (filter === 'active') {
            item.style.display = item.classList.contains('completed') ? 'none' : '';
          } else if (filter === 'completed') {
            item.style.display = item.classList.contains('completed') ? '' : 'none';
          }
        });
      });
    });

    // Drag and drop reorder
    let dragItem = null;
    list.addEventListener('dragstart', (e) => {
      dragItem = e.target.closest('.priority-item');
      if (dragItem) {
        dragItem.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      }
    });

    list.addEventListener('dragend', (e) => {
      if (dragItem) {
        dragItem.classList.remove('dragging');
        dragItem = null;
      }
    });

    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      const afterElement = getDragAfterElement(list, e.clientY);
      if (dragItem) {
        if (afterElement == null) {
          list.appendChild(dragItem);
        } else {
          list.insertBefore(dragItem, afterElement);
        }
      }
    });

    list.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!dragItem) return;
      // Save new order
      const priorities = Storage.get('priorities', []);
      const ids = [...list.querySelectorAll('.priority-item')].map(el => el.dataset.id);
      const reordered = ids.map(id => priorities.find(p => p.id === id)).filter(Boolean);
      Storage.set('priorities', reordered);
    });

    function getDragAfterElement(container, y) {
      const elements = [...container.querySelectorAll('.priority-item:not(.dragging)')];
      return elements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
          return { offset, element: child };
        }
        return closest;
      }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
  }
}
```

- [ ] **Step 2: Create `css/priorities.css`**

```css
.priorities-view { max-width: 800px; }

.priority-count { font-size: 0.85rem; color: var(--text-muted); }

.priority-add-card { margin-bottom: 1rem; }

.priority-form {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.priority-form input[type="text"] { flex: 1; padding: 0.65rem 0.85rem; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-primary); color: var(--text-primary); outline: none; }
.priority-form input:focus { border-color: var(--accent); }
.priority-form select { padding: 0.65rem; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-primary); color: var(--text-primary); min-width: 120px; }

.priority-filters {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.filter-btn {
  padding: 0.45rem 1rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 500;
  transition: all var(--transition);
}

.filter-btn:hover { background: var(--bg-tertiary); }
.filter-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }

.priority-list { display: flex; flex-direction: column; gap: 0.5rem; }

.priority-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  transition: all var(--transition);
}

.priority-item:hover { border-color: var(--accent); }
.priority-item.completed { opacity: 0.6; }
.priority-item.completed .priority-text { text-decoration: line-through; }
.priority-item.dragging { opacity: 0.4; transform: scale(0.98); }

.drag-handle {
  cursor: grab;
  color: var(--text-muted);
  font-size: 1rem;
  user-select: none;
}

.priority-check {
  background: none;
  border: none;
  font-size: 1.1rem;
  padding: 0;
}

.priority-text {
  flex: 1;
  color: var(--text-primary);
  font-size: 0.9rem;
}

.level-high { font-size: 0.85rem; }
.level-medium { font-size: 0.85rem; }
.level-low { font-size: 0.85rem; }

.priority-delete {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: var(--text-muted);
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  transition: all var(--transition);
}

.priority-delete:hover { background: var(--danger); color: #fff; }
```

- [ ] **Step 3: Verify**

Add tasks with different priority levels. Toggle completion (strikethrough + opacity). Drag to reorder (persists to LocalStorage). Filter by active/completed. Delete tasks.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: priority task list with drag-reorder, filtering, and completion toggle"
```

---

### Task 8: Timeline / Deadline Tracker

**Files:**
- Modify: `Planer/js/app.js` (replace timeline stub)
- Create: `Planer/css/timeline.css`

**Interfaces:**
- Consumes: `Storage.get('events')`, `Storage.get('deadlines')`, `dayjs()`
- Produces: Countdown cards for each upcoming experiment/deadline with days remaining, progress bars

- [ ] **Step 1: Replace timeline route in `app.js`**

```javascript
timeline: {
  render() {
    const events = Storage.get('events', []);
    const deadlines = Storage.get('deadlines', []);
    const today = dayjs();

    // Merge events + deadlines into timeline items
    const allItems = [
      ...events.map(e => ({
        id: e.id,
        title: e.title,
        type: e.type,
        date: e.date,
        category: 'experiment',
        notes: e.notes
      })),
      ...deadlines.map(d => ({
        id: d.id,
        title: d.title,
        type: d.type || 'Deadline',
        date: d.date,
        category: 'deadline',
        notes: d.notes
      }))
    ].filter(item => dayjs(item.date).isAfter(today.subtract(1, 'day')))
     .sort((a, b) => a.date.localeCompare(b.date));

    return `
      <div class="timeline-view">
        <div class="card-header">
          <h2>⏱️ Deadline Tracker</h2>
          <button class="btn btn-primary btn-sm" id="add-deadline-btn">+ Add Deadline</button>
        </div>

        <!-- Add deadline modal -->
        <div id="deadline-modal" class="modal hidden">
          <div class="modal-overlay"></div>
          <div class="modal-content">
            <div class="modal-header">
              <h3>Add Deadline</h3>
              <button class="modal-close deadline-modal-close">×</button>
            </div>
            <form id="deadline-form">
              <div class="form-group">
                <label for="deadline-title">Title</label>
                <input type="text" id="deadline-title" required placeholder="e.g., Submit ethics approval">
              </div>
              <div class="form-group">
                <label for="deadline-date">Due Date</label>
                <input type="date" id="deadline-date" required>
              </div>
              <div class="form-group">
                <label for="deadline-notes">Notes</label>
                <textarea id="deadline-notes" rows="2" placeholder="Additional details..."></textarea>
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">Save Deadline</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Timeline list -->
        <div class="timeline-list">
          ${allItems.length === 0
            ? '<div class="card"><p class="empty-state">No upcoming experiments or deadlines. <a href="#calendar">Schedule something →</a></p></div>'
            : allItems.map(item => {
              const daysLeft = dayjs(item.date).diff(today, 'day');
              const isOverdue = daysLeft < 0;
              const isToday = daysLeft === 0;
              const isTomorrow = daysLeft === 1;
              const isUrgent = daysLeft <= 3 && daysLeft >= 0;
              const progress = Math.max(0, Math.min(100, ((14 - Math.max(0, daysLeft)) / 14) * 100));

              let statusClass = 'timeline-upcoming';
              let statusText = `${daysLeft} days left`;
              if (isOverdue) { statusClass = 'timeline-overdue'; statusText = `${Math.abs(daysLeft)} days overdue`; }
              else if (isToday) { statusClass = 'timeline-today'; statusText = 'Today!'; }
              else if (isTomorrow) { statusClass = 'timeline-tomorrow'; statusText = 'Tomorrow'; }
              else if (isUrgent) { statusClass = 'timeline-urgent'; }

              return `
                <div class="timeline-card ${statusClass}">
                  <div class="timeline-card-header">
                    <span class="timeline-type-badge" style="background: ${getExperimentColor(item.type)}20; color: ${getExperimentColor(item.type)}">${item.type}</span>
                    <span class="timeline-category">${item.category === 'deadline' ? '📋 Deadline' : '🧪 Experiment'}</span>
                  </div>
                  <h3 class="timeline-title">${item.title}</h3>
                  <div class="timeline-meta">
                    <span class="timeline-date">📅 ${dayjs(item.date).format('MMM D, YYYY')}</span>
                    <span class="timeline-days ${statusClass}">${statusText}</span>
                  </div>
                  ${item.notes ? `<p class="timeline-notes">${item.notes}</p>` : ''}
                  <div class="timeline-progress">
                    <div class="progress-bar">
                      <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <span class="progress-label">${Math.round(progress)}% time elapsed</span>
                  </div>
                </div>
              `;
            }).join('')
          }
        </div>
      </div>
    `;
  },

  init() {
    const modal = document.getElementById('deadline-modal');
    const form = document.getElementById('deadline-form');

    document.getElementById('add-deadline-btn').addEventListener('click', () => {
      modal.classList.remove('hidden');
      document.getElementById('deadline-date').value = dayjs().add(7, 'day').format('YYYY-MM-DD');
    });

    document.querySelectorAll('.deadline-modal-close, .modal-overlay').forEach(el => {
      el.addEventListener('click', () => modal.classList.add('hidden'));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const deadlines = Storage.get('deadlines', []);
      deadlines.push({
        id: 'dl_' + Date.now(),
        title: document.getElementById('deadline-title').value,
        date: document.getElementById('deadline-date').value,
        notes: document.getElementById('deadline-notes').value
      });
      Storage.set('deadlines', deadlines);
      modal.classList.add('hidden');
      form.reset();
      Router.resolve();
    });
  }
}
```

- [ ] **Step 2: Create `css/timeline.css`**

```css
.timeline-view { max-width: 900px; }

.timeline-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
}

.timeline-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.25rem 1.5rem;
  box-shadow: var(--shadow);
  transition: transform var(--transition);
}

.timeline-card:hover { transform: translateX(4px); }

.timeline-card.timeline-overdue { border-left: 4px solid var(--danger); }
.timeline-card.timeline-today { border-left: 4px solid var(--warning); background: var(--warning); background: rgba(255,159,28,0.05); }
.timeline-card.timeline-tomorrow { border-left: 4px solid var(--warning); }
.timeline-card.timeline-urgent { border-left: 4px solid var(--danger); }

.timeline-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.timeline-type-badge {
  font-size: 0.75rem;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-weight: 600;
}

.timeline-category { font-size: 0.8rem; color: var(--text-muted); }

.timeline-title {
  font-size: 1.1rem;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.timeline-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
}

.timeline-date { color: var(--text-secondary); }

.timeline-days {
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: var(--radius);
}

.timeline-days.timeline-overdue { background: var(--danger); color: #fff; }
.timeline-days.timeline-today { background: var(--warning); color: #000; }
.timeline-days.timeline-tomorrow { background: var(--warning); color: #000; }
.timeline-days.timeline-urgent { background: rgba(231,29,54,0.15); color: var(--danger); }
.timeline-days.timeline-upcoming { color: var(--accent); }

.timeline-notes {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-style: italic;
  margin-bottom: 0.75rem;
}

.timeline-progress { margin-top: 0.5rem; }

.progress-bar {
  width: 100%;
  height: 6px;
  background: var(--bg-tertiary);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), var(--warning));
  border-radius: 999px;
  transition: width 0.5s ease;
}

.progress-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 0.25rem;
  display: block;
}
```

- [ ] **Step 3: Verify**

Timeline shows all upcoming experiments from calendar + manually added deadlines. Countdown shows days remaining. Overdue items highlighted in red. Progress bar fills as deadline approaches. Add deadline modal works.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: deadline tracker with countdown, progress bars, and urgency indicators"
```

---

### Task 9: Troubleshooting Reference

**Files:**
- Modify: `Planer/js/app.js` (replace troubleshooting stub)
- Create: `Planer/css/troubleshooting.css` (or extend existing)

**Interfaces:**
- Consumes: Static troubleshooting data
- Produces: Searchable/filterable reference table organized by experiment type

- [ ] **Step 1: Replace troubleshooting route in `app.js`**

```javascript
troubleshooting: {
  render() {
    const issues = [
      { type: 'ICC', problem: 'No fluorescence signal', cause: 'Antibody concentration too low or old secondary antibody', solution: 'Increase primary antibody concentration; use fresh secondary antibody; extend incubation time' },
      { type: 'ICC', problem: 'High background staining', cause: 'Insufficient blocking or over-permeabilization', solution: 'Extend blocking time to 1 hour; reduce Triton X-100 concentration; increase washes' },
      { type: 'ICC', problem: 'Poor cell morphology', cause: 'Fixation issues', solution: 'Use fresh 4% PFA; fix for exactly 15 min at RT; avoid over-fixation' },

      { type: 'Western Blot', problem: 'No bands visible', cause: 'Transfer failure or antibody issues', solution: 'Check transfer efficiency with Ponceau S; verify antibody specificity; increase protein loading' },
      { type: 'Western Blot', problem: 'Multiple non-specific bands', cause: 'Antibody cross-reactivity', solution: 'Increase blocking time; use higher antibody dilution; try different blocking buffer (5% milk vs BSA)' },
      { type: 'Western Blot', problem: 'High background', cause: 'Insufficient washing', solution: 'Increase wash次数 (number of washes) to 5×; extend each wash to 10 min; reduce antibody concentration' },

      { type: 'Exosome Isolation', problem: 'Low exosome yield', cause: 'Incomplete pelleting or degraded samples', solution: 'Extend ultracentrifugation to 2 hours; ensure 4°C temperature; use fresh serum samples' },
      { type: 'Exosome Isolation', problem: 'Protein contamination', cause: 'Inadequate washing steps', solution: 'Add extra PBS wash before final pelleting; centrifuge at higher speed for shorter time' },

      { type: 'miRNA Isolation', problem: 'RNA degradation', cause: 'RNase contamination', solution: 'Use RNase-free tubes and reagents; work in designated clean area; include RNase inhibitor' },
      { type: 'miRNA Isolation', problem: 'Low RNA concentration', cause: 'Insufficient lysis or column binding', solution: 'Increase lysis buffer volume; ensure proper mixing; elute in smaller volume for concentration' },

      { type: 'cDNA Synthesis', problem: 'No RT-PCR product', cause: 'Poor reverse transcription efficiency', solution: 'Check RNA quality (RIN > 7); optimize annealing temperature; use fresh reverse transcriptase' },
      { type: 'cDNA Synthesis', problem: 'Genomic DNA contamination', cause: 'No DNase treatment', solution: 'Treat RNA with DNase I before reverse transcription; include no-RT control' },

      { type: 'RT-qPCR', problem: 'Inconsistent Ct values', cause: 'Pipetting errors or poor mixing', solution: 'Use calibrated pipettes; prepare master mix; run technical triplicates; centrifuge plate before running' },
      { type: 'RT-qPCR', problem: 'Primer dimers detected', cause: 'Suboptimal primer design', solution: 'Redesign primers; check Tm differences; use SYBR green melt curve analysis; test primer efficiency' },
      { type: 'RT-qPCR', problem: 'No amplification', cause: 'Template degradation or inhibitor contamination', solution: 'Dilute template 1:10; check RNA/DNA quality; include positive control; verify thermal cycler function' }
    ];

    const types = [...new Set(issues.map(i => i.type))];

    return `
      <div class="troubleshooting-view">
        <div class="card-header">
          <h2>🔧 Troubleshooting Guide</h2>
        </div>

        <!-- Search -->
        <div class="card search-card">
          <input type="text" id="ts-search" placeholder="🔍 Search issues (e.g., 'no bands', 'background', 'low yield')..." class="ts-search-input">
        </div>

        <!-- Filter by experiment type -->
        <div class="ts-type-filters">
          <button class="ts-type-btn active" data-type="all">All</button>
          ${types.map(t => `<button class="ts-type-btn" data-type="${t}">${t}</button>`).join('')}
        </div>

        <!-- Issues table -->
        <div class="card ts-table-card">
          <div class="ts-table-wrapper">
            <table class="ts-table">
              <thead>
                <tr>
                  <th>Experiment</th>
                  <th>Problem</th>
                  <th>Possible Cause</th>
                  <th>Solution</th>
                </tr>
              </thead>
              <tbody id="ts-tbody">
                ${issues.map(i => `
                  <tr data-type="${i.type}">
                    <td><span class="ts-type-badge" style="background: ${getExperimentColor(i.type)}20; color: ${getExperimentColor(i.type)}">${i.type}</span></td>
                    <td class="ts-problem">${i.problem}</td>
                    <td>${i.cause}</td>
                    <td>${i.solution}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <p id="ts-no-results" class="empty-state" style="display:none">No matching issues found.</p>
        </div>
      </div>
    `;
  },

  init() {
    const search = document.getElementById('ts-search');
    const tbody = document.getElementById('ts-tbody');
    const noResults = document.getElementById('ts-no-results');
    let activeType = 'all';

    function filterTable() {
      const query = search.value.toLowerCase();
      const rows = tbody.querySelectorAll('tr');
      let visible = 0;

      rows.forEach(row => {
        const type = row.dataset.type;
        const text = row.textContent.toLowerCase();
        const matchesType = activeType === 'all' || type === activeType;
        const matchesSearch = !query || text.includes(query);

        if (matchesType && matchesSearch) {
          row.style.display = '';
          visible++;
        } else {
          row.style.display = 'none';
        }
      });

      noResults.style.display = visible === 0 ? '' : 'none';
    }

    search.addEventListener('input', filterTable);

    document.querySelectorAll('.ts-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.ts-type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeType = btn.dataset.type;
        filterTable();
      });
    });
  }
}
```

- [ ] **Step 2: Create troubleshooting CSS (add to existing `experiments.css` or separate file)**

Create `Planer/css/troubleshooting.css` — add to index.html:

```css
.troubleshooting-view { max-width: 1200px; }

.search-card { margin-bottom: 1rem; }

.ts-search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.95rem;
  outline: none;
}

.ts-search-input:focus { border-color: var(--accent); }

.ts-type-filters {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.ts-type-btn {
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 500;
  transition: all var(--transition);
}

.ts-type-btn:hover { background: var(--bg-tertiary); }
.ts-type-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }

.ts-table-wrapper { overflow-x: auto; }

.ts-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.ts-table th {
  text-align: left;
  padding: 0.75rem 1rem;
  border-bottom: 2px solid var(--border);
  color: var(--text-secondary);
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
  white-space: nowrap;
}

.ts-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
  color: var(--text-primary);
  vertical-align: top;
}

.ts-table tr:hover td { background: var(--accent-light); }

.ts-type-badge {
  display: inline-block;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.ts-problem { font-weight: 600; color: var(--text-primary); }
```

- [ ] **Step 3: Verify**

Troubleshooting page shows full table of issues. Search filters in real-time. Type filter buttons work. Empty state shows when no matches. Responsive horizontal scroll on mobile.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: troubleshooting reference with search and experiment-type filtering"
```

---

### Task 10: Responsive Design + Final Polish

**Files:**
- Create: `Planer/css/responsive.css`
- Modify: `Planer/css/layout.css` (minor adjustments)
- Modify: `Planer/index.html` (add missing CSS link for troubleshooting.css)

**Interfaces:**
- Produces: Fully responsive layout across mobile (375px), tablet (768px), desktop (1024px+)

- [ ] **Step 1: Create `css/responsive.css`**

```css
/* Tablet (768px and below) */
@media (max-width: 768px) {
  .app {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: fixed;
    left: -280px;
    top: 0;
    width: 280px;
    z-index: 200;
    transition: left 0.3s ease;
    box-shadow: var(--shadow-lg);
  }

  .sidebar.open {
    left: 0;
  }

  .mobile-header {
    display: flex;
  }

  .main-content {
    padding: 1rem;
    max-height: calc(100vh - var(--header-height));
    padding-top: calc(var(--header-height) + 1rem);
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .experiment-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .quick-links {
    flex-direction: column;
  }

  .priority-form {
    flex-wrap: wrap;
  }

  .priority-form input[type="text"] {
    width: 100%;
  }

  .ts-table {
    font-size: 0.8rem;
  }

  .ts-table th,
  .ts-table td {
    padding: 0.5rem 0.65rem;
  }
}

/* Mobile (480px and below) */
@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 1rem;
  }

  .dashboard-header h1 {
    font-size: 1.4rem;
  }

  .card-header h2 {
    font-size: 1rem;
  }

  .priority-filters {
    overflow-x: auto;
    flex-wrap: nowrap;
    padding-bottom: 0.5rem;
  }

  .ts-type-filters {
    overflow-x: auto;
    flex-wrap: nowrap;
    padding-bottom: 0.5rem;
  }

  .event-item {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .timeline-meta {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .modal-content {
    width: 95%;
    max-height: 85vh;
  }
}

/* Desktop (1024px+) */
@media (min-width: 1024px) {
  .main-content {
    padding: 2.5rem 3rem;
  }

  .experiment-grid {
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  }
}

/* Touch device optimizations */
@media (hover: none) {
  .priority-item:hover {
    border-color: var(--border);
  }

  .experiment-card:hover {
    transform: none;
  }

  .timeline-card:hover {
    transform: none;
  }
}

/* Sidebar overlay backdrop (mobile) */
.sidebar-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 199;
}

@media (max-width: 768px) {
  .sidebar.open ~ .sidebar-overlay,
  .sidebar.open + .sidebar-overlay {
    display: block;
  }
}

/* Print styles */
@media print {
  .sidebar, .mobile-header, .theme-toggle, .btn { display: none !important; }
  .app { grid-template-columns: 1fr; }
  .main-content { max-height: none; padding: 0; }
  body { background: #fff; color: #000; }
}
```

- [ ] **Step 2: Add sidebar overlay to `index.html`**

After the `</aside>` tag for the sidebar, add:

```html
<div class="sidebar-overlay" id="sidebar-overlay"></div>
```

And in `app.js` init, add click handler:

```javascript
document.getElementById('sidebar-overlay').addEventListener('click', () => {
  sidebar.classList.remove('open');
});
```

- [ ] **Step 3: Verify at multiple breakpoints**

- **375px (iPhone SE):** Single column, hamburger menu, no sidebar visible by default, cards stack vertically
- **768px (iPad):** Sidebar hidden, hamburger menu, 2-column stats, full-width experiment cards
- **1024px+ (Desktop):** Full sidebar visible, multi-column grids, wider padding

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: responsive design for mobile, tablet, and desktop with print styles"
```

---

### Task 11: README + Deployment Prep

**Files:**
- Create: `Planer/README.md`
- Create: `Planer/.gitignore`

- [ ] **Step 1: Create `.gitignore`**

```
.DS_Store
Thumbs.db
*.swp
*~
.vscode/
.idea/
```

- [ ] **Step 2: Create `README.md`**

```markdown
# 🔬 PhD Daily Planner

A responsive, dark/light-themed daily planner designed for PhD scholars managing wet lab experiments.

## Features

- 🔐 Password-protected access
- 📅 FullCalendar integration for experiment scheduling
- 🧪 Experiment catalog (ICC, Western Blot, Exosome Isolation, miRNA, cDNA, RT-qPCR)
- ✅ Priority task management with drag-to-reorder
- ⏱️ Deadline countdown tracker with progress bars
- 🔧 Troubleshooting reference guide
- 🌓 Auto dark/light theme (respects system preference)
- 📱 Fully responsive (mobile + desktop)
- 💾 LocalStorage persistence (no backend required)

## Password

Default password: `9858`

## Usage

1. Open `index.html` in any modern browser
2. Enter the password to unlock
3. Use the sidebar to navigate between views
4. Add experiments to the calendar, manage priorities, track deadlines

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
├── index.html              # Main SPA entry
├── css/
│   ├── reset.css           # CSS reset
│   ├── themes.css          # Light/dark theme variables
│   ├── layout.css          # App shell + auth gate
│   ├── calendar.css        # Calendar + modal styles
│   ├── experiments.css     # Experiment catalog
│   ├── priorities.css      # Priority list
│   ├── timeline.css        # Deadline tracker
│   ├── troubleshooting.css # Troubleshooting table
│   └── responsive.css      # Mobile/tablet/desktop breakpoints
├── js/
│   ├── storage.js          # LocalStorage abstraction
│   ├── theme.js            # Theme management
│   ├── auth.js             # Password gate
│   ├── router.js           # Hash-based SPA routing
│   ├── app.js              # Main app + all view definitions
│   └── [view modules]      # View-specific logic
├── assets/
│   └── favicon.svg
└── README.md
```

## License

MIT
```

- [ ] **Step 3: Final git commit**

```bash
git add .
git commit -m "docs: README with setup instructions and deployment guide"
```

---

## Spec Coverage Checklist

| Requirement | Status | Task |
|---|---|---|
| Password protection (9858) | ✅ | Task 2 |
| LocalStorage persistence | ✅ | Task 2 (Storage module) |
| Auto dark/light theme | ✅ | Task 3 (Theme module) |
| Calendar with scheduling | ✅ | Task 5 (FullCalendar) |
| Experiment types (6 listed) | ✅ | Task 6 (Catalog) |
| Priority lists | ✅ | Task 7 (Drag-reorder) |
| Troubleshooting section | ✅ | Task 9 (Searchable table) |
| Mobile + Desktop responsive | ✅ | Task 10 (Breakpoints) |
| Deadline tracking / days remaining | ✅ | Task 8 (Countdown + progress) |
| Selectable experiment types | ✅ | Task 5 + 6 (Modal select + catalog) |
| GitHub Pages compatible | ✅ | Static files only, CDN libs |
| Versatile PhD scholar features | ✅ | All views combined |

## Self-Review Notes

1. **Spec coverage:** All 12 user requirements have dedicated tasks. No gaps.
2. **Placeholder scan:** All code blocks contain complete, runnable code. No TBD/TODO markers.
3. **Type consistency:** Storage API (`get/set/remove`) consistent across all tasks. Router API (`init/navigate/resolve`) consistent. `getExperimentColor()` helper defined once, used everywhere. Day.js API consistent (`dayjs().format()`, `dayjs().diff()`, `dayjs().add()`).

---

*Plan created: 2026-07-14*
*Target: GitHub Pages static SPA*
*No build tools required*
