import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '@/utils/api';

export default function JournalDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [journal, setJournal] = useState(null);
  const [aiReview, setAiReview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [waveScore, setWaveScore] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharedLink, setSharedLink] = useState('');
  const [sharing, setSharing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/journals/${id}`)
      .then((data) => {
        setJournal(data);
        if (data.ai_review) setAiReview(data.ai_review);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    api.get(`/analytics/wave-score/${id}`)
      .then((data) => setWaveScore(data.waveScore || data))
      .catch(() => setWaveScore(null));
  }, [id]);

  const handleRequestAiReview = async () => {
    setSubmitting(true);
    try {
      const data = await api.post(`/ai/review/${id}`);
      setAiReview(data.review);
    } catch (err) {
      alert('AI review request failed: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const data = await api.post('/shared-setups', {
        journalId: id,
        symbol: journal.symbol,
        position: journal.position,
        pnl: journal.pnl,
        notes: journal.notes
      });
      const token = data?.setup?.share_token || data?.share_token;
      if (!token) throw new Error('No share token returned');
      const link = `${window.location.origin}/share/${token}`;
      setSharedLink(link);
      setShareOpen(true);
    } catch (err) {
      alert('Failed to share: ' + err.message);
    } finally {
      setSharing(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/journals/${id}`);
      navigate('/app/dashboard');
    } catch (err) {
      alert('Failed to delete journal: ' + err.message);
    }
    setShowDeleteConfirm(false);
  };

  const TIERS = [
    { level: 0, name: 'Novice Hunter', badge: '🥉', color: 'var(--color-bronze)' },
    { level: 1, name: 'Apprentice Hunter', badge: '🥈', color: 'var(--color-silver)' },
    { level: 2, name: 'Disciplined Hunter', badge: '🥇', color: 'var(--color-gold)' },
    { level: 3, name: 'Master Hunter', badge: '💎', color: 'var(--color-diamond)' },
    { level: 4, name: 'Apex Hunter', badge: '👑', color: 'var(--color-crown)' }
  ];

  if (!journal) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📭</div>
        <h3>Journal not found</h3>
        <button type="button" onClick={() => navigate('/app/dashboard')} className="btn btn-primary">Back to Dashboard</button>
      </div>
    );
  }

  const emotionClass = `emotion-${journal.emotion.toLowerCase().replace(/\s+/g, '-')}`;
  const formattedDate = (date) => {
    if (!date) return '—';
    const d = new Date(date);
    return d.toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="dashboard-layout detail-layout">
      <main className="dashboard-main tier-main">
        <button type="button"
          onClick={() => navigate('/app/dashboard')}
          className="back-btn"
        >
          ← Back
        </button>

        <div className="card mb-6">
          <div className="detail-header">
            <div className="flex items-center gap-3">
              <h2 className="font-size-xl font-weight-bold">{journal.symbol}</h2>
              <span className={`position-badge ${journal.position.toLowerCase()} rounded-full p-2`}>{journal.position}</span>
            </div>
            <div className="flex gap-3 mt-3 flex-wrap">
              <span className={`emotion-badge ${emotionClass || 'emotion-neutral'}`}>{journal.emotion}</span>
              {journal.tags && journal.tags.length > 0 && (
                journal.tags.map((t, i) => <span key={i} className="badge badge-success ml-1">{t}</span>)
              )}
              {journal.template_id && (
                <span className="badge badge-warning ml-1">Template: {journal.template_id}</span>
              )}
              <span className="badge badge-primary">{formattedDate(journal.entry_time)}</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <span className="badge badge-info">PNL: {journal.pnl >= 0 ? '+' : ''}{journal.pnl.toFixed(2)}</span>
              <button type="button"
                onClick={handleShare}
                disabled={sharing}
                className="btn btn-outline"
              >
                {sharing ? 'Sharing...' : 'Share'}
              </button>
              <button type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="btn btn-outline btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        <div className="stats-grid mb-6">
          <div className="stat-card">
            <div className="stat-value">{journal.position === 'LONG' ? '▲' : '▼'}</div>
            <div className="stat-label">Position</div>
          </div>
          <div className={`stat-card ${journal.pnl >= 0 ? 'color-success' : 'color-danger'}`}>
            <div className={`stat-value ${journal.pnl >= 0 ? 'color-success' : 'color-danger'}`}>{journal.pnl >= 0 ? '+' : ''}{journal.pnl.toFixed(2)}</div>
            <div className="stat-label">PNL</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{journal.emotion}</div>
            <div className="stat-label">Emotion</div>
          </div>
        </div>

        <div className="card mb-6">
          <h3 className="font-size-lg font-weight-semibold mb-4">Entry Details</h3>
          <div className="detail-list">
            <div><dt>Entry Time:</dt><dd>{formattedDate(journal.entry_time)}</dd></div>
            {journal.exit_time && <div><dt>Exit Time:</dt><dd>{formattedDate(journal.exit_time)}</dd></div>}
            <div><dt>PNL:</dt><dd className={journal.pnl >= 0 ? 'positive' : 'negative'}>{journal.pnl >= 0 ? '+' : ''}{journal.pnl.toFixed(2)}</dd></div>
            <div><dt>Emotion:</dt><dd>{journal.emotion}</dd></div>
          </div>
        </div>

        <div className="card mb-6">
          <h3 className="font-size-lg font-weight-semibold mb-4">Notes</h3>
          <p className="notes-text">
            {journal.notes || 'No notes recorded.'}
          </p>
        </div>

        <div className="card mb-6">
          <h3 className="font-size-lg font-weight-semibold mb-4">Screenshots</h3>
          {!journal.screenshots || journal.screenshots.length === 0 ? (
            <p className="text-sm color-text-muted">No screenshots uploaded.</p>
          ) : (
            <div className="carousel">
              {journal.screenshots.map((s) => (
                <div key={s.id} className="carousel-item">
                  <img src={s.url} alt={`${s.type} screenshot`} />
                  <span className="caption">{s.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card mb-6">
          <h3 className="font-size-lg font-weight-semibold mb-4">AI Coach Review</h3>
          {aiReview ? (
            <div className="ai-review-container">
              <div className="review-score">{aiReview.score}/100</div>
              <p className="review-text">
                {aiReview.review_text}
              </p>
              <span className="review-date">
                {formattedDate(aiReview.created_at)}
              </span>
            </div>
          ) : (
            <button type="button"
              onClick={handleRequestAiReview}
              disabled={submitting}
              className="btn btn-primary"
            >
              {submitting ? 'Processing...' : 'Request AI Coach Review'}
            </button>
          )}
        {waveScore && (
          <div className="card mb-6">
            <h3 className="font-size-lg font-weight-semibold mb-4">
              Wave Score
              <span className="badge badge-primary ml-2">
                {waveScore.score}/100
              </span>
            </h3>
            <div className="stats-grid">
              {Object.entries(waveScore.pillars || {}).map(([key, pillar]) => (
                <div key={key} className="stat-card">
                  <div className="stat-value">{pillar.score}/{pillar.max}</div>
                  <div className="stat-label text-capitalize">
                    {pillar.label || key}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {shareOpen && (
          <div className="modal-overlay" onClick={() => setShareOpen(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Share this setup</h2>
                <button type="button" className="modal-close" onClick={() => setShareOpen(false)}>✕</button>
              </div>
              <div className="modal-body">
                <p className="color-text-muted mb-4">
                  Anyone with this link can read this setup. It is not editable and does not expose your account.
                </p>
                <input
                  type="text"
                  readOnly
                  value={sharedLink}
                  className="form-input form-input--readonly mb-4"
                  onFocus={(e) => e.target.select()}
                />
                <div className="btn-group">
                  <button type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      navigator.clipboard?.writeText(sharedLink);
                    }}
                  >
                    Copy Link
                  </button>
                  <a
                    href={sharedLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline"
                  >
                    Open
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>

        {/* Delete confirmation modal */}
        {showDeleteConfirm && (
          <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Delete Journal</h2>
                <button type="button" className="modal-close" onClick={() => setShowDeleteConfirm(false)}>✕</button>
              </div>
              <div className="modal-body">
                <p className="color-text-muted mb-4">This action cannot be undone. Are you sure you want to delete this journal entry?</p>
                <div className="btn-group">
                  <button type="button" className="btn btn-outline" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                  <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
