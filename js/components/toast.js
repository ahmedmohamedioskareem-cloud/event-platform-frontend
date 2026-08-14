// Toast notifications for success/error feedback across the app.

let container;

function getContainer() {
  if (!container) container = document.getElementById('toast-container');
  return container;
}

export function showToast(message, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <span class="toast__dot"></span>
    <span class="toast__message"></span>
  `;
  el.querySelector('.toast__message').textContent = message;

  getContainer().appendChild(el);

  // Trigger enter transition on next frame.
  requestAnimationFrame(() => el.classList.add('toast--visible'));

  const remove = () => {
    el.classList.remove('toast--visible');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
  };

  setTimeout(remove, 4000);
  el.addEventListener('click', remove);
}
