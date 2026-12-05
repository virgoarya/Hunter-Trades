import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function Login() {
  const [loading, setLoading] = useState(null); // 'discord' | null
  const [searchParams] = useSearchParams();

  const gateError = searchParams.get('error');
  const inviteUrl = searchParams.get('invite') || 'https://discord.gg/huntertrades';
  const isNotMember = gateError === 'not_member';

  const planParam = searchParams.get('plan');
  const plan = ['starter', 'pro', 'enterprise'].includes(planParam) ? planParam : 'pro';

  useEffect(() => {
    if (isNotMember) setLoading(null);
  }, [isNotMember]);

  const handleDiscordLogin = () => {
    setLoading('discord');
    window.location.href = `/api/auth/discord?plan=${encodeURIComponent(plan)}`;
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="brand-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="currentColor"
                d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
              />
            </svg>
          </span>
          <h1 className="brand-name">HunterTrades</h1>
          <p className="brand-tagline">PropFirm trading journal + AI risk coach</p>
        </div>

        <div className="login-claim" role="note">
          <span className="login-claim__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 12v10H4V12" />
              <path d="M2 7h20v5H2z" />
              <path d="M12 22V7" />
              <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
              <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
            </svg>
          </span>
          <p className="login-claim__text">
            <strong>Gratis 14 hari</strong> — Khusus login dengan Discord dan bergabung di member Discord Hunter Trades. Login dengan Google tidak termasuk klaim akses gratis.
          </p>
        </div>

        {isNotMember && (
          <div className="login-gate" role="alert">
            <div className="login-gate__title">Akses ditolak</div>
            <p className="login-gate__text">
              Akun Discord kamu belum terdaftar sebagai member Hunter Trades. Bergabung dulu di server Discord, lalu login kembali untuk klaim akses gratis 14 hari.
            </p>
            <a className="btn btn-primary login-gate__cta" href={inviteUrl} target="_blank" rel="noreferrer noopener">
              Join Discord Hunter Trades
            </a>
          </div>
        )}

        <div className="login-actions">
          <button type="button"
            className="login-btn login-btn--discord"
            onClick={handleDiscordLogin}
            disabled={loading !== null}
            aria-label="Login dengan Discord"
          >
            <svg className="login-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
              />
            </svg>
            <span className="login-btn__text">
              {loading === 'discord' ? <span className="spinner" /> : 'Masuk dengan Discord'}
            </span>
          </button>
        </div>

        <p className="login-note">
          Kami tidak menyimpan kata sandi. Dengan masuk, Anda menyetujui penggunaan akun untuk akses HunterTrades.
        </p>
      </div>
    </div>
  );
}
