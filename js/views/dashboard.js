const DashboardView = {
  render() {
    const events = Storage.get('events', []);
    const priorities = Storage.get('priorities', []);
    const deadlines = Storage.get('deadlines', []);
    const today = dayjs().format('YYYY-MM-DD');

    const todayEvents = events.filter(e => e.date === today);
    const upcoming = events.filter(e => {
      const d = dayjs(e.date);
      return d.isAfter(dayjs()) && d.isBefore(dayjs().add(7, 'day'));
    }).sort((a, b) => a.date.localeCompare(b.date));

    const activePriorities = priorities.filter(p => !p.completed);
    const completedTasks = priorities.filter(p => p.completed).length;
    const totalEvents = events.length;

    return `
      <div class="dashboard">
        <div class="dashboard-header">
          <h1>📊 Dashboard</h1>
          <p class="dashboard-date">${dayjs().format('dddd, MMMM D, YYYY')}</p>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-icon">📅</span>
            <div class="stat-info">
              <span class="stat-value">${totalEvents}</span>
              <span class="stat-label">Experiments</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">🧪</span>
            <div class="stat-info">
              <span class="stat-value">${todayEvents.length}</span>
              <span class="stat-label">Today's Tasks</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">✅</span>
            <div class="stat-info">
              <span class="stat-value">${completedTasks}</span>
              <span class="stat-label">Tasks Done</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">📋</span>
            <div class="stat-info">
              <span class="stat-value">${activePriorities.length}</span>
              <span class="stat-label">Open Items</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2>🧪 Today's Schedule</h2>
          </div>
          ${todayEvents.length === 0
            ? '<p class="empty-state">No experiments scheduled for today. <a href="#calendar">Add one →</a></p>'
            : `<div class="event-list">
                ${todayEvents.map(e => `
                  <div class="event-item" style="border-left-color: ${ExperimentTypes.getColor(e.type)}">
                    <span class="event-time">${e.time || 'All day'}</span>
                    <span class="event-title">${e.title}</span>
                    <span class="event-type badge" style="background: ${ExperimentTypes.getColor(e.type)}20; color: ${ExperimentTypes.getColor(e.type)}">${e.type}</span>
                  </div>
                `).join('')}
              </div>`
          }
        </div>

        <div class="card">
          <div class="card-header">
            <h2>📆 Upcoming (7 Days)</h2>
          </div>
          ${upcoming.length === 0
            ? '<p class="empty-state">Nothing scheduled in the next 7 days.</p>'
            : `<div class="event-list">
                ${upcoming.map(e => `
                  <div class="event-item">
                    <span class="event-date">${dayjs(e.date).format('MMM D')}</span>
                    <span class="event-title">${e.title}</span>
                    <span class="event-type badge" style="background: ${ExperimentTypes.getColor(e.type)}20; color: ${ExperimentTypes.getColor(e.type)}">${e.type}</span>
                  </div>
                `).join('')}
              </div>`
          }
        </div>

        <div class="quick-links">
          <a href="#calendar" class="quick-link">📅 Open Calendar</a>
          <a href="#experiments" class="quick-link">🧪 Browse Experiments</a>
          <a href="#priorities" class="quick-link">✅ Manage Priorities</a>
          <a href="#timeline" class="quick-link">⏱️ View Timeline</a>
        </div>
      </div>
    `;
  },

  init() {}
};
