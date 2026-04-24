import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import './QRModal.css';

/**
 * QR Modal — generates scannable QR codes.
 * 
 * KEY FIX: The QR encodes whatever URL you type.
 * Since localhost:3000 can't be reached externally, we show
 * a "Public URL" input so users paste their deployed URL.
 */
export default function QRModal({ shareUrl, onClose, portfolio }) {
  const [tab, setTab] = useState('qr'); // 'qr' | 'deploy'
  const [publicUrl, setPublicUrl] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [bg, setBg] = useState('#ffffff');
  const [size, setSize] = useState(300);
  const [qrSrc, setQrSrc] = useState('');
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const buildQrUrl = (u) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(u)}&color=${color.replace('#','')}&bgcolor=${bg.replace('#','')}&margin=2&format=png`;

  const generate = () => {
    const url = publicUrl.trim();
    if (!url) {
      toast.error('Please enter your deployed portfolio URL');
      return;
    }
    if (!url.startsWith('http')) {
      toast.error('URL must start with https://');
      return;
    }
    setLoading(true);
    setQrSrc(buildQrUrl(url) + '&t=' + Date.now());
    setGenerated(true);
    setTimeout(() => setLoading(false), 1000);
  };

  const downloadQR = async () => {
    if (!qrSrc) return;
    try {
      const res = await fetch(qrSrc);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (portfolio?.personalInfo?.name || 'portfolio').replace(/\s+/g,'_') + '_qr.png';
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success('✅ QR downloaded!');
    } catch {
      toast.error('Right-click the QR image and Save As');
    }
  };

  const copyUrl = () => {
    if (!publicUrl.trim()) return;
    navigator.clipboard.writeText(publicUrl.trim());
    toast.success('URL copied!');
  };

  return (
    <div className="qr-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="qr-modal">
        <div className="qr-modal-header">
          <div>
            <h3>📱 QR Code Generator</h3>
            <p>Generate a scannable QR for your public portfolio</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        {/* Tabs */}
        <div className="qr-tabs">
          <button className={`qr-tab ${tab==='qr'?'active':''}`} onClick={() => setTab('qr')}>🔲 Generate QR</button>
          <button className={`qr-tab ${tab==='deploy'?'active':''}`} onClick={() => setTab('deploy')}>🚀 How to Get Public URL</button>
        </div>

        {tab === 'qr' && (
          <div className="qr-modal-body">
            {/* Left: QR Preview */}
            <div className="qr-preview-wrap">
              <div className="qr-img-wrap" style={{ background: bg }}>
                {loading ? (
                  <div className="qr-loading">
                    <div className="parse-dot"/><div className="parse-dot"/><div className="parse-dot"/>
                  </div>
                ) : qrSrc ? (
                  <img src={qrSrc} alt="QR Code" className="qr-image" onLoad={() => setLoading(false)}/>
                ) : (
                  <div className="qr-empty">
                    <div style={{fontSize:'2.5rem',opacity:.2}}>🔲</div>
                    <p>Enter URL &amp; generate</p>
                  </div>
                )}
              </div>
              {generated && (
                <button className="btn btn-ghost btn-sm" style={{marginTop:10}} onClick={downloadQR}>
                  ⬇ Download PNG
                </button>
              )}
            </div>

            {/* Right: Settings */}
            <div className="qr-settings">
              <div className="qr-notice">
                <span>⚠️</span>
                <div>
                  <strong>Important:</strong> Enter your <em>deployed</em> portfolio URL. A localhost URL won't work when scanned.
                  <a href="#deploy" onClick={e=>{e.preventDefault();setTab('deploy')}} style={{color:'#6366f1',marginLeft:6,cursor:'pointer'}}>How to deploy →</a>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Deployed Portfolio URL *</label>
                <div className="url-input-row">
                  <input
                    className="form-input"
                    value={publicUrl}
                    onChange={e => setPublicUrl(e.target.value)}
                    placeholder="https://yourname.netlify.app"
                    onKeyDown={e => e.key==='Enter' && generate()}
                  />
                  {publicUrl && <button className="btn btn-ghost btn-sm" onClick={copyUrl}>📋</button>}
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">QR Color</label>
                  <div className="color-row">
                    <input type="color" className="color-pick" value={color} onChange={e => setColor(e.target.value)}/>
                    <span className="form-input color-hex">{color}</span>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Background</label>
                  <div className="color-row">
                    <input type="color" className="color-pick" value={bg} onChange={e => setBg(e.target.value)}/>
                    <span className="form-input color-hex">{bg}</span>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Size: {size}×{size}px</label>
                <input type="range" min="150" max="500" step="50" value={size} onChange={e => setSize(parseInt(e.target.value))}/>
              </div>

              <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={generate} disabled={loading}>
                {loading ? <><span className="spinner"/>Generating…</> : '🔲 Generate QR Code'}
              </button>
            </div>
          </div>
        )}

        {tab === 'deploy' && (
          <div className="deploy-guide">
            <h4>Get a Public URL in 2 Minutes</h4>
            <p>Download your portfolio ZIP, then deploy using one of these free options:</p>

            <div className="deploy-option">
              <div className="deploy-option-header">
                <span className="deploy-badge netlify">▲ Netlify Drop</span>
                <span className="deploy-time">~1 minute</span>
              </div>
              <ol>
                <li>Download your portfolio ZIP (⬇ Download ZIP button)</li>
                <li>Go to <a href="https://app.netlify.com/drop" target="_blank" rel="noreferrer">app.netlify.com/drop</a></li>
                <li>Drag & drop the <code>index.html</code> file (extract ZIP first)</li>
                <li>Get your free URL like <code>amazing-name-123.netlify.app</code></li>
              </ol>
            </div>

            <div className="deploy-option">
              <div className="deploy-option-header">
                <span className="deploy-badge github">⌥ GitHub Pages</span>
                <span className="deploy-time">~3 minutes</span>
              </div>
              <ol>
                <li>Create a new GitHub repo named <code>username.github.io</code></li>
                <li>Upload the extracted ZIP contents</li>
                <li>Enable Pages in Settings → Pages → main branch</li>
                <li>Your URL: <code>username.github.io</code></li>
              </ol>
            </div>

            <div className="deploy-option">
              <div className="deploy-option-header">
                <span className="deploy-badge vercel">◆ Vercel</span>
                <span className="deploy-time">~2 minutes</span>
              </div>
              <ol>
                <li>Go to <a href="https://vercel.com/new" target="_blank" rel="noreferrer">vercel.com/new</a></li>
                <li>Import your GitHub repo or drag & drop folder</li>
                <li>Get URL like <code>portfolio-abc.vercel.app</code></li>
              </ol>
            </div>

            <button className="btn btn-primary" style={{marginTop:16}} onClick={() => setTab('qr')}>
              ← Back to QR Generator
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
