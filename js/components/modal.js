// Confirmation modal, used before destructive actions.
// confirmModal() returns a Promise<boolean> resolved by the user's choice.

const overlay = () => document.getElementById('modal-overlay');
const titleEl = () => document.getElementById('modal-title');
const bodyEl = () => document.getElementById('modal-body');
const confirmBtn = () => document.getElementById('modal-confirm');
const cancelBtn = () => document.getElementById('modal-cancel');

export function confirmModal({ title = 'Are you sure?', body = '', confirmLabel = 'Confirm' } = {}) {
  return new Promise((resolve) => {
    titleEl().textContent = title;
    bodyEl().textContent = body;
    confirmBtn().textContent = confirmLabel;

    const ov = overlay();
    ov.classList.add('modal-overlay--visible');
    ov.setAttribute('aria-hidden', 'false');

    const cleanup = (result) => {
      ov.classList.remove('modal-overlay--visible');
      ov.setAttribute('aria-hidden', 'true');
      confirmBtn().removeEventListener('click', onConfirm);
      cancelBtn().removeEventListener('click', onCancel);
      ov.removeEventListener('click', onOverlayClick);
      resolve(result);
    };

    const onConfirm = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onOverlayClick = (e) => {
      if (e.target === ov) cleanup(false);
    };

    confirmBtn().addEventListener('click', onConfirm);
    cancelBtn().addEventListener('click', onCancel);
    ov.addEventListener('click', onOverlayClick);
  });
}
