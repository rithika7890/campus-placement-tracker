import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../utils/format.js';

// Table on desktop; stacks into labelled rows on narrow screens (see styles.css).
export default function ApplicationTable({ applications, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Role</th>
            <th>Location</th>
            <th>Applied</th>
            <th>Deadline</th>
            <th>Status</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((a) => (
            <tr key={a._id}>
              <td data-label="Company">
                <strong>{a.companyName}</strong>
                {a.notes && <div className="note" title={a.notes}>{a.notes}</div>}
              </td>
              <td data-label="Role">{a.jobRole}</td>
              <td data-label="Location">{a.location}</td>
              <td data-label="Applied">{formatDate(a.applicationDate)}</td>
              <td data-label="Deadline">{formatDate(a.deadline)}</td>
              <td data-label="Status"><StatusBadge status={a.status} /></td>
              <td className="actions">
                <button type="button" className="btn btn--small" onClick={() => onEdit(a)}>Edit</button>
                <button type="button" className="btn btn--small btn--danger" onClick={() => onDelete(a)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
