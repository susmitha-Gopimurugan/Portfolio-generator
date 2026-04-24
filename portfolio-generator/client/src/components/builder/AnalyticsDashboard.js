import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';

/* ── Simulated analytics with localStorage persistence ── */
function getAnalytics(portfolioId) {
  const key = `pg_analytics_${portfolioId}`;
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  // Generate realistic initial data
  const data = {
    views:       Math.floor(Math.random()*80)+20,
    weekViews:   Array.from({length:7},()=>Math.floor(Math.random()*12)),
    topSkills:   [],
    topTemplate: '',
    shareClicks: Math.floor(Math.random()*15),
    lastUpdated: Date.now(),
    streak:      Math.floor(Math.random()*7)+1,
  };
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}

function incrementView(portfolioId) {
  const key = `pg_analytics_${portfolioId}`;
  const d = getAnalytics(portfolioId);
  d.views += 1;
  d.weekViews[6] = (d.weekViews[6]||0) + 1;
  localStorage.setItem(key, JSON.stringify(d));
}

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

export default function AnalyticsDashboard() {
  const { portfolio } = usePortfolio();
  const portfolioId = portfolio.personalInfo?.name?.replace(/\s+/g,'_') || 'default';
  const [data, setData] = useState(null);
  const [tab,  setTab ] = useState('score');

  useEffect(() => {
    incrementView(portfolioId);
    setData(getAnalytics(portfolioId));
  }, [portfolioId]);

  if (!data) return <div style={{padding:40,textAlign:'center',color:'var(--text-muted)'}}>Loading analytics…</div>;

  const maxBar = Math.max(...data.weekViews, 1);
  const totalScore = calcPortfolioScore(portfolio);
  const completeness = calcCompleteness(portfolio);
  const suggestions = buildSuggestions(portfolio);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}}>
      {/* Tabs */}
      <div style={{display:'flex',gap:0,background:'var(--gray-50)',borderRadius:'var(--radius)',border:'1.5px solid var(--border)',overflow:'hidden'}}>
        {[['score','🏆 Score'],['tips','💡 Tips']].map(([id,label])=>(
          <button key={id} onClick={()=>setTab(id)} style={{flex:1,padding:'9px 12px',background:tab===id?'#fff':'transparent',border:'none',cursor:'pointer',fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:'.84rem',fontWeight:700,color:tab===id?'var(--navy)':'var(--text-muted)',borderBottom:tab===id?'2px solid var(--orange)':'2px solid transparent',transition:'all .2s'}}>
            {label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      
      {/* ── SCORE TAB ── */}
      {tab==='score' && (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {[
            {label:'Personal Info',  val:scoreInfo(portfolio),       max:20, icon:'👤'},
            {label:'Bio Quality',    val:scoreBio(portfolio),        max:15, icon:'✍️'},
            {label:'Skills',         val:scoreSkills(portfolio),     max:20, icon:'⚡'},
            {label:'Projects',       val:scoreProjects(portfolio),   max:20, icon:'🚀'},
            {label:'Experience',     val:scoreExp(portfolio),        max:15, icon:'💼'},
            {label:'Education',      val:scoreEdu(portfolio),        max:10, icon:'🎓'},
          ].map((item,i)=>(
            <div key={i} style={{background:'#fff',border:'1.5px solid var(--border)',borderRadius:'var(--radius)',padding:'12px 16px',boxShadow:'var(--shadow-sm)'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:7}}>
                <span style={{fontSize:'.84rem',fontWeight:700,color:'var(--navy)',display:'flex',alignItems:'center',gap:7}}>
                  <span>{item.icon}</span>{item.label}
                </span>
                <span style={{fontSize:'.82rem',fontWeight:800,color:item.val>=item.max*0.7?'#16a34a':item.val>=item.max*0.4?'var(--orange)':'#dc2626'}}>
                  {item.val}/{item.max}
                </span>
              </div>
              <div style={{height:5,background:'var(--gray-100)',borderRadius:3,overflow:'hidden'}}>
                <div style={{height:'100%',width:Math.round((item.val/item.max)*100)+'%',background:item.val>=item.max*0.7?'#16a34a':item.val>=item.max*0.4?'var(--orange)':'#dc2626',borderRadius:3,transition:'width .6s ease'}}/>
              </div>
            </div>
          ))}
          <div style={{background:'var(--orange-bg)',border:'1.5px solid rgba(240,90,40,.25)',borderRadius:'var(--radius-lg)',padding:14,textAlign:'center'}}>
            <div style={{fontSize:'1.8rem',fontWeight:800,color:'var(--navy)',fontFamily:"'Outfit',sans-serif"}}>{totalScore}<span style={{fontSize:'1rem',color:'var(--text-muted)'}}>/100</span></div>
            <div style={{fontSize:'.82rem',color:'var(--text-muted)',fontWeight:600}}>{totalScore>=80?'🎉 Excellent!':totalScore>=60?'👍 Good — keep going':totalScore>=40?'🔧 Average — improve it':'⚠ Needs work'}</div>
          </div>
        </div>
      )}

      {/* ── TIPS TAB ── */}
      {tab==='tips' && (
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {suggestions.map((s,i)=>(
            <div key={i} style={{background:'#fff',border:`1.5px solid ${s.color}33`,borderRadius:'var(--radius)',padding:'12px 14px',borderLeft:`4px solid ${s.color}`,boxShadow:'var(--shadow-sm)'}}>
              <div style={{fontSize:'.85rem',fontWeight:700,color:'var(--navy)',marginBottom:3,display:'flex',alignItems:'center',gap:7}}>
                <span>{s.icon}</span>{s.title}
              </div>
              <div style={{fontSize:'.78rem',color:'var(--text-muted)',lineHeight:1.5}}>{s.desc}</div>
            </div>
          ))}
          {suggestions.length === 0 && (
            <div style={{textAlign:'center',padding:32,color:'var(--text-muted)'}}>
              <div style={{fontSize:'2rem',marginBottom:8}}>🎉</div>
              <div style={{fontWeight:700,color:'var(--navy)'}}>Your portfolio is complete!</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── scoring helpers ── */
function scoreInfo(p)     { let s=0; const i=p.personalInfo||{}; if(i.name)s+=4;if(i.email)s+=3;if(i.title)s+=4;if(i.location)s+=2;if(i.avatar)s+=3;if(i.github)s+=2;if(i.linkedin)s+=2; return Math.min(20,s); }
function scoreBio(p)      { const w=(p.bio||'').split(/\s+/).filter(Boolean).length; return w>=80?15:w>=50?10:w>=30?7:w>=10?4:0; }
function scoreSkills(p)   { const n=p.skills?.length||0; return n>=12?20:n>=8?15:n>=5?10:n>=2?5:0; }
function scoreProjects(p) { const n=p.projects?.length||0; return Math.min(20,n*5); }
function scoreExp(p)      { const n=p.experience?.length||0; return n>=3?15:n>=2?10:n>=1?6:0; }
function scoreEdu(p)      { return p.education?.length?10:0; }
function calcPortfolioScore(p) { return scoreInfo(p)+scoreBio(p)+scoreSkills(p)+scoreProjects(p)+scoreExp(p)+scoreEdu(p); }
function calcCompleteness(p) {
  let done=0, total=9;
  const i=p.personalInfo||{};
  if(i.name)done++;if(i.email)done++;if(i.title)done++;if(i.avatar)done++;
  if(p.bio?.length>30)done++;
  if(p.skills?.length>0)done++;
  if(p.projects?.length>0)done++;
  if(p.experience?.length>0)done++;
  if(p.education?.length>0)done++;
  return Math.round((done/total)*100);
}
function buildSuggestions(p) {
  const s=[];
  const i=p.personalInfo||{};
  if(!i.avatar)         s.push({icon:'📷',title:'Upload a profile photo',desc:'Portfolios with a photo get 40% more attention from recruiters.',color:'#dc2626'});
  if(!i.linkedin)       s.push({icon:'💼',title:'Add LinkedIn profile',desc:'LinkedIn URL adds +7 ATS points and makes you more discoverable.',color:'#2563eb'});
  if(!i.github)         s.push({icon:'🐙',title:'Add GitHub profile',desc:'Show your code. Recruiters check GitHub for real-world evidence.',color:'#374151'});
  if((p.bio||'').split(/\s+/).filter(Boolean).length<50) s.push({icon:'✍️',title:'Expand your bio',desc:'Write 50+ words. Mention your passion, key skills, and goals.',color:'#f59e0b'});
  if((p.skills?.length||0)<8) s.push({icon:'⚡',title:`Add more skills (${p.skills?.length||0}/8)`,desc:'8+ skills maximises your ATS score. Include frameworks and tools.',color:'#7c3aed'});
  if((p.projects?.length||0)<3) s.push({icon:'🚀',title:`Add more projects (${p.projects?.length||0}/3)`,desc:'3 projects with descriptions show consistent output and variety.',color:'var(--orange)'});
  if(!p.experience?.length) s.push({icon:'💼',title:'Add work experience',desc:'Even internships count. Add them to show professional exposure.',color:'#0891b2'});
  if(!p.education?.length)  s.push({icon:'🎓',title:'Add your education',desc:'Degree, institution, and year are expected in most portfolios.',color:'#16a34a'});
  return s.slice(0,6);
}
