import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';

const TEMPLATES = [
  { id:'modern',    name:'Modern',    c1:'#6366f1', c2:'#f59e0b' },
  { id:'neon',      name:'Neon',      c1:'#00ff88', c2:'#00d4ff' },
  { id:'glass',     name:'Glass',     c1:'#60a5fa', c2:'#a78bfa' },
  { id:'minimal',   name:'Minimal',   c1:'#111827', c2:'#6366f1' },
  { id:'gradient',  name:'Gradient',  c1:'#f59e0b', c2:'#ef4444' },
  { id:'dark',      name:'Dark Pro',  c1:'#818cf8', c2:'#c084fc' },
  { id:'aurora',    name:'Aurora',    c1:'#34d399', c2:'#818cf8' },
  { id:'retro',     name:'Retro',     c1:'#00ff41', c2:'#ffbd2e' },
  { id:'cards',     name:'Bento',     c1:'#6366f1', c2:'#ec4899' },
  { id:'magazine',  name:'Magazine',  c1:'#f43f5e', c2:'#f59e0b' },
  { id:'cosmic',    name:'Cosmic ✦',  c1:'#818cf8', c2:'#f59e0b' },
  { id:'timeline',  name:'Timeline ✦',c1:'#10b981', c2:'#6366f1' },
  { id:'spotlight', name:'Spotlight ✦',c1:'#6366f1',c2:'#00ff88' },
  { id:'waves',     name:'Waves ✦',   c1:'#f59e0b', c2:'#6366f1' },
  { id:'hextech',   name:'Hextech ✦', c1:'#00d4ff', c2:'#f59e0b' },
  { id:'ncard',     name:'NCard ✦',   c1:'#f05a28', c2:'#1a1f5e' },
  { id:'prisma',    name:'Prisma ✦',  c1:'#8b5cf6', c2:'#06b6d4' },
  { id:'paper',     name:'Paper ✦',   c1:'#374151', c2:'#d97706' },
  { id:'circuit',   name:'Circuit ✦', c1:'#10b981', c2:'#f59e0b' },
  { id:'ink',       name:'Ink ✦',     c1:'#1e293b', c2:'#e11d48' },
];

export default function TemplateSwitcher() {
  const { portfolio, updatePortfolio } = usePortfolio();
  const current = portfolio.templateId || 'modern';

  return (
    <div style={{
      display:'flex', alignItems:'center', gap:0,
      overflowX:'auto', padding:'0', background:'#fff',
      borderBottom:'1.5px solid var(--border)',
      scrollbarWidth:'thin',
    }}>
      <div style={{ padding:'8px 14px', fontSize:'.72rem', fontWeight:700, color:'var(--text-muted)', whiteSpace:'nowrap', borderRight:'1px solid var(--border)', flexShrink:0 }}>
        🎨 Template
      </div>
      {TEMPLATES.map(t => (
        <button
          key={t.id}
          onClick={() => updatePortfolio({ templateId: t.id, theme: { ...portfolio.theme, primaryColor: t.c1, accentColor: t.c2 } })}
          style={{
            display:'flex', flexDirection:'column', alignItems:'center', gap:4,
            padding:'7px 10px', border:'none', cursor:'pointer',
            background: current === t.id ? 'var(--orange-bg)' : 'transparent',
            borderBottom: current === t.id ? '2.5px solid var(--orange)' : '2.5px solid transparent',
            transition:'all .18s', flexShrink:0, minWidth:64,
          }}
          title={t.name}
        >
          {/* Mini color swatch */}
          <div style={{ display:'flex', gap:2, height:10 }}>
            <div style={{ width:18, height:10, borderRadius:3, background:t.c1 }}/>
            <div style={{ width:10, height:10, borderRadius:3, background:t.c2 }}/>
          </div>
          <span style={{ fontSize:'.62rem', fontWeight:700, color: current===t.id?'var(--orange)':'var(--text-muted)', whiteSpace:'nowrap' }}>
            {t.name}
          </span>
        </button>
      ))}
    </div>
  );
}
