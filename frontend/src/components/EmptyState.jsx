export default function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{text}</p>
      {actionLabel && (
        <button type="button" className="btn btn--primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
