import { api, ApiError } from '../api.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../router.js';

const FIELDS = ['title', 'category', 'location', 'date', 'capacity', 'description'];

let editingId = null;
let listenersBound = false;

function fieldEl(name) {
  return document.getElementById(`ev-${name}`);
}

function errorEl(name) {
  return document.getElementById(`ev-${name}-error`);
}

function clearFieldErrors() {
  FIELDS.forEach((name) => {
    fieldEl(name).classList.remove('is-invalid');
    errorEl(name).textContent = '';
  });
}

function applyFieldErrors(errors = []) {
  errors.forEach(({ field, message }) => {
    if (!FIELDS.includes(field)) return;
    fieldEl(field).classList.add('is-invalid');
    errorEl(field).textContent = message;
  });
}

// Converts a Date/ISO string to the value <input type="datetime-local"> expects.
function toLocalInputValue(isoString) {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function resetForm() {
  FIELDS.forEach((name) => {
    fieldEl(name).value = '';
  });
  clearFieldErrors();
}

function validateClientSide() {
  const errors = [];
  const title = fieldEl('title').value.trim();
  const category = fieldEl('category').value.trim();
  const location = fieldEl('location').value.trim();
  const date = fieldEl('date').value;
  const capacity = fieldEl('capacity').value;
  const description = fieldEl('description').value.trim();

  if (!title) errors.push({ field: 'title', message: 'Title is required' });
  if (!category) errors.push({ field: 'category', message: 'Category is required' });
  if (!location) errors.push({ field: 'location', message: 'Location is required' });
  if (!date) errors.push({ field: 'date', message: 'Date & time is required' });
  if (!capacity || Number(capacity) <= 0) {
    errors.push({ field: 'capacity', message: 'Capacity must be greater than 0' });
  }
  if (!description) errors.push({ field: 'description', message: 'Description is required' });

  return { errors, values: { title, category, location, date, capacity: Number(capacity), description } };
}

async function handleSubmit(e) {
  e.preventDefault();
  clearFieldErrors();

  const { errors, values } = validateClientSide();
  if (errors.length > 0) {
    applyFieldErrors(errors);
    return;
  }

  const submitBtn = document.getElementById('event-submit');
  submitBtn.disabled = true;

  const payload = { ...values, date: new Date(values.date).toISOString() };

  try {
    if (editingId) {
      await api.updateEvent(editingId, payload);
      showToast('Event updated.', 'success');
    } else {
      await api.createEvent(payload);
      showToast('Event created.', 'success');
    }
    navigate('/events');
  } catch (err) {
    if (err instanceof ApiError && err.errors) {
      applyFieldErrors(err.errors);
    } else {
      const message = err instanceof ApiError ? err.message : 'Failed to save event.';
      showToast(message, 'error');
    }
  } finally {
    submitBtn.disabled = false;
  }
}

function bindListenersOnce() {
  if (listenersBound) return;
  listenersBound = true;
  document.getElementById('event-form').addEventListener('submit', handleSubmit);
}

// id === null -> create mode. id === a string -> edit mode, pre-fill the form.
export async function renderCreate(id) {
  editingId = id || null;
  bindListenersOnce();
  resetForm();

  const heading = document.getElementById('create-heading');
  const submitBtn = document.getElementById('event-submit');

  if (!editingId) {
    heading.textContent = 'New event';
    submitBtn.textContent = 'Create event';
    return;
  }

  heading.textContent = 'Edit event';
  submitBtn.textContent = 'Save changes';

  try {
    const event = await api.getEvent(editingId);
    fieldEl('title').value = event.title;
    fieldEl('category').value = event.category;
    fieldEl('location').value = event.location;
    fieldEl('date').value = toLocalInputValue(event.date);
    fieldEl('capacity').value = event.capacity;
    fieldEl('description').value = event.description;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : 'Failed to load event for editing.';
    showToast(message, 'error');
    navigate('/events');
  }
}
