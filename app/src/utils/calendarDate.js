export function formatDate(date = new Date()) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function createDate(year, month, day = 1) {
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = createDate(year, month - 1, day);
  return year > 0 && formatDate(date) === value ? date : null;
}

export function isAvailableDate(value, allowFutureDates = false) {
  return Boolean(parseDate(value)) && (allowFutureDates === true || value <= formatDate());
}
