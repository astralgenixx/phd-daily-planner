const Storage = {
  PREFIX: 'phd_planner_',
  _subscribers: [],

  // Subscribe to any change (set/remove/clear). fn(key, val) is called.
  subscribe(fn) {
    if (typeof fn === 'function') this._subscribers.push(fn);
  },

  _notify(key, val) {
    this._subscribers.forEach(fn => {
      try { fn(key, val); } catch (e) { console.warn('Storage subscriber error:', e); }
    });
  },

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
      this._notify(key, val);
    } catch (e) {
      console.warn('Storage full or unavailable:', e);
    }
  },

  remove(key) {
    localStorage.removeItem(this.PREFIX + key);
    this._notify(key, null);
  },

  getAll() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(this.PREFIX)) {
        try {
          data[k.replace(this.PREFIX, '')] = JSON.parse(localStorage.getItem(k));
        } catch { /* skip */ }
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
    this._notify('*', null);
  }
};
