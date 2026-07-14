const TimelineView = {
  render() {
    const events = Storage.get('events', []);
    const deadlines = Storage.get('deadlines', []);
    const today = dayjs();

    const allItems = [
      ...events.map(e => ({
        id: e.id, title: e.title, type: e.type, date: e.date,
        category: 'experiment', notes: e.notes
      })),
      ...deadlines.map(d => ({
        id: d.id, title: d.title, type: d.type || 'Deadline', date: d.date,
        category: 'deadline', notes: d.notes
      }))
    ].filter(item => dayjs(item.date).isSameOrAfter(today, 'day') || dayjs(item.date).isSame(today, 'day'))
     .sort((a, b) => a.date.localeCompare(b.date));

    return `
      <div class="timeline-view">
        <div class="card-header">
          <h2>⏱️ Deadline Tracker</h2>
          <button class="btn btn-primary btn-sm" id="add-deadline-btn">+ Add Deadline</button>
        </div>

        <div id="deadline-modal" class="modal hidden">
          <div class="modal-overlay"></div>
          <div class="modal-content">
            <div class="modal-header">
              <h3>Add Deadline</h3>
              <button class="modal-close deadline-modal-close">×</button>
            </div>
            <form id="deadline-form">
              <div class="form-group">
                <label for="deadline-title">Title</label>
                <input type="text" id="deadline-title" required placeholder="e.g., Submit ethics approval">
              </div>
              <div class="form-group">
                <label for="deadline-date">Due Date</label>
                <input type="date" id="deadline-date" required>
              </div>
              <div class="form-group">
                <label for="deadline-notes">Notes</label>
                <textarea id="deadline-notes" rows="2" placeholder="Additional details..."></textarea>
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">Save Deadline</button>
              </div>
            </form>
          </div>
        </div>

        <div class="timeline-list">
          ${allItems.length === 0
            ? '<div class="card"><p class="empty-state">No upcoming experiments or deadlines. <a href="#calendar">Schedule something →</a></p></div>'
            : allItems.map(item => {
              const daysLeft = dayjs(item.date).diff(today, 'day');
              const isToday = daysLeft === 0;
              const isTomorrow = daysLeft === 1;
              const isUrgent = daysLeft <= 3 && daysLeft >= 0;
              const progress = Math.max(0, Math.min(100, ((14 - Math.max(0, daysLeft)) / 14) * 100));

              let statusClass = 'timeline-upcoming';
              let statusText = `${daysLeft} days left`;
              if (isToday) { statusClass = 'timeline-today'; statusText = 'Today!'; }
              else if (isTomorrow) { statusClass = 'timeline-tomorrow'; statusText = 'Tomorrow'; }
              else if (isUrgent) { statusClass = 'timeline-urgent'; }

              return `
                <div class="timeline-card ${statusClass}">
                  <div class="timeline-card-header">
                    <span class="timeline-type-badge" style="background: ${ExperimentTypes.getColor(item.type)}20; color: ${ExperimentTypes.getColor(item.type)}">${item.type}</span>
                    <span class="timeline-category">${item.category === 'deadline' ? '📋 Deadline' : '🧪 Experiment'}</span>
                  </div>
                  <h3 class="timeline-title">${item.title}</h3>
                  <div class="timeline-meta">
                    <span class="timeline-date">📅 ${dayjs(item.date).format('MMM D, YYYY')}</span>
                    <span class="timeline-days ${statusClass}">${statusText}</span>
                  </div>
                  ${item.notes ? `<p class="timeline-notes">${item.notes}</p>` : ''}
                  <div class="timeline-progress">
                    <div class="progress-bar">
                      <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <span class="progress-label">${Math.round(progress)}% time elapsed</span>
                  </div>
                </div>
              `;
            }).join('')
          }
        </div>
      </div>
    `;
  },

  init() {
    const modal = document.getElementById('deadline-modal');
    const form = document.getElementById('deadline-form');

    document.getElementById('add-deadline-btn').addEventListener('click', () => {
      modal.classList.remove('hidden');
      document.getElementById('deadline-date').value = dayjs().add(7, 'day').format('YYYY-MM-DD');
    });

    modal.querySelectorAll('.deadline-modal-close, .modal-overlay').forEach(el => {
      el.addEventListener('click', () => modal.classList.add('hidden'));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const deadlines = Storage.get('deadlines', []);
      deadlines.push({
        id: 'dl_' + Date.now(),
        title: document.getElementById('deadline-title').value,
        date: document.getElementById('deadline-date').value,
        notes: document.getElementById('deadline-notes').value
      });
      Storage.set('deadlines', deadlines);
      modal.classList.add('hidden');
      form.reset();
      Router.resolve();
    });
  }
};
