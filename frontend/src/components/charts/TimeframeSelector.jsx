import React from 'react';

const TimeframeSelector = ({ value, onChange }) => {
  const timeframes = [
    { label: '1m', value: '1m' },
    { label: '5m', value: '5m' },
    { label: '15m', value: '15m' },
    { label: '30m', value: '30m' },
    { label: '1H', value: '1H' },
    { label: '4H', value: '4H' },
    { label: '1D', value: '1D' },
    { label: '1W', value: '1W' },
    { label: '1M', value: '1M' }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.select}>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={styles.selectInput}
        >
          {timeframes.map(tf => (
            <option key={tf.value} value={tf.value}>{tf.label}</option>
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
    minWidth: '80px'
  },
  selectInput: {
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-2)',
    color: 'var(--color-text)',
    fontSize: '12px',
    cursor: 'pointer'
  }
};

export default TimeframeSelector;