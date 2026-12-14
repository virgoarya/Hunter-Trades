import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';
import TradingPlanForm from '@/components/TradingPlanForm';


export default function TradingPlans() {
  const [userTier, setUserTier] = useState(0);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/me').then(res => setUserTier(res.tier)).catch(() => {});
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const res = await api.get('/trading-plans');
      setPlans(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (rules) => {
    try {
      const plan = await api.post('/trading-plans', { rules });
      setPlans([plan, ...plans]);
      setShowCreateForm(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApprove = async (id) => {
    try {
      const plan = await api.put(`/trading-plans/${id}/approve`);
      setPlans(plans.map(p => p.id === id ? plan : p));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this trading plan?')) return;
    try {
      await api.delete(`/trading-plans/${id}`);
      setPlans(plans.filter(p => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const hasAccess = userTier >= 1;

  if (loading) return <div className="page-section loading">Loading trading plans...</div>;

  return (
    <div className="page-section">
      <div className="flex justify-between items-center mb-6">
        <h2>Trading Plans</h2>
        {hasAccess && (
          <button type="button" className="btn btn-primary" onClick={() => setShowCreateForm(true)}>
            Create New Plan
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {!hasAccess && (
        <div className="card mb-4">
          <h4>🔒 Upgrade to Pro or Essential</h4>
          <p>Trading plan feature is available for Pro and Essential tiers.</p>
          <button type="button" onClick={() => navigate('/app/subscription')} className="btn btn-primary btn-sm">View Plans</button>
        </div>
      )}

      {showCreateForm && hasAccess && (
        <div className="card mb-4">
          <h4>Create Trading Plan</h4>
          <TradingPlanForm
            userTier={userTier}
            onValidated={handleCreatePlan}
          />
          <button type="button" onClick={() => setShowCreateForm(false)} className="btn btn-outline btn-sm mt-2">Cancel</button>
        </div>
      )}

      {plans.length === 0 ? (
        <div className="empty-state">
          <p>No trading plans created yet.</p>
          {hasAccess && <button type="button" onClick={() => setShowCreateForm(true)} className="btn btn-primary">Create First Plan</button>}
        </div>
      ) : (
        <div className="cards-grid">
          {plans.map(plan => (
            <div key={plan.id} className="card plan-card">
              <div className="flex justify-between items-start">
                <h4>Plan #{plan.id.slice(0, 8)}...</h4>
                <div className="flex gap-2">
                  {!plan.is_approved && hasAccess && (
                    <button type="button" className="btn btn-sm btn-success" onClick={() => handleApprove(plan.id)}>
                      Approve
                    </button>
                  )}
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(plan.id)}>
                    Delete
                  </button>
                </div>
              </div>
              <div className="mt-3">
                <p className="mb-2"><strong>Rules:</strong> {plan.rules?.length || 0}</p>
                <ul className="rules-list">
                  {(plan.rules || []).map(r => (
                    <li key={r.id} className={r.checked ? 'checked' : ''}>
                      {r.label} {r.required && <span className="required-badge">Required</span>}
                    </li>
                  ))}
                </ul>
              </div>
              {plan.is_approved && (
                <span className="badge badge-success mt-2">Approved</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
