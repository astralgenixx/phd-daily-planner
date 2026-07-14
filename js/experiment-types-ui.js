const ExperimentTypesUI = {
  _onCreated: null,

  open(onCreated) {
    this._onCreated = typeof onCreated === 'function' ? onCreated : null;
    this._renderModal();
  },

  _renderModal() {
    let modal = document.getElementById('types-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'types-modal';
      modal.className = 'modal hidden';
      document.body.appendChild(modal);
    }

    const custom = ExperimentTypes.getCustom();
    const palette = ExperimentTypes.COLOR_PALETTE;
    const emojis = ExperimentTypes.EMOJI_CHOICES;

    modal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-content types-modal-content">
        <div class="modal-header">
          <h3>⚙️ Manage Experiment Types</h3>
          <button class="modal-close" id="types-modal-close">×</button>
        </div>

        <div class="types-section">
          <h4>Your Custom Types</h4>
          ${custom.length === 0
            ? '<p class="empty-state" style="padding:1rem">No custom types yet. Add one below.</p>'
            : `<div class="types-list">
                ${custom.map(t => `
                  <div class="type-row" style="border-left-color: ${t.color}">
                    <span class="type-emoji">${t.emoji || '🧪'}</span>
                    <span class="type-name">${t.name}</span>
                    <button class="type-edit" data-id="${t.id}">✏️</button>
                    <button class="type-delete" data-id="${t.id}">🗑️</button>
                  </div>
                `).join('')}
              </div>`
          }
        </div>

        <div class="types-section">
          <h4>${this._editingId ? 'Edit Type' : 'Add New Type'}</h4>
          <form id="type-form">
            <input type="hidden" id="type-id" value="${this._editingId || ''}">
            <div class="form-group">
              <label for="type-name">Name *</label>
              <input type="text" id="type-name" required placeholder="e.g., Flow Cytometry" value="${this._editingName || ''}">
            </div>
            <div class="form-group">
              <label for="type-fullname">Full Name</label>
              <input type="text" id="type-fullname" placeholder="e.g., Flow Cytometry Analysis" value="${this._editingFull || ''}">
            </div>
            <div class="form-group">
              <label>Icon</label>
              <div class="emoji-picker" id="emoji-picker">
                ${emojis.map(e => `<button type="button" class="emoji-opt ${e === (this._editingEmoji || '🧪') ? 'selected' : ''}" data-emoji="${e}">${e}</button>`).join('')}
              </div>
            </div>
            <div class="form-group">
              <label>Color</label>
              <div class="color-picker" id="color-picker">
                ${palette.map(c => `<button type="button" class="color-opt ${c === (this._editingColor || palette[0]) ? 'selected' : ''}" data-color="${c}" style="background:${c}"></button>`).join('')}
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="type-duration">Duration</label>
                <input type="text" id="type-duration" placeholder="e.g., 2 days" value="${this._editingDuration || ''}">
              </div>
              <div class="form-group">
                <label for="type-samples">Samples</label>
                <input type="text" id="type-samples" placeholder="e.g., 24 wells" value="${this._editingSamples || ''}">
              </div>
            </div>
            <div class="form-group">
              <label for="type-desc">Description</label>
              <textarea id="type-desc" rows="2" placeholder="Short description...">${this._editingDesc || ''}</textarea>
            </div>
            <div class="form-actions">
              ${this._editingId ? '<button type="button" class="btn btn-secondary" id="type-cancel">Cancel</button>' : ''}
              <button type="submit" class="btn btn-primary">${this._editingId ? 'Update' : 'Add Type'}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    // Reset editing state after render
    this._editingId = null;
    this._editingName = null;
    this._editingFull = null;
    this._editingEmoji = null;
    this._editingColor = null;
    this._editingDuration = null;
    this._editingSamples = null;
    this._editingDesc = null;

    // Bind close
    modal.querySelector('.modal-overlay').addEventListener('click', () => this._close());
    document.getElementById('types-modal-close').addEventListener('click', () => this._close());

    // Emoji picker
    modal.querySelectorAll('.emoji-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        modal.querySelectorAll('.emoji-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    // Color picker
    modal.querySelectorAll('.color-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        modal.querySelectorAll('.color-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    // Edit existing
    modal.querySelectorAll('.type-edit').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = ExperimentTypes.getById(btn.dataset.id);
        if (t) {
          this._editingId = t.id;
          this._editingName = t.name;
          this._editingFull = t.fullName;
          this._editingEmoji = t.emoji;
          this._editingColor = t.color;
          this._editingDuration = t.duration;
          this._editingSamples = t.samples;
          this._editingDesc = t.description;
          this._renderModal();
        }
      });
    });

    // Delete existing
    modal.querySelectorAll('.type-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this custom type? Existing scheduled experiments keep their label but the type can no longer be selected.')) {
          ExperimentTypes.removeCustom(btn.dataset.id);
          this._renderModal();
        }
      });
    });

    // Cancel edit
    const cancelBtn = document.getElementById('type-cancel');
    if (cancelBtn) cancelBtn.addEventListener('click', () => this._renderModal());

    // Submit
    document.getElementById('type-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this._save();
    });
  },

  _save() {
    const name = document.getElementById('type-name').value.trim();
    if (!name) return;

    const selectedEmoji = document.querySelector('.emoji-opt.selected')?.dataset.emoji || '🧪';
    const selectedColor = document.querySelector('.color-opt.selected')?.dataset.color || ExperimentTypes.COLOR_PALETTE[0];
    const id = document.getElementById('type-id').value;

    const data = {
      name,
      fullName: document.getElementById('type-fullname').value.trim() || name,
      emoji: selectedEmoji,
      color: selectedColor,
      duration: document.getElementById('type-duration').value.trim(),
      samples: document.getElementById('type-samples').value.trim(),
      description: document.getElementById('type-desc').value.trim()
    };

    if (id) {
      ExperimentTypes.updateCustom(id, data);
    } else {
      const created = ExperimentTypes.addCustom(data);
      if (this._onCreated) this._onCreated(created);
    }

    this._close();
  },

  _close() {
    const modal = document.getElementById('types-modal');
    if (modal) modal.classList.add('hidden');
    this._onCreated = null;
  }
};
