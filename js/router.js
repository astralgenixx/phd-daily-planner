const Router = {
  routes: {},
  current: null,

  init(routes) {
    this.routes = routes;

    window.addEventListener('hashchange', () => this.resolve());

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
