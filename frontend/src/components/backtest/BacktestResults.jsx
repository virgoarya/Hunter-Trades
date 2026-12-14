import React from 'react';

const BacktestResults = ({ results, onRefresh }) => {
  if (!results) {
    return (
      <div style={styles.empty}>
        <p>No backtest results yet. Run a backtest to see results.</p>
      </div>
    );
  }

  const {
    totalTrades,
    winningTrades,
    losingTrades,
    winRate,
    profitFactor,
    avgWin,
    avgLoss,
    totalPnl,
    maxDrawdown,
    sharpeRatio,
    trades
  } = results;

  const stats = [
    { label: 'Total Trades', value: totalTrades, color: 'var(--color-violet)' },
    { label: 'Win Rate', value: `${winRate}%`, color: 'var(--color-success)' },
    { label: 'Profit Factor', value: profitFactor.toFixed(2), color: 'var(--color-violet)' },
    { label: 'Net P&L', value: totalPnl > 0 ? `+${totalPnl.toFixed(2)}` : totalPnl.toFixed(2),
      color: totalPnl > 0 ? 'var(--color-success)' : 'var(--color-danger)' },
    { label: 'Avg Win', value: avgWin.toFixed(2), color: 'var(--color-success)' },
    { label: 'Avg Loss', value: `${avgLoss.toFixed(2)}`, color: 'var(--color-danger)' },
    { label: 'Max Drawdown', value: `${maxDrawdown.toFixed(2)}%`, color: 'var(--color-warning)' },
    { label: 'Sharpe Ratio', value: sharpeRatio.toFixed(2), color: 'var(--color-violet)' }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3>Backtest Results</h3>
        {onRefresh && (
          <button onClick={onRefresh} style={styles.refreshBtn}>Refresh</button>
        )}
      </div>

      <div style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div key={index} style={styles.statCard}>
            <div style={{...styles.statValue, color: stat.color}}>{stat.value}</div>
            <div style={styles.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>

      {trades && trades.length > 0 && (
        <div style={styles.tradesSection}>
          <h4>Trade History ({trades.length} trades)</h4>
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <div>#</div>
              <div>Symbol</div>
              <div>Position</div>
              <div>PnL</div>
              <div>Date</div>
            </div>
            <div style={styles.tableBody}>
              {trades.slice(0, 20).map((trade, index) => (
                <div key={trade.id || index} style={styles.tableRow}>
                  <div>{index + 1}</div>
                  <div>{trade.symbol}</div>
                  <div>{trade.position}</div>
                  <div style={{color: trade.pnl > 0 ? 'var(--color-success)' : 'var(--color-danger)'}}>
                    {trade.pnl > 0 ? '+' : ''}{trade.pnl.toFixed(2)}
                  </div>
                  <div>{new Date(trade.exit_time).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  empty: {
    padding: '40px',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    background: 'var(--color-surface-2)',
    borderRadius: '12px'
  },
  container: {
    background: 'var(--color-surface-2)',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid var(--color-border)'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  refreshBtn: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'transparent',
    color: 'var(--color-text)',
    cursor: 'pointer',
    fontSize: '12px'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '12px',
    marginBottom: '24px'
  },
  statCard: {
    background: 'var(--color-surface-3)',
    padding: '16px',
    borderRadius: '12px',
    textAlign: 'center',
    border: '1px solid var(--color-border)'
  },
  statValue: {
    fontSize: '20px',
    fontWeight: 700,
    marginBottom: '4px'
  },
  statLabel: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase'
  },
  tradesSection: {
    marginTop: '24px'
  },
  table: {
    overflowX: 'auto'
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '40px 100px 100px 100px 120px',
    padding: '12px 16px',
    background: 'var(--color-surface-deep)',
    borderRadius: '8px',
    marginBottom: '8px',
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textAlign: 'left'
  },
  tableBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '40px 100px 100px 100px 120px',
    padding: '10px 12px',
    background: 'var(--color-surface-3)',
    borderRadius: '6px',
    fontSize: '12px',
    alignItems: 'center',
    gap: '8px'
  }
};

export default BacktestResults;