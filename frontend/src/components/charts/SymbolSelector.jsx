import React, { useState } from 'react';

const SymbolSelector = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const commonSymbols = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDCAD', 'AUDJPY',
    'EURGBP', 'EURJPY', 'GBPJPY', 'CADJPY', 'CHFJPY', 'EURCHF',
    'XAUUSD', 'XAGUSD', 'USDCAD', 'NZDUSD', 'AUDNZD'
  ];

  const filteredSymbols = commonSymbols.filter(s =>
    s.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.container}>
      <div style={styles.select}>
        <select
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(false);
          }}
          style={styles.selectInput}
        >
          {filteredSymbols.map(symbol => (
            <option key={symbol} value={symbol}>{symbol}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: 'relative'
  },
  select: {
    minWidth: '120px'
  },
  selectInput: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-2)',
    color: 'var(--color-text)',
    fontSize: '12px',
    cursor: 'pointer'
  }
};

export default SymbolSelector;