import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PortfolioRenderer from '../components/preview/PortfolioRenderer';

export default function SharedPortfolio() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      // 1. Try token-specific share key (created by PreviewPage share button)
      const shareKey = `portfoliogen_share_${token}`;
      const shareData = localStorage.getItem(shareKey);
      if (shareData) {
        setPortfolio(JSON.parse(shareData));
        setLoading(false);
        return;
      }

      // 2. Fallback: try the draft key
      const draftData = localStorage.getItem('portfoliogen_draft');
      if (draftData) {
        setPortfolio(JSON.parse(draftData));
        setLoading(false);
        return;
      }

      // 3. Try server (if MongoDB is running)
      fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/portfolio/share/${token}`)
        .then(r => r.json())
        .then(res => {
          if (res.success) {
            setPortfolio(res.data);
          } else {
            setError('Portfolio not found. The link may have expired.');
          }
        })
        .catch(() => {
          setError('Portfolio not found. Please make sure you are using the same browser, or deploy your portfolio to share it publicly.');
        })
        .finally(() => setLoading(false));

    } catch (e) {
      setError('Could not load portfolio: ' + e.message);
      setLoading(false);
    }
  }, [token]);

  if (loading) return (
    <>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    <div style={S.center}>
      <div style={S.spinner}/>
      <p style={S.muted}>Loading portfolio…</p>
    </div>
    </>
  );

  if (error) return (
    <div style={{ ...S.center, flexDirection: 'column', gap: 20, padding: 40, textAlign: 'center' }}>
      <div style={{ fontSize: '4rem' }}>🔍</div>
      <h2 style={S.heading}>Portfolio Not Found</h2>
      <p style={{ ...S.muted, maxWidth: 420, lineHeight: 1.7 }}>{error}</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button onClick={() => navigate('/auth')} style={S.btnPrimary}>⚡ Create Your Portfolio</button>
        <button onClick={() => navigate('/builder')} style={S.btnGhost}>← Go to Builder</button>
      </div>
      <div style={S.helpBox}>
        <strong style={{ color: '#f59e0b' }}>💡 How sharing works:</strong><br/>
        Share links work within the same browser/device. To share publicly with anyone, download your portfolio as a ZIP and deploy it to <a href="https://app.netlify.com/drop" target="_blank" rel="noreferrer" style={{ color: '#f05a28' }}>Netlify</a> or <a href="https://pages.github.com" target="_blank" rel="noreferrer" style={{ color: '#f05a28' }}>GitHub Pages</a>.
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh' }}>
      <PortfolioRenderer data={portfolio}/>
      <div style={S.fab}>
        <button onClick={() => navigate('/auth')} style={S.fabBtn}>⚡ Create Your Own Portfolio</button>
      </div>
    </div>
  );
}

const S = {
  center: { minHeight: '100vh', background: '#f8f9fc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, fontFamily: 'DM Sans, sans-serif' },
  spinner: { width: 48, height: 48, border: '3px solid rgba(240,90,40,0.2)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.7s linear infinite' },
  muted: { color: '#6b72a0', fontFamily: 'DM Sans, sans-serif' },
  heading: { color: '#1a1f5e', fontFamily: 'Syne, sans-serif' },
  btnPrimary: { background: '#f05a28', color: '#fff', border: 'none', padding: '10px 22px', borderRadius: 10, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: '0.9rem' },
  btnGhost: { background: '#f4f5f8', color: '#1a1f5e', border: '1.5px solid #e0e3f0', padding: '10px 22px', borderRadius: 10, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: '0.9rem' },
  fab: { position: 'fixed', bottom: 24, right: 24, zIndex: 100 },
  fabBtn: { background: '#f05a28', color: '#fff', border: 'none', padding: '11px 22px', borderRadius: 20, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: '0.86rem', boxShadow: '0 8px 24px rgba(99,102,241,0.5)' },
  helpBox: { background: '#fff4f0', border: '1.5px solid rgba(240,90,40,0.25)', borderRadius: 12, padding: '16px 20px', fontSize: '0.84rem', color: '#6b72a0', lineHeight: 1.7, maxWidth: 460, textAlign: 'left' },
};
