import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';
import MonthYearPicker from '../common/MonthYearPicker';
import './ExperienceForm.css';

const empty = { company:'', role:'', startDate:'', endDate:'', current:false, description:'' };

export default function ExperienceForm() {
  const { portfolio, updateSection } = usePortfolio();
  const experience = portfolio.experience || [];
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const set = (k,v) => setForm(f => ({...f,[k]:v}));

  const save = () => {
    if (!form.role.trim() || !form.company.trim()) return toast.error('Role and Company are required');
    if (editing === 'new') updateSection('experience', [...experience, form]);
    else { const u = [...experience]; u[editing] = form; updateSection('experience', u); }
    setEditing(null); setForm(empty);
    toast.success('Experience saved!');
  };

  const remove = (idx) => updateSection('experience', experience.filter((_,i) => i !== idx));
  const openEdit = (idx) => { setForm({...experience[idx]}); setEditing(idx); };
  const openNew  = () => { setForm(empty); setEditing('new'); };

  return (
    <div className="exp-form">
      {editing !== null ? (
        <div className="card exp-card">
          <div className="exp-card-title">
            {editing === 'new' ? '+ Add Work Experience' : '✏️ Edit Experience'}
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Company / Organisation *</label>
              <input className="form-input" placeholder="Google, TCS, Startup XYZ…" value={form.company} onChange={e => set('company',e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Role / Title *</label>
              <input className="form-input" placeholder="Software Engineer Intern" value={form.role} onChange={e => set('role',e.target.value)}/>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <MonthYearPicker value={form.startDate} onChange={v => set('startDate',v)} placeholder="Select start month"/>
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              {form.current ? (
                <div className="present-badge">📌 Present</div>
              ) : (
                <MonthYearPicker value={form.endDate} onChange={v => set('endDate',v)} placeholder="Select end month" disabled={form.current}/>
              )}
              <label className="current-check">
                <input type="checkbox" checked={form.current} onChange={e => set('current',e.target.checked)}/>
                <span>Currently working here</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description / Achievements</label>
            <textarea className="form-textarea" rows={4} placeholder="• Developed REST APIs serving 10k+ users&#10;• Reduced load time by 40% through caching&#10;• Led a team of 3 developers" value={form.description} onChange={e => set('description',e.target.value)}/>
            <p className="field-hint">💡 Use bullet points. Start with action verbs. Quantify impact.</p>
          </div>

          <div className="exp-actions">
            <button className="btn btn-ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>💾 Save Experience</button>
          </div>
        </div>
      ) : (
        <button className="add-btn" onClick={openNew}>
          <span className="add-btn-icon">+</span>
          <span>Add Work Experience / Internship</span>
        </button>
      )}

      {experience.length > 0 && (
        <div className="exp-list">
          {experience.map((exp, idx) => (
            <div key={idx} className="exp-item">
              <div className="exp-item-dot" style={{ background: idx % 2 === 0 ? '#6366f1' : '#f59e0b' }}/>
              <div className="exp-item-body">
                <div className="exp-item-role">{exp.role}</div>
                <div className="exp-item-company">{exp.company}</div>
                <div className="exp-item-date">
                  📅 {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                </div>
                {exp.description && <p className="exp-item-desc">{exp.description.slice(0,120)}{exp.description.length>120?'…':''}</p>}
              </div>
              <div className="exp-item-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(idx)}>✏️</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(idx)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
