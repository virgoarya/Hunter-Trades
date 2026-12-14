import React, { useState } from 'react';

const StrategyWidget = ({ strategies = [], onCreate, onDelete }) => {
  const [showForm, setShowForm] = useState(false);
  const [newStrategy, setNewStrategy] = useState({ name: '', type: 'simple' });

  const handleCreate = () => {
    if (newStrategy.name.trim()) {
      onCreate({
        ...newStrategy,
        parameters: { riskPerTrade: 1.0, takeProfit: 1.5, stopLoss: 0.5 }
      });
      setNewStrategy({ name: '', type: 'simple' });
      setShowForm(false);
    }
  };

  return (
    <div style={styles.widget}>
      <div style={styles.header}>
        <h3>Strategies</h3>
        <button onClick={() => setShowForm(true)} style={styles.addButton}>
          +
        </button>
      </div>

      {showForm && (
        <div style={styles.form}>
          <input
            type="text"
            placeholder="Strategy name"
            value={newStrategy.name}
            onChange={e => setNewStrategy({ ...newStrategy, name: e.target.value })}
            style={styles.nameInput}
            placeholder="My strategy"
          />
          <div style={styles.actions}>
            <button onClick={handleCreate} style={styles.saveBtn}>Save</button>
            <button onClick={() => setShowForm(false)} style={styles.cancelBtn}>Cancel</button>
          </div>
        </div>
      )}

      <div style={styles.list}>
        {strategies.map(strategy => (
          <div key={strategy.id} style={styles.item}>
            <div style={styles.info}>
              <strong>{strategy.name}</strong>
              <span style={styles.type}>{strategy.type.replace('_', ' ').toUpperCase()}</span>
            </div>
            <button
              onClick={() => onDelete(strategy.id)}
              style={styles.deleteBtn}
            >
              ×
            </button>
          </div>
        ))}

        {strategies.length === 0 && !showForm && (
          <div style={styles.empty}>
            <p>No strategies yet</p>
            <button onClick={() => setShowForm(true)} style={styles.createBtn}>
              Create Strategy
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  widget: {
    background: 'var(--color-surface-2)',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid var(--color-border)'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  addButton: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    border: 'none',
    background: 'var(--color-violet)',
    color: 'white',
    cursor: 'pointer',
    fontSize: '18px',
    lineHeight: 1
  },
  form: {
    padding: '12px 0',
    borderBottom: '1px solid var(--color-border)',
    marginBottom: '12px'
  },
  nameInput: {
    width: '100%',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-3)',
    color: 'var(--color-text)',
    fontSize: '14px',
    marginBottom: '12px'
  },
  actions: {
    display: 'flex',
    gap: '8px'
  },
  saveBtn: {
    padding: '6px 12px',
    borderRadius: '6px',
    border: 'none',
    background: 'var(--color-success)',
    color: 'white',
    cursor: 'pointer',
    fontSize: '12px'
  },
  cancelBtn: {
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid var(--color-border)',
    background: 'transparent',
    color: 'var(--color-text)',
    cursor: 'pointer',
    fontSize: '12px'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    background: 'var(--color-surface-3)',
    borderRadius: '8px',
    border: '1px solid var(--color-border)'
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  type: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase'
  },
  deleteBtn: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    border: 'none',
    background: 'var(--color-danger)',
    color: 'white',
    cursor: 'pointer',
    fontSize: '16px',
    lineHeight: 1
  },
  empty: {
    padding: '20px',
    textAlign: 'center',
    color: 'var(--color-text-muted)'
  },
  createBtn: {
    marginTop: '8px',
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    background: 'var(--color-accent-soft)',
    color: 'var(--color-accent-strong)',
    cursor: 'pointer',
    fontSize: '12px'
  }
};

export default StrategyWidget;