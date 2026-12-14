import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';

const ChartWidget = ({ data, symbol, timeframe, trades, journals, onChartReady }) => {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const [initialized, setInitialized] = useState(false);

  // Memoize data processing to prevent redundant calculations
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    return data.map(item => ({
      time: new Date(item.timestamp).getTime() / 1000,
      open: item.open,
      high: item.high,
      low: item.low,
      close: item.close,
    }));
  }, [data]);

  const tradeMarkers = useMemo(() => {
    if (!trades || trades.length === 0) return [];
    return trades.map(trade => ({
      time: new Date(trade.entry_time).getTime() / 1000,
      position: trade.position === 'LONG' ? 'aboveBar' : 'belowBar',
      color: trade.pnl >= 0 ? '#22c55e' : '#ef4444',
      shape: trade.pnl >= 0 ? 'arrow_up' : 'arrow_down',
      text: `${trade.pnl.toFixed(0)}`,
    }));
  }, [trades]);

  const journalMarkers = useMemo(() => {
    if (!journals || journals.length === 0) return [];
    return journals.map(journal => ({
      time: new Date(journal.entry_time).getTime() / 1000,
      position: 'afterBar',
      color: '#3b82f6',
      shape: 'circle',
      text: '📝',
    }));
  }, [journals]);

  useEffect(() => {
    let chart;
    let candleSeries;

    const initChart = async () => {
      if (!chartContainerRef.current || initialized) return;

      // Dynamic import of lightweight-charts
      const { createChart } = await import('lightweight-charts');

      chart = createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: 400,
        layout: {
          background: { color: '#0f172a' },
          textColor: '#cbd5e1',
        },
        grid: {
          vertLines: { color: '#1e293b' },
          horzLines: { color: '#1e293b' },
        },
        crossHair: {
          mode: 0,
        },
        rightPriceScale: {
          borderVisibility: {
            visible: false,
          },
        },
        timeScale: {
          borderVisibility: {
            visible: false,
          },
        },
      });

      candleSeries = chart.addCandlestickSeries({
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderDownColor: '#ef4444',
        borderUpColor: '#22c55e',
        wickDownColor: '#ef4444',
        wickUpColor: '#22c55e',
      });

      // Set candle data
      if (processedData.length > 0) {
        candleSeries.setData(processedData);
      }

      // Create separate series for trade markers
      const tradeMarkersSeries = chart.addLineSeries({
        color: '#22c55e',
        lineWidth: 0,
        priceLineVisible: false,
      });

      // Use standard setMarkers API for trade markers
      candleSeries.setMarkers(tradeMarkers);

      // Add journal markers to the same candle series
      if (journalMarkers.length > 0) {
        candleSeries.setMarkers([...tradeMarkers, ...journalMarkers]);
      } else if (tradeMarkers.length > 0) {
        candleSeries.setMarkers(tradeMarkers);
      }

      chartRef.current = chart;
      setInitialized(true);

      if (onChartReady) onChartReady(chart);

      return () => {
        if (chart) chart.remove();
      };
    };

    initChart();
  }, [processedData, tradeMarkers, journalMarkers, initialized, onChartReady]);

  // Handle resize
  useEffect(() => {
    if (!chartRef.current || !initialized) return;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [initialized]);

  if (!data || data.length === 0) {
    return (
      <div style={styles.empty}>
        <p>No data available for {symbol}</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.chartHeader}>
        <h3>{symbol}</h3>
        <span style={styles.timeframe}>{timeframe}</span>
      </div>
      <div ref={chartContainerRef} style={styles.chartContainer} />
    </div>
  );
};

const styles = {
  empty: {
    padding: '40px',
    textAlign: 'center',
    color: '#94a3b8',
    background: '#1e293b',
    borderRadius: '12px'
  },
  container: {
    background: '#1e293b',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid #334155'
  },
  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: '1px solid #334155',
    background: '#0f172a'
  },
  timeframe: {
    fontSize: '12px',
    color: '#94a3b8',
    background: '#1e293b',
    padding: '4px 8px',
    borderRadius: '8px'
  },
  chartContainer: {
    height: '400px',
    width: '100%',
  }
};

export default ChartWidget;