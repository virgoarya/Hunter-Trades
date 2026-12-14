import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

export default function Tier() {
  const [tierData, setTierData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTooltip, setShowTooltip] = useState(false);
  const [hoveredTier, setHoveredTier] = useState(null);
  const navigate = useNavigate();

  const TIERS = [
    { level: 0, name: 'Novice Hunter', badge: '🥉', color: 'var(--color-bronze)', perks: 'Basic Journaling' },
    { level: 1, name: 'Apprentice Hunter', badge: '🥈', color: 'var(--color-silver)', perks: 'Weekly AI Coach' },
    { level: 2, name: 'Disciplined Hunter', badge: '🥇', color: 'var(--color-gold)', perks: 'Detailed Emotion Analytics' },
    { level: 3, name: 'Master Hunter', badge: '💎', color: 'var(--color-diamond)', perks: 'Community Badge & Mentorship' },
    { level: 4, name: 'Apex Hunter', badge: '👑', color: 'var(--color-crown)', perks: 'Unlimited VIP Insights' }
  ];

  useEffect(() => {
    let cancelled = false;
    api.get('/auth/me')
      .then((me) => {
        if (cancelled) return;
        if (!me?.id) {
          navigate('/login');
          return;
        }
        return api.get(`/tiers/${me.id}`);
      })
      .then((data) => { if (!cancelled && data) setTierData(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [navigate]);

  const currentTier = TIERS.find(t => t.level === tierData?.current_tier?.level) || TIERS[0];
  const nextTier = TIERS[tierData?.current_tier?.level + 1] || null;

  const points = tierData?.points?.total || 0;
  const progressRaw = tierData?.progress?.percentage || 0;
  const progress = Math.max(0, Math.min(100, progressRaw));

  if (loading) {
    return (
      <div className="loader">
        <div className="spinner spinner--lg" role="status" aria-label="Memuat tier" />
      </div>
    );
  }

  return (
    <div className="dashboard-layout tier-layout">
      <main className="dashboard-main tier-main">
        <button type="button"
          onClick={() => window.history.back()}
          className="back-btn"
        >
          ← Back
        </button>

        <div className="tier-card mb-8">
          <h1 className="tier-card-title font-size-2xl font-weight-bold mb-2">
            Tier Badging
          </h1>
          <p className="tier-card-subtitle">
            Points based gamification to build trading discipline. Earn points, unlock badges, and become the best trader in the community.
          </p>

        <button type="button"
          className="btn btn--ghost btn--sm mb-6"
          onClick={() => navigate('/app/tier-guide')}
        >
          Pelajari Sistem Tier
          <span className="btn-arrow" aria-hidden="true">→</span>
        </button>

          <div className="tier-badges mb-6">
            {TIERS.map((t) => {
              const isCompleted = t.level <= (tierData?.current_tier?.level ?? 0);
              const isCurrent = t.level === currentTier.level;
              return (
                <div
                  key={t.level}
                  className={`tier-badge ${isCompleted ? 'completed' : ''} ${isCurrent ? 'active' : ''}`}
                  onMouseEnter={() => setHoveredTier(t.level)}
                  onMouseLeave={() => setHoveredTier(null)}
                  onClick={() => t.level === currentTier.level && navigate('/journal/new')}
                >
                  <div
                    className="badge-icon"
                    style={{ color: isCompleted ? 'var(--color-success)' : t.color }}
                  >
                    {t.badge}
                  </div>
                  <div className="tier-badge-text">
                    <div className="badge-name tier-badge-label">{t.name}</div>
                    <div className="badge-perks tier-badge-perk">{t.perks}</div>
                  </div>
                  {isCurrent && (
                    <div className="tier-badge-current-badge">
                      ✓ {isCompleted ? 'Achieved' : 'Now'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="tier-progress-wrapper mb-6">
            <div
              className="tier-progress-bar"
              style={{ width: `${progress}%` }}
            />
            <div className="tier-progress-label">
              <span>{tierData?.next_tier ? `${points} / ${tierData.next_tier.minPoints} points` : `${points} points`}</span>
              <span>{nextTier ? `Next: ${nextTier.name}` : 'Max tier achieved!'}</span>
            </div>
          </div>

          {/* How points are calculated */}
          <div className="card sidebar-card">
            <h3 className="section-title">How Points Are Calculated</h3>
            <ul className="list-none p-0">
              {[
                { icon: '+10', label: 'Points per journal entry logged' },
                { icon: '+5', label: 'Bonus for both entry & exit screenshots' },
                { icon: '+5', label: 'Bonus for detailed notes (> 50 characters)' },
                { icon: '−15', label: 'Penalty for every 7+ days of inactivity' }
              ].map((rule, i) => (
                <li key={i} className="notification-row flex gap-2">
                  <span className="font-weight-bold color-primary">{rule.icon}</span>
                  <span className="color-text">{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Selected tier tooltip */}
        {hoveredTier !== null && (
          <div
            className="tier-tooltip"
            onMouseEnter={() => setHoveredTier(hoveredTier)}
            onMouseLeave={() => setHoveredTier(null)}
          >
            <div className="tier-tooltip-header">
              <div className="badge-icon tooltip-badge-icon" style={{ color: TIERS[hoveredTier]?.color }}>
                {TIERS[hoveredTier]?.badge}
              </div>
              <div>
                <div className="tooltip-name font-weight-semibold">{TIERS[hoveredTier]?.name}</div>
                <div className="tooltip-perks">{TIERS[hoveredTier]?.perks}</div>
              </div>
            </div>
            <p className="text-sm color-text-muted">
              {hoveredTier === currentTier.level
                ? 'You are currently at this tier. Keep trading consistently to maintain your rank.'
                : `Progress towards ${TIERS[hoveredTier].name}:`}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
