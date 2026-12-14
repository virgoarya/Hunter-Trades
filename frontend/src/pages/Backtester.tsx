import { useState } from 'react';
import { api } from '@/utils/api';

// ... (keep the rest of the file, but remove the local backtest function use)
// Need to update the handleRun function


function LineChart({ data, width = 600, height = 200 }) {
  if (!data || data.length < 2) return <div className="chart-empty">Data tidak cukup untuk chart</div>;
  const points = data.map((v, i) => ({ x: (i / data.length) * width, y: height / 2 - ((v - Math.min(...data, 0)) / (Math.max(...data, 1) - Math.min(...data, 0) + 1)) * (height / 2 - 20) }));
  if (points.length < 2) return <div className="chart-empty">Tidak ada data equity</div>;
  const path = `M${points.map((p) => `${p.x},${p.y}`).join(' L ')}`;
  return <svg width={width} height={height} className="equity-chart"><path d={path} fill="none" stroke="#8b5cf6" strokeWidth="2" /></svg>;
}

export default function Backtester() {
  const [csvText, setCsvText] = useState('');
  const [fast, setFast] = useState('3');
  const [slow, setSlow] = useState('5');
  const [spread, setSpread] = useState('0');
  const [slippage, setSlippage] = useState('0');
  const [commission, setCommission] = useState('0');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleRun = async () => {
    setError(null);
    setResult(null);

    // Parse CSV locally first to prepare payload
    const parsed = parseCsv(csvText);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }

    try {
      const res = await api.runBacktest({
        candles: parsed.candles,
        config: {
          fast: Number(fast),
          slow: Number(slow),
          spread: Number(spread),
          slippage: Number(slippage),
          commission: Number(commission)
        }
      });

      setResult(res);
      localStorage.setItem('ht_backtest_last', JSON.stringify({
        fast: Number(fast),
        slow: Number(slow),
        commission: Number(commission),
        netPnl: res.netPnl,
        tradeCount: res.tradeCount,
        at: new Date().toISOString()
      }));
    } catch (err) {
      setError(err.message || 'Gagal menjalankan backtest di server');
    }
  };

  const last = localStorage.getItem('ht_backtest_last');
  const winRate = result && result.tradeCount ? (result.wins / result.tradeCount) * 100 : null;
  const profitFactor = result && result.wins && result.losses ? (result.wins * 1 / (Math.abs(result.losses) * 1)) : null;
  const avgWin = result && result.wins ? result.wins / result.wins : 0;
  const avgLoss = result && result.losses ? -(Math.abs(result.losses) / result.losses) : 0;

  return (
    <div className="dashboard-layout">
      <main className="dashboard-main">
        <button type="button" onClick={() => window.history.back()} className="back-btn">← Back</button>
        <h1 className="section-title">Backtester SMA Cross</h1>
        <p className="color-text-muted mb-6">
          Simulasi <strong>Entry</strong>: fast SMA &gt; slow SMA · <strong>Exit</strong>: slow SMA &lt; fast SMA atau hit target/stop.
          Data lokal, tidak konek ke exchange.
        </p>

        <div className="card mb-6">
          <div className="card-header">
            <h2>Input Data OHLC</h2>
            <input type="file" accept=".csv,text/csv" onChange={handleFile} />
          </div>
          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="date,open,high,low,close&#10;2024-01-01,100,102,99,101&#10;2024-01-02,101,103,100,102"
            rows={4}
            className="textarea-monospace"
          />
          <p className="color-text-muted text-xs mt-1">
            Contoh: <code>date,open,high,low,close</code> (kolom date wajib, format YYYY-MM-DD atau timestamp ms)
          </p>
        </div>

        <div className="card mb-6">
          <div className="card-header">
            <h2>Parameter Strategi</h2>
            <button type="button" className="btn btn-primary" onClick={handleRun}>▶ Jalankan</button>
          </div>
          <div className="grid-cols-5 gap-4 grid-params">
            <label>
              <span>Fast SMA</span>
              <input type="number" min="1" max="50" value={fast} onChange={(e) => setFast(e.target.value)} />
            </label>
            <label>
              <span>Slow SMA</span>
              <input type="number" min="1" max="100" value={slow} onChange={(e) => setSlow(e.target.value)} />
            </label>
            <label>
              <span>Spread</span>
              <input type="number" step="0.01" value={spread} onChange={(e) => setSpread(e.target.value)} />
            </label>
            <label>
              <span>Slippage/barris</span>
              <input type="number" step="0.01" value={slippage} onChange={(e) => setSlippage(e.target.value)} />
            </label>
            <label>
              <span>Commission</span>
              <input type="number" step="0.01" value={commission} onChange={(e) => setCommission(e.target.value)} />
            </label>
          </div>
        </div>

        {error && (
          <div className="card card--danger">
            <div className="text-danger font-weight-semibold">{error}</div>
          </div>
        )}

        {result && (
          <div className="card">
            <div className="card-header mb-4">
              <h2>Hasil Backtest</h2>
            </div>

            <div className="grid-cols-4 gap-4 stats-grid mb-6">
              <div className="stat-card text-center">
                <div className="stat-value">{result.tradeCount}</div>
                <div className="stat-label">Total Trade</div>
              </div>
              <div className="stat-card text-center">
                <div className="stat-value color-success">{result.wins}</div>
                <div className="stat-label">Menang ({winRate ? winRate.toFixed(1) : '—'}%)</div>
              </div>
              <div className="stat-card text-center">
                <div className="stat-value color-danger">{result.losses}</div>
                <div className="stat-label">Kalah</div>
              </div>
              <div className="stat-card text-center">
                <div className={`stat-value ${result.netPnl >= 0 ? 'color-success' : 'color-danger'}`}>
                  {result.netPnl.toLocaleString('id-ID', { maximumFractionDigits: 4 })}
                </div>
                <div className="stat-label">Net P&L</div>
              </div>
            </div>

            {result.equityCurve.length > 2 && (
              <div className="equity-section mb-6">
                <h3 className="section-title section-title--sm mb-2">Grafik Equity Curve</h3>
                <LineChart data={result.equityCurve} />
              </div>
            )}

            {result.trades.length > 0 && (
              <div className="table-section">
                <h3 className="section-title section-title--sm mb-2">Daftar Trade</h3>
                <table className="table-backtest">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Entry Bar</th>
                      <th>Exit Bar</th>
                      <th>Entry Price</th>
                      <th>Exit Price</th>
                      <th>Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.trades.map((t, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{t.entry}</td>
                        <td>{t.exit}</td>
                        <td>{t.entryPrice.toFixed(4)}</td>
                        <td>{t.exitPrice.toFixed(4)}</td>
                        <td className={t.net >= 0 ? 'color-success' : 'color-danger'}>
                          {t.net.toLocaleString('id-ID', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {last && !result && (
          <p className="color-text-muted">Sesi terakhir tersimpan: {new Date(JSON.parse(last).at).toLocaleString('id-ID')}</p>
        )}
      </main>
    </div>
  );
}