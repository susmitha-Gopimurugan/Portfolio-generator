import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';
import { aiAPI } from '../../utils/api';

/* ── Keyword extractor from JD text ── */
function extractJDKeywords(jd) {
  const TECH_WORDS = [
    'javascript','typescript','python','java','c++','c#','go','rust','ruby','php',
    'react','vue','angular','next.js','node.js','express','django','flask','fastapi',
    'mongodb','postgresql','mysql','redis','firebase','docker','kubernetes','aws','gcp','azure',
    'git','figma','graphql','rest','agile','scrum','tailwind','bootstrap','redux',
    'machine learning','deep learning','tensorflow','pytorch','data science','nlp','cv',
    'android','ios','flutter','react native','spring','laravel','rails','nestjs',
    'ci/cd','devops','linux','nginx','vercel','netlify','sql','nosql',
  ];
  const text = jd.toLowerCase();
  return TECH_WORDS.filter(t => text.includes(t.toLowerCase()));
}

function scoreMatch(portfolioSkills, jdKeywords) {
  if (!jdKeywords.length) return { score: 0, matched: [], missing: [] };
  const pSkills = portfolioSkills.map(s => (s.name || s).toLowerCase());
  const matched = jdKeywords.filter(k => pSkills.some(ps => ps.includes(k) || k.includes(ps)));
  const missing = jdKeywords.filter(k => !pSkills.some(ps => ps.includes(k) || k.includes(ps)));
  const score   = Math.round((matched.length / jdKeywords.length) * 100);
  return { score, matched, missing };
}

const SAMPLE_JD = `We are looking for a Full Stack Developer with experience in:
- React.js / Next.js for frontend development
- Node.js / Express for backend APIs
- MongoDB or PostgreSQL for databases
- Docker and AWS for deployment
- Git for version control
- Agile / Scrum methodology
Bonus: TypeScript, Redis, GraphQL, CI/CD`;

