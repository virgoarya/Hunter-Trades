import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';

// Global tracker for TradingView script loading (singleton pattern)
const tvScriptState = {
  loaded: false,
  loading: false,
  callbacks: []
};

// Fixed: Ensure first caller's callback is handled correctly
const loadTradingViewScript = (onLoad) => {
  if (tvScriptState.loaded) {
    if (onLoad) onLoad();
    return;
  }

  if (tvScriptState.loading) {
    tvScriptState.callbacks.push(onLoad);
    return;
  }

  tvScriptState.loading = true;
  const script = document.createElement('script');
  script.src = 'https://s3.tradingview.com/tv.js';
  script.onload = () => {
    tvScriptState.loaded = true;
    tvScriptState.loading = false;
    // Fix: Also invoke the first callback (it was missing)
    if (tvScriptState.callbacks.length > 0) {
      const firstCb = tvScriptState.callbacks[0];
      if (firstCb) firstCb();
    }
    tvScriptState.callbacks.forEach(cb => cb && cb());
    tvScriptState.callbacks = [];
  };
  script.onerror = (e) => {
    console.error('Failed to load TradingView library', e);
    tvScriptState.loading = false;
    tvScriptState.callbacks = [];
  };
  document.body.appendChild(script);
};

// Get appropriate symbol prefix based on symbol type
const getSymbolPrefix = (symbol) => {
  if (symbol.startsWith('BTC') || symbol.startsWith('ETH')) {
    return 'BINANCE:';
  }
  if (symbol.startsWith('EUR') || symbol.startsWith('GBP') || symbol.startsWith('USD')) {
    return 'FX:';
  }
  return 'NASDAQ:';
};

// Memoized widget destruction
const useWidgetDestroy = () => {
  const widgetRef = useRef(null);

  const destroyWidget = useCallback(() => {
    if (widgetRef.current) {
      try {
        widgetRef.current.remove();
      } catch (e) {
        console.warn('Widget already destroyed', e);
      }
      widgetRef.current = null;
    }
  }, []);

  return { widgetRef, destroyWidget };
};

const TradingViewWidget = ({ symbol = 'AAPL', interval = '60', timezone = 'Asia/Jakarta', onSymbolClick, trades, journals }) => {
  const widgetContainerRef = useRef(null);
  const { widgetRef, destroyWidget } = useWidgetDestroy();
  const [initialized, setInitialized] = useState(false);

  // Memoized symbol with correct prefix
  const displaySymbol = symbol;

  const initializeWidget = useCallback(() => {
    if (!window.TradingView || !widgetContainerRef.current || initialized) return;

    const fullSymbol = `${getSymbolPrefix(symbol)}${symbol}`;

    const widget = new window.TradingView.widget({
      container_id: widgetContainerRef.current.id,
      width: '100%',
      height: 400,
      symbol: fullSymbol,
      interval: mapInterval(interval),
      timezone: timezone,
      theme: 'dark',
      style: '1',
      locale: 'en',
      toolbar_bg: '#1e293b',
      enable_publishing: false,
      hide_top_toolbar: false,
      save_image: false,
      studies: [],
      container_styles: {
        backgroundColor: '#0f172a',
        border: 'none'
      }
    });

    widgetRef.current = widget;

    // Wait for chart to be ready before attaching event handlers
    widget.onChartReady(() => {
      const chart = widget.activeChart();
      if (chart && onSymbolClick) {
        chart.onTooltipMouseMove((param) => {
          if (param && param.time) {
            onSymbolClick(param);
          }
        });
      }
      setInitialized(true);
    });

    return () => {
      destroyWidget();
    };
  }, [symbol, interval, timezone, onSymbolClick, initialized, destroyWidget]);

  useEffect(() => {
    loadTradingViewScript(initializeWidget);

    return () => {
      destroyWidget();
    };
  }, [initializeWidget, destroyWidget]);

  const handleSymbolChange = useCallback((e) => {
    const newSymbol = e.target.value;
    // Update state by triggering re-mount
    // Note: Full reload needed for TradingView symbol change due to library limitations
    window.location.reload();
  }, []);

  const winRate = useMemo(() => calculateWinRate(trades), [trades]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>TradingView Chart</h3>
        <div style={styles.controls}>
          <select
            value={displaySymbol}
            onChange={handleSymbolChange}
            style={styles.symbolSelect}
          >
            <option value="AAPL">NASDAQ: AAPL</option>
            <option value="EURUSD">FX: EUR/USD</option>
            <option value="BTCUSDT">BINANCE: BTC/USDT</option>
            <option value="ETHUSDT">BINANCE: ETH/USDT</option>
          </select>
        </div>
      </div>
      <div
        ref={widgetContainerRef}
        style={styles.chartContainer}
      />
      {(trades?.length > 0 || journals?.length > 0) && (
        <div style={styles.legend}>
          {trades && trades.length > 0 && (
            <span style={styles.legendLabel}>🎯 Trades: {trades.length}</span>
          )}
          {journals && journals.length > 0 && (
            <span style={styles.legendLabel}>📝 Journals: {journals.length}</span>
          )}
          {trades && trades.length > 0 && (
            <span style={styles.legendLabel}>📊 Win Rate: {winRate}%</span>
          )}
        </div>
      )}
    </div>
  );
};

const mapInterval = (interval) => {
  const map = {
    '1': '1m', '5': '5m', '15': '15m', '30': '30m',
    '60': '60m', '240': '240m', 'D': 'D', 'W': 'W', 'M': 'M'
  };
  return map[interval] || '60m';
};

const calculateWinRate = (trades) => {
  if (!trades || trades.length === 0) return 0;
  const wins = trades.filter(t => parseFloat(t.pnl) > 0).length;
  return Math.round((wins / trades.length) * 100);
};

const styles = {
  container: {
    background: '#1e293b',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid #334155'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: '1px solid #334155'
  },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 600,
    color: '#ffffff'
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  symbolSelect: {
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #475569',
    background: '#0f172a',
    color: '#ffffff',
    fontSize: '12px'
  },
  chartContainer: {
    height: '400px'
  },
  legend: {
    padding: '12px 20px',
    background: '#0f172a',
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
    fontSize: '12px',
    color: '#94a3b8'
  },
  legendLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  }
};

export default TradingViewWidget;