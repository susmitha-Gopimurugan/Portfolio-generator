import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';
import StepNav from '../components/builder/StepNav';
import TemplateSelector from '../components/builder/TemplateSelector';
import PersonalInfoForm from '../components/builder/PersonalInfoForm';
import BioForm from '../components/builder/BioForm';
import SkillsForm from '../components/builder/SkillsForm';
import ProjectsForm from '../components/builder/ProjectsForm';
import ExperienceForm from '../components/builder/ExperienceForm';
import EducationForm from '../components/builder/EducationForm';
import ThemeForm from '../components/builder/ThemeForm';
import CertificationsForm from '../components/builder/CertificationsForm';
import InterviewTips from '../components/builder/InterviewTips';
import AnalyticsDashboard from '../components/builder/AnalyticsDashboard';
import JobMatcher from '../components/builder/JobMatcher';
import ScorePanel from '../components/builder/ScorePanel';
import ProgressTracker from '../components/builder/ProgressTracker';
import './BuilderPage.css';
import KeyboardShortcuts from '../components/common/KeyboardShortcuts';

const STEPS = [
  { id:0,  label:'Template',   icon:'🎨', desc:'Choose your style' },
  { id:1,  label:'Personal',   icon:'👤', desc:'Name, photo, links' },
  { id:2,  label:'Bio',        icon:'✍️', desc:'About you' },
  { id:3,  label:'Skills',     icon:'⚡', desc:'Technical skills' },
  { id:4,  label:'Projects',   icon:'🚀', desc:'Your work' },
  { id:5,  label:'Experience', icon:'💼', desc:'Jobs & internships' },
  { id:6,  label:'Education',  icon:'🎓', desc:'Degrees & courses' },
  { id:7,  label:'Certs',      icon:'🏅', desc:'Certifications' },
  { id:8,  label:'Theme',      icon:'🖌️', desc:'Colors & fonts' },
  { id:9,  label:'Analytics',  icon:'📊', desc:'Score & insights' },
];

