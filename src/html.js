// Small HTML-safety helpers used when building markup from directory/saved-plan data.

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

export function safeHref(value) {
  const url = String(value || '').trim();
  return /^https?:\/\//i.test(url) ? url : '#';
}

export function formatSavedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date not recorded';
  return date.toLocaleString();
}
