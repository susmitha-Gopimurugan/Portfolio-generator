import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';
import ScorePanel from '../components/builder/ScorePanel';
import PortfolioRenderer from '../components/preview/PortfolioRenderer';
import QRModal from '../components/preview/QRModal';
import './PreviewPage.css';
import StatsBar from '../components/preview/StatsBar';
import ShareCard from '../components/preview/ShareCard';
import TemplateSwitcher from '../components/preview/TemplateSwitcher';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function buildHTML(data) {
  const { personalInfo:pi={}, bio='', skills=[], projects=[], experience=[], education=[], theme={} } = data;
  const p = theme.primaryColor||'#6366f1', a = theme.accentColor||'#f59e0b';
  const avatarHtml = pi.avatar ? `<img src="${pi.avatar}" alt="${pi.name||''}" style="width:96px;height:96px;border-radius:50%;border:4px solid rgba(255,255,255,.4);object-fit:cover;margin-bottom:20px;display:block;margin-left:auto;margin-right:auto">` : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${pi.name||'Portfolio'}</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}:root{--p:${p};--a:${a}}body{font-family:'DM Sans',sans-serif;background:#0a0a0f;color:#e2e8f0}nav{position:sticky;top:0;background:${p}f0;backdrop-filter:blur(12px);padding:12px 40px;display:flex;gap:18px;align-items:center}nav strong{font-family:'Syne',sans-serif;font-weight:800;color:#fff;margin-right:auto;font-size:1.05rem}nav a{color:rgba(255,255,255,.8);text-decoration:none;font-size:.85rem}header{background:linear-gradient(135deg,${p},${p}99,${a}66);padding:76px 40px;color:#fff;position:relative;overflow:hidden;text-align:center}header::before{content:'';position:absolute;top:-80px;right:-80px;width:380px;height:380px;border-radius:50%;background:rgba(255,255,255,.05)}h1{font-family:'Syne',sans-serif;font-size:2.8rem;font-weight:800;margin-bottom:6px}.subtitle{font-size:1.1rem;opacity:.88;margin-bottom:18px}.links{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.link-pill{color:#fff;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.25);padding:4px 14px;border-radius:20px;font-size:.82rem;text-decoration:none;display:inline-block}main{max-width:920px;margin:0 auto;padding:56px 36px}section{margin-bottom:52px}h2{font-family:'Syne',sans-serif;font-size:1.5rem;color:var(--p);border-bottom:3px solid var(--a);padding-bottom:7px;margin-bottom:22px}.bio{font-size:1rem;line-height:1.9;color:#94a3b8;background:rgba(255,255,255,.03);padding:22px;border-radius:13px;border-left:4px solid var(--p)}.skills{display:flex;flex-wrap:wrap;gap:10px}.skill{background:rgba(99,102,241,.15);border:1px solid rgba(99,102,241,.3);color:#818cf8;padding:5px 15px;border-radius:20px;font-size:.86rem}.projects{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:18px}.card{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-top:3px solid var(--p);border-radius:14px;padding:22px}.card:nth-child(even){border-top-color:var(--a)}.card h3{font-weight:700;margin-bottom:7px}.card p{color:#94a3b8;font-size:.86rem;line-height:1.6;margin-bottom:11px}.tags{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}.tag{background:rgba(255,255,255,.06);color:#94a3b8;padding:2px 8px;border-radius:7px;font-size:.74rem}.clinks{display:flex;gap:12px}.clinks a{color:var(--p);text-decoration:none;font-size:.84rem;font-weight:600}.timeline{padding-left:18px;border-left:2px solid var(--p)}.tl{position:relative;padding-left:18px;margin-bottom:24px}.tl::before{content:'';position:absolute;left:-24px;top:5px;width:11px;height:11px;background:var(--a);border-radius:50%;border:2px solid var(--p)}.tl h3{font-weight:700;font-size:.92rem}.tl .co{color:var(--p);font-size:.85rem;margin:3px 0}.tl .dt{font-size:.76rem;color:#64748b}.tl .desc{font-size:.84rem;color:#94a3b8;margin-top:5px;line-height:1.6}footer{text-align:center;padding:36px;border-top:1px solid rgba(255,255,255,.08);color:#64748b;font-size:.85rem}footer strong{color:var(--a)}@media(max-width:600px){h1{font-size:2rem}.projects{grid-template-columns:1fr}main{padding:36px 18px}nav{padding:11px 18px}}</style></head>
<body><nav><strong>${pi.name||'Portfolio'}</strong><a href="#about">About</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#exp">Experience</a></nav>
<header>${avatarHtml}<h1>${pi.name||'Your Name'}</h1><p class="subtitle">${pi.title||''}</p><div class="links">${pi.email?`<a class="link-pill" href="mailto:${pi.email}">${pi.email}</a>`:''} ${pi.location?`<span class="link-pill">📍 ${pi.location}</span>`:''} ${pi.github?`<a class="link-pill" href="${pi.github}" target="_blank">GitHub ↗</a>`:''} ${pi.linkedin?`<a class="link-pill" href="${pi.linkedin}" target="_blank">LinkedIn ↗</a>`:''}</div></header>
<main>${bio?`<section id="about"><h2>About Me</h2><p class="bio">${bio}</p></section>`:''}${skills.length?`<section id="skills"><h2>Skills</h2><div class="skills">${skills.map(s=>`<span class="skill">${s.name||s}</span>`).join('')}</div></section>`:''}${projects.length?`<section id="projects"><h2>Projects</h2><div class="projects">${projects.map(pr=>`<div class="card"><h3>${pr.title}</h3><p>${pr.description||''}</p>${pr.techStack?.length?`<div class="tags">${pr.techStack.map(t=>`<span class="tag">${t}</span>`).join('')}</div>`:''}<div class="clinks">${pr.githubUrl?`<a href="${pr.githubUrl}">GitHub →</a>`:''} ${pr.liveUrl?`<a href="${pr.liveUrl}">Live →</a>`:''}</div></div>`).join('')}</div></section>`:''}${experience.length?`<section id="exp"><h2>Experience</h2><div class="timeline">${experience.map(e=>`<div class="tl"><h3>${e.role}</h3><div class="co">${e.company}</div><div class="dt">${e.startDate} – ${e.current?'Present':e.endDate}</div>${e.description?`<p class="desc">${e.description}</p>`:''}</div>`).join('')}</div></section>`:''}${education.length?`<section><h2>Education</h2><div class="timeline">${education.map(e=>`<div class="tl"><h3>${e.degree}${e.field?' in '+e.field:''}</h3><div class="co">${e.institution}</div><div class="dt">${e.startYear} – ${e.endYear}${e.gpa?' · GPA: '+e.gpa:''}</div></div>`).join('')}</div></section>`:''}</main>
<footer><p>Portfolio of <strong>${pi.name||'Developer'}</strong> — Built with <strong>PortfolioGen AI</strong></p></footer></body></html>`;
}

export default function PreviewPage() {
  const navigate = useNavigate();
  const { portfolio } = usePortfolio();
  const { user } = useAuth();
  const [showScore, setShowScore] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [device, setDevice] = useState('desktop');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    localStorage.setItem('portfoliogen_draft', JSON.stringify(portfolio));
  }, [portfolio]);


  const exportPDF = () => {
    const frame = document.querySelector('.preview-frame-inner');
    if (!frame) return;
    const win = window.open('', '_blank');
    win.document.write(`<!DOCTYPE html><html><head><title>${portfolio.personalInfo?.name || 'Portfolio'}</title><style>body{margin:0}@media print{@page{margin:0}}</style></head><body>`);
    win.document.write(frame.innerHTML);
    win.document.write('</body></html>');
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 500);
    toast.success('🖨 Opening print dialog — save as PDF!');
  };

  const safeName = () => (portfolio.personalInfo?.name || 'portfolio').replace(/\s+/g,'_');

  const downloadZip = async () => {
    setDownloading(true);
    try {
      const res = await fetch(`${API}/portfolio/download-zip`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(portfolio) });
      if (!res.ok) throw new Error('server');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download=safeName()+'_portfolio.zip'; a.click();
      URL.revokeObjectURL(url);
      toast.success('📦 Portfolio downloaded as ZIP!');
    } catch {
      const html = buildHTML(portfolio);
      const blob = new Blob([html],{type:'text/html'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download=safeName()+'.html'; a.click();
      URL.revokeObjectURL(url);
      toast.success('📄 Downloaded as HTML!');
    } finally { setDownloading(false); }
  };

  const handleShare = () => {
    const token = Math.random().toString(36).slice(2,14) + Date.now().toString(36);
    localStorage.setItem(`portfoliogen_share_${token}`, JSON.stringify(portfolio));
    const url = `${window.location.origin}/p/${token}`;
    setShareUrl(url);
    setShowShareModal(true);
  };

  const handleQR = () => {
    const token = Math.random().toString(36).slice(2,14) + Date.now().toString(36);
    localStorage.setItem(`portfoliogen_share_${token}`, JSON.stringify(portfolio));
    const url = `${window.location.origin}/p/${token}`;
    setShareUrl(url);
    setShowQR(true);
  };

  return (
    <div className="preview-page">
      <header className="preview-toolbar">
        <div className="toolbar-left">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/builder')}>← Edit</button>
          <span className="preview-title">✨ Preview</span>
        </div>
        <div className="device-switcher">
          {[['desktop','🖥','Desktop'],['tablet','📱','Tablet'],['mobile','📲','Mobile']].map(([d,ic,lb]) => (
            <button key={d} className={`device-btn ${device===d?'active':''}`} onClick={()=>setDevice(d)} title={lb}>
              {ic} <span className="device-label">{lb}</span>
            </button>
          ))}
        </div>
        <div className="toolbar-right">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/job-match')} title="Job Match">🎯</button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/help')}>❓</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowScore(s=>!s)}>📊</button>
          <button className="btn btn-ghost btn-sm" onClick={handleQR}>📱 QR</button>
          <button className="btn btn-ghost btn-sm" onClick={exportPDF}>🖨 PDF</button>
          <button className="btn btn-ghost btn-sm" onClick={handleShare}>🔗 Share</button>
          <button className="btn btn-primary btn-sm" onClick={downloadZip} disabled={downloading}>
            {downloading ? <><span className="spinner"/> ZIP…</> : '⬇ ZIP'}
          </button>
        </div>
      </header>

      <TemplateSwitcher/>
      <div className="preview-layout">
        <div className="preview-main">
          <div className={`preview-frame preview-frame-${device}`}>
            <div className="preview-frame-inner">
              <PortfolioRenderer data={portfolio} />
            </div>
          </div>
        </div>
        {showScore && <aside className="preview-score-sidebar"><ScorePanel onClose={()=>setShowScore(false)}/><div className="divider"/><ShareCard portfolio={portfolio}/></aside>}
      </div>

      <StatsBar portfolio={portfolio}/>
      {showShareModal && <ShareModal url={shareUrl} onClose={()=>setShowShareModal(false)} />}
      {showQR && <QRModal shareUrl={shareUrl} onClose={()=>setShowQR(false)} portfolio={portfolio} />}
    </div>
  );
}

function ShareModal({ url, onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(url); setCopied(true); setTimeout(()=>setCopied(false), 2000); };
  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="share-modal">
        <div className="share-modal-header">
          <div><h3>🔗 Share Your Portfolio</h3><p>Link works in the same browser. Deploy for public access.</p></div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="share-url-box">
          <div className="share-url-icon">🌐</div>
          <input className="share-url-input" value={url} readOnly onClick={e=>e.target.select()} />
          <button className={`btn ${copied?'btn-accent':'btn-primary'} btn-sm`} onClick={copy}>{copied?'✓ Copied':'📋 Copy'}</button>
        </div>
        <div className="share-note"><span>💡</span><span>For public sharing on any device, download ZIP and deploy to <strong>Netlify</strong> or <strong>GitHub Pages</strong>.</span></div>
        <div className="share-actions">
          <a className="share-action-btn netlify" href="https://app.netlify.com/drop" target="_blank" rel="noreferrer">▲ Netlify Drop</a>
          <a className="share-action-btn github" href="https://pages.github.com" target="_blank" rel="noreferrer">⌥ GitHub Pages</a>
          <a className="share-action-btn vercel" href="https://vercel.com/new" target="_blank" rel="noreferrer">◆ Vercel</a>
        </div>
      </div>
    </div>
  );
}
