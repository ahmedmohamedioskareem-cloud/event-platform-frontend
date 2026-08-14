import { api, ApiError } from '../api.js';
import { showToast } from '../components/toast.js';
import { confirmModal } from '../components/modal.js';
import { navigate } from '../router.js';

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

let listenersBound = false;

function currentFilters() {
  return {
    search: document.getElementById('filter-search').value.trim(),
    category: document.getElementById('filter-category').value.trim(),
    location: document.getElementById('filter-location').value.trim(),
    date: document.getElementById('filter-date').value,
  };
}

function eventCardHTML(event) {
  const isFull = event.registrationsCount >= event.capacity;
  return `
    <article class="event-card" data-id="${event._id}" tabindex="0" role="button"
      aria-label="View ${event.title}">
      <div class="event-card__main">
        <div class="event-card__pill-row">
          <span class="pill">${event.category}</span>
        </div>
        <h3 class="event-card__title">${event.title}</h3>
        <div class="event-card__meta">
          <span>📍 <strong>${event.location}</strong></span>
          <span>🗓 <strong>${dateFormatter.format(new Date(event.date))}</strong></span>
          <span>👥 <strong>${event.capacity}</strong> capacity</span>
        </div>
        <div class="event-card__actions">
          <button type="button" class="btn btn--ghost btn--small" data-action="edit">Edit</button>
          <button type="button" class="btn btn--ghost btn--small" data-action="delete">Delete</button>
        </div>
      </div>
      <div class="event-card__stub">
        <span class="event-card__stub-value ${isFull ? 'event-card__stub-value--full' : ''}">
          ${event.registrationsCount}
        </span>
        <span class="event-card__stub-label">${isFull ? 'Full' : 'Registered'}</span>
      </div>
    </article>
  `;
}

async function loadEvents() {
  const loadingEl = document.getElementById('events-loading');
  const emptyEl = document.getElementById('events-empty');
  const gridEl = document.getElementById('events-grid');

  loadingEl.hidden = false;
  emptyEl.hidden = true;
  gridEl.innerHTML = '';

  try {
    const events = await api.getEvents(currentFilters());
    loadingEl.hidden = true;

    if (events.length === 0) {
      emptyEl.hidden = false;
      return;
    }

    gridEl.innerHTML = events.map(eventCardHTML).join('');
  } catch (err) {
    loadingEl.hidden = true;
    const message = err instanceof ApiError ? err.message : 'Failed to load events.';
    showToast(message, 'error');
  }
}

async function handleDelete(id, title) {
  const confirmed = await confirmModal({
    title: 'Delete this event?',
    body: `"${title}" and all of its registrations will be permanently removed. This can't be undone.`,
    confirmLabel: 'Delete event',
  });

  if (!confirmed) return;

  try {
    await api.deleteEvent(id);
    showToast('Event deleted.', 'success');
    loadEvents();
  } catch (err) {
    const message = err instanceof ApiError ? err.message : 'Failed to delete event.';
    showToast(message, 'error');
  }
}

function bindListenersOnce() {
  if (listenersBound) return;
  listenersBound = true;

  const filtersForm = document.getElementById('events-filters');
  filtersForm.addEventListener('input', debounce(loadEvents, 300));
  filtersForm.addEventListener('change', loadEvents);

  document.getElementById('filter-clear').addEventListener('click', () => {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-category').value = '';
    document.getElementById('filter-location').value = '';
    document.getElementById('filter-date').value = '';
    loadEvents();
  });

  document.getElementById('events-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.event-card');
    if (!card) return;
    const id = card.dataset.id;
    const action = e.target.dataset.action;

    if (action === 'delete') {
      e.stopPropagation();
      const title = card.querySelector('.event-card__title').textContent;
      handleDelete(id, title);
      return;
    }

    if (action === 'edit') {
      e.stopPropagation();
      navigate(`/events/${id}/edit`);
      return;
    }

    navigate(`/events/${id}`);
  });

  document.getElementById('events-grid').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const card = e.target.closest('.event-card');
    if (card) navigate(`/events/${card.dataset.id}`);
  });
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export async function renderEvents() {
  bindListenersOnce();
  await loadEvents();
}
