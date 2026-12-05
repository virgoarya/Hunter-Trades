import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

export default function ShareView() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [setup, setSetup] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/share/${token}`)
      .then((data) => setSetup(data))
      .catch(() => setSetup(null))
      .finally(() => setLoading(false));
  }, [token]);

  const formattedDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="empty-state"><div className="empty-icon">⏳</div><h3>Loading setup...</h3></div>;
  }

  if (!setup) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔒</div>
        <h3>Share link not found</h3>
        <button type="button" onClick={() => navigate('/')} className="btn btn-primary">Go to Home</button>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__inner page__inner--sm">
        <div className="card">
          <div className="detail-header">
            <div className="flex items-center gap-3">
              <h2 className="font-size-xl font-weight-bold">{setup.symbol}</h2>
              <span className={`position-badge ${setup.position.toLowerCase()} rounded-full p-2`}>{setup.position}</span>
            </div>
            <span className="badge badge-primary">{formattedDate(setup.sharedAt)}</span>
          </div>

          <div className="stats-grid mb-6">
            <div className="stat-card">
              <div className="stat-value">{setup.position === 'LONG' ? '▲' : '▼'}</div>
              <div className="stat-label">Position</div>
            </div>
            <div className={`stat-card ${setup.pnl >= 0 ? 'color-success' : 'color-danger'}`}>
              <div className={`stat-value ${setup.pnl >= 0 ? 'color-success' : 'color-danger'}`}>
                {setup.pnl >= 0 ? '+' : ''}{Number(setup.pnl || 0).toFixed(2)}
              </div>
              <div className="stat-label">PNL</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{setup.result || '—'}</div>
              <div className="stat-label">Result</div>
            </div>
          </div>

          <div className="card mb-6">
            <h3 className="font-size-lg font-weight-semibold mb-4">Notes</h3>
            <p className="notes-text">{setup.notes || 'No notes recorded.'}</p>
          </div>

          <p className="text-sm color-text-muted">Shared read-only setup. Details beyond this summary stay private.</p>
        </div>
      </div>
    </div>
  );
}
