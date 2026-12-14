import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '@/utils/api';

// Gate/notification after the 14-day trial: expired users pick one of the 3 packages;
// users with <=3 days left get a dismissible banner.
export default function TrialGate({ children }) {
  const [status, setStatus] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [dismissedUpgrade, setDismissedUpgrade] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.get('/subscription/status')
      .then(setStatus)
      .catch(() => {});
  }, []);

  // Let the checkout page render through so users can actually pay.
  if (!status || status.is_active || location.pathname === '/app/subscription') {
    return children;
  }

  const trial = status.trial;
  if (!trial) {
    return children;
  }

  if (trial.expired) {
    if (dismissedUpgrade) return children;
    return (
      <div className="trial-banner trial-banner--upgrade" role="status">
        <span>
          Trial 14 hari habis. Pilih STARTER Rp 80.000 atau PRO Rp 120.000 untuk lanjut.
        </span>
        <div className="trial-banner__actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => navigate('/app/subscription')}>
            Lihat Paket
          </button>
          <button type="button"
            className="trial-banner__close"
            aria-label="Tutup notifikasi"
            onClick={() => setDismissedUpgrade(true)}
          >
            ×
          </button>
        </div>
      </div>
    );
  }

  if (trial.days_left <= 3 && !dismissed) {
    return (
      <div className="trial-banner" role="status">
        <span>
          Trial Anda berakhir dalam {trial.days_left} hari. Pilih paket agar akses tidak terputus.
        </span>
        <div className="trial-banner__actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => navigate('/app/subscription')}>
            Lihat Paket
          </button>
          <button type="button" className="trial-banner__close" aria-label="Tutup notifikasi" onClick={() => setDismissed(true)}>
            ×
          </button>
        </div>
      </div>
    );
  }

  return children;
}
