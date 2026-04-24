/**
 * PortfolioGen AI — Resume Parser v10 FINAL
 * Uses Claude AI API with a clean, direct prompt approach.
 * Handles both structured and single-line PDF extractions.
 */

// ─── AI Parser using Claude API ─────────────────────────────────────────────
export async function parseResumeTextAI(rawText) {
  if (!rawText || rawText.trim().length < 20) return null;

  // Clean the text first - inject spaces/newlines at known boundaries
  const cleanedText = cleanRawText(rawText);

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: buildPrompt(cleanedText)
        }]
      })
    });

    if (!response.ok) throw new Error(`API ${response.status}`);
    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    // Extract JSON
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON returned');
    const json = JSON.parse(match[0]);
    return mapToPortfolio(json);
  } catch (err) {
    console.warn('AI parse failed:', err.message, '— using fallback');
    return fallbackParse(cleanedText);
  }
}

// Sync version (fallback only, for non-async callers)
export function parseResumeText(rawText) {
  if (!rawText || rawText.trim().length < 20) return null;
  return fallbackParse(cleanRawText(rawText));
}

// ─── Clean raw PDF text ──────────────────────────────────────────────────────
function cleanRawText(raw) {
  let t = raw
    .replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/\f/g,' ')
    .replace(/\u2013/g,'–').replace(/\u2014/g,'—').replace(/\u2022/g,'•')
    .replace(/\u2019/g,"'").replace(/\u201c/g,'"').replace(/\u201d/g,'"')
    .replace(/[^\x09\x0A\x20-\x7E\u00C0-\u024F•–—]/g,' ');

  // If the text is basically one long line (common in 2-col PDFs)
  const lineCount = (t.match(/\n/g)||[]).length;
  const charCount = t.length;
  if (lineCount < charCount / 200) {
    // Very few newlines — inject them
    t = injectNewlines(t);
  }

  return t.replace(/\n{3,}/g,'\n\n').trim();
}

function injectNewlines(t) {
  // Section headings — inject \n before and after
  const HEADS = [
    'PROFILE SUMMARY','PROFESSIONAL SUMMARY','CAREER OBJECTIVE',
    'WORK EXPERIENCE','EMPLOYMENT HISTORY',
    'INTERNSHIP EXPERIENCE','INDUSTRIAL TRAINING',
    'TECHNICAL SKILLS','PROGRAMMING LANGUAGES','CORE COMPETENCIES',
    'EDUCATIONAL QUALIFICATION','ACADEMIC BACKGROUND',
    'EDUCATION','CONTACT','SKILLS','CERTIFICATIONS','PROJECTS',
    'INTERNSHIPS','EXPERIENCE','ACHIEVEMENTS','AWARDS','SUMMARY',
    'PROFILE','OBJECTIVE','ABOUT ME','ABOUT','DECLARATION',
  ];
  // Sort longest first to prevent partial matches
  HEADS.sort((a,b) => b.length - a.length);
  for (const h of HEADS) {
    t = t.split(h).join('\n' + h + '\n');
  }

  // Email
  t = t.replace(/([\w.+\-]+@[\w.\-]+\.[a-zA-Z]{2,10})/g, '\n$1\n');
  // Phone
  t = t.replace(/(?<!\d)([6-9]\d{9})(?!\d)/g, '\n$1\n');
  // Technology labels
  t = t.replace(/Technology Used:/gi, '\nTechnology Used:');
  t = t.replace(/Technologies Used:/gi, '\nTechnologies Used:');
  t = t.replace(/Github\s*link:|Githublink:/gi, '\nGithub: ');
  t = t.replace(/Github link:/gi, '\nGithub: ');
  // Numbered items
  t = t.replace(/(\d+\.[A-Z][a-zA-Z])/g, '\n$1');
  // URLs
  t = t.replace(/(https?:\/\/[^\s\n,]+)/g, '\n$1\n');
  // Company -- Role patterns
  t = t.replace(/([A-Z][a-zA-Z\s,\.]{3,30})(--)(MERN|Full\s*Stack|Frontend|Backend|ARTIFICIAL|Software|Web|Mobile|AI)/g,
    '\n$1$2$3\n');

  return t;
}

