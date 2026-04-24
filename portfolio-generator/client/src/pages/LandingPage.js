import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const features = [
  { icon: '🤖', title: 'AI Bio Generator', desc: 'Generate a compelling About Me in seconds using AI' },
  { icon: '🐙', title: 'GitHub Integration', desc: 'Auto-import your projects directly from GitHub' },
  { icon: '📊', title: 'Portfolio Score', desc: 'Get ATS score and actionable improvement tips' },
  { icon: '📱', title: 'QR Code Generator', desc: 'Shareable QR code for your portfolio link' },
  { icon: '🎨', title: '6 Stunning Templates', desc: 'Modern, minimal, neon, glassmorphism & more' },
  { icon: '⬇️', title: 'Download as ZIP', desc: 'Export your portfolio as a complete website' },
  { icon: '✨', title: 'Live Preview', desc: 'See changes in real-time as you edit' },
  { icon: '📄', title: 'Resume Parser', desc: 'Upload resume to auto-fill your portfolio' },
];

const templates = [
  { id: 'modern', name: 'Modern', color: '#6366f1', desc: 'Clean & Professional' },
  { id: 'neon', name: 'Neon', color: '#00ff88', desc: 'Cyberpunk Vibes' },
  { id: 'glass', name: 'Glass', color: '#60a5fa', desc: 'Glassmorphism' },
  { id: 'minimal', name: 'Minimal', color: '#e2e8f0', desc: 'Less is More' },
  { id: 'gradient', name: 'Gradient', color: '#f59e0b', desc: 'Bold & Vibrant' },
  { id: 'dark', name: 'Dark Pro', color: '#818cf8', desc: 'Developer Style' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const heroRef = useRef();

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroRef.current) return;
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      const x = (clientX / innerWidth - 0.5) * 30;
      const y = (clientY / innerHeight - 0.5) * 30;
      heroRef.current.style.setProperty('--mx', `${x}px`);
      heroRef.current.style.setProperty('--my', `${y}px`);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="landing">
      {/* NAV */}
      <nav className="landing-nav">
        <div className="nav-logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">PortfolioGen <span className="logo-ai">AI</span></span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#templates">Templates</a>
          <div className="nav-auth">
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/auth')}>Sign In</button>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/builder')}>
              Start Building →
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" ref={heroRef}>
        <div className="hero-bg">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
          <div className="grid-lines" />
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot" />
            AI-Powered Portfolio Builder
          </div>
          <h1 className="hero-title">
            Build Your <span className="gradient-text">Dream Portfolio</span><br />
            in Minutes, Not Days
          </h1>
          <p className="hero-subtitle">
            Create stunning, ATS-optimized portfolios with AI-generated content, 
            GitHub integration, live preview, and instant download.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-xl" onClick={() => navigate('/builder')}>
              🚀 Create Portfolio Free
            </button>
            <button className="btn btn-ghost btn-xl" onClick={() => navigate('/builder?demo=true')}>
              👁 View Demo
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>6</strong><span>Templates</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>AI</strong><span>Powered</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>100%</strong><span>Free</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>ZIP</strong><span>Export</span></div>
          </div>
        </div>

        {/* Floating UI card */}
        <div className="hero-card animate-float">
          <div className="hero-card-header">
            <div className="avatar-placeholder">JD</div>
            <div>
              <div className="hero-card-name">John Developer</div>
              <div className="hero-card-title">Full Stack Engineer</div>
            </div>
            <div className="score-badge">⭐ 92/100</div>
          </div>
          <div className="hero-card-skills">
            {['React', 'Node.js', 'MongoDB', 'TypeScript'].map(s => (
              <span key={s} className="skill-pill">{s}</span>
            ))}
          </div>
          <div className="hero-card-bar">
            <span>Portfolio Score</span>
            <div className="mini-bar"><div className="mini-bar-fill" style={{ width: '92%' }} /></div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="section-header">
            <span className="section-label">FEATURES</span>
            <h2>Everything You Need to Stand Out</h2>
            <p>Packed with powerful tools to create a portfolio that gets you hired</p>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div className="feature-card" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEMPLATES */}
      <section className="templates-section" id="templates">
        <div className="container">
          <div className="section-header">
            <span className="section-label">TEMPLATES</span>
            <h2>6 Stunning Portfolio Templates</h2>
            <p>Pick a template that matches your personality and profession</p>
          </div>
          <div className="templates-grid">
            {templates.map((t, i) => (
              <div
                key={t.id}
                className="template-card"
                onClick={() => navigate(`/builder?template=${t.id}`)}
                style={{ '--tc': t.color, animationDelay: `${i * 0.1}s` }}
              >
                <div className="template-preview">
                  <div className="tp-header" style={{ background: t.color }} />
                  <div className="tp-body">
                    <div className="tp-line long" />
                    <div className="tp-line medium" />
                    <div className="tp-chips">
                      {[1, 2, 3].map(n => <div key={n} className="tp-chip" style={{ background: t.color + '44' }} />)}
                    </div>
                    <div className="tp-cards">
                      {[1, 2].map(n => <div key={n} className="tp-card" />)}
                    </div>
                  </div>
                </div>
                <div className="template-info">
                  <h3>{t.name}</h3>
                  <p>{t.desc}</p>
                </div>
                <div className="template-overlay">
                  <button className="btn btn-primary btn-sm">Use Template →</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-orb" />
        <div className="container">
          <h2>Ready to Build Your Portfolio?</h2>
          <p>Join thousands of developers, designers, and students showcasing their work</p>
          <button className="btn btn-primary btn-xl" onClick={() => navigate('/builder')}>
            🚀 Start Building — It's Free
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-logo">
            <span>⚡</span> PortfolioGen AI
          </div>
          <p>Built with MERN Stack · AI-Powered · Open Source</p>
          <div className="footer-tech">
            {['MongoDB', 'Express.js', 'React.js', 'Node.js', 'OpenAI'].map(t => (
              <span key={t} className="tech-badge">{t}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
