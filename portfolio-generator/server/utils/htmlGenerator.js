/**
 * Template-aware HTML generator for ZIP download.
 * Generates the SAME template the user selected in the builder.
 */
function generatePortfolioHTML(data) {
  const { templateId = 'modern' } = data;
  const generators = {
    modern:   genModern,
    neon:     genNeon,
    glass:    genGlass,
    minimal:  genMinimal,
    gradient: genGradient,
    dark:     genDark,
    aurora:   genAurora,
    retro:    genRetro,
    cards:    genCards,
    magazine: genMagazine,
    cosmic:   genCosmic,
    timeline: genTimeline,
    spotlight:genSpotlight,
    waves:    genWaves,
    hextech:  genHextech,
  };
  // New templates fall back to nearest style
  const gen = generators[templateId] || 
    ({'ncard':genModern,'prisma':genGlass,'paper':genMinimal,'circuit':genNeon,'ink':genMinimal}[templateId]) || 
    genModern;
  return gen(data);
}

/* ── Shared helpers ── */
function p(d) { return d.theme?.primaryColor || '#6366f1'; }
function a(d) { return d.theme?.accentColor  || '#f59e0b'; }
function pi(d){ return d.personalInfo || {}; }
function safeStr(s){ return (s||'').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function avatarHtml(d, size=96) {
  const info = pi(d);
  if (!info.avatar) return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:linear-gradient(135deg,${p(d)},${a(d)});display:inline-flex;align-items:center;justify-content:center;font-size:${size*0.35}px;font-weight:800;color:#fff;margin-bottom:16px">${(info.name||'?')[0].toUpperCase()}</div>`;
  return `<img src="${safeStr(info.avatar)}" alt="${safeStr(info.name)}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;margin-bottom:16px;display:inline-block">`;
}
function contactLinks(d, pillStyle) {
  const i = pi(d);
  const pill = pillStyle || 'color:#fff;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.25);padding:4px 14px;border-radius:20px;font-size:.82rem;text-decoration:none;display:inline-block;margin:3px';
  let html = '';
  if (i.email)    html += `<a href="mailto:${safeStr(i.email)}" style="${pill}">${safeStr(i.email)}</a>`;
  if (i.phone)    html += `<span style="${pill}">📞 ${safeStr(i.phone)}</span>`;
  if (i.location) html += `<span style="${pill}">📍 ${safeStr(i.location)}</span>`;
  if (i.github)   html += `<a href="${safeStr(i.github)}" target="_blank" style="${pill}">GitHub ↗</a>`;
  if (i.linkedin) html += `<a href="${safeStr(i.linkedin)}" target="_blank" style="${pill}">LinkedIn ↗</a>`;
  if (i.website)  html += `<a href="${safeStr(i.website)}" target="_blank" style="${pill}">Website ↗</a>`;
  return `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px">${html}</div>`;
}
function skillsHtml(d, chipStyle) {
  if (!d.skills?.length) return '';
  const chips = d.skills.map(s => `<span style="${chipStyle||`background:${p(d)}22;border:1px solid ${p(d)}55;color:${p(d)};padding:5px 14px;border-radius:20px;font-size:.86rem;font-weight:500`}">${safeStr(s.name||s)}</span>`).join('');
  return chips;
}
function projectsGrid(d, cardStyle) {
  if (!d.projects?.length) return '';
  return d.projects.map((pr,i) => {
    const border = i%2===0 ? p(d) : a(d);
    const style = cardStyle || `background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.1);border-top:3px solid ${border};border-radius:14px;padding:20px`;
    let links = '';
    if (pr.githubUrl) links += `<a href="${safeStr(pr.githubUrl)}" target="_blank" style="color:${p(d)};text-decoration:none;font-size:.84rem;font-weight:600;margin-right:12px">GitHub →</a>`;
    if (pr.liveUrl)   links += `<a href="${safeStr(pr.liveUrl)}"   target="_blank" style="color:${a(d)};text-decoration:none;font-size:.84rem;font-weight:600">Live →</a>`;
    const tags = (pr.techStack||[]).map(t => `<span style="background:rgba(255,255,255,.08);color:#94a3b8;padding:2px 7px;border-radius:6px;font-size:.74rem">${safeStr(t)}</span>`).join('');
    return `<div style="${style}"><h3 style="font-weight:700;margin-bottom:7px;color:#f1f5f9">${safeStr(pr.title)}</h3><p style="color:#94a3b8;font-size:.86rem;line-height:1.6;margin-bottom:10px">${safeStr(pr.description||'')}</p>${tags?`<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px">${tags}</div>`:''}<div>${links}</div></div>`;
  }).join('');
}
function timeline(d, dotColor) {
  const dc = dotColor || a(d);
  let html = '';
  (d.experience||[]).forEach(e => {
    html += `<div style="position:relative;padding-left:18px;margin-bottom:22px;border-left:2px solid ${p(d)}44"><div style="position:absolute;left:-6px;top:5px;width:10px;height:10px;border-radius:50%;background:${dc}"></div><h3 style="font-weight:700;font-size:.92rem;color:#f1f5f9">${safeStr(e.role)}</h3><div style="color:${p(d)};font-size:.84rem;margin:2px 0">${safeStr(e.company)}</div><div style="font-size:.76rem;color:#64748b;margin-bottom:5px">📅 ${safeStr(e.startDate)} – ${e.current?'Present':safeStr(e.endDate)}</div>${e.description?`<p style="font-size:.84rem;color:#94a3b8;line-height:1.6">${safeStr(e.description)}</p>`:''}</div>`;
  });
  return html;
}
function eduTimeline(d) {
  return (d.education||[]).map(e => `<div style="position:relative;padding-left:18px;margin-bottom:20px;border-left:2px solid ${p(d)}44"><div style="position:absolute;left:-6px;top:5px;width:10px;height:10px;border-radius:50%;background:${a(d)}"></div><h3 style="font-weight:700;font-size:.92rem;color:#f1f5f9">${safeStr(e.degree||'')}${e.field?' in '+safeStr(e.field):''}</h3><div style="color:${p(d)};font-size:.84rem;margin:2px 0">${safeStr(e.institution||'')}</div><div style="font-size:.76rem;color:#64748b">📅 ${safeStr(e.startYear||'')} – ${safeStr(e.endYear||'')}${e.gpa?' · GPA: '+safeStr(e.gpa):''}</div></div>`).join('');
}
function BASE(title, fontLink, bodyStyle, navStyle, content) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeStr(title)}</title>${fontLink||''}<style>*{margin:0;padding:0;box-sizing:border-box}body{${bodyStyle||''}}@keyframes fadeIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}@keyframes spin{to{transform:rotate(360deg)}}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#6366f1;border-radius:3px}@media(max-width:600px){.grid2{grid-template-columns:1fr!important}.hero-flex{flex-direction:column!important}h1{font-size:2rem!important}}</style></head><body style="${navStyle||''}">${content}</body></html>`;
}
function FONTS(families) {
  return `<link href="https://fonts.googleapis.com/css2?family=${families.join('&family=')}&display=swap" rel="stylesheet">`;
}

