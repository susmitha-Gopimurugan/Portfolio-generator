import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';

const empty = { name:'', issuer:'', date:'', url:'' };

const POPULAR = [
  'AWS Certified Solutions Architect','Google Cloud Professional','Microsoft Azure Fundamentals',
  'Meta Front-End Developer Certificate','Google Data Analytics','IBM Data Science',
  'Coursera Machine Learning','Udemy Full Stack Web Development','freeCodeCamp Responsive Web Design',
  'NPTEL Python for Data Science','HackerRank Problem Solving','LeetCode 50 Days Badge',
];

export default function CertificationsForm() {
  const { portfolio, updateSection } = usePortfolio();
  const certs = portfolio.certifications || [];
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const set = (k,v) => setForm(f => ({...f,[k]:v}));

  const save = () => {
    if (!form.name.trim()) return toast.error('Certification name required');
    if (editing==='new') updateSection('certifications',[...certs,form]);
    else { const u=[...certs]; u[editing]=form; updateSection('certifications',u); }
    setEditing(null); setForm(empty);
    toast.success('Certification saved!');
  };

  const addPopular = (name) => {
    if (certs.some(c=>c.name===name)) return toast.error('Already added');
    updateSection('certifications',[...certs,{name,issuer:'',date:'',url:''}]);
    toast.success(`Added: ${name}`);
  };

  return (
    <div style={{display:'flex',flexDirection:'column',gap:18}}>
      {editing!==null ? (
        <div className="card">
          <h4 style={{marginBottom:18,color:'var(--navy)',fontSize:'.95rem',fontWeight:800}}>
            {editing==='new'?'+ Add Certification':'✏️ Edit Certification'}
          </h4>
          <div className="form-group">
            <label className="form-label">Certification Name *</label>
            <input className="form-input" placeholder="AWS Certified Developer, Google Cloud…" value={form.name} onChange={e=>set('name',e.target.value)}/>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Issuing Organisation</label>
              <input className="form-input" placeholder="Amazon, Google, Coursera…" value={form.issuer} onChange={e=>set('issuer',e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Date Issued</label>
              <input className="form-input" placeholder="Jun 2024" value={form.date} onChange={e=>set('date',e.target.value)}/>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Certificate URL (optional)</label>
            <input className="form-input" placeholder="https://coursera.org/verify/..." value={form.url} onChange={e=>set('url',e.target.value)}/>
          </div>
          <div style={{display:'flex',justifyContent:'flex-end',gap:10}}>
            <button className="btn btn-ghost" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>💾 Save</button>
          </div>
        </div>
      ) : (
        <button onClick={()=>{setForm(empty);setEditing('new');}} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:10,padding:15,border:'2px dashed rgba(26,31,94,.2)',borderRadius:'var(--radius-lg)',background:'var(--gray-50)',color:'var(--navy)',cursor:'pointer',transition:'var(--transition)',fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:'.9rem',fontWeight:700}}>
          + Add Certification / Course
        </button>
      )}

      {/* Popular certifications */}
      <div style={{background:'var(--orange-bg)',border:'1.5px solid rgba(240,90,40,.25)',borderRadius:'var(--radius-lg)',padding:18}}>
        <p style={{fontSize:'.82rem',fontWeight:700,color:'var(--navy)',marginBottom:10}}>⭐ Popular Certifications — click to add</p>
        <div style={{display:'flex',flexWrap:'wrap',gap:7}}>
          {POPULAR.map(name=>(
            <button key={name} onClick={()=>addPopular(name)} style={{padding:'5px 11px',background:'#fff',border:'1.5px solid rgba(240,90,40,.3)',borderRadius:20,color:'var(--orange)',fontSize:'.76rem',fontWeight:700,cursor:'pointer',transition:'var(--transition)'}}>
              + {name}
            </button>
          ))}
        </div>
      </div>

      {/* Existing certs */}
      {certs.map((c,i)=>(
        <div key={i} className="card" style={{display:'flex',gap:12,alignItems:'flex-start'}}>
          <div style={{width:38,height:38,borderRadius:10,background:'linear-gradient(135deg,var(--orange),var(--navy))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1rem',flexShrink:0,color:'#fff'}}>🏅</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:800,color:'var(--navy)',fontSize:'.92rem'}}>{c.name}</div>
            {c.issuer&&<div style={{color:'var(--orange)',fontSize:'.82rem',fontWeight:600,margin:'2px 0'}}>{c.issuer}</div>}
            <div style={{fontSize:'.74rem',color:'var(--text-muted)',fontWeight:600}}>{c.date}</div>
            {c.url&&<a href={c.url} target="_blank" rel="noreferrer" style={{fontSize:'.76rem',color:'var(--orange)',fontWeight:600,textDecoration:'none'}}>View Certificate ↗</a>}
          </div>
          <div style={{display:'flex',gap:5}}>
            <button className="btn btn-ghost btn-sm" onClick={()=>{setForm({...c});setEditing(i);}}>✏️</button>
            <button className="btn btn-danger btn-sm" onClick={()=>updateSection('certifications',certs.filter((_,j)=>j!==i))}>🗑</button>
          </div>
        </div>
      ))}
    </div>
  );
}
