import { useNavigate } from 'react-router-dom';

// Static explainer for the gamification system: how points are earned,
// what each tier unlocks, and how to climb. Mirrors backend/src/routes/tiers.js.
const TIERS = [
  { level: 0, name: 'Novice Hunter', badge: '🥉', color: 'var(--color-bronze)', minPoints: 0, perks: 'Basic Journaling', desc: 'Titik awal setiap hunter. Mulai catat trade pertama kamu — setiap journal sudah dihitung.' },
  { level: 1, name: 'Apprentice Hunter', badge: '🥈', color: 'var(--color-silver)', minPoints: 500, perks: 'Weekly AI Coach', desc: 'Kumpulkan 500 poin (±25 journal lengkap) untuk membuka AI Coach mingguan yang menganalisa gaya trading kamu.' },
  { level: 2, name: 'Disciplined Hunter', badge: '🥇', color: 'var(--color-gold)', minPoints: 1500, perks: 'Detailed Emotion Analytics', desc: '1500 poin dari disiplin teruji. Emotion analytics terbuka — lihat emosi apa yang paling sering merugikan.' },
  { level: 3, name: 'Master Hunter', badge: '💎', color: 'var(--color-diamond)', minPoints: 3000, perks: 'Community Badge & Mentorship', desc: '3000 poin membawa kamu masuk lingkaran komunitas: badge eksklusif dan akses mentorship dari trader senior.' },
  { level: 4, name: 'Apex Hunter', badge: '👑', color: 'var(--color-crown)', minPoints: 5000, perks: 'Unlimited VIP Insights', desc: 'Puncak dengan 5000 poin. Semua insight VIP tanpa batas — gaya trading kamu jadi teladan komunitas.' }
];

const SCORING = [
  { icon: '+10', label: 'Setiap journal trading yang dicatat' },
  { icon: '+5', label: 'Bonus screenshot entry & exit lengkap' },
  { icon: '+5', label: 'Bonus catatan detail (> 50 karakter)' },
  { icon: '−2/hari*', label: 'Penalti setelah 7 hari bolong: (hari terakhir − 7) × 2 poin', negative: true }
];

const TIPS = [
  'Catat setiap trade — menang atau kalah, semuanya dihitung.',
  'Selalu unggah screenshot entry dan exit untuk bonus poin.',
  'Tulis catatan emosi & alasan entry, bukan sekadar angka.',
  'Jaga streak: 7 hari bolong = poin tergerus, tier bisa turun.'
];

const INSIGHTS = [
  {
    title: 'Mengapa Harus Journaling?',
    body: 'Tanpa catatan, trade hanya jadi tebakan. Journaling mengubah setiap posisi jadi data — entry, exit, emosi, konteks pasar. Data itulah yang bisa dianalisis, bukan ingatan yang kabur.'
  },
  {
    title: 'Apa Kegunaan Journaling?',
    body: 'Mencatat pola menang/kalah, mengukur win-rate per setup, melacak emosi berulang (FOMO, revenge, hesitation), dan membangun bukti nyata performa — bukan sekadar screenshot di galeri.'
  },
  {
    title: 'Bagaimana Journaling Membentuk Trader?',
    body: 'Konsistensi mencatat melatih disiplin: memaksa review sebelum dan setelah trade, mengurangi impulsif, dan membangun accountability ke diri sendiri. Seiring waktu journal jadi cermin — trader melihat kelemahan, memperbaikinya, dan tumbuh sistematis alih-alih mengandalkan keberuntungan.'
  }
];

export default function TierGuide() {
  const navigate = useNavigate();
  const start = () => navigate(localStorage.getItem('ht_token') ? '/journal/new' : '/login');

  return (
    <div className="guide-page">
      <div className="guide-container">
        <button type="button" onClick={() => window.history.back()} className="back-btn">← Back</button>

        <header className="guide-hero">
          <span className="guide-eyebrow">Sistem Gamifikasi</span>
          <h1 className="guide-title">
            Panduan <span className="gradient-text">Sistem Tier</span>
          </h1>
          <p className="guide-subtitle">
            Konsistensi input journal adalah satu-satunya cara naik tier. Makin rajin dan lengkap
            journal kamu, makin cepat membuka badge, insight, dan mentorship.
          </p>
        </header>

        <section className="guide-section">
          <h2 className="guide-section-title">Cara Mendapatkan Poin</h2>
          <div className="guide-scores">
            {SCORING.map((rule) => (
              <div key={rule.icon} className="guide-score">
                <span className={`guide-score__chip${rule.negative ? ' is-negative' : ''}`}>{rule.icon}</span>
                <span className="guide-score__label">{rule.label}</span>
              </div>
            ))}
          </div>
        <p className="muted text-xs mt-2">*Penalti berlaku setelah 7 hari tanpa trade terakhir, dihitung dari selisih hari setelah 7 hari itu.</p>
        </section>

        <section className="guide-section">
          <h2 className="guide-section-title">Lima Level Hunter</h2>
          <div className="guide-ladder">
            {TIERS.map((t) => (
              <div key={t.level} className="guide-step" style={{ '--tier-color': t.color }}>
                <div className="guide-step__medal" aria-hidden="true">{t.badge}</div>
                <div className="guide-step__body">
                  <div className="guide-step__head">
                    <span className="guide-step__name">{t.name}</span>
                    <span className="guide-step__points">{t.minPoints} poin</span>
                    <span className="guide-step__perk">{t.perks}</span>
                  </div>
                  <p className="guide-step__desc">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="guide-section">
          <h2 className="guide-section-title">Konsistensi = Naik Tier</h2>
          <ul className="guide-tips">
            {TIPS.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>

        <section className="guide-section">
          <h2 className="guide-section-title">Journaling Membentuk Trader</h2>
          <div className="guide-insights">
            {INSIGHTS.map((insight) => (
              <div key={insight.title} className="guide-insight">
                <h3 className="guide-insight__title">{insight.title}</h3>
                <p className="guide-insight__body">{insight.body}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="guide-cta">
          <button type="button" className="guide-cta__btn" onClick={start}>
            Mulai Catat Trade
            <span className="btn-arrow" aria-hidden="true">→</span>
          </button>
          <p className="guide-cta__note">Gratis 14 hari · Tanpa kartu kredit</p>
        </div>
      </div>
    </div>
  );
}
