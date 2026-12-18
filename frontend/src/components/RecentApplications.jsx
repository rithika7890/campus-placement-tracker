import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../utils/format.js';

export default function RecentApplications({ applications }) {
  return (
    <section className="panel" aria-label="Recent applications">
      <h2 className="panel__title">Recent applications</h2>
      <ul className="recent">
        {applications.map((a) => (
          <li key={a._id}>
            <div>
              <strong>{a.companyName}</strong>
              <span>{a.jobRole} · {a.location}</span>
            </div>
            <div className="recent__meta">
              <StatusBadge status={a.status} />
              <time>{formatDate(a.applicationDate)}</time>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
