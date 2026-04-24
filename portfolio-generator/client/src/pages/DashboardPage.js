import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, isGuest, logout } = useAuth();
  const displayName = user?.name || user?.username || 'Developer';

  const handleLogout = () => { logout(); navigate('/auth'); };

  return (
    <div className="dash-page">
      {/* Header */}
      <header className="dash-header">
        <div className="dash-logo">
          <span className="dash-logo-icon">⚡</span>
          <span className="dash-logo-text">PortfolioGen <span>AI</span></span>
        </div>
        <div className="dash-header-right">
          {isGuest
            ? <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth')}>🔐 Create Account</button>
            : <div className="dash-user">
                <div className="dash-avatar">{displayName[0].toUpperCase()}</div>
                <span className="dash-user-name">{displayName}</span>
              </div>
          }
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Sign Out</button>
        </div>
      </header>

      {/* Hero greeting */}
      <div className="dash-hero">
        <div className="dash-hero-orb dash-orb-1"/>
        <div className="dash-hero-orb dash-orb-2"/>
        <div className="dash-hero-content">
          <h1>Welcome{!isGuest ? `, ${displayName}` : ''} 👋</h1>
          <p>What would you like to do today?</p>
        </div>
      </div>

      {/* Two big feature cards */}
      <div className="dash-cards">

        {/* Card 1 — Portfolio Builder */}
        <div className="dash-card dash-card-builder" onClick={() => navigate('/builder')}>
          <div className="dash-card-icon">🎨</div>
          <div className="dash-card-body">
            <h2>Portfolio Builder</h2>
            <p>Create, edit and preview your portfolio with 20 animated templates, AI bio generation, GitHub import and resume parsing.</p>
            <ul className="dash-feature-list">
              <li>✦ 20 stunning templates</li>
              <li>✦ AI bio + interview tips</li>
              <li>✦ Resume auto-fill</li>
              <li>✦ Download ZIP or share QR</li>
            </ul>
          </div>
          <button className="dash-card-btn">Start Building →</button>
        </div>

        {/* Card 2 — Job Match Analyser */}
        <div className="dash-card dash-card-jobmatch" onClick={() => navigate('/job-match')}>
          <div className="dash-card-icon">🎯</div>
          <div className="dash-card-body">
            <h2>Job Description Matcher</h2>
            <p>Upload your portfolio HTML file and paste any job description. Instantly see your keyword match score and exactly what's missing.</p>
            <ul className="dash-feature-list">
              <li>✦ Upload portfolio HTML file</li>
              <li>✦ Paste any job description</li>
              <li>✦ See match % + missing skills</li>
              <li>✦ Get AI improvement tips</li>
            </ul>
          </div>
          <button className="dash-card-btn dash-card-btn-orange">Analyse My Match →</button>
        </div>
      </div>

      {/* Quick stats row */}
      <div className="dash-quick-row">
        {[
          { icon:'🎨', label:'Templates Available', val:'20' },
          { icon:'🤖', label:'AI Features', val:'5+' },
          { icon:'📄', label:'Resume Sections Parsed', val:'6' },
          { icon:'⚡', label:'Export Options', val:'ZIP · PDF · QR' },
        ].map((s,i) => (
          <div key={i} className="dash-quick-card">
            <span className="dash-quick-icon">{s.icon}</span>
            <strong>{s.val}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
