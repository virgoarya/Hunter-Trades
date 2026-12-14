import { useEffect, useRef, useState } from 'react';
import { init } from 'klinecharts';
import type { Chart, ChartOptions } from 'klinecharts';

const THEME = {
  main: '#0d1017',
  text: {
    primary: '#f3f4f6',
    secondary: '#a3b1c1'
  },
  grid: {
    horizontal: 'rgba(42,51,71,0.5)',
    vertical: 'rgba(42,51,71,0.5)'
  },
  candle: {
    up: '#34d399',
    down: '#f87171'
  },
  background: {
    chart: '#0d1017',
    pane: '#1a2029'
  },
  border: '#1f2737'
};

interface CandleData {
  timestamp: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface KLineChartProps {
  symbol: string;
  timeframe: string;
  data?: CandleData[];
}

export default function KLineChart({ symbol, timeframe, data }: KLineChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const candleSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  const smaSeriesRef = useRef<any>(null);
  const emaSeriesRef = useRef<any>(null);
  const crosshairRef = useRef<any>(null);

  const [price, setPrice] = useState<number | null>(null);
  const [drawingTools, setDrawingTools] = useState<string[]>([]);
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  // Convert data from API format to klinecharts format
  const convertedData = data?.map((d) => ({
    timestamp: typeof d.timestamp === 'string'
      ? new Date(d.timestamp).getTime()
      : d.timestamp,
    open: d.open,
    high: d.high,
    low: d.low,
    close: d.close,
    volume: d.volume
  })) || [];

  // Initialize chart on mount
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = init(chartContainerRef.current);
    chartRef.current = chart;

    const options: Partial<ChartOptions> = {
      background: { type: 'solid', color: THEME.background.chart },
      paneBackground: { type: 'solid', color: THEME.background.pane },
      text: {
        fontSize: 12,
        color: THEME.text.primary
      },
      grid: {
        horizontal: { color: THEME.grid.horizontal },
        vertical: { color: THEME.grid.vertical }
      },
      candle: {
        style: 1,
        upColor: THEME.candle.up,
        downColor: THEME.candle.down,
        border: { show: false },
        wick: { upColor: THEME.candle.up, downColor: THEME.candle.down }
      },
      crosshair: {
        mode: 0,
        label: {
          bgColor: THEME.border,
          textColor: THEME.text.primary
        }
      },
      locator: {
        xAxis: {
          enabled: false
        }
      },
      timeScale: {
        border: { show: true, color: THEME.border }
      },
      localization: {
        locale: 'en',
        toolbarLang: 'en',
        DateFormat: 'YYYY-MM-DD HH:mm:ss'
      }
    };

    chart.applyOptions(options);

    // Add candle series
    candleSeriesRef.current = chart.addSeries('candle');

    // Add volume series
    volumeSeriesRef.current = chart.addSeries('volume', {
      name: 'Volume'
    });
    // volumeSeriesRef.current?.setOverlayIndex(1);

    // Calculate and add SMA
    const closes = convertedData.map((d: any) => d.close);
    // const sma20 = calculateSMA(closes, 20);
    smaSeriesRef.current = chart.createIndicator('SMA', { override: { color: '#8b5cf6' } });
    smaSeriesRef.current?.setOptions({ period: 20, name: 'SMA 20' });

    // Calculate and add EMA
    // const ema9 = calculateEMA(closes, 9);
    emaSeriesRef.current = chart.createIndicator('EMA', { override: { color: '#06b6d4' } });
    emaSeriesRef.current?.setOptions({ period: 9, name: 'EMA 9' });

    // Add drawing tool event listeners
    chart.onCrosshairMove((param) => {
      if (param.dataList?.length > 0) {
        const lastData = param.dataList[param.dataList.length - 1];
        if (lastData?.close) {
          setPrice(lastData.close);
        }
      }
    });

    return () => {
      chart.remove();
    };
  }, []);

  // Update data when symbol/timeframe changes
  useEffect(() => {
    if (!chartRef.current || !convertedData.length) return;

    const chart = chartRef.current;

    chart.applyNewData(convertedData);

    // Update volume series
    if (volumeSeriesRef.current && convertedData.length > 0) {
      const volumeData = convertedData.map((d: any) => ({
        timestamp: d.timestamp,
        value: d.volume
      }));
      volumeSeriesRef.current.setData(volumeData);
    }
  }, [symbol, timeframe, convertedData]);

  // Drawing tools
  const addTrendLine = () => {
    if (!chartRef.current) return;
    const chart = chartRef.current;
    const tool = chart.createOverlay('line');
    // ...
  };

  const addFibonacci = () => {
    if (!chartRef.current) return;
    const chart = chartRef.current;
    const tool = chart.createOverlay('fibo');
    // ...
  };

  const clearDrawings = () => {
    if (!chartRef.current) return;
    chartRef.current.cleanOverlays();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar */}
      <div className="chart-toolbar card" style={{
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
        padding: '12px',
        marginBottom: '8px'
      }}>
        <button
          type="button"
          onClick={() => chartRef.current?.switchHistoryBar('1D')}
          className="btn btn--sm"
          style={{ background: '#1a2234', color: '#fff' }}
          title="Replay to Today"
        >
          🎯 Today
        </button>

        <button
          type="button"
          onClick={() => chartRef.current?.toggleWeekMode()}
          className="btn btn--sm"
          style={{ background: '#1a2234', color: '#fff' }}
          title="Week Mode"
        >
          📅 Week
        </button>

        <span className="chart-price">
          Last: <strong>{price ? price.toLocaleString('en-US', { maximumFractionDigits: 4 }) : '—'}</strong>
        </span>

        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button
            type="button"
            onClick={addTrendLine}
            className="btn btn--sm btn-ghost"
            title="Add Trend Line"
          >
            📈 Line
          </button>
          <button
            type="button"
            onClick={addFibonacci}
            className="btn btn--sm btn-ghost"
            title="Add Fibonacci"
          >
            📊 Fib
          </button>
          <button
            type="button"
            onClick={clearDrawings}
            className="btn btn--sm btn-ghost"
            title="Clear Drawings"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div
        ref={chartContainerRef}
        className="chart-container"
        style={{
          flex: 1,
          height: '100%',
          width: '100%',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '1px solid #1f2737'
        }}
      />

      {/* Watchlist Sidebar */}
      <div className="card mt-4">
        <h2 className="section-title">Watchlist</h2>
        <ul className="watchlist">
          {['EUR/USD', 'GBP/USD', 'USD/JPY', 'XAU/USD', 'BTC/USD', 'NAS100'].map((s) => (
            <li key={s}>
              <button
                type="button"
                className={`watchlist-item ${symbol === s ? 'active' : ''}`}
                onClick={() => {/* Update symbol would go here */}}
              >
                <span className="watchlist-symbol">{s}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Helper functions
function calculateSMA(prices: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
      continue;
    }
    const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / period);
  }
  return result;
}

function calculateEMA(prices: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const ema: number[] = [];
  prices.forEach((price, i) => {
    if (i === 0) {
      ema.push(price);
    } else {
      ema.push(price * k + ema[i - 1] * (1 - k));
    }
  });
  return ema.slice(period - 1);
}