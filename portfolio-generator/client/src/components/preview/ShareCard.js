import React, { useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

function loadHtml2Canvas() {
  return new Promise((resolve) => {
    if (window.html2canvas) { resolve(window.html2canvas); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s.onload = () => resolve(window.html2canvas);
    document.head.appendChild(s);
  });
}

export default function ShareCard({ portfolio }) {
  const cardRef  = useRef();
  const [dlLoading, setDlLoading] = useState(false);
  const [shLoading, setShLoading] = useState(false);

  const pi     = portfolio.personalInfo || {};
  const p      = portfolio.theme?.primaryColor || '#f05a28';
  const a      = portfolio.theme?.accentColor  || '#1a1f5e';
  const skills = (portfolio.skills || []).slice(0, 5).map(s => s.name || s);
  const name   = pi.name  || 'Developer';
  const title  = pi.title || 'Professional';
  const edu    = portfolio.education?.[0];

  /* Capture the card div as a PNG blob */
  const captureCard = useCallback(async () => {
    const h2c = await loadHtml2Canvas();
    const canvas = await h2c(cardRef.current, {
      scale: 3, useCORS: true, backgroundColor: null,
      logging: false, allowTaint: true,
    });
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }, []);

  /* Download as PNG */
  const downloadImage = async () => {
    setDlLoading(true);
    try {
      const blob = await captureCard();
      const url  = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${name.replace(/\s+/g,'_')}_portfolio_card.png`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success('📥 Card downloaded!');
    } catch (e) {
      toast.error('Download failed: ' + e.message);
    } finally { setDlLoading(false); }
  };

  /* Native Share sheet (works on Android / iOS / modern desktop) */
  const shareCard = async () => {
    setShLoading(true);
    try {
      const blob = await captureCard();
      const file = new File([blob], `${name}_portfolio.png`, { type: 'image/png' });
      const shareText = `🚀 Check out my portfolio!\n\n👤 ${name} | ${title}\n⚡ ${skills.join(', ')}\n🚀 ${portfolio.projects?.length||0} Projects · ${portfolio.skills?.length||0} Skills\n\nBuilt with PortfolioGen AI ⚡\n\n#Portfolio #Developer #OpenToWork`;

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        /* Mobile / modern browser — native share sheet with image */
        await navigator.share({ title: `${name} — Portfolio`, text: shareText, files: [file] });
        toast.success('Shared!');
      } else if (navigator.share) {
        /* Fallback share without file */
        await navigator.share({ title: `${name} — Portfolio`, text: shareText });
        toast.success('Shared!');
      } else {
        /* Desktop fallback: download image + open LinkedIn */
        const url = URL.createObjectURL(blob);
        const lnk = document.createElement('a');
        lnk.href = url; lnk.download = `${name}_portfolio.png`;
        lnk.click(); URL.revokeObjectURL(url);
        setTimeout(() => {
          window.open(`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`, '_blank');
        }, 600);
        toast.success('Image downloaded — attach it to the LinkedIn post!', { duration: 5000 });
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast.error('Share failed: ' + e.message);
    } finally { setShLoading(false); }
  };

  /* 4 stat items — all visible in a 2×2 grid */
  const stats = [
    { icon:'🚀', val: portfolio.projects?.length  || 0, label:'Projects'   },
    { icon:'💼', val: portfolio.experience?.length || 0, label:'Experience' },
    { icon:'⚡', val: portfolio.skills?.length     || 0, label:'Skills'     },
    {
      icon:'🎓',
      val:   edu ? (edu.degree || 'Degree').split(/[-\s]/)[0] : '—',
      label: edu ? (edu.field  || edu.institution || 'Education').split(' ').slice(0,2).join(' ') : 'Education',
    },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
      <p style={{ fontSize:'.72rem', color:'var(--text-muted)', fontWeight:700, letterSpacing:'.06em' }}>
        PORTFOLIO CARD
      </p>

      {/* ── Visual card (captured as image) ── */}
      <div ref={cardRef} style={{
        background: `linear-gradient(145deg, ${p}28 0%, #fff 45%, ${a}12 100%)`,
        border: `2px solid ${p}40`,
        borderRadius: 18, padding: '20px 20px 16px',
        position: 'relative', overflow: 'hidden',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        boxSizing: 'border-box',
      }}>
        {/* Decorative orbs */}
        <div style={{ position:'absolute', top:-50, right:-50, width:160, height:160, borderRadius:'50%', background:`${p}12`, pointerEvents:'none' }}/>
        <div style={{ position:'absolute', bottom:-30, left:-30, width:110, height:110, borderRadius:'50%', background:`${a}0a`, pointerEvents:'none' }}/>

        {/* Name + title row */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14, position:'relative' }}>
          {pi.avatar
            ? <img src={pi.avatar} alt={name} style={{ width:52, height:52, borderRadius:'50%', objectFit:'cover', border:`3px solid ${p}`, flexShrink:0 }}/>
            : <div style={{ width:52, height:52, borderRadius:'50%', background:`linear-gradient(135deg,${p},${a})`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', color:'#fff', fontWeight:800, flexShrink:0 }}>
                {name[0].toUpperCase()}
              </div>
          }
          <div style={{ minWidth:0, flex:1 }}>
            <div style={{ fontSize:'1rem', fontWeight:800, color:'#1a1f5e', lineHeight:1.2 }}>{name}</div>
            <div style={{ fontSize:'.78rem', fontWeight:600, color:p, marginTop:2 }}>{title}</div>
            {pi.location && <div style={{ fontSize:'.68rem', color:'#6b72a0', marginTop:2 }}>📍 {pi.location}</div>}
          </div>
        </div>

        {/* Skills chips */}
        {skills.length > 0 && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:14 }}>
            {skills.map((s, i) => (
              <span key={i} style={{ background:`${p}18`, color:p, border:`1.5px solid ${p}40`, padding:'3px 10px', borderRadius:20, fontSize:'.7rem', fontWeight:700 }}>{s}</span>
            ))}
          </div>
        )}

        {/* Stats — 2×2 grid, always fully visible */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:7, marginBottom:12 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3, background:'rgba(255,255,255,.55)', borderRadius:10, padding:'8px 4px', minWidth:0 }}>
              <span style={{ fontSize:'1.1rem', lineHeight:1 }}>{s.icon}</span>
              <span style={{ fontSize:'.8rem', fontWeight:800, color:'#1a1f5e', lineHeight:1.1, textAlign:'center', maxWidth:'100%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.val}</span>
              <span style={{ fontSize:'.58rem', color:'#6b72a0', fontWeight:600, textAlign:'center', lineHeight:1.2 }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ fontSize:'.62rem', color:'#6b72a0', fontWeight:600, borderTop:'1px solid rgba(26,31,94,.08)', paddingTop:8, display:'flex', alignItems:'center', gap:4 }}>
          <span>⚡</span> Built with PortfolioGen AI
        </div>
      </div>

      {/* Action buttons — Download + Share */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
        <button
          className="btn btn-primary"
          style={{ justifyContent:'center', padding:'11px 8px', fontSize:'.88rem' }}
          onClick={downloadImage}
          disabled={dlLoading}
        >
          {dlLoading
            ? <><span className="spinner"/> Saving…</>
            : <>⬇ Download Image</>}
        </button>

        <button
          className="btn btn-navy"
          style={{ justifyContent:'center', padding:'11px 8px', fontSize:'.88rem' }}
          onClick={shareCard}
          disabled={shLoading}
        >
          {shLoading
            ? <><span className="spinner"/> …</>
            : <>↗ Share</>}
        </button>
      </div>
    </div>
  );
}
