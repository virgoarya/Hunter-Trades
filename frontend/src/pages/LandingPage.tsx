import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const PRICING_PLANS = [
  {
    tier: 'PRO',
    tag: 'Populer',
    plan: 'pro',
    price: 'Rp 120.000',
    period: '/bulan',
    blurb: 'Untuk trader aktif yang ingin tahu di mana disiplin dan profit runtuh.',
    highlight: true,
    features: [
      'Journal trading + screenshot entry & exit',
      'AI Coach review 1× per minggu',
      'Poin, badge tier & leaderboard komunitas',
      'Analitik P&L, win rate, drawdown & expectancy + R multiple per trade',
      'Analitik emosi: FOMO, revenge & hesitation vs PnL',
      'Analitik arah: long vs short per simbol',
      'Heatmap entry session market (jam & pasar)',
      'CSV export'
    ]
  },
  {
    tier: 'ENTERPRISE',
    tag: 'Terklasifikasi',
    plan: 'enterprise',
    price: 'Rp 499.000',
    period: '/bulan',
    blurb: 'Untuk tim profesional yang butuh kontrol risiko dan prioritas penuh.',
    highlight: false,
    features: [
      'Semua fitur PRO',
      'Alert risiko kustom & notifikasi real-time',
      'Dashboard akun khusus & prioritas support',
      'Akses API & integrasi broker',
      'AI Coach review 1× per minggu (lebih lengkap)'
    ]
  }
];

const OFFER_PERKS = [
  'Journal trading + screenshot entry & exit',
  'AI Coach review 1× per minggu',
  'Poin, badge tier & leaderboard komunitas',
  'Analitik P&L, win rate & drawdown',
  '4 fitur terbuka selama 14 hari'
];

const JOURNAL_INSIGHTS = [
  { title: 'Apa Itu Journaling?', desc: 'Catatan terstruktur entry, exit, screenshot, alasan posisi, emosi masuk. Data, bukan diary.' },
  { title: 'Mengapa Harus?', desc: 'Ingatan trade bias kabur. Journaling jadi angka: win rate nyata, pola loss berulang, emosi mahal. Dukung keputusan jujur.' },
  { title: 'Bagaimana?', desc: 'Catat entry+exit 2 menit per trade. AI Coach bantu ritmen tetap hidup, tiap poin terukur.' }
];

const BEFORE_AFTER = {
  before: [
    'Loss tak jelas polanya, cuma terasa "apes"',
    'FOMO masuk tanpa sadar sedang FOMO',
    'Keputusan dari perasaan, bukan rencana',
    'Progress trading tak pernah terukur'
  ],
  after: [
    'Tahu setup mana yang benar-benar profit',
    'Emosi terlacak — tahu kapan harus diam',
    'Review jujur tiap minggu bersama AI Coach',
    'Disiplin terukur, naik tier tiap konsisten'
  ]
};

const COMPARISON_ROWS = [
  { name: 'Journal trading + screenshot entry & exit', starter: true, pro: true, essentials: true },
  { name: 'AI Coach review 1× per minggu', starter: true, pro: true, essentials: true },
  { name: 'Poin, badge tier & leaderboard', starter: true, pro: true, essentials: true },
  { name: 'Analitik P&L, win rate & drawdown', starter: true, pro: true, essentials: true },
  { name: 'Analitik emosi (FOMO, revenge, hesitation)', starter: false, pro: true, essentials: true },
  { name: 'Analitik arah (long vs short)', starter: false, pro: true, essentials: true },
  { name: 'Heatmap entry session market', starter: false, pro: true, essentials: true },
  { name: 'CSV export', starter: false, pro: true, essentials: true },
  { name: 'Charting dasar (candle, 5 TF, 1 layout, 1 watchlist)', starter: true, pro: true, essentials: true },
  { name: 'Backtesting mini (replay OHLC CSV)', starter: true, pro: true, essentials: true },
  { name: 'Akun', starter: 1, pro: 3, essentials: 'Unlimited' }
];

const FEATURES = [
  { title: 'Jurnal Terstruktur', desc: 'Entry, exit, screenshot, alasan posisi dan emosi masuk — satu catatan per trade, siap review.' },
  { title: 'AI Coach', desc: 'Review mingguan yang menemukan pola loss berulang dan emosi mahal, bukan sekadar catatan.' },
  { title: 'Analitik PnL', desc: 'Win rate, drawdown, expectancy dan R multiple per trade, dipisah per siklus.' },
  { title: 'Heatmap Emosi', desc: 'Dampak FOMO, revenge & hesitation terhadap PnL — lihat kapan disiplin runtuh.' },
  { title: 'Risk Guard', desc: 'Peringatan real-time saat risiko melebihi batas, sebelum posisi merusak edge.' },
  { title: 'Komunitas & Tier', desc: 'Poin, badge tier dan leaderboard sehingga konsistensi punya konsekuensi visual.' }
];

