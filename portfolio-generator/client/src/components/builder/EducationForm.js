import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';

const YEARS = Array.from({length:30},(_,i) => String(new Date().getFullYear() - i + 4));

function YearSelect({ value, onChange, placeholder }) {
  return (
    <select className="form-select" value={value} onChange={e => onChange(e.target.value)}>
      <option value="">{placeholder || 'Select year'}</option>
      {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
    </select>
  );
}

const empty = { institution:'', degree:'', field:'', startYear:'', endYear:'', gpa:'' };

export default function EducationForm() {
  const { portfolio, updateSection } = usePortfolio();
  const education = portfolio.education || [];
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const set = (k,v) => setForm(f => ({...f,[k]:v}));

  const save = () => {
    if (!form.institution.trim() || !form.degree.trim()) return toast.error('Institution and Degree are required');
    if (editing === 'new') updateSection('education', [...education, form]);
    else { const u = [...education]; u[editing] = form; updateSection('education', u); }
    setEditing(null); setForm(empty);
    toast.success('Education saved!');
  };

  const remove = (idx) => updateSection('education', education.filter((_,i) => i !== idx));

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      {editing !== null ? (
        <div className="card">
          <h4 style={{marginBottom:18,color:'#1a1f5e',fontSize:'.96rem',fontWeight:700}}>
            {editing==='new'?'+ Add Education':'✏️ Edit Education'}
          </h4>

          <div className="form-group">
            <label className="form-label">Institution / College / School *</label>
            <input className="form-input" placeholder="PSG College of Technology, Anna University…" value={form.institution} onChange={e => set('institution',e.target.value)}/>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Degree *</label>
              <select className="form-select" value={form.degree} onChange={e => set('degree',e.target.value)}>
                <option value="">Select degree</option>
                {['B.E','B.Tech','B.Sc','B.Com','B.A','B.C.A','B.B.A','M.E','M.Tech','M.Sc','M.B.A','M.C.A','M.A','Ph.D','Diploma','HSC (12th)','SSLC (10th)','Associate','Other'].map(d=><option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Field / Specialisation</label>
              <input className="form-input" placeholder="Computer Science, Mechanical…" value={form.field} onChange={e => set('field',e.target.value)}/>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Year</label>
              <YearSelect value={form.startYear} onChange={v => set('startYear',v)} placeholder="From year"/>
            </div>
            <div className="form-group">
              <label className="form-label">End Year (or Expected)</label>
              <YearSelect value={form.endYear} onChange={v => set('endYear',v)} placeholder="To year"/>
            </div>
          </div>

          <div className="form-group" style={{maxWidth:200}}>
            <label className="form-label">CGPA / Percentage</label>
            <input className="form-input" placeholder="8.5 / 85%" value={form.gpa} onChange={e => set('gpa',e.target.value)}/>
          </div>

          <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:4}}>
            <button className="btn btn-ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>💾 Save Education</button>
          </div>
        </div>
      ) : (
        <button style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:10,padding:16,border:'2px dashed rgba(26,31,94,0.2)',borderRadius:14,background:'#fff4f0',color:'#f05a28',cursor:'pointer',transition:'all .2s',fontFamily:"'DM Sans',sans-serif",fontSize:'.92rem',fontWeight:600}} onClick={() => { setForm(empty); setEditing('new'); }}>
          + Add Education
        </button>
      )}

      {education.map((edu, idx) => (
        <div key={idx} className="card" style={{display:'flex',gap:12,alignItems:'flex-start'}}>
          <div style={{width:40,height:40,borderRadius:10,background:'linear-gradient(135deg,var(--orange),var(--navy))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',flexShrink:0}}>🎓</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,color:'#1a1f5e',fontSize:'.92rem'}}>{edu.degree}{edu.field ? ' in '+edu.field : ''}</div>
            <div style={{color:'#f05a28',fontSize:'.84rem',margin:'2px 0'}}>{edu.institution}</div>
            <div style={{fontSize:'.76rem',color:'#6b72a0'}}>
              📅 {edu.startYear} – {edu.endYear}
              {edu.gpa && <span style={{marginLeft:10,color:'#f05a28'}}>⭐ {edu.gpa}</span>}
            </div>
          </div>
          <div style={{display:'flex',gap:6}}>
            <button className="btn btn-ghost btn-sm" onClick={() => { setForm({...edu}); setEditing(idx); }}>✏️</button>
            <button className="btn btn-danger btn-sm" onClick={() => remove(idx)}>🗑</button>
          </div>
        </div>
      ))}
    </div>
  );
}
