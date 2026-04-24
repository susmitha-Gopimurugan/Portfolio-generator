import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePortfolio } from '../context/PortfolioContext';
import { aiAPI } from '../utils/api';
import './JobMatchPage.css';

/* ── Keyword extractor ── */
const TECH_KW = ['javascript','typescript','python','java','c++','c#','go','rust','ruby','php','swift','kotlin','dart','scala','html','css','react','vue','angular','next.js','nextjs','node.js','nodejs','express','django','flask','fastapi','spring','laravel','rails','nestjs','.net','mongodb','postgresql','mysql','sqlite','redis','firebase','supabase','docker','kubernetes','aws','gcp','azure','jenkins','git','github','figma','tensorflow','pytorch','scikit-learn','pandas','numpy','react native','flutter','graphql','rest','restful','agile','scrum','linux','nginx','tailwind','bootstrap','redux','webpack','vite','ci/cd','devops','machine learning','deep learning','data science','nlp','computer vision','sql','nosql','typescript','android','ios'];

function extractKeywords(text) {
  const lower = text.toLowerCase();
  return [...new Set(TECH_KW.filter(k => lower.includes(k)))];
}

function scoreMatch(portfolioText, jdKeywords) {
  const lower = portfolioText.toLowerCase();
  const matched = jdKeywords.filter(k => lower.includes(k));
  const missing = jdKeywords.filter(k => !lower.includes(k));
  const score   = jdKeywords.length ? Math.round((matched.length / jdKeywords.length) * 100) : 0;
  return { score, matched, missing };
}

