import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import './ThemeForm.css';

const FONTS = ['DM Sans', 'Syne', 'Inter', 'Poppins', 'Roboto Mono', 'Playfair Display'];
const PRESETS = [
  { name: 'Indigo', primary: '#6366f1', accent: '#f59e0b' },
  { name: 'Emerald', primary: '#10b981', accent: '#6366f1' },
  { name: 'Rose', primary: '#f43f5e', accent: '#f59e0b' },
  { name: 'Cyan', primary: '#06b6d4', accent: '#a855f7' },
  { name: 'Amber', primary: '#f59e0b', accent: '#6366f1' },
  { name: 'Violet', primary: '#8b5cf6', accent: '#ec4899' },
];

export default function ThemeForm() {
  const { portfolio, updateSection } = usePortfolio();
  const theme = portfolio.theme || {};

  const update = (key, val) => updateSection('theme', { ...theme, [key]: val });

  return (
    <div className="theme-form">
      <div className="theme-section">
        <h4 className="theme-section-title">🎨 Color Presets</h4>
        <div className="color-presets">
          {PRESETS.map(p => (
            <button
              key={p.name}
              className={`preset-btn ${theme.primaryColor === p.primary ? 'active' : ''}`}
              onClick={() => { update('primaryColor', p.primary); update('accentColor', p.accent); }}
              style={{ '--p': p.primary, '--a': p.accent }}
            >
              <div className="preset-swatch">
                <div className="swatch-p" style={{ background: p.primary }} />
                <div className="swatch-a" style={{ background: p.accent }} />
              </div>
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="theme-section">
        <h4 className="theme-section-title">🖌 Custom Colors</h4>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Primary Color</label>
            <div className="color-input-row">
              <input type="color" className="color-swatch-input" value={theme.primaryColor || '#6366f1'} onChange={e => update('primaryColor', e.target.value)} />
              <input className="form-input" value={theme.primaryColor || '#6366f1'} onChange={e => update('primaryColor', e.target.value)} placeholder="#6366f1" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Accent Color</label>
            <div className="color-input-row">
              <input type="color" className="color-swatch-input" value={theme.accentColor || '#f59e0b'} onChange={e => update('accentColor', e.target.value)} />
              <input className="form-input" value={theme.accentColor || '#f59e0b'} onChange={e => update('accentColor', e.target.value)} placeholder="#f59e0b" />
            </div>
          </div>
        </div>
      </div>

      <div className="theme-section">
        <h4 className="theme-section-title">🔤 Typography</h4>
        <div className="font-grid">
          {FONTS.map(f => (
            <button
              key={f}
              className={`font-btn ${theme.font === f ? 'active' : ''}`}
              style={{ fontFamily: f }}
              onClick={() => update('font', f)}
            >
              {f}
              <span>Aa Bb Cc</span>
            </button>
          ))}
        </div>
      </div>

      <div className="theme-section">
        <h4 className="theme-section-title">🌗 Theme Preview</h4>
        <div className="theme-preview-card" style={{ '--tp': theme.primaryColor || '#6366f1', '--ta': theme.accentColor || '#f59e0b' }}>
          <div className="tp-nav-bar" style={{ background: theme.primaryColor }}>
            <div className="tp-dot" />
            <div className="tp-nav-text">Portfolio</div>
          </div>
          <div className="tp-body">
            <div className="tp-name" style={{ fontFamily: theme.font }}>
              {portfolio.personalInfo?.name || 'Your Name'}
            </div>
            <div className="tp-title" style={{ color: theme.primaryColor }}>
              {portfolio.personalInfo?.title || 'Professional Title'}
            </div>
            <div className="tp-skill-row">
              {(portfolio.skills?.slice(0, 3) || [{ name: 'React' }, { name: 'Node.js' }]).map((s, i) => (
                <span key={i} className="tp-skill" style={{ background: (theme.primaryColor || '#6366f1') + '22', border: `1px solid ${theme.primaryColor}55`, color: theme.primaryColor }}>
                  {s.name || s}
                </span>
              ))}
            </div>
            <div className="tp-btn" style={{ background: theme.accentColor }}>View Projects</div>
          </div>
        </div>
      </div>
    </div>
  );
}