// ─── AI Prompt ────────────────────────────────────────────────────────────────
function buildPrompt(text) {
  return `You are a resume parser. Extract ALL information from the resume below and return ONLY valid JSON.

Required JSON structure:
{
  "name": "",
  "email": "",
  "phone": "",
  "location": "",
  "linkedin": "",
  "github": "",
  "website": "",
  "title": "",
  "summary": "",
  "skills": ["skill1", "skill2"],
  "education": [{"degree":"","field":"","institution":"","startYear":"","endYear":"","gpa":""}],
  "internships": [{"role":"","company":"","startDate":"","endDate":"","description":""}],
  "experience": [{"role":"","company":"","startDate":"","endDate":"","description":""}],
  "projects": [{"title":"","description":"","techStack":[""],"githubUrl":"","liveUrl":""}],
  "certifications": [{"name":"","issuer":"","date":""}]
}

CRITICAL RULES:
1. name = person's full name (look for ALL-CAPS name at top, e.g. "SUSMITHA G" → "Susmitha G")
2. title = job role (e.g. "MERN STACK DEVELOPER")
3. summary = profile summary / career objective paragraph
4. skills = ALL technical skills, languages, frameworks mentioned
5. education = ALL degrees including HSC, SSLC, 10th, 12th — each as separate entry
6. internships = ALL entries from INTERNSHIPS section — these are different from experience
7. projects = ALL entries from PROJECTS section only
8. certifications = ALL numbered/bulleted certificate entries (NPTEL, Infosys, ZOHO, etc.)
9. If a section heading appears but content seems mixed, still extract what you can
10. Return ONLY the JSON — no explanation, no markdown, no backticks

Resume Text:
"""
${text.slice(0, 9000)}
"""`;
}

// ─── Map AI output → portfolio schema ────────────────────────────────────────
function mapToPortfolio(ai) {
  const pi = {
    name:     clean(ai.name),
    title:    clean(ai.title),
    email:    clean(ai.email),
    phone:    clean(ai.phone),
    location: clean(ai.location),
    linkedin: toURL(ai.linkedin, 'linkedin.com/in/'),
    github:   toURL(ai.github,   'github.com/'),
    website:  clean(ai.website),
    avatar:   '',
  };

  const skills = (ai.skills || [])
    .map(s => typeof s === 'string' ? s.trim() : (s.name||'').trim())
    .filter(Boolean)
    .map(name => ({ name, level: 75, category: getCat(name) }));

  const education = (ai.education || []).map(e => ({
    degree:      clean(e.degree),
    field:       clean(e.field),
    institution: clean(e.institution),
    startYear:   String(e.startYear||''),
    endYear:     String(e.endYear||''),
    gpa:         clean(e.gpa),
  })).filter(e => e.degree || e.institution);

  // Merge experience + internships, keep isIntern flag
  const experience = [
    ...(ai.experience  || []).map(e => toJob(e, false)),
    ...(ai.internships || []).map(e => toJob(e, true)),
  ].filter(e => e.role || e.company);

  const projects = (ai.projects || [])
    .filter(p => p && p.title)
    .map(p => ({
      title:       clean(p.title),
      description: clean(p.description),
      techStack:   Array.isArray(p.techStack) ? p.techStack.filter(Boolean)
                 : typeof p.techStack === 'string' ? p.techStack.split(',').map(s=>s.trim()).filter(Boolean)
                 : [],
      githubUrl: clean(p.githubUrl || p.github || p.githubLink || ''),
      liveUrl:   clean(p.liveUrl   || p.live   || p.url || ''),
      featured: false,
    }));

  const certifications = (ai.certifications || [])
    .map(c => typeof c === 'string'
      ? { name: c.trim(), issuer: '', date: '', url: '' }
      : { name: clean(c.name||c.title||''), issuer: clean(c.issuer||c.provider||''), date: clean(c.date||c.year||''), url: '' }
    ).filter(c => c.name);

  return { personalInfo: pi, bio: clean(ai.summary), skills, education, experience, projects, certifications };
}

