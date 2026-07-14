const App = {
  init() {
    Theme.init();
    Auth.init();
  },

  onAuth() {
    // Register all views (each view file defines a global *View object)
    Router.init({
      dashboard: DashboardView,
      calendar: CalendarView,
      experiments: ExperimentsView,
      priorities: PrioritiesView,
      timeline: TimelineView,
      troubleshooting: TroubleshootingView
    });

    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (menuToggle) {
      menuToggle.addEventListener('click', () => sidebar.classList.add('open'));
    }
    if (overlay) {
      overlay.addEventListener('click', () => sidebar.classList.remove('open'));
    }

    // Close sidebar on nav click (mobile)
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => sidebar.classList.remove('open'));
    });

    // Logout / lock
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => Auth.logout());
    }

    // Sync settings
    const syncBtn = document.getElementById('sync-btn');
    if (syncBtn) {
      syncBtn.addEventListener('click', () => Sync.openSettings());
    }

    // Start cross-device sync (no-op unless enabled in settings)
    Sync.init();
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
