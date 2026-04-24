import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

export default function AuthPage() {
  const { login, register, continueAsGuest, isLoggedIn, isGuest } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ username:'', email:'', password:'', name:'', confirmPassword:'' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => { if (isLoggedIn || isGuest) navigate('/builder', {replace:true}); }, [isLoggedIn, isGuest]);

  const set = (k,v) => { setForm(f=>({...f,[k]:v})); if(errors[k]) setErrors(e=>({...e,[k]:''})); };

  const validate = () => {
    const e = {};
    if (mode==='register') {
      if (!form.username.trim()) e.username='Username required';
      else if (form.username.length<3) e.username='Min 3 characters';
      if (!form.name.trim()) e.name='Full name required';
      if (!form.email.trim()) e.email='Email required';
      else if (!/\S+@\S+\.\S+/.test(form.email)) e.email='Invalid email';
      if (form.password.length<6) e.password='Min 6 characters';
      if (form.password!==form.confirmPassword) e.confirmPassword='Passwords do not match';
    } else {
      if (!form.email.trim()) e.email='Email or username required';
      if (!form.password) e.password='Password required';
    }
    setErrors(e);
    return Object.keys(e).length===0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode==='login') { await login(form.email, form.password); toast.success('Welcome back! 👋'); }
      else { await register(form.username, form.email, form.password, form.name); toast.success('Account created! 🚀'); }
      navigate('/dashboard');
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleGuest = () => {
    continueAsGuest();
    toast('Continuing as guest', {icon:'👤'});
    navigate('/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-dots"/>
        <div className="auth-shape auth-shape-1"/>
        <div className="auth-shape auth-shape-2"/>
      </div>

      <div className="auth-container">
        {/* ── LEFT: Feature showcase ── */}
        <div className="auth-left">
          <div className="auth-brand">
            <div className="auth-brand-logo">⚡</div>
            <div className="auth-brand-name">PortfolioGen <span>AI</span></div>
          </div>

          <h1>Build Your <span className="auth-hl">Dream Portfolio</span> in Minutes</h1>
          <p>AI-powered portfolio builder with GitHub integration, resume parsing, live preview &amp; 15 animated templates. Get hired faster.</p>

          <div className="auth-feature-list">
            {[
              ['🤖','AI Bio Generator','3-paragraph bio with one click'],
              ['🐙','GitHub Integration','Import all projects instantly'],
              ['📊','Portfolio Score','ATS score with improvement tips'],
              ['🎨','15 Templates','Cosmic, Neon, Glass, Magazine & more'],
              ['📄','Resume Parser','Upload PDF → all sections extracted'],
              ['📱','QR + Share','Deploy & share with anyone'],
            ].map(([icon,title,desc]) => (
              <div key={title} className="auth-feat">
                <div className="auth-feat-icon">{icon}</div>
                <div>
                  <div className="auth-feat-title">{title}</div>
                  <div className="auth-feat-desc">{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="auth-stats">
            {[['15','Templates'],['100%','Free'],['AI','Powered'],['ZIP','Export']].map(([v,l]) => (
              <div key={l} className="auth-stat"><strong>{v}</strong><span>{l}</span></div>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Auth form ── */}
        <div className="auth-right">
          <div className="auth-card">
            <div className="auth-card-header">
              <div className="auth-card-logo"><span>⚡</span> PortfolioGen AI</div>
              <p>{mode==='login'?'Sign in to your account to continue.':'Create your free account to get started.'}</p>
            </div>

            <div className="auth-tabs">
              <button className={`auth-tab ${mode==='login'?'active':''}`} onClick={()=>{setMode('login');setErrors({});}}>Sign In</button>
              <button className={`auth-tab ${mode==='register'?'active':''}`} onClick={()=>{setMode('register');setErrors({});}}>Create Account</button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {mode==='register' && (
                <div className="grid-2" style={{gap:12}}>
                  <Field label="Full Name" error={errors.name}>
                    <input type="text" placeholder="John Developer" value={form.name} onChange={e=>set('name',e.target.value)} className={errors.name?'err':''}/>
                  </Field>
                  <Field label="Username" error={errors.username}>
                    <input type="text" placeholder="johndeveloper" value={form.username} onChange={e=>set('username',e.target.value.toLowerCase().replace(/\s/g,''))} className={errors.username?'err':''}/>
                  </Field>
                </div>
              )}
              <Field label={mode==='login'?'Email or Username':'Email Address'} error={errors.email}>
                <input type={mode==='register'?'email':'text'} placeholder={mode==='login'?'email or username':'john@example.com'} value={form.email} onChange={e=>set('email',e.target.value)} className={errors.email?'err':''}/>
              </Field>
              <Field label="Password" error={errors.password}>
                <div className="pass-wrap">
                  <input type={showPass?'text':'password'} placeholder="Min 6 characters" value={form.password} onChange={e=>set('password',e.target.value)} className={errors.password?'err':''}/>
                  <button type="button" className="pass-eye" onClick={()=>setShowPass(s=>!s)}>{showPass?'🙈':'👁'}</button>
                </div>
              </Field>
              {mode==='register' && (
                <Field label="Confirm Password" error={errors.confirmPassword}>
                  <input type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={e=>set('confirmPassword',e.target.value)} className={errors.confirmPassword?'err':''}/>
                </Field>
              )}
              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? <><span className="spinner"/> {mode==='login'?'Signing in…':'Creating account…'}</> : (mode==='login'?'Sign In →':'Create Account →')}
              </button>
            </form>

            <div className="auth-or"><span>or continue without account</span></div>

            <button className="auth-guest" onClick={handleGuest}>
              <span className="auth-guest-icon">👤</span>
              <div>
                <div className="auth-guest-title">Continue as Guest</div>
                <div className="auth-guest-sub">Data saved in browser — no account needed</div>
              </div>
              <span className="auth-guest-arrow">→</span>
            </button>

            <p className="auth-terms">By continuing you agree to our <a href="#">Terms</a> &amp; <a href="#">Privacy Policy</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="auth-field">
      <label>{label}</label>
      {children}
      {error && <span className="auth-field-err">⚠ {error}</span>}
    </div>
  );
}
