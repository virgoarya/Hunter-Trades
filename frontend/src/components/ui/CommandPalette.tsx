import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '../../config/navigation';
import { Search, ChevronRight } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: Props) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredItems = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter(item => 
      item.label.toLowerCase().includes(q) || item.to.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        onClose?.();
      }
      if (e.key === 'Escape') onClose?.();
      
      if (isOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex(prev => (prev + 1) % filteredItems.length);
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
        }
        if (e.key === 'Enter' && filteredItems[selectedIndex]) {
          e.preventDefault();
          navigate(filteredItems[selectedIndex].to);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, filteredItems, selectedIndex, navigate]);

  if (!isOpen) return null;

  return (
    <div className="tw-command-palette-overlay" onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'start', justifyContent: 'center', paddingTop: '15vh'
    }}>
      <div className="tw-command-palette" onClick={e => e.stopPropagation()} style={{
        width: '600px', background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        borderRadius: '12px', boxShadow: 'var(--shadow-md)', overflow: 'hidden'
      }}>
        <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--color-border)' }}>
          <Search size={20} />
          <input 
            type="text" 
            placeholder="Search commands or pages..." 
            autoFocus 
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: 1, padding: '8px 0', background: 'transparent', border: 'none',
              color: 'var(--color-text)', outline: 'none', fontSize: '16px'
            }} 
          />
          <kbd style={{ background: 'var(--color-border)', borderRadius: '4px', padding: '2px 6px', fontSize: '11px' }}>ESC</kbd>
        </div>
        <div style={{ maxHeight: '400px', overflowY: 'auto', padding: '8px' }}>
          {filteredItems.map((item, index) => {
            const Icon = item.Icon;
            const active = index === selectedIndex;
            return (
              <button 
                key={item.to} 
                onClick={() => { navigate(item.to); onClose(); }} 
                onMouseEnter={() => setSelectedIndex(index)}
                style={{ 
                  width: '100%', padding: '12px', background: active ? 'rgba(59, 130, 246, 0.1)' : 'none', 
                  border: 'none', color: active ? 'var(--color-primary)' : 'var(--color-text)', 
                  textAlign: 'left', cursor: 'pointer', borderRadius: '8px',
                  display: 'flex', alignItems: 'center', gap: '12px', transition: 'var(--transition)'
                }}
              >
                {Icon && <Icon size={18} />}
                <span style={{ flex: 1, fontWeight: active ? 600 : 400 }}>{item.label}</span>
                <ChevronRight size={14} style={{ opacity: active ? 1 : 0 }} />
              </button>
            );
          })}
          {filteredItems.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              No results found for "{query}"
            </div>
          )}
        </div>
        <div style={{ padding: '12px 16px', background: 'var(--color-background)', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
          <span><kbd style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '4px', padding: '1px 4px' }}>↵</kbd> Select</span>
          <span><kbd style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '4px', padding: '1px 4px' }}>↑↓</kbd> Navigate</span>
        </div>
      </div>
    </div>
  );
}