import React, { useEffect, useRef, useState } from 'react';

function useInView(ref, threshold = 0.1) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, [ref, threshold]);
  return v;
}
function Anim({ children, delay = 0, style = {}, id }) {
  const r = useRef(); const v = useInView(r);
  return <div id={id} ref={r} style={{ opacity: v ? 1 : 0, transform: v ? 'none' : 'translateY(28px)', transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`, ...style }}>{children}</div>;
}
function SkillBar({ level, color, delay = 0 }) {
  const [w, setW] = useState(0); const r = useRef(); const v = useInView(r);
  useEffect(() => { if (v) setTimeout(() => setW(level), 150 + delay * 80); }, [v, level, delay]);
  return <div ref={r} style={{ height: 5, background: 'rgba(128,128,128,0.2)', borderRadius: 3, overflow: 'hidden' }}><div style={{ height: '100%', width: w + '%', background: color, borderRadius: 3, transition: 'width 1.1s cubic-bezier(.4,0,.2,1)' }} /></div>;
}
function TypeWriter({ text, speed = 65, color }) {
  const [d, setD] = useState('');
  useEffect(() => { let i = 0; const t = setInterval(() => { if (i < text.length) setD(text.slice(0, ++i)); else clearInterval(t); }, speed); return () => clearInterval(t); }, [text, speed]);
  return <span style={{ color }}>{d}<span style={{ animation: 'blink 1s step-end infinite', borderRight: '2.5px solid currentColor' }}> </span></span>;
}

export default function PortfolioRenderer({ data }) {
  const wrapRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setIsMobile(w <= 480);
      setIsTablet(w > 480 && w <= 768);
    });
    obs.observe(el);
    // Initial check
    const w = el.offsetWidth;
    setIsMobile(w <= 480);
    setIsTablet(w > 480 && w <= 768);
    return () => obs.disconnect();
  }, []);

  const { templateId = 'modern', personalInfo: pi = {}, bio = '', skills = [], projects = [], experience = [], education = [], certifications = [], theme = {} } = data;
  const p = theme.primaryColor || '#6366f1', a = theme.accentColor || '#f59e0b', font = theme.font || 'DM Sans';
  const pp = { pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet };
  const map = { modern: T1Modern, neon: T2Neon, glass: T3Glass, minimal: T4Minimal, gradient: T5Gradient, dark: T6Dark, aurora: T7Aurora, retro: T8Retro, cards: T9Cards, magazine: T10Magazine, cosmic: T11Cosmic, timeline: T12Timeline, spotlight: T13Spotlight, waves: T14Waves, hextech: T15Hextech, ncard: T16NCard, prisma: T17Prisma, paper: T18Paper, circuit: T19Circuit, ink: T20Ink, aurora2: T21Aurora2, neoncard: T22NeonCard, sunrise: T23Sunrise, terminal: T24Terminal, magazine2: T25Magazine };
  const T = map[templateId] || T1Modern;
  return (
    <div ref={wrapRef} style={{ width:'100%', overflowX:'hidden' }}>
      <style>{CSS_ANIMS}</style>
      <T {...pp} />
    </div>
  );
}

// ── Responsive helpers ────────────────────────────────────────────────────
// r(mobile, tablet, desktop) — pick value based on screen size
function r(mob, tab, desk, isMobile, isTablet) {
  if (isMobile) return mob;
  if (isTablet) return tab;
  return desk;
}
// Pad helper: returns padding string
function pad(isMobile, isTablet) {
  if (isMobile) return '32px 16px';
  if (isTablet) return '48px 24px';
  return '70px 40px';
}
// Hero pad
function hpad(isMobile, isTablet) {
  if (isMobile) return '40px 16px 32px';
  if (isTablet) return '56px 24px 40px';
  return '80px 40px 70px';
}
// Main content pad
function mpad(isMobile, isTablet) {
  if (isMobile) return '24px 16px';
  if (isTablet) return '40px 24px';
  return '56px 40px';
}


const CSS_ANIMS = `
/* Viewport */
html{-webkit-text-size-adjust:100%}
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,700;0,800;1,400&display=swap');
*{box-sizing:border-box} html{scroll-behavior:smooth}
@keyframes blink{50%{opacity:0}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes pulse-glow{0%,100%{box-shadow:0 0 0 0 rgba(99,102,241,.4)}50%{box-shadow:0 0 0 12px rgba(99,102,241,.0)}}
@keyframes gradient-bg{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes scan{0%{top:-2%}100%{top:102%}}
@keyframes aurora{0%,100%{filter:hue-rotate(0deg) brightness(1)}50%{filter:hue-rotate(50deg) brightness(1.2)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideRight{from{width:0}to{width:100%}}
@keyframes flicker{0%,95%,100%{opacity:1}97%{opacity:.3}}
@keyframes typing{from{width:0}to{width:100%}}
@keyframes borderAnim{0%,100%{border-color:rgba(99,102,241,.3)}50%{border-color:rgba(99,102,241,.9)}}


/* ════════════════════════════════════════
   MOBILE RESPONSIVE — ALL TEMPLATES
   Uses .tmpl-root to reliably override inline styles
   Covers 320px → 768px
════════════════════════════════════════ */

/* Base resets */
html,body{-webkit-text-size-adjust:100%;overflow-x:hidden}
.tmpl-root{overflow-x:hidden !important;width:100% !important;max-width:100vw !important}
.tmpl-root *{box-sizing:border-box;max-width:100% !important;word-break:break-word;overflow-wrap:break-word}
.tmpl-root img{max-width:100% !important;height:auto}

/* ── 768px ──────────────────────────────── */
@media(max-width:768px){

  /* Typography */
  .tmpl-root h1{font-size:clamp(1.5rem,6vw,2.2rem) !important;line-height:1.15 !important}
  .tmpl-root h2{font-size:clamp(.95rem,4vw,1.15rem) !important}
  .tmpl-root h3{font-size:clamp(.84rem,3.5vw,.96rem) !important}

  /* All header/hero sections */
  .tmpl-root header{padding:40px 18px 32px !important}
  .tmpl-root nav{flex-wrap:wrap !important;padding:10px 14px !important;gap:8px !important}
  .tmpl-root nav a{font-size:.8rem !important}

  /* Main content areas */
  .tmpl-root main{padding:32px 18px !important}
  .tmpl-root section{margin-bottom:28px !important}

  /* Grid → single column */
  .tmpl-root [style]{display:block}
  .tmpl-root .grid-auto{grid-template-columns:1fr !important}

  /* Flex items wrap */
  .tmpl-root>div>div[style*="display"]{flex-wrap:wrap !important}

  /* Reduce all padding on direct children */
  .tmpl-root>div{padding-left:18px !important;padding-right:18px !important}

  /* Hide floating decorative elements */
  .tmpl-root [style*="position:absolute"][style*="right:-"]{display:none !important}
  .tmpl-root [style*="position:absolute"][style*="right:-80"]{display:none !important}
  .tmpl-root [style*="position:fixed"][style*="width:260"]{position:relative !important;width:100% !important}
  .tmpl-root [style*="position:fixed"][style*="width:280"]{position:relative !important;width:100% !important}
  .tmpl-root [style*="right:60px"][style*="top:50%"]{display:none !important}

  /* T1Modern sidebar nav hidden on mobile */
  #t1-wrap nav>div{gap:12px !important}
  #t1-wrap nav>div a{font-size:.75rem !important}
  #t1-wrap header{padding:56px 18px 40px !important}
  #t1-wrap main{padding:32px 18px !important}

  /* T6Dark sidebar */
  #t6-wrap{flex-direction:column !important}
  #t6-wrap aside{width:100% !important;position:relative !important;height:auto !important;flex-direction:row !important;padding:16px !important;flex-wrap:wrap}

  /* T8Retro terminal */
  #t8-wrap{padding:20px 14px !important}
}

/* ── 480px ──────────────────────────────── */
@media(max-width:480px){
  .tmpl-root h1{font-size:clamp(1.3rem,8vw,1.8rem) !important}
  .tmpl-root header{padding:32px 14px 24px !important}
  .tmpl-root main{padding:22px 14px !important}
  .tmpl-root nav{padding:8px 12px !important}
  /* Reduce card padding */
  .tmpl-root>div>div>div{padding:12px !important}
}

/* ── 360px ──────────────────────────────── */
@media(max-width:360px){
  .tmpl-root h1{font-size:1.3rem !important}
  .tmpl-root{font-size:13px !important}
}
`;

/* ====== TEMPLATE 1 — MODERN PRO ====== */
function T1Modern({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const el = document.querySelector('#t1-wrap');
    if (!el) return;
    const fn = () => setScrollY(el.scrollTop);
    el.addEventListener('scroll', fn);
    return () => el.removeEventListener('scroll', fn);
  }, []);
  return (
    <div className="tmpl-root" id="t1-wrap" style={{ fontFamily: `'${font}',sans-serif`, background: '#fff', minHeight: '100vh', overflowX: 'hidden' }}>
      <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: scrollY > 40 ? p : 'transparent', backdropFilter: 'blur(14px)', transition: 'background 0.4s', padding: '12px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, color: scrollY > 40 ? '#fff' : p, fontSize: '1.05rem', transition: 'color 0.3s' }}>{pi.name?.split(' ')[0] || 'Portfolio'}</span>
        <div style={{ display: 'flex', gap: 20 }}>
          {['About', 'Skills', 'Projects', 'Experience'].map(s => <a key={s} href={`#t1-${s.toLowerCase()}`} style={{ color: scrollY > 40 ? 'rgba(255,255,255,.85)' : '#64748b', fontSize: '0.84rem', textDecoration: 'none', transition: 'color 0.3s' }}>{s}</a>)}
        </div>
      </nav>
      <header style={{ background: `linear-gradient(135deg,${p} 0%,${p}bb 50%,${a}66 100%)`, padding: hpad(isMobile,isTablet), color: '#fff', marginTop: -53, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 380, height: 380, borderRadius: '50%', background: 'rgba(255,255,255,.06)' }} />
        <div style={{ position: 'absolute', bottom: -80, left: '20%', width: 260, height: 260, borderRadius: '50%', background: 'rgba(255,255,255,.04)' }} />
        <div style={{ maxWidth: isMobile?'100%':900, margin: '0 auto', paddingTop: 44, animation: 'fadeUp .8s ease', display: 'flex', gap: 36, alignItems: 'center', flexWrap: 'wrap' }}>
          {pi.avatar && <div style={{ position: 'relative', flexShrink: 0 }}><img src={pi.avatar} alt="" style={{ width: 110, height: 110, borderRadius: '50%', border: '4px solid rgba(255,255,255,.45)', objectFit: 'cover', animation: 'pulse-glow 3s ease-in-out infinite' }} /><div style={{ position: 'absolute', bottom: 6, right: 6, width: 16, height: 16, borderRadius: '50%', background: '#10b981', border: '3px solid #fff' }} /></div>}
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '.18em', textTransform: 'uppercase', opacity: .7, marginBottom: 8 }}>Portfolio</div>
            <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: isMobile?'1.7rem':'clamp(2rem,4.5vw,3.2rem)', fontWeight: 800, marginBottom: 6, lineHeight: 1.1 }}>{pi.name || 'Your Name'}</h1>
            <p style={{ fontSize: '1.1rem', opacity: .88, marginBottom: 20 }}>{pi.title}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {pi.email && <a href={`mailto:${pi.email}`} style={PILL}>{pi.email}</a>}
              {pi.location && <span style={PILL}>📍 {pi.location}</span>}
              {pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={PILL}>GitHub ↗</a>}
              {pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={PILL}>LinkedIn ↗</a>}
            </div>
          </div>
        </div>
      </header>
      <main style={{ maxWidth: isMobile?'100%':900, margin: '0 auto', padding: mpad(isMobile,isTablet) }}>
        {bio && <Anim id="t1-about"><SecHead title="About Me" p={p} a={a} /><p style={{ fontSize: '1.02rem', lineHeight: 1.9, color: '#475569', background: p + '08', padding: 22, borderRadius: 14, borderLeft: `4px solid ${p}` }}>{bio}</p></Anim>}
        {skills.length > 0 && <Anim delay={.1} style={{ marginTop: 48 }} id="t1-skills"><SecHead title="Skills" p={p} a={a} /><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(195px,1fr))', gap: 12 }}>{skills.map((s, i) => <div key={i} style={{ background: '#f8fafc', borderRadius: 10, padding: '11px 15px', border: `1px solid ${p}20` }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span style={{ fontWeight: 600, fontSize: '.87rem' }}>{s.name}</span><span style={{ fontSize: '.72rem', color: p, fontWeight: 700 }}>{s.level}%</span></div><SkillBar level={s.level} color={p} delay={i} /></div>)}</div></Anim>}
        {projects.length > 0 && <Anim delay={.1} style={{ marginTop: 48 }} id="t1-projects"><SecHead title="Projects" p={p} a={a} /><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))', gap: 20 }}>{projects.map((pr, i) => <ProjCard key={i} pr={pr} p={p} a={a} i={i} />)}</div></Anim>}
        {experience.length > 0 && <Anim delay={.1} style={{ marginTop: 48 }} id="t1-experience"><SecHead title="Experience" p={p} a={a} /><TL items={experience.map(e => ({ title: e.role, sub: e.company, date: `${e.startDate} – ${e.current ? 'Present' : e.endDate}`, desc: e.description }))} p={p} a={a} /></Anim>}
        {education.length > 0 && <Anim delay={.1} style={{ marginTop: 48 }}><SecHead title="Education" p={p} a={a} /><TL items={education.map(e => ({ title: `${e.degree}${e.field ? ' in ' + e.field : ''}`, sub: e.institution, date: `${e.startYear} – ${e.endYear}`, desc: e.gpa ? 'GPA: ' + e.gpa : '' }))} p={p} a={a} /></Anim>}
        {certifications && certifications.length > 0 && <Anim delay={.1} style={{ marginTop: 48 }}><SecHead title="Certifications" p={p} a={a} /><div style={{ display:'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(220px,1fr))', gap:14 }}>{certifications.map((cert, i) => <div key={i} style={{ background:'#fff', border:`1px solid ${p}22`, borderRadius:12, padding:16, boxShadow:`0 2px 8px ${p}10`, borderLeft:`3px solid ${p}` }}><div style={{ fontWeight:700, fontSize:'.9rem', color:'#1e293b', marginBottom:4 }}>{cert.name}</div>{cert.issuer && <div style={{ color:p, fontSize:'.8rem', fontWeight:600, marginBottom:3 }}>{cert.issuer}</div>}{cert.date && <div style={{ fontSize:'.72rem', color:'#94a3b8' }}>📅 {cert.date}</div>}{cert.url && <a href={cert.url} target="_blank" rel="noreferrer" style={{ fontSize:'.74rem', color:p, textDecoration:'none', marginTop:4, display:'block' }}>View Certificate ↗</a>}</div>)}</div></Anim>}
      </main>
      <footer style={{ textAlign: 'center', padding: 28, borderTop: `1px solid ${p}18`, color: '#94a3b8', fontSize: '.84rem' }}><strong style={{ color: p }}>{pi.name}</strong> · PortfolioGen AI</footer>
    </div>
  );
}

/* ====== TEMPLATE 2 — NEON CYBERPUNK ====== */
function T2Neon({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const g = p;
  return (
    <div className="tmpl-root" style={{ fontFamily: "'JetBrains Mono',monospace", background: '#050510', minHeight: '100vh', color: '#e2e8f0', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: `linear-gradient(${g}0f 1px,transparent 1px),linear-gradient(90deg,${g}0f 1px,transparent 1px)`, backgroundSize: '50px 50px', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,transparent 0%,${g} 50%,transparent 100%)`, animation: 'scan 5s linear infinite', pointerEvents: 'none', opacity: .6, zIndex: 10 }} />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: isMobile?'100%':960, margin: '0 auto', padding: `${isMobile?'32px 16px':isTablet?'40px 22px':'60px 32px'}` }}>
        <header style={{ borderBottom: `1px solid ${g}44`, paddingBottom: 44, marginBottom: 48 }}>
          <div style={{ fontSize: '.7rem', letterSpacing: '.2em', color: g, marginBottom: 14, animation: 'flicker 4s infinite' }}>{'// PORTFOLIO v2.0 — INITIALIZED'}</div>
          {pi.avatar && <img src={pi.avatar} alt="" style={{ width: 88, height: 88, borderRadius: '50%', border: `2px solid ${g}`, boxShadow: `0 0 24px ${g}55`, marginBottom: 18, display: 'block' }} />}
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(2rem,5vw,3.6rem)', fontWeight: 800, color: '#fff', marginBottom: 8, textShadow: `0 0 40px ${g}77` }}><TypeWriter text={pi.name || 'DEVELOPER'} speed={75} color="#fff" /></h1>
          <p style={{ color: g, fontSize: '1rem', marginBottom: 20 }}>{'> '}{pi.title}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {pi.email && <a href={`mailto:${pi.email}`} style={{ ...NEON_PILL(g), textDecoration: 'none' }}>{pi.email}</a>}
            {pi.location && <span style={NEON_PILL('#94a3b8')}>{pi.location}</span>}
            {pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={{ ...NEON_PILL(g), textDecoration: 'none' }}>GitHub</a>}
            {pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={{ ...NEON_PILL('#60a5fa'), textDecoration: 'none' }}>LinkedIn</a>}
          </div>
        </header>
        {bio && <Anim><NeonSec title="ABOUT_ME" g={g}><p style={{ color: '#94a3b8', lineHeight: 1.9, borderLeft: `2px solid ${g}`, paddingLeft: 18 }}>{bio}</p></NeonSec></Anim>}
        {skills.length > 0 && <Anim delay={.1} style={{ marginTop: 32 }}><NeonSec title="SKILL_STACK" g={g}><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(175px,1fr))', gap: 10 }}>{skills.map((s, i) => <Anim key={i} delay={i * .04}><div style={{ padding: '10px 14px', background: g + '0a', border: `1px solid ${g}33`, borderRadius: 4 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}><span style={{ color: g, fontSize: '.8rem' }}>{s.name}</span><span style={{ color: '#64748b', fontSize: '.7rem' }}>{s.level}%</span></div><SkillBar level={s.level} color={g} delay={i} /></div></Anim>)}</div></NeonSec></Anim>}
        {projects.length > 0 && <Anim delay={.1} style={{ marginTop: 32 }}><NeonSec title="PROJECTS" g={g}><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))', gap: 14 }}>{projects.map((pr, i) => <NeonProjCard key={i} pr={pr} g={g} a={a} i={i} />)}</div></NeonSec></Anim>}
        {experience.length > 0 && <Anim delay={.1} style={{ marginTop: 32 }}><NeonSec title="EXPERIENCE" g={g}>{experience.map((e, i) => <Anim key={i} delay={i * .08}><div style={{ borderLeft: `1px solid ${g}44`, paddingLeft: 18, marginBottom: 22, position: 'relative' }}><div style={{ position: 'absolute', left: -5, top: 5, width: 8, height: 8, borderRadius: '50%', background: g, boxShadow: `0 0 8px ${g}` }} /><h3 style={{ color: '#fff', fontWeight: 700, fontSize: '.88rem' }}>{e.role}</h3><div style={{ color: g, fontSize: '.8rem', marginBottom: 2 }}>{e.company}</div><div style={{ color: '#64748b', fontSize: '.72rem', marginBottom: 4 }}>{e.startDate} – {e.current ? 'Present' : e.endDate}</div>{e.description && <p style={{ color: '#94a3b8', fontSize: '.8rem', lineHeight: 1.6 }}>{e.description}</p>}</div></Anim>)}</NeonSec></Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'rgba(255,255,255,.04)',border:`1px solid ${p}33`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#f1f5f9',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ====== TEMPLATE 3 — GLASSMORPHISM ====== */
function T3Glass({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{ fontFamily: `'${font}',sans-serif`, background: `linear-gradient(140deg,${p}30 0%,#0f0f1f 45%,${a}22 100%)`, minHeight: '100vh', color: '#e2e8f0', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', top: -150, left: -150, width: 500, height: 500, borderRadius: '50%', background: `radial-gradient(${p}44,transparent 70%)`, pointerEvents: 'none', animation: 'float 9s ease-in-out infinite' }} />
      <div style={{ position: 'fixed', bottom: -120, right: -80, width: 420, height: 420, borderRadius: '50%', background: `radial-gradient(${a}33,transparent 70%)`, pointerEvents: 'none', animation: 'float 11s ease-in-out infinite reverse' }} />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: isMobile?'100%':960, margin: '0 auto', padding: `${isMobile?'32px 16px':isTablet?'40px 22px':'60px 32px'}` }}>
        <Anim><div style={GLASS(p)}><div style={{ display: 'flex', gap: 26, alignItems: 'center', flexWrap: 'wrap' }}>{pi.avatar && <img src={pi.avatar} alt="" style={{ width: 96, height: 96, borderRadius: '50%', border: `3px solid ${p}88`, objectFit: 'cover', boxShadow: `0 0 28px ${p}55`, flexShrink: 0 }} />}<div><h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(1.8rem,4vw,2.7rem)', fontWeight: 800, background: `linear-gradient(135deg,#fff,${p})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 5 }}>{pi.name || 'Your Name'}</h1><p style={{ color: p, fontWeight: 600, marginBottom: 14 }}>{pi.title}</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{[pi.email, pi.location && '📍 ' + pi.location, pi.github && 'GitHub ↗', pi.linkedin && 'LinkedIn ↗'].filter(Boolean).map((it, i) => <span key={i} style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.12)', padding: '3px 12px', borderRadius: 16, fontSize: '.8rem' }}>{it}</span>)}</div></div></div></div></Anim>
        {bio && <Anim delay={.1} style={{ marginTop: 20 }}><div style={GLASS(p)}><GTitle t="About" p={p} /><p style={{ lineHeight: 1.9, color: '#e2e8f0' }}>{bio}</p></div></Anim>}
        {skills.length > 0 && <Anim delay={.15} style={{ marginTop: 20 }}><div style={GLASS(p)}><GTitle t="Skills" p={p} /><div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{skills.map((s, i) => <span key={i} style={{ background: p + '22', border: `1px solid ${p}55`, color: p, padding: '5px 14px', borderRadius: 20, fontSize: '.84rem', fontWeight: 500 }}>{s.name}</span>)}</div></div></Anim>}
        {projects.length > 0 && <Anim delay={.2} style={{ marginTop: 20 }}><div style={GLASS(p)}><GTitle t="Projects" p={p} /><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(235px,1fr))', gap: 14 }}>{projects.map((pr, i) => <GlassProjCard key={i} pr={pr} p={p} a={a} />)}</div></div></Anim>}
        {(experience.length > 0 || education.length > 0) && <Anim delay={.22} style={{ marginTop: 20 }}><div style={{ display: 'grid', gridTemplateColumns: experience.length && education.length ? '1fr 1fr' : '1fr', gap: 20 }}>{experience.length > 0 && <div style={GLASS(p)}><GTitle t="Experience" p={p} />{experience.map((e, i) => <DTL key={i} item={{ title: e.role, sub: e.company, date: `${e.startDate}–${e.current ? 'Now' : e.endDate}`, desc: e.description }} p={p} />)}</div>}{education.length > 0 && <div style={GLASS(p)}><GTitle t="Education" p={p} />{education.map((e, i) => <DTL key={i} item={{ title: `${e.degree}${e.field ? ' - ' + e.field : ''}`, sub: e.institution, date: `${e.startYear}–${e.endYear}`, desc: e.gpa ? 'GPA: ' + e.gpa : '' }} p={p} />)}</div>}</div></Anim>}
      {certifications && certifications.length > 0 && (
        <div style={{ background:'rgba(255,255,255,.55)', backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,.7)', borderRadius:20, padding:24, marginTop:22 }}>
          <h2 style={{ fontFamily:'Outfit,sans-serif', fontSize:'1.05rem', fontWeight:700, marginBottom:14, background:`linear-gradient(135deg,${p},${a})`, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Certifications</h2>
          <div style={{ display:'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(180px,1fr))', gap:10 }}>{certifications.map((cert,i)=><div key={i} style={{ background:'rgba(255,255,255,.7)', borderRadius:10, padding:12, borderLeft:`3px solid ${p}` }}><div style={{ fontWeight:700, fontSize:'.84rem', color:'#1e293b' }}>{cert.name}</div>{cert.issuer&&<div style={{ color:p, fontSize:'.74rem', fontWeight:600 }}>{cert.issuer}</div>}{cert.date&&<div style={{ fontSize:'.68rem', color:'#64748b' }}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{ fontSize:'.7rem', color:p, textDecoration:'none', display:'block', marginTop:2 }}>View ↗</a>}</div>)}</div>
        </div>
      )}
      </div>
    </div>
  );
}

