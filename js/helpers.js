// Small shared helpers: finding elements, safe text, form fields and dates.

export const $ = id => document.getElementById(id);

// Makes user-typed text safe to place inside HTML.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Builds <option> tags. Each item is a value, or a [value, label] pair.
export const options = (items, selected) =>
  items
    .map(item => {
      const [value, label] = Array.isArray(item) ? item : [item, item];
      return `<option value="${esc(value)}"${value == selected ? ' selected' : ''}>${esc(label)}</option>`;
    })
    .join('');

export const field = (label, control) => `<label>${label}${control}</label>`;

// Phones and tablets. iPads describe themselves as Macs, but Macs have no touch screen.
export const isMobile =
  /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0);

// The date where the user is, as YYYY-MM-DD. Defaults to today.
export function dateString(daysAgo = 0) {
  const now = new Date();
  now.setDate(now.getDate() - daysAgo);
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// Buttons that delete something need a second press. Returns true on that second press.
export function confirmPress(button, message) {
  if (button.dataset.sure) return true;
  button.dataset.sure = '1';
  button.textContent = message;
  return false;
}
