import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../context/PortfolioContext';
import { githubAPI } from '../../utils/api';
import { parseResumeTextAI, parseResumeText, getParseStats } from '../../utils/resumeParser';
import './PersonalInfoForm.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function PersonalInfoForm() {
  const { portfolio, updateSection } = usePortfolio();
  const info = portfolio.personalInfo || {};
  const [loadingGH, setLoadingGH] = useState(false);
  const [loadingResume, setLoadingResume] = useState(false);
  const [ghUsername, setGhUsername] = useState('');
  const [resumeState, setResumeState] = useState({ file: '', result: '', error: '' });
  const fileRef = useRef();
  const photoRef = useRef();

  const update = (field, value) => updateSection('personalInfo', { ...info, [field]: value });

  /* ─── PHOTO UPLOAD (local file → base64) ─── */
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    if (file.size > 3 * 1024 * 1024) { toast.error('Image too large. Max 3MB.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      // Compress: draw on canvas then export
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 400;
        const ratio = Math.min(MAX / img.width, MAX / img.height, 1);
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        update('avatar', dataUrl);
        toast.success('📷 Photo uploaded!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  /* ─── GITHUB IMPORT (direct API call) ─── */
  const fetchGitHub = async () => {
    const user = (ghUsername || info.github?.split('/').pop() || '').trim();
    if (!user) return toast.error('Enter a GitHub username');
    setLoadingGH(true);
    try {
      const res = await githubAPI.getUser(user);
      if (res.success) {
        const d = res.data;
        updateSection('personalInfo', {
          ...info,
          name: d.name || info.name,
          avatar: d.avatar || info.avatar,
          location: d.location || info.location,
          website: d.website || info.website,
          github: `https://github.com/${user}`,
        });
        if (d.bio && !portfolio.bio) updateSection('bio', d.bio);
        toast.success(`✅ Imported ${d.name || user}'s GitHub profile!`);
      }
    } catch (e) {
      toast.error(e.message || 'GitHub fetch failed. Check the username.');
    } finally {
      setLoadingGH(false);
    }
  };

  /* ─── RESUME UPLOAD ─── */
  const handleResumeFile = async (file) => {
    if (!file) return;
    const isOk = file.type === 'application/pdf' || file.type === 'text/plain' || file.name.endsWith('.pdf') || file.name.endsWith('.txt');
    if (!isOk) { toast.error('Upload a PDF or TXT file'); return; }

    setLoadingResume(true);
    setResumeState({ file: file.name, result: '', error: '' });

    try {
      let text = '';

      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        text = await file.text();
      } else {
        // Try server-side PDF parse first
        try {
          const fd = new FormData();
          fd.append('resume', file);
          const r = await fetch(`${API_BASE}/portfolio/parse-resume`, { method: 'POST', body: fd, signal: AbortSignal.timeout(10000) });
          if (r.ok) {
            const d = await r.json();
            if (d.success && d.data) {
              applyParsed(d.data);
              setResumeState({ file: file.name, result: '✅ ' + (d.message || 'Parsed successfully'), error: '' });
              setLoadingResume(false);
              return;
            }
          }
        } catch { /* server unavailable */ }

        // Client-side: read as ArrayBuffer, extract text bytes
        text = await extractTextFromPDF(file);
      }

      if (!text || text.trim().length < 30) {
        setResumeState({ file: file.name, result: '', error: '❌ Could not extract text. Use a text-based (not scanned) PDF or a .txt file.' });
        setLoadingResume(false);
        return;
      }

      // Use AI parser (with rule-based fallback)
      setResumeState({ file: file.name, result: '🤖 Extracting with AI...', error: '' });
      const parsed = await parseResumeTextAI(text);
      if (!parsed) throw new Error('No data extracted');

      applyParsed(parsed);
      const stats = getParseStats(parsed);
      setResumeState({ file: file.name, result: '✅ ' + stats, error: '' });
      toast.success(`📄 Resume parsed! ${stats}`)

    } catch (err) {
      setResumeState({ file: file.name, result: '', error: '❌ ' + err.message });
      toast.error('Could not parse: ' + err.message);
    } finally {
      setLoadingResume(false);
    }
  };

  const applyParsed = (data) => {
    if (data.personalInfo) {
      const merged = { ...info };
      Object.entries(data.personalInfo).forEach(([k, v]) => { if (v) merged[k] = v; });
      updateSection('personalInfo', merged);
    }
    if (data.bio) updateSection('bio', data.bio);
    if (data.skills?.length) updateSection('skills', data.skills);
    if (data.experience?.length) updateSection('experience', data.experience);
    if (data.education?.length) updateSection('education', data.education);
    if (data.projects?.length) updateSection('projects', data.projects);
    if (data.certifications?.length) updateSection('certifications', data.certifications);
  };

  const extractTextFromPDF = (file) => new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const arr = new Uint8Array(e.target.result);
        // Extract readable strings from PDF binary
        let text = '';
        const decoder = new TextDecoder('latin1');
        const raw = decoder.decode(arr);
        // Find text between BT/ET blocks (PDF text operators)
        const btEtMatches = raw.match(/BT[\s\S]*?ET/g) || [];
        btEtMatches.forEach(block => {
          const strMatches = block.match(/\(([^)]{1,200})\)/g) || [];
          strMatches.forEach(m => { text += m.slice(1, -1).replace(/\\n/g, '\n').replace(/\\/g, '') + ' '; });
        });
        // Also try to get raw readable strings
        const readable = raw.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s{3,}/g, '\n');
        text = text.length > 100 ? text : readable;
        resolve(text);
      } catch { resolve(''); }
    };
    reader.readAsArrayBuffer(file);
  });

  return (
    <div className="personal-form">

      {/* PHOTO UPLOAD */}
      <div className="photo-section">
        <div className="photo-preview-wrap">
          {info.avatar ? (
            <div className="photo-preview">
              <img src={info.avatar} alt="avatar" className="photo-img" />
              <button className="photo-remove" onClick={() => update('avatar', '')} title="Remove photo">✕</button>
            </div>
          ) : (
            <div className="photo-placeholder" onClick={() => photoRef.current?.click()}>
              <div className="photo-placeholder-icon">👤</div>
              <div className="photo-placeholder-text">Add Photo</div>
            </div>
          )}
        </div>
        <div className="photo-actions">
          <h4>Profile Photo</h4>
          <p>Upload from your computer. JPG, PNG, WebP · Max 3 MB</p>
          <div className="photo-btns">
            <button className="btn btn-primary btn-sm" onClick={() => photoRef.current?.click()}>
              📷 Browse Photo
            </button>
            {info.avatar && <button className="btn btn-ghost btn-sm" onClick={() => update('avatar', '')}>Remove</button>}
          </div>
          <input ref={photoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoUpload} />
        </div>
      </div>

      {/* RESUME UPLOAD */}
      <div className="resume-upload-box">
        <div className="resume-header">
          <div style={{ fontSize: '2rem' }}>📄</div>
          <div>
            <h4>Auto-fill from Resume</h4>
            <p>Extracts name, email, skills, experience, education &amp; projects automatically</p>
          </div>
        </div>
        <div
          className="resume-drop-zone"
          onClick={() => fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }}
          onDragLeave={e => e.currentTarget.classList.remove('drag-over')}
          onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove('drag-over'); handleResumeFile(e.dataTransfer.files[0]); }}
        >
          <input ref={fileRef} type="file" accept=".pdf,.txt" style={{ display: 'none' }} onChange={e => handleResumeFile(e.target.files[0])} />
          {loadingResume ? (
            <div className="resume-parsing">
              <div className="parse-dots"><div /><div /><div /></div>
              <div><div className="parse-title">Parsing resume…</div><div className="parse-sub">Extracting all sections</div></div>
            </div>
          ) : resumeState.file ? (
            <div className="resume-done">
              <span>✅</span>
              <div><div className="resume-filename">{resumeState.file}</div><div className="resume-reupload">Click to upload another</div></div>
            </div>
          ) : (
            <div className="resume-prompt">
              <div style={{ fontSize: '2rem', opacity: .4 }}>⬆</div>
              <div>Drop your resume here or <span style={{ color: '#10b981', textDecoration: 'underline' }}>browse</span></div>
              <div style={{ fontSize: '.74rem', color: '#64748b', marginTop: 4 }}>PDF or TXT · All sections extracted automatically</div>
            </div>
          )}
        </div>
        {resumeState.result && <div className="parse-result success">{resumeState.result}</div>}
        {resumeState.error && <div className="parse-result error">{resumeState.error}</div>}
      </div>

      {/* GITHUB IMPORT */}
      <div className="github-import-box">
        <div className="github-import-header">
          <span style={{ fontSize: '1.8rem' }}>🐙</span>
          <div><h4>Import from GitHub</h4><p>Fetches name, avatar, location directly from GitHub API</p></div>
        </div>
        <div className="github-import-row">
          <input className="form-input" placeholder="GitHub username (e.g. torvalds)" value={ghUsername}
            onChange={e => setGhUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchGitHub()} />
          <button className="btn btn-ghost" onClick={fetchGitHub} disabled={loadingGH}>
            {loadingGH ? <><span className="spinner" /> Fetching…</> : '🐙 Import'}
          </button>
        </div>
      </div>

      {/* MANUAL FIELDS */}
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input className="form-input" placeholder="John Developer" value={info.name || ''} onChange={e => update('name', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Professional Title *</label>
          <input className="form-input" placeholder="Full Stack Developer" value={info.title || ''} onChange={e => update('title', e.target.value)} />
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-input" type="email" placeholder="john@example.com" value={info.email || ''} onChange={e => update('email', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input className="form-input" placeholder="+91 98765 43210" value={info.phone || ''} onChange={e => update('phone', e.target.value)} />
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Location</label>
          <input className="form-input" placeholder="Coimbatore, Tamil Nadu" value={info.location || ''} onChange={e => update('location', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Website</label>
          <input className="form-input" placeholder="https://yoursite.com" value={info.website || ''} onChange={e => update('website', e.target.value)} />
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">LinkedIn URL</label>
          <input className="form-input" placeholder="https://linkedin.com/in/username" value={info.linkedin || ''} onChange={e => update('linkedin', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">GitHub URL</label>
          <input className="form-input" placeholder="https://github.com/username" value={info.github || ''} onChange={e => update('github', e.target.value)} />
        </div>
      </div>
    </div>
  );
}
