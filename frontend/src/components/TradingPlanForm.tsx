import { useState, useEffect } from 'react';
import { api } from '@/utils/api';

const DEFAULT_RULES = [
  { id: 'trend', label: 'Trend direction identified', required: true },
  { id: 'level', label: 'Key level confirmed', required: true },
  { id: 'entry', label: 'Entry trigger met', required: true },
  { id: 'rr', label: 'Risk/Reward ratio >= 1:2', required: true },
  { id: 'news', label: 'Not trading during major news', required: false },
];

// Custom checkbox styling akan diterapkan via CSS

export default function TradingPlanForm({ onValidated, userTier, userLoading }) {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user has access (Pro tier 1 or Essential tier 2)
  const hasAccess = userTier >= 1;

  useEffect(() => {
    if (userLoading) return;

    if (!hasAccess) {
      setLoading(false);
      return;
    }

    loadRules();
  }, [hasAccess, userLoading]);

  const loadRules = async () => {
    try {
      const res = await api.get('/trading-plans/rules');
      if (res?.rules) {
        setRules(res.rules.map(r => ({ ...r, checked: false })));
      } else {
        setRules(DEFAULT_RULES.map(r => ({ ...r, checked: false })));
      }
    } catch (err) {
      setError(err.message);
      // Fallback to default
      setRules(DEFAULT_RULES.map(r => ({ ...r, checked: false })));
    } finally {
      setLoading(false);
    }
  };

  const toggleRule = (id) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, checked: !r.checked } : r));
  };

  const validate = async () => {
    const requiredRules = rules.filter(r => r.required);
    const allChecked = requiredRules.every(r => r.checked);

    if (!allChecked) {
      return { valid: false, message: 'Please complete all required checklist items' };
    }

    try {
      const res = await api.post('/trading-plans/validate', { rules });
      if (res?.valid) {
        onValidated?.(rules);
        return { valid: true };
      }
      return { valid: false, message: 'Validation failed' };
    } catch (err) {
      return { valid: false, message: err.message };
    }
  };

  const allRequiredChecked = rules.filter(r => r.required).every(r => r.checked);
  const progress = rules.length > 0 ? (rules.filter(r => r.checked).length / rules.length * 100).toFixed(0) : 0;

  if (!hasAccess) {
    return (
      <div className="trading-plan-locked">
        <div className="lock-icon">🔒</div>
        <h4>Trading Plan Checklist</h4>
        <p>Available for <strong>Pro</strong> and <strong>Essential</strong> tiers only</p>
        <a href="/app/subscription" className="btn btn-primary btn-sm">Upgrade Tier</a>
      </div>
    );
  }

  if (loading) {
    return <div className="trading-plan-loading">Loading checklist...</div>;
  }

  return (
    <div className="trading-plan-form">
      <div className="plan-header">
        <h4>📋 Trading Plan Checklist</h4>
        <div className="plan-progress">
          <span>{progress}% complete</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      <ul className="checklist">
        {rules.map(rule => (
          <li key={rule.id} className={`checklist-item ${rule.checked ? 'checked' : ''} ${rule.required ? 'required' : ''}`}>
            <label className="checklist-label">
              <input
                type="checkbox"
                checked={rule.checked}
                onChange={() => toggleRule(rule.id)}
                disabled={loading}
              />
              <span className="checklist-text">
                {rule.label}
                {rule.required && <span className="required-badge">Required</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>

      <button type="button"
        className={`btn btn-primary btn-block ${allRequiredChecked ? '' : 'btn-disabled'}`}
        onClick={validate}
        disabled={!allRequiredChecked || loading}
      >
        {allRequiredChecked ? 'Validate & Continue' : 'Complete all required items'}
      </button>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
