import { useEffect, useState } from 'react';
import DashboardPage from './pages/DashboardPage.jsx';
import ApplicationsPage from './pages/ApplicationsPage.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';

export default function App() {
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'applications'
  const [form, setForm] = useState(null);        // null | { application?: object }
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState(null);      // { text, error }

  // Auto-hide the toast after a few seconds.
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const handleChanged = (text) => {
    setRefreshKey((k) => k + 1); // tells the pages to refetch
    setToast({ text });
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar__inner">
          <h1 className="brand">Campus Placement Tracker</h1>
          <nav aria-label="Main">
            {[['dashboard', 'Dashboard'], ['applications', 'Applications']].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`nav-btn${view === key ? ' nav-btn--active' : ''}`}
                aria-current={view === key ? 'page' : undefined}
                onClick={() => setView(key)}
              >
                {label}
              </button>
            ))}
          </nav>
          <button type="button" className="btn btn--accent" onClick={() => setForm({})}>
            Add application
          </button>
        </div>
      </header>

      <main className="container">
        {view === 'dashboard' ? (
          <DashboardPage refreshKey={refreshKey} onAdd={() => setForm({})} />
        ) : (
          <ApplicationsPage
            refreshKey={refreshKey}
            onAdd={() => setForm({})}
            onEdit={(application) => setForm({ application })}
            onChanged={handleChanged}
            onError={(text) => setToast({ text, error: true })}
          />
        )}
      </main>

      {form && (
        <ApplicationForm
          application={form.application}
          onClose={() => setForm(null)}
          onSaved={(text) => { setForm(null); handleChanged(text); }}
        />
      )}

      {toast && (
        <div className={`toast${toast.error ? ' toast--error' : ''}`} role="status">{toast.text}</div>
      )}
    </>
  );
}