/* ====== TEMPLATE 4 — MINIMAL ====== */
function T4Minimal({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{ fontFamily: `'${font}',sans-serif`, background: '#fafafa', minHeight: '100vh', color: '#111827' }}>
      <div style={{ maxWidth: 700, margin: '0 auto', padding: isMobile?'32px 16px':isTablet?'48px 22px':'80px 32px' }}>
        <Anim><div style={{ marginBottom: 64 }}>{pi.avatar && <img src={pi.avatar} alt="" style={{ width: 70, height: 70, borderRadius: '50%', marginBottom: 24, objectFit: 'cover', display: 'block' }} />}<h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 800, marginBottom: 5, letterSpacing: '-.03em' }}>{pi.name || 'Your Name'}</h1><p style={{ fontSize: '1.02rem', color: '#6b7280', marginBottom: 20 }}>{pi.title}</p><div style={{ display: 'flex', gap: 16, fontSize: '.86rem', color: '#9ca3af', flexWrap: 'wrap' }}>{pi.email && <a href={`mailto:${pi.email}`} style={{ color: p, textDecoration: 'none' }}>{pi.email}</a>}{pi.location && <span>{pi.location}</span>}{pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={{ color: p, textDecoration: 'none' }}>GitHub</a>}{pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={{ color: p, textDecoration: 'none' }}>LinkedIn</a>}</div></div></Anim>}
        {bio && <Anim delay={.05}><MinSec l="ABOUT"><p style={{ color: '#374151', lineHeight: 1.9 }}>{bio}</p></MinSec></Anim>}
        {skills.length > 0 && <Anim delay={.1}><MinSec l="SKILLS"><p style={{ color: '#374151', lineHeight: 2.2 }}>{skills.map((s, i) => <span key={i}><span style={{ fontWeight: 600, color: p }}>{s.name}</span>{i < skills.length - 1 ? <span style={{ color: '#d1d5db', margin: '0 8px' }}>·</span> : ''}</span>)}</p></MinSec></Anim>}
        {projects.length > 0 && <Anim delay={.15}><MinSec l="PROJECTS">{projects.map((pr, i) => <Anim key={i} delay={i * .05}><div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: 22, marginBottom: 22 }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 5 }}><h3 style={{ fontWeight: 700, fontSize: '.98rem' }}>{pr.title}</h3><div style={{ display: 'flex', gap: 10 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.8rem', textDecoration: 'none' }}>GitHub</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.8rem', textDecoration: 'none' }}>Live ↗</a>}</div></div><p style={{ color: '#6b7280', fontSize: '.88rem', lineHeight: 1.7, marginBottom: 6 }}>{pr.description}</p>{pr.techStack?.length > 0 && <p style={{ fontSize: '.78rem', color: p, fontWeight: 500 }}>{pr.techStack.join(' · ')}</p>}</div></Anim>)}</MinSec></Anim>}
        {experience.length > 0 && <Anim delay={.2}><MinSec l="EXPERIENCE">{experience.map((e, i) => <Anim key={i} delay={i * .06}><div style={{ display: 'flex', gap: 18, marginBottom: 22 }}><div style={{ minWidth: 85, fontSize: '.74rem', color: '#9ca3af', paddingTop: 2 }}>{e.startDate}–{e.current ? 'Now' : e.endDate}</div><div><h3 style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: 2 }}>{e.role}</h3><p style={{ color: p, fontSize: '.84rem', marginBottom: 3 }}>{e.company}</p>{e.description && <p style={{ color: '#6b7280', fontSize: '.8rem', lineHeight: 1.6 }}>{e.description}</p>}</div></div></Anim>)}</MinSec></Anim>}
        {education.length > 0 && <Anim delay={.25}><MinSec l="EDUCATION">{education.map((e, i) => <div key={i} style={{ marginBottom: 16 }}><h3 style={{ fontWeight: 700, fontSize: '.9rem' }}>{e.degree}{e.field ? ' in ' + e.field : ''}</h3><p style={{ color: p, fontSize: '.84rem' }}>{e.institution}</p><p style={{ color: '#9ca3af', fontSize: '.76rem' }}>{e.startYear}–{e.endYear}{e.gpa ? ' · ' + e.gpa : ''}</p></div>)}</MinSec></Anim>}
      </div>
    {certifications && certifications.length > 0 && (<><div style={{ fontSize:'.66rem', fontWeight:700, letterSpacing:'.14em', textTransform:'uppercase', color:'#9ca3af', marginBottom:12, display:'flex', alignItems:'center', gap:7 }}><div style={{ flex:1, height:1, background:'#e5e7eb' }}/> CERTIFICATIONS <div style={{ flex:4, height:1, background:'#e5e7eb' }}/></div><div style={{ display:'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(180px,1fr))', gap:10, marginBottom:28 }}>{certifications.map((cert,i)=><div key={i} style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:8, padding:12 }}><div style={{ fontWeight:700, fontSize:'.84rem', color:'#111827' }}>{cert.name}</div>{cert.issuer&&<div style={{ color:p, fontSize:'.74rem', fontWeight:500 }}>{cert.issuer}</div>}{cert.date&&<div style={{ fontSize:'.68rem', color:'#9ca3af' }}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{ fontSize:'.7rem', color:p, textDecoration:'none' }}>View ↗</a>}</div>)}</div></>)}
    </div>
  );
}

/* ====== TEMPLATE 5 — GRADIENT BURST ====== */
function T5Gradient({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{ fontFamily: `'${font}',sans-serif`, background: '#fff', minHeight: '100vh' }}>
      <header style={{ background: `linear-gradient(135deg,${p},${a})`, backgroundSize: '200% 200%', animation: 'gradient-bg 6s ease infinite', padding: isMobile?'32px 16px':isTablet?'48px 22px':'80px 40px', color: '#fff', clipPath: 'ellipse(110% 100% at 50% 0%)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
          {pi.avatar && <img src={pi.avatar} alt="" style={{ width: 100, height: 100, borderRadius: '50%', border: '4px solid rgba(255,255,255,.5)', marginBottom: 20, objectFit: 'cover', animation: 'float 4s ease-in-out infinite' }} />}
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 800, marginBottom: 8, animation: 'fadeUp .8s ease' }}>{pi.name || 'Your Name'}</h1>
          <p style={{ fontSize: '1.1rem', opacity: .9, marginBottom: 24 }}>{pi.title}</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>{[pi.email, pi.location && '📍 ' + pi.location, pi.github && 'GitHub', pi.linkedin && 'LinkedIn'].filter(Boolean).map((it, i) => <span key={i} style={{ background: 'rgba(255,255,255,.22)', backdropFilter: 'blur(8px)', padding: '5px 15px', borderRadius: 20, fontSize: '.84rem' }}>{it}</span>)}</div>
        </div>
      </header>
      <main style={{ maxWidth: 860, margin: '0 auto', padding: isMobile?'24px 16px':isTablet?'36px 20px':'56px 32px' }}>
        {bio && <Anim><div style={{ marginBottom: 44, background: p + '0a', border: `1px solid ${p}22`, borderRadius: 20, padding: 30 }}><GradT title="About Me" p={p} a={a} /><p style={{ lineHeight: 1.9, color: '#374151' }}>{bio}</p></div></Anim>}
        {skills.length > 0 && <Anim delay={.1} style={{ marginBottom: 44 }}><GradT title="Skills" p={p} a={a} /><div style={{ display: 'flex', flexWrap: 'wrap', gap: 11 }}>{skills.map((s, i) => <Anim key={i} delay={i * .04}><div style={{ background: `linear-gradient(135deg,${p},${a})`, color: '#fff', padding: '7px 17px', borderRadius: 20, fontSize: '.87rem', fontWeight: 600 }}>{s.name}</div></Anim>)}</div></Anim>}
        {projects.length > 0 && <Anim delay={.15} style={{ marginBottom: 44 }}><GradT title="Projects" p={p} a={a} /><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))', gap: 20 }}>{projects.map((pr, i) => <GradProjCard key={i} pr={pr} p={p} a={a} />)}</div></Anim>}
        {experience.length > 0 && <Anim delay={.2}><GradT title="Experience" p={p} a={a} /><TL items={experience.map(e => ({ title: e.role, sub: e.company, date: `${e.startDate} – ${e.current ? 'Present' : e.endDate}`, desc: e.description }))} p={p} a={a} /></Anim>}
      
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}</main>
    </div>
  );
}

