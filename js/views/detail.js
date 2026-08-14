import { api, ApiError } from '../api.js';
import { showToast } from '../components/toast.js';
import { confirmModal } from '../components/modal.js';

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeStyle: 'short' });

let currentEventId = null;
let listenersBound = false;

function clearFieldErrors() {
  ['reg-name', 'reg-email'].forEach((id) => {
    document.getElementById(id).classList.remove('is-invalid');
    document.getElementById(`${id}-error`).textContent = '';
  });
}

function applyFieldErrors(errors = []) {
  errors.forEach(({ field, message }) => {
    const inputId = field === 'name' ? 'reg-name' : field === 'email' ? 'reg-email' : null;
    if (!inputId) return;
    document.getElementById(inputId).classList.add('is-invalid');
    document.getElementById(`${inputId}-error`).textContent = message;
  });
}

function attendeeRowHTML(attendee) {
  return `
    <li class="attendee" data-id="${attendee._id}">
      <div class="attendee__info">
        <div class="attendee__name">${attendee.name}</div>
        <div class="attendee__email">${attendee.email}</div>
      </div>
      <button type="button" class="btn btn--ghost btn--small" data-action="cancel-registration">
        Cancel
      </button>
    </li>
  `;
}

async function loadEventDetail(id) {
  const loadingEl = document.getElementById('detail-loading');
  const contentEl = document.getElementById('detail-content');

  loadingEl.hidden = false;
  contentEl.hidden = true;

  try {
    const [event, attendees] = await Promise.all([api.getEvent(id), api.getAttendees(id)]);
    renderEvent(event);
    renderAttendees(attendees, event.capacity);

    loadingEl.hidden = true;
    contentEl.hidden = false;
  } catch (err) {
    loadingEl.hidden = true;
    const message = err instanceof ApiError ? err.message : 'Failed to load this event.';
    showToast(message, 'error');
  }
}

function renderEvent(event) {
  document.getElementById('detail-category').textContent = event.category;
  document.getElementById('detail-title').textContent = event.title;
  document.getElementById('detail-location').textContent = event.location;
  document.getElementById('detail-date').textContent = dateFormatter.format(new Date(event.date));
  document.getElementById('detail-description').textContent = event.description;

  const remaining = Math.max(event.capacity - event.registrationsCount, 0);
  document.getElementById('detail-remaining').textContent = remaining;
  document.getElementById('detail-capacity').textContent = `of ${event.capacity} spots`;

  const isFull = remaining <= 0;
  document.getElementById('register-full-msg').hidden = !isFull;
  document.getElementById('register-submit').disabled = isFull;
  document.getElementById('reg-name').disabled = isFull;
  document.getElementById('reg-email').disabled = isFull;
}

function renderAttendees(attendees, capacity) {
  const listEl = document.getElementById('attendees-list');
  const emptyEl = document.getElementById('attendees-empty');

  document.getElementById('attendees-count').textContent = attendees.length;

  if (attendees.length === 0) {
    listEl.innerHTML = '';
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;
  listEl.innerHTML = attendees.map(attendeeRowHTML).join('');
}

async function refresh() {
  if (!currentEventId) return;
  const [event, attendees] = await Promise.all([
    api.getEvent(currentEventId),
    api.getAttendees(currentEventId),
  ]);
  renderEvent(event);
  renderAttendees(attendees, event.capacity);
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  clearFieldErrors();

  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();

  let hasError = false;
  if (!name) {
    document.getElementById('reg-name').classList.add('is-invalid');
    document.getElementById('reg-name-error').textContent = 'Name is required';
    hasError = true;
  }
  if (!email) {
    document.getElementById('reg-email').classList.add('is-invalid');
    document.getElementById('reg-email-error').textContent = 'Email is required';
    hasError = true;
  }
  if (hasError) return;

  const submitBtn = document.getElementById('register-submit');
  submitBtn.disabled = true;

  try {
    await api.registerAttendee(currentEventId, { name, email });
    document.getElementById('register-form').reset();
    showToast('You are registered!', 'success');
    await refresh();
  } catch (err) {
    if (err instanceof ApiError && err.errors) {
      applyFieldErrors(err.errors);
    } else {
      const message = err instanceof ApiError ? err.message : 'Registration failed.';
      showToast(message, 'error');
    }
  } finally {
    submitBtn.disabled = false;
  }
}

async function handleCancelRegistration(registrationId, name) {
  const confirmed = await confirmModal({
    title: 'Cancel this registration?',
    body: `${name} will be removed from the attendee list.`,
    confirmLabel: 'Cancel registration',
  });

  if (!confirmed) return;

  try {
    await api.cancelRegistration(currentEventId, registrationId);
    showToast('Registration cancelled.', 'success');
    await refresh();
  } catch (err) {
    const message = err instanceof ApiError ? err.message : 'Failed to cancel registration.';
    showToast(message, 'error');
  }
}

function bindListenersOnce() {
  if (listenersBound) return;
  listenersBound = true;

  document.getElementById('register-form').addEventListener('submit', handleRegisterSubmit);

  document.getElementById('attendees-list').addEventListener('click', (e) => {
    if (e.target.dataset.action !== 'cancel-registration') return;
    const row = e.target.closest('.attendee');
    const name = row.querySelector('.attendee__name').textContent;
    handleCancelRegistration(row.dataset.id, name);
  });
}

export async function renderDetail(id) {
  currentEventId = id;
  clearFieldErrors();
  document.getElementById('register-form').reset();
  bindListenersOnce();
  await loadEventDetail(id);
}
