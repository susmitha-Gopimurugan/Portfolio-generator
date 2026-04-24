import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import toast from 'react-hot-toast';

const TIPS_BY_ROLE = {
  developer: [
    { q: 'Tell me about yourself', hint: 'Use your bio — mention your title, top skills, and one key project.' },
    { q: 'Describe a challenging project', hint: 'Pick your most complex project — explain the problem, your solution, and impact.' },
    { q: 'Why this company?', hint: 'Research the company and connect it to your skills in the portfolio.' },
    { q: 'What is your biggest strength?', hint: 'Tie it directly to a skill you listed — with a project example.' },
  ],
  designer: [
    { q: 'Walk me through your design process', hint: 'Structure: Research → Wireframe → Prototype → Test → Iterate.' },
    { q: 'How do you handle design feedback?', hint: 'Focus on user goals, not personal preference. Show iterations.' },
  ],
  default: [
    { q: 'What are your top 3 skills?', hint: 'Pick skills from your portfolio that match the job description.' },
    { q: 'Describe a team project', hint: 'Use STAR method: Situation, Task, Action, Result.' },
    { q: 'Where do you see yourself in 5 years?', hint: 'Align with your career path shown in your experience.' },
    { q: 'Any questions for us?', hint: 'Always ask about team culture, tech stack, or growth opportunities.' },
  ]
};

export default function InterviewTips() {
  const { portfolio } = usePortfolio();
  const [expanded, setExpanded] = useState(null);
  const [copied, setCopied] = useState(false);

  const title = (portfolio.personalInfo?.title || '').toLowerCase();
  const tips = title.includes('design') ? TIPS_BY_ROLE.designer :
               title.includes('develop') || title.includes('engineer') ? TIPS_BY_ROLE.developer :
               TIPS_BY_ROLE.default;

  const skills = portfolio.skills?.slice(0,5).map(s=>s.name||s).join(', ') || 'your skills';
  const name   = portfolio.personalInfo?.name || 'Candidate';

  const copyElevator = () => {
    const bio = portfolio.bio || `I'm a ${portfolio.personalInfo?.title||'professional'} skilled in ${skills}.`;
    const pitch = `Hi, I'm ${name}. ${bio.slice(0,200)}${bio.length>200?'…':''} I'd love to bring these skills to your team.`;
    navigator.clipboard.writeText(pitch);
    setCopied(true);
    toast.success('Elevator pitch copied!');
    setTimeout(()=>setCopied(false),2500);
  };

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      {/* Elevator pitch */}
      <div style={{background:'var(--orange-bg)',border:'1.5px solid rgba(240,90,40,.25)',borderRadius:'var(--radius-lg)',padding:20}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
          <h4 style={{fontSize:'.92rem',fontWeight:800,color:'var(--navy)',display:'flex',alignItems:'center',gap:7}}>
            🎤 30-Second Elevator Pitch
          </h4>
          <button className="btn btn-primary btn-sm" onClick={copyElevator}>
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
        </div>
        <p style={{fontSize:'.84rem',color:'var(--text-body)',lineHeight:1.7,background:'#fff',padding:'12px 14px',borderRadius:'var(--radius)',border:'1.5px solid var(--border)'}}>
          Hi, I'm <strong>{name}</strong>. {(portfolio.bio || `I'm a passionate ${portfolio.personalInfo?.title||'professional'} who specialises in ${skills}. I love building impactful products and collaborating with great teams.`).slice(0,200)}{portfolio.bio?.length>200?'…':''}
        </p>
      </div>

      {/* Interview Q&A */}
      <div style={{background:'#fff',border:'1.5px solid var(--border)',borderRadius:'var(--radius-lg)',overflow:'hidden',boxShadow:'var(--shadow-sm)'}}>
        <div style={{padding:'14px 18px',background:'var(--gray-50)',borderBottom:'1px solid var(--border)'}}>
          <h4 style={{fontSize:'.9rem',fontWeight:800,color:'var(--navy)'}}>💬 Common Interview Questions</h4>
          <p style={{fontSize:'.74rem',color:'var(--text-muted)',marginTop:2}}>Personalised tips based on your portfolio</p>
        </div>
        {tips.map((tip, i) => (
          <div key={i} style={{borderBottom:i<tips.length-1?'1px solid var(--border)':'none'}}>
            <button onClick={()=>setExpanded(expanded===i?null:i)} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'13px 18px',background:'none',border:'none',cursor:'pointer',textAlign:'left',transition:'background .15s'}}>
              <span style={{fontSize:'.86rem',fontWeight:700,color:'var(--navy)'}}>{tip.q}</span>
              <span style={{color:'var(--orange)',fontSize:'1rem',flexShrink:0}}>{expanded===i?'▲':'▼'}</span>
            </button>
            {expanded===i && (
              <div style={{padding:'0 18px 14px',fontSize:'.82rem',color:'var(--text-body)',lineHeight:1.65,background:'var(--orange-bg)',borderTop:'1px solid rgba(240,90,40,.15)'}}>
                💡 {tip.hint}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ATS Tips */}
      <div style={{background:'#fff',border:'1.5px solid var(--border)',borderRadius:'var(--radius-lg)',padding:18,boxShadow:'var(--shadow-sm)'}}>
        <h4 style={{fontSize:'.9rem',fontWeight:800,color:'var(--navy)',marginBottom:12,display:'flex',alignItems:'center',gap:7}}>
          🤖 ATS Score Tips
        </h4>
        {[
          ['Use keywords from job descriptions in your skills & bio', portfolio.skills?.length >= 5 ? 'done' : 'pending'],
          ['Add LinkedIn profile URL', portfolio.personalInfo?.linkedin ? 'done' : 'pending'],
          ['Include GitHub for developer roles', portfolio.personalInfo?.github ? 'done' : 'pending'],
          ['Write a 50+ word bio summary', (portfolio.bio?.split(' ').filter(Boolean).length||0) >= 50 ? 'done' : 'pending'],
          ['Add quantified achievements in experience', portfolio.experience?.some(e=>e.description?.match(/\d+%|\d+ (users|teams|projects)/i)) ? 'done' : 'pending'],
        ].map(([text, status], i) => (
          <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'7px 0',borderBottom:i<4?'1px solid var(--border)':'none'}}>
            <span style={{fontSize:'1rem',flexShrink:0}}>{status==='done'?'✅':'⬜'}</span>
            <span style={{fontSize:'.83rem',color:status==='done'?'var(--text-body)':'var(--text-muted)',textDecoration:status==='done'?'line-through':'none'}}>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
