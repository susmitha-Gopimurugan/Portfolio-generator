import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import './TemplateSelector.css';

const TEMPLATES = [
  { id:'modern',    name:'Modern Pro',        desc:'Clean professional with sticky nav & skill bars',        colors:['#6366f1','#f59e0b'], tags:['Professional','ATS'] },
  { id:'neon',      name:'Neon Cyberpunk',     desc:'Glowing grid, typewriter animation, terminal vibes',     colors:['#00ff88','#00d4ff'], tags:['Creative','Dev'] },
  { id:'glass',     name:'Glassmorphism',      desc:'Frosted glass cards on aurora gradient background',      colors:['#60a5fa','#a78bfa'], tags:['Trendy','Designer'] },
  { id:'minimal',   name:'Ultra Minimal',      desc:'Swiss-inspired typography, lots of white space',         colors:['#111827','#6366f1'], tags:['Minimal','Elegant'] },
  { id:'gradient',  name:'Gradient Burst',     desc:'Animated gradient header, floating card hover effects',  colors:['#f59e0b','#ef4444'], tags:['Bold','Creative'] },
  { id:'dark',      name:'Dark Pro (Sidebar)', desc:'Two-column sidebar layout preferred by engineers',       colors:['#818cf8','#c084fc'], tags:['Developer','Engineering'] },
  { id:'aurora',    name:'Aurora',             desc:'Hue-rotating aurora lights + spinning gradient avatar',  colors:['#34d399','#818cf8'], tags:['Aesthetic','Modern'] },
  { id:'retro',     name:'Retro Terminal',     desc:'macOS terminal, scan-line CRT effect, monospace font',   colors:['#00ff41','#ffbd2e'], tags:['Hacker','Retro'] },
  { id:'cards',     name:'Bento Cards',        desc:'Pinterest-style card grid with hover lift effects',      colors:['#6366f1','#ec4899'], tags:['Modern','Grid'] },
  { id:'magazine',  name:'Magazine Layout',    desc:'Playfair Display, editorial 2-col newspaper grid',       colors:['#f43f5e','#f59e0b'], tags:['Editorial','Creative'] },
  { id:'cosmic',    name:'Cosmic ✦ NEW',        desc:'Canvas star field animation + floating gradient orbs',   colors:['#818cf8','#f59e0b'], tags:['Animated','WOW'] },
  { id:'timeline',  name:'Timeline Story ✦ NEW',desc:'Animated vertical timeline with icon milestones',       colors:['#10b981','#6366f1'], tags:['Story','Clean'] },
  { id:'spotlight', name:'Spotlight ✦ NEW',    desc:'Interactive cursor spotlight effect in hero section',    colors:['#6366f1','#00ff88'], tags:['Interactive','Cool'] },
  { id:'waves',     name:'Waves ✦ NEW',        desc:'SVG animated wave dividers between sections',            colors:['#f59e0b','#6366f1'], tags:['Animated','Fresh'] },
  { id:'hextech',   name:'Hextech ✦ NEW',      desc:'Hexagon SVG background + neon glow project cards',       colors:['#00d4ff','#f59e0b'], tags:['Futuristic','Neon'] },
  { id:'ncard',    name:'N·Card ✦ NEW',     desc:'3D hover cards, Xyzon orange palette, bold headings',    colors:['#f05a28','#1a1f5e'], tags:['3D','Modern'] },
  { id:'prisma',   name:'Prisma ✦ NEW',     desc:'Frosted glass panels on gradient aurora background',      colors:['#8b5cf6','#06b6d4'], tags:['Glass','Vivid'] },
  { id:'paper',    name:'Paper ✦ NEW',      desc:'Warm editorial, Playfair Display, clean whitespace',      colors:['#374151','#d97706'], tags:['Editorial','Warm'] },
  { id:'circuit',  name:'Circuit ✦ NEW',    desc:'PCB trace dark theme, green glow, monospace font',        colors:['#10b981','#f59e0b'], tags:['Dark','Hacker'] },
  { id:'ink',      name:'Ink ✦ NEW',        desc:'Bold big typography, two-column editorial layout',        colors:['#1e293b','#e11d48'], tags:['Bold','Editorial'] },
  { id:'aurora2',   name:'Aurora Mesh ✦',  desc:'Animated gradient mesh background with particle glow',    colors:['#8b5cf6','#06b6d4'], tags:['Animated','Vivid'] },
  { id:'neoncard',  name:'Neon Cards ✦',   desc:'Vivid neon borders, glowing text, animated scan lines',    colors:['#00ff88','#ff3366'], tags:['Neon','Glow'] },
  { id:'sunrise',   name:'Sunrise ✦',      desc:'Warm gradient hero, clean white cards, soft shadows',      colors:['#f97316','#f59e0b'], tags:['Warm','Clean'] },
  { id:'terminal',  name:'Terminal Pro ✦', desc:'Typing animation, macOS window chrome, code aesthetic',    colors:['#10b981','#6366f1'], tags:['Terminal','Dev'] },
  { id:'magazine2', name:'Magazine Pro ✦', desc:'Editorial masthead, Playfair serif, bold section labels',  colors:['#1e293b','#e11d48'], tags:['Editorial','Bold'] },
];

function MiniPreview({ t }) {
  const [c1, c2] = t.colors;
  return (
    <div className={`mp mp-${t.id}`} style={{ '--c1':c1, '--c2':c2 }}>
      <div className="mp-bar" style={{ background:c1 }}/>
      <div className="mp-body">
        <div className="mp-avatar" style={{ background:`linear-gradient(135deg,${c1},${c2})` }}>AB</div>
        <div className="mp-lines">
          <div className="mp-line" style={{ background:c1+'88' }}/>
          <div className="mp-line short" style={{ background:c2+'66' }}/>
        </div>
      </div>
      <div className="mp-skills">
        {[c1,c2,c1].map((c,i) => <div key={i} className="mp-chip" style={{ background:c+'33', border:`1px solid ${c}55` }}/>)}
      </div>
      <div className="mp-cards">
        {[c1,c2].map((c,i) => <div key={i} className="mp-card" style={{ borderTop:`2px solid ${c}` }}/>)}
      </div>
    </div>
  );
}

export default function TemplateSelector() {
  const { portfolio, updatePortfolio } = usePortfolio();
  const selected = portfolio.templateId || 'modern';

  return (
    <div className="template-selector">
      <p className="ts-hint">Choose from 15 stunning templates — all fully animated with live interactions.</p>
      <div className="ts-grid">
        {TEMPLATES.map(t => (
          <div
            key={t.id}
            className={`ts-card ${selected === t.id ? 'selected' : ''}`}
            onClick={() => updatePortfolio({ templateId:t.id, theme:{ ...portfolio.theme, primaryColor:t.colors[0], accentColor:t.colors[1] } })}
            style={{ '--c1':t.colors[0], '--c2':t.colors[1] }}
          >
            {selected === t.id && <div className="ts-check">✓ Selected</div>}
            {t.name.includes('NEW') && <div className="ts-new-badge">NEW</div>}
            <MiniPreview t={t}/>
            <div className="ts-info">
              <div className="ts-name">{t.name.replace(' ✦ NEW','')}</div>
              <div className="ts-desc">{t.desc}</div>
              <div className="ts-tags">
                {t.tags.map(tag => <span key={tag} className="ts-tag" style={{ color:t.colors[0], background:t.colors[0]+'22', border:`1px solid ${t.colors[0]}44` }}>{tag}</span>)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