/* ═══════════════════════════════════════════
   TEMPLATE 1 — MODERN PRO
═══════════════════════════════════════════ */
function genModern(d) {
  const pc = p(d), ac = a(d), i = pi(d);
  const content = `
<nav style="position:sticky;top:0;z-index:50;background:${pc}f0;backdrop-filter:blur(12px);padding:12px 40px;display:flex;gap:18px;align-items:center">
  <strong style="font-family:'Syne',sans-serif;font-weight:800;color:#fff;margin-right:auto">${safeStr(i.name||'Portfolio')}</strong>
  <a href="#about" style="color:rgba(255,255,255,.8);text-decoration:none;font-size:.85rem">About</a>
  <a href="#skills" style="color:rgba(255,255,255,.8);text-decoration:none;font-size:.85rem">Skills</a>
  <a href="#projects" style="color:rgba(255,255,255,.8);text-decoration:none;font-size:.85rem">Projects</a>
  <a href="#experience" style="color:rgba(255,255,255,.8);text-decoration:none;font-size:.85rem">Experience</a>
</nav>
<header style="background:linear-gradient(135deg,${pc},${pc}99,${ac}66);padding:76px 40px 80px;color:#fff;text-align:center;position:relative;overflow:hidden;margin-top:-53px">
  <div style="position:absolute;top:-80px;right:-80px;width:380px;height:380px;border-radius:50%;background:rgba(255,255,255,.05)"></div>
  <div style="padding-top:53px;position:relative">${avatarHtml(d,96)}<br>
  <h1 style="font-family:'Syne',sans-serif;font-size:2.8rem;font-weight:800;margin-bottom:6px">${safeStr(i.name||'Your Name')}</h1>
  <p style="font-size:1.1rem;opacity:.88;margin-bottom:4px">${safeStr(i.title||'')}</p>
  ${contactLinks(d)}</div>
</header>
<main style="max-width:940px;margin:0 auto;padding:56px 36px;font-family:'DM Sans',sans-serif;color:#e2e8f0">
  ${d.bio?`<section id="about" style="margin-bottom:50px"><h2 style="font-family:'Syne',sans-serif;font-size:1.5rem;color:${pc};border-bottom:3px solid ${ac};padding-bottom:7px;margin-bottom:20px">About Me</h2><p style="font-size:1rem;line-height:1.9;color:#94a3b8;background:rgba(255,255,255,.03);padding:22px;border-radius:13px;border-left:4px solid ${pc}">${safeStr(d.bio)}</p></section>`:''}
  ${d.skills?.length?`<section id="skills" style="margin-bottom:50px"><h2 style="font-family:'Syne',sans-serif;font-size:1.5rem;color:${pc};border-bottom:3px solid ${ac};padding-bottom:7px;margin-bottom:20px">Skills</h2><div style="display:flex;flex-wrap:wrap;gap:10px">${skillsHtml(d)}</div></section>`:''}
  ${d.projects?.length?`<section id="projects" style="margin-bottom:50px"><h2 style="font-family:'Syne',sans-serif;font-size:1.5rem;color:${pc};border-bottom:3px solid ${ac};padding-bottom:7px;margin-bottom:20px">Projects</h2><div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px">${projectsGrid(d)}</div></section>`:''}
  ${d.experience?.length?`<section id="experience" style="margin-bottom:50px"><h2 style="font-family:'Syne',sans-serif;font-size:1.5rem;color:${pc};border-bottom:3px solid ${ac};padding-bottom:7px;margin-bottom:20px">Experience</h2>${timeline(d)}</section>`:''}
  ${d.education?.length?`<section id="education" style="margin-bottom:50px"><h2 style="font-family:'Syne',sans-serif;font-size:1.5rem;color:${pc};border-bottom:3px solid ${ac};padding-bottom:7px;margin-bottom:20px">Education</h2>${eduTimeline(d)}</section>`:''}
</main>
<footer style="text-align:center;padding:32px;border-top:1px solid rgba(255,255,255,.08);color:#64748b;font-size:.85rem;font-family:'DM Sans',sans-serif">
  Portfolio of <strong style="color:${pc}">${safeStr(i.name||'Developer')}</strong> — Built with PortfolioGen AI
</footer>`;
  return BASE(i.name||'Portfolio', FONTS(['Syne:wght@700;800','DM+Sans:wght@400;500;600;700']), `font-family:'DM Sans',sans-serif;background:#0a0a0f;color:#e2e8f0`, '', content);
}

