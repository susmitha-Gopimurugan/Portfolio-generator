import React from 'react';
import './ProgressTracker.css';

export default function ProgressTracker({ portfolio, currentStep, onGoto }) {
  const checks = [
    { label:'Photo', done: !!portfolio.personalInfo?.avatar, step:1 },
    { label:'Name & Title', done: !!(portfolio.personalInfo?.name && portfolio.personalInfo?.title), step:1 },
    { label:'Bio 50+ words', done: (portfolio.bio||'').split(/\s+/).filter(Boolean).length >= 50, step:2 },
    { label:'5+ Skills', done: (portfolio.skills||[]).length >= 5, step:3 },
    { label:'2+ Projects', done: (portfolio.projects||[]).length >= 2, step:4 },
    { label:'Experience', done: (portfolio.experience||[]).length >= 1, step:5 },
    { label:'Education', done: (portfolio.education||[]).length >= 1, step:6 },
    { label:'LinkedIn', done: !!portfolio.personalInfo?.linkedin, step:1 },
    { label:'GitHub', done: !!portfolio.personalInfo?.github, step:1 },
  ];

  const done = checks.filter(c => c.done).length;
  const pct  = Math.round((done / checks.length) * 100);

  return (
    <div className="pt-wrap">
      <div className="pt-header">
        <span className="pt-title">Profile Completeness</span>
        <span className="pt-pct" style={{ color: pct >= 80 ? '#10b981' : pct >= 50 ? '#6366f1' : '#f59e0b' }}>{pct}%</span>
      </div>
      <div className="pt-bar">
        <div className="pt-fill" style={{ width: pct + '%', background: pct >= 80 ? '#10b981' : pct >= 50 ? '#6366f1' : '#f59e0b' }}/>
      </div>
      <div className="pt-checks">
        {checks.map((c, i) => (
          <div key={i} className={`pt-check ${c.done ? 'done' : ''}`} onClick={() => !c.done && onGoto && onGoto(c.step)} title={c.done ? 'Complete!' : `Click to go to step ${c.step+1}`}>
            <span className="pt-check-icon">{c.done ? '✓' : '○'}</span>
            <span className="pt-check-label">{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
