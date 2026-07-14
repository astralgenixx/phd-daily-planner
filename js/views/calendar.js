const CalendarView = {
  _calendar: null,

  render() {
    return `
      <div class="calendar-view">
        <div class="card-header">
          <h2>📅 Experiment Calendar</h2>
          <button class="btn btn-primary btn-sm" id="add-event-btn">+ Add Experiment</button>
        </div>
        <div id="fullcalendar"></div>
      </div>

      <!-- Event Modal -->
      <div id="event-modal" class="modal hidden">
        <div class="modal-overlay"></div>
        <div class="modal-content">
          <div class="modal-header">
            <h3 id="modal-title">Add Experiment</h3>
            <button class="modal-close" id="modal-close">×</button>
          </div>
          <form id="event-form">
            <input type="hidden" id="event-id">
            <div class="form-group">
              <label for="event-title">Experiment Title</label>
              <input type="text" id="event-title" required placeholder="e.g., Western Blot - Sample Batch 3">
            </div>
            <div class="form-group">
              <label for="event-type">Experiment Type</label>
              <select id="event-type" required>
                <option value="">Select type...</option>
              </select>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="event-date">Date</label>
                <input type="date" id="event-date" required>
              </div>
              <div class="form-group">
                <label for="event-time">Time (optional)</label>
                <input type="time" id="event-time">
              </div>
            </div>
            <div class="form-group">
              <label for="event-notes">Notes</label>
              <textarea id="event-notes" rows="3" placeholder="Protocol details, sample info, etc."></textarea>
            </div>
            <div class="form-group">
              <label for="event-samples">Number of Samples</label>
              <input type="number" id="event-samples" min="1" placeholder="e.g., 60">
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-danger" id="event-delete" style="display:none">Delete</button>
              <button type="submit" class="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  init() {
    const calendarEl = document.getElementById('fullcalendar');
    if (!calendarEl) return;

    const events = Storage.get('events', []);
    this._events = events;

    this._calendar = new FullCalendar.Calendar(calendarEl, {
      initialView: 'dayGridMonth',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay'
      },
      height: 'auto',
      editable: true,
      selectable: true,
      dayMaxEvents: 3,
      events: events.map(e => this._toFcEvent(e)),
      dateClick: (info) => this._openModal(null, info.dateStr),
      eventClick: (info) => {
        const ev = this._events.find(e => e.id === info.event.id);
        this._openModal(ev);
      },
      eventDrop: (info) => {
        const updated = this._events.map(e =>
          e.id === info.event.id ? { ...e, date: info.event.startStr.split('T')[0] } : e
        );
        this._events = updated;
        Storage.set('events', updated);
      }
    });

    this._calendar.render();

    // Populate type dropdown dynamically
    this._populateTypes();

    const modal = document.getElementById('event-modal');
    const form = document.getElementById('event-form');

    document.getElementById('add-event-btn').addEventListener('click', () => this._openModal(null));
    document.getElementById('modal-close').addEventListener('click', () => this._closeModal());
    modal.querySelector('.modal-overlay').addEventListener('click', () => this._closeModal());

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this._saveEvent();
    });

    document.getElementById('event-delete').addEventListener('click', () => this._deleteEvent());
  },

  _toFcEvent(e) {
    const color = ExperimentTypes.getColor(e.type);
    return {
      id: e.id,
      title: e.title,
      start: e.date + (e.time ? 'T' + e.time : ''),
      backgroundColor: color,
      borderColor: color,
      extendedProps: { type: e.type, notes: e.notes, samples: e.samples }
    };
  },

  _populateTypes() {
    const select = document.getElementById('event-type');
    if (!select) return;
    const all = ExperimentTypes.getAll();
    select.innerHTML = '<option value="">Select type...</option>' +
      all.map(t => `<option value="${t.name}">${t.emoji || '🧪'} ${t.name}</option>`).join('') +
      '<option value="__new__">➕ Add new type…</option>';
  },

  _openModal(event, prefillDate) {
    const modal = document.getElementById('event-modal');
    document.getElementById('modal-title').textContent = event ? 'Edit Experiment' : 'Add Experiment';
    document.getElementById('event-id').value = event ? event.id : '';
    document.getElementById('event-title').value = event ? event.title : '';
    this._populateTypes();
    document.getElementById('event-type').value = event ? event.type : '';
    document.getElementById('event-date').value = event ? event.date : (prefillDate || dayjs().format('YYYY-MM-DD'));
    document.getElementById('event-time').value = event ? (event.time || '') : '';
    document.getElementById('event-notes').value = event ? (event.notes || '') : '';
    document.getElementById('event-samples').value = event ? (event.samples || '') : '';
    document.getElementById('event-delete').style.display = event ? 'block' : 'none';
    modal.classList.remove('hidden');

    // Handle "add new type" selection
    const typeSelect = document.getElementById('event-type');
    typeSelect.onchange = () => {
      if (typeSelect.value === '__new__') {
        ExperimentTypesUI.open((newType) => {
          this._populateTypes();
          typeSelect.value = newType.name;
        });
      }
    };
  },

  _closeModal() {
    document.getElementById('event-modal').classList.add('hidden');
    document.getElementById('event-form').reset();
  },

  _saveEvent() {
    const id = document.getElementById('event-id').value || 'evt_' + Date.now();
    const newEvent = {
      id,
      title: document.getElementById('event-title').value,
      type: document.getElementById('event-type').value,
      date: document.getElementById('event-date').value,
      time: document.getElementById('event-time').value || null,
      notes: document.getElementById('event-notes').value,
      samples: document.getElementById('event-samples').value ? parseInt(document.getElementById('event-samples').value) : null
    };

    if (document.getElementById('event-id').value) {
      this._events = this._events.map(e => e.id === id ? newEvent : e);
    } else {
      this._events = [...this._events, newEvent];
    }
    Storage.set('events', this._events);
    this._closeModal();
    this._refreshCalendar();
  },

  _deleteEvent() {
    const id = document.getElementById('event-id').value;
    if (id && confirm('Delete this experiment?')) {
      this._events = this._events.filter(e => e.id !== id);
      Storage.set('events', this._events);
      this._closeModal();
      this._refreshCalendar();
    }
  },

  _refreshCalendar() {
    this._calendar.removeAllEvents();
    this._events.forEach(e => this._calendar.addEvent(this._toFcEvent(e)));
  }
};