export default function JobMatcher() {
  const { portfolio } = usePortfolio();
  const [jd,        setJd]       = useState('');
  const [result,    setResult]   = useState(null);
  const [loading,   setLoading]  = useState(false);
  const [aiTips,    setAiTips]   = useState('');
  const [aiLoading, setAiLoading]= useState(false);

  const analyse = () => {
    if (!jd.trim()) { toast.error('Paste a job description first'); return; }
    const jdKeywords = extractJDKeywords(jd);
    if (!jdKeywords.length) { toast.error('No tech keywords found in the JD. Try a more detailed description.'); return; }
    const match = scoreMatch(portfolio.skills || [], jdKeywords);
    setResult({ ...match, jdKeywords });
    setAiTips('');
  };

  const getAiAdvice = async () => {
    if (!result) return;
    setAiLoading(true);
    try {
      const prompt = `Job description keywords: ${result.jdKeywords.join(', ')}.\nMy matched skills: ${result.matched.join(', ')}.\nMissing skills: ${result.missing.join(', ')}.\nMatch score: ${result.score}%.\nGive 3 concise, actionable tips to improve my portfolio for this job. Keep each tip under 30 words.`;
      const res = await aiAPI.generateBio({ name: 'job match analysis', title: prompt, skills: [], tone: 'technical' });
      setAiTips(res.bio || 'Focus on learning the missing skills, add relevant projects, and tailor your bio to the role.');
    } catch {
      setAiTips('1. Add the missing skills to your Skills section.\n2. Build a project using 2-3 of the missing technologies.\n3. Update your bio to mention experience with the matched skills.');
    } finally { setAiLoading(false); }
  };

  const scoreColor = (s) => s >= 75 ? '#16a34a' : s >= 50 ? '#d97706' : s >= 25 ? '#f05a28' : '#dc2626';
  const scoreLabel = (s) => s >= 75 ? '🎉 Strong Match' : s >= 50 ? '👍 Good Match' : s >= 25 ? '⚠️ Partial Match' : '❌ Weak Match';

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

      {/* Header */}
      <div style={{ background:'var(--orange-bg)', border:'1.5px solid rgba(240,90,40,.25)', borderRadius:'var(--radius-lg)', padding:20 }}>
        <h4 style={{ fontSize:'.95rem', fontWeight:800, color:'var(--navy)', marginBottom:6, display:'flex', alignItems:'center', gap:8 }}>
          🎯 Job Description Matcher
        </h4>
        <p style={{ fontSize:'.82rem', color:'var(--text-muted)', lineHeight:1.6 }}>
          Paste any job description below. We'll analyse how well your portfolio skills match it and tell you exactly what's missing.
        </p>
      </div>

      {/* JD input */}
      <div className="form-group" style={{ marginBottom:0 }}>
        <label className="form-label">Paste Job Description</label>
        <textarea
          className="form-textarea"
          rows={6}
          placeholder={SAMPLE_JD}
          value={jd}
          onChange={e => { setJd(e.target.value); setResult(null); setAiTips(''); }}
          style={{ fontFamily:'monospace', fontSize:'.82rem', lineHeight:1.6 }}
        />
      </div>

      <div style={{ display:'flex', gap:10 }}>
        <button className="btn btn-primary" style={{ flex:1, justifyContent:'center' }} onClick={analyse}>
          🎯 Analyse Match
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setJd(SAMPLE_JD); setResult(null); setAiTips(''); }}>
          Try Sample
        </button>
      </div>

      {/* Results */}
      {result && (
        <div style={{ display:'flex', flexDirection:'column', gap:14, animation:'fadeIn .4s ease' }}>

          {/* Score ring */}
          <div style={{ background:'#fff', border:'1.5px solid var(--border)', borderRadius:'var(--radius-lg)', padding:22, textAlign:'center', boxShadow:'var(--shadow-sm)' }}>
            <div style={{ fontSize:'3rem', fontWeight:800, color:scoreColor(result.score), fontFamily:"'Outfit',sans-serif", lineHeight:1 }}>
              {result.score}%
            </div>
            <div style={{ height:8, background:'var(--gray-100)', borderRadius:4, overflow:'hidden', margin:'12px 0 8px' }}>
              <div style={{ height:'100%', width:result.score+'%', background:scoreColor(result.score), borderRadius:4, transition:'width .8s ease' }}/>
            </div>
            <div style={{ fontSize:'1rem', fontWeight:700, color:'var(--navy)' }}>{scoreLabel(result.score)}</div>
            <div style={{ fontSize:'.78rem', color:'var(--text-muted)', marginTop:4 }}>
              {result.matched.length} of {result.jdKeywords.length} keywords matched
            </div>
          </div>

          {/* Matched skills */}
          {result.matched.length > 0 && (
            <div style={{ background:'#f0fdf4', border:'1.5px solid #bbf7d0', borderRadius:'var(--radius-lg)', padding:16 }}>
              <div style={{ fontSize:'.8rem', fontWeight:700, color:'#15803d', marginBottom:10, display:'flex', alignItems:'center', gap:6 }}>
                ✅ Your Matched Skills ({result.matched.length})
              </div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                {result.matched.map((s,i) => (
                  <span key={i} style={{ background:'#dcfce7', color:'#15803d', border:'1px solid #86efac', padding:'4px 11px', borderRadius:20, fontSize:'.78rem', fontWeight:700 }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Missing skills */}
          {result.missing.length > 0 && (
            <div style={{ background:'#fef2f2', border:'1.5px solid #fecaca', borderRadius:'var(--radius-lg)', padding:16 }}>
              <div style={{ fontSize:'.8rem', fontWeight:700, color:'#dc2626', marginBottom:10, display:'flex', alignItems:'center', gap:6 }}>
                ❌ Missing Keywords ({result.missing.length}) — add these to your portfolio
              </div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                {result.missing.map((s,i) => (
                  <span key={i} style={{ background:'#fee2e2', color:'#dc2626', border:'1px solid #fca5a5', padding:'4px 11px', borderRadius:20, fontSize:'.78rem', fontWeight:700 }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI advice */}
          <div style={{ background:'var(--gray-50)', border:'1.5px solid var(--border)', borderRadius:'var(--radius-lg)', padding:16 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: aiTips ? 12 : 0 }}>
              <span style={{ fontSize:'.84rem', fontWeight:700, color:'var(--navy)' }}>🤖 AI Improvement Tips</span>
              {!aiTips && (
                <button className="btn btn-primary btn-sm" onClick={getAiAdvice} disabled={aiLoading}>
                  {aiLoading ? <><span className="spinner"/> Thinking…</> : 'Get AI Tips'}
                </button>
              )}
            </div>
            {aiTips && (
              <div style={{ fontSize:'.83rem', color:'var(--text-body)', lineHeight:1.75, whiteSpace:'pre-line' }}>
                {aiTips}
              </div>
            )}
          </div>

          {/* Quick action */}
          {result.missing.length > 0 && (
            <div style={{ background:'var(--orange-bg)', border:'1.5px solid rgba(240,90,40,.25)', borderRadius:'var(--radius-lg)', padding:14, fontSize:'.82rem', color:'var(--text-body)', lineHeight:1.6 }}>
              <strong style={{ color:'var(--orange)' }}>💡 Quick fix:</strong> Go to Step 4 (Skills) and add the missing keywords to increase your match score. Even "familiar" skills count!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
