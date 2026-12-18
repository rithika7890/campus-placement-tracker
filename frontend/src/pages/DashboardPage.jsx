import { useEffect, useState } from 'react';
import axios from 'axios';
import { fetchApplications, fetchStats } from '../api/applications.js';
import { getErrorMessage } from '../api/client.js';
import StatsPanel from '../components/StatsPanel.jsx';
import RecentApplications from '../components/RecentApplications.jsx';
import Loader from '../components/Loader.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function DashboardPage({ refreshKey, onAdd }) {
  const [state, setState] = useState({ loading: true, error: null, stats: null, recent: [] });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    Promise.all([
      fetchStats(controller.signal),
      fetchApplications({ sort: 'newest', limit: 5 }, controller.signal),
    ])
      .then(([stats, list]) => setState({ loading: false, error: null, stats, recent: list.data }))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setState({ loading: false, error: getErrorMessage(err).message, stats: null, recent: [] });
      });

    return () => controller.abort();
  }, [refreshKey, retry]);

  if (state.loading) return <Loader label="Loading dashboard…" />;
  if (state.error) return <ErrorBanner message={state.error} onRetry={() => setRetry((n) => n + 1)} />;

  if (state.stats.total === 0) {
    return (
      <EmptyState
        title="No applications yet"
        text="Add your first application and the dashboard will start tracking your pipeline."
        actionLabel="Add application"
        onAction={onAdd}
      />
    );
  }

  return (
    <div className="stack">
      <StatsPanel stats={state.stats} />
      <RecentApplications applications={state.recent} />
    </div>
  );
}
