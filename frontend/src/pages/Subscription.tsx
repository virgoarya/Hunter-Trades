import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '@/utils/api';

const PLANS = {
  pro: { name: 'Pro', price: 120000, priceStr: 'Rp 120.000', period: '/month', features: ['Unlimited AI Review requests', 'All tier badges unlocks', 'Advanced emotion analytics', 'Priority support'] },
  enterprise: { name: 'Enterprise', price: 499000, priceStr: 'Rp 499.000', period: '/month', features: ['Unlimited AI Review requests', 'All tier badges unlocks', 'Advanced emotion analytics', 'Priority support', 'Custom risk alerts', 'Dedicated account manager', 'API access'] }
};

export default function Subscription() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const planFromUrl = searchParams.get('plan');
    if (planFromUrl && PLANS[planFromUrl]) setSelectedPlan(planFromUrl);
  }, [searchParams]);

  useEffect(() => {
    api.get('/subscription/status')
      .then((data) => setSubscription(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMidtransCheckout = async () => {
    setPurchasing(true);
    try {
      const data = await api.post('/payment/checkout', { plan: selectedPlan });
      if (data.token) {
        if (!window.snap) {
          const script = document.createElement('script');
          script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
          script.setAttribute('data-client-key', import.meta.env.VITE_MIDTRANS_CLIENT_KEY || 'SB-Mid-client-XXXXX');
          document.body.appendChild(script);
          script.onload = () => triggerSnap(data.token);
        } else {
          triggerSnap(data.token);
        }
      } else if (data.redirect_url) {
        window.open(data.redirect_url, '_blank');
      }
    } catch (err) {
      alert('Checkout failed: ' + err.message);
    } finally {
      setPurchasing(false);
    }
  };

  const triggerSnap = (token) => {
    window.snap.pay(token, {
      onSuccess: () => { alert("Payment success!"); window.location.reload(); },
      onPending: () => alert("Waiting for payment!"),
      onError: () => alert("Payment failed!")
    });
  };

  if (loading) return <div className="loader">Loading subscription status...</div>;

  const isActive = Boolean(subscription?.is_active || subscription?.status === 'active');
  const activePlan = subscription?.subscription_plan || 'pro';
  const monthlyCost = isActive ? (subscription?.monthly_cost || PLANS[activePlan]?.priceStr) : PLANS[selectedPlan].priceStr;

  return (
    <div className="subscription-page">
      <button type="button" onClick={() => navigate('/app/dashboard')} className="back-btn">← Back</button>

      <div className="subscription-summary">
        <h1>Subscription</h1>
        <p className="subtitle">
          {isActive ? `Your ${PLANS[activePlan]?.name || activePlan} subscription is active` : 'Choose a plan for unlimited AI coaching via Midtrans'}
        </p>
      </div>

      <div className="subscription-plan">
        {isActive ? (
          <div className="plan-card subscribed">
            <div className="plan-badge active">ACTIVE</div>
            <h2>Unlimited AI Coach ({PLANS[activePlan]?.name || activePlan})</h2>
            <p className="price">{monthlyCost}<span className="per-month">/ month</span></p>

            <ul className="features-list subscribed">
              <li><strong>✓</strong> Unlimited AI Review requests</li>
              <li><strong>✓</strong> All tier badges unlocks</li>
              <li><strong>✓</strong> Advanced emotion analytics</li>
              <li><strong>✓</strong> Priority support</li>
            </ul>

            <div className="next-billing">
              <strong>Next billing:</strong> {subscription?.next_billing_date
                ? new Date(subscription.next_billing_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : '—'}
            </div>
          </div>
        ) : (
          <>
            <div className="plan-selector" role="radiogroup" aria-label="Select subscription plan">
              {Object.entries(PLANS).map(([key, plan]) => (
                <label key={key} className={`plan-option ${selectedPlan === key ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="plan"
                    value={key}
                    checked={selectedPlan === key}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                  />
                  <div className="plan-option__info">
                    <h3>{plan.name}</h3>
                    <p className="price">{plan.priceStr}<span className="per-month">{plan.period}</span></p>
                  </div>
                </label>
              ))}
            </div>

            <div className="plan-card">
              <h2>{PLANS[selectedPlan].name} Plan</h2>
              <p className="price">{PLANS[selectedPlan].priceStr}<span className="per-month">{PLANS[selectedPlan].period}</span></p>

              <ul className="features-list">
                {PLANS[selectedPlan].features.map((feat, i) => (
                  <li key={i}><span className="plan-check" aria-hidden="true">✓</span> {feat}</li>
                ))}
              </ul>

              <button type="button"
                onClick={handleMidtransCheckout}
                disabled={purchasing}
                className="btn btn-primary btn-lg checkout-btn"
              >
                {purchasing ? 'Preparing Midtrans...' : `Subscribe to ${PLANS[selectedPlan].name} via Midtrans`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