function toJob(e, isIntern) {
  return {
    role:        clean(e.role || e.position || e.title || (isIntern ? 'Intern' : 'Developer')),
    company:     clean(e.company || e.organization || e.employer || ''),
    startDate:   clean(e.startDate || e.start || ''),
    endDate:     clean(e.endDate   || e.end   || ''),
    current:     !!(e.current || /present|now|current/i.test(e.endDate||'')),
    description: clean(e.description || e.responsibilities || ''),
  };
}

function clean(v) { return typeof v === 'string' ? v.trim() : ''; }
function toURL(v, domain) {
  if (!v || typeof v !== 'string') return '';
  v = v.trim();
  if (v.startsWith('http')) return v;
  if (v.includes(domain)) return 'https://' + v;
  return '';
}

// ─── Category helper ─────────────────────────────────────────────────────────
function getCat(s) {
  const cats = {
    Frontend:  ['React','ReactJS','Vue','Angular','Next.js','HTML','HTML5','CSS','CSS3','Tailwind','Tailwind CSS','Bootstrap','Redux','TypeScript','JavaScript','SASS','SCSS','Webpack','Vite','Material UI','Chakra UI','Formspree'],
    Backend:   ['Node.js','NodeJS','Express','Django','Flask','FastAPI','Spring','Spring Boot','Laravel','NestJS','.NET','PHP','Go','Python','Java','Kotlin','Rust'],
    Database:  ['MongoDB','PostgreSQL','MySQL','SQLite','Redis','Firebase','Supabase','DynamoDB'],
    DevOps:    ['Docker','Kubernetes','AWS','GCP','Azure','Jenkins','Git','GitHub','GitLab','Linux','Nginx','Vercel','Netlify'],
    'AI/ML':   ['TensorFlow','PyTorch','scikit-learn','Pandas','NumPy','Keras','OpenCV','CNN','Machine Learning','Deep Learning','NLTK','spaCy'],
    Mobile:    ['React Native','Flutter','Android','iOS','Swift'],
    Design:    ['Figma','Photoshop','Illustrator'],
    Tools:     ['Postman','VS Code','Selenium','Jest','Cypress','Power BI','Tableau','Streamlit'],
  };
  for (const [cat, list] of Object.entries(cats))
    if (list.some(i => i.toLowerCase() === s.toLowerCase())) return cat;
  return 'Other';
}

// ─── Fallback rule-based parser ────────────────────────────────────────────
const TECH_LIST = [
  'JavaScript','TypeScript','Python','Java','C++','C#','Go','Ruby','PHP',
  'HTML','CSS','React','ReactJS','Vue','Angular','Next.js','Bootstrap',
  'Tailwind','Tailwind CSS','Redux','Node.js','NodeJS','Express','Django',
  'Flask','FastAPI','Spring','Spring Boot','MongoDB','PostgreSQL','MySQL',
  'Redis','Firebase','Docker','Kubernetes','AWS','GCP','Azure','Git',
  'GitHub','Figma','TensorFlow','PyTorch','Pandas','NumPy','React Native',
  'Flutter','GraphQL','REST','Linux','Vercel','Netlify','OpenCV','Keras',
  'CNN','Machine Learning','Deep Learning','Formspree','C Language',
];

const SMAP = {
  bio:       ['PROFILE SUMMARY','PROFESSIONAL SUMMARY','CAREER OBJECTIVE','OBJECTIVE','ABOUT ME','SUMMARY','PROFILE','ABOUT'],
  skills:    ['SKILLS','TECHNICAL SKILLS','TECHNOLOGIES','TECH STACK','PROGRAMMING LANGUAGES','FRAMEWORKS','KEY SKILLS','CORE COMPETENCIES'],
  projects:  ['PROJECTS','PROJECT','MAJOR PROJECTS','ACADEMIC PROJECTS','PERSONAL PROJECTS','PROJECT DETAILS'],
  internship:['INTERNSHIPS','INTERNSHIP','INDUSTRIAL TRAINING','IN-PLANT TRAINING','TRAINING','INDUSTRY EXPERIENCE'],
  experience:['EXPERIENCE','WORK EXPERIENCE','PROFESSIONAL EXPERIENCE','EMPLOYMENT'],
  education: ['EDUCATION','EDUCATIONAL QUALIFICATION','QUALIFICATION','QUALIFICATIONS','ACADEMICS'],
  certifications:['CERTIFICATIONS','CERTIFICATION','CERTIFICATES','CERTIFICATE','COURSES','ACHIEVEMENTS','AWARDS'],
};

