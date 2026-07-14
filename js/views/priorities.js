const PrioritiesView = {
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

        <div class="priority-filters">
          <button class="filter-btn active" data-filter="all">All (${total})</button>
          <button class="filter-btn" data-filter="active">Active (${total - completed})</button>
          <button class="filter-btn" data-filter="completed">Completed (${completed})</button>
        </div>

        <div class="card">
          <div id="priority-list" class="priority-list">
            ${priorities.length === 0
              ? '<p class="empty-state">No priorities yet. Add one above!</p>'
              : priorities.map(p => `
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
      Router.resolve();
    });

    list.addEventListener('click', (e) => {
      const priorities = Storage.get('priorities', []);

      if (e.target.classList.contains('priority-check')) {
        const id = e.target.dataset.id;
        const updated = priorities.map(p => p.id === id ? { ...p, completed: !p.completed } : p);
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

    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.priority-item').forEach(item => {
          if (filter === 'all') item.style.display = '';
          else if (filter === 'active') item.style.display = item.classList.contains('completed') ? 'none' : '';
          else if (filter === 'completed') item.style.display = item.classList.contains('completed') ? '' : 'none';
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
    list.addEventListener('dragend', () => {
      if (dragItem) { dragItem.classList.remove('dragging'); dragItem = null; }
    });
    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      const afterElement = this._getDragAfter(list, e.clientY);
      if (dragItem) {
        if (afterElement == null) list.appendChild(dragItem);
        else list.insertBefore(dragItem, afterElement);
      }
    });
    list.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!dragItem) return;
      const priorities = Storage.get('priorities', []);
      const ids = [...list.querySelectorAll('.priority-item')].map(el => el.dataset.id);
      const reordered = ids.map(id => priorities.find(p => p.id === id)).filter(Boolean);
      Storage.set('priorities', reordered);
    });
  },

  _getDragAfter(container, y) {
    const elements = [...container.querySelectorAll('.priority-item:not(.dragging)')];
    return elements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) return { offset, element: child };
      return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }
};
