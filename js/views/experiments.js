const ExperimentsView = {
  render() {
    const all = ExperimentTypes.getAll();

    return `
      <div class="experiments-view">
        <div class="card-header">
          <h2>🧪 Experiment Catalog</h2>
          <button class="btn btn-primary btn-sm" id="manage-types-btn">⚙️ Manage Types</button>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">
          Reference protocols and details. ${ExperimentTypes.getCustom().length} custom type(s) added.
        </p>
        <div class="experiment-grid">
          ${all.map(exp => `
            <div class="experiment-card" style="--exp-color: ${exp.color}">
              <div class="experiment-card-header">
                <span class="experiment-emoji">${exp.emoji || '🧪'}</span>
                <div>
                  <h3>${exp.name}</h3>
                  <span class="experiment-fullname">${exp.fullName}</span>
                  ${exp.custom ? '<span class="custom-badge">Custom</span>' : ''}
                </div>
              </div>
              <p class="experiment-desc">${exp.description || ''}</p>
              <div class="experiment-meta">
                <span>⏱️ ${exp.duration || '—'}</span>
                <span>🧪 ${exp.samples || '—'}</span>
              </div>
              ${exp.steps && exp.steps.length ? `
                <details class="experiment-details">
                  <summary>Protocol Steps</summary>
                  <ol class="experiment-steps">
                    ${exp.steps.map(s => `<li>${s}</li>`).join('')}
                  </ol>
                </details>
              ` : ''}
              ${exp.tips && exp.tips.length ? `
                <div class="experiment-tips">
                  <strong>💡 Tips:</strong>
                  <ul>
                    ${exp.tips.map(t => `<li>${t}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
              <button class="btn btn-primary btn-sm" onclick="Router.navigate('#calendar')">📅 Schedule This</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  init() {
    const btn = document.getElementById('manage-types-btn');
    if (btn) {
      btn.addEventListener('click', () => ExperimentTypesUI.open());
    }
  }
};
