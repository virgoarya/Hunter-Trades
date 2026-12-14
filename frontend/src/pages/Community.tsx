import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

export default function Community() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [userBadges, setUserBadges] = useState([]);
  const [sharedSetups, setSharedSetups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareForm, setShareForm] = useState({ journalId: '', symbol: '', position: 'LONG', pnl: '', notes: '' });

  useEffect(() => {
    const load = async () => {
      try {
        const [lb, badges, setups] = await Promise.all([
          api.get('/leaderboard'),
          api.get('/badges'),
          api.get('/shared-setups')
        ]);
        setLeaderboard(lb.users || []);
        setUserBadges(badges.badges || []);
        setSharedSetups(setups.setups || []);
      } catch (e) {
        console.error('Failed to load community data:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleShare = async (e) => {
    e.preventDefault();
    setSharing(true);
    try {
      await api.post('/shared-setups', shareForm);
      setShareOpen(false);
      setShareForm({ journalId: '', symbol: '', position: 'LONG', pnl: '', notes: '' });
      const [setups] = await Promise.all([api.get('/shared-setups')]);
      setSharedSetups(setups.setups || []);
    } catch (err) {
      alert('Failed to share: ' + err.message);
    } finally {
      setSharing(false);
    }
  };

  const tierColor = (tier) => {
    if (tier === 0) return 'var(--color-bronze)';
    if (tier === 1) return 'var(--color-silver)';
    if (tier === 2) return 'var(--color-gold)';
    if (tier === 3) return 'var(--color-diamond)';
    return 'var(--color-crown)';
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loader">Loading community...</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__inner">
        <header className="page__head">
          <button type="button" onClick={() => navigate('/app/dashboard')} className="back-btn">← Back</button>
          <h1 className="page__title">Community</h1>
          <button type="button" onClick={() => setShareOpen(true)} className="btn btn-primary">+ Share Setup</button>
        </header>
        {shareOpen && (
          <form onSubmit={handleShare} className="card share-form">
            <h3 className="card-title">Share Your Setup</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="share-symbol">Symbol *</label>
                <input
                  id="share-symbol"
                  type="text"
                  className="form-input"
                  value={shareForm.symbol}
                  onChange={(e) => setShareForm({ ...shareForm, symbol: e.target.value.toUpperCase() })}
                  placeholder="BTCUSDT"
                />
              </div>
              <div className="form-group">
                <label htmlFor="share-position">Position</label>
                <select
                  id="share-position"
                  className="form-input"
                  value={shareForm.position}
                  onChange={(e) => setShareForm({ ...shareForm, position: e.target.value })}
                >
                  <option value="LONG">LONG</option>
                  <option value="SHORT">SHORT</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="share-pnl">PNL (id) *</label>
                <input
                  id="share-pnl"
                  type="number"
                  step="0.01"
                  className="form-input"
                  value={shareForm.pnl}
                  onChange={(e) => setShareForm({ ...shareForm, pnl: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label htmlFor="share-notes">Notes</label>
                <textarea
                  id="share-notes"
                  className="form-input"
                  rows="2"
                  value={shareForm.notes}
                  onChange={(e) => setShareForm({ ...shareForm, notes: e.target.value })}
                  placeholder="Setup details..."
                />
              </div>
            </div>
            <div className="button-group">
              <button type="submit" className="btn btn-primary" disabled={sharing}>
                {sharing ? 'Sharing...' : 'Share'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setShareOpen(false)}>Cancel</button>
            </div>
          </form>
        )}

        {/* Top 5 Leaderboard */}
        <section className="section card">
          <div className="section__head">
            <h2 className="section__title">🏆 Top Traders</h2>
            <span className="card-head__count">Ranked by total PnL (active subs only)</span>
          </div>
          <div className="rank-list">
            {leaderboard.slice(0, 10).map((user, i) => (
              <button
                key={user.id}
                type="button"
                className="rank-row"
                onClick={() => user.id === 'demo' || !user.id ? undefined : navigate('/app/tier')}
                disabled={user.id === 'demo' || !user.id}
              >
                <span
                  className="rank-index"
                  style={{ background: tierColor(user.tier) }}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="rank-name">{user.discord_id || user.email || 'Anonymous'}</span>
                <span className="card-head__count">{user.total_trades} trades</span>
                <span className="card-head__count">{user.win_rate && user.total_trades ? user.win_rate + '%' : '—'}</span>
                <span className={`rank-pnl ${parseFloat(user.total_pnl) >= 0 ? 'pos' : 'neg'}`}>
                  {user.total_pnl >= 0 ? '+' : ''}{parseFloat(user.total_pnl).toFixed(2)}
                </span>
              </button>
            ))}
            {leaderboard.length === 0 && <p className="muted empty-state">No trades yet. Be the first!</p>}
          </div>
        </section>

        {/* Badges */}
        <section className="section card">
          <div className="section__head">
            <h2 className="section__title">🏅 Your Badges</h2>
            <span className="card-head__count">{userBadges.length} earned</span>
          </div>
          {userBadges.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏅</div>
              <p>No badges yet. Trade consistently to unlock achievements!</p>
            </div>
          ) : (
            <div className="badge-list">
              {userBadges.map((b) => (
                <div key={b.badge_name} className="badge badge-success badge--lg">
                  {b.badge_name}
                  {b.description && <span className="badge__desc">{b.description}</span>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Shared Setups Feed */}
        <section className="section card">
          <div className="section__head">
            <h2 className="section__title">📥 Community Setups</h2>
            <span className="card-head__count">{sharedSetups.length} shared</span>
          </div>
          {sharedSetups.length === 0 ? (
            <p className="muted empty-state">No setups shared yet. Be the first to share!</p>
          ) : (
            <div className="feed-list">
              {[...sharedSetups].reverse().slice(0, 20).map((s, i) => (
                <div className="feed-row" key={s.id}>
                  <span className="feed-index">{i + 1}</span>
                  <span className="feed-title" title={s.notes}>{s.symbol} · {s.position}</span>
                  <span className={`rank-pnl ${parseFloat(s.pnl) >= 0 ? 'pos' : 'neg'}`}>
                    {parseFloat(s.pnl) >= 0 ? '+' : ''}{parseFloat(s.pnl).toFixed(2)}
                  </span>
                  <span className="feed-date">
                    {s.shared_at ? new Date(s.shared_at).toLocaleDateString() : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}