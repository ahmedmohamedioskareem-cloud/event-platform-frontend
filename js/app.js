import { parseHash, navigate } from './router.js';
import { renderDashboard } from './views/dashboard.js';
import { renderEvents } from './views/events.js';
import { renderDetail } from './views/detail.js';
import { renderCreate } from './views/create.js';

const VIEWS = ['dashboard', 'events', 'detail', 'create'];

function showView(name) {
  VIEWS.forEach((v) => {
    document.getElementById(`view-${v}`).classList.toggle('is-active', v === name);
  });
}

function setActiveNavLink(routeGroup) {
  document.querySelectorAll('.navbar__link').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.route === routeGroup);
  });
}


async function handleRoute() {
  const segments = parseHash();

  // #/dashboard  (default)
  if (segments.length === 0 || segments[0] === 'dashboard') {
    showView('dashboard');
    setActiveNavLink('dashboard');
    await renderDashboard();
    return;
  }

  if (segments[0] === 'events') {
    // #/events
    if (segments.length === 1) {
      showView('events');
      setActiveNavLink('events');
      await renderEvents();
      return;
    }

    // #/events/new
    if (segments[1] === 'new') {
      showView('create');
      setActiveNavLink('create');
      await renderCreate(null);
      return;
    }

    // #/events/:id/edit
    if (segments.length === 3 && segments[2] === 'edit') {
      showView('create');
      setActiveNavLink('create');
      await renderCreate(segments[1]);
      return;
    }

    // #/events/:id
    if (segments.length === 2) {
      showView('detail');
      setActiveNavLink('events');
      await renderDetail(segments[1]);
      return;
    }
  }

  // Fallback: unknown route -> dashboard.
  navigate('/dashboard');
}

window.addEventListener('hashchange', handleRoute);
window.addEventListener('DOMContentLoaded', handleRoute);
