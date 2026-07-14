const Theme = {
  STORAGE_KEY: 'theme_preference',

  init() {
    const stored = Storage.get(this.STORAGE_KEY, 'auto');
    this.apply(stored);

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

    this.updateIcons();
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

  updateIcons() {
    const preference = Storage.get(this.STORAGE_KEY, 'auto');
    const effective = preference === 'auto'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : preference;
    const icon = effective === 'dark' ? '☀️' : '🌙';
    document.querySelectorAll('.theme-toggle').forEach(btn => btn.textContent = icon);
  }
};

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (Storage.get('theme_preference', 'auto') === 'auto') {
    Theme.updateIcons();
  }
});
