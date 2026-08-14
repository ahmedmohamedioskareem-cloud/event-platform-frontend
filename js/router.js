

export function navigate(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  window.location.hash = `#${normalized}`;
}


export function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/dashboard';
  const segments = raw.split('/').filter(Boolean);
  return segments;
}
