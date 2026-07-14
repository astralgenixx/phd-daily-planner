/*
 * Sync — cross-device sync for the PhD Daily Planner.
 *
 * Model:
 *  - The UI password (9858) only gates the local app.
 *  - A SEPARATE private "sync passphrase" (entered in Settings) becomes the
 *    account key: key = sha256(passphrase + SALT). The key is stored locally
 *    and used as the bearer token / file name / AES key. This keeps data
 *    per-user even though the UI password is shared/public.
 *  - The full planner state (every phd_planner_* key) is synced last-write-wins.
 *
 * Two backends:
 *  1. "server" — your own tiny Express backend (GET/PUT /api/state). Data is
 *     sent in cleartext to your server (it already trusts you).
 *  2. "github" — the GitHub Contents API. No extra account needed (uses your
 *     existing GitHub login). The payload is AES-GCM encrypted with the key
 *     before it ever leaves the browser, so GitHub only ever stores ciphertext
 *     in a private repo you control.
 */
const Sync = {
  CONFIG_KEY: 'sync_config',   // { enabled, method, serverUrl?, ghToken?, ghRepo?, key }
  META_KEY: 'sync_meta',       // { pushedAt }
  SALT: 'phd-planner-sync-v1',
  PULL_INTERVAL: 15000,
  PUSH_DEBOUNCE: 800,
  DEFAULT_GH_REPO: 'astralgenixx/phd-planner-sync-data',
  GH_API: 'https://api.github.com',

  _method: 'server',
  _serverUrl: '',
  _ghToken: '',
  _ghRepo: '',
  _enabled: false,
  _key: null,            // hex sha256 of passphrase
  _cryptoKey: null,      // CryptoKey derived from _key bytes (AES-GCM)
  _pushTimer: null,
  _pullTimer: null,
  _busy: false,
  _applying: false,

  init() {
    const cfg = Storage.get(this.CONFIG_KEY, null);
    if (!cfg || !cfg.enabled || !cfg.key) return;
    if (cfg.method === 'github') {
      if (!cfg.ghToken || !cfg.ghRepo) return;
      this._method = 'github';
      this._ghToken = cfg.ghToken;
      this._ghRepo = cfg.ghRepo;
    } else {
      if (!cfg.serverUrl) return;
      this._method = 'server';
      this._serverUrl = cfg.serverUrl;
    }
    this._enabled = true;
    this._key = cfg.key;
    this._start();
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

  async _initCrypto() {
    const bytes = new Uint8Array(this._key.match(/../g).map(h => parseInt(h, 16)));
    this._cryptoKey = await crypto.subtle.importKey(
      'raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']
    );
  },

  async _start() {
    try {
      await this._initCrypto();
      if (this._method === 'github' && this._ghToken) {
        // _ghToken is stored sealed; recover the cleartext with the key.
        this._ghToken = await this._unseal(this._ghToken);
      }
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

  /* ---------- AES-GCM (github backend) ---------- */

  _b64(str) { return btoa(unescape(encodeURIComponent(str))); },
  _fromB64(b64) { return decodeURIComponent(escape(atob(b64.replace(/\s/g, '')))); },

  async _encrypt(state) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plain = new TextEncoder().encode(JSON.stringify(state));
    const cipher = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv }, this._cryptoKey, plain
    );
    const toHex = (u8) => Array.from(u8).map(b => b.toString(16).padStart(2, '0')).join('');
    return this._b64(JSON.stringify({ iv: toHex(iv), ct: toHex(new Uint8Array(cipher)) }));
  },

  async _decrypt(b64) {
    const obj = JSON.parse(this._fromB64(b64));
    const fromHex = s => new Uint8Array(s.match(/../g).map(h => parseInt(h, 16)));
    const iv = fromHex(obj.iv);
    const ct = fromHex(obj.ct);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, this._cryptoKey, ct);
    return JSON.parse(new TextDecoder().decode(plain));
  },

  // Seal/unseal an arbitrary string (used to encrypt the GitHub PAT at rest).
  async _seal(str) { return this._encrypt({ v: str }); },
  async _unseal(b64) { const o = await this._decrypt(b64); return o.v; },

  /* ---------- GitHub backend ---------- */

  _ghUrl() {
    return `${this.GH_API}/repos/${this._ghRepo}/contents/data/${this._key}.json`;
  },
  _ghHeaders(extra) {
    return Object.assign({ 'Authorization': 'Bearer ' + this._ghToken,
      'Accept': 'application/vnd.github+json' }, extra || {});
  },
  async ghPush(payload) {
    const enc = await this._encrypt(payload);
    const url = this._ghUrl();
    let sha;
    try {
      const r = await fetch(url, { headers: this._ghHeaders() });
      if (r.ok) sha = (await r.json()).sha;
    } catch (e) { /* new file */ }
    const body = { message: 'phd-planner sync', content: this._b64(enc) };
    if (sha) body.sha = sha;
    const put = () => fetch(url, {
      method: 'PUT',
      headers: this._ghHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(body)
    });
    let res = await put();
    if (res.status === 409 && sha) {
      const r2 = await fetch(url, { headers: this._ghHeaders() });
      if (r2.ok) { body.sha = (await r2.json()).sha; res = await put(); }
    }
    if (!res.ok) throw new Error('gh push ' + res.status);
  },
  async ghPull() {
    const res = await fetch(this._ghUrl(), { headers: this._ghHeaders() });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('gh pull ' + res.status);
    const j = await res.json();
    const enc = this._fromB64(j.content);   // j.content is base64(file bytes) == base64(enc)
    const state = await this._decrypt(enc); // decodes enc -> {iv,ct} -> JSON
    return { updatedAt: state.updatedAt || 0, data: state.data || {} };
  },

  /* ---------- Self-hosted server backend ---------- */

  _endpoint() { return this._serverUrl.replace(/\/+$/, '') + '/api/state'; },
  async serverPush(payload) {
    const res = await fetch(this._endpoint(), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Planner-Key': this._key },
      body: JSON.stringify(payload)
    });
    if (res.status === 403) this._flash('denied');
    if (!res.ok) throw new Error('server push ' + res.status);
  },
  async serverPull() {
    const res = await fetch(this._endpoint(), { headers: { 'X-Planner-Key': this._key } });
    if (res.status === 404) return null;
    if (!res.ok) { if (res.status === 403) this._flash('denied'); throw new Error('server pull ' + res.status); }
    const body = await res.json();
    return { updatedAt: body.updatedAt || 0, data: body.data || {} };
  },

  /* ---------- Unified push/pull ---------- */

  async push() {
    if (!this._enabled || this._busy) return;
    this._busy = true;
    try {
      const payload = { data: this._collectState(), updatedAt: Date.now() };
      if (this._method === 'github') await this.ghPush(payload);
      else await this.serverPush(payload);
      const meta = Storage.get(this.META_KEY, {});
      meta.pushedAt = payload.updatedAt;
      Storage.set(this.META_KEY, meta);
      this._flash('synced');
    } catch (e) {
      console.warn('Sync push failed:', e);
      this._flash('offline');
    } finally {
      this._busy = false;
    }
  },

  async pull(initial) {
    if (!this._enabled) return;
    try {
      const result = this._method === 'github'
        ? await this.ghPull()
        : await this.serverPull();
      if (!result) return;
      const serverUpdated = result.updatedAt || 0;
      const meta = Storage.get(this.META_KEY, {});
      const pushedAt = meta.pushedAt || 0;

      if (initial || serverUpdated > pushedAt) {
        const data = result.data || {};
        this._applying = true;
        try {
          Object.keys(data).forEach(k => Storage.set(k, data[k]));
        } finally {
          this._applying = false;
        }
        meta.pushedAt = serverUpdated;
        Storage.set(this.META_KEY, meta);
        this._flash('synced');
        if (!initial && typeof Router !== 'undefined' && Router.current) {
          Router.resolve();
        }
      }
    } catch (e) {
      console.warn('Sync pull failed:', e);
      this._flash('offline');
    }
  },

  /* ---------- Config ---------- */

  async saveConfig(method, fields, enabled) {
    clearInterval(this._pullTimer);
    clearTimeout(this._pushTimer);
    this._enabled = false;
    this._serverUrl = '';
    this._ghToken = '';
    this._ghRepo = '';
    this._key = null;

    if (enabled && fields.passphrase) {
      this._key = await this._deriveKey(fields.passphrase);
      await this._initCrypto();
      this._enabled = true;
      this._method = method;
      const cfg = { enabled: true, method: method, key: this._key };
      if (method === 'github') {
        this._ghToken = fields.ghToken;
        this._ghRepo = fields.ghRepo || this.DEFAULT_GH_REPO;
        cfg.ghToken = await this._seal(fields.ghToken); // stored sealed, not cleartext
        cfg.ghRepo = this._ghRepo;
      } else {
        this._serverUrl = fields.serverUrl.trim().replace(/\/+$/, '');
        cfg.serverUrl = this._serverUrl;
      }
      Storage.set(this.CONFIG_KEY, cfg);
      await this._start();
      return { ok: true };
    }

    Storage.remove(this.CONFIG_KEY);
    return { ok: true, disabled: true };
  },

  getStatus() {
    const cfg = Storage.get(this.CONFIG_KEY, null);
    const meta = Storage.get(this.META_KEY, {});
    return {
      enabled: !!(cfg && cfg.enabled),
      method: cfg ? cfg.method : 'server',
      serverUrl: cfg ? cfg.serverUrl : '',
      ghRepo: cfg ? cfg.ghRepo : '',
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
    if (existing) existing.remove();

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
          <p class="sync-note">Sync your planner across phone and laptop. The
          <strong>sync passphrase</strong> is private to you and becomes your account key — it is
          <em>different</em> from the app password (9858).</p>

          <div class="form-group">
            <label for="sync-method">Sync backend</label>
            <select id="sync-method">
              <option value="github" ${st.method === 'github' ? 'selected' : ''}>GitHub (no extra account)</option>
              <option value="server" ${st.method === 'server' ? 'selected' : ''}>My own server</option>
            </select>
          </div>

          <div class="sync-server-fields" ${st.method === 'github' ? 'hidden' : ''}>
            <div class="form-group">
              <label for="sync-url">Sync server URL</label>
              <input type="url" id="sync-url" placeholder="https://your-sync-server.onrender.com"
                     value="${st.serverUrl ? st.serverUrl.replace(/"/g, '&quot;') : ''}" />
            </div>
          </div>

          <div class="sync-github-fields" ${st.method === 'server' ? 'hidden' : ''}>
            <div class="form-group">
              <label for="sync-ghrepo">GitHub repo (private)</label>
              <input type="text" id="sync-ghrepo" placeholder="${this.DEFAULT_GH_REPO}"
                     value="${st.ghRepo ? st.ghRepo.replace(/"/g, '&quot;') : this.DEFAULT_GH_REPO}" />
            </div>
            <div class="form-group">
              <label for="sync-ghtoken">GitHub fine-grained PAT</label>
              <input type="password" id="sync-ghtoken" placeholder="github_pat_…"
                     autocomplete="new-password" />
              <small class="sync-note">Stored on this device only. Needs <code>contents:read+write</code>
              on the repo above. Create one at github.com/settings/tokens.</small>
            </div>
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

    const methodSel = modal.querySelector('#sync-method');
    const serverFields = modal.querySelector('.sync-server-fields');
    const githubFields = modal.querySelector('.sync-github-fields');
    methodSel.addEventListener('change', () => {
      const isGh = methodSel.value === 'github';
      githubFields.hidden = !isGh;
      serverFields.hidden = isGh;
    });

    modal.querySelectorAll('[data-close]').forEach(b =>
      b.addEventListener('click', () => modal.remove()));

    const statusEl = modal.querySelector('#sync-status');
    if (st.enabled && st.lastPush) {
      statusEl.textContent = 'Sync on · last push ' +
        new Date(st.lastPush).toLocaleString();
    }

    modal.querySelector('#sync-save').addEventListener('click', async () => {
      const method = methodSel.value;
      const pass = modal.querySelector('#sync-pass').value;
      const on = modal.querySelector('#sync-on').checked;
      const fields = { passphrase: pass };
      if (method === 'github') {
        fields.ghRepo = modal.querySelector('#sync-ghrepo').value.trim() || this.DEFAULT_GH_REPO;
        fields.ghToken = modal.querySelector('#sync-ghtoken').value.trim();
      } else {
        fields.serverUrl = modal.querySelector('#sync-url').value.trim();
      }

      if (on) {
        if (!pass) {
          statusEl.textContent = 'Enter a sync passphrase to enable.';
          statusEl.style.color = 'var(--danger)';
          return;
        }
        if (method === 'github' && !fields.ghToken) {
          statusEl.textContent = 'Paste a GitHub fine-grained PAT (needs repo contents access).';
          statusEl.style.color = 'var(--danger)';
          return;
        }
        if (method === 'server' && !fields.serverUrl) {
          statusEl.textContent = 'Enter your sync server URL to enable.';
          statusEl.style.color = 'var(--danger)';
          return;
        }
      }
      statusEl.textContent = 'Saving…';
      statusEl.style.color = '';
      const res = await this.saveConfig(method, fields, on);
      if (res.disabled) {
        statusEl.textContent = 'Sync disabled. Your local data is untouched.';
      } else if (res.ok) {
        statusEl.textContent = on ? 'Sync enabled — pushing now.' : 'Saved.';
      }
      setTimeout(() => modal.remove(), 1200);
    });
  }
};
