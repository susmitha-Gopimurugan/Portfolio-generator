import React, { useState, useRef, useEffect } from 'react';
import './MonthYearPicker.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function MonthYearPicker({ value, onChange, placeholder = 'Select date', minYear = 1990, maxYear = new Date().getFullYear() + 2, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('months'); // 'months' | 'years'
  const [year, setYear] = useState(() => {
    if (value) { const p = parseValue(value); return p.year || new Date().getFullYear(); }
    return new Date().getFullYear();
  });
  const ref = useRef();

  // Parse "Jun 2023" or "2023" format
  function parseValue(v) {
    if (!v) return {};
    const parts = v.trim().split(/\s+/);
    if (parts.length === 2) {
      const mi = MONTHS.findIndex(m => m.toLowerCase() === parts[0].toLowerCase().slice(0,3));
      return { month: mi >= 0 ? mi : null, year: parseInt(parts[1]) || null };
    }
    const y = parseInt(v);
    return { month: null, year: isNaN(y) ? null : y };
  }

  const parsed = parseValue(value);

  const select = (month, selectedYear) => {
    onChange(`${MONTHS[month]} ${selectedYear}`);
    setOpen(false);
    setView('months');
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const years = [];
  for (let y = maxYear; y >= minYear; y--) years.push(y);

  const displayValue = value && value !== 'Present' ? value : '';

  return (
    <div className="myp-wrap" ref={ref}>
      <button
        type="button"
        className={`myp-trigger ${open ? 'open' : ''} ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setOpen(o => !o)}
        disabled={disabled}
      >
        <span className="myp-cal-icon">📅</span>
        <span className={displayValue ? 'myp-value' : 'myp-placeholder'}>{displayValue || placeholder}</span>
        <span className="myp-chevron">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="myp-dropdown">
          <div className="myp-header">
            <button type="button" className="myp-nav" onClick={() => setYear(y => Math.max(minYear, y-1))}>‹</button>
            <button type="button" className="myp-year-btn" onClick={() => setView(v => v==='months'?'years':'months')}>
              {year} {view==='months' ? '▼' : '▲'}
            </button>
            <button type="button" className="myp-nav" onClick={() => setYear(y => Math.min(maxYear, y+1))}>›</button>
          </div>

          {view === 'months' ? (
            <div className="myp-months">
              {MONTHS.map((m, i) => (
                <button
                  key={m} type="button"
                  className={`myp-month ${parsed.month === i && parsed.year === year ? 'selected' : ''}`}
                  onClick={() => select(i, year)}
                >
                  {m}
                </button>
              ))}
            </div>
          ) : (
            <div className="myp-years">
              {years.map(y => (
                <button
                  key={y} type="button"
                  className={`myp-yr ${parsed.year === y ? 'selected' : ''}`}
                  onClick={() => { setYear(y); setView('months'); }}
                >
                  {y}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
