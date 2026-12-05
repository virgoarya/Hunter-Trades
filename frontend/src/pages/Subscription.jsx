import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

export default function Subscription() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/subscription/status')
      .then((data) => setSubscription(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMidtransCheckout = async () => {
    setPurchasing(true);
    try {
      const data = await api.post('/payment/checkout');
      if (data.token) {
        // Load Midtrans Snap client dynamically if not present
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
      onSuccess: function(result){
        alert("Payment success!");
        window.location.reload();
      },
      onPending: function(result){
        alert("Waiting for payment!");
      },
      onError: function(result){
        alert("Payment failed!");
      }
    });
  };

  if (loading) {
    return <div className="loader">Loading subscription status...</div>;
  }

  const isActive = Boolean(subscription?.is_active || subscription?.status === 'active');

  return (
    <div className="subscription-page">
      <button type="button" onClick={() => navigate('/dashboard')} className="back-btn">← Back</button>

      <div className="subscription-summary">
        <h1>Subscription</h1>
        <p className="subtitle">
          {isActive ? 'Your subscription is active' : 'Subscribe for unlimited AI coaching via Midtrans'}
        </p>
      </div>

      <div className="subscription-plan">
        {isActive ? (
          <div className="plan-card subscribed">
            <div className="plan-badge active">ACTIVE</div>
            <h2>Unlimited AI Coach</h2>
            <p className="price">Rp 120.000<span className="per-month">/ month</span></p>

            <ul className="features-list subscribed">
              <li><strong>✓</strong> Unlimited AI Review requests</li>
              <li><strong>✓</strong> All tier badges unlocks</li>
              <li><strong>✓</strong> Advanced emotion analytics</li>
              <li><strong>✓</strong> Priority support</li>
            </ul>

            <div className="next-billing">
              <strong>Next billing:</strong>{' '}
              {subscription?.next_billing_date ? new Date(subscription.next_billing_date).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
              }) : '—'}
            </div>
          </div>
        ) : (
          <div className="plan-card">
            <h2>Monthly Plan</h2>
            <p className="price">Rp 120.000<span className="per-month">/ month</span></p>

            <ul className="features-list">
              <li>✓ Unlimited AI Review requests</li>
              <li>✓ All tier badges unlocks</li>
              <li>✓ Advanced emotion analytics</li>
              <li>✓ Priority support</li>
            </ul>

            <button type="button"
              onClick={handleMidtransCheckout}
              disabled={purchasing}
              className="btn btn-primary btn-lg checkout-btn"
            >
              {purchasing ? 'Preparing Midtrans...' : 'Subscribe via Midtrans'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
