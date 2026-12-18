import { STATUSES } from '../utils/format.js';

export default function Filters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search company or job role"
        aria-label="Search by company or job role"
        value={filters.search}
        onChange={set('search')}
      />
      <select aria-label="Filter by status" value={filters.status} onChange={set('status')}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select aria-label="Sort by date" value={filters.sort} onChange={set('sort')}>
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
      </select>
    </div>
  );
}
