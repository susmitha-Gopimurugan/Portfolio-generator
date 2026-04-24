import React, { useState, useEffect } from 'react';

/**
 * Animated stats bar shown at bottom of preview page.
 * Shows simulated view count, word count, completion.
 */
export default function StatsBar({ portfolio }) {
  const [views, setViews] = useState(() => {
    const saved = localStorage.getItem('pg_views');
    return saved ? parseInt(saved) : Math.floor(Math.random() * 50) + 10;
  });

  useEffect(() => {
    const key = 'pg_views';
    const last = localStorage.getItem('pg_views_last');
    const now = Date.now();
    if (!last || now - parseInt(last) > 30000) {
      const next = views + 1;
      setViews(next);
      localStorage.setItem(key, next.toString());
      localStorage.setItem('pg_views_last', now.toString());
    }
  }, []);

  const wordCount = [portfolio.bio, ...( portfolio.experience||[]).map(e=>e.description), ...(portfolio.projects||[]).map(p=>p.description)].filter(Boolean).join(' ').split(/\s+/).filter(Boolean).length;
  const sectionCount = ['bio','skills','projects','experience','education'].filter(s => { const v = portfolio[s]; return Array.isArray(v) ? v.length > 0 : !!v; }).length;
  const skillCount = portfolio.skills?.length || 0;
  const projCount  = portfolio.projects?.length || 0;

  const stats = [
    { icon: '👀', label: 'Views', value: views },
    { icon: '📝', label: 'Words', value: wordCount },
    { icon: '⚡', label: 'Skills', value: skillCount },
    { icon: '🚀', label: 'Projects', value: projCount },
    { icon: '📋', label: 'Sections', value: sectionCount + '/5' },
  ];

  return (
    <div style={{ display:'flex', gap:0, background:'#fff', borderTop:'1px solid #e0e3f0', flexShrink:0 }}>
      {stats.map(s => (
        <div key={s.label} style={{ flex:1, padding:'8px 12px', textAlign:'center', borderRight:'1px solid #e0e3f0' }}>
          <div style={{ fontSize:'.68rem', color:'#6b72a0', marginBottom:2 }}>{s.icon} {s.label}</div>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'.92rem', color:'#1a1f5e' }}>{s.value}</div>
        </div>
      ))}
    </div>
  );
}
