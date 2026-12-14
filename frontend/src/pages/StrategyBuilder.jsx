import React, { useState } from 'react';

const StrategyForm = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    name: initialData.name || 'New Strategy',
    description: initialData.description || '',
    type: initialData.type || 'simple',
    parameters: initialData.parameters || {
      riskPerTrade: 1.0,
      takeProfit: 1.5,
      stopLoss: 0.5
    }
  });

  const strategyTypes = [
    { value: 'simple', label: 'Simple' },
    { value: 'moving_average', label: 'Moving Average Crossover' },
    { value: 'breakout', label: 'Breakout' },
    { value: 'rsi', label: 'RSI' },
    { value: 'macd', label: 'MACD' }
  ];

  const handleParameterChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      parameters: {
        ...prev.parameters,
        [name]: parseFloat(value) || 0
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.section}>
        <h3>Strategy Configuration</h3>

        <div style={styles.field}>
          <label>Strategy Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            placeholder="My Trading Strategy"
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label>Type</label>
          <select
            value={formData.type}
            onChange={e => setFormData({ ...formData, type: e.target.value })}
            style={styles.select}
          >
            {strategyTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>

        <div style={styles.field}>
          <label>Description</label>
          <textarea
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="Strategy description..."
            style={styles.textarea}
            rows={3}
          />
        </div>
      </div>

      <div style={styles.section}>
        <h3>Parameters</h3>

        <div style={styles.field}>
          <label>Risk Per Trade: {formData.parameters.riskPerTrade}%</label>
          <input
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={formData.parameters.riskPerTrade}
            onChange={handleParameterChange}
            name="riskPerTrade"
            style={styles.range}
          />
        </div>

        <div style={styles.field}>
          <label>Take Profit: {formData.parameters.takeProfit}R</label>
          <input
            type="range"
            min="1"
            max="5"
            step="0.5"
            value={formData.parameters.takeProfit}
            onChange={handleParameterChange}
            name="takeProfit"
            style={styles.range}
          />
        </div>

        <div style={styles.field}>
          <label>Stop Loss: {formData.parameters.stopLoss}R</label>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.5"
            value={formData.parameters.stopLoss}
            onChange={handleParameterChange}
            name="stopLoss"
            style={styles.range}
          />
        </div>
      </div>

      <button type="submit" style={styles.saveButton}>Save Strategy</button>
    </form>
  );
};

const styles = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  section: {
    background: 'var(--color-surface-2)',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid var(--color-border)'
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '12px'
  },
  input: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '14px'
  },
  textarea: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '14px',
    resize: 'vertical'
  },
  select: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '14px'
  },
  range: {
    width: '100%'
  },
  saveButton: {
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

export default StrategyForm;