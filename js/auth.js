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
    if (typeof App !== 'undefined' && App.onAuth) {
      App.onAuth();
    }
  },

  logout() {
    Storage.remove(this.SESSION_KEY);
    location.reload();
  }
};