function extractTextFromHTML(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

const SAMPLE_JD = `We're looking for a Full Stack Developer with:
- React.js or Next.js for frontend
- Node.js / Express for REST APIs  
- MongoDB or PostgreSQL for databases
- Docker and AWS for cloud deployment
- TypeScript, Git, Agile methodology
Bonus: Redis, GraphQL, CI/CD, Kubernetes`;

const scoreColor = s => s>=75?'#16a34a':s>=50?'#d97706':s>=25?'#f05a28':'#dc2626';
const scoreLabel = s => s>=75?'🎉 Strong Match!':s>=50?'👍 Good Match':s>=25?'⚠️ Partial Match':'❌ Weak Match';

export default function JobMatchPage() {
  const navigate   = useNavigate();
  const { portfolio } = usePortfolio();
  const fileRef    = useRef();

  const [htmlText,    setHtmlText]    = useState('');
  const [htmlName,    setHtmlName]    = useState('');
  const [jd,          setJd]          = useState('');
  const [result,      setResult]      = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [aiTips,      setAiTips]      = useState('');
  const [aiLoading,   setAiLoading]   = useState(false);
  const [usePortFile, setUsePortFile] = useState(false);

  /* Load HTML file */
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.html') && !file.name.endsWith('.htm')) { toast.error('Please upload an HTML file'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => { setHtmlText(ev.target.result); setHtmlName(file.name); setResult(null); setAiTips(''); };
    reader.readAsText(file);
  };

  /* Use current portfolio from builder */
  const useCurrentPortfolio = () => {
    const pi = portfolio.personalInfo || {};
    const text = [
      pi.name, pi.title, portfolio.bio,
      (portfolio.skills||[]).map(s=>s.name||s).join(' '),
      (portfolio.projects||[]).map(p=>[p.title,p.description,...(p.techStack||[])].join(' ')).join(' '),
      (portfolio.experience||[]).map(e=>e.role+' '+e.company+' '+e.description).join(' '),
    ].filter(Boolean).join(' ');
    setHtmlText(text); setHtmlName('Current Portfolio (from Builder)'); setResult(null); setAiTips('');
    setUsePortFile(true);
    toast.success('Portfolio data loaded!');
  };

  const analyse = () => {
    if (!htmlText.trim()) { toast.error('Upload a portfolio file or load from builder'); return; }
    if (!jd.trim())       { toast.error('Paste a job description'); return; }
    setLoading(true);
    setTimeout(() => {
      try {
        const portText = htmlText.includes('<') ? extractTextFromHTML(htmlText) : htmlText;
        const jdKw     = extractKeywords(jd);
        if (!jdKw.length) { toast.error('No tech keywords found in the JD'); setLoading(false); return; }
        const res = scoreMatch(portText, jdKw);
        setResult({ ...res, jdKw });
        setAiTips('');
      } catch(e) { toast.error(e.message); }
      finally { setLoading(false); }
    }, 400);
  };

  const getAiTips = async () => {
    if (!result) return;
    setAiLoading(true);
    try {
      const prompt = `Job keywords: ${result.jdKw.join(', ')}. Matched: ${result.matched.join(', ')}. Missing: ${result.missing.join(', ')}. Score: ${result.score}%. Give exactly 3 concise actionable tips (each under 25 words) to improve this portfolio for the job.`;
      const res = await aiAPI.generateBio({ name:'job match', title:prompt, skills:[], tone:'technical' });
      setAiTips(res.bio || '1. Add missing skills to your Skills section.\n2. Build a project using 2-3 missing technologies.\n3. Mention relevant keywords in your bio.');
    } catch {
      setAiTips('1. Add the missing skills to your Skills section.\n2. Build a small project using missing technologies.\n3. Update your bio to mention matched skills explicitly.');
    } finally { setAiLoading(false); }
  };

  return (
    <div className="jm-page">
      {/* Header */}
      <header className="jm-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>← Dashboard</button>
        <div className="jm-header-title">
          <span className="jm-title-icon">🎯</span>
          <div>
            <div className="jm-title-name">Job Description Matcher</div>
            <div className="jm-title-sub">Find your match score in seconds</div>
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/builder')}>Open Builder</button>
      </header>

      <div className="jm-body">
        {/* Left panel */}
        <div className="jm-left">

          {/* Portfolio input */}
          <div className="jm-section">
            <h3 className="jm-section-title">📄 Step 1 — Your Portfolio</h3>
            <div className="jm-port-options">
              <button
                className={`jm-port-opt ${usePortFile?'active':''}`}
                onClick={useCurrentPortfolio}
              >
                <span>⚡</span>
                <span>Use Current Portfolio</span>
                <span className="jm-opt-sub">From builder</span>
              </button>
              <button
                className={`jm-port-opt ${!usePortFile&&htmlName?'active':''}`}
                onClick={() => { setUsePortFile(false); fileRef.current?.click(); }}
              >
                <span>📁</span>
                <span>Upload HTML File</span>
                <span className="jm-opt-sub">Downloaded ZIP</span>
              </button>
              <input ref={fileRef} type="file" accept=".html,.htm" style={{display:'none'}} onChange={handleFile}/>
            </div>
            {htmlName && (
              <div className="jm-file-loaded">
                ✅ Loaded: <strong>{htmlName}</strong>
                <button onClick={()=>{setHtmlText('');setHtmlName('');setUsePortFile(false);setResult(null);setAiTips('');}} style={{marginLeft:8,background:'none',border:'none',cursor:'pointer',color:'#dc2626',fontSize:'.8rem'}}>✕ Remove</button>
              </div>
            )}
          </div>

          {/* JD input */}
          <div className="jm-section">
            <h3 className="jm-section-title">📋 Step 2 — Job Description</h3>
            <textarea
              className="form-textarea jm-jd-input"
              rows={8}
              placeholder={SAMPLE_JD}
              value={jd}
              onChange={e=>{setJd(e.target.value);setResult(null);setAiTips('');}}
            />
            <button className="btn btn-ghost btn-sm" style={{marginTop:6}} onClick={()=>{setJd(SAMPLE_JD);setResult(null);setAiTips('');}}>
              Try Sample JD
            </button>
          </div>

          <button
            className="btn btn-primary"
            style={{width:'100%',justifyContent:'center',padding:13,fontSize:'1rem'}}
            onClick={analyse}
            disabled={loading || !htmlText || !jd}
          >
            {loading ? <><span className="spinner"/> Analysing…</> : '🎯 Analyse Match'}
          </button>
        </div>

        {/* Right panel — results */}
        <div className="jm-right">
          {!result ? (
            <div className="jm-empty">
              <div className="jm-empty-icon">🎯</div>
              <h3>Your match results will appear here</h3>
              <p>Upload your portfolio and paste a job description, then click Analyse.</p>
            </div>
          ) : (
            <div className="jm-results">
              {/* Score */}
              <div className="jm-score-card">
                <div className="jm-score-num" style={{color:scoreColor(result.score)}}>{result.score}%</div>
                <div className="jm-score-bar-wrap">
                  <div className="jm-score-bar-fill" style={{width:result.score+'%', background:scoreColor(result.score)}}/>
                </div>
                <div className="jm-score-label">{scoreLabel(result.score)}</div>
                <div className="jm-score-sub">{result.matched.length} of {result.jdKw.length} keywords matched</div>
              </div>

              {/* Matched */}
              {result.matched.length > 0 && (
                <div className="jm-chip-box jm-matched">
                  <div className="jm-chip-title">✅ Matched Skills ({result.matched.length})</div>
                  <div className="jm-chips">
                    {result.matched.map((s,i)=><span key={i} className="jm-chip jm-chip-green">{s}</span>)}
                  </div>
                </div>
              )}

              {/* Missing */}
              {result.missing.length > 0 && (
                <div className="jm-chip-box jm-missing">
                  <div className="jm-chip-title">❌ Missing Keywords ({result.missing.length})</div>
                  <div className="jm-chips">
                    {result.missing.map((s,i)=><span key={i} className="jm-chip jm-chip-red">{s}</span>)}
                  </div>
                </div>
              )}

              {/* AI Tips */}
              <div className="jm-ai-box">
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:aiTips?12:0}}>
                  <span className="jm-ai-title">🤖 AI Improvement Tips</span>
                  {!aiTips && <button className="btn btn-primary btn-sm" onClick={getAiTips} disabled={aiLoading}>{aiLoading?<><span className="spinner"/> Thinking…</>:'Get AI Tips'}</button>}
                </div>
                {aiTips && <div className="jm-ai-text" style={{whiteSpace:'pre-line'}}>{aiTips}</div>}
              </div>

              {/* Quick fix */}
              {result.missing.length > 0 && (
                <div className="jm-quick-fix">
                  <strong>💡 Quick fix:</strong> Go to your Builder → Skills step and add the missing keywords above to instantly boost your score.
                  <button className="btn btn-navy btn-sm" style={{marginLeft:12}} onClick={()=>navigate('/builder')}>Open Builder</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