function fallbackParse(text) {
  const lines = text.split('\n').map(l=>l.trim()).filter(Boolean);

  // Build sections
  const lookup = {};
  for (const [cat, heads] of Object.entries(SMAP))
    for (const h of heads) lookup[h] = cat;

  const sec = {};
  let cur = null;
  for (const line of lines) {
    const up = line.toUpperCase().replace(/[:–\-]+$/,'').trim();
    const cat = lookup[up];
    if (cat) { cur=cat; if (!sec[cat]) sec[cat]=[]; continue; }
    if (cur) { if (!sec[cur]) sec[cur]=[]; sec[cur].push(line); }
  }
  const S = {};
  for (const [k,v] of Object.entries(sec)) S[k]=v.join('\n');

  // Personal info
  const eM = text.match(/[\w.+\-]+@[\w.\-]+\.[a-zA-Z]{2,10}/);
  const phM= text.match(/(?:\+91[\s.\-]?)?[6-9]\d{9}/);
  const liM= text.match(/linkedin\.com\/in\/([a-zA-Z0-9_\-%.]+)/i);
  const ghM= text.match(/github\.com\/([a-zA-Z0-9_\-]+)(?=[\/\s,;\n]|$)/i);
  const wsM= text.match(/https?:\/\/(?!linkedin|github)[\w.\-\/]+\.[a-z]{2,6}/i);
  const CITIES=/\b(Coimbatore|Chennai|Bangalore|Bengaluru|Mumbai|Pune|Hyderabad|Delhi|Erode|Trichy|Salem|Madurai|Tirunelveli|Vellore|Kochi|Kolkata|Dindigul|Tirupur|Karur)\b/i;

  let name='';
  for (const line of lines.slice(0,20)) {
    if (line.length<3||line.length>52) continue;
    if (/[@:|#\/\\\d]/.test(line)) continue;
    if (/resume|cv\b|portfolio|college|university|pvt|ltd|technologies|skills|education|projects|internship|certification|contact|summary|objective|mern|stack|developer|engineer/i.test(line)) continue;
    if (/^[A-Z][A-Z\s.']+$/.test(line)&&line.split(' ').length<=5) { name=line.split(' ').map(w=>w[0]+w.slice(1).toLowerCase()).join(' '); break; }
    if (/^[A-Z][a-zA-Z]+([ .][A-Za-z]+){0,4}$/.test(line)) { name=line.trim(); break; }
  }

  const ROLE=/engineer|developer|designer|analyst|student|specialist|programmer|mern|full.?stack|front.?end|intern|coordinator/i;
  let title='';
  for (const line of lines.slice(0,25)) {
    if (line===name) continue;
    if (ROLE.test(line)&&line.length<100&&!line.includes('@')&&!/^[•*\-►\d]/.test(line)) { title=line.trim(); break; }
  }

  const cm=text.match(CITIES);

  // Skills
  const found=new Set();
  if (S.skills) {
    S.skills.replace(/[|•·●►▪◦◆]/g,'\n').split(/[\n,;:]+/).map(w=>w.replace(/^[-*\s►▪\d.]+/,'').trim()).filter(w=>w.length>0&&w.length<55).forEach(word=>{
      const m=TECH_LIST.find(t=>t.toLowerCase()===word.toLowerCase()||t.toLowerCase().replace(/\.js$/,'').replace(/\s/g,'')=== word.toLowerCase().replace(/\.js$/,'').replace(/\s/g,''));
      if (m) found.add(m);
    });
  }
  for (const skill of TECH_LIST) {
    if (found.has(skill)) continue;
    const esc=skill.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    if (new RegExp(`(?:^|[\\s,;|(•\\[►])${esc}(?:[\\s,;|)\\]•\\n.:]|$)`,'mi').test(text)) found.add(skill);
  }
  const skills=Array.from(found).slice(0,32).map(n=>({name:n,level:75,category:getCat(n)}));

  // Education
  const DEG=/\b(B\.?E|B\.?Tech|B\.?Sc|M\.?Tech|M\.?Sc|Ph\.?D|HSC|SSLC|SSC|PUC|Plus\s*Two|10th|12th|Diploma|Bachelor|Master)[a-z.]*(?:\s*[-–in:]+\s*([A-Za-z\s&.\/()]{2,55}))?/gi;
  const edu=[];
  const eduText=S.education||'';
  let dm;
  while((dm=DEG.exec(eduText))!==null){
    const ctx=eduText.slice(dm.index,dm.index+300);
    const ym=ctx.match(/(\d{4})\s*[-–—to\/]+\s*(\d{4}|[Pp]resent)/);
    const pm=ctx.match(/([\d]{2,3}(?:\.\d+)?)\s*%/);
    const INST=/university|college|institute|school|ssm|government|govt|prnp|vidhya|technology|engineering/i;
    const lines2=ctx.split('\n').map(l=>l.trim()).filter(Boolean);
    const inst=lines2.find(l=>INST.test(l)&&l.length<130)||'';
    edu.push({degree:dm[1]||'',field:(dm[2]||'').trim().slice(0,65),institution:inst.slice(0,110),startYear:ym?ym[1]:'',endYear:ym?ym[2]||'':(pm?'':''),gpa:pm?pm[1]+'%':''});
  }

  // Certifications from full text
  const certs=[];
  const CERT_KW=/NPTEL|Infosys|Springboard|Coursera|Udemy|Google|AWS|Microsoft|HackerRank|freeCodeCamp|Meta|IBM|ZOHO|Codetandra|Oracle|LinkedIn|Cisco|edX/i;
  const certRe=/(?:^|\n)(\d+\.[A-Z][^\n]{5,100})/gm;
  let cm2;
  while((cm2=certRe.exec(text))!==null){
    const raw2=cm2[1].replace(/^\d+\.\s*/,'').trim();
    if(CERT_KW.test(raw2)||/certificate|certification|course|training|award/i.test(raw2))
      certs.push({name:raw2.slice(0,100),issuer:'',date:'',url:''});
  }

  // Projects
  const projects=[];
  const pSec=S.projects||'';
  const pChunks=pSec.split(/\n{2,}/);
  for (const chunk of pChunks){
    if(chunk.trim().length<10) continue;
    const cl=chunk.split('\n').map(l=>l.trim()).filter(l=>l.length>0);
    if(!cl.length) continue;
    const raw2=cl[0].replace(/^\s*\d+[.)]\s*/,'').replace(/^\s*[•*\-►◆]\s*/,'').replace(/\s*[-–:|]+\s*$/,'').trim();
    if(!raw2||raw2.length<2||raw2.length>100||raw2.split(' ').length>12) continue;
    if(/^(?:tech|stack|built|tools|github|http)\s*[:–\-]?$/i.test(raw2)) continue;
    const techM=chunk.match(/(?:tech(?:nologies|nology)?(?:\s*used)?|stack|built\s+with)\s*[:\-]\s*([^\n]{3,120})/i);
    const techFound=[];
    if(techM) techM[1].split(/[,\/+|]+/).map(t=>t.trim()).forEach(t=>{
      const m=TECH_LIST.find(k=>k.toLowerCase()===t.toLowerCase());
      if(m&&!techFound.includes(m)) techFound.push(m);
    });
    const ghM2=chunk.match(/(?:https?:\/\/)?github\.com\/([\w\-.]+\/[\w\-.]+)/i);
    const liveM=chunk.match(/https?:\/\/(?!github|linkedin|mailto)[\w.\-\/]+\.[a-z]{2,6}/i);
    const descLines=cl.slice(1).filter(l=>l.length>10&&!/^https?:\/\//i.test(l)&&!/^(?:tech|stack|built|tools?|frameworks?|technologies)\s*[:–\-]/i.test(l)&&!/^github/i.test(l));
    const description=descLines.slice(0,4).join(' ').replace(/^[•*\-►]\s*/gm,'').replace(/\s+/g,' ').trim().slice(0,350);
    if(raw2&&(description.length>0||techFound.length>0))
      projects.push({title:raw2.slice(0,90),description:description||`${raw2} project.`,techStack:techFound.slice(0,7),githubUrl:ghM2?(ghM2[0].startsWith('http')?ghM2[0]:`https://github.com/${ghM2[1]}`):'',liveUrl:liveM?liveM[0]:'',featured:false});
  }

  // Experience + internships
  const DATE_R=/\d{4}\s*[-–—to]+\s*(?:\d{4}|Present|Current|Now)/i;
  const ROLE_KW=/engineer|developer|intern(?:ship)?|manager|analyst|designer|lead|programmer/i;

  function parseJobs(sec2, isIntern){
    const results=[];
    if(!sec2.trim()) return results;
    for(const chunk of sec2.split(/\n{2,}/)){
      if(chunk.trim().length<12) continue;
      const cl=chunk.split('\n').map(l=>l.trim()).filter(l=>l.length>0);
      if(!cl.length) continue;
      const dashM=cl[0]?.match(/^(.+?)[-–—]{1,2}(.+)$/);
      let role='',company='';
      if(dashM){company=dashM[1].trim().replace(/,\s*$/,'');role=dashM[2].trim();}
      else{
        for(let i=0;i<Math.min(4,cl.length);i++){
          const l=cl[i];
          if(!role&&(ROLE_KW.test(l)||isIntern)&&l.length<120){role=l.replace(/^[-•*►]\s*/,'').trim();continue;}
          if(!company&&l.length>2&&l.length<110&&l!==role&&!/^[•*\-►\d]/.test(l))company=l.replace(/^[-•*►]\s*/,'').trim();
        }
        if(!role&&!company){company=cl[0]?.replace(/^[-•*►]\s*/,'').trim()||'';role=isIntern?'Intern':'Developer';}
      }
      if(!role&&!company) continue;
      const descLines=cl.filter(l=>l!==role&&l!==company&&l.length>10&&!DATE_R.test(l)&&l!==cl[0]);
      const description=descLines.slice(0,5).join(' ').replace(/^[•*\-►]\s*/gm,'').replace(/\s+/g,' ').trim().slice(0,400);
      results.push({company:company||'Company',role:role||(isIntern?'Intern':'Developer'),startDate:'',endDate:'',current:false,description});
    }
    return results;
  }

  const experience=[...parseJobs(S.experience||'',false),...parseJobs(S.internship||'',true)];

  return {
    personalInfo:{name:name.slice(0,60),title:title.slice(0,100),email:eM?.[0]||'',phone:phM?.[0]?.replace(/\s/g,'')||'',location:(cm?.[0]||'').slice(0,80),linkedin:liM?`https://linkedin.com/in/${liM[1]}`:'',github:ghM?`https://github.com/${ghM[1]}`:'',website:wsM?.[0]||'',avatar:''},
    bio:(S.bio||'').replace(/\n+/g,' ').replace(/\s+/g,' ').trim().slice(0,600),
    skills,education:edu,experience,projects,certifications:certs,
  };
}

export function getParseStats(parsed) {
  if (!parsed) return '';
  return [
    `${Object.values(parsed.personalInfo||{}).filter(Boolean).length} fields`,
    `${parsed.skills?.length||0} skills`,
    `${parsed.experience?.length||0} jobs`,
    `${parsed.education?.length||0} degrees`,
    `${parsed.projects?.length||0} projects`,
    `${parsed.certifications?.length||0} certs`,
  ].join(' · ');
}
