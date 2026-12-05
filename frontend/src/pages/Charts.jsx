import { useEffect, useRef, useState, useCallback } from 'react';
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  CrosshairMode,
  ColorType
} from 'lightweight-charts';
import {
  generateForSymbol,
  SYMBOLS,
  resample,
  toChartSeries,
  parseCsvOhlc
} from '../utils/sampleData.mjs';

const TFS = ['1m', '5m', '15m', '1H', '4H', '1D', '1W'];

export default function Charts() {
  const chartHostRef = useRef(null);
  const chartApiRef = useRef(null);
  const candleSeriesRef = useRef(null);
  const smaRef = useRef(null);
  const emaRef = useRef(null);

  const [symbol, setSymbol] = useState(SYMBOLS[0].symbol);
  const [timeframe, setTimeframe] = useState('1H');
  const [error, setError] = useState(null);
  const [lastPrice, setLastPrice] = useState(null);

  const dataRef = useRef({ candles: [], series: [] });

  const buildCandles = useCallback((sym, tf) => {
    const base = generateForSymbol(SYMBOLS.find((s) => s.symbol === sym) || SYMBOLS[0]);
    return resample(base, tf);
  }, []);

  const loadData = useCallback((sym, tf, rawCsv) => {
    setError(null);
    let candles;
    if (rawCsv && rawCsv.trim()) {
      const parsed = parseCsvOhlc(rawCsv);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      candles = resample(parsed.candles, tf);
    } else {
      candles = buildCandles(sym, tf);
    }
    const series = toChartSeries(candles);
    dataRef.current = { candles, series };
    if (candles.length > 0) {
      const last = candles[candles.length - 1];
      setLastPrice(last.close);
    }
  }, [buildCandles]);

  // Init chart sekali
  useEffect(() => {
    if (!chartHostRef.current) return;

    const chart = createChart(chartHostRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0d1017' },
        textColor: '#f3f4f6',
        fontSize: 12
      },
      grid: {
        vertLines: { color: 'rgba(42,51,71,0.5)' },
        horzLines: { color: 'rgba(42,51,71,0.5)' }
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#1f2737' },
      timeScale: {
        borderColor: '#1f2737',
        timeVisible: true,
        secondsVisible: false
      }
    });

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: '#34d399',
      downColor: '#f87171',
      borderVisible: false,
      wickUpColor: '#34d399',
      wickDownColor: '#f87171'
    });
    const sma = chart.addSeries(LineSeries, {
      color: '#8b5cf6',
      lineWidth: 2,
      title: 'SMA 20'
    });
    const ema = chart.addSeries(LineSeries, {
      color: '#06b6d4',
      lineWidth: 1,
      title: 'EMA 9'
    });

    chartApiRef.current = chart;
    candleSeriesRef.current = candles;
    smaRef.current = sma;
    emaRef.current = ema;

    // resize observer
    const ro = new ResizeObserver(() => {
      chart.applyOptions({
        width: chartHostRef.current?.clientWidth || 600
      });
    });
    ro.observe(chartHostRef.current);

    // data default
    const base = buildCandles(SYMBOLS[0].symbol, '1H');
    candles.setData(toChartSeries(base));

    return () => {
      ro.disconnect();
      chart.remove();
      chartApiRef.current = null;
      candleSeriesRef.current = null;
      smaRef.current = null;
      emaRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update data saat simbol/TF/CSV berubah
  useEffect(() => {
    const api = chartApiRef.current;
    if (!api || !candleSeriesRef.current || !smaRef.current || !emaRef.current) return;
    const { series } = dataRef.current;
    if (series.length === 0) return;

    candleSeriesRef.current.setData(series);

    // SMA 20 & EMA 9 dari close
    const closes = series.map((d) => d.close);
    const sma = closes.map((_, i) => {
      if (i < 19) return null;
      return closes.slice(i - 19, i + 1).reduce((a, b) => a + b, 0) / 20;
    });
    const ema = (() => {
      const out = [];
      let k = 2 / (9 + 1);
      let e = null;
      for (let i = 0; i < closes.length; i++) {
        e = e === null ? closes[i] : closes[i] * k + e * (1 - k);
        out.push(i < 8 ? null : e);
      }
      return out;
    })();
    const smaData = series.map((d, i) => (sma[i] === null ? undefined : { time: d.time, value: sma[i] }));
    const emaData = series.map((d, i) => (ema[i] === null ? undefined : { time: d.time, value: ema[i] }));
    smaRef.current.setData(smaData.filter(Boolean));
    emaRef.current.setData(emaData.filter(Boolean));

    api.timeScale().fitContent();
  }, [symbol, timeframe, lastPrice]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      loadData(symbol, timeframe, String(reader.result || ''));
    };
    reader.readAsText(file);
  };

  const handleSymbolChange = (e) => {
    const next = e.target.value;
    setSymbol(next);
    loadData(next, timeframe);
  };

  const handleTf = (tf) => {
    setTimeframe(tf);
    loadData(symbol, tf);
  };

  return (
    <div className="dashboard-layout">
      <main className="dashboard-main chart-page">
        <button type="button" onClick={() => window.history.back()} className="back-btn">← Back</button>
        <h1 className="section-title">Charts</h1>
        <p className="color-text-muted mb-6">
          Candlestick dengan SMA 20 &amp; EMA 9. Data sintetis (deterministik) atau impor CSV OHLC.
          Session RTH: 09:30–16:00 ET.
        </p>

        <div className="chart-toolbar card">
          <label className="chart-symbol">
            Simbol
            <select value={symbol} onChange={handleSymbolChange}>
              {SYMBOLS.map((s) => <option key={s.symbol} value={s.symbol}>{s.symbol}</option>)}
            </select>
          </label>
          <div className="chart-tf">
            {TFS.map((tf) => (
              <button
                key={tf}
                type="button"
                className={`btn btn--sm ${timeframe === tf ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => handleTf(tf)}
                aria-pressed={timeframe === tf}
              >
                {tf}
              </button>
            ))}
          </div>
          <label className="chart-upload">
            <input type="file" accept=".csv,text/csv" onChange={handleFile} />
            Import CSV
          </label>
          <span className="chart-price">
            {lastPrice != null && <>Last: <strong>{lastPrice.toLocaleString('en-US', { maximumFractionDigits: 2 })}</strong></>}
          </span>
        </div>

        {error && <div className="chart-error color-danger mb-4">{error}</div>}

        <div className="chart-shell">
          <div ref={chartHostRef} className="chart-host" role="img" aria-label="Candlestick chart" />
        </div>

        <div className="card mt-6">
          <h2 className="section-title">Watchlist</h2>
          <ul className="watchlist">
            {SYMBOLS.map((s) => (
              <li key={s.symbol}>
                <button
                  type="button"
                  className={`watchlist-item ${symbol === s.symbol ? 'active' : ''}`}
                  onClick={() => { setSymbol(s.symbol); loadData(s.symbol, timeframe); }}
                >
                  <span className="watchlist-symbol">{s.symbol}</span>
                  <span className="watchlist-meta">{s.volatility > 0.02 ? 'Vol tinggi' : 'Vol normal'}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
