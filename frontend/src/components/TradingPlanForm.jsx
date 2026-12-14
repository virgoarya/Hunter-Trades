import React, { useState } from 'react';

const TradingPlanForm = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    description: initialData.description || '',
    riskPerTrade: initialData.riskPerTrade || 1,
    maxDailyLoss: initialData.maxDailyLoss || 2,
    maxConcurrentTrades: initialData.maxConcurrentTrades || 3,
    instruments: initialData.instruments || [],
    rules: initialData.rules || []
  });

  const [activeInstrument, setActiveInstrument] = useState('EURUSD');
  const [ruleType, setRuleType] = useState('entry');
  const [ruleValue, setRuleValue] = useState('');

  const instrumentOptions = ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'BTCUSD', 'NAS100'];

  const handleInstrumentAdd = () => {
    if (!formData.instruments.includes(activeInstrument)) {
      setFormData(prev => ({
        ...prev,
        instruments: [...prev.instruments, activeInstrument]
      }));
    }
  };

  const handleInstrumentRemove = (instrument) => {
    setFormData(prev => ({
      ...prev,
      instruments: prev.instruments.filter(i => i !== instrument)
    }));
  };

  const handleRuleAdd = () => {
    if (ruleValue.trim()) {
      setFormData(prev => ({
        ...prev,
        rules: [...prev.rules, { type: ruleType, value: ruleValue.trim() }]
      }));
      setRuleValue('');
    }
  };

  const handleRuleRemove = (index) => {
    setFormData(prev => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.section}>
        <h3>Trading Plan Settings</h3>

        <div style={styles.field}>
          <label>Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            placeholder="My Trading Plan"
            style={styles.input}
          />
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

        <div style={styles.field}>
          <label>Risk Per Trade: {formData.riskPerTrade}%</label>
          <input
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={formData.riskPerTrade}
            onChange={e => setFormData({ ...formData, riskPerTrade: parseFloat(e.target.value) })}
            style={styles.range}
          />
        </div>

        <div style={styles.field}>
          <label>Max Daily Loss: {formData.maxDailyLoss}%</label>
          <input
            type="range"
            min="1"
            max="10"
            step="0.5"
            value={formData.maxDailyLoss}
            onChange={e => setFormData({ ...formData, maxDailyLoss: parseFloat(e.target.value) })}
            style={styles.range}
          />
        </div>

        <div style={styles.field}>
          <label>Max Concurrent Trades: {formData.maxConcurrentTrades}</label>
          <input
            type="range"
            min="1"
            max="10"
            value={formData.maxConcurrentTrades}
            onChange={e => setFormData({ ...formData, maxConcurrentTrades: parseInt(e.target.value) })}
            style={styles.range}
          />
        </div>
      </div>

      <div style={styles.section}>
        <h3>Instruments</h3>
        <div style={styles.instrumentControls}>
          <select
            value={activeInstrument}
            onChange={e => setActiveInstrument(e.target.value)}
            style={styles.select}
          >
            {instrumentOptions.map(inst => (
              <option key={inst} value={inst}>{inst}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleInstrumentAdd}
            style={styles.addButton}
          >
            Add
          </button>
        </div>

        <div style={styles.instrumentList}>
          {formData.instruments.map(inst => (
            <span key={inst} style={styles.instrumentTag}>
              {inst}
              <button
                type="button"
                onClick={() => handleInstrumentRemove(inst)}
                style={styles.removeTag}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div style={styles.section}>
        <h3>Rules</h3>
        <div style={styles.ruleControls}>
          <select
            value={ruleType}
            onChange={e => setRuleType(e.target.value)}
            style={styles.select}
          >
            <option value="entry">Entry Rules</option>
            <option value="exit">Exit Rules</option>
            <option value="risk">Risk Rules</option>
          </select>
          <input
            type="text"
            value={ruleValue}
            onChange={e => setRuleValue(e.target.value)}
            placeholder="e.g. 1:2 risk-reward"
            style={styles.ruleInput}
          />
          <button
            type="button"
            onClick={handleRuleAdd}
            style={styles.addButton}
          >
            Add Rule
          </button>
        </div>

        <div style={styles.rulesList}>
          {formData.rules.map((rule, index) => (
            <div key={index} style={styles.ruleItem}>
              <span style={styles.ruleLabel}>{rule.type}:</span>
              <span>{rule.value}</span>
              <button
                type="button"
                onClick={() => handleRuleRemove(index)}
                style={styles.removeRule}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <button type="submit" style={styles.submitButton}>Save Trading Plan</button>
    </form>
  );
};

const styles = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '16px'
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
  instrumentControls: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    marginBottom: '8px'
  },
  instrumentList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  instrumentTag: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    background: 'var(--color-accent-soft)',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    color: 'var(--color-accent-strong)'
  },
  removeTag: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    color: 'var(--color-text-dim)'
  },
  ruleControls: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    marginBottom: '8px'
  },
  rulesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  ruleItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'var(--color-surface-3)',
    padding: '8px 12px',
    borderRadius: '8px',
    fontSize: '12px'
  },
  ruleLabel: {
    fontWeight: 600,
    color: 'var(--color-text-muted)'
  },
  removeRule: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    marginLeft: 'auto',
    fontSize: '14px',
    color: 'var(--color-text-dim)'
  },
  input: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '12px'
  },
  textarea: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '12px',
    resize: 'vertical'
  },
  range: {
    width: '100%'
  },
  select: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '12px'
  },
  ruleInput: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '12px'
  },
  addButton: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-accent-soft)',
    color: 'var(--color-accent-strong)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 600
  },
  submitButton: {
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

export default TradingPlanForm;