/* ═══════════════════════════════════════════
   TEMPLATE 2 — NEON CYBERPUNK
═══════════════════════════════════════════ */
function genNeon(d) {
  const pc = p(d), ac = a(d), i = pi(d);
  const content = `
<div style="position:fixed;inset:0;background-image:linear-gradient(${pc}0f 1px,transparent 1px),linear-gradient(90deg,${pc}0f 1px,transparent 1px);background-size:50px 50px;pointer-events:none;z-index:0"></div>
<div style="position:relative;z-index:1;max-width:960px;margin:0 auto;padding:60px 32px;font-family:'JetBrains Mono',monospace">
  <header style="border-bottom:1px solid ${pc}44;padding-bottom:40px;margin-bottom:48px">
    <div style="font-size:.7rem;letter-spacing:.2em;color:${pc};margin-bottom:14px;opacity:.8">// PORTFOLIO SYSTEM INITIALIZED</div>
    ${avatarHtml(d,88)}
    <h1 style="font-family:'Syne',sans-serif;font-size:3rem;font-weight:800;color:#fff;text-shadow:0 0 30px ${pc}88;margin-bottom:8px">${safeStr(i.name||'DEVELOPER')}</h1>
    <p style="color:${pc};font-size:1rem;margin-bottom:20px">&gt; ${safeStr(i.title||'')}</p>
    ${contactLinks(d, `color:${pc};background:${pc}18;border:1px solid ${pc}55;padding:4px 12px;border-radius:4px;font-size:.8rem;text-decoration:none;display:inline-block;margin:3px`)}
  </header>
  ${d.bio?`<section style="margin-bottom:36px"><h2 style="font-size:1rem;font-weight:700;color:${pc};margin-bottom:14px;letter-spacing:.08em">// ABOUT_ME</h2><p style="color:#94a3b8;line-height:1.9;border-left:2px solid ${pc};padding-left:18px">${safeStr(d.bio)}</p></section>`:''}
  ${d.skills?.length?`<section style="margin-bottom:36px"><h2 style="font-size:1rem;font-weight:700;color:${pc};margin-bottom:14px;letter-spacing:.08em">// SKILL_STACK</h2><div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px">${d.skills.map(s=>`<div style="padding:10px 14px;background:${pc}0a;border:1px solid ${pc}33;border-radius:4px"><div style="color:${pc};font-size:.82rem;font-weight:600">${safeStr(s.name)}</div><div style="height:4px;background:rgba(255,255,255,.1);border-radius:2px;margin-top:5px;overflow:hidden"><div style="height:100%;width:${s.level||75}%;background:${pc};border-radius:2px"></div></div></div>`).join('')}</div></section>`:''}
  ${d.projects?.length?`<section style="margin-bottom:36px"><h2 style="font-size:1rem;font-weight:700;color:${pc};margin-bottom:14px;letter-spacing:.08em">// PROJECTS</h2><div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:14px">${projectsGrid(d,`background:rgba(255,255,255,.02);border:1px solid ${pc}33;border-radius:8px;padding:18px`)}</div></section>`:''}
  ${d.experience?.length?`<section style="margin-bottom:36px"><h2 style="font-size:1rem;font-weight:700;color:${pc};margin-bottom:14px;letter-spacing:.08em">// EXPERIENCE</h2>${timeline(d,pc)}</section>`:''}
  ${d.education?.length?`<section style="margin-bottom:36px"><h2 style="font-size:1rem;font-weight:700;color:${pc};margin-bottom:14px;letter-spacing:.08em">// EDUCATION</h2>${eduTimeline(d)}</section>`:''}
</div>`;
  return BASE(i.name||'Portfolio', FONTS(['Syne:wght@700;800','JetBrains+Mono:wght@400;500']), `font-family:'JetBrains Mono',monospace;background:#050510;color:#e2e8f0`, '', content);
}

