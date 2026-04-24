import React, { useState, useEffect, useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import './ScorePanel.css';

function calcScore(data) {
  let c = 0, a = 0, r = 0;
  const { personalInfo: pi, bio, skills, projects, experience, education } = data;
  if (pi?.name) c += 5; if (pi?.email) c += 5; if (pi?.title) c += 5;
  if (pi?.location) c += 3; if (bio?.length > 50) c += 8;
  if (skills?.length >= 5) c += 5; if (projects?.length >= 2) c += 7;
  if (experience?.length >= 1) c += 5; if (education?.length >= 1) c += 3;
  if (pi?.linkedin) a += 7; if (pi?.github) a += 5;
  if (skills?.length >= 8) a += 10; else if (skills?.length >= 5) a += 6;
  if (experience?.some(e => e.description?.length > 50)) a += 8;
  if (education?.length) a += 5;
  const words = bio ? bio.split(' ').filter(Boolean).length : 0;
  if (words >= 50) r += 10; else if (words >= 30) r += 6;
  if (projects?.every(p => p.description?.length > 30)) r += 8;
  if (projects?.every(p => p.techStack?.length > 0)) r += 7;
  return { total: Math.min(100, c + a + r), completeness: Math.min(40, c), ats: Math.min(35, a), readability: Math.min(25, r) };
}

const COLOR = s => s >= 80 ? '#2e7d32' : s >= 60 ? 'var(--orange)' : s >= 40 ? '#f57c00' : '#c62828';
const LABEL = s => s >= 80 ? 'Excellent 🎉' : s >= 60 ? 'Good 👍' : s >= 40 ? 'Average' : 'Needs Work';

function Suggestion({ level, msg }) {
  const icons = { error: '🔴', warning: '🟡', success: '🟢', info: 'ℹ️' };
  return (
    <div className={`suggestion-item ${level}`}>
      <span className="sug-icon">{icons[level]}</span>
      <span>{msg}</span>
    </div>
  );
}

export default function ScorePanel({ onClose }) {
  const { portfolio } = usePortfolio();
  const [score, setScore] = useState({ total: 0, completeness: 0, ats: 0, readability: 0 });
  const [suggestions, setSuggestions] = useState([]);
  const [animated, setAnimated] = useState(false);
  const [roast, setRoast] = useState('');
  const [loadingRoast, setLoadingRoast] = useState(false);
  const [showRoast, setShowRoast] = useState(false);
  const prevTotal = useRef(0);

  useEffect(() => {
    const s = calcScore(portfolio);
    setScore(s);
    setSuggestions(buildSuggestions(portfolio, s));
    setTimeout(() => setAnimated(true), 100);
    // Confetti if score jumped over 80
    if (s.total >= 80 && prevTotal.current < 80) fireConfetti();
    prevTotal.current = s.total;
  }, [portfolio]);

  const fireConfetti = () => {
    const colors = ['#6366f1','#f59e0b','#10b981','#ec4899','#60a5fa'];
    for (let i = 0; i < 60; i++) {
      const el = document.createElement('div');
      el.style.cssText = `position:fixed;top:-10px;left:${Math.random()*100}vw;width:${6+Math.random()*8}px;height:${6+Math.random()*8}px;background:${colors[Math.floor(Math.random()*colors.length)]};border-radius:${Math.random()>0.5?'50%':'2px'};z-index:9999;pointer-events:none;animation:confettiFall ${1.5+Math.random()*2}s ease-in forwards;animation-delay:${Math.random()*0.5}s`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }
  };

  const getRoast = async () => {
    setLoadingRoast(true);
    setShowRoast(true);
    const s = score.total;
    const name = portfolio.personalInfo?.name || 'Developer';
    const roasts = {
      low: [
        `${name}'s portfolio is so empty, even 404 pages have more content. Time to add something!`,
        `I've seen more impressive portfolios on a napkin. Let's fix this together, ${name}!`,
        `The portfolio currently scores ${s}/100. Your error handling is probably better than your portfolio score.`,
      ],
      mid: [
        `${s}/100? You're like a beta release — promising, but not production-ready yet!`,
        `${name}, your portfolio is the developer equivalent of "it works on my machine."`,
        `Almost there! Your portfolio has the energy of a loading spinner — going but not quite arrived.`,
      ],
      high: [
        `${s}/100! If portfolios were commits, this one would definitely get approved.`,
        `${name}'s portfolio: finally, a README that actually explains what you do!`,
        `${s}/100 — strong like your coffee and your git push --force skills.`,
      ],
    };
    const bucket = s < 40 ? 'low' : s < 75 ? 'mid' : 'high';
    const arr = roasts[bucket];
    await new Promise(r => setTimeout(r, 800));
    setRoast(arr[Math.floor(Math.random() * arr.length)]);
    setLoadingRoast(false);
  };

  const circ = 2 * Math.PI * 48;
  const offset = circ * (1 - score.total / 100);

  return (
    <div className="score-panel">
      <style>{`@keyframes confettiFall{to{transform:translateY(110vh) rotate(720deg);opacity:0}}`}</style>
      <div className="score-panel-header">
        <h3>📊 Portfolio Score</h3>
        {onClose && <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>}
      </div>

      {/* Circle */}
      <div className="score-circle-wrap">
        <svg viewBox="0 0 120 120" className="score-svg">
          <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8"/>
          <circle cx="60" cy="60" r="48" fill="none"
            stroke={COLOR(score.total)} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={animated ? offset : circ}
            style={{ transition:'stroke-dashoffset 1.3s cubic-bezier(.4,0,.2,1)', transform:'rotate(-90deg)', transformOrigin:'center' }}
          />
        </svg>
        <div className="score-inner">
          <div className="score-num" style={{ color: COLOR(score.total) }}>{score.total}</div>
          <div className="score-lbl" style={{ color: COLOR(score.total) }}>{LABEL(score.total)}</div>
        </div>
      </div>

      {/* Sub-scores */}
      <div className="sub-scores">
        {[['Completeness', score.completeness, 40], ['ATS Score', score.ats, 35], ['Readability', score.readability, 25]].map(([l, v, m]) => (
          <div key={l} className="sub-score">
            <div className="sub-score-row">
              <span>{l}</span><span style={{ color: COLOR((v/m)*100), fontWeight:700 }}>{v}/{m}</span>
            </div>
            <div className="score-bar">
              <div className="score-bar-fill" style={{ width: animated ? (v/m*100)+'%' : '0%', background: COLOR((v/m)*100), transition:'width 1s ease' }}/>
            </div>
          </div>
        ))}
      </div>


      {/* Portfolio stats */}
      <div className="stats-grid">
        {[
          [portfolio.skills?.length||0, 'Skills'],
          [portfolio.projects?.length||0, 'Projects'],
          [portfolio.experience?.length||0, 'Jobs'],
          [portfolio.education?.length||0, 'Degrees'],
        ].map(([v,l]) => (
          <div key={l} className="stat-box">
            <strong className="stat-box-val">{v}</strong>
            <span className="stat-box-label">{l}</span>
          </div>
        ))}
      </div>

      <div className="divider"/>

      {/* Suggestions */}
      <div className="suggestions">
        <h4 className="sug-title">💡 Improvements</h4>
        {suggestions.map((s, i) => <Suggestion key={i} {...s}/>)}
      </div>

      <div className="divider"/>

      {/* AI Roast */}
      <div className="roast-section">
        <button className="btn btn-ghost roast-btn" onClick={getRoast} disabled={loadingRoast}>
          {loadingRoast ? <><span className="spinner"/> Roasting…</> : '🔥 AI Portfolio Roast'}
        </button>
        <p className="roast-hint">Get brutally honest AI feedback</p>
        {showRoast && roast && (
          <div className="roast-box">
            <div className="roast-avatar">🤖</div>
            <p>{roast}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function buildSuggestions(data, score) {
  const s = [];
  const { personalInfo: pi, bio, skills, projects, experience, education } = data;
  if (!pi?.name) s.push({ level:'error', msg:'Add your full name' });
  if (!pi?.title) s.push({ level:'error', msg:'Add your professional title' });
  if (!pi?.email) s.push({ level:'error', msg:'Add your email address' });
  if (!bio || bio.split(' ').filter(Boolean).length < 30) s.push({ level:'warning', msg:'Write a bio with 30+ words' });
  if (!skills || skills.length < 5) s.push({ level:'warning', msg:`Add more skills (${skills?.length||0}/8 recommended)` });
  if (!projects || projects.length < 2) s.push({ level:'warning', msg:`Add more projects (${projects?.length||0}/3 recommended)` });
  if (!pi?.linkedin) s.push({ level:'warning', msg:'Add LinkedIn for +7 ATS points' });
  if (!pi?.github) s.push({ level:'info', msg:'Add your GitHub profile link' });
  if (!experience?.length) s.push({ level:'info', msg:'Add work experience or internships' });
  if (!education?.length) s.push({ level:'info', msg:'Add your education background' });
  if (score.total >= 80) s.unshift({ level:'success', msg:'Great portfolio! Almost perfect 🎉' });
  return s.slice(0, 7);
}
