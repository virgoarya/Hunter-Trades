import { useState, useCallback, useEffect } from 'react';
import { api } from '@/utils/api';
import KLineChart from '@/components/chart/KLineChart';
import { SYMBOLS, resample, toChartSeries, parseCsvOhlc } from '../utils/sampleData.mjs';

const TFS = ['1m', '5m', '15m', '1H', '4H', '1D', '1W'];

export default function SuperChart() {
  const [symbol, setSymbol] = useState(SYMBOLS[0].symbol);
  const [timeframe, setTimeframe] = useState('60');
  const [chartData, setChartData] = useState<any[]>([]);
  const [csvData, setCsvData] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from backend API
  const fetchDataFromAPI = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.fetchChartData(symbol, timeframe, 1000);
      const data = response.data || [];
      setChartData(data);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data chart');
    } finally {
      setLoading(false);
    }
  }, [symbol, timeframe, api]);

  // Build candles from CSV
  const buildCandlesFromCSV = useCallback((rawCsv: string) => {
    if (!rawCsv.trim()) return [];
    const parsed = parseCsvOhlc(rawCsv);
    if (parsed.error) {
      setError(parsed.error);
      return [];
    }
    return toChartSeries(parsed.candles);
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const csvText = String(reader.result || '');
      setCsvData(csvText);
      const candles = buildCandlesFromCSV(csvText);
      setChartData(candles);
    };
    reader.readAsText(file);
  };

  const handleSymbolChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    setSymbol(next);
    fetchDataFromAPI();
  };

  const handleTf = (tf: string) => {
    const tfMap: Record<string, string> = {
      '1m': '1', '5m': '5', '15m': '15',
      '1H': '60', '4H': '240', '1D': 'D', '1W': 'W'
    };
    setTimeframe(tfMap[tf] || '60');
    fetchDataFromAPI();
  };

  // Replay controls
  const handleReplay = (direction: 'prev' | 'next') => {
    const chart = document.querySelector('.klinecharts-container')?.__chart;
    if (chart) {
      // Replay logic would go here
      console.log(`Replay ${direction}`);
    }
  };

  // Load data on mount
  useEffect(() => {
    fetchDataFromAPI();
  }, [symbol, timeframe]);

  return (
    <div className="dashboard-layout">
      <main className="dashboard-main chart-page">
        <button type="button" onClick={() => window.history.back()} className="back-btn">← Back</button>
        <h1 className="section-title">SuperChart</h1>
        <p className="color-text-muted mb-6">
          Chart interaktif dengan <strong>Drawing Tools</strong>, <strong>Replay Backtest</strong>, dan <strong>Indikator Teknikal</strong>.
          Data real-time + CSV import.
        </p>

        <div className="card mb-4">
          <h3 className="section-title section-title--sm mb-3">Pilih Simbol & Timeframe</h3>
          <div className="grid-cols-2 gap-4">
            <label>
              <span>Simbol</span>
              <select value={symbol} onChange={handleSymbolChange}>
                {SYMBOLS.map((s) => <option key={s.symbol} value={s.symbol}>{s.symbol}</option>)}
              </select>
            </label>
            <div>
              <span>Timeframe</span>
              <div className="grid-cols-7 gap-2 grid-params">
                {TFS.map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    className={`btn btn--sm ${timeframe === tf ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => handleTf(tf)}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header">
            <h3 className="section-title section-title--sm">Kontrol Chart</h3>
            <div>
              <button type="button" className="btn btn--sm btn-ghost mr-2" onClick={() => handleReplay('prev')}>⏮️</button>
              <button type="button" className="btn btn--sm btn-ghost mr-2">🎯 Today</button>
              <button type="button" className="btn btn--sm btn-ghost">📂</button>
            </div>
          </div>
          <input type="file" accept=".csv,text/csv" onChange={handleFile} />
        </div>

        {loading && <div className="color-text-muted">Memuat data...</div>}
        {error && <div className="card card--danger"><div className="color-danger">{error}</div></div>}

        {!loading && chartData.length > 0 && (
          <div className="chart-container">
            <KLineChart symbol={symbol} timeframe={timeframe} data={chartData} />
          </div>
        )}
      </main>
    </div>
  );
}