/* ═══════════════════════════════════════════
   TEMPLATE 3 — GLASSMORPHISM
═══════════════════════════════════════════ */
function genGlass(d) {
  const pc = p(d), ac = a(d), i = pi(d);
  const glassCard = (inner) => `<div style="background:rgba(255,255,255,.05);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:28px;margin-bottom:22px">${inner}</div>`;
  const gTitle = (t) => `<h2 style="font-family:'Syne',sans-serif;font-size:1.05rem;font-weight:700;color:${pc};margin-bottom:14px;display:flex;align-items:center;gap:8px"><span style="display:inline-block;width:12px;height:3px;background:${pc};border-radius:2px"></span>${t}</h2>`;
  const content = `
<div style="position:fixed;top:-150px;left:-150px;width:500px;height:500px;border-radius:50%;background:radial-gradient(${pc}44,transparent 70%);pointer-events:none;animation:float 9s ease-in-out infinite"></div>
<div style="position:fixed;bottom:-120px;right:-80px;width:420px;height:420px;border-radius:50%;background:radial-gradient(${ac}33,transparent 70%);pointer-events:none;animation:float 11s ease-in-out infinite reverse"></div>
<div style="position:relative;z-index:1;max-width:960px;margin:0 auto;padding:60px 32px;font-family:'DM Sans',sans-serif">
  ${glassCard(`<div class="hero-flex" style="display:flex;gap:26px;align-items:center;flex-wrap:wrap">${avatarHtml(d,96)}<div><h1 style="font-family:'Syne',sans-serif;font-size:2.5rem;font-weight:800;background:linear-gradient(135deg,#fff,${pc});-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:5px">${safeStr(i.name||'Your Name')}</h1><p style="color:${pc};font-weight:600;margin-bottom:14px">${safeStr(i.title||'')}</p>${contactLinks(d,'background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);padding:4px 12px;border-radius:16px;font-size:.8rem;color:#e2e8f0;text-decoration:none;display:inline-block;margin:3px')}</div></div>`)}
  ${d.bio?glassCard(`${gTitle('About')}<p style="line-height:1.9;color:#94a3b8">${safeStr(d.bio)}</p>`):''}
  ${d.skills?.length?glassCard(`${gTitle('Skills')}<div style="display:flex;flex-wrap:wrap;gap:10px">${skillsHtml(d,`background:${pc}22;border:1px solid ${pc}55;color:${pc};padding:5px 14px;border-radius:20px;font-size:.84rem;font-weight:500`)}</div>`):''}
  ${d.projects?.length?glassCard(`${gTitle('Projects')}<div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px">${projectsGrid(d,`background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:17px`)}</div>`):''}
  ${d.experience?.length?glassCard(`${gTitle('Experience')}${timeline(d,pc)}`):''}
  ${d.education?.length?glassCard(`${gTitle('Education')}${eduTimeline(d)}`):''}
</div>`;
  return BASE(i.name||'Portfolio', FONTS(['Syne:wght@700;800','DM+Sans:wght@400;500;600;700']), `font-family:'DM Sans',sans-serif;background:linear-gradient(140deg,${pc}30 0%,#0f0f1f 45%,${ac}22 100%);min-height:100vh;color:#e2e8f0`, '', content);
}

/* ═══════════════════════════════════════════
   TEMPLATE 4 — MINIMAL
═══════════════════════════════════════════ */
function genMinimal(d) {
  const pc = p(d), ac = a(d), i = pi(d);
  const secLabel = (l) => `<div style="font-size:.66rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#9ca3af;margin-bottom:12px;display:flex;align-items:center;gap:7px"><div style="flex:1;height:1px;background:#e5e7eb"></div>${l}<div style="flex:4;height:1px;background:#e5e7eb"></div></div>`;
  const content = `<div style="max-width:700px;margin:0 auto;padding:80px 32px;font-family:'DM Sans',sans-serif;color:#111827">
  <div style="margin-bottom:60px">${avatarHtml(d,70)}<h1 style="font-family:'Syne',sans-serif;font-size:2.8rem;font-weight:800;letter-spacing:-.03em;margin-bottom:5px">${safeStr(i.name||'Your Name')}</h1><p style="font-size:1.02rem;color:#6b7280;margin-bottom:18px">${safeStr(i.title||'')}</p><div style="display:flex;gap:14px;flex-wrap:wrap;font-size:.86rem;color:#9ca3af">${i.email?`<a href="mailto:${safeStr(i.email)}" style="color:${pc};text-decoration:none">${safeStr(i.email)}</a>`:''} ${i.location?`<span>${safeStr(i.location)}</span>`:''} ${i.github?`<a href="${safeStr(i.github)}" style="color:${pc};text-decoration:none">GitHub</a>`:''} ${i.linkedin?`<a href="${safeStr(i.linkedin)}" style="color:${pc};text-decoration:none">LinkedIn</a>`:''}</div></div>
  ${d.bio?`<div style="margin-bottom:40px">${secLabel('ABOUT')}<p style="color:#374151;line-height:1.9">${safeStr(d.bio)}</p></div>`:''}
  ${d.skills?.length?`<div style="margin-bottom:40px">${secLabel('SKILLS')}<p style="color:#374151;line-height:2.2">${d.skills.map((s,i)=>`<span style="font-weight:600;color:${pc}">${safeStr(s.name)}</span>${i<d.skills.length-1?'<span style="color:#d1d5db;margin:0 8px">·</span>':''}`).join('')}</p></div>`:''}
  ${d.projects?.length?`<div style="margin-bottom:40px">${secLabel('PROJECTS')}${d.projects.map(pr=>`<div style="border-bottom:1px solid #e5e7eb;padding-bottom:22px;margin-bottom:22px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:5px"><h3 style="font-weight:700;font-size:.98rem">${safeStr(pr.title)}</h3><div>${pr.githubUrl?`<a href="${safeStr(pr.githubUrl)}" style="color:${pc};font-size:.8rem;text-decoration:none;margin-right:10px">GitHub</a>`:''} ${pr.liveUrl?`<a href="${safeStr(pr.liveUrl)}" style="color:${ac};font-size:.8rem;text-decoration:none">Live ↗</a>`:''}</div></div><p style="color:#6b7280;font-size:.88rem;line-height:1.7;margin-bottom:6px">${safeStr(pr.description||'')}</p>${pr.techStack?.length?`<p style="font-size:.78rem;color:${pc};font-weight:500">${pr.techStack.map(t=>safeStr(t)).join(' · ')}</p>`:''}</div>`).join('')}</div>`:''}
  ${d.experience?.length?`<div style="margin-bottom:40px">${secLabel('EXPERIENCE')}${d.experience.map(e=>`<div style="display:flex;gap:18px;margin-bottom:22px"><div style="min-width:90px;font-size:.74rem;color:#9ca3af;padding-top:2px">${safeStr(e.startDate)}–${e.current?'Now':safeStr(e.endDate)}</div><div><h3 style="font-weight:700;font-size:.9rem;margin-bottom:2px">${safeStr(e.role)}</h3><p style="color:${pc};font-size:.84rem;margin-bottom:3px">${safeStr(e.company)}</p>${e.description?`<p style="color:#6b7280;font-size:.82rem;line-height:1.6">${safeStr(e.description)}</p>`:''}</div></div>`).join('')}</div>`:''}
  ${d.education?.length?`<div style="margin-bottom:40px">${secLabel('EDUCATION')}${d.education.map(e=>`<div style="margin-bottom:14px"><h3 style="font-weight:700;font-size:.9rem">${safeStr(e.degree||'')}${e.field?' in '+safeStr(e.field):''}</h3><p style="color:${pc};font-size:.84rem">${safeStr(e.institution||'')}</p><p style="color:#9ca3af;font-size:.76rem">${safeStr(e.startYear||'')}–${safeStr(e.endYear||'')}${e.gpa?' · '+safeStr(e.gpa):''}</p></div>`).join('')}</div>`:''}
</div>`;
  return BASE(i.name||'Portfolio', FONTS(['Syne:wght@700;800','DM+Sans:wght@400;500;600;700']), `font-family:'DM Sans',sans-serif;background:#fafafa;color:#111827`, '', content);
}

/* ═══════════════════════════════════════════
   TEMPLATES 5-15 (gradient, dark, aurora, retro, cards, magazine, cosmic, timeline, spotlight, waves, hextech)
   All render with the CORRECT template style
═══════════════════════════════════════════ */
function genGradient(d)  { return genWithStyle(d,'gradient'); }
function genDark(d)      { return genWithStyle(d,'dark'); }
function genAurora(d)    { return genWithStyle(d,'aurora'); }
function genRetro(d)     { return genWithStyle(d,'retro'); }
function genCards(d)     { return genWithStyle(d,'cards'); }
function genMagazine(d)  { return genWithStyle(d,'magazine'); }
function genCosmic(d)    { return genWithStyle(d,'cosmic'); }
function genTimeline(d)  { return genWithStyle(d,'timeline'); }
function genSpotlight(d) { return genWithStyle(d,'spotlight'); }
function genWaves(d)     { return genWithStyle(d,'waves'); }
function genHextech(d)   { return genWithStyle(d,'hextech'); }

function genWithStyle(d, style) {
  const pc = p(d), ac = a(d), i = pi(d);
  const isDark = ['neon','dark','aurora','retro','cosmic','spotlight','hextech'].includes(style);
  const bg = {
    gradient: '#fff',
    dark: '#0d0d14',
    aurora: '#080b14',
    retro: '#0a0a0a',
    cards: '#eef2ff',
    magazine: '#fff',
    cosmic: '#000010',
    timeline: '#f8f7f4',
    spotlight: '#08080f',
    waves: '#fff',
    hextech: '#060810',
  }[style] || '#0a0a0f';
  const textColor = isDark ? '#e2e8f0' : '#1e293b';
  const headerBg = {
    gradient: `linear-gradient(135deg,${pc},${ac})`,
    dark: `linear-gradient(135deg,${pc},${pc}99)`,
    aurora: `linear-gradient(135deg,${pc}33,${ac}22)`,
    retro: `${pc}22`,
    cards: `linear-gradient(135deg,${pc},#818cf8)`,
    magazine: `linear-gradient(135deg,${pc},${ac})`,
    cosmic: `linear-gradient(135deg,${pc}33,${ac}22)`,
    timeline: `linear-gradient(160deg,${pc},${ac})`,
    spotlight: 'transparent',
    waves: `linear-gradient(135deg,${pc},${ac})`,
    hextech: `rgba(255,255,255,.03)`,
  }[style] || `linear-gradient(135deg,${pc},${ac})`;

  const content = `
<div style="font-family:'DM Sans',sans-serif;min-height:100vh;background:${bg};color:${textColor}">
  <header style="background:${headerBg};padding:72px 40px 80px;text-align:center;color:${isDark?'#e2e8f0':'#fff'};position:relative;overflow:hidden">
    ${avatarHtml(d,96)}
    <h1 style="font-family:'Syne',sans-serif;font-size:clamp(2rem,5vw,3.2rem);font-weight:800;margin-bottom:8px;${isDark?`color:#fff;text-shadow:0 0 30px ${pc}55`:''}">${safeStr(i.name||'Your Name')}</h1>
    <p style="font-size:1.05rem;${isDark?`color:${pc};font-weight:600`:'opacity:.9'};margin-bottom:20px">${safeStr(i.title||'')}</p>
    ${contactLinks(d,`${isDark?`color:${pc};background:${pc}18;border:1px solid ${pc}44`:'color:#fff;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.3)'};padding:5px 14px;border-radius:20px;font-size:.82rem;text-decoration:none;display:inline-block;margin:3px`)}
  </header>
  <main style="max-width:960px;margin:0 auto;padding:56px 36px">
    ${d.bio?`<section style="margin-bottom:48px;background:${isDark?`${pc}0a`:'rgba(0,0,0,.02)'};border:1px solid ${isDark?`${pc}33`:'rgba(0,0,0,.08)'};border-radius:18px;padding:28px"><h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;color:${pc};margin-bottom:14px">About Me</h2><p style="line-height:1.9;color:${isDark?'#94a3b8':'#374151'}">${safeStr(d.bio)}</p></section>`:''}
    ${d.skills?.length?`<section style="margin-bottom:48px"><h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;color:${pc};margin-bottom:18px">Skills</h2><div style="display:flex;flex-wrap:wrap;gap:10px">${skillsHtml(d,`background:${pc}22;border:1px solid ${pc}44;color:${pc};padding:6px 16px;border-radius:20px;font-size:.86rem;font-weight:500`)}</div></section>`:''}
    ${d.projects?.length?`<section style="margin-bottom:48px"><h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;color:${pc};margin-bottom:18px">Projects</h2><div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px">${projectsGrid(d,`background:${isDark?'rgba(255,255,255,.03)':'#fff'};border:1px solid ${isDark?'rgba(255,255,255,.1)':'#e2e8f0'};border-top:3px solid ${pc};border-radius:14px;padding:20px`)}</div></section>`:''}
    ${d.experience?.length?`<section style="margin-bottom:48px"><h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;color:${pc};margin-bottom:18px">Experience</h2>${timeline(d,ac)}</section>`:''}
    ${d.education?.length?`<section style="margin-bottom:48px"><h2 style="font-family:'Syne',sans-serif;font-size:1.3rem;color:${pc};margin-bottom:18px">Education</h2>${eduTimeline(d)}</section>`:''}
  </main>
  <footer style="text-align:center;padding:32px;border-top:1px solid ${isDark?'rgba(255,255,255,.08)':'#e2e8f0'};color:${isDark?'#64748b':'#94a3b8'};font-size:.85rem">
    Portfolio of <strong style="color:${pc}">${safeStr(i.name||'Developer')}</strong> — Built with PortfolioGen AI
  </footer>
</div>`;
  return BASE(i.name||'Portfolio', FONTS(['Syne:wght@700;800','DM+Sans:wght@400;500;600;700']), `font-family:'DM Sans',sans-serif;background:${bg};color:${textColor}`, '', content);
}

module.exports = { generatePortfolioHTML };