/* ====== TEMPLATE 6 — DARK PRO (sidebar) ====== */
function T6Dark({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{ fontFamily: `'${font}',sans-serif`, background: '#0d0d14', minHeight: '100vh', color: '#e2e8f0', display: 'flex', flexWrap: 'wrap' }}>
      <aside style={{ width: 270, background: '#111120', borderRight: `1px solid ${p}33`, padding: 30, display: 'flex', flexDirection: 'column', gap: 22, flexShrink: 0 }}>
        {pi.avatar && <img src={pi.avatar} alt="" style={{ width: 84, height: 84, borderRadius: '50%', border: `3px solid ${p}`, objectFit: 'cover', boxShadow: `0 0 24px ${p}55` }} />}
        <div><h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.35rem', fontWeight: 800, color: '#fff', marginBottom: 3 }}>{pi.name}</h1><p style={{ color: p, fontSize: '.86rem', fontWeight: 600 }}>{pi.title}</p></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>{pi.email && <a href={`mailto:${pi.email}`} style={{ color: '#94a3b8', fontSize: '.78rem', textDecoration: 'none' }}>✉ {pi.email}</a>}{pi.location && <span style={{ color: '#94a3b8', fontSize: '.78rem' }}>📍 {pi.location}</span>}{pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={{ color: '#94a3b8', fontSize: '.78rem', textDecoration: 'none' }}>⌥ GitHub</a>}{pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={{ color: '#94a3b8', fontSize: '.78rem', textDecoration: 'none' }}>in LinkedIn</a>}</div>}
        {skills.length > 0 && <div><div style={{ fontSize: '.68rem', fontWeight: 700, letterSpacing: '.1em', color: '#64748b', textTransform: 'uppercase', marginBottom: 10 }}>Skills</div><div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>{skills.slice(0, 10).map((s, i) => <div key={i}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.76rem', color: '#94a3b8', marginBottom: 3 }}><span>{s.name}</span><span style={{ color: p }}>{s.level}%</span></div><SkillBar level={s.level} color={p} delay={i} /></div>)}</div></div>}
      </aside>
      <main style={{ flex: 1, padding: 40, minWidth: 0 }}>
        {bio && <Anim><DarkSec t="About" p={p}><p style={{ color: '#94a3b8', lineHeight: 1.9 }}>{bio}</p></DarkSec></Anim>}
        {projects.length > 0 && <Anim delay={.1} style={{ marginTop: 34 }}><DarkSec t="Projects" p={p}><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(235px,1fr))', gap: 14 }}>{projects.map((pr, i) => <DarkProjCard key={i} pr={pr} p={p} a={a} />)}</div></DarkSec></Anim>}
        {experience.length > 0 && <Anim delay={.15} style={{ marginTop: 34 }}><DarkSec t="Experience" p={p}>{experience.map((e, i) => <DTL key={i} item={{ title: e.role, sub: e.company, date: `${e.startDate}–${e.current ? 'Present' : e.endDate}`, desc: e.description }} p={p} />)}</DarkSec></Anim>}
        {education.length > 0 && <Anim delay={.2} style={{ marginTop: 34 }}><DarkSec t="Education" p={p}>{education.map((e, i) => <DTL key={i} item={{ title: `${e.degree}${e.field ? ' in ' + e.field : ''}`, sub: e.institution, date: `${e.startYear}–${e.endYear}`, desc: e.gpa ? 'GPA: ' + e.gpa : '' }} p={p} />)}</DarkSec></Anim>}

        {certifications && certifications.length > 0 && (
          <section style={{marginBottom:40}}>
            <SecHead title="Certifications" p={p} a={a} />
            <div style={{display:'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(190px,1fr))', gap:12}}>
              {certifications.map((cert,i) => (
                <div key={i} style={{background:'#fff', border:`1px solid ${p}22`, borderRadius:12, padding:14, borderLeft:`3px solid ${p}`}}>
                  <div style={{fontWeight:700, fontSize:'.85rem', color:'#1e293b', marginBottom:3}}>{cert.name}</div>
                  {cert.issuer && <div style={{color:p, fontSize:'.76rem', fontWeight:600, marginBottom:2}}>{cert.issuer}</div>}
                  {cert.date && <div style={{fontSize:'.7rem', color:'#94a3b8'}}>📅 {cert.date}</div>}
                  {cert.url && <a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem', color:p, textDecoration:'none', display:'block', marginTop:3}}>View ↗</a>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

/* ====== TEMPLATE 7 — AURORA ====== */
function T7Aurora({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{ fontFamily: `'${font}',sans-serif`, background: '#080b14', minHeight: '100vh', color: '#e2e8f0', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '45vh', background: `linear-gradient(180deg,${p}2e 0%,${a}1a 60%,transparent 100%)`, animation: 'aurora 9s ease-in-out infinite', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: isMobile?'100%':960, margin: '0 auto', padding: isMobile?'32px 16px':isTablet?'48px 22px':'68px 32px' }}>
        <Anim><div style={{ textAlign: 'center', marginBottom: 56 }}>{pi.avatar && <div style={{ position: 'relative', display: 'inline-block', marginBottom: 22 }}><img src={pi.avatar} alt="" style={{ width: 108, height: 108, borderRadius: '50%', objectFit: 'cover', display: 'block' }} /><div style={{ position: 'absolute', inset: -4, borderRadius: '50%', background: `conic-gradient(${p},${a},#fff,${p})`, zIndex: -1, animation: 'spin 4s linear infinite', opacity: .7 }} /></div>}<h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(2.2rem,5vw,3.8rem)', fontWeight: 800, background: `linear-gradient(135deg,#fff 20%,${p} 55%,${a})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 10 }}>{pi.name || 'Your Name'}</h1><p style={{ color: '#94a3b8', fontSize: '1.08rem', marginBottom: 20 }}>{pi.title}</p><div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>{pi.email && <a href={`mailto:${pi.email}`} style={{ color: p, background: p + '18', border: `1px solid ${p}44`, padding: '5px 15px', borderRadius: 20, fontSize: '.83rem', textDecoration: 'none' }}>{pi.email}</a>}{pi.location && <span style={{ color: '#94a3b8', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)', padding: '5px 14px', borderRadius: 20, fontSize: '.83rem' }}>📍 {pi.location}</span>}{pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={{ color: a, background: a + '18', border: `1px solid ${a}44`, padding: '5px 15px', borderRadius: 20, fontSize: '.83rem', textDecoration: 'none' }}>GitHub</a>}{pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={{ color: '#60a5fa', background: 'rgba(96,165,250,.1)', border: '1px solid rgba(96,165,250,.3)', padding: '5px 14px', borderRadius: 20, fontSize: '.83rem', textDecoration: 'none' }}>LinkedIn</a>}</div></div></Anim>}
        {bio && <Anim delay={.1} style={{ marginBottom: 24 }}><AuroraCard p={p} a={a}><AurT t="About" p={p} /><p style={{ color: '#94a3b8', lineHeight: 1.9 }}>{bio}</p></AuroraCard></Anim>}
        {skills.length > 0 && <Anim delay={.15} style={{ marginBottom: 24 }}><AuroraCard p={p} a={a}><AurT t="Skills" p={p} /><div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{skills.map((s, i) => <span key={i} style={{ background: `linear-gradient(135deg,${p}22,${a}22)`, border: `1px solid ${p}44`, color: p, padding: '5px 14px', borderRadius: 20, fontSize: '.84rem', fontWeight: 500 }}>{s.name}</span>)}</div></AuroraCard></Anim>}
        {projects.length > 0 && <Anim delay={.2} style={{ marginBottom: 24 }}><AuroraCard p={p} a={a}><AurT t="Projects" p={p} /><div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(248px,1fr))', gap: 14 }}>{projects.map((pr, i) => <AuroraProjCard key={i} pr={pr} p={p} a={a} />)}</div></AuroraCard></Anim>}
        {experience.length > 0 && <Anim delay={.24} style={{ marginBottom: 24 }}><AuroraCard p={p} a={a}><AurT t="Experience" p={p} />{experience.map((e, i) => <DTL key={i} item={{ title: e.role, sub: e.company, date: `${e.startDate}–${e.current ? 'Present' : e.endDate}`, desc: e.description }} p={p} />)}</AuroraCard></Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ====== TEMPLATE 8 — RETRO TERMINAL ====== */
function T8Retro({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const g = p;
  return (
    <div className="tmpl-root" style={{ fontFamily: "'JetBrains Mono',monospace", background: '#0a0a0a', minHeight: '100vh', color: g, position: 'relative' }}>
      <div style={{ position: 'fixed', inset: 0, background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,65,.015) 2px,rgba(0,255,65,.015) 4px)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 860, margin: '0 auto', padding: isMobile?'20px 16px':isTablet?'30px 20px':'40px 30px' }}>
        <div style={{ marginBottom: 36, border: `1px solid ${g}44`, borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ background: '#111', padding: '7px 15px', borderBottom: `1px solid ${g}33`, display: 'flex', gap: 7, alignItems: 'center' }}><div style={{ width: 11, height: 11, borderRadius: '50%', background: '#ff5f56' }} /><div style={{ width: 11, height: 11, borderRadius: '50%', background: '#ffbd2e' }} /><div style={{ width: 11, height: 11, borderRadius: '50%', background: '#27c93f' }} /><span style={{ fontSize: '.73rem', color: '#64748b', marginLeft: 8 }}>portfolio.sh — terminal</span></div>
          <div style={{ padding: '26px 22px' }}>
            <div style={{ opacity: .5, fontSize: '.8rem', marginBottom: 10 }}>$ whoami && cat profile.txt</div>
            {pi.avatar && <img src={pi.avatar} alt="" style={{ width: 76, height: 76, borderRadius: 4, border: `1px solid ${g}55`, marginBottom: 14, display: 'block' }} />}
            {[['NAME', pi.name], ['ROLE', pi.title], ['EMAIL', pi.email], ['LOCATION', pi.location], ['GITHUB', pi.github], ['LINKEDIN', pi.linkedin]].filter(([, v]) => v).map(([k, v]) => <div key={k} style={{ fontSize: '.8rem', opacity: .85, marginBottom: 3 }}><span style={{ opacity: .55 }}>{k}:</span> <span style={{ color: k === 'ROLE' ? a || '#ffbd2e' : '#e2e8f0' }}>{v}</span></div>)}
          </div>
        </div>
        {bio && <Anim><TermBlk cmd="cat about.txt" g={g}><p style={{ color: '#ccc', lineHeight: 1.9, fontSize: '.84rem' }}>{bio}</p></TermBlk></Anim>}
        {skills.length > 0 && <Anim delay={.08}><TermBlk cmd="ls -la skills/" g={g}><div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>{skills.map((s, i) => <span key={i} style={{ background: g + '12', border: `1px solid ${g}44`, color: g, padding: '3px 11px', borderRadius: 4, fontSize: '.78rem' }}>{s.name}</span>)}</div></TermBlk></Anim>}
        {projects.length > 0 && <Anim delay={.12}><TermBlk cmd="git log --projects" g={g}>{projects.map((pr, i) => <div key={i} style={{ marginBottom: 18, borderLeft: `2px solid ${g}33`, paddingLeft: 13 }}><div style={{ color: a || '#ffbd2e', fontSize: '.72rem', marginBottom: 3 }}>commit {Math.random().toString(16).slice(2, 10)}</div><h3 style={{ color: '#fff', fontWeight: 700, fontSize: '.86rem', marginBottom: 3 }}>{pr.title}</h3><p style={{ color: '#888', fontSize: '.78rem', lineHeight: 1.6, marginBottom: 6 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ color: g, fontSize: '.72rem', marginBottom: 6 }}>Tech: {pr.techStack.join(' | ')}</div>}<div style={{ display: 'flex', gap: 12 }}>{pr.githubUrl && <a href={pr.githubUrl} style={{ color: g, textDecoration: 'none', fontSize: '.76rem' }}>[repo]</a>}{pr.liveUrl && <a href={pr.liveUrl} style={{ color: a || '#ffbd2e', textDecoration: 'none', fontSize: '.76rem' }}>[demo]</a>}</div></div>)}</TermBlk></Anim>}
        {experience.length > 0 && <Anim delay={.16}><TermBlk cmd="cat experience.json" g={g}><pre style={{ color: '#ccc', fontSize: '.76rem', lineHeight: 1.9, overflow: 'auto' }}>{JSON.stringify(experience.map(e => ({ role: e.role, company: e.company, period: `${e.startDate}-${e.current ? 'Present' : e.endDate}` })), null, 2)}</pre></TermBlk></Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'rgba(255,255,255,.04)',border:`1px solid ${p}33`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#f1f5f9',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ====== TEMPLATE 9 — CARDS / BENTO ====== */
function T9Cards({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{ fontFamily: `'${font}',sans-serif`, background: '#eef2ff', minHeight: '100vh', color: '#1e293b' }}>
      <header style={{ background: `linear-gradient(135deg,${p},#818cf8)`, padding: isMobile?'24px 16px':isTablet?'36px 20px':'56px 32px', color: '#fff' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          {pi.avatar && <img src={pi.avatar} alt="" style={{ width: 92, height: 92, borderRadius: 16, border: '3px solid rgba(255,255,255,.4)', objectFit: 'cover', flexShrink: 0 }} />}
          <div><h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(1.8rem,4vw,2.7rem)', fontWeight: 800, marginBottom: 4 }}>{pi.name}</h1><p style={{ opacity: .88, fontSize: '1.02rem', marginBottom: 12 }}>{pi.title}</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>{[pi.email, pi.location && '📍 ' + pi.location, pi.github && 'GitHub', pi.linkedin && 'LinkedIn'].filter(Boolean).map((it, i) => <span key={i} style={{ background: 'rgba(255,255,255,.2)', padding: '3px 12px', borderRadius: 20, fontSize: '.78rem' }}>{it}</span>)}</div></div>
        </div>
      </header>
      <main style={{ maxWidth: 1000, margin: '0 auto', padding: isMobile?'20px 16px':isTablet?'30px 20px':'36px 28px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(290px,1fr))', gap: 18 }}>
          {bio && <Anim style={{ gridColumn: 'span 2' }}><BentoCard p={p}><CardLbl l="About" p={p} /><p style={{ lineHeight: 1.9, color: '#475569' }}>{bio}</p></BentoCard></Anim>}
          {skills.length > 0 && <Anim delay={.06}><BentoCard p={p}><CardLbl l="Skills" p={p} /><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{skills.map((s, i) => <span key={i} style={{ background: p + '16', border: `1px solid ${p}33`, color: p, padding: '4px 12px', borderRadius: 16, fontSize: '.8rem', fontWeight: 600 }}>{s.name}</span>)}</div></BentoCard></Anim>}
          {projects.map((pr, i) => <Anim key={i} delay={i * .06}><BentoHoverCard p={p} a={a}><CardLbl l="Project" p={p} /><h3 style={{ fontWeight: 700, fontSize: '.98rem', marginBottom: 5 }}>{pr.title}</h3><p style={{ color: '#64748b', fontSize: '.84rem', lineHeight: 1.6, marginBottom: 9 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>{pr.techStack.map(t => <span key={t} style={{ background: '#f1f5f9', color: '#64748b', padding: '2px 7px', borderRadius: 8, fontSize: '.7rem' }}>{t}</span>)}</div>}<div style={{ display: 'flex', gap: 8 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.78rem', textDecoration: 'none', background: p + '15', padding: '2px 9px', borderRadius: 8 }}>GitHub</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.78rem', textDecoration: 'none', background: a + '15', padding: '2px 9px', borderRadius: 8 }}>Live</a>}</div></BentoHoverCard></Anim>)}
          {experience.length > 0 && <Anim delay={.1}><BentoCard p={p}><CardLbl l="Experience" p={p} />{experience.map((e, i) => <div key={i} style={{ marginBottom: 12 }}><h3 style={{ fontWeight: 700, fontSize: '.86rem' }}>{e.role}</h3><p style={{ color: p, fontSize: '.78rem' }}>{e.company}</p><p style={{ color: '#94a3b8', fontSize: '.73rem' }}>{e.startDate}–{e.current ? 'Present' : e.endDate}</p></div>)}</BentoCard></Anim>}
          {education.length > 0 && <Anim delay={.12}><BentoCard p={p}><CardLbl l="Education" p={p} />{education.map((e, i) => <div key={i} style={{ marginBottom: 10 }}><h3 style={{ fontWeight: 700, fontSize: '.86rem' }}>{e.degree}{e.field ? ' · ' + e.field : ''}</h3><p style={{ color: p, fontSize: '.78rem' }}>{e.institution}</p><p style={{ color: '#94a3b8', fontSize: '.73rem' }}>{e.startYear}–{e.endYear}{e.gpa ? ' · ' + e.gpa : ''}</p></div>)}</BentoCard></Anim>}
        </div>

        {certifications && certifications.length > 0 && (
          <section style={{marginBottom:40}}>
            <SecHead title="Certifications" p={p} a={a} />
            <div style={{display:'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(190px,1fr))', gap:12}}>
              {certifications.map((cert,i) => (
                <div key={i} style={{background:'#fff', border:`1px solid ${p}22`, borderRadius:12, padding:14, borderLeft:`3px solid ${p}`}}>
                  <div style={{fontWeight:700, fontSize:'.85rem', color:'#1e293b', marginBottom:3}}>{cert.name}</div>
                  {cert.issuer && <div style={{color:p, fontSize:'.76rem', fontWeight:600, marginBottom:2}}>{cert.issuer}</div>}
                  {cert.date && <div style={{fontSize:'.7rem', color:'#94a3b8'}}>📅 {cert.date}</div>}
                  {cert.url && <a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem', color:p, textDecoration:'none', display:'block', marginTop:3}}>View ↗</a>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

/* ====== TEMPLATE 10 — MAGAZINE ====== */
function T10Magazine({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{ fontFamily: `'${font}',sans-serif`, background: '#fff', minHeight: '100vh', color: '#111' }}>
      <div style={{ background: p, padding: '5px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ color: '#fff', fontSize: '.7rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase' }}>Portfolio</span><span style={{ color: 'rgba(255,255,255,.7)', fontSize: '.7rem' }}>{pi.email}</span></div>
      <header style={{ display: 'grid', gridTemplateColumns: isMobile?'1fr':'1fr 1fr', minHeight: 400 }}>
        <div style={{ padding: isMobile?'24px 16px':isTablet?'36px 20px':'54px 46px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ width: 46, height: 3, background: a, marginBottom: 18 }} />
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(2rem,4vw,3.4rem)', fontWeight: 700, lineHeight: 1.1, marginBottom: 10 }}>{pi.name || 'Your Name'}</h1>
          <p style={{ fontSize: '1.02rem', color: '#64748b', marginBottom: 22, fontStyle: 'italic' }}>{pi.title}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>{pi.email && <span style={{ fontSize: '.83rem', color: '#64748b' }}>✉ {pi.email}</span>}{pi.location && <span style={{ fontSize: '.83rem', color: '#64748b' }}>📍 {pi.location}</span>}{pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={{ fontSize: '.83rem', color: p, textDecoration: 'none' }}>↗ GitHub</a>}{pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={{ fontSize: '.83rem', color: p, textDecoration: 'none' }}>↗ LinkedIn</a>}</div>
        </div>
        <div style={{ background: `linear-gradient(135deg,${p}20,${a}20)`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>{pi.avatar ? <img src={pi.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ fontSize: '6rem', opacity: .1 }}>👤</div>}<div style={{ position: 'absolute', bottom: 20, right: 20, background: p, color: '#fff', padding: '7px 15px', fontSize: '.78rem', fontWeight: 700 }}>{pi.title?.split(' ')[0] || 'Developer'}</div></div>
      </header>
      <div style={{ borderTop: `3px solid ${p}`, margin: '0 36px' }} />
      <main style={{ maxWidth: 1000, margin: '0 auto', padding: isMobile?'24px 16px':isTablet?'36px 20px':'46px 36px', display: 'grid', gridTemplateColumns: isMobile?'1fr':'2fr 1fr', gap: 46 }}>
        <div>
          {bio && <Anim><div style={{ marginBottom: 38 }}><MagT t="Profile" p={p} a={a} /><p style={{ lineHeight: 2, color: '#374151', fontSize: '1rem' }}>{bio}</p></div></Anim>}
          {projects.length > 0 && <Anim delay={.1}><MagT t="Selected Work" p={p} a={a} />{projects.map((pr, i) => <Anim key={i} delay={i * .05}><div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: 22, marginBottom: 22 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}><h3 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: '1.08rem' }}>{pr.title}</h3><div style={{ display: 'flex', gap: 8 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.76rem', textDecoration: 'none' }}>GitHub</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.76rem', textDecoration: 'none' }}>Live ↗</a>}</div></div><p style={{ color: '#6b7280', lineHeight: 1.7, marginBottom: 7 }}>{pr.description}</p>{pr.techStack?.length > 0 && <p style={{ fontSize: '.78rem', color: p, fontWeight: 600 }}>{pr.techStack.join(' · ')}</p>}</div></Anim>)}</Anim>}
        </div>
        <aside>
          {skills.length > 0 && <Anim><div style={{ marginBottom: 30 }}><MagT t="Expertise" p={p} a={a} small /><div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>{skills.slice(0, 10).map((s, i) => <div key={i}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.8rem', color: '#374151', marginBottom: 4 }}><span style={{ fontWeight: 600 }}>{s.name}</span><span style={{ color: '#94a3b8' }}>{s.level}%</span></div><SkillBar level={s.level} color={p} delay={i} /></div>)}</div></div></Anim>}
          {experience.length > 0 && <Anim delay={.1}><MagT t="Experience" p={p} a={a} small />{experience.map((e, i) => <div key={i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid #f1f5f9' }}><h4 style={{ fontWeight: 700, fontSize: '.86rem', color: '#111' }}>{e.role}</h4><p style={{ color: p, fontSize: '.78rem', marginBottom: 2 }}>{e.company}</p><p style={{ color: '#94a3b8', fontSize: '.73rem' }}>{e.startDate}–{e.current ? 'Present' : e.endDate}</p></div>)}</Anim>}
          {education.length > 0 && <Anim delay={.15}><MagT t="Education" p={p} a={a} small />{education.map((e, i) => <div key={i} style={{ marginBottom: 12 }}><h4 style={{ fontWeight: 700, fontSize: '.84rem' }}>{e.degree}</h4><p style={{ color: p, fontSize: '.78rem' }}>{e.institution}</p><p style={{ color: '#94a3b8', fontSize: '.73rem' }}>{e.startYear}–{e.endYear}</p></div>)}</Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
        </aside>
      </main>
    </div>
  );
}

/* ══ SHARED PRIMITIVES ══ */
const PILL = { color: '#fff', background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,.25)', padding: '4px 13px', borderRadius: 20, fontSize: '.8rem', textDecoration: 'none', display: 'inline-block' };
const NEON_PILL = (c) => ({ color: c, background: c + '18', border: `1px solid ${c}55`, padding: '4px 12px', borderRadius: 4, fontSize: '.8rem', display: 'inline-block' });
const GLASS = (p) => ({ background: 'rgba(255,255,255,.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 20, padding: 26 });

function SecHead({ title, p, a }) { return <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.45rem', fontWeight: 700, color: p, borderBottom: `3px solid ${a}`, paddingBottom: 7, marginBottom: 22 }}>{title}</h2>; }
function GTitle({ t, p }) { return <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.05rem', fontWeight: 700, color: p, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}><span style={{ display: 'inline-block', width: 12, height: 3, background: p, borderRadius: 2 }} />{t}</h2>; }
function NeonSec({ title, g, children }) { return <section style={{ marginBottom: 32 }}><h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1rem', fontWeight: 700, color: g, marginBottom: 14, letterSpacing: '.07em' }}>{`// ${title}`}</h2>{children}</section>; }
function GradT({ title, p, a }) { return <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.5rem', fontWeight: 800, marginBottom: 16, background: `linear-gradient(135deg,${p},${a})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{title}</h2>; }
function AurT({ t, p }) { return <div style={{ fontSize: '.7rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: p, marginBottom: 12 }}>{t}</div>; }
function AuroraCard({ children, p, a }) { return <div style={{ background: 'rgba(255,255,255,.04)', backdropFilter: 'blur(16px)', border: `1px solid ${p}33`, borderRadius: 20, padding: 26 }}>{children}</div>; }
function DarkSec({ t, p, children }) { return <section><div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}><div style={{ width: 4, height: 18, background: p, borderRadius: 2 }} /><h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1rem', fontWeight: 700, color: '#f1f5f9' }}>{t}</h2></div>{children}</section>; }
function TermBlk({ cmd, g, children }) { return <div style={{ marginBottom: 24, border: `1px solid ${g}2a`, borderRadius: 6, overflow: 'hidden' }}><div style={{ background: g + '0a', padding: '5px 13px', borderBottom: `1px solid ${g}1a`, fontSize: '.76rem', color: g, opacity: .75 }}>$ {cmd}</div><div style={{ padding: '14px 18px' }}>{children}</div></div>; }
function CardLbl({ l, p }) { return <div style={{ fontSize: '.66rem', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: p, marginBottom: 11, display: 'flex', alignItems: 'center', gap: 5 }}><div style={{ width: 7, height: 7, borderRadius: 2, background: p }} />{l}</div>; }
function MagT({ t, p, a, small }) { return <div style={{ marginBottom: 14 }}><div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><div style={{ width: 22, height: 2, background: a }} /><h2 style={{ fontFamily: small ? 'DM Sans,sans-serif' : "'Playfair Display',serif", fontSize: small ? '.74rem' : '1.25rem', fontWeight: small ? 700 : 700, textTransform: small ? 'uppercase' : 'none', letterSpacing: small ? '.1em' : 'normal', color: small ? '#9ca3af' : '#111' }}>{t}</h2></div></div>; }
function BentoCard({ p, children }) { return <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 18, padding: 22, boxShadow: '0 2px 10px rgba(0,0,0,.05)' }}>{children}</div>; }
function BentoHoverCard({ p, a, children }) {
  const [h, setH] = useState(false);
  return <div style={{ background: '#fff', border: `1px solid ${h ? p : '#e2e8f0'}`, borderRadius: 18, padding: 22, boxShadow: h ? `0 12px 32px ${p}1a` : '0 2px 10px rgba(0,0,0,.05)', transform: h ? 'translateY(-4px)' : 'none', transition: 'all .3s' }} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}>{children}</div>;
}
function MinSec({ l, children }) { return <div style={{ marginBottom: 38 }}><div style={{ fontSize: '.66rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: '#9ca3af', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}><div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />{l}<div style={{ flex: 4, height: 1, background: '#e5e7eb' }} /></div>{children}</div>; }
function TL({ items, p, a }) { return <div style={{ paddingLeft: 18, borderLeft: `2px solid ${p}` }}>{items.map((it, i) => <Anim key={i} delay={i * .07}><div style={{ position: 'relative', paddingLeft: 18, marginBottom: 22 }}><div style={{ position: 'absolute', left: -25, top: 4, width: 11, height: 11, background: a, borderRadius: '50%', border: `2px solid ${p}` }} /><h3 style={{ fontWeight: 700, color: '#1e293b', marginBottom: 2, fontSize: '.9rem' }}>{it.title}</h3><p style={{ color: p, fontSize: '.84rem', marginBottom: 2 }}>{it.sub}</p><p style={{ fontSize: '.74rem', color: '#94a3b8', marginBottom: it.desc ? 3 : 0 }}>{it.date}</p>{it.desc && <p style={{ fontSize: '.84rem', color: '#64748b', lineHeight: 1.6 }}>{it.desc}</p>}</div></Anim>)}</div>; }
function DTL({ item, p }) { return <Anim><div style={{ paddingLeft: 16, borderLeft: `1px solid ${p}44`, marginBottom: 16, position: 'relative' }}><div style={{ position: 'absolute', left: -5, top: 5, width: 8, height: 8, borderRadius: '50%', background: p, boxShadow: `0 0 6px ${p}` }} /><h3 style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '.86rem', marginBottom: 2 }}>{item.title}</h3><p style={{ color: p, fontSize: '.78rem', marginBottom: 2 }}>{item.sub}</p><p style={{ fontSize: '.7rem', color: '#64748b' }}>{item.date}</p>{item.desc && <p style={{ color: '#94a3b8', fontSize: '.76rem', marginTop: 3, lineHeight: 1.6 }}>{item.desc}</p>}</div></Anim>; }
function ProjCard({ pr, p, a, i }) {
  const [h, setH] = useState(false);
  return <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderTop: `4px solid ${i % 2 === 0 ? p : a}`, borderRadius: 13, padding: 20, boxShadow: h ? `0 14px 36px ${p}20` : '0 2px 8px rgba(0,0,0,.05)', transform: h ? 'translateY(-4px)' : 'none', transition: 'all .3s' }} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}><h3 style={{ fontWeight: 700, marginBottom: 7 }}>{pr.title}</h3><p style={{ color: '#64748b', fontSize: '.86rem', lineHeight: 1.6, marginBottom: 10 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>{pr.techStack.map(t => <span key={t} style={{ background: '#f1f5f9', color: '#64748b', padding: '2px 7px', borderRadius: 7, fontSize: '.72rem' }}>{t}</span>)}</div>}<div style={{ display: 'flex', gap: 10 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.82rem', fontWeight: 600, textDecoration: 'none' }}>GitHub →</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.82rem', fontWeight: 600, textDecoration: 'none' }}>Live →</a>}</div></div>;
}
function NeonProjCard({ pr, g, a, i }) {
  const [h, setH] = useState(false);
  return <div style={{ background: 'rgba(255,255,255,.02)', border: `1px solid ${h ? g : g + '33'}`, borderRadius: 8, padding: 18, transition: 'all .3s', boxShadow: h ? `0 0 20px ${g}2a` : 'none' }} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}><div style={{ color: g, fontSize: '.7rem', marginBottom: 5 }}>{`// PROJECT_${String(i + 1).padStart(2, '0')}`}</div><h3 style={{ color: '#fff', fontWeight: 700, marginBottom: 7, fontSize: '.9rem' }}>{pr.title}</h3><p style={{ color: '#64748b', fontSize: '.8rem', lineHeight: 1.6, marginBottom: 10 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>{pr.techStack.map(t => <span key={t} style={{ background: 'rgba(255,255,255,.05)', color: '#94a3b8', padding: '2px 7px', borderRadius: 4, fontSize: '.7rem', fontFamily: 'monospace' }}>{t}</span>)}</div>}<div style={{ display: 'flex', gap: 10 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: g, fontSize: '.76rem', textDecoration: 'none' }}>[GitHub]</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.76rem', textDecoration: 'none' }}>[Live]</a>}</div></div>;
}
function GlassProjCard({ pr, p, a }) {
  const [h, setH] = useState(false);
  return <div style={{ background: h ? p + '15' : 'rgba(255,255,255,.04)', border: `1px solid ${h ? p + '55' : 'rgba(255,255,255,.1)'}`, borderRadius: 13, padding: 17, transition: 'all .3s' }} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}><h3 style={{ color: '#f1f5f9', fontWeight: 700, marginBottom: 7, fontSize: '.9rem' }}>{pr.title}</h3><p style={{ color: '#64748b', fontSize: '.8rem', lineHeight: 1.6, marginBottom: 9 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 9 }}>{pr.techStack.map(t => <span key={t} style={{ background: 'rgba(255,255,255,.06)', color: '#94a3b8', padding: '1px 6px', borderRadius: 7, fontSize: '.7rem' }}>{t}</span>)}</div>}<div style={{ display: 'flex', gap: 9 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.78rem', textDecoration: 'none' }}>GitHub →</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.78rem', textDecoration: 'none' }}>Live →</a>}</div></div>;
}
function GradProjCard({ pr, p, a }) {
  const [h, setH] = useState(false);
  return <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 15, padding: 21, overflow: 'hidden', position: 'relative', boxShadow: h ? `0 14px 36px ${p}22` : '0 4px 14px rgba(0,0,0,.06)', transform: h ? 'translateY(-5px)' : 'none', transition: 'all .3s' }} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}><div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg,${p},${a})` }} /><h3 style={{ fontWeight: 700, marginBottom: 7, paddingTop: 3 }}>{pr.title}</h3><p style={{ color: '#6b7280', fontSize: '.86rem', lineHeight: 1.6, marginBottom: 10 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>{pr.techStack.map(t => <span key={t} style={{ background: '#f3f4f6', color: '#6b7280', padding: '2px 8px', borderRadius: 8, fontSize: '.74rem' }}>{t}</span>)}</div>}<div style={{ display: 'flex', gap: 10 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.83rem', fontWeight: 600, textDecoration: 'none' }}>GitHub →</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.83rem', fontWeight: 600, textDecoration: 'none' }}>Live →</a>}</div></div>;
}
function DarkProjCard({ pr, p, a }) {
  const [h, setH] = useState(false);
  return <div style={{ background: '#111120', border: `1px solid ${h ? p : p + '33'}`, borderRadius: 11, padding: 17, transition: 'all .3s', boxShadow: h ? `0 0 20px ${p}1a` : 'none' }} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}><h3 style={{ color: '#f1f5f9', fontWeight: 700, marginBottom: 6, fontSize: '.9rem' }}>{pr.title}</h3><p style={{ color: '#64748b', fontSize: '.8rem', lineHeight: 1.6, marginBottom: 9 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 9 }}>{pr.techStack.map(t => <span key={t} style={{ background: p + '14', color: p, padding: '2px 7px', borderRadius: 6, fontSize: '.7rem' }}>{t}</span>)}</div>}<div style={{ display: 'flex', gap: 9 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.76rem', textDecoration: 'none' }}>GitHub →</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.76rem', textDecoration: 'none' }}>Live →</a>}</div></div>;
}
function AuroraProjCard({ pr, p, a }) {
  const [h, setH] = useState(false);
  return <div style={{ background: h ? p + '0e' : 'rgba(255,255,255,.03)', border: `1px solid ${h ? p : p + '22'}`, borderRadius: 12, padding: 17, transition: 'all .3s' }} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}><h3 style={{ color: '#f1f5f9', fontWeight: 700, marginBottom: 6, fontSize: '.9rem' }}>{pr.title}</h3><p style={{ color: '#64748b', fontSize: '.8rem', lineHeight: 1.6, marginBottom: 9 }}>{pr.description}</p>{pr.techStack?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 9 }}>{pr.techStack.map(t => <span key={t} style={{ background: a + '14', color: a, padding: '2px 7px', borderRadius: 8, fontSize: '.7rem' }}>{t}</span>)}</div>}<div style={{ display: 'flex', gap: 9 }}>{pr.githubUrl && <a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{ color: p, fontSize: '.77rem', textDecoration: 'none' }}>GitHub →</a>}{pr.liveUrl && <a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{ color: a, fontSize: '.77rem', textDecoration: 'none' }}>Live →</a>}</div></div>;
}

/* ═══════════════════════════════════════════════════════
   TEMPLATE 11 — COSMIC (Particle stars + floating cards)
═══════════════════════════════════════════════════════ */
function T11Cosmic({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const canvasRef = useRef();
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
    const stars = Array.from({length:120},() => ({ x:Math.random()*canvas.width, y:Math.random()*canvas.height, r:Math.random()*1.5+0.2, speed:Math.random()*0.3+0.1, opacity:Math.random() }));
    let raf;
    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      stars.forEach(s => {
        s.y -= s.speed; if (s.y < 0) { s.y = canvas.height; s.x = Math.random()*canvas.width; }
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
        ctx.fillStyle = `rgba(255,255,255,${s.opacity})`; ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="tmpl-root" style={{ fontFamily:`'${font}',sans-serif`, background:'#000010', minHeight:'100vh', color:'#e2e8f0', position:'relative', overflow:'hidden' }}>
      <canvas ref={canvasRef} style={{ position:'fixed', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', top:'15%', left:'5%', width:300, height:300, borderRadius:'50%', background:`radial-gradient(${p}33,transparent 70%)`, pointerEvents:'none', zIndex:0, animation:'float 8s ease-in-out infinite' }}/>
      <div style={{ position:'fixed', bottom:'10%', right:'5%', width:250, height:250, borderRadius:'50%', background:`radial-gradient(${a}22,transparent 70%)`, pointerEvents:'none', zIndex:0, animation:'float 11s ease-in-out infinite reverse' }}/>

      <div style={{ position:'relative', zIndex:1, maxWidth: isMobile?'100%':960, margin:'0 auto', padding: `${isMobile?'32px 16px':isTablet?'48px 22px':'70px 32px'}` }}>
        <Anim>
          <div style={{ textAlign:'center', marginBottom:64 }}>
            <div style={{ fontSize:'.72rem', fontWeight:700, letterSpacing:'.2em', color:p, textTransform:'uppercase', marginBottom:16, opacity:.8 }}>✦ PORTFOLIO ✦</div>
            {pi.avatar && (
              <div style={{ position:'relative', display:'inline-block', marginBottom:24 }}>
                <div style={{ position:'absolute', inset:-6, borderRadius:'50%', background:`conic-gradient(${p},${a},transparent,${p})`, animation:'spin 6s linear infinite', opacity:.6 }}/>
                <img src={pi.avatar} alt="" style={{ width:108, height:108, borderRadius:'50%', objectFit:'cover', display:'block', position:'relative', zIndex:1, border:`3px solid ${p}88` }}/>
              </div>
            )}
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'clamp(2.2rem,5vw,3.8rem)', fontWeight:800, background:`linear-gradient(135deg,#fff 20%,${p} 50%,${a} 80%)`, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginBottom:10 }}>{pi.name||'Cosmic Developer'}</h1>
            <p style={{ color:'#94a3b8', fontSize:'1.08rem', marginBottom:24 }}>{pi.title}</p>
            <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
              {[pi.email && {l:pi.email, href:`mailto:${pi.email}`}, pi.location && {l:'📍 '+pi.location}, pi.github && {l:'GitHub ↗', href:pi.github}, pi.linkedin && {l:'LinkedIn ↗', href:pi.linkedin}].filter(Boolean).map((it,i)=>(
                it.href ? <a key={i} href={it.href} target="_blank" rel="noreferrer" style={{ color:p, background:p+'18', border:`1px solid ${p}44`, padding:'5px 15px', borderRadius:20, fontSize:'.82rem', textDecoration:'none', backdropFilter:'blur(8px)' }}>{it.l}</a>
                : <span key={i} style={{ color:'#94a3b8', background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.1)', padding:'5px 14px', borderRadius:20, fontSize:'.82rem', backdropFilter:'blur(8px)' }}>{it.l}</span>
              ))}
            </div>
          </div>
        </Anim>


        {certifications && certifications.length > 0 && (
          <section style={{marginBottom:40}}>
            <SecHead title="Certifications" p={p} a={a} />
            <div style={{display:'grid', gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(190px,1fr))', gap:12}}>
              {certifications.map((cert,i) => (
                <div key={i} style={{background:'rgba(255,255,255,.04)', border:`1px solid ${p}33`, borderRadius:12, padding:14, borderLeft:`3px solid ${p}`}}>
                  <div style={{fontWeight:700, fontSize:'.85rem', color:'#f1f5f9', marginBottom:3}}>{cert.name}</div>
                  {cert.issuer && <div style={{color:p, fontSize:'.76rem', fontWeight:600, marginBottom:2}}>{cert.issuer}</div>}
                  {cert.date && <div style={{fontSize:'.7rem', color:'#94a3b8'}}>📅 {cert.date}</div>}
                  {cert.url && <a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem', color:p, textDecoration:'none', display:'block', marginTop:3}}>View ↗</a>}
                </div>
              ))}
            </div>
          </section>
        )}
        {bio && <Anim delay={.1} style={{marginBottom:28}}><CosmicCard p={p} a={a}><CosmicTitle t="About" p={p}/><p style={{lineHeight:1.9,color:'#94a3b8'}}>{bio}</p></CosmicCard></Anim>}

        {skills.length>0 && <Anim delay={.15} style={{marginBottom:28}}><CosmicCard p={p} a={a}><CosmicTitle t="Skills" p={p}/>
          <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(160px,1fr))',gap:10}}>
            {skills.map((s,i)=>(
              <Anim key={i} delay={i*.04}>
                <div style={{background:`linear-gradient(135deg,${p}18,${a}0a)`, border:`1px solid ${p}33`, borderRadius:10, padding:'10px 14px'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}><span style={{color:'#f1f5f9',fontSize:'.82rem',fontWeight:600}}>{s.name}</span><span style={{color:p,fontSize:'.7rem'}}>{s.level}%</span></div>
                  <SkillBar level={s.level} color={p} delay={i}/>
                </div>
              </Anim>
            ))}
          </div>
        </CosmicCard></Anim>}

        {projects.length>0 && <Anim delay={.2} style={{marginBottom:28}}><CosmicCard p={p} a={a}><CosmicTitle t="Projects" p={p}/>
          <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(250px,1fr))',gap:16}}>
            {projects.map((pr,i)=><CosmicProjCard key={i} pr={pr} p={p} a={a} i={i}/>)}
          </div>
        </CosmicCard></Anim>}

        {experience.length>0 && <Anim delay={.25} style={{marginBottom:28}}><CosmicCard p={p} a={a}><CosmicTitle t="Experience" p={p}/>
          {experience.map((e,i)=><DTL key={i} item={{title:e.role,sub:e.company,date:`${e.startDate}–${e.current?'Present':e.endDate}`,desc:e.description}} p={p}/>)}
        </CosmicCard></Anim>}

        {education.length>0 && <Anim delay={.28} style={{marginBottom:28}}><CosmicCard p={p} a={a}><CosmicTitle t="Education" p={p}/>
          {education.map((e,i)=><DTL key={i} item={{title:`${e.degree}${e.field?' in '+e.field:''}`,sub:e.institution,date:`${e.startYear}–${e.endYear}`,desc:e.gpa?'GPA: '+e.gpa:''}} p={p}/>)}
        </CosmicCard></Anim>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TEMPLATE 12 — TIMELINE (Horizontal scrolling story)
═══════════════════════════════════════════════════════ */
function T12Timeline({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{fontFamily:`'${font}',sans-serif`, background:'#f8f7f4', minHeight:'100vh', color:'#1e293b'}}>
      {/* Hero strip */}
      <header style={{background:`linear-gradient(160deg,${p} 0%,${a} 100%)`, padding: isMobile?'32px 16px':isTablet?'48px 22px':'72px 48px', color:'#fff', position:'relative', overflow:'hidden'}}>
        <div style={{position:'absolute',top:0,right:0,width:'40%',height:'100%',background:'rgba(255,255,255,.06)',clipPath:'polygon(20% 0%,100% 0%,100% 100%,0% 100%)'}}/>
        <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',position:'relative',display:'flex',gap:32,alignItems:'center',flexWrap:'wrap'}}>
          {pi.avatar && <img src={pi.avatar} alt="" style={{width:100,height:100,borderRadius:'50%',border:'4px solid rgba(255,255,255,.45)',objectFit:'cover',flexShrink:0}}/>}
          <div style={{animation:'fadeUp .8s ease'}}>
            <div style={{fontSize:'.7rem',letterSpacing:'.18em',textTransform:'uppercase',opacity:.7,marginBottom:8}}>Portfolio · {new Date().getFullYear()}</div>
            <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(2rem,4.5vw,3rem)',fontWeight:800,marginBottom:6}}>{pi.name||'Your Name'}</h1>
            <p style={{opacity:.88,fontSize:'1.05rem',marginBottom:18}}>{pi.title}</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:9}}>
              {pi.email && <a href={`mailto:${pi.email}`} style={PILL}>{pi.email}</a>}
              {pi.location && <span style={PILL}>📍 {pi.location}</span>}
              {pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={PILL}>GitHub</a>}
              {pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={PILL}>LinkedIn</a>}
            </div>
          </div>
        </div>
      </header>

      <main style={{maxWidth: isMobile?'100%':900,margin:'0 auto',padding: mpad(isMobile,isTablet)}}>
        {bio && <Anim><div style={{marginBottom:48,padding:28,background:'#fff',borderRadius:18,boxShadow:'0 4px 24px rgba(0,0,0,.07)',borderLeft:`5px solid ${p}`}}><h2 style={{fontFamily:'Syne,sans-serif',color:p,fontSize:'1.3rem',marginBottom:12}}>About Me</h2><p style={{lineHeight:1.9,color:'#475569'}}>{bio}</p></div></Anim>}

        {skills.length>0 && <Anim delay={.08}><div style={{marginBottom:48}}>
          <h2 style={{fontFamily:'Syne,sans-serif',color:p,fontSize:'1.3rem',marginBottom:20,borderBottom:`2px solid ${a}`,paddingBottom:8}}>Skills</h2>
          <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
            {skills.map((s,i)=><Anim key={i} delay={i*.04}><div style={{display:'flex',alignItems:'center',gap:8,background:'#fff',padding:'8px 16px',borderRadius:20,boxShadow:'0 2px 8px rgba(0,0,0,.06)',border:`1px solid ${p}22`}}><div style={{width:10,height:10,borderRadius:'50%',background:`conic-gradient(${p} ${s.level*3.6}deg,#e2e8f0 0)`}}/>  <span style={{fontWeight:600,fontSize:'.85rem'}}>{s.name}</span></div></Anim>)}
          </div>
        </div></Anim>}

        {/* Timeline experience */}
        {experience.length>0 && <Anim delay={.12}><div style={{marginBottom:48}}>
          <h2 style={{fontFamily:'Syne,sans-serif',color:p,fontSize:'1.3rem',marginBottom:28,borderBottom:`2px solid ${a}`,paddingBottom:8}}>Experience</h2>
          <div style={{position:'relative',paddingLeft:32,borderLeft:`3px solid ${p}22`}}>
            {experience.map((e,i)=>(
              <Anim key={i} delay={i*.1}>
                <div style={{position:'relative',marginBottom:36}}>
                  <div style={{position:'absolute',left:-43,top:6,width:18,height:18,borderRadius:'50%',background:i===0?p:a,border:'3px solid #f8f7f4',boxShadow:`0 0 0 3px ${i===0?p:a}33`}}/>
                  <div style={{background:'#fff',borderRadius:14,padding:22,boxShadow:'0 4px 20px rgba(0,0,0,.07)'}}>
                    <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8,marginBottom:4}}>
                      <h3 style={{fontWeight:700,fontSize:'1rem'}}>{e.role}</h3>
                      <span style={{background:p+'15',color:p,padding:'2px 10px',borderRadius:20,fontSize:'.74rem',fontWeight:600}}>{e.startDate}–{e.current?'Present':e.endDate}</span>
                    </div>
                    <p style={{color:p,fontWeight:600,fontSize:'.88rem',marginBottom:6}}>{e.company}</p>
                    {e.description && <p style={{color:'#64748b',fontSize:'.84rem',lineHeight:1.6}}>{e.description}</p>}
                  </div>
                </div>
              </Anim>
            ))}
          </div>
        </div></Anim>}

        {projects.length>0 && <Anim delay={.15}><div style={{marginBottom:48}}>
          <h2 style={{fontFamily:'Syne,sans-serif',color:p,fontSize:'1.3rem',marginBottom:20,borderBottom:`2px solid ${a}`,paddingBottom:8}}>Projects</h2>
          <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(260px,1fr))',gap:18}}>
            {projects.map((pr,i)=><TLProjCard key={i} pr={pr} p={p} a={a} i={i}/>)}
          </div>
        </div></Anim>}

        {education.length>0 && <Anim delay={.18}><div>
          <h2 style={{fontFamily:'Syne,sans-serif',color:p,fontSize:'1.3rem',marginBottom:24,borderBottom:`2px solid ${a}`,paddingBottom:8}}>Education</h2>
          {education.map((e,i)=>(
            <Anim key={i} delay={i*.07}>
              <div style={{display:'flex',gap:20,marginBottom:20,background:'#fff',borderRadius:12,padding:18,boxShadow:'0 2px 10px rgba(0,0,0,.05)'}}>
                <div style={{width:48,height:48,borderRadius:12,background:`linear-gradient(135deg,${p},${a})`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:'1.3rem'}}>🎓</div>
                <div>
                  <h3 style={{fontWeight:700,fontSize:'.92rem',marginBottom:2}}>{e.degree}{e.field?' in '+e.field:''}</h3>
                  <p style={{color:p,fontSize:'.84rem',marginBottom:2}}>{e.institution}</p>
                  <p style={{color:'#94a3b8',fontSize:'.76rem'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p>
                </div>
              </div>
            </Anim>
          ))}
        </div></Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </main>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TEMPLATE 13 — SPOTLIGHT (hero spotlight effect)
═══════════════════════════════════════════════════════ */
function T13Spotlight({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const [mouse, setMouse] = useState({ x:50, y:50 });
  const heroRef = useRef();
  const handleMouse = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setMouse({ x: ((e.clientX-rect.left)/rect.width)*100, y: ((e.clientY-rect.top)/rect.height)*100 });
  };
  return (
    <div className="tmpl-root" style={{fontFamily:`'${font}',sans-serif`, background:'#08080f', minHeight:'100vh', color:'#e2e8f0'}}>
      {/* Spotlight hero */}
      <header ref={heroRef} onMouseMove={handleMouse} style={{minHeight:'60vh',padding: isMobile?'32px 16px':isTablet?'48px 22px':'80px 40px',position:'relative',overflow:'hidden',display:'flex',alignItems:'center',cursor:'crosshair'}}>
        <div style={{position:'absolute',inset:0,background:`radial-gradient(circle 500px at ${mouse.x}% ${mouse.y}%, ${p}22 0%, transparent 70%)`,transition:'background .1s',pointerEvents:'none'}}/>
        <div style={{position:'absolute',inset:0,backgroundImage:`radial-gradient(${p}0a 1px, transparent 1px)`,backgroundSize:'30px 30px',pointerEvents:'none'}}/>
        <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',position:'relative',zIndex:1,textAlign:'center',width:'100%'}}>
          {pi.avatar && <img src={pi.avatar} alt="" style={{width:96,height:96,borderRadius:'50%',border:`3px solid ${p}`,objectFit:'cover',marginBottom:24,animation:'float 4s ease-in-out infinite'}}/>}
          <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(2.5rem,6vw,5rem)',fontWeight:800,lineHeight:1.05,marginBottom:12,color:'#fff',textShadow:`0 0 60px ${p}55`}}>{pi.name||'Developer'}</h1>
          <p style={{color:p,fontSize:'1.2rem',fontWeight:600,marginBottom:28}}>{pi.title}</p>
          <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
            {pi.email && <a href={`mailto:${pi.email}`} style={{color:p,background:p+'18',border:`1px solid ${p}44`,padding:'6px 16px',borderRadius:20,fontSize:'.84rem',textDecoration:'none'}}>{pi.email}</a>}
            {pi.location && <span style={{color:'#94a3b8',background:'rgba(255,255,255,.05)',border:'1px solid rgba(255,255,255,.1)',padding:'6px 14px',borderRadius:20,fontSize:'.84rem'}}>📍 {pi.location}</span>}
            {pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={{color:a,background:a+'18',border:`1px solid ${a}44`,padding:'6px 15px',borderRadius:20,fontSize:'.84rem',textDecoration:'none'}}>GitHub ↗</a>}
            {pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={{color:'#60a5fa',background:'rgba(96,165,250,.1)',border:'1px solid rgba(96,165,250,.3)',padding:'6px 14px',borderRadius:20,fontSize:'.84rem',textDecoration:'none'}}>LinkedIn ↗</a>}
          </div>
        </div>
      </header>

      <main style={{maxWidth:920,margin:'0 auto',padding:'0 32px 64px'}}>
        {bio && <Anim><SpotCard p={p}><SpotTitle t="About Me" p={p}/><p style={{lineHeight:1.9,color:'#94a3b8'}}>{bio}</p></SpotCard></Anim>}

        {skills.length>0 && <Anim delay={.1}><SpotCard p={p}><SpotTitle t="Skills" p={p}/>
          <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
            {skills.map((s,i)=><span key={i} style={{background:`${p}18`,border:`1px solid ${p}44`,color:p,padding:'6px 15px',borderRadius:20,fontSize:'.84rem',fontWeight:500}}>{s.name}</span>)}
          </div>
        </SpotCard></Anim>}

        {projects.length>0 && <Anim delay={.15}><SpotCard p={p}><SpotTitle t="Projects" p={p}/>
          <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))',gap:16}}>
            {projects.map((pr,i)=><SpotProjCard key={i} pr={pr} p={p} a={a}/>)}
          </div>
        </SpotCard></Anim>}

        {(experience.length>0||education.length>0) && <Anim delay={.2}>
          <div style={{display:'grid',gridTemplateColumns:experience.length&&education.length?'1fr 1fr':'1fr',gap:20}}>
            {experience.length>0 && <SpotCard p={p}><SpotTitle t="Experience" p={p}/>{experience.map((e,i)=><DTL key={i} item={{title:e.role,sub:e.company,date:`${e.startDate}–${e.current?'Present':e.endDate}`,desc:e.description}} p={p}/>)}</SpotCard>}
            {education.length>0 && <SpotCard p={p}><SpotTitle t="Education" p={p}/>{education.map((e,i)=><DTL key={i} item={{title:`${e.degree}${e.field?' in '+e.field:''}`,sub:e.institution,date:`${e.startYear}–${e.endYear}`,desc:e.gpa?'GPA: '+e.gpa:''}} p={p}/>)}</SpotCard>}
          </div>
        </Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'rgba(255,255,255,.04)',border:`1px solid ${p}33`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#f1f5f9',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </main>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TEMPLATE 14 — WAVES (animated CSS wave sections)
═══════════════════════════════════════════════════════ */
function T14Waves({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{fontFamily:`'${font}',sans-serif`, background:'#fff', minHeight:'100vh', color:'#1e293b', overflowX:'hidden'}}>
      <style>{`
        @keyframes wave1{0%,100%{d:path("M0,60 C150,100 350,0 500,60 C650,120 850,20 1000,60 L1000,120 L0,120 Z")} 50%{d:path("M0,80 C150,20 350,110 500,80 C650,50 850,110 1000,80 L1000,120 L0,120 Z")}}
        .wave-div svg path { animation: none; }
      `}</style>
      {/* Wave Header */}
      <header style={{background:`linear-gradient(135deg,${p} 0%,${a} 100%)`,paddingTop:80,paddingBottom:80,paddingLeft:40,paddingRight:40,color:'#fff',position:'relative',textAlign:'center'}}>
        {pi.avatar && <img src={pi.avatar} alt="" style={{width:96,height:96,borderRadius:'50%',border:'4px solid rgba(255,255,255,.4)',objectFit:'cover',marginBottom:20,animation:'float 4s ease-in-out infinite'}}/>}
        <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(2rem,5vw,3.5rem)',fontWeight:800,marginBottom:8}}>{pi.name||'Your Name'}</h1>
        <p style={{opacity:.88,fontSize:'1.1rem',marginBottom:22}}>{pi.title}</p>
        <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
          {[pi.email,pi.location&&'📍 '+pi.location,pi.github&&'GitHub',pi.linkedin&&'LinkedIn'].filter(Boolean).map((it,i)=><span key={i} style={{background:'rgba(255,255,255,.22)',padding:'5px 15px',borderRadius:20,fontSize:'.82rem'}}>{it}</span>)}
        </div>
        {/* Wave SVG */}
        <svg style={{position:'absolute',bottom:-1,left:0,width:'100%'}} viewBox="0 0 1000 60" preserveAspectRatio="none">
          <path d="M0,30 C200,60 400,0 600,30 C800,60 900,10 1000,30 L1000,60 L0,60 Z" fill="#fff"/>
        </svg>
      </header>

      <main style={{maxWidth: isMobile?'100%':900,margin:'0 auto',padding: isMobile?'20px 16px':isTablet?'30px 20px':'40px 32px'}}>
        {bio && <Anim><WaveCard p={p} a={a}><WTitle t="About Me" p={p} a={a}/><p style={{lineHeight:1.9,color:'#475569'}}>{bio}</p></WaveCard></Anim>}

        {skills.length>0 && <Anim delay={.08}><WaveCard p={p} a={a}><WTitle t="Skills" p={p} a={a}/>
          <div style={{display:'flex',flexWrap:'wrap',gap:11}}>
            {skills.map((s,i)=><Anim key={i} delay={i*.03}><div style={{display:'flex',alignItems:'center',gap:7,padding:'6px 14px',background:`linear-gradient(135deg,${p}15,${a}0a)`,border:`1px solid ${p}22`,borderRadius:20}}>
              <div style={{width:8,height:8,borderRadius:'50%',background:p}}/>
              <span style={{fontSize:'.84rem',fontWeight:600}}>{s.name}</span>
            </div></Anim>)}
          </div>
        </WaveCard></Anim>}

        {projects.length>0 && <Anim delay={.12}><WaveCard p={p} a={a}><WTitle t="Projects" p={p} a={a}/>
          <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))',gap:18}}>
            {projects.map((pr,i)=><WaveProjCard key={i} pr={pr} p={p} a={a}/>)}
          </div>
        </WaveCard></Anim>}

        {/* Colored wave section for experience */}
        {experience.length>0 && (
          <Anim delay={.16}>
            <div style={{position:'relative',margin:'32px -32px',padding: isMobile?'24px 16px':isTablet?'36px 20px':'48px 64px',background:`linear-gradient(135deg,${p}12,${a}08)`}}>
              <svg style={{position:'absolute',top:-1,left:0,width:'100%'}} viewBox="0 0 1000 40" preserveAspectRatio="none">
                <path d="M0,20 C250,40 500,0 750,20 C900,30 950,10 1000,20 L1000,0 L0,0 Z" fill="#fff"/>
              </svg>
              <h2 style={{fontFamily:'Syne,sans-serif',fontSize:'1.3rem',fontWeight:700,color:p,marginBottom:22}}>Experience</h2>
              <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(260px,1fr))',gap:16}}>
                {experience.map((e,i)=>(
                  <Anim key={i} delay={i*.08}>
                    <div style={{background:'#fff',borderRadius:12,padding:18,boxShadow:'0 4px 16px rgba(0,0,0,.07)'}}>
                      <h3 style={{fontWeight:700,fontSize:'.9rem',marginBottom:3}}>{e.role}</h3>
                      <p style={{color:p,fontSize:'.83rem',marginBottom:3}}>{e.company}</p>
                      <p style={{color:'#94a3b8',fontSize:'.74rem',marginBottom:e.description?6:0}}>{e.startDate}–{e.current?'Present':e.endDate}</p>
                      {e.description && <p style={{color:'#64748b',fontSize:'.8rem',lineHeight:1.6}}>{e.description}</p>}
                    </div>
                  </Anim>
                ))}
              </div>
              <svg style={{position:'absolute',bottom:-1,left:0,width:'100%'}} viewBox="0 0 1000 40" preserveAspectRatio="none">
                <path d="M0,20 C250,0 500,40 750,20 C900,10 950,30 1000,20 L1000,40 L0,40 Z" fill="#fff"/>
              </svg>
            </div>
          </Anim>
        )}

        {education.length>0 && <Anim delay={.18}><WaveCard p={p} a={a}><WTitle t="Education" p={p} a={a}/>
          {education.map((e,i)=><div key={i} style={{display:'flex',gap:14,marginBottom:14,paddingBottom:14,borderBottom:i<education.length-1?'1px solid #f1f5f9':'none'}}>
            <div style={{width:40,height:40,borderRadius:10,background:`linear-gradient(135deg,${p},${a})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',flexShrink:0}}>🎓</div>
            <div><h3 style={{fontWeight:700,fontSize:'.9rem',marginBottom:2}}>{e.degree}{e.field?' in '+e.field:''}</h3><p style={{color:p,fontSize:'.82rem'}}>{e.institution}</p><p style={{color:'#94a3b8',fontSize:'.74rem'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div>
          </div>)}
        </WaveCard></Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </main>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TEMPLATE 15 — HEXTECH (hexagon grid + neon accents)
═══════════════════════════════════════════════════════ */
function T15Hextech({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  return (
    <div className="tmpl-root" style={{fontFamily:`'${font}',sans-serif`, background:'#060810', minHeight:'100vh', color:'#e2e8f0', position:'relative', overflow:'hidden'}}>
      {/* Hex bg */}
      <svg style={{position:'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',opacity:.07,zIndex:0}} xmlns="http://www.w3.org/2000/svg">
        <defs><pattern id="hex" width="56" height="48" patternUnits="userSpaceOnUse"><polygon points="14,2 42,2 56,24 42,46 14,46 0,24" fill="none" stroke={p} strokeWidth="1"/><polygon points="14,2 42,2 56,24 42,46 14,46 0,24" fill="none" stroke={p} strokeWidth="1" transform="translate(28,24)"/></pattern></defs>
        <rect width="100%" height="100%" fill="url(#hex)"/>
      </svg>

      <div style={{position:'relative',zIndex:1,maxWidth:980,margin:'0 auto',padding: `${isMobile?'32px 16px':isTablet?'40px 22px':'60px 32px'}`}}>
        {/* Header */}
        <Anim>
          <div style={{display:'flex',gap:32,alignItems:'center',flexWrap:'wrap',marginBottom:56,padding: isMobile?'20px 16px':isTablet?'30px 20px':'36px 40px',background:'rgba(255,255,255,.03)',border:`1px solid ${p}33`,borderRadius:20,backdropFilter:'blur(16px)',position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',top:-40,right:-40,width:200,height:200,borderRadius:'50%',background:`radial-gradient(${p}33,transparent 70%)`,pointerEvents:'none'}}/>
            {pi.avatar && <div style={{position:'relative',flexShrink:0}}>
              <div style={{position:'absolute',inset:-3,borderRadius:'50%',background:`conic-gradient(${p},transparent,${a},transparent,${p})`,animation:'spin 8s linear infinite'}}/>
              <img src={pi.avatar} alt="" style={{width:96,height:96,borderRadius:'50%',objectFit:'cover',border:`3px solid ${p}88`,display:'block',position:'relative',zIndex:1}}/>
            </div>}
            <div style={{flex:1}}>
              <div style={{fontSize:'.68rem',fontWeight:700,letterSpacing:'.2em',color:p,textTransform:'uppercase',marginBottom:10,opacity:.8}}>◆ HEXTECH PORTFOLIO ◆</div>
              <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(1.9rem,4vw,3rem)',fontWeight:800,color:'#fff',marginBottom:6,textShadow:`0 0 40px ${p}55`}}>{pi.name||'Developer'}</h1>
              <p style={{color:p,fontWeight:600,marginBottom:16}}>{pi.title}</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
                {pi.email && <a href={`mailto:${pi.email}`} style={{color:p,background:p+'18',border:`1px solid ${p}44`,padding:'4px 13px',borderRadius:6,fontSize:'.78rem',textDecoration:'none'}}>{pi.email}</a>}
                {pi.location && <span style={{color:'#94a3b8',background:'rgba(255,255,255,.05)',border:'1px solid rgba(255,255,255,.1)',padding:'4px 12px',borderRadius:6,fontSize:'.78rem'}}>📍 {pi.location}</span>}
                {pi.github && <a href={pi.github} target="_blank" rel="noreferrer" style={{color:a,background:a+'18',border:`1px solid ${a}44`,padding:'4px 13px',borderRadius:6,fontSize:'.78rem',textDecoration:'none'}}>GitHub ↗</a>}
                {pi.linkedin && <a href={pi.linkedin} target="_blank" rel="noreferrer" style={{color:'#60a5fa',background:'rgba(96,165,250,.1)',border:'1px solid rgba(96,165,250,.3)',padding:'4px 12px',borderRadius:6,fontSize:'.78rem',textDecoration:'none'}}>LinkedIn ↗</a>}
              </div>
            </div>
          </div>
        </Anim>

        {bio && <Anim delay={.1} style={{marginBottom:24}}><HexCard p={p} a={a}><HexTitle t="ABOUT.EXE" p={p}/><p style={{color:'#94a3b8',lineHeight:1.9}}>{bio}</p></HexCard></Anim>}

        {skills.length>0 && <Anim delay={.14} style={{marginBottom:24}}><HexCard p={p} a={a}><HexTitle t="SKILL_TREE" p={p}/>
          <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(150px,1fr))',gap:10}}>
            {skills.map((s,i)=>(
              <Anim key={i} delay={i*.04}>
                <div style={{padding:'10px 12px',background:`${p}10`,border:`1px solid ${p}33`,borderRadius:8,clipPath:'none',position:'relative',overflow:'hidden'}}>
                  <div style={{position:'absolute',top:0,left:0,height:2,background:`linear-gradient(90deg,${p},${a})`,width:`${s.level}%`,transition:'width 1.2s ease'}}/>
                  <span style={{color:'#f1f5f9',fontSize:'.8rem',fontWeight:600,display:'block',marginTop:4}}>{s.name}</span>
                  <span style={{color:p,fontSize:'.68rem'}}>{s.level}%</span>
                </div>
              </Anim>
            ))}
          </div>
        </HexCard></Anim>}

        {projects.length>0 && <Anim delay={.18} style={{marginBottom:24}}><HexCard p={p} a={a}><HexTitle t="PROJECTS.DB" p={p}/>
          <div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(252px,1fr))',gap:14}}>
            {projects.map((pr,i)=><HexProjCard key={i} pr={pr} p={p} a={a} i={i}/>)}
          </div>
        </HexCard></Anim>}

        {(experience.length>0||education.length>0) && <Anim delay={.22}>
          <div style={{display:'grid',gridTemplateColumns:experience.length&&education.length?'1fr 1fr':'1fr',gap:20}}>
            {experience.length>0 && <HexCard p={p} a={a}><HexTitle t="CAREER.LOG" p={p}/>{experience.map((e,i)=><DTL key={i} item={{title:e.role,sub:e.company,date:`${e.startDate}–${e.current?'Now':e.endDate}`,desc:e.description}} p={p}/>)}</HexCard>}
            {education.length>0 && <HexCard p={p} a={a}><HexTitle t="EDUCATION.DB" p={p}/>{education.map((e,i)=><DTL key={i} item={{title:`${e.degree}${e.field?' in '+e.field:''}`,sub:e.institution,date:`${e.startYear}–${e.endYear}`,desc:e.gpa?'GPA: '+e.gpa:''}} p={p}/>)}</HexCard>}
          </div>
        </Anim>}
        {certifications&&certifications.length>0&&<div style={{marginTop:36}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'rgba(255,255,255,.04)',border:`1px solid ${p}33`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#f1f5f9',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}
function CosmicCard({ p, a, children }) { return <div style={{background:'rgba(255,255,255,.04)',backdropFilter:'blur(20px)',border:`1px solid ${p}33`,borderRadius:20,padding:28,position:'relative',overflow:'hidden'}}><div style={{position:'absolute',top:0,right:0,width:100,height:100,borderRadius:'50%',background:`radial-gradient(${a}22,transparent 70%)`,pointerEvents:'none'}}/>{children}</div>; }
function CosmicTitle({ t, p }) { return <h2 style={{fontFamily:'Syne,sans-serif',fontSize:'1.1rem',fontWeight:700,color:p,marginBottom:16,letterSpacing:'.06em'}}>{t}</h2>; }
function CosmicProjCard({ pr, p, a, i }) {
  const [h,setH]=useState(false);
  return <div style={{background:h?`linear-gradient(135deg,${p}15,${a}0a)`:'rgba(255,255,255,.03)',border:`1px solid ${h?p:p+'33'}`,borderRadius:12,padding:18,transition:'all .3s',boxShadow:h?`0 0 24px ${p}22`:'none'}} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}><div style={{color:a,fontSize:'.68rem',marginBottom:5}}>✦ PROJECT {String(i+1).padStart(2,'0')}</div><h3 style={{color:'#fff',fontWeight:700,fontSize:'.9rem',marginBottom:7}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.8rem',lineHeight:1.6,marginBottom:9}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:9}}>{pr.techStack.map(t=><span key={t} style={{background:a+'15',color:a,padding:'2px 7px',borderRadius:8,fontSize:'.7rem'}}>{t}</span>)}</div>}<div style={{display:'flex',gap:9}}>{pr.githubUrl&&<a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{color:p,fontSize:'.77rem',textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{color:a,fontSize:'.77rem',textDecoration:'none'}}>Live →</a>}</div></div>;
}
function TLProjCard({ pr, p, a, i }) {
  const [h,setH]=useState(false);
  return <div style={{background:'#fff',border:`1px solid ${h?p:'#e2e8f0'}`,borderRadius:14,padding:20,boxShadow:h?`0 12px 32px ${p}1a`:'0 2px 8px rgba(0,0,0,.05)',transform:h?'translateY(-4px)':'none',transition:'all .3s',overflow:'hidden',position:'relative'}} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}><div style={{position:'absolute',top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${p},${a})`}}/><h3 style={{fontWeight:700,fontSize:'.9rem',marginBottom:6,paddingTop:3}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.83rem',lineHeight:1.6,marginBottom:9}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:9}}>{pr.techStack.map(t=><span key={t} style={{background:'#f1f5f9',color:'#64748b',padding:'2px 7px',borderRadius:7,fontSize:'.72rem'}}>{t}</span>)}</div>}<div style={{display:'flex',gap:10}}>{pr.githubUrl&&<a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{color:p,fontSize:'.8rem',fontWeight:600,textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{color:a,fontSize:'.8rem',fontWeight:600,textDecoration:'none'}}>Live →</a>}</div></div>;
}
function SpotCard({ p, children }) { return <div style={{background:'rgba(255,255,255,.04)',backdropFilter:'blur(14px)',border:`1px solid ${p}33`,borderRadius:18,padding:26,marginBottom:20}}>{children}</div>; }
function SpotTitle({ t, p }) { return <h2 style={{fontFamily:'Syne,sans-serif',fontSize:'1rem',fontWeight:700,color:p,marginBottom:14,display:'flex',alignItems:'center',gap:8}}><span style={{display:'inline-block',width:20,height:3,background:`linear-gradient(90deg,${p},transparent)`,borderRadius:2}}/>{t}</h2>; }
function SpotProjCard({ pr, p, a }) {
  const [h,setH]=useState(false);
  return <div style={{background:h?p+'0e':'rgba(255,255,255,.03)',border:`1px solid ${h?p:p+'22'}`,borderRadius:12,padding:17,transition:'all .3s'}} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}><h3 style={{color:'#f1f5f9',fontWeight:700,fontSize:'.88rem',marginBottom:6}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.8rem',lineHeight:1.6,marginBottom:9}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:9}}>{pr.techStack.map(t=><span key={t} style={{background:a+'15',color:a,padding:'2px 7px',borderRadius:8,fontSize:'.7rem'}}>{t}</span>)}</div>}<div style={{display:'flex',gap:9}}>{pr.githubUrl&&<a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{color:p,fontSize:'.77rem',textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{color:a,fontSize:'.77rem',textDecoration:'none'}}>Live →</a>}</div></div>;
}
function WaveCard({ p, a, children }) { return <div style={{background:'#fff',borderRadius:18,padding:28,boxShadow:'0 4px 20px rgba(0,0,0,.06)',border:'1px solid #f1f5f9',marginBottom:24}}>{children}</div>; }
function WTitle({ t, p, a }) { return <h2 style={{fontFamily:'Syne,sans-serif',fontSize:'1.25rem',fontWeight:700,marginBottom:18,background:`linear-gradient(135deg,${p},${a})`,WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{t}</h2>; }
function WaveProjCard({ pr, p, a }) {
  const [h,setH]=useState(false);
  return <div style={{background:'#f8fafc',border:`1px solid ${h?p:'#e2e8f0'}`,borderRadius:14,padding:18,transition:'all .3s',boxShadow:h?`0 8px 24px ${p}15`:'none',transform:h?'translateY(-3px)':'none'}} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}><h3 style={{fontWeight:700,fontSize:'.88rem',marginBottom:6}}>{pr.title}</h3><p style={{color:'#6b7280',fontSize:'.82rem',lineHeight:1.6,marginBottom:8}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:8}}>{pr.techStack.map(t=><span key={t} style={{background:p+'12',color:p,padding:'2px 7px',borderRadius:8,fontSize:'.72rem',fontWeight:500}}>{t}</span>)}</div>}<div style={{display:'flex',gap:9}}>{pr.githubUrl&&<a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{color:p,fontSize:'.8rem',fontWeight:600,textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{color:a,fontSize:'.8rem',fontWeight:600,textDecoration:'none'}}>Live →</a>}</div></div>;
}
function HexCard({ p, a, children }) { return <div style={{background:'rgba(255,255,255,.03)',backdropFilter:'blur(16px)',border:`1px solid ${p}33`,borderRadius:16,padding:26,position:'relative'}}>{children}</div>; }
function HexTitle({ t, p }) { return <h2 style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'.82rem',fontWeight:700,color:p,marginBottom:16,letterSpacing:'.1em',textTransform:'uppercase'}}>{`> ${t}`}</h2>; }
function HexProjCard({ pr, p, a, i }) {
  const [h,setH]=useState(false);
  return <div style={{background:h?p+'0e':'rgba(255,255,255,.02)',border:`1px solid ${h?p:p+'33'}`,borderRadius:10,padding:16,transition:'all .3s',position:'relative',overflow:'hidden'}} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}><div style={{position:'absolute',top:0,left:0,right:0,height:2,background:h?`linear-gradient(90deg,${p},${a})`:'transparent',transition:'background .3s'}}/><div style={{color:a,fontSize:'.66rem',marginBottom:4,fontFamily:'monospace'}}>sys.project[{i}]</div><h3 style={{color:'#fff',fontWeight:700,fontSize:'.87rem',marginBottom:6}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.78rem',lineHeight:1.6,marginBottom:8}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:3,marginBottom:8}}>{pr.techStack.map(t=><span key={t} style={{background:p+'12',color:p,padding:'1px 6px',borderRadius:4,fontSize:'.68rem',fontFamily:'monospace'}}>{t}</span>)}</div>}<div style={{display:'flex',gap:8}}>{pr.githubUrl&&<a href={pr.githubUrl} target="_blank" rel="noreferrer" style={{color:p,fontSize:'.74rem',textDecoration:'none'}}>[github]</a>}{pr.liveUrl&&<a href={pr.liveUrl} target="_blank" rel="noreferrer" style={{color:a,fontSize:'.74rem',textDecoration:'none'}}>[live]</a>}</div></div>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 16 — N·CARD  (Floating 3D cards + Xyzon orange)
═══════════════════════════════════════════════════════════ */
function T16NCard({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const Card3D = ({ children, delay=0 }) => {
    const [r,setR]=useState({x:0,y:0});
    return <div
      onMouseMove={e=>{const b=e.currentTarget.getBoundingClientRect();setR({x:(e.clientY-b.top-b.height/2)/10,y:-(e.clientX-b.left-b.width/2)/10});}}
      onMouseLeave={()=>setR({x:0,y:0})}
      style={{background:'#fff',borderRadius:20,padding:26,boxShadow:`0 20px 60px ${p}18`,border:`1px solid ${p}22`,transform:`perspective(800px) rotateX(${r.x}deg) rotateY(${r.y}deg)`,transition:'transform .15s',animation:`fadeUp .5s ${delay}s both`}}>
      {children}
    </div>;
  };
  const Sec=({t,children})=><section style={{marginBottom:40}}><div style={{display:'flex',alignItems:'center',gap:10,marginBottom:18}}><div style={{width:4,height:24,background:`linear-gradient(${p},${a})`,borderRadius:2}}/><h2 style={{fontFamily:'Outfit,sans-serif',fontSize:'1.15rem',fontWeight:800,color:'#1a1f5e'}}>{t}</h2></div>{children}</section>;
  return (
    <div className="tmpl-root" style={{background:`linear-gradient(160deg,${p}06,#fff 40%,${a}06)`,minHeight:'100vh',fontFamily:`'${font||'Plus Jakarta Sans'}',sans-serif`}}>
      {/* Hero */}
      <div style={{background:`linear-gradient(135deg,#1a1f5e,${p})`,padding: isMobile?'32px 16px':isTablet?'48px 22px':'60px 40px 50px',color:'#fff',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:-60,right:-60,width:240,height:240,borderRadius:'50%',background:`${a}22`}}/>
        <div style={{position:'absolute',bottom:-40,left:-40,width:160,height:160,borderRadius:'50%',background:`${p}33`}}/>
        <div style={{position:'relative',maxWidth:860,margin:'0 auto',display:'flex',alignItems:'center',gap:28,flexWrap:'wrap'}}>
          {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:90,height:90,borderRadius:'50%',objectFit:'cover',border:`4px solid ${a}`,flexShrink:0}}/>:<div style={{width:90,height:90,borderRadius:'50%',background:`linear-gradient(135deg,${a},#fff)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',fontWeight:800,color:'#1a1f5e',flexShrink:0}}>{(pi.name||'?')[0]}</div>}
          <div>
            <h1 style={{fontFamily:'Outfit,sans-serif',fontSize:'clamp(1.8rem,4vw,2.8rem)',fontWeight:800,marginBottom:5}}>{pi.name||'Your Name'}</h1>
            <p style={{color:a,fontWeight:600,fontSize:'1rem',marginBottom:10}}>{pi.title||''}</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
              {[pi.email&&`✉ ${pi.email}`,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub',pi.linkedin&&'LinkedIn'].filter(Boolean).map((l,i)=><span key={i} style={{background:'rgba(255,255,255,.15)',padding:'3px 12px',borderRadius:20,fontSize:'.78rem'}}>{l}</span>)}
            </div>
          </div>
        </div>
      </div>
      {/* Body */}
      <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',padding: `${isMobile?'22px 16px':isTablet?'36px 22px':'48px 32px'}`}}>
        {bio&&<Sec t="About Me"><Card3D><p style={{lineHeight:1.9,color:'#374151'}}>{bio}</p></Card3D></Sec>}
        {skills.length>0&&<Sec t="Skills"><div style={{display:'flex',flexWrap:'wrap',gap:9}}>{skills.map((s,i)=><Anim key={i} delay={i*.03}><span style={{background:`${p}15`,color:p,border:`1.5px solid ${p}33`,padding:'6px 14px',borderRadius:20,fontWeight:700,fontSize:'.83rem'}}>{s.name||s}</span></Anim>)}</div></Sec>}
        {projects.length>0&&<Sec t="Projects"><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(260px,1fr))',gap:18}}>{projects.map((pr,i)=><Card3D key={i} delay={i*.07}><div style={{height:5,background:`linear-gradient(90deg,${p},${a})`,borderRadius:3,marginBottom:14,marginLeft:-26,marginRight:-26,marginTop:-26}}/><h3 style={{fontWeight:800,fontSize:'.92rem',marginBottom:7,color:'#1a1f5e'}}>{pr.title}</h3><p style={{color:'#6b7280',fontSize:'.82rem',lineHeight:1.6,marginBottom:10}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:9}}>{pr.techStack.map(t=><span key={t} style={{background:`${a}15`,color:a,padding:'2px 8px',borderRadius:8,fontSize:'.72rem',fontWeight:600}}>{t}</span>)}</div>}<div style={{display:'flex',gap:10}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontSize:'.8rem',fontWeight:700,textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontSize:'.8rem',fontWeight:700,textDecoration:'none'}}>Live →</a>}</div></Card3D>)}</div></Sec>}
        {experience.length>0&&<Sec t="Experience"><div style={{display:'flex',flexDirection:'column',gap:14}}>{experience.map((e,i)=><Anim key={i} delay={i*.06}><div style={{background:'#fff',borderRadius:14,padding:20,boxShadow:`0 4px 20px ${p}10`,border:`1px solid ${p}18`,borderLeft:`4px solid ${p}`}}><h3 style={{fontWeight:800,color:'#1a1f5e',fontSize:'.9rem'}}>{e.role}</h3><p style={{color:p,fontWeight:600,fontSize:'.84rem',margin:'3px 0'}}>{e.company}</p><p style={{fontSize:'.74rem',color:'#9ca3af'}}>{e.startDate} – {e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.83rem',color:'#4b5563',marginTop:6,lineHeight:1.6}}>{e.description}</p>}</div></Anim>)}</div></Sec>}
        {education.length>0&&<Sec t="Education"><div style={{display:'flex',flexDirection:'column',gap:12}}>{education.map((e,i)=><Anim key={i}><div style={{background:'#fff',borderRadius:14,padding:18,border:`1px solid ${a}22`,borderLeft:`4px solid ${a}`}}><h3 style={{fontWeight:800,color:'#1a1f5e',fontSize:'.9rem'}}>{e.degree}{e.field?' in '+e.field:''}</h3><p style={{color:a,fontWeight:600,fontSize:'.83rem'}}>{e.institution}</p><p style={{fontSize:'.74rem',color:'#9ca3af'}}>{e.startYear} – {e.endYear}{e.gpa?' · '+e.gpa:''}</p></div></Anim>)}</div></Sec>}
      {certifications&&certifications.length>0&&<div style={{marginTop:36,paddingTop:20,borderTop:`1px solid ${p}18`}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 17 — PRISMA  (Gradient glass panels + blur)
═══════════════════════════════════════════════════════════ */
function T17Prisma({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const GCard=({children,delay=0})=><div style={{background:'rgba(255,255,255,.55)',backdropFilter:'blur(20px)',WebkitBackdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,.7)',borderRadius:20,padding:24,animation:`fadeUp .5s ${delay}s both`,boxShadow:'0 8px 32px rgba(0,0,0,.08)'}}>{children}</div>;
  const Title=({t})=><h2 style={{fontFamily:'Outfit,sans-serif',fontSize:'1.1rem',fontWeight:800,marginBottom:18,background:`linear-gradient(135deg,${p},${a})`,WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{t}</h2>;
  return(
    <div className="tmpl-root" style={{background:`linear-gradient(140deg,${p}25 0%,${a}18 40%,#e0f2fe 100%)`,minHeight:'100vh',fontFamily:`'${font||'DM Sans'}',sans-serif`}}>
      {/* Orbs */}
      <div style={{position:'fixed',top:-100,left:-100,width:400,height:400,borderRadius:'50%',background:`radial-gradient(${p}44,transparent 70%)`,pointerEvents:'none',zIndex:0}}/>
      <div style={{position:'fixed',bottom:-80,right:-80,width:320,height:320,borderRadius:'50%',background:`radial-gradient(${a}33,transparent 70%)`,pointerEvents:'none',zIndex:0}}/>
      {/* Hero */}
      <div style={{position:'relative',zIndex:1,padding: isMobile?'32px 16px':isTablet?'48px 22px':'70px 40px 50px',textAlign:'center'}}>
        {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:100,height:100,borderRadius:'50%',objectFit:'cover',border:'4px solid rgba(255,255,255,.8)',boxShadow:'0 8px 32px rgba(0,0,0,.15)',marginBottom:16}}/>:<div style={{width:100,height:100,borderRadius:'50%',background:`linear-gradient(135deg,${p},${a})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2.2rem',fontWeight:800,color:'#fff',margin:'0 auto 16px'}}>{(pi.name||'?')[0]}</div>}
        <h1 style={{fontFamily:'Outfit,sans-serif',fontSize:'2.8rem',fontWeight:800,background:`linear-gradient(135deg,${p},${a})`,WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',marginBottom:6}}>{pi.name||'Your Name'}</h1>
        <p style={{fontSize:'1.05rem',color:'#374151',fontWeight:600,marginBottom:16}}>{pi.title||''}</p>
        <div style={{display:'flex',justifyContent:'center',flexWrap:'wrap',gap:8}}>{[pi.email&&pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub',pi.linkedin&&'LinkedIn'].filter(Boolean).map((l,i)=><span key={i} style={{background:'rgba(255,255,255,.6)',backdropFilter:'blur(10px)',padding:'4px 14px',borderRadius:20,fontSize:'.8rem',color:'#374151',fontWeight:600,border:'1px solid rgba(255,255,255,.8)'}}>{l}</span>)}</div>
      </div>
      {/* Content */}
      <div style={{position:'relative',zIndex:1,maxWidth: isMobile?'100%':900,margin:'0 auto',padding:'0 32px 60px',display:'flex',flexDirection:'column',gap:22}}>
        {bio&&<GCard><Title t="About"/><p style={{lineHeight:1.9,color:'#374151'}}>{bio}</p></GCard>}
        {skills.length>0&&<GCard delay={.1}><Title t="Skills"/><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{skills.map((s,i)=><span key={i} style={{background:`linear-gradient(135deg,${p}22,${a}18)`,border:`1px solid ${p}44`,color:p,padding:'5px 14px',borderRadius:20,fontSize:'.82rem',fontWeight:700}}>{s.name||s}</span>)}</div></GCard>}
        {projects.length>0&&<GCard delay={.15}><Title t="Projects"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))',gap:14}}>{projects.map((pr,i)=><div key={i} style={{background:'rgba(255,255,255,.6)',borderRadius:14,padding:18,border:'1px solid rgba(255,255,255,.8)'}}><h3 style={{fontWeight:800,fontSize:'.9rem',color:'#1e293b',marginBottom:6}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.8rem',lineHeight:1.6,marginBottom:8}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:7}}>{pr.techStack.map(t=><span key={t} style={{background:`${p}18`,color:p,padding:'1px 7px',borderRadius:8,fontSize:'.7rem',fontWeight:600}}>{t}</span>)}</div>}<div style={{display:'flex',gap:10}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontSize:'.78rem',fontWeight:700,textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontSize:'.78rem',fontWeight:700,textDecoration:'none'}}>Live →</a>}</div></div>)}</div></GCard>}
        {experience.length>0&&<GCard delay={.2}><Title t="Experience"/><div style={{display:'flex',flexDirection:'column',gap:12}}>{experience.map((e,i)=><div key={i} style={{borderLeft:`3px solid ${p}`,paddingLeft:14}}><h3 style={{fontWeight:700,color:'#1e293b',fontSize:'.88rem'}}>{e.role}</h3><p style={{color:p,fontWeight:600,fontSize:'.82rem'}}>{e.company}</p><p style={{fontSize:'.73rem',color:'#94a3b8',marginBottom:4}}>{e.startDate}–{e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.82rem',color:'#475569',lineHeight:1.6}}>{e.description}</p>}</div>)}</div></GCard>}
        {education.length>0&&<GCard delay={.25}><Title t="Education"/><div style={{display:'flex',flexDirection:'column',gap:10}}>{education.map((e,i)=><div key={i} style={{borderLeft:`3px solid ${a}`,paddingLeft:14}}><h3 style={{fontWeight:700,color:'#1e293b',fontSize:'.88rem'}}>{e.degree}{e.field?' in '+e.field:''}</h3><p style={{color:a,fontWeight:600,fontSize:'.82rem'}}>{e.institution}</p><p style={{fontSize:'.73rem',color:'#94a3b8'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div>)}</div></GCard>}
      {certifications&&certifications.length>0&&<div style={{marginTop:36,paddingTop:20,borderTop:`1px solid ${p}18`}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 18 — PAPER  (Warm editorial, handwritten feel)
═══════════════════════════════════════════════════════════ */
function T18Paper({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const Rule=()=><hr style={{border:'none',borderTop:'2px solid #e5e7eb',margin:'0 0 18px'}}/>;
  const STitle=({t})=><div style={{display:'flex',alignItems:'center',gap:8,marginBottom:16}}><div style={{width:28,height:28,borderRadius:'50%',background:p,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:'.7rem',fontWeight:800,flexShrink:0}}>{t[0]}</div><h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'1.3rem',fontWeight:700,color:'#1e293b'}}>{t}</h2></div>;
  return(
    <div className="tmpl-root" style={{background:'#fafaf8',minHeight:'100vh',fontFamily:`'${font||'DM Sans'}',sans-serif`}}>
      {/* Header band */}
      <div style={{background:p,padding: isMobile?'20px 16px':isTablet?'30px 20px':'40px 40px 32px',color:'#fff'}}>
        <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',display:'flex',alignItems:'center',gap:22,flexWrap:'wrap'}}>
          {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:80,height:80,borderRadius:'50%',objectFit:'cover',border:'3px solid rgba(255,255,255,.5)',flexShrink:0}}/>:<div style={{width:80,height:80,borderRadius:'50%',background:`linear-gradient(135deg,rgba(255,255,255,.3),rgba(255,255,255,.1))`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.8rem',fontWeight:800,border:'3px solid rgba(255,255,255,.4)',flexShrink:0}}>{(pi.name||'?')[0]}</div>}
          <div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(1.8rem,4vw,2.6rem)',fontWeight:800,marginBottom:4}}>{pi.name||'Your Name'}</h1>
            <p style={{opacity:.88,fontWeight:500,marginBottom:8}}>{pi.title||''}</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:8,fontSize:'.78rem'}}>{[pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub ↗',pi.linkedin&&'LinkedIn ↗'].filter(Boolean).map((l,i)=><span key={i} style={{background:'rgba(255,255,255,.2)',padding:'2px 10px',borderRadius:14}}>{l}</span>)}</div>
          </div>
        </div>
      </div>
      {/* Accent line */}
      <div style={{height:5,background:`linear-gradient(90deg,${p},${a},${p})`}}/>
      {/* Body */}
      <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',padding: isMobile?'20px 16px':isTablet?'30px 20px':'36px 40px'}}>
        {bio&&<><STitle t="About Me"/><p style={{lineHeight:2,color:'#374151',marginBottom:28,fontSize:'1rem'}}>{bio}</p><Rule/></>}
        {skills.length>0&&<><STitle t="Skills & Technologies"/><div style={{display:'flex',flexWrap:'wrap',gap:7,marginBottom:28}}>{skills.map((s,i)=><span key={i} style={{background:`${a}15`,color:'#374151',border:`1px solid ${a}33`,padding:'5px 13px',borderRadius:20,fontSize:'.83rem',fontWeight:600}}>{s.name||s}</span>)}</div><Rule/></>}
        {projects.length>0&&<><STitle t="Projects"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(260px,1fr))',gap:16,marginBottom:28}}>{projects.map((pr,i)=><div key={i} style={{background:'#fff',borderRadius:14,padding:20,border:'1px solid #e5e7eb',boxShadow:'0 2px 10px rgba(0,0,0,.05)',borderTop:`3px solid ${i%2===0?p:a}`}}><h3 style={{fontWeight:700,fontSize:'.9rem',color:'#1e293b',marginBottom:6}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.82rem',lineHeight:1.6,marginBottom:8}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:8}}>{pr.techStack.map(t=><span key={t} style={{background:'#f1f5f9',color:'#64748b',padding:'1px 7px',borderRadius:6,fontSize:'.7rem'}}>{t}</span>)}</div>}<div style={{display:'flex',gap:10}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontWeight:700,fontSize:'.8rem',textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontWeight:700,fontSize:'.8rem',textDecoration:'none'}}>Live →</a>}</div></div>)}</div><Rule/></>}
        {experience.length>0&&<><STitle t="Work Experience"/><div style={{display:'flex',flexDirection:'column',gap:16,marginBottom:28}}>{experience.map((e,i)=><Anim key={i}><div style={{display:'flex',gap:16}}><div style={{width:3,background:`linear-gradient(${p},${a})`,borderRadius:2,flexShrink:0}}/>  <div><h3 style={{fontWeight:700,color:'#1e293b',fontSize:'.9rem'}}>{e.role}</h3><p style={{color:p,fontWeight:600,fontSize:'.84rem',margin:'2px 0'}}>{e.company}</p><p style={{fontSize:'.74rem',color:'#9ca3af',marginBottom:e.description?6:0}}>{e.startDate}–{e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.83rem',color:'#4b5563',lineHeight:1.65}}>{e.description}</p>}</div></div></Anim>)}</div><Rule/></>}
        {education.length>0&&<><STitle t="Education"/><div style={{display:'flex',flexDirection:'column',gap:12}}>{education.map((e,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8,padding:'12px 16px',background:'#fff',borderRadius:10,border:'1px solid #e5e7eb'}}><div><h3 style={{fontWeight:700,color:'#1e293b',fontSize:'.9rem'}}>{e.degree}{e.field?' – '+e.field:''}</h3><p style={{color:p,fontWeight:600,fontSize:'.83rem'}}>{e.institution}</p></div><div style={{textAlign:'right',fontSize:'.76rem',color:'#9ca3af'}}><div>{e.startYear}–{e.endYear}</div>{e.gpa&&<div style={{color:a,fontWeight:700}}>{e.gpa}</div>}</div></div>)}</div></>}
      {certifications&&certifications.length>0&&<div style={{marginTop:36,paddingTop:20,borderTop:`1px solid ${p}18`}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 19 — CIRCUIT  (PCB trace aesthetic + green)
═══════════════════════════════════════════════════════════ */
function T19Circuit({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const Node=({children,delay=0})=><div style={{background:'#0a1a0a',border:`1px solid ${p}33`,borderRadius:12,padding:20,position:'relative',animation:`fadeUp .5s ${delay}s both`}}><div style={{position:'absolute',top:0,left:20,right:20,height:'1px',background:`linear-gradient(90deg,transparent,${p}88,transparent)`}}/>{children}</div>;
  const STitle=({t})=><h2 style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'.88rem',color:p,marginBottom:16,letterSpacing:'.1em',textTransform:'uppercase',display:'flex',alignItems:'center',gap:8}}><span style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:p,boxShadow:`0 0 8px ${p}`}}/>{`>> ${t}`}</h2>;
  return(
    <div className="tmpl-root" style={{background:'#061006',minHeight:'100vh',color:'#d1fae5',fontFamily:`'${font||'JetBrains Mono'}',monospace`}}>
      {/* PCB grid bg */}
      <div style={{position:'fixed',inset:0,backgroundImage:`linear-gradient(${p}06 1px,transparent 1px),linear-gradient(90deg,${p}06 1px,transparent 1px)`,backgroundSize:'40px 40px',pointerEvents:'none'}}/>
      {/* Hero */}
      <div style={{position:'relative',borderBottom:`1px solid ${p}22`,padding: isMobile?'32px 16px':isTablet?'48px 22px':'60px 40px 40px'}}>
        <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',display:'flex',alignItems:'center',gap:24,flexWrap:'wrap'}}>
          {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:88,height:88,borderRadius:'50%',objectFit:'cover',border:`3px solid ${p}`,boxShadow:`0 0 20px ${p}44`,flexShrink:0}}/>:<div style={{width:88,height:88,borderRadius:'50%',background:`linear-gradient(135deg,#0a1a0a,#1a3a1a)`,border:`3px solid ${p}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',fontWeight:800,color:p,flexShrink:0,boxShadow:`0 0 20px ${p}44`}}>{(pi.name||'?')[0]}</div>}
          <div>
            <div style={{fontSize:'.72rem',color:`${p}88`,marginBottom:4,letterSpacing:'.12em'}}>// PORTFOLIO.INIT</div>
            <h1 style={{fontFamily:'Outfit,sans-serif',fontSize:'clamp(1.8rem,4vw,2.6rem)',fontWeight:800,color:'#fff',marginBottom:5,textShadow:`0 0 20px ${p}44`}}>{pi.name||'Developer'}</h1>
            <p style={{color:p,fontWeight:600,fontSize:'.9rem',marginBottom:10}}>&gt; {pi.title||''}</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{[pi.email&&pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'[GitHub]',pi.linkedin&&'[LinkedIn]'].filter(Boolean).map((l,i)=><span key={i} style={{background:`${p}10`,border:`1px solid ${p}33`,padding:'3px 10px',borderRadius:4,fontSize:'.72rem',color:`${p}cc`}}>{l}</span>)}</div>
          </div>
        </div>
      </div>
      {/* Body */}
      <div style={{position:'relative',maxWidth: isMobile?'100%':900,margin:'0 auto',padding: isMobile?'20px 16px':isTablet?'30px 20px':'36px 40px',display:'flex',flexDirection:'column',gap:20}}>
        {bio&&<Node><STitle t="System Profile"/><p style={{lineHeight:1.9,color:'#d1fae5',fontSize:'.88rem'}}>{bio}</p></Node>}
        {skills.length>0&&<Node delay={.1}><STitle t="Tech Stack"/><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{skills.map((s,i)=><span key={i} style={{background:`${p}12`,border:`1px solid ${p}44`,color:p,padding:'4px 12px',borderRadius:4,fontSize:'.78rem',fontWeight:600}}>{s.name||s}</span>)}</div></Node>}
        {projects.length>0&&<Node delay={.15}><STitle t="Projects"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))',gap:14}}>{projects.map((pr,i)=><div key={i} style={{background:'rgba(16,185,129,.04)',border:`1px solid ${p}22`,borderRadius:8,padding:16,borderTop:`2px solid ${p}`}}><div style={{fontSize:'.65rem',color:`${p}66`,marginBottom:4,letterSpacing:'.1em'}}>// PROJECT_{String(i).padStart(2,'0')}</div><h3 style={{fontWeight:700,color:'#fff',fontSize:'.88rem',marginBottom:6}}>{pr.title}</h3><p style={{color:'#94a3a8',fontSize:'.78rem',lineHeight:1.6,marginBottom:8}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:3,marginBottom:8}}>{pr.techStack.map(t=><span key={t} style={{background:`${a}12`,color:a,padding:'1px 6px',borderRadius:3,fontSize:'.68rem'}}>{t}</span>)}</div>}<div style={{display:'flex',gap:9}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontSize:'.75rem',textDecoration:'none'}}>[github]</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontSize:'.75rem',textDecoration:'none'}}>[live]</a>}</div></div>)}</div></Node>}
        {experience.length>0&&<Node delay={.2}><STitle t="Experience"/><div style={{display:'flex',flexDirection:'column',gap:14}}>{experience.map((e,i)=><div key={i} style={{borderLeft:`2px solid ${p}44`,paddingLeft:14}}><h3 style={{fontWeight:700,color:'#fff',fontSize:'.87rem'}}>{e.role}</h3><p style={{color:p,fontSize:'.8rem',margin:'2px 0'}}>{e.company}</p><p style={{fontSize:'.72rem',color:'#64748b',marginBottom:e.description?5:0}}>{e.startDate}–{e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.8rem',color:'#94a3a8',lineHeight:1.6}}>{e.description}</p>}</div>)}</div></Node>}
        {education.length>0&&<Node delay={.25}><STitle t="Education"/><div style={{display:'flex',flexDirection:'column',gap:10}}>{education.map((e,i)=><div key={i} style={{borderLeft:`2px solid ${a}44`,paddingLeft:14}}><h3 style={{fontWeight:700,color:'#fff',fontSize:'.87rem'}}>{e.degree}{e.field?' – '+e.field:''}</h3><p style={{color:a,fontSize:'.8rem'}}>{e.institution}</p><p style={{fontSize:'.72rem',color:'#64748b'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div>)}</div></Node>}
      {certifications&&certifications.length>0&&<div style={{marginTop:36,paddingTop:20,borderTop:`1px solid ${p}18`}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'rgba(255,255,255,.04)',border:`1px solid ${p}33`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#f1f5f9',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 20 — INK  (Bold editorial, big typography)
═══════════════════════════════════════════════════════════ */
function T20Ink({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const Section=({label,children})=><section style={{borderTop:`2px solid #1e293b`,paddingTop:28,marginBottom:40}}><div style={{display:'flex',alignItems:'baseline',gap:14,marginBottom:20}}><h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'1.5rem',fontWeight:700,color:'#1e293b',minWidth:0}}>{label}</h2><div style={{flex:1,height:1,background:'#e2e8f0'}}/></div>{children}</section>;
  return(
    <div className="tmpl-root" style={{background:'#fefefe',minHeight:'100vh',fontFamily:`'${font||'DM Sans'}',sans-serif`}}>
      {/* Big hero */}
      <div style={{borderBottom:'2px solid #1e293b',padding: isMobile?'24px 16px':isTablet?'36px 20px':'50px 50px 40px',position:'relative'}}>
        <div style={{position:'absolute',top:0,right:0,width:8,height:'100%',background:p}}/>
        <div style={{maxWidth: isMobile?'100%':960,margin:'0 auto'}}>
          <div style={{fontSize:'.72rem',fontWeight:700,letterSpacing:'.18em',color:p,textTransform:'uppercase',marginBottom:12}}>Portfolio · {new Date().getFullYear()}</div>
          <div style={{display:'flex',alignItems:'center',gap:24,marginBottom:16,flexWrap:'wrap'}}>
            {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:80,height:80,borderRadius:'50%',objectFit:'cover',border:`3px solid ${p}`,flexShrink:0}}/>:<div style={{width:80,height:80,borderRadius:'50%',background:p,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',fontWeight:800,color:'#fff',flexShrink:0}}>{(pi.name||'?')[0]}</div>}
            <div>
              <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(2.4rem,6vw,4rem)',fontWeight:800,color:'#1e293b',lineHeight:.95,marginBottom:8}}>{pi.name||'Your Name'}</h1>
              <p style={{fontSize:'1.1rem',color:p,fontWeight:600}}>{pi.title||''}</p>
            </div>
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:10,borderTop:'1px solid #e2e8f0',paddingTop:14,fontSize:'.82rem',color:'#64748b'}}>
            {[pi.email&&pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub',pi.linkedin&&'LinkedIn'].filter(Boolean).map((l,i)=><React.Fragment key={i}>{i>0&&<span>·</span>}<span>{l}</span></React.Fragment>)}
          </div>
        </div>
      </div>
      {/* Content */}
      <div style={{maxWidth: isMobile?'100%':960,margin:'0 auto',padding: isMobile?'20px 16px':isTablet?'30px 20px':'36px 50px'}}>
        {bio&&<Section label="About"><p style={{fontSize:'1.05rem',lineHeight:2,color:'#374151',maxWidth:700}}>{bio}</p></Section>}
        {skills.length>0&&<Section label="Skills"><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{skills.map((s,i)=><span key={i} style={{border:`1.5px solid #1e293b`,padding:'6px 16px',borderRadius:4,fontSize:'.84rem',fontWeight:600,color:'#1e293b',transition:'all .2s'}}>{s.name||s}</span>)}</div></Section>}
        {projects.length>0&&<Section label="Projects"><div style={{display:'flex',flexDirection:'column',gap:0}}>{projects.map((pr,i)=><Anim key={i}><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'1fr 2fr',gap:28,padding:'20px 0',borderBottom:'1px solid #f1f5f9',alignItems:'start'}}><div><h3 style={{fontFamily:"'Playfair Display',serif",fontWeight:700,fontSize:'1rem',color:'#1e293b',marginBottom:4}}>{pr.title}</h3>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:3,marginTop:6}}>{pr.techStack.map(t=><span key={t} style={{background:`${p}15`,color:p,padding:'1px 7px',borderRadius:4,fontSize:'.7rem',fontWeight:600}}>{t}</span>)}</div>}</div><div><p style={{color:'#64748b',lineHeight:1.7,fontSize:'.88rem',marginBottom:8}}>{pr.description}</p><div style={{display:'flex',gap:12}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontWeight:700,fontSize:'.82rem',textDecoration:'none',borderBottom:`1px solid ${p}`}}>GitHub ↗</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontWeight:700,fontSize:'.82rem',textDecoration:'none',borderBottom:`1px solid ${a}`}}>Live ↗</a>}</div></div></div></Anim>)}</div></Section>}
        {experience.length>0&&<Section label="Experience"><div style={{display:'flex',flexDirection:'column',gap:18}}>{experience.map((e,i)=><Anim key={i}><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'160px 1fr',gap:20,alignItems:'start'}}><div style={{fontSize:'.78rem',color:'#9ca3af',fontWeight:600,paddingTop:2}}>{e.startDate}<br/>–<br/>{e.current?'Present':e.endDate}</div><div><h3 style={{fontWeight:700,color:'#1e293b',fontSize:'.92rem',marginBottom:2}}>{e.role}</h3><p style={{color:p,fontWeight:600,fontSize:'.84rem',marginBottom:e.description?6:0}}>{e.company}</p>{e.description&&<p style={{fontSize:'.84rem',color:'#64748b',lineHeight:1.65}}>{e.description}</p>}</div></div></Anim>)}</div></Section>}
        {education.length>0&&<Section label="Education"><div style={{display:'flex',flexDirection:'column',gap:14}}>{education.map((e,i)=><div key={i} style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'160px 1fr',gap:20,alignItems:'start'}}><div style={{fontSize:'.78rem',color:'#9ca3af',fontWeight:600}}>{e.startYear}<br/>–<br/>{e.endYear}</div><div><h3 style={{fontWeight:700,color:'#1e293b',fontSize:'.9rem',marginBottom:2}}>{e.degree}{e.field?' in '+e.field:''}</h3><p style={{color:p,fontWeight:600,fontSize:'.84rem'}}>{e.institution}</p>{e.gpa&&<p style={{fontSize:'.78rem',color:a,fontWeight:700,marginTop:2}}>{e.gpa}</p>}</div></div>)}</div></Section>}
      {certifications&&certifications.length>0&&<div style={{marginTop:36,paddingTop:20,borderTop:`1px solid ${p}18`}}><SecHead title="Certifications" p={p} a={a}/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=>(<div key={i} style={{background:'#fff',border:`1px solid ${p}22`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#94a3b8'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>))}</div></div>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 21 — AURORA BOREALIS (Animated gradient mesh + floating particles)
═══════════════════════════════════════════════════════════ */
function T21Aurora2({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const [t, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT(x => x+1), 50); return () => clearInterval(id); }, []);
  const hue = (t * 0.5) % 360;
  const Sec = ({title, children}) => (
    <div className="tmpl-root" style={{marginBottom:44}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20}}>
        <div style={{width:5,height:28,background:`linear-gradient(${p},${a})`,borderRadius:3}}/>
        <h2 style={{fontFamily:'Outfit,sans-serif',fontSize:'1.2rem',fontWeight:800,color:'#fff'}}>{title}</h2>
        <div style={{flex:1,height:1,background:`linear-gradient(90deg,${p}44,transparent)`}}/>
      </div>
      {children}
    </div>
  );
  return (
    <div style={{fontFamily:`'${font||'DM Sans'}',sans-serif`,minHeight:'100vh',background:'#030308',color:'#fff',position:'relative',overflow:'hidden'}}>
      {/* Animated mesh gradient */}
      <div style={{position:'fixed',inset:0,background:`radial-gradient(ellipse 80% 50% at ${20+Math.sin(t*0.02)*20}% ${30+Math.cos(t*0.015)*15}%,${p}22,transparent),radial-gradient(ellipse 60% 40% at ${70+Math.cos(t*0.018)*20}% ${60+Math.sin(t*0.02)*20}%,${a}1a,transparent),radial-gradient(ellipse 40% 60% at 50% 50%,rgba(16,185,129,.08),transparent)`,pointerEvents:'none',transition:'background 0.1s'}}/>
      <div style={{position:'fixed',inset:0,backgroundImage:`linear-gradient(${p}08 1px,transparent 1px),linear-gradient(90deg,${p}08 1px,transparent 1px)`,backgroundSize:'60px 60px',pointerEvents:'none'}}/>
      {/* Hero */}
      <div style={{position:'relative',padding: isMobile?'32px 16px':isTablet?'48px 22px':'70px 48px 56px',maxWidth: isMobile?'100%':960,margin:'0 auto'}}>
        <div style={{animation:'fadeUp .8s ease both'}}>
          <div style={{fontSize:'.7rem',fontWeight:700,letterSpacing:'.2em',color:p,marginBottom:12,textTransform:'uppercase'}}>Portfolio ✦ {new Date().getFullYear()}</div>
          <div style={{display:'flex',alignItems:'center',gap:22,marginBottom:18,flexWrap:'wrap'}}>
            {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:88,height:88,borderRadius:'50%',objectFit:'cover',border:`3px solid ${p}`,boxShadow:`0 0 30px ${p}55`,flexShrink:0}}/>:<div style={{width:88,height:88,borderRadius:'50%',background:`conic-gradient(${p},${a},${p})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.8rem',fontWeight:800,color:'#fff',flexShrink:0,animation:'spin 8s linear infinite'}}>{(pi.name||'?')[0]}</div>}
            <div>
              <h1 style={{fontFamily:'Outfit,sans-serif',fontSize:'clamp(2rem,5vw,3.4rem)',fontWeight:900,lineHeight:.95,background:`linear-gradient(135deg,#fff 40%,${p})`,WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',marginBottom:8}}>{pi.name||'Your Name'}</h1>
              <p style={{color:p,fontWeight:600,fontSize:'1rem',marginBottom:10}}>{pi.title||''}</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{[pi.email&&pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub ↗',pi.linkedin&&'LinkedIn ↗'].filter(Boolean).map((l,i)=><span key={i} style={{background:`${p}18`,border:`1px solid ${p}44`,padding:'3px 12px',borderRadius:20,fontSize:'.78rem',color:'rgba(255,255,255,.85)',fontWeight:500}}>{l}</span>)}</div>
            </div>
          </div>
        </div>
        {/* Body */}
        {bio&&<Sec title="About"><p style={{lineHeight:1.9,color:'rgba(255,255,255,.75)',fontSize:'.96rem',background:`${p}0a`,padding:20,borderRadius:14,border:`1px solid ${p}22`}}>{bio}</p></Sec>}
        {skills.length>0&&<Sec title="Skills"><div style={{display:'flex',flexWrap:'wrap',gap:9}}>{skills.map((s,i)=><Anim key={i} delay={i*.025}><span style={{background:`linear-gradient(135deg,${p}22,${a}15)`,border:`1px solid ${p}44`,color:'#fff',padding:'6px 15px',borderRadius:20,fontSize:'.82rem',fontWeight:600}}>{s.name||s}</span></Anim>)}</div></Sec>}
        {projects.length>0&&<Sec title="Projects"><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(260px,1fr))',gap:16}}>{projects.map((pr,i)=><Anim key={i} delay={i*.06}><div style={{background:`linear-gradient(145deg,${p}12,rgba(255,255,255,.02))`,border:`1px solid ${p}33`,borderRadius:16,padding:20,transition:'all .3s'}} onMouseEnter={e=>e.currentTarget.style.borderColor=p} onMouseLeave={e=>e.currentTarget.style.borderColor=p+'33'}><h3 style={{fontWeight:800,fontSize:'.9rem',color:'#fff',marginBottom:6}}>{pr.title}</h3><p style={{color:'rgba(255,255,255,.6)',fontSize:'.8rem',lineHeight:1.6,marginBottom:9}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:8}}>{pr.techStack.map(t=><span key={t} style={{background:`${a}18`,color:a,padding:'2px 7px',borderRadius:8,fontSize:'.7rem',fontWeight:600}}>{t}</span>)}</div>}<div style={{display:'flex',gap:10}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontSize:'.78rem',textDecoration:'none',fontWeight:600}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontSize:'.78rem',textDecoration:'none',fontWeight:600}}>Live →</a>}</div></div></Anim>)}</div></Sec>}
        {experience.length>0&&<Sec title="Experience"><div style={{display:'flex',flexDirection:'column',gap:14}}>{experience.map((e,i)=><Anim key={i} delay={i*.05}><div style={{background:`${p}0a`,border:`1px solid ${p}22`,borderRadius:12,padding:18,borderLeft:`3px solid ${p}`}}><h3 style={{fontWeight:800,color:'#fff',fontSize:'.9rem'}}>{e.role}</h3><p style={{color:p,fontWeight:600,fontSize:'.82rem',margin:'3px 0'}}>{e.company}</p><p style={{fontSize:'.72rem',color:'rgba(255,255,255,.4)',marginBottom:e.description?5:0}}>{e.startDate}–{e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.82rem',color:'rgba(255,255,255,.65)',lineHeight:1.65}}>{e.description}</p>}</div></Anim>)}</div></Sec>}
        {education.length>0&&<Sec title="Education"><div style={{display:'flex',flexDirection:'column',gap:10}}>{education.map((e,i)=><Anim key={i}><div style={{background:`${a}0a`,border:`1px solid ${a}22`,borderRadius:12,padding:16,borderLeft:`3px solid ${a}`}}><h3 style={{fontWeight:800,color:'#fff',fontSize:'.9rem'}}>{e.degree}{e.field?' in '+e.field:''}</h3><p style={{color:a,fontWeight:600,fontSize:'.82rem'}}>{e.institution}</p><p style={{fontSize:'.72rem',color:'rgba(255,255,255,.4)'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div></Anim>)}</div></Sec>}
        {certifications&&certifications.length>0&&<Sec title="Certifications"><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(190px,1fr))',gap:12}}>{certifications.map((cert,i)=><div key={i} style={{background:`${p}0a`,border:`1px solid ${p}33`,borderRadius:12,padding:14,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#fff',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'rgba(255,255,255,.4)'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>)}</div></Sec>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 22 — NEON CARD (Vivid neon glow + animated borders)
═══════════════════════════════════════════════════════════ */
function T22NeonCard({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const NCard = ({children,glow=p,delay=0}) => (
    <div style={{background:'rgba(0,0,0,.7)',border:`1px solid ${glow}66`,borderRadius:18,padding:24,marginBottom:18,position:'relative',overflow:'hidden',animation:`fadeUp .5s ${delay}s both`,boxShadow:`0 0 30px ${glow}22, inset 0 0 30px rgba(0,0,0,.5)`}}>
      <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${glow},transparent)`,animation:'slideRight 2s ease infinite'}}/>
      {children}
    </div>
  );
  const NTitle = ({t,c=p}) => <h2 style={{fontFamily:'Outfit,sans-serif',fontSize:'1rem',fontWeight:800,color:c,marginBottom:16,letterSpacing:'.1em',textTransform:'uppercase',textShadow:`0 0 20px ${c}`}}>{t}</h2>;
  return (
    <div className="tmpl-root" style={{background:'#050508',minHeight:'100vh',fontFamily:`'${font||'DM Sans'}',sans-serif`,color:'#fff'}}>
      <div style={{position:'fixed',inset:0,backgroundImage:`radial-gradient(${p}08 1px,transparent 1px)`,backgroundSize:'40px 40px',pointerEvents:'none'}}/>
      <div style={{position:'relative',maxWidth: isMobile?'100%':960,margin:'0 auto',padding: `${isMobile?'32px 16px':isTablet?'40px 22px':'60px 32px'}`}}>
        {/* Hero */}
        <NCard glow={p} delay={0}>
          <div style={{display:'flex',alignItems:'center',gap:22,flexWrap:'wrap'}}>
            {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:90,height:90,borderRadius:'50%',objectFit:'cover',border:`3px solid ${p}`,boxShadow:`0 0 24px ${p}`,flexShrink:0}}/>:<div style={{width:90,height:90,borderRadius:'50%',background:`radial-gradient(${p}44,${a}22)`,border:`2px solid ${p}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',fontWeight:800,textShadow:`0 0 20px ${p}`,flexShrink:0}}>{(pi.name||'?')[0]}</div>}
            <div>
              <h1 style={{fontFamily:'Outfit,sans-serif',fontSize:'clamp(1.8rem,4vw,2.8rem)',fontWeight:900,textShadow:`0 0 40px ${p}`,marginBottom:6}}>{pi.name||'Your Name'}</h1>
              <p style={{color:p,fontWeight:600,textShadow:`0 0 10px ${p}`,marginBottom:10}}>{pi.title||''}</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{[pi.email&&pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub ↗',pi.linkedin&&'LinkedIn ↗'].filter(Boolean).map((l,i)=><span key={i} style={{border:`1px solid ${p}44`,padding:'3px 12px',borderRadius:20,fontSize:'.76rem',color:'rgba(255,255,255,.7)',fontWeight:500}}>{l}</span>)}</div>
            </div>
          </div>
        </NCard>
        {bio&&<NCard delay={.1}><NTitle t="About"/><p style={{lineHeight:1.85,color:'rgba(255,255,255,.75)',fontSize:'.9rem'}}>{bio}</p></NCard>}
        {skills.length>0&&<NCard delay={.12}><NTitle t="Skills"/><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{skills.map((s,i)=><span key={i} style={{background:`${p}18`,border:`1px solid ${p}55`,color:p,padding:'5px 13px',borderRadius:20,fontSize:'.8rem',fontWeight:700,boxShadow:`0 0 8px ${p}22`}}>{s.name||s}</span>)}</div></NCard>}
        {projects.length>0&&<NCard delay={.14}><NTitle t="Projects"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(240px,1fr))',gap:14}}>{projects.map((pr,i)=><div key={i} style={{background:`${p}08`,border:`1px solid ${p}33`,borderRadius:12,padding:16,borderTop:`2px solid ${p}`}}><h3 style={{fontWeight:800,color:'#fff',fontSize:'.88rem',marginBottom:6}}>{pr.title}</h3><p style={{color:'rgba(255,255,255,.6)',fontSize:'.78rem',lineHeight:1.6,marginBottom:8}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:3,marginBottom:7}}>{pr.techStack.map(t=><span key={t} style={{background:`${a}18`,color:a,padding:'1px 7px',borderRadius:8,fontSize:'.7rem',fontWeight:600}}>{t}</span>)}</div>}<div style={{display:'flex',gap:9}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontSize:'.75rem',textDecoration:'none',fontWeight:700}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontSize:'.75rem',textDecoration:'none',fontWeight:700}}>Live →</a>}</div></div>)}</div></NCard>}
        {(experience.length>0||education.length>0)&&<div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(280px,1fr))',gap:18}}>
          {experience.length>0&&<NCard delay={.16}><NTitle t="Experience"/>{experience.map((e,i)=><div key={i} style={{borderLeft:`2px solid ${p}44`,paddingLeft:14,marginBottom:14}}><h3 style={{fontWeight:700,fontSize:'.88rem',color:'#fff'}}>{e.role}</h3><p style={{color:p,fontSize:'.8rem',margin:'2px 0',fontWeight:600}}>{e.company}</p><p style={{fontSize:'.72rem',color:'rgba(255,255,255,.4)',marginBottom:e.description?4:0}}>{e.startDate}–{e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.8rem',color:'rgba(255,255,255,.6)',lineHeight:1.6}}>{e.description}</p>}</div>)}</NCard>}
          {education.length>0&&<NCard delay={.18} glow={a}><NTitle t="Education" c={a}/>{education.map((e,i)=><div key={i} style={{borderLeft:`2px solid ${a}44`,paddingLeft:14,marginBottom:12}}><h3 style={{fontWeight:700,fontSize:'.88rem',color:'#fff'}}>{e.degree}{e.field?' – '+e.field:''}</h3><p style={{color:a,fontSize:'.8rem',fontWeight:600}}>{e.institution}</p><p style={{fontSize:'.72rem',color:'rgba(255,255,255,.4)'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div>)}</NCard>}
        </div>}
        {certifications&&certifications.length>0&&<NCard delay={.2}><NTitle t="Certifications"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=><div key={i} style={{background:`${p}0a`,border:`1px solid ${p}33`,borderRadius:10,padding:12,borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.84rem',color:'#fff',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.74rem',fontWeight:600}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.68rem',color:'rgba(255,255,255,.4)'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',marginTop:3,display:'block'}}>View ↗</a>}</div>)}</div></NCard>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 23 — SUNRISE (Warm gradient + clean card layout)
═══════════════════════════════════════════════════════════ */
function T23Sunrise({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const Card = ({children,mt=0}) => <div style={{background:'#fff',borderRadius:20,padding:28,marginBottom:20,boxShadow:'0 4px 24px rgba(0,0,0,.06)',border:'1px solid rgba(0,0,0,.04)',marginTop:mt}}>{children}</div>;
  const SHead = ({t}) => <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:18}}><div style={{width:32,height:32,borderRadius:'50%',background:`linear-gradient(135deg,${p},${a})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.82rem',color:'#fff',fontWeight:800,flexShrink:0}}>{t[0]}</div><h2 style={{fontFamily:'Outfit,sans-serif',fontSize:'1.1rem',fontWeight:800,color:'#1e293b'}}>{t}</h2></div>;
  return (
    <div className="tmpl-root" style={{background:`linear-gradient(180deg,${p}18 0%,#f8fafc 25%,#f8fafc 100%)`,minHeight:'100vh',fontFamily:`'${font||'Plus Jakarta Sans'}',sans-serif`}}>
      {/* Hero bar */}
      <div style={{background:`linear-gradient(135deg,${p},${a})`,padding: isMobile?'24px 16px':isTablet?'36px 20px':'48px 40px 40px',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:-80,right:-80,width:300,height:300,borderRadius:'50%',background:'rgba(255,255,255,.1)'}}/>
        <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',display:'flex',alignItems:'center',gap:24,flexWrap:'wrap',position:'relative'}}>
          {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:90,height:90,borderRadius:'50%',objectFit:'cover',border:'4px solid rgba(255,255,255,.6)',flexShrink:0}}/>:<div style={{width:90,height:90,borderRadius:'50%',background:'rgba(255,255,255,.25)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',fontWeight:800,color:'#fff',border:'3px solid rgba(255,255,255,.4)',flexShrink:0}}>{(pi.name||'?')[0]}</div>}
          <div style={{color:'#fff'}}>
            <h1 style={{fontFamily:'Outfit,sans-serif',fontSize:'clamp(1.8rem,4vw,2.8rem)',fontWeight:900,marginBottom:4,lineHeight:1.1}}>{pi.name||'Your Name'}</h1>
            <p style={{opacity:.88,fontWeight:600,fontSize:'1rem',marginBottom:12}}>{pi.title||''}</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{[pi.email&&pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub ↗',pi.linkedin&&'LinkedIn ↗'].filter(Boolean).map((l,i)=><span key={i} style={{background:'rgba(255,255,255,.2)',padding:'3px 12px',borderRadius:20,fontSize:'.78rem',fontWeight:500}}>{l}</span>)}</div>
          </div>
        </div>
      </div>
      <div style={{height:4,background:`linear-gradient(90deg,${p},${a},${p})`}}/>
      {/* Body */}
      <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',padding:'32px 40px 60px'}}>
        {bio&&<Card><SHead t="About Me"/><p style={{lineHeight:1.9,color:'#475569',fontSize:'.96rem'}}>{bio}</p></Card>}
        {skills.length>0&&<Card><SHead t="Skills"/><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{skills.map((s,i)=><Anim key={i} delay={i*.02}><span style={{background:`${p}18`,color:'#1e293b',border:`1.5px solid ${p}33`,padding:'5px 14px',borderRadius:20,fontSize:'.82rem',fontWeight:600}}>{s.name||s}</span></Anim>)}</div></Card>}
        {projects.length>0&&<Card><SHead t="Projects"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(255px,1fr))',gap:16}}>{projects.map((pr,i)=><div key={i} style={{background:'#f8fafc',borderRadius:14,padding:18,border:'1px solid #e2e8f0',borderTop:`3px solid ${i%2===0?p:a}`}}><h3 style={{fontWeight:800,color:'#1e293b',fontSize:'.9rem',marginBottom:6}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.82rem',lineHeight:1.6,marginBottom:8}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:7}}>{pr.techStack.map(t=><span key={t} style={{background:`${a}18`,color:a,padding:'2px 7px',borderRadius:8,fontSize:'.7rem',fontWeight:600}}>{t}</span>)}</div>}<div style={{display:'flex',gap:10}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontWeight:700,fontSize:'.8rem',textDecoration:'none'}}>GitHub →</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontWeight:700,fontSize:'.8rem',textDecoration:'none'}}>Live →</a>}</div></div>)}</div></Card>}
        {(experience.length>0||education.length>0)&&<div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(300px,1fr))',gap:20}}>
          {experience.length>0&&<Card><SHead t="Experience"/>{experience.map((e,i)=><div key={i} style={{paddingLeft:16,borderLeft:`3px solid ${p}`,marginBottom:16}}><h3 style={{fontWeight:800,color:'#1e293b',fontSize:'.9rem'}}>{e.role}</h3><p style={{color:p,fontWeight:600,fontSize:'.83rem',margin:'2px 0'}}>{e.company}</p><p style={{fontSize:'.74rem',color:'#9ca3af',marginBottom:e.description?5:0}}>{e.startDate}–{e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.83rem',color:'#64748b',lineHeight:1.65}}>{e.description}</p>}</div>)}</Card>}
          {education.length>0&&<Card><SHead t="Education"/>{education.map((e,i)=><div key={i} style={{paddingLeft:16,borderLeft:`3px solid ${a}`,marginBottom:14}}><h3 style={{fontWeight:800,color:'#1e293b',fontSize:'.9rem'}}>{e.degree}{e.field?' in '+e.field:''}</h3><p style={{color:a,fontWeight:600,fontSize:'.83rem'}}>{e.institution}</p><p style={{fontSize:'.74rem',color:'#9ca3af'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div>)}</Card>}
        </div>}
        {certifications&&certifications.length>0&&<Card><SHead t="Certifications"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:12}}>{certifications.map((cert,i)=><div key={i} style={{background:'#f8fafc',borderRadius:12,padding:14,border:'1px solid #e2e8f0',borderLeft:`3px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#9ca3af'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>)}</div></Card>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 24 — TERMINAL PRO (Enhanced dark terminal + typing)
═══════════════════════════════════════════════════════════ */
function T24Terminal({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const [typed, setTyped] = useState('');
  const cmd = `> whoami && cat portfolio.md`;
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => { if (i <= cmd.length) { setTyped(cmd.slice(0,i)); i++; } else clearInterval(id); }, 60);
    return () => clearInterval(id);
  }, []);
  const Block = ({title,children,delay=0}) => (
    <div className="tmpl-root" style={{background:'rgba(0,0,0,.5)',border:`1px solid ${p}22`,borderRadius:8,overflow:'hidden',marginBottom:16,animation:`fadeUp .4s ${delay}s both`}}>
      <div style={{background:`${p}18`,padding:'6px 14px',borderBottom:`1px solid ${p}22`,fontSize:'.72rem',color:p,fontFamily:'monospace',display:'flex',alignItems:'center',gap:8}}>
        <span style={{width:8,height:8,borderRadius:'50%',background:'#ef4444',display:'inline-block'}}/>
        <span style={{width:8,height:8,borderRadius:'50%',background:'#f59e0b',display:'inline-block'}}/>
        <span style={{width:8,height:8,borderRadius:'50%',background:'#10b981',display:'inline-block'}}/>
        <span style={{marginLeft:8}}>{title}</span>
      </div>
      <div style={{padding:18}}>{children}</div>
    </div>
  );
  return (
    <div style={{background:'#0d1117',minHeight:'100vh',fontFamily:'JetBrains Mono,monospace',color:'#c9d1d9'}}>
      <div style={{background:'#161b22',borderBottom:`1px solid ${p}22`,padding:'10px 24px',display:'flex',alignItems:'center',gap:12}}>
        <span style={{color:p,fontWeight:700,fontSize:'.9rem'}}>⚡ portfolio.sh</span>
        <span style={{fontSize:'.72rem',color:'#8b949e',marginLeft:'auto'}}>{pi.email||''}</span>
      </div>
      <div style={{maxWidth: isMobile?'100%':900,margin:'0 auto',padding:'28px 24px'}}>
        {/* Typing prompt */}
        <div style={{fontFamily:'monospace',fontSize:'.88rem',color:p,marginBottom:24,padding:'14px 18px',background:'rgba(0,0,0,.4)',borderRadius:8,border:`1px solid ${p}22`}}>
          {typed}<span style={{animation:'blink 1s step-end infinite',color:p}}>▮</span>
        </div>
        {/* Hero block */}
        <Block title="whoami.sh" delay={.3}>
          <div style={{display:'flex',alignItems:'center',gap:18,flexWrap:'wrap'}}>
            {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:72,height:72,borderRadius:'50%',objectFit:'cover',border:`2px solid ${p}`,flexShrink:0}}/>:<div style={{width:72,height:72,borderRadius:'50%',background:`${p}18`,border:`2px solid ${p}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.5rem',fontWeight:800,color:p,flexShrink:0}}>{(pi.name||'?')[0]}</div>}
            <div>
              <div style={{fontSize:'.7rem',color:'#8b949e',marginBottom:3}}>{'// output:'}</div>
              <h1 style={{fontSize:'1.6rem',fontWeight:800,color:'#fff',marginBottom:4}}>{pi.name||'Developer'}</h1>
              <p style={{color:p,fontSize:'.88rem',marginBottom:8}}>{pi.title||''}</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:8,fontSize:'.72rem',color:'#8b949e'}}>{[pi.email&&pi.email,pi.location&&pi.location,pi.github&&'github.com/'+pi.github.split('/').pop()].filter(Boolean).map((l,i)=><span key={i}>{l}</span>)}</div>
            </div>
          </div>
        </Block>
        {bio&&<Block title="bio.txt" delay={.35}><p style={{lineHeight:1.8,color:'#c9d1d9',fontSize:'.86rem'}}>{bio}</p></Block>}
        {skills.length>0&&<Block title="skills.json" delay={.4}><div style={{display:'flex',flexWrap:'wrap',gap:7}}>{skills.map((s,i)=><span key={i} style={{background:`${p}14`,border:`1px solid ${p}33`,color:p,padding:'3px 10px',borderRadius:4,fontSize:'.78rem',fontFamily:'monospace'}}>{`"${s.name||s}"`}</span>)}</div></Block>}
        {projects.length>0&&<Block title="projects/" delay={.42}><div style={{display:'flex',flexDirection:'column',gap:14}}>{projects.map((pr,i)=><div key={i} style={{borderLeft:`2px solid ${p}44`,paddingLeft:14}}><div style={{color:a,fontSize:'.68rem',marginBottom:3}}>{`// project[${i}]`}</div><h3 style={{fontWeight:700,color:'#fff',fontSize:'.88rem',marginBottom:5}}>{pr.title}</h3><p style={{color:'#8b949e',fontSize:'.8rem',lineHeight:1.6,marginBottom:7}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:6}}>{pr.techStack.map(t=><span key={t} style={{background:`${a}14`,color:a,padding:'1px 6px',borderRadius:4,fontSize:'.7rem',fontFamily:'monospace'}}>{t}</span>)}</div>}<div style={{display:'flex',gap:10}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontSize:'.74rem',textDecoration:'none'}}>[github]</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontSize:'.74rem',textDecoration:'none'}}>[live]</a>}</div></div>)}</div></Block>}
        {(experience.length>0||education.length>0)&&<div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
          {experience.length>0&&<Block title="experience.log" delay={.44}>{experience.map((e,i)=><div key={i} style={{borderLeft:`2px solid ${p}44`,paddingLeft:12,marginBottom:14}}><h3 style={{fontWeight:700,color:'#fff',fontSize:'.86rem'}}>{e.role}</h3><p style={{color:p,fontSize:'.78rem',margin:'2px 0'}}>{e.company}</p><p style={{fontSize:'.7rem',color:'#8b949e',marginBottom:e.description?4:0}}>{e.startDate}–{e.current?'Present':e.endDate}</p>{e.description&&<p style={{fontSize:'.78rem',color:'#8b949e',lineHeight:1.6}}>{e.description}</p>}</div>)}</Block>}
          {education.length>0&&<Block title="education.md" delay={.46}>{education.map((e,i)=><div key={i} style={{borderLeft:`2px solid ${a}44`,paddingLeft:12,marginBottom:12}}><h3 style={{fontWeight:700,color:'#fff',fontSize:'.86rem'}}>{e.degree}{e.field?' – '+e.field:''}</h3><p style={{color:a,fontSize:'.78rem'}}>{e.institution}</p><p style={{fontSize:'.7rem',color:'#8b949e'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div>)}</Block>}
        </div>}
        {certifications&&certifications.length>0&&<Block title="certifications.list" delay={.48}><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(185px,1fr))',gap:10}}>{certifications.map((cert,i)=><div key={i} style={{background:`${p}0a`,border:`1px solid ${p}22`,borderRadius:6,padding:12,borderLeft:`2px solid ${p}`}}><div style={{fontWeight:700,fontSize:'.82rem',color:'#fff',marginBottom:2}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.72rem'}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.68rem',color:'#8b949e'}}>📅 {cert.date}</div>}</div>)}</div></Block>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 25 — MAGAZINE PRO (Bold editorial, big typography, accent strip)
═══════════════════════════════════════════════════════════ */
function T25Magazine({ pi, bio, skills, projects, experience, education, certifications, p, a, font, isMobile, isTablet }) {
  const Rule = () => <div style={{height:2,background:`linear-gradient(90deg,${p},${a},${p})`,margin:'0 0 24px'}}/>;
  const SLabel = ({t}) => <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:18}}><span style={{background:p,color:'#fff',padding:'3px 12px',borderRadius:4,fontSize:'.7rem',fontWeight:800,textTransform:'uppercase',letterSpacing:'.1em'}}>{t}</span><div style={{flex:1,height:1,background:'#e2e8f0'}}/></div>;
  return (
    <div className="tmpl-root" style={{background:'#fff',minHeight:'100vh',fontFamily:`'${font||'Playfair Display'}',serif`}}>
      {/* Top accent bar */}
      <div style={{height:6,background:`linear-gradient(90deg,${p},${a})`}}/>
      {/* Masthead */}
      <div style={{background:'#1e293b',padding:'32px 48px',display:'flex',alignItems:'center',gap:20,flexWrap:'wrap'}}>
        {pi.avatar?<img src={pi.avatar} alt={pi.name} style={{width:80,height:80,borderRadius:'50%',objectFit:'cover',border:`3px solid ${p}`,flexShrink:0}}/>:<div style={{width:80,height:80,borderRadius:'50%',background:`linear-gradient(135deg,${p},${a})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',fontWeight:800,color:'#fff',flexShrink:0}}>{(pi.name||'?')[0]}</div>}
        <div>
          <h1 style={{fontFamily:'Outfit,sans-serif',fontSize:'clamp(2rem,5vw,3rem)',fontWeight:900,color:'#fff',lineHeight:.95,marginBottom:6}}>{pi.name||'Your Name'}</h1>
          <p style={{color:p,fontWeight:700,fontSize:'.96rem',marginBottom:10}}>{pi.title||''}</p>
          <div style={{display:'flex',gap:14,fontSize:'.78rem',color:'rgba(255,255,255,.6)',flexWrap:'wrap'}}>{[pi.email&&pi.email,pi.location&&`📍 ${pi.location}`,pi.github&&'GitHub ↗',pi.linkedin&&'LinkedIn ↗'].filter(Boolean).map((l,i)=><span key={i}>{l}</span>)}</div>
        </div>
        <div style={{marginLeft:'auto',textAlign:'right',display:'none'}}/>
      </div>
      {/* Body */}
      <div style={{maxWidth:980,margin:'0 auto',padding: isMobile?'20px 16px':isTablet?'30px 20px':'40px 48px'}}>
        {bio&&<><Rule/><div style={{marginBottom:36}}><SLabel t="Profile"/><p style={{fontFamily:"'Playfair Display',serif",fontSize:'1.15rem',lineHeight:2,color:'#374151',fontStyle:'italic'}}>{bio}</p></div></>}
        {skills.length>0&&<><Rule/><div style={{marginBottom:36}}><SLabel t="Expertise"/><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{skills.map((s,i)=><span key={i} style={{border:`1.5px solid #1e293b`,padding:'5px 14px',borderRadius:4,fontSize:'.82rem',fontWeight:600,color:'#1e293b',fontFamily:'DM Sans,sans-serif'}}>{s.name||s}</span>)}</div></div></>}
        {projects.length>0&&<><Rule/><div style={{marginBottom:36}}><SLabel t="Projects"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(275px,1fr))',gap:18}}>{projects.map((pr,i)=><div key={i} style={{borderTop:`3px solid ${i%2===0?p:a}`,paddingTop:14}}><h3 style={{fontFamily:'Outfit,sans-serif',fontWeight:800,fontSize:'.95rem',color:'#1e293b',marginBottom:6}}>{pr.title}</h3><p style={{color:'#64748b',fontSize:'.83rem',lineHeight:1.7,marginBottom:8,fontFamily:'DM Sans,sans-serif'}}>{pr.description}</p>{pr.techStack?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:7}}>{pr.techStack.map(t=><span key={t} style={{background:`${p}12`,color:p,padding:'2px 7px',borderRadius:4,fontSize:'.7rem',fontFamily:'DM Sans,sans-serif',fontWeight:600}}>{t}</span>)}</div>}<div style={{display:'flex',gap:12}}>{pr.githubUrl&&<a href={pr.githubUrl} style={{color:p,fontWeight:700,fontSize:'.8rem',textDecoration:'none',fontFamily:'DM Sans,sans-serif',borderBottom:`1px solid ${p}`}}>GitHub ↗</a>}{pr.liveUrl&&<a href={pr.liveUrl} style={{color:a,fontWeight:700,fontSize:'.8rem',textDecoration:'none',fontFamily:'DM Sans,sans-serif',borderBottom:`1px solid ${a}`}}>Live ↗</a>}</div></div>)}</div></div></>}
        {(experience.length>0||education.length>0)&&<><Rule/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(300px,1fr))',gap:32,marginBottom:36}}>
          {experience.length>0&&<div><SLabel t="Experience"/>{experience.map((e,i)=><div key={i} style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'80px 1fr',gap:14,marginBottom:18,fontFamily:'DM Sans,sans-serif'}}><div style={{fontSize:'.72rem',color:'#9ca3af',paddingTop:3}}>{e.startDate}<br/>—<br/>{e.current?'Present':e.endDate}</div><div><h3 style={{fontWeight:800,fontSize:'.9rem',color:'#1e293b'}}>{e.role}</h3><p style={{color:p,fontSize:'.83rem',fontWeight:600,margin:'2px 0'}}>{e.company}</p>{e.description&&<p style={{fontSize:'.82rem',color:'#64748b',lineHeight:1.65,marginTop:4}}>{e.description}</p>}</div></div>)}</div>}
          {education.length>0&&<div><SLabel t="Education"/>{education.map((e,i)=><div key={i} style={{marginBottom:16,fontFamily:'DM Sans,sans-serif',paddingLeft:14,borderLeft:`3px solid ${a}`}}><h3 style={{fontWeight:800,color:'#1e293b',fontSize:'.9rem'}}>{e.degree}{e.field?' – '+e.field:''}</h3><p style={{color:a,fontWeight:600,fontSize:'.83rem'}}>{e.institution}</p><p style={{fontSize:'.74rem',color:'#9ca3af'}}>{e.startYear}–{e.endYear}{e.gpa?' · '+e.gpa:''}</p></div>)}</div>}
        </div></>}
        {certifications&&certifications.length>0&&<><Rule/><div style={{marginBottom:36}}><SLabel t="Certifications"/><div style={{display:'grid',gridTemplateColumns: isMobile?'1fr':'repeat(auto-fill,minmax(190px,1fr))',gap:12}}>{certifications.map((cert,i)=><div key={i} style={{background:'#f8fafc',borderRadius:8,padding:14,borderLeft:`3px solid ${p}`,fontFamily:'DM Sans,sans-serif'}}><div style={{fontWeight:700,fontSize:'.85rem',color:'#1e293b',marginBottom:3}}>{cert.name}</div>{cert.issuer&&<div style={{color:p,fontSize:'.76rem',fontWeight:600,marginBottom:2}}>{cert.issuer}</div>}{cert.date&&<div style={{fontSize:'.7rem',color:'#9ca3af'}}>📅 {cert.date}</div>}{cert.url&&<a href={cert.url} target="_blank" rel="noreferrer" style={{fontSize:'.7rem',color:p,textDecoration:'none',display:'block',marginTop:3}}>View ↗</a>}</div>)}</div></div></>}
      </div>
    </div>
  );
}
