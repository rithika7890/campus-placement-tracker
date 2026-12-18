import { STATUSES } from '../utils/format.js';

// One panel: the total, a proportional bar, and a count per status.
export default function StatsPanel({ stats }) {
  const counts = {
    Applied: stats.applied,
    Interview: stats.interview,
    Selected: stats.selected,
    Rejected: stats.rejected,
  };
  const percent = (n) => (stats.total ? (n / stats.total) * 100 : 0);

  return (
    <section className="panel stats" aria-label="Application statistics">
      <div className="stats__total">
        <span className="stats__number">{stats.total}</span>
        <span className="stats__label">Total applications</span>
      </div>

      <div className="bar" role="img" aria-label="Share of applications by status">
        {STATUSES.map((s) =>
          counts[s] > 0 ? (
            <span key={s} className={`bar__seg bar__seg--${s.toLowerCase()}`} style={{ width: `${percent(counts[s])}%` }} />
          ) : null
        )}
      </div>

      <dl className="stats__grid">
        {STATUSES.map((s) => (
          <div key={s} className="stats__item">
            <dt><span className={`dot dot--${s.toLowerCase()}`} />{s}</dt>
            <dd>
              {counts[s]}
              <small>{Math.round(percent(counts[s]))}%</small>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