const STEPS = [
  { n: '01', title: 'Buat akun', desc: '14 hari gratis, tanpa kartu kredit. Data trading lama tidak perlu dipindah.' },
  { n: '02', title: 'Catat trade', desc: 'Satu flow: entry, exit, screenshot, alasan, emosi. Cukup 2 menit per trade.' },
  { n: '03', title: 'Review & naik tier', desc: 'AI Coach dan analitik menandai pola; konsistensi membuka fitur lanjutan.' }
];

const renderCell = (val) => {
  if (val === true) return <span className="cmp-yes" aria-hidden="true">✓</span>;
  if (val === false) return <span className="cmp-no" aria-hidden="true">✗</span>;
  return <span className="cmp-muted">{val}</span>;
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [showPackageModal, setShowPackageModal] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    if (!showPackageModal) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setShowPackageModal(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showPackageModal]);

  return (
    <div className="landing-page">
      <a className="skip-link" href="#main">Lewati ke konten</a>

      <nav className="landing-nav" aria-label="Navigasi utama">
        <div className="container landing-nav__inner">
          <a className="landing-nav__brand" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span className="landing-nav__mark" aria-hidden="true">HT</span>
            <span className="landing-nav__name">HunterTrades</span>
          </a>
          <div className="landing-nav__links" style={{ display: 'flex', gap: 'var(--space-4)' }}>
            <a href="#fitur" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>Fitur</a>
            <a href="#cara" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>Cara Kerja</a>
            <a href="#penawaran" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>Penawaran</a>
            <button type="button" onClick={() => navigate('/app/tier-guide')} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', cursor: 'pointer', fontFamily: 'inherit' }}>Tier</button>
          </div>
          <div className="landing-nav__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/login')}>Masuk</button>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => navigate('/login')}>
              Mulai Gratis
              <span className="btn-arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </nav>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero__bg" aria-hidden="true" />
          <div className="container hero__grid">
            <div className="hero__copy">
              <p className="eyebrow">
                <span className="eyebrow__dot" aria-hidden="true" />
                Platform Jurnal Trading Premium
              </p>
              <h1 className="hero__title">
                Trading journal yang
                <span className="gradient-text"> menajamkan edge Anda.</span>
              </h1>
              <p className="hero__sub">
                Catat setiap trade dengan presisi, dapatkan feedback AI yang jujur,
                dan bangun disiplin trading bersama komunitas HunterTrades.
              </p>
              <div className="hero__actions">
                <button type="button" className="btn btn--primary btn--lg" onClick={() => navigate('/login')}>
                  Mulai Gratis
                  <span className="btn-arrow" aria-hidden="true">→</span>
                </button>
                <button type="button" className="btn btn--ghost btn--lg" onClick={() => navigate('/app/tier-guide')}>
                  Lihat Tier
                </button>
              </div>
              <p className="hero__micro">14 hari gratis · Tanpa kartu kredit · Batal kapan saja</p>

              <dl className="hero__proof">
                <div>
                  <dt>+2.400</dt>
                  <dd>Trader aktif</dd>
                </div>
                <div>
                  <dt>AI</dt>
                  <dd>Risk Coach</dd>
                </div>
                <div>
                  <dt>24/7</dt>
                  <dd>Community</dd>
                </div>
              </dl>
            </div>

            <div className="hero__visual">
              <div className="dash">
                <div className="dash__bar">
                  <span className="dash__dots" aria-hidden="true"><i /><i /><i /></span>
                  <span className="dash__live"><i aria-hidden="true" /> Live</span>
                </div>

                <div className="dash__stats">
                  <div className="dash__stat">
                    <span className="dash__label">Win Rate</span>
                    <strong>68.4%</strong>
                    <em className="dash__up">+4.2%</em>
                  </div>
                  <div className="dash__stat">
                    <span className="dash__label">Max Drawdown</span>
                    <strong>-2.1%</strong>
                    <em className="dash__safe">Terkontrol</em>
                  </div>
                  <div className="dash__stat">
                    <span className="dash__label">Profit Factor</span>
                    <strong>2.47</strong>
                    <em className="dash__up">Stabil</em>
                  </div>
                </div>

                <svg className="dash__chart" viewBox="0 0 360 130" role="img" aria-label="Grafik kinerja bulanan naik">
                  <defs>
                    <linearGradient id="dashFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M0 108 L40 96 L80 100 L120 74 L160 80 L200 52 L240 60 L280 30 L320 38 L360 12" fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M0 108 L40 96 L80 100 L120 74 L160 80 L200 52 L240 60 L280 30 L320 38 L360 12 L360 130 L0 130 Z" fill="url(#dashFill)" />
                  <circle cx="280" cy="30" r="4" fill="#34d399" />
                </svg>

                <div className="dash__rows">
                  <div className="dash__row">
                    <span className="dot dot--success" aria-hidden="true" />
                    <span className="dash__row-name">AI Coach Review</span>
                    <span className="dash__row-meta">Akurat & jujur</span>
                  </div>
                  <div className="dash__row">
                    <span className="dot dot--primary" aria-hidden="true" />
                    <span className="dash__row-name">Risk Guard</span>
                    <span className="dash__row-meta">Peringatan real-time</span>
                  </div>
                </div>
              </div>

              <div className="float-card float-card--risk">
                <span className="float-card__icon" aria-hidden="true">!</span>
                <div>
                  <strong>Risk Guard</strong>
                  <p>Risiko harian 1.5% — batas dekat</p>
                </div>
              </div>

              <div className="float-card float-card--ai">
                <span className="float-card__icon" aria-hidden="true">AI</span>
                <div>
                  <strong>AI Coach</strong>
                  <p>Review mingguan siap</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="strip" aria-label="Bentuk trading yang didukung">
          <div className="container strip__inner">
            <span>Scalper</span>
            <span>Swing</span>
            <span>Crypto</span>
            <span>Forex</span>
            <span>Index</span>
            <span className="strip__note">Dukung OHLC + chart sampel</span>
          </div>
        </section>

        <section className="section" id="fitur">
          <div className="container">
            <header className="sec-head">
              <p className="eyebrow"><span className="eyebrow__dot" aria-hidden="true" /> Fitur</p>
              <h2 className="sec-title">Satu alur, dari catatan sampai keputusan</h2>
              <p className="sec-sub">Tidak ada tool terpisah. Journal, analitik dan review berada di satu tempat.</p>
            </header>

            <div className="feat-grid">
              {FEATURES.map((f, i) => (
                <article key={f.title} className={`feat-card ${i === 0 ? 'feat-card--wide' : ''}`}>
                  <span className="feat-card__index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--muted" id="cara">
          <div className="container">
            <div className="split">
              <div>
                <header className="sec-head sec-head--left">
                  <p className="eyebrow"><span className="eyebrow__dot" aria-hidden="true" /> Cara kerja</p>
                  <h2 className="sec-title">Tiga langkah, satu kebiasaan</h2>
                </header>
                <ol className="steps">
                  {STEPS.map((s) => (
                    <li key={s.n}>
                      <span className="steps__n" aria-hidden="true">{s.n}</span>
                      <div>
                        <h3>{s.title}</h3>
                        <p>{s.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="insights">
                {JOURNAL_INSIGHTS.map((item) => (
                  <article key={item.title} className="insight">
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="penawaran">
          <div className="container">
            <div className="journey">
              <div className="journey__col">
                <h3 className="journey__title">Sebelum Journaling</h3>
                <ul className="journey__list">
                  {BEFORE_AFTER.before.map((item) => (
                    <li key={item}>
                      <span className="journey__mark journey__mark--x" aria-hidden="true">×</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="journey__arrow" aria-hidden="true">→</div>
              <div className="journey__col journey__col--after">
                <h3 className="journey__title">Sesudah Journaling</h3>
                <ul className="journey__list">
                  {BEFORE_AFTER.after.map((item) => (
                    <li key={item}>
                      <span className="journey__mark journey__mark--check" aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="offer">
              <div className="offer__glow" aria-hidden="true" />
              <p className="eyebrow eyebrow--light"><span className="eyebrow__dot" aria-hidden="true" /> Penawaran Terbatas</p>
              <h2 className="offer__title">Penawaran <span className="gradient-text">Eksklusif</span></h2>
              <p className="offer__text">
                Buka akun dan rasakan jurnal trading lengkap <strong className="highlight">14 hari</strong> —
                hanya Rp 0, tanpa kartu kredit.
              </p>
              <ul className="offer__perks">
                {OFFER_PERKS.map((perk) => (
                  <li key={perk}>
                    <span className="perk-icon" aria-hidden="true">✓</span>
                    {perk}
                  </li>
                ))}
              </ul>
              <div className="offer__actions">
                <button type="button" className="btn btn--primary btn--lg" onClick={() => setShowPackageModal(true)}>
                  Klaim Akses Gratis
                  <span className="btn-arrow" aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--lg"
                  onClick={() => setShowComparison((prev) => !prev)}
                  aria-expanded={showComparison}
                  aria-controls="comparison"
                >
                  {showComparison ? 'Sembunyikan Compare Paket' : 'Compare Paket'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {showComparison && (
          <section className="section section--tight" id="comparison" aria-label="Perbandingan paket">
            <div className="container">
              <header className="sec-head">
                <p className="eyebrow"><span className="eyebrow__dot" aria-hidden="true" /> Perbandingan</p>
                <h2 className="sec-title">Bandingkan paket</h2>
                <p className="sec-sub">Tiga cara, satu tujuan: tahu persis apa yang Anda terima sebelum membayar.</p>
              </header>

              <div className="cmp-wrap">
                <table className="cmp-table">
                  <caption className="sr-only">Perbandingan fitur paket HunterTrades</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="cmp-th cmp-th--name">Fitur</th>
                      {PRICING_PLANS.map((plan) => (
                        <th key={plan.tier} scope="col" className={`cmp-th ${plan.highlight ? 'cmp-th--pro' : ''}`}>
                          <span className="cmp-th-name">{plan.tier}</span>
                          <span className="cmp-th-price">{plan.price}</span>
                          {plan.tag && <span className={`cmp-th-badge ${plan.highlight ? 'cmp-th-badge--pro' : ''}`}>{plan.tag}</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.name}>
                        <th scope="row" className="cmp-row-name">{row.name}</th>
                        <td>{renderCell(row.starter)}</td>
                        <td>{renderCell(row.pro)}</td>
                        <td>{renderCell(row.essentials)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="cmp-foot">
                <p className="cmp-note">PRO dianjurkan untuk trader aktif; ESSENTIALS menghemat 40% untuk 12 bulan. Semua paket 14 hari gratis.</p>
                <p className="cmp-scroll-hint">Geser tabel ke kanan untuk melihat semua kolom</p>
              </div>
            </div>
          </section>
        )}
      </main>

      {showPackageModal && (
        <div className="modal-overlay modal-overlay--plans" onClick={() => setShowPackageModal(false)}>
          <div className="modal modal--plans" role="dialog" aria-modal="true" aria-labelledby="plans-title" aria-describedby="plans-desc" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close modal-close--plans" onClick={() => setShowPackageModal(false)} aria-label="Tutup paket" autoFocus>&times;</button>

            <div className="plans-head">
              <p className="eyebrow"><span className="eyebrow__dot" aria-hidden="true" /> Pilih paket</p>
              <h2 id="plans-title" className="plans-title">Langganan sesuai ritme trading Anda.</h2>
              <p id="plans-desc" className="plans-sub">Selama 14 hari, semua fitur terbuka tanpa kartu kredit. Pilih lalu lanjut ke akun.</p>
            </div>

            <div className="plans-grid">
              {PRICING_PLANS.map((plan) => (
                <article key={plan.tier} className={`plan-card ${plan.highlight ? 'plan-card--popular' : ''}`}>
                  {plan.tag && <span className="plan-badge">{plan.tag}</span>}
                  <div className="plan-head">
                    <h3 className="plan-name">{plan.tier}</h3>
                  </div>
                  <div className="plan-price">
                    <span className="plan-amount">{plan.price}</span>
                    <span className="plan-period">/{plan.period}</span>
                  </div>
                  <p className="plan-blurb">{plan.blurb}</p>
                  <ul className="plan-feats">
                    {plan.features.map((feat) => (
                      <li key={feat} className="plan-feat">
                        <span className="plan-check" aria-hidden="true">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className={`btn ${plan.highlight ? 'btn--primary' : 'btn--ghost'} btn--full plan-cta`} onClick={() => { setShowPackageModal(false); navigate('/login?plan=' + plan.tier); }}>
                    Pilih {plan.tier}
                    <span className="btn-arrow" aria-hidden="true">→</span>
                  </button>
                </article>
              ))}
            </div>

            <p className="plans-foot">Semua paket termasuk 14 hari uji coba · Batal kapan saja · Pembayaran saat periode berakhir</p>
          </div>
        </div>
      )}
      <footer className="lf">
        <div className="container lf__inner">
          <div className="lf__brand">
            <span className="lf-mark" aria-hidden="true">HT</span>
            <span>HunterTrades</span>
          </div>
          <div className="lf__links">
            <a href="#fitur">Fitur</a>
            <a href="#cara">Cara Kerja</a>
            <a href="#penawaran">Penawaran</a>
            <button type="button" onClick={() => navigate('/app/tier-guide')}>Tier Guide</button>
          </div>
          <p className="lf__copy">© {new Date().getFullYear()} HunterTrades. Jurnal trading &amp; analitik.</p>
        </div>
      </footer>
    </div>
  );
}
