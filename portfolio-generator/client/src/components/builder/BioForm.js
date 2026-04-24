import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';
import { aiAPI } from '../../utils/api';
import './BioForm.css';

const TONES = [
  { id: 'professional', label: '💼 Professional', desc: 'Formal, polished, corporate-ready', color: '#6366f1' },
  { id: 'creative',     label: '🎨 Creative',     desc: 'Expressive, memorable, unique',    color: '#ec4899' },
  { id: 'casual',       label: '😊 Casual',       desc: 'Friendly, warm, approachable',     color: '#10b981' },
  { id: 'technical',    label: '⚙️ Technical',    desc: 'Skills-focused, precise, concise', color: '#f59e0b' },
];

export default function BioForm() {
  const { portfolio, updateSection } = usePortfolio();
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState('professional');
  const [generatedVersions, setGeneratedVersions] = useState([]);
  const [showVersions, setShowVersions] = useState(false);

  const bio = portfolio.bio || '';
  const wordCount = bio.trim().split(/\s+/).filter(Boolean).length;
  const charCount = bio.length;

  /* Generate bio with all 4 tones at once for comparison */
  const generateAll = async () => {
    const { personalInfo, skills, experience } = portfolio;
    if (!personalInfo?.name) return toast.error('Fill in your name first (Step 2 → Personal Info)');
    setLoading(true);
    try {
      const versions = await Promise.all(
        TONES.map(t => aiAPI.generateBio({ name: personalInfo.name, title: personalInfo.title, skills, experience, tone: t.id, location: personalInfo.location }).then(r => ({ tone: t.id, label: t.label, bio: r.bio })).catch(() => null))
      );
      const valid = versions.filter(Boolean);
      if (valid.length) {
        setGeneratedVersions(valid);
        setShowVersions(true);
        // Auto-apply the selected tone
        const match = valid.find(v => v.tone === tone) || valid[0];
        if (match) updateSection('bio', match.bio);
        toast.success(`✨ Generated ${valid.length} bio versions!`);
      }
    } catch (e) {
      toast.error('Bio generation failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const generateOne = async () => {
    const { personalInfo, skills, experience } = portfolio;
    if (!personalInfo?.name) return toast.error('Fill in your name first (Step 2)');
    setLoading(true);
    try {
      const res = await aiAPI.generateBio({ name: personalInfo.name, title: personalInfo.title, skills, experience, tone, location: personalInfo.location });
      updateSection('bio', res.bio);
      toast.success('✨ Bio generated!');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const quality = wordCount < 20 ? { label: 'Too short', color: '#ef4444' }
    : wordCount < 40 ? { label: 'Fair', color: '#f59e0b' }
    : wordCount < 70 ? { label: 'Good', color: '#6366f1' }
    : { label: 'Excellent', color: '#10b981' };

  return (
    <div className="bio-form">
      {/* AI Panel */}
      <div className="bio-ai-panel">
        <div className="bio-ai-header">
          <div className="ai-badge-large">🤖 AI Bio Generator</div>
          <p>Choose your tone and generate a professional, multi-paragraph About Me section with a single click</p>
        </div>

        <div className="tone-grid">
          {TONES.map(t => (
            <button key={t.id} className={`tone-card ${tone === t.id ? 'active' : ''}`} onClick={() => setTone(t.id)} style={{ '--tc': t.color }}>
              <span className="tone-label">{t.label}</span>
              <span className="tone-desc">{t.desc}</span>
              {tone === t.id && <div className="tone-check">✓</div>}
            </button>
          ))}
        </div>

        <div className="bio-gen-actions">
          <button className="btn btn-primary bio-gen-btn" onClick={generateOne} disabled={loading}>
            {loading ? <><span className="spinner" /> Generating…</> : '✨ Generate Bio'}
          </button>
          <button className="btn btn-ghost bio-gen-all-btn" onClick={generateAll} disabled={loading} title="Generate all 4 tones for comparison">
            🔄 Generate All Tones
          </button>
        </div>
      </div>

      {/* Version picker */}
      {showVersions && generatedVersions.length > 1 && (
        <div className="bio-versions">
          <div className="bio-versions-header">
            <h4>📋 All Generated Versions — click to use</h4>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowVersions(false)}>Hide</button>
          </div>
          {generatedVersions.map(v => (
            <div key={v.tone} className={`bio-version-card ${portfolio.bio === v.bio ? 'selected' : ''}`} onClick={() => { updateSection('bio', v.bio); toast.success('Bio applied!'); }}>
              <div className="bio-version-tone">{TONES.find(t => t.id === v.tone)?.label}</div>
              <p>{v.bio}</p>
              {portfolio.bio === v.bio && <div className="bio-version-active">✓ Active</div>}
            </div>
          ))}
        </div>
      )}

      <div className="bio-divider"><div /><span>Edit your bio</span><div /></div>

      {/* Manual editor */}
      <div className="form-group">
        <div className="bio-label-row">
          <label className="form-label">About Me</label>
          <div className="bio-meta">
            <span className="bio-quality" style={{ color: quality.color }}>{quality.label}</span>
            <span className="bio-count" style={{ color: wordCount < 40 ? '#f59e0b' : '#94a3b8' }}>{wordCount} words</span>
            <span className="bio-chars" style={{ color: charCount > 900 ? '#f59e0b' : '#64748b' }}>{charCount}/1000</span>
          </div>
        </div>

        <textarea
          className="form-textarea bio-textarea"
          placeholder="Write or generate your bio above. Aim for 50+ words for a great portfolio score."
          value={bio}
          onChange={e => updateSection('bio', e.target.value)}
          maxLength={1000}
          rows={8}
        />

        {/* Quality bar */}
        <div className="bio-quality-bar">
          <div className="bio-quality-fill" style={{ width: Math.min(100, (wordCount / 80) * 100) + '%', background: quality.color }} />
        </div>
        <div className="bio-tips">
          {wordCount < 20 && <span>💡 Tip: Write at least 20 words or click Generate Bio</span>}
          {wordCount >= 20 && wordCount < 40 && <span>👍 Getting better! Aim for 50+ words for maximum impact</span>}
          {wordCount >= 40 && <span>🎉 Great length! Your bio will make a strong impression</span>}
        </div>
      </div>
    </div>
  );
}
