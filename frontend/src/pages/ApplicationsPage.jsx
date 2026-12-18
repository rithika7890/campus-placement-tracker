import { useEffect, useState } from 'react';
import axios from 'axios';
import { fetchApplications, deleteApplication } from '../api/applications.js';
import { getErrorMessage } from '../api/client.js';
import useDebounce from '../hooks/useDebounce.js';
import Filters from '../components/Filters.jsx';
import ApplicationTable from '../components/ApplicationTable.jsx';
import Loader from '../components/Loader.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';

export default function ApplicationsPage({ refreshKey, onAdd, onEdit, onChanged, onError }) {
  const [filters, setFilters] = useState({ search: '', status: '', sort: 'newest' });
  const search = useDebounce(filters.search, 300);
  const [state, setState] = useState({ loading: true, error: null, items: [] });
  const [retry, setRetry] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    fetchApplications(
      { search: search || undefined, status: filters.status || undefined, sort: filters.sort },
      controller.signal
    )
      .then((res) => setState({ loading: false, error: null, items: res.data }))
      .catch((err) => {
        if (axios.isCancel(err)) return; // superseded by a newer request
        setState({ loading: false, error: getErrorMessage(err).message, items: [] });
      });

    return () => controller.abort();
  }, [search, filters.status, filters.sort, refreshKey, retry]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteApplication(toDelete._id);
      setToDelete(null);
      onChanged('Application deleted');
    } catch (err) {
      onError(getErrorMessage(err).message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  const filtered = Boolean(search || filters.status);

  return (
    <div className="stack">
      <Filters filters={filters} onChange={setFilters} />

      {state.loading && <Loader label="Loading applications…" />}
      {state.error && <ErrorBanner message={state.error} onRetry={() => setRetry((n) => n + 1)} />}

      {!state.loading && !state.error && state.items.length === 0 && (
        filtered ? (
          <EmptyState title="No matching applications" text="Try a different search or clear the status filter." />
        ) : (
          <EmptyState
            title="No applications yet"
            text="Track every company you apply to in one place."
            actionLabel="Add application"
            onAction={onAdd}
          />
        )
      )}

      {!state.loading && !state.error && state.items.length > 0 && (
        <ApplicationTable applications={state.items} onEdit={onEdit} onDelete={setToDelete} />
      )}

      {toDelete && (
        <Modal title="Delete application?" onClose={() => !deleting && setToDelete(null)}>
          <p className="confirm">
            This permanently removes <strong>{toDelete.companyName}</strong> ({toDelete.jobRole}).
          </p>
          <footer className="form__actions">
            <button type="button" className="btn" onClick={() => setToDelete(null)} disabled={deleting}>Cancel</button>
            <button type="button" className="btn btn--danger-solid" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </footer>
        </Modal>
      )}
    </div>
  );
}
