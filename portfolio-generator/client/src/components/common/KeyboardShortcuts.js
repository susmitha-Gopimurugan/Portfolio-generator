import React, { useEffect } from 'react';
import './KeyboardShortcuts.css';

const SHORTCUTS = [
  { keys: ['Alt', '→'], action: 'Next step' },
  { keys: ['Alt', '←'], action: 'Previous step' },
  { keys: ['Alt', 'P'], action: 'Open Preview' },
  { keys: ['Alt', 'S'], action: 'Check Score' },
  { keys: ['Alt', 'H'], action: 'Open Help' },
  { keys: ['Ctrl', 'S'], action: 'Auto-save' },
  { keys: ['Esc'], action: 'Close modals' },
];

export default function KeyboardShortcuts({ onClose }) {
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div className="ks-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="ks-modal">
        <div className="ks-header">
          <h3>⌨️ Keyboard Shortcuts</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="ks-list">
          {SHORTCUTS.map((s, i) => (
            <div key={i} className="ks-item">
              <div className="ks-keys">
                {s.keys.map((k, j) => (
                  <React.Fragment key={k}>
                    <kbd className="ks-key">{k}</kbd>
                    {j < s.keys.length - 1 && <span className="ks-plus">+</span>}
                  </React.Fragment>
                ))}
              </div>
              <span className="ks-action">{s.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
