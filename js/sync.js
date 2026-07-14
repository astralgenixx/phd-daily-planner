/*
 * Sync — cross-device sync for the PhD Daily Planner.
 *
 * Model:
 *  - The UI password (9858) only gates the local app.
 *  - A SEPARATE private "sync passphrase" (entered in Settings) becomes the
 *    account key: key = sha256(passphrase + SALT). The key is stored locally
 *    as a bearer token (X-Planner-Key). This keeps data per-user even though
 *    the UI password is shared/public.
 *  - The full planner state (every phd_planner_* key) is synced last-write-wins
 *    against a tiny Express backend (GET/PUT /api/state).
 *  - Local writes are debounced and pushed; the server is polled every 15s and
 *    pulled when it is newer than our last push.
 */
const Sync = {
  CONFIG_KEY: 'sync_config',   // { enabled, serverUrl, key }
  META_KEY: 'sync_meta',       // { pushedAt }
  SALT: 'phd-planner-sync-v1',
  PULL_INTERVAL: 15000,
  PUSH_DEBOUNCE: 800,

  _serverUrl: '',
  _enabled: false,
  _key: null,
  _pushTimer: null,
  _pullTimer: null,
  _busy: false,
  _applying: false,

  init() {
    const cfg = Storage.get(this.CONFIG_KEY, null);
    if (cfg && cfg.enabled && cfg.serverUrl && cfg.key) {
      this._enabled = true;
      this._serverUrl = cfg.serverUrl;
      this._key = cfg.key;
      this._start();
    }
  },

  isEnabled() { return this._enabled; },

  async _deriveKey(passphrase) {
    const buf = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(passphrase + ':' + this.SALT)
    );
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  },

  async _start() {
    try {
      Storage.subscribe(() => this.schedulePush());
      await this.pull(true);
      clearInterval(this._pullTimer);
      this._pullTimer = setInterval(() => this.pull(false), this.PULL_INTERVAL);
    } catch (e) {
      console.warn('Sync init failed:', e);
    }
  },

  schedulePush() {
    if (!this._enabled || this._applying) return;
    clearTimeout(this._pushTimer);
    this._pushTimer = setTimeout(() => this.push(), this.PUSH_DEBOUNCE);
  },

  _collectState() {
    const all = Storage.getAll();
    const data = {};
    Object.keys(all).forEach(k => { data[k] = all[k]; });
    return data;
  },

  async push() {
    if (!this._enabled || !this._serverUrl || !this._key || this._busy) return;
    this._busy = true;
    try {
      const data = this._collectState();
      const res = await fetch(this._endpoint(), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Planner-Key': this._key },
        body: JSON.stringify({ data })
      });
      if (res.ok) {
        const meta = Storage.get(this.META_KEY, {});
        meta.pushedAt = Date.now();
        Storage.set(this.META_KEY, meta);
        this._flash('synced');
      } else if (res.status === 403) {
        this._flash('denied');
      }
    } catch (e) {
      console.warn('Sync push failed:', e);
      this._flash('offline');
    } finally {
      this._busy = false;
    }
  },

  async pull(initial) {
    if (!this._enabled || !this._serverUrl || !this._key) return;
    try {
      const res = await fetch(this._endpoint(), {
        headers: { 'X-Planner-Key': this._key }
      });
      if (res.status === 404) return;
      if (!res.ok) {
        if (res.status === 403) this._flash('denied');
        return;
      }
      const body = await res.json();
      const serverUpdated = body.updatedAt || 0;
      const meta = Storage.get(this.META_KEY, {});
      const pushedAt = meta.pushedAt || 0;

      if (initial || serverUpdated > pushedAt) {
        const data = body.data || {};
        this._applying = true;
        try {
          Object.keys(data).forEach(k => Storage.set(k, data[k]));
        } finally {
          this._applying = false;
        }
        meta.pushedAt = serverUpdated;
        Storage.set(this.META_KEY, meta);
        this._flash('synced');
        // Re-render the active view so changes from another device show up.
        if (!initial && typeof Router !== 'undefined' && Router.current) {
          Router.resolve();
        }
      }
    } catch (e) {
      console.warn('Sync pull failed:', e);
      this._flash('offline');
    }
  },

  _endpoint() {
    return this._serverUrl.replace(/\/+$/, '') + '/api/state';
  },

  async saveConfig(serverUrl, passphrase, enabled) {
    clearInterval(this._pullTimer);
    clearTimeout(this._pushTimer);
    this._enabled = false;
    this._serverUrl = '';
    this._key = null;

    if (enabled && serverUrl && passphrase) {
      this._key = await this._deriveKey(passphrase);
      this._serverUrl = serverUrl.trim().replace(/\/+$/, '');
      this._enabled = true;
      Storage.set(this.CONFIG_KEY, {
        enabled: true,
        serverUrl: this._serverUrl,
        key: this._key
      });
      await this._start();
      return { ok: true };
    }

    // Disabled: wipe stored config but keep local data.
    Storage.remove(this.CONFIG_KEY);
    return { ok: true, disabled: true };
  },

  getStatus() {
    const cfg = Storage.get(this.CONFIG_KEY, null);
    const meta = Storage.get(this.META_KEY, {});
    return {
      enabled: !!(cfg && cfg.enabled),
      serverUrl: cfg ? cfg.serverUrl : '',
      lastPush: meta.pushedAt || 0
    };
  },

  _flash(state) {
    const btn = document.getElementById('sync-btn');
    if (!btn) return;
    const map = { synced: '🔄', offline: '🔄', denied: '⚠️' };
    btn.textContent = map[state] || '🔄';
    btn.dataset.sync = state;
    clearTimeout(this._flashTimer);
    this._flashTimer = setTimeout(() => {
      if (btn.dataset.sync === state) btn.textContent = '🔄';
    }, 2000);
  },

  /* ---------- Settings modal ---------- */

  openSettings() {
    const existing = document.getElementById('sync-modal');
    if (existing) { existing.remove(); }

    const st = this.getStatus();
    const modal = document.createElement('div');
    modal.className = 'modal hidden';
    modal.id = 'sync-modal';
    modal.innerHTML = `
      <div class="modal-overlay" data-close></div>
      <div class="modal-content sync-settings" role="dialog" aria-modal="true" aria-label="Sync settings">
        <div class="modal-header">
          <h3>🔄 Cross-device sync</h3>
          <button class="modal-close" data-close aria-label="Close">×</button>
        </div>
        <div class="modal-body">
          <p class="sync-note">Sync your planner across phone and laptop via your own sync server.
          The <strong>sync passphrase</strong> is private to you and becomes your account key — it is
          <em>different</em> from the app password (9858).</p>

          <div class="form-group">
            <label for="sync-url">Sync server URL</label>
            <input type="url" id="sync-url" placeholder="https://your-sync-server.onrender.com"
                   value="${st.serverUrl ? st.serverUrl.replace(/"/g, '&quot;') : ''}" />
          </div>

          <div class="form-group">
            <label for="sync-pass">Sync passphrase</label>
            <input type="password" id="sync-pass" placeholder="private passphrase (not 9858)"
                   autocomplete="new-password" />
          </div>

          <label class="switch-field">
            <span>Enable sync</span>
            <input type="checkbox" id="sync-on" ${st.enabled ? 'checked' : ''} />
          </label>

          <p class="sync-status" id="sync-status"></p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-close>Cancel</button>
          <button class="btn btn-primary" id="sync-save">Save</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.classList.remove('hidden');

    modal.querySelectorAll('[data-close]').forEach(b =>
      b.addEventListener('click', () => modal.remove()));

    const statusEl = modal.querySelector('#sync-status');
    if (st.enabled && st.lastPush) {
      statusEl.textContent = 'Sync on · last push ' +
        new Date(st.lastPush).toLocaleString();
    }

    modal.querySelector('#sync-save').addEventListener('click', async () => {
      const url = modal.querySelector('#sync-url').value.trim();
      const pass = modal.querySelector('#sync-pass').value;
      const on = modal.querySelector('#sync-on').checked;
      if (on && (!url || !pass)) {
        statusEl.textContent = 'Enter both a server URL and a sync passphrase to enable.';
        statusEl.style.color = 'var(--danger)';
        return;
      }
      statusEl.textContent = 'Saving…';
      statusEl.style.color = '';
      const res = await this.saveConfig(url, pass, on);
      if (res.disabled) {
        statusEl.textContent = 'Sync disabled. Your local data is untouched.';
      } else if (res.ok) {
        statusEl.textContent = on ? 'Sync enabled — pushing now.' : 'Saved.';
      }
      setTimeout(() => modal.remove(), 1200);
    });
  }
};
