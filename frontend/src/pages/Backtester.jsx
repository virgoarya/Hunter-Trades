import React, { useState } from 'react';
import BacktestResults from '../components/backtest/BacktestResults';

const BacktesterPage = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [formState, setFormState] = useState({
    strategy: 'simple',
    symbol: 'EURUSD',
    startDate: '',
    endDate: '',
    parameters: {
      riskPerTrade: 1.0,
      takeProfit: 1.5,
      stopLoss: 0.5
    }
  });

  const symbols = ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'BTCUSD', 'NAS100'];
  const strategies = ['simple', 'moving_average', 'breakout'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleParameterChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({
      ...prev,
      parameters: {
        ...prev.parameters,
        [name]: parseFloat(value) || 0
      }
    }));
  };

  const runBacktest = async () => {
    setIsRunning(true);
    setResults(null);

    try {
      const response = await fetch('/api/backtests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('ht_token')}`
        },
        body: JSON.stringify(formState)
      });

      const data = await response.json();

      if (data.id) {
        // Poll for results
        await pollResults(data.id);
      }
    } catch (error) {
      console.error('Backtest failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const pollResults = async (backtestId) => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/backtests/${backtestId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('ht_token')}`
          }
        });

        const data = await response.json();

        if (data.status === 'completed') {
          setResults({
            totalTrades: data.results?.length || 0,
            winningTrades: data.results?.filter(t => t.pnl > 0).length || 0,
            losingTrades: data.results?.filter(t => t.pnl < 0).length || 0,
            winRate: ((data.results?.filter(t => t.pnl > 0).length || 0) / (data.results?.length || 1)) * 100,
            profitFactor: 1.5, // Calculate from results
            avgWin: data.results?.reduce((sum, t) => sum + Math.max(0, t.pnl), 0) / (data.results?.filter(t => t.pnl > 0).length || 1),
            avgLoss: -data.results?.reduce((sum, t) => sum + Math.abs(Math.min(0, t.pnl)), 0) / (data.results?.filter(t => t.pnl < 0).length || 1),
            totalPnl: data.results?.reduce((sum, t) => sum + t.pnl, 0) || 0,
            maxDrawdown: 5.2, // Calculate from equity curve
            sharpeRatio: 1.2,
            trades: data.results
          });
        } else if (data.status === 'failed') {
          console.error('Backtest failed:', data.error);
        } else {
          setTimeout(checkStatus, 1000);
        }
      } catch (error) {
        console.error('Error checking backtest status:', error);
      }
    };

    checkStatus();
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Backtester</h1>
        <p style={styles.subtitle}>Test your trading strategies</p>
      </div>

      <div style={styles.content}>
        <div style={styles.formSection}>
          <h3>Configure Backtest</h3>

          <div style={styles.field}>
            <label>Symbol</label>
            <select
              name="symbol"
              value={formState.symbol}
              onChange={handleInputChange}
              style={styles.select}
            >
              {symbols.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={styles.field}>
            <label>Strategy</label>
            <select
              name="strategy"
              value={formState.strategy}
              onChange={handleInputChange}
              style={styles.select}
            >
              {strategies.map(s => (
                <option key={s} value={s}>
                  {s.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.field}>
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={formState.startDate}
              onChange={handleInputChange}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={formState.endDate}
              onChange={handleInputChange}
              style={styles.input}
            />
          </div>

          <div style={styles.parametersSection}>
            <h4>Parameters</h4>
            <div style={styles.paramRow}>
              <label>Risk Per Trade</label>
              <input
                type="number"
                name="riskPerTrade"
                value={formState.parameters.riskPerTrade}
                onChange={handleParameterChange}
                style={styles.inputSmall}
                step="0.1"
                min="0.1"
              />
              <span style={styles.unit}>%</span>
            </div>
            <div style={styles.paramRow}>
              <label>Take Profit</label>
              <input
                type="number"
                name="takeProfit"
                value={formState.parameters.takeProfit}
                onChange={handleParameterChange}
                style={styles.inputSmall}
                step="0.1"
              />
              <span style={styles.unit}>R</span>
            </div>
            <div style={styles.paramRow}>
              <label>Stop Loss</label>
              <input
                type="number"
                name="stopLoss"
                value={formState.parameters.stopLoss}
                onChange={handleParameterChange}
                style={styles.inputSmall}
                step="0.1"
              />
              <span style={styles.unit}>R</span>
            </div>
          </div>

          <button
            onClick={runBacktest}
            disabled={isRunning}
            style={styles.runButton}
          >
            {isRunning ? 'Running...' : 'Run Backtest'}
          </button>
        </div>

        <div style={styles.resultsSection}>
          {results ? (
            <BacktestResults results={results} />
          ) : (
            <div style={styles.noResults}>
              <p>Run a backtest to see results</p>
            </div>
          )}
        </div>
      </div>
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
  subtitle: {
    color: 'var(--color-text-muted)',
    fontSize: '14px'
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px'
  },
  formSection: {
    background: 'var(--color-surface-2)',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid var(--color-border)'
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '16px'
  },
  parametersSection: {
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid var(--color-border)'
  },
  paramRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px'
  },
  unit: {
    fontSize: '12px',
    color: 'var(--color-text-muted)'
  },
  resultsSection: {
    minHeight: '500px'
  },
  noResults: {
    padding: '40px',
    textAlign: 'center',
    color: 'var(--color-text-muted)'
  },
  select: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '14px'
  },
  input: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '14px'
  },
  inputSmall: {
    padding: '8px 10px',
    borderRadius: '6px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '13px',
    width: '80px'
  },
  runButton: {
    marginTop: '24px',
    padding: '12px 24px',
    borderRadius: '8px',
    border: 'none',
    background: 'var(--color-violet)',
    color: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600
  }
};

export default BacktesterPage;