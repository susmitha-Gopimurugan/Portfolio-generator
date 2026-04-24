import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';
import { aiAPI } from '../../utils/api';
import './SkillsForm.css';

const CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps', 'Mobile', 'Design', 'AI/ML', 'Other'];

const POPULAR_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Vue.js', 'Angular', 'Next.js',
  'Node.js', 'Express', 'Python', 'Java', 'C++', 'Go',
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'CI/CD', 'Git',
  'Figma', 'Tailwind CSS', 'GraphQL', 'REST APIs', 'Linux',
];

export default function SkillsForm() {
  const { portfolio, updateSection } = usePortfolio();
  const skills = portfolio.skills || [];
  const [input, setInput] = useState('');
  const [category, setCategory] = useState('Frontend');
  const [level, setLevel] = useState(80);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const addSkill = (name = input) => {
    if (!name.trim()) return;
    if (skills.find(s => s.name.toLowerCase() === name.toLowerCase())) {
      toast.error('Skill already added');
      return;
    }
    updateSection('skills', [...skills, { name: name.trim(), level, category }]);
    setInput('');
  };

  const removeSkill = (idx) => {
    updateSection('skills', skills.filter((_, i) => i !== idx));
  };

  const updateLevel = (idx, val) => {
    const updated = [...skills];
    updated[idx] = { ...updated[idx], level: parseInt(val) };
    updateSection('skills', updated);
  };

  const getSuggestions = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.suggestSkills({
        title: portfolio.personalInfo?.title,
        currentSkills: skills.map(s => s.name),
      });
      if (res.success) setSuggestions(res.suggestions);
    } catch {
      setSuggestions(['Git', 'Problem Solving', 'Agile', 'Communication']);
    } finally {
      setLoading(false);
    }
  };

  const levelColor = (l) => l >= 80 ? '#10b981' : l >= 60 ? '#6366f1' : l >= 40 ? '#f59e0b' : '#94a3b8';
  const levelLabel = (l) => l >= 80 ? 'Expert' : l >= 60 ? 'Advanced' : l >= 40 ? 'Intermediate' : 'Beginner';

  return (
    <div className="skills-form">
      {/* Add Skill */}
      <div className="add-skill-panel">
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Skill Name</label>
            <input
              className="form-input"
              placeholder="e.g. React, Python, Figma..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSkill()}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">
            Proficiency Level
            <span className="level-indicator" style={{ color: levelColor(level) }}>
              {levelLabel(level)} ({level}%)
            </span>
          </label>
          <input type="range" min="10" max="100" step="5" value={level} onChange={e => setLevel(parseInt(e.target.value))} />
        </div>
        <button className="btn btn-primary" onClick={() => addSkill()}>
          + Add Skill
        </button>
      </div>

      {/* Popular Skills */}
      <div className="popular-skills">
        <div className="popular-header">
          <span className="form-label" style={{ marginBottom: 0 }}>Popular Skills</span>
          <span className="popular-hint">Click to add</span>
        </div>
        <div className="popular-chips">
          {POPULAR_SKILLS.filter(s => !skills.find(sk => sk.name === s)).map(s => (
            <button key={s} className="popular-chip" onClick={() => addSkill(s)}>+ {s}</button>
          ))}
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="ai-suggest-panel">
        <div className="ai-suggest-header">
          <button className="btn btn-ghost btn-sm" onClick={getSuggestions} disabled={loading}>
            {loading ? <><span className="spinner" /> Thinking...</> : '🤖 Get AI Skill Suggestions'}
          </button>
          {suggestions.length > 0 && <span className="suggest-hint">Click to add</span>}
        </div>
        {suggestions.length > 0 && (
          <div className="suggest-chips">
            {suggestions.map(s => (
              <button key={s} className="suggest-chip" onClick={() => { addSkill(s); setSuggestions(prev => prev.filter(x => x !== s)); }}>
                ✨ {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Skills List */}
      {skills.length > 0 && (
        <div className="skills-list">
          <div className="skills-list-header">
            <h4>Your Skills ({skills.length})</h4>
          </div>
          <div className="skills-items">
            {skills.map((skill, idx) => (
              <div key={idx} className="skill-item">
                <div className="skill-item-info">
                  <span className="skill-name">{skill.name}</span>
                  <span className="skill-cat">{skill.category}</span>
                </div>
                <div className="skill-item-level">
                  <div className="skill-bar-wrap">
                    <input
                      type="range" min="10" max="100" step="5"
                      value={skill.level}
                      onChange={e => updateLevel(idx, e.target.value)}
                    />
                    <span className="skill-pct" style={{ color: levelColor(skill.level) }}>
                      {skill.level}%
                    </span>
                  </div>
                </div>
                <button className="btn btn-danger btn-sm skill-remove" onClick={() => removeSkill(idx)}>×</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