export default function BuilderPage() {
  const { currentStep, setCurrentStep, portfolio, resetPortfolio } = usePortfolio();
  const { user, isLoggedIn, isGuest, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showScore, setShowScore] = useState(false);
  const [showMobileSteps, setShowMobileSteps] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [autoSaveMsg, setAutoSaveMsg] = useState('');

  useEffect(() => {
    const t = searchParams.get('template');
    if (t) setCurrentStep(0);
  }, [searchParams, setCurrentStep]);

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e) => {
      if (e.altKey) {
        if (e.key === 'ArrowRight') { e.preventDefault(); handleNext(); }
        if (e.key === 'ArrowLeft')  { e.preventDefault(); handlePrev(); }
        if (e.key === 'p' || e.key === 'P') { e.preventDefault(); navigate('/preview'); }
        if (e.key === 's' || e.key === 'S') { e.preventDefault(); setShowScore(s=>!s); }
        if (e.key === 'h' || e.key === 'H') { e.preventDefault(); navigate('/help'); }
        if (e.key === 'k' || e.key === 'K') { e.preventDefault(); setShowShortcuts(s=>!s); }
      }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [currentStep]);

  // Auto-save to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('portfoliogen_draft', JSON.stringify(portfolio));
      setAutoSaveMsg('✓ Saved');
      setTimeout(() => setAutoSaveMsg(''), 2000);
    }, 1500);
    return () => clearTimeout(timer);
  }, [portfolio]);

  useEffect(() => {
    if (!showMobileSteps) return;
    const h = (e) => { if (!e.target.closest('.mobile-steps-drawer') && !e.target.closest('.mobile-steps-btn')) setShowMobileSteps(false); };
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, [showMobileSteps]);

  const COMPONENTS = [TemplateSelector, PersonalInfoForm, BioForm, SkillsForm, ProjectsForm, ExperienceForm, EducationForm, CertificationsForm, ThemeForm, AnalyticsDashboard];
  const Component = COMPONENTS[currentStep] || TemplateSelector;

  const handleNext = () => { if (currentStep < STEPS.length-1) setCurrentStep(s=>s+1); else navigate('/preview'); };
  const handlePrev = () => { if (currentStep > 0) setCurrentStep(s=>s-1); };

  const handleLogout = () => { logout(); navigate('/auth'); };

  const completedSteps = STEPS.filter((_, i) => {
    const s = portfolio;
    if (i===1) return !!(s.personalInfo?.name && s.personalInfo?.email);
    if (i===2) return s.bio?.length > 30;
    if (i===3) return s.skills?.length > 0;
    if (i===4) return s.projects?.length > 0;
    if (i===5) return s.experience?.length > 0;
    if (i===6) return s.education?.length > 0;
    return true;
  }).length;

  return (
    <div className="builder-page">
      {/* Header */}
      <header className="builder-header">
        <div className="builder-logo">⚡ PortfolioGen <span className="ai-label">AI</span></div>

        <div className="builder-progress-bar-wrap">
          <div className="builder-progress-bar">
            <div className="builder-progress-fill" style={{ width:`${(completedSteps/STEPS.length)*100}%` }}/>
          </div>
          <span className="builder-progress-txt">{completedSteps}/{STEPS.length} sections</span>
        </div>

        <div className="builder-header-actions">
          {autoSaveMsg && <span className="autosave-msg">{autoSaveMsg}</span>}
          <button className="btn btn-ghost btn-sm" onClick={() => setShowShortcuts(s=>!s)} title="Keyboard Shortcuts (Alt+K)">⌨️</button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/job-match')} title="Job Description Matcher">🎯 Job Match</button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/help')}>❓ Help</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowScore(s=>!s)}>📊 Score</button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/preview')}>👁 Preview</button>

          {/* User menu */}
          <div className="user-menu-wrap">
            <button className="user-btn" onClick={()=>setShowUserMenu(s=>!s)}>
              {isLoggedIn ? (
                <><div className="user-avatar">{(user?.name||user?.username||'U')[0].toUpperCase()}</div><span className="user-name">{user?.name||user?.username}</span></>
              ) : (
                <><div className="user-avatar guest">👤</div><span className="user-name">Guest</span></>
              )}
              <span style={{fontSize:'.6rem',color:'#64748b'}}>▼</span>
            </button>
            {showUserMenu && (
              <div className="user-dropdown">
                {isGuest && <button className="user-dd-item primary" onClick={()=>{setShowUserMenu(false);navigate('/auth');}}>🔐 Create Account</button>}
                <button className="user-dd-item" onClick={()=>{navigate('/help');setShowUserMenu(false);}}>❓ Help & FAQ</button>
                <button className="user-dd-item" onClick={()=>{resetPortfolio&&resetPortfolio();setShowUserMenu(false);toast.success('Portfolio reset!');toast('Starting fresh 🔄',{icon:'✨'});}}>🔄 New Portfolio</button>
                <div className="user-dd-divider"/>
                <button className="user-dd-item danger" onClick={handleLogout}>🚪 {isGuest?'Exit Guest':'Sign Out'}</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="builder-layout">
        {/* Desktop Sidebar */}
        <aside className="builder-sidebar">
          <StepNav steps={STEPS} current={currentStep} onSelect={setCurrentStep} completed={completedSteps}/>
          <div className="sidebar-progress">
            <div className="progress-label">
              <span>Profile completion</span>
              <span style={{color:'#6366f1',fontWeight:700}}>{Math.round((completedSteps/STEPS.length)*100)}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{width:`${(completedSteps/STEPS.length)*100}%`}}/>
            </div>
          </div>
          <ProgressTracker portfolio={portfolio} currentStep={currentStep} onGoto={setCurrentStep}/>
        </aside>

        {/* Main */}
        <main className="builder-main">
          <div className="builder-step-content animate-fade-in" key={currentStep}>
            <div className="step-header">
              <div className="step-icon">{STEPS[currentStep].icon}</div>
              <div>
                <h2 className="step-title">{STEPS[currentStep].label}</h2>
                <p className="step-subtitle">Step {currentStep+1} of {STEPS.length} · {STEPS[currentStep].desc}</p>
              </div>
            </div>
            <Component />
          </div>

          <div className="builder-nav-btns">
            <button className="btn btn-ghost" onClick={handlePrev} disabled={currentStep===0}>← Previous</button>
            <div className="step-dots">
              {STEPS.map((_,i) => (
                <div key={i} className={`step-dot ${i===currentStep?'active':''} ${i<currentStep?'done':''}`} onClick={()=>setCurrentStep(i)}/>
              ))}
            </div>
            <button className="btn btn-primary" onClick={handleNext}>
              {currentStep===STEPS.length-1 ? '👁 Preview' : 'Next →'}
            </button>
          </div>
        </main>

        {showScore && <aside className="score-sidebar"><ScorePanel onClose={()=>setShowScore(false)}/></aside>}
      </div>

      {/* Mobile bottom bar */}
      <div className="mobile-nav-bar">
        <button className="btn btn-ghost btn-sm" onClick={handlePrev} disabled={currentStep===0}>←</button>
        <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
          <div style={{display:'flex',gap:4}}>
            {STEPS.map((_,i) => <div key={i} className={`step-dot ${i===currentStep?'active':''} ${i<currentStep?'done':''}`} style={{cursor:'pointer'}} onClick={()=>setCurrentStep(i)}/>)}
          </div>
          <span style={{fontSize:'.68rem',color:'#64748b'}}>{STEPS[currentStep].icon} {STEPS[currentStep].label}</span>
        </div>
        <button className="mobile-steps-btn" onClick={()=>setShowMobileSteps(s=>!s)}>☰</button>
        <button className="btn btn-primary btn-sm" onClick={handleNext}>{currentStep===STEPS.length-1?'👁':'→'}</button>
      </div>

      {showMobileSteps && (
        <div className="mobile-steps-drawer">
          {STEPS.map((step,i) => (
            <div key={i} className={`mobile-step-item ${i===currentStep?'active':''} ${i<currentStep?'done':''}`}
              onClick={()=>{setCurrentStep(i);setShowMobileSteps(false);}}>
              <div className="ms-icon">{step.icon}</div>
              <div className="ms-label">{step.label}</div>
            </div>
          ))}
        </div>
      )}

      {showShortcuts && <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />}
      {/* Click-outside for user menu */}
      {showUserMenu && <div style={{position:'fixed',inset:0,zIndex:40}} onClick={()=>setShowUserMenu(false)}/>}
    </div>
  );
}
