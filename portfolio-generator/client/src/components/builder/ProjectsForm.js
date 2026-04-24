import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';
import { githubAPI, aiAPI } from '../../utils/api';
import './ProjectsForm.css';

const emptyProject = { title: '', description: '', techStack: [], githubUrl: '', liveUrl: '', featured: false };

export default function ProjectsForm() {
  const { portfolio, updateSection } = usePortfolio();
  const projects = portfolio.projects || [];
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProject);
  const [techInput, setTechInput] = useState('');
  const [githubUser, setGithubUser] = useState('');
  const [loadingGH, setLoadingGH] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [githubRepos, setGithubRepos] = useState([]);

  const openNew = () => { setForm({ ...emptyProject }); setEditing('new'); };

  const saveProject = () => {
    if (!form.title.trim()) return toast.error('Project title is required');
    if (editing === 'new') {
      updateSection('projects', [...projects, form]);
    } else {
      const updated = [...projects];
      updated[editing] = form;
      updateSection('projects', updated);
    }
    setEditing(null);
    setForm(emptyProject);
    toast.success('Project saved!');
  };

  const removeProject = (idx) => {
    updateSection('projects', projects.filter((_, i) => i !== idx));
  };

  const addTech = (e) => {
    if (e.key === 'Enter' && techInput.trim()) {
      if (!form.techStack.includes(techInput.trim())) {
        setForm(f => ({ ...f, techStack: [...f.techStack, techInput.trim()] }));
      }
      setTechInput('');
    }
  };

  const removeTech = (t) => setForm(f => ({ ...f, techStack: f.techStack.filter(x => x !== t) }));

  const fetchGithubRepos = async () => {
    const username = githubUser || portfolio.personalInfo?.github?.replace('https://github.com/', '');
    if (!username) return toast.error('Enter a GitHub username');
    setLoadingGH(true);
    try {
      const res = await githubAPI.getRepos(username);
      if (res.success) { setGithubRepos(res.data); toast.success(`Found ${res.data.length} repos`); }
    } catch { toast.error('Could not fetch repos'); }
    finally { setLoadingGH(false); }
  };

  const importRepo = (repo) => {
    const exists = projects.find(p => p.githubUrl === repo.githubUrl);
    if (exists) return toast.error('Already imported');
    updateSection('projects', [...projects, {
      title: repo.title, description: repo.description,
      techStack: repo.techStack || (repo.language ? [repo.language] : []),
      githubUrl: repo.githubUrl, liveUrl: repo.liveUrl || '', featured: false,
    }]);
    toast.success(`"${repo.title}" imported!`);
  };

  const generateDesc = async () => {
    if (!form.title) return toast.error('Enter project title first');
    setLoadingAI(true);
    try {
      const res = await aiAPI.generateProjectDesc({ title: form.title, techStack: form.techStack });
      if (res.success) setForm(f => ({ ...f, description: res.description }));
    } catch { toast.error('Could not generate description'); }
    finally { setLoadingAI(false); }
  };

  return (
    <div className="projects-form">
      {/* GitHub Import */}
      <div className="gh-import-panel">
        <h4>🐙 Import from GitHub</h4>
        <div className="gh-import-row">
          <input
            className="form-input"
            placeholder="GitHub username"
            value={githubUser}
            onChange={e => setGithubUser(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchGithubRepos()}
          />
          <button className="btn btn-ghost" onClick={fetchGithubRepos} disabled={loadingGH}>
            {loadingGH ? <><span className="spinner" /> Fetching...</> : '🔍 Fetch Repos'}
          </button>
        </div>
        {githubRepos.length > 0 && (
          <div className="gh-repos-list">
            {githubRepos.slice(0, 10).map(repo => (
              <div key={repo.id} className="gh-repo-item">
                <div className="gh-repo-info">
                  <span className="gh-repo-name">{repo.title}</span>
                  <span className="gh-repo-desc">{repo.description || 'No description'}</span>
                  <div className="gh-repo-meta">
                    {repo.language && <span className="gh-lang">{repo.language}</span>}
                    <span className="gh-stars">⭐ {repo.stars}</span>
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => importRepo(repo)}>+ Add</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Project Form */}
      {editing !== null ? (
        <div className="project-form-panel">
          <h4>{editing === 'new' ? '+ New Project' : '✏️ Edit Project'}</h4>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Project Title *</label>
              <input className="form-input" placeholder="My Awesome Project" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Live Demo URL</label>
              <input className="form-input" placeholder="https://demo.com" value={form.liveUrl} onChange={e => setForm(f => ({ ...f, liveUrl: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Description</label>
              <button className="btn btn-ghost btn-sm" onClick={generateDesc} disabled={loadingAI}>
                {loadingAI ? <><span className="spinner" /> Generating...</> : '🤖 AI Generate'}
              </button>
            </div>
            <textarea className="form-textarea" rows={3} placeholder="Describe what this project does and your role..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Tech Stack (press Enter to add)</label>
            <input className="form-input" placeholder="React, Node.js, MongoDB..." value={techInput} onChange={e => setTechInput(e.target.value)} onKeyDown={addTech} />
            {form.techStack.length > 0 && (
              <div className="tech-chips">
                {form.techStack.map(t => (
                  <span key={t} className="chip">{t} <button className="chip-remove" onClick={() => removeTech(t)}>×</button></span>
                ))}
              </div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">GitHub URL</label>
            <input className="form-input" placeholder="https://github.com/user/repo" value={form.githubUrl} onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))} />
          </div>
          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={saveProject}>💾 Save Project</button>
          </div>
        </div>
      ) : (
        <button className="btn btn-ghost add-project-btn" onClick={openNew}>+ Add Project Manually</button>
      )}

      {/* Projects List */}
      {projects.length > 0 && (
        <div className="projects-list">
          <h4 className="list-title">Your Projects ({projects.length})</h4>
          {projects.map((p, idx) => (
            <div key={idx} className="project-list-item">
              <div className="pli-info">
                <span className="pli-name">{p.title}</span>
                <span className="pli-desc">{p.description?.substring(0, 80)}...</span>
                <div className="pli-tech">
                  {p.techStack?.slice(0, 4).map(t => <span key={t} className="pli-tech-tag">{t}</span>)}
                </div>
              </div>
              <div className="pli-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => { setForm({ ...p }); setEditing(idx); }}>✏️</button>
                <button className="btn btn-danger btn-sm" onClick={() => removeProject(idx)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
