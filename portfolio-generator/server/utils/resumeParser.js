// Server-side resume parser — mirrors client v8 logic
const TECH = ['JavaScript','TypeScript','Python','Java','C++','C#','Go','Ruby','PHP','React','Vue','Angular','Next.js','Bootstrap','Tailwind','Redux','Node.js','Express','Django','Flask','FastAPI','MongoDB','PostgreSQL','MySQL','Redis','Firebase','Docker','Kubernetes','AWS','GCP','Azure','Git','GitHub','Figma','TensorFlow','PyTorch','Pandas','NumPy','React Native','Flutter','GraphQL','REST','Linux','Tailwind CSS','Socket.io','HTML','CSS','JavaScript','TypeScript','Keras','OpenCV','CNN'];
const ALL_SECTIONS = {
  name:   ['profile','profile summary','summary','professional summary','career summary','about me','about','career objective','objective'],
  skills: ['skills','technical skills','technologies','tech stack','tools','programming languages','frameworks','key skills','it skills','core competencies','software skills','hard skills','soft skills'],
  projects: ['projects','project','personal projects','academic projects','major projects','project details','project experience','software projects','live projects'],
  experience: ['experience','work experience','professional experience','employment','employment history','career'],
  internship: ['internships','internship','internship experience','industrial training','industrial internship','in-plant training','training','practical training','industry experience'],
  education: ['education','educational qualification','academic background','academic details','qualification','qualifications','academic credentials','educational background'],
  certifications: ['certifications','certification','certificates','certificate','courses','online courses','achievements','awards','licenses'],
};

function normalize(raw) {
  return raw.replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/\f/g,'\n')
    .replace(/[^\x09\x0A\x20-\x7E\u00C0-\u024F•–—]/g,' ')
    .replace(/[ \t]{3,}/g,'  ').replace(/\n{4,}/g,'\n\n\n');
}

function extractAllSections(text) {
  const lines = text.split('\n');
  const sections = {};
  let currentCategory = null;
  const headingMap = {};
  for (const [cat, labels] of Object.entries(ALL_SECTIONS))
    for (const label of labels) headingMap[label.toLowerCase().trim()] = cat;

  for (const line of lines) {
    const lower = line.trim().toLowerCase().replace(/[:–\-]+$/,'').trim();
    const cat = headingMap[lower];
    if (cat) { currentCategory = cat; if (!sections[cat]) sections[cat]=[]; continue; }
    if (currentCategory) { if (!sections[currentCategory]) sections[currentCategory]=[]; sections[currentCategory].push(line); }
  }
  const result = {};
  for (const [cat,ls] of Object.entries(sections)) result[cat] = ls.join('\n');
  return result;
}

function parseResumeText(text) {
  if (!text || text.trim().length < 30) return null;
  const norm = normalize(text);
  const lines = norm.split('\n').map(l=>l.trim()).filter(Boolean);
  const sections = extractAllSections(norm);
  const emailM = norm.match(/[\w.+\-]+@[\w.\-]+\.[a-zA-Z]{2,10}/);
  const phoneM = norm.match(/(?:\+91[\s.\-]?)?[6-9]\d{9}/);
  const linkedinM = norm.match(/linkedin\.com\/in\/([a-zA-Z0-9_\-%.]+)/i);
  const githubM = norm.match(/github\.com\/([a-zA-Z0-9_\-]+)(?=[\/\s,;\n]|$)/i);

  let name = '';
  for (const line of lines.slice(0,15)) {
    if (line.length < 3 || line.length > 50 || /[@:|#\/\\\d]/.test(line)) continue;
    if (/resume|cv\b|portfolio|profile|biodata/i.test(line)) continue;
    if (/college|university|institute|pvt|ltd|technologies/i.test(line)) continue;
    if (/^[A-Z][A-Z\s.']+$/.test(line) && line.split(' ').length <= 5) {
      name = line.split(' ').map(w=>w.charAt(0)+w.slice(1).toLowerCase()).join(' ').trim(); break;
    }
    if (/^[A-Z][a-zA-Z]+([ .][A-Za-z]+){0,4}$/.test(line)) { name = line.trim(); break; }
  }

  const ROLE_KW = /engineer|developer|designer|analyst|student|specialist|programmer|mern|full.?stack|front.?end|intern/i;
  let title = '';
  for (const line of lines.slice(0,25)) {
    if (line === name) continue;
    if (ROLE_KW.test(line) && line.length < 100 && !line.includes('@')) { title = line.trim(); break; }
  }

  // Skills
  const found = new Set();
  const skillsSec = sections.skills || '';
  if (skillsSec) {
    skillsSec.replace(/[|•·●►▪◦◆]/g,'\n').split(/[\n,;:]+/).map(w=>w.replace(/^[-*\s►]+/,'').trim()).filter(w=>w.length>0&&w.length<55).forEach(word=>{
      const m = TECH.find(t=>t.toLowerCase()===word.toLowerCase());
      if (m) found.add(m);
    });
  }
  for (const skill of TECH) {
    if (found.has(skill)) continue;
    const esc = skill.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    if (new RegExp(`(?:^|[\\s,;|(•\\[►])${esc}(?:[\\s,;|)\\]•\\n.:]|$)`,'mi').test(norm)) found.add(skill);
  }

  // Certifications
  const certResults = [];
  const certSec = sections.certifications || '';
  if (certSec.trim()) {
    const certLines = certSec.split('\n').map(l=>l.trim()).filter(Boolean);
    let cur = null;
    for (const line of certLines) {
      const clean = line.replace(/^\d+[.)]\s*/,'').replace(/^[•*\-►]\s*/,'').trim();
      if (!clean || clean.length < 3) continue;
      if (/^[\d.]+\s*%$/.test(clean)) { if (cur) cur.date=clean; continue; }
      const issuerM = clean.match(/^(.+?)\s*(?:–|—|-)\s*([A-Za-z][A-Za-z\s.&]{2,50})$/);
      const dateM   = clean.match(/(?:elite\s*\d+%|\d+%|\d{4})/i);
      let certName  = clean; let issuer = ''; let date = dateM?.[0]||'';
      if (issuerM) { certName=issuerM[1].replace(/[-–,]\s*$/,'').trim(); issuer=issuerM[2].trim(); }
      if (/^\d+[.)]\s*/.test(line) || /^[•*\-►]\s*/.test(line) || !cur) {
        if (cur && cur.name.length>2) certResults.push(cur);
        cur = { name:certName.slice(0,100), issuer:issuer.slice(0,60), date:date.slice(0,30), url:'' };
      } else if (cur && clean.length<50) { cur.name=(cur.name+' '+clean).slice(0,100); }
    }
    if (cur && cur.name.length>2) certResults.push(cur);
  }

  return {
    personalInfo: { name:name.slice(0,60), title:title.slice(0,100), email:emailM?.[0]||'', phone:phoneM?.[0]?.replace(/\s/g,'')||'', location:'', linkedin:linkedinM?`https://linkedin.com/in/${linkedinM[1]}`:'', github:githubM?`https://github.com/${githubM[1]}`:'', website:'', avatar:'' },
    bio: (sections.name||'').replace(/\n+/g,' ').replace(/\s+/g,' ').trim().slice(0,600),
    skills: Array.from(found).slice(0,32).map(name=>({name,level:75,category:'Other'})),
    certifications: certResults.slice(0,12),
    education: [], projects: [], experience: [],
  };
}

module.exports = { parseResumeText };
