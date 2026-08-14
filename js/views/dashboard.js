import { api, ApiError } from '../api.js';
import { showToast } from '../components/toast.js';

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function statCard(label, value) {
  return `
    <div class="stat-card">
      <span class="stat-card__label">${label}</span>
      <span class="stat-card__value">${value}</span>
    </div>
  `;
}

function featureCard(mostPopularEvent) {
  if (!mostPopularEvent) {
    return `
      <div class="stat-card stat-card--feature">
        <span class="stat-card__label">Most popular event</span>
        <span class="stat-card__value">No events yet</span>
      </div>
    `;
  }

  return `
    <div class="stat-card stat-card--feature">
      <span class="stat-card__label">Most popular event</span>
      <span class="stat-card__value">${mostPopularEvent.title}</span>
      <span class="stat-card__meta">
        ${mostPopularEvent.registrationsCount} registration${mostPopularEvent.registrationsCount === 1 ? '' : 's'}
        · ${dateFormatter.format(new Date(mostPopularEvent.date))}
      </span>
    </div>
  `;
}

export async function renderDashboard() {
  const loadingEl = document.getElementById('dashboard-loading');
  const statsEl = document.getElementById('dashboard-stats');

  loadingEl.hidden = false;
  statsEl.hidden = true;
  statsEl.innerHTML = '';

  try {
    const stats = await api.getDashboard();

    statsEl.innerHTML = [
      statCard('Total events', stats.totalEvents),
      statCard('Upcoming events', stats.upcomingEvents),
      statCard('Total registrations', stats.totalRegistrations),
      featureCard(stats.mostPopularEvent),
    ].join('');

    loadingEl.hidden = true;
    statsEl.hidden = false;
  } catch (err) {
    loadingEl.hidden = true;
    const message = err instanceof ApiError ? err.message : 'Failed to load dashboard stats.';
    showToast(message, 'error');
  }
}
