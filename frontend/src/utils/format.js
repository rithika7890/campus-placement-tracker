export const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

// Dates are stored as UTC midnight, so format in UTC to avoid off-by-one days.
export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}

// "2026-12-01T00:00:00.000Z" -> "2026-12-01" for <input type="date">
export const toInputDate = (iso) => (iso ? iso.slice(0, 10) : '');

export const todayInput = () => new Date().toISOString().slice(0, 10);
