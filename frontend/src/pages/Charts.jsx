import React, { useEffect, useState } from 'react';
import ChartWidget from '../components/charts/ChartWidget';
import SymbolSelector from '../components/charts/SymbolSelector';
import TimeframeSelector from '../components/charts/TimeframeSelector';
import { api } from '../utils/api';

const ChartsPage = () => {
  const [symbol, setSymbol] = useState('EURUSD');
  const [timeframe, setTimeframe] = useState('1D');
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadChartData();
  }, [symbol, timeframe]);

  const loadChartData = async () => {
    setIsLoading(true);
    try {
      const data = await api.fetchChartData(symbol, timeframe);
      setChartData(data);
    } catch (error) {
      console.error('Failed to load chart data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Charts</h1>
        <div style={styles.controls}>
          <SymbolSelector value={symbol} onChange={setSymbol} />
          <TimeframeSelector value={timeframe} onChange={setTimeframe} />
        </div>
      </div>

      {isLoading ? (
        <div style={styles.loading}>Loading chart data...</div>
      ) : (
        <ChartWidget
          data={chartData}
          symbol={symbol}
          timeframe={timeframe}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '24px',
    background: 'var(--color-surface)',
    minHeight: '100vh'
  },
  header: {
    marginBottom: '24px'
  },
  controls: {
    display: 'flex',
    gap: '12px',
    marginTop: '12px'
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    color: 'var(--color-text-muted)'
  }
};

export default ChartsPage;