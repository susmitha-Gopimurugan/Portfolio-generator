import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './HelpPage.css';

/* ── All FAQ knowledge base ── */
const KB = [
  { q:'how to upload photo|add photo|profile picture|change photo|my photo', a:`**To upload your profile photo:**\n\n1. Go to **Builder** → Step 2 (Personal Info)\n2. Look for the **"Profile Photo"** section at the top\n3. Click the **"Browse Photo"** button\n4. Select any image from your computer (JPG, PNG, WebP)\n5. The photo auto-compresses to 400×400px and saves instantly\n\n💡 Tip: Use a professional headshot with a plain background for best results.` },
  { q:'upload resume|parse resume|auto fill|resume upload|pdf upload|resume not working', a:`**To auto-fill from your resume:**\n\n1. Go to **Builder** → Step 2 (Personal Info)\n2. Look for the **"Auto-fill from Resume"** section\n3. Drag & drop your PDF or click to browse\n4. Wait 2-3 seconds while we extract your data\n5. Review each section — Skills → Projects → Experience → Education\n\n**What gets extracted automatically:**\n- ✅ Name, email, phone, location\n- ✅ LinkedIn & GitHub links\n- ✅ Bio/Summary paragraph\n- ✅ Skills with categories\n- ✅ Work experience with dates\n- ✅ Education with CGPA\n- ✅ Projects with tech stack\n\n⚠️ Use a **text-based PDF** (not a scanned image). If extraction fails, try saving your resume as plain text (.txt) first.` },
  { q:'github import|import from github|github not working|github username|fetch repos', a:`**To import from GitHub:**\n\n1. Go to **Builder** → Step 2 (Personal Info)\n2. Find the **"Import from GitHub"** box\n3. Enter just your username (e.g. \`torvalds\`) — no URL needed\n4. Click **"Import"** and wait 2 seconds\n5. Your name, avatar, bio, and location auto-fill\n\n**To import GitHub projects:**\n- Go to Step 5 (Projects)\n- Enter username → click "Fetch Repos"\n- Click "+ Add" next to any repo\n\n⚠️ If you see "rate limit" error, wait 60 seconds and try again. GitHub allows 60 free API calls per hour.` },
  { q:'generate bio|ai bio|about me|bio not showing|bio too short|bio generator', a:`**To generate an AI bio:**\n\n1. Go to **Builder** → Step 3 (Bio)\n2. Fill in your Name and Title first (Step 2)\n3. Choose a tone:\n   - 💼 Professional — formal, corporate\n   - 🎨 Creative — expressive, memorable\n   - 😊 Casual — friendly, approachable\n   - ⚙️ Technical — skills-focused\n4. Click **"✨ Generate Bio"** for one version\n5. Or click **"Generate All Tones"** to compare all 4 at once\n6. Click any version card to apply it\n\n💡 The generated bio is 3 full paragraphs (~150 words). You can edit it freely afterward.` },
  { q:'qr code|qr not working|scan qr|qr error|site cant be reached', a:`**Why QR shows "site can't be reached":**\n\nThe QR encodes your localhost URL which only works on YOUR computer — phones can't access localhost.\n\n**Fix: Get a public URL in 60 seconds**\n\n**Option 1 — Netlify Drop (fastest):**\n1. Click **"⬇ Download ZIP"** in Preview\n2. Extract the ZIP file\n3. Go to [app.netlify.com/drop](https://app.netlify.com/drop)\n4. Drag the \`index.html\` file onto the page\n5. Get URL like \`amazing-name.netlify.app\`\n\n**Option 2 — GitHub Pages:**\n1. Create repo named \`yourusername.github.io\`\n2. Upload extracted files\n3. Enable Pages in Settings\n\n**Then:** Open QR Generator → paste the Netlify/GitHub URL → Generate → Scan ✅` },
  { q:'share link|share portfolio|share not working|link not working|cant share', a:`**How sharing works:**\n\nThe Share link saves your portfolio data in your browser's localStorage and creates a local link like \`localhost:3000/p/abc123\`.\n\n**This link only works in the SAME browser** — it cannot be opened on other devices.\n\n**For real sharing with anyone:**\n1. Download your portfolio as ZIP\n2. Deploy to Netlify (drag & drop, 60 seconds)\n3. Share the Netlify URL (e.g. \`yourname.netlify.app\`) with anyone\n4. Works on all devices, no login needed\n\n👉 In the QR modal, there's a "How to Deploy" tab with step-by-step instructions.` },
  { q:'template|change template|which template|best template|template not changing', a:`**How to select and change templates:**\n\n1. Go to **Builder** → Step 1 (Template)\n2. Browse all 15 animated templates\n3. Click any template to select it\n4. Click **"Preview"** button (top-right) to see it live\n\n**Template guide:**\n- 🎨 Modern Pro — corporate job applications\n- 💻 Neon Cyberpunk — developer roles, startups\n- 🪟 Glassmorphism — UI/UX designers\n- 📰 Magazine — creative professionals\n- ✦ Cosmic — maximum visual impact\n- 🖥 Dark Pro — engineering/backend roles\n- 🌿 Minimal — senior professionals\n\n💡 You can change the template colors in **Step 8 (Theme)** to match your brand.` },
  { q:'add experience|work experience|internship|job|employment', a:`**To add work experience / internships:**\n\n1. Go to **Builder** → Step 6 (Experience)\n2. Click **"+ Add Work Experience"**\n3. Fill in:\n   - Company name\n   - Your role/title\n   - Start date (select from calendar)\n   - End date or check "Currently working here"\n   - Description (use bullet points, action verbs)\n4. Click **"💾 Save Experience"**\n\n**Tips for strong experience entries:**\n- Start bullets with action verbs: Developed, Designed, Led, Implemented\n- Quantify impact: "Reduced load time by 40%"\n- Mention technologies used\n- 2-4 bullet points per role is ideal` },
  { q:'add project|projects|project not showing|how to add project|my projects', a:`**To add projects:**\n\n1. Go to **Builder** → Step 5 (Projects)\n2. Two ways to add:\n   - **From GitHub:** Enter username → Fetch Repos → click "+ Add"\n   - **Manual:** Click "+ Add Project Manually"\n3. Fill in title, description, tech stack (press Enter for each)\n4. Add GitHub repo link and live demo URL if available\n5. Click **"💾 Save Project"**\n\n💡 Use the **"🤖 AI Generate"** button to auto-write a project description based on the title and tech stack.` },
  { q:'score|portfolio score|ats score|improve score|low score|100 score', a:`**Portfolio Scoring (0-100):**\n\n| Category | Points |\n|---|---|\n| Completeness | 40 pts |\n| ATS Score | 35 pts |\n| Readability | 25 pts |\n\n**To maximize your score:**\n- ✅ Add name, email, title (+15)\n- ✅ Write a 50+ word bio (+8)\n- ✅ Add 8+ skills (+10)\n- ✅ Add LinkedIn profile (+7)\n- ✅ Add GitHub profile (+5)\n- ✅ Add 2+ projects with descriptions (+15)\n- ✅ Add at least 1 experience (+5)\n- ✅ Add education (+8)\n\n📊 Click the **"📊 Score"** button in Preview to see your detailed breakdown with improvement tips.` },
  { q:'download|zip download|export|download portfolio|how to download', a:`**To download your portfolio:**\n\n1. Go to **Preview** page (click "👁 Preview" button)\n2. Click **"⬇ Download ZIP"** in the top toolbar\n3. A ZIP file downloads with:\n   - \`index.html\` — your complete portfolio website\n   - \`portfolio-data.json\` — your data backup\n   - \`README.md\` — deployment instructions\n\n**To deploy the downloaded portfolio:**\n1. Extract the ZIP\n2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)\n3. Drag \`index.html\` onto the page\n4. Your portfolio is live in 30 seconds! 🎉` },
  { q:'skills|add skill|skill level|skill category|tech skills', a:`**To add and manage skills:**\n\n1. Go to **Builder** → Step 4 (Skills)\n2. Three ways to add skills:\n   - **Type** a skill name → press **Enter**\n   - Click any chip in **"Popular Skills"** section\n   - Click **"🤖 Get AI Skill Suggestions"** for role-based recommendations\n3. Set proficiency level with the slider (10–100%)\n4. Choose a category (Frontend, Backend, etc.)\n\n**Tip:** Add 8+ skills to maximize your ATS score. Include a mix of technical skills (React, Python) and tools (Git, Docker, Figma).` },
  { q:'account|login|signup|register|password|forgot password', a:`**Account & Authentication:**\n\n**Create Account:**\n1. On the login page, click "Create Account"\n2. Enter username, full name, email, password\n3. Password must be at least 6 characters\n4. Your portfolios are saved to MongoDB Atlas\n\n**Sign In:**\n- Use email OR username + password\n\n**Guest Mode:**\n- Click "Continue as Guest" to skip registration\n- Your data saves in browser storage (localStorage)\n- ⚠️ Clearing browser data will delete your work\n- Create an account to save permanently to the cloud\n\n**Note:** There's no "forgot password" yet. If you forget, create a new account.` },
  { q:'theme|color|font|dark mode|customize|appearance', a:`**To customize your portfolio theme:**\n\n1. Go to **Builder** → Step 8 (Theme)\n2. Options:\n   - **Color Presets** — 6 pre-made color combinations\n   - **Custom Colors** — click the color swatch for any color\n   - **Typography** — choose from 6 fonts\n3. See a **live preview** of your name, title, and skills\n4. Changes apply instantly to all templates\n\n**Recommended combinations:**\n- Developer: Indigo + Amber (default)\n- Designer: Cyan + Violet\n- Creative: Rose + Amber\n- Professional: Indigo + Emerald` },
  { q:'mobile|phone|responsive|tablet|mobile view', a:`**Portfolio Mobile Preview:**\n\n1. Go to **Preview** page\n2. Use the device switcher in the toolbar:\n   - 🖥 Desktop (default)\n   - 📱 Tablet (768px)\n   - 📲 Mobile (390px)\n3. All 15 templates are fully mobile-responsive\n\n**Using the Builder on mobile:**\n- A bottom navigation bar appears on phones\n- Tap ☰ Steps to see all 8 steps\n- Tap any step to jump directly to it` },
];

/* ── Answer generator ── */
function getAnswer(question) {
  const q = question.toLowerCase();
  for (const entry of KB) {
    const keywords = entry.q.split('|');
    if (keywords.some(kw => q.includes(kw.trim()))) return entry.a;
  }
  // Fuzzy match
  const words = q.split(/\s+/).filter(w => w.length > 3);
  for (const entry of KB) {
    const keywords = entry.q.split('|');
    if (words.some(w => keywords.some(kw => kw.includes(w)))) return entry.a;
  }
  return null;
}

function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br/>')
    .replace(/^(.*)$/s, '<p>$1</p>');
}

const QUICK = [
  { label:'🖼 How to upload photo',  q:'How do I upload my profile photo?' },
  { label:'📄 Resume auto-fill',     q:'How does resume auto-fill work?' },
  { label:'🐙 GitHub import',        q:'How to import from GitHub?' },
  { label:'🤖 Generate AI bio',      q:'How to generate AI bio?' },
  { label:'📱 QR code fix',          q:'Why does QR code say site can\'t be reached?' },
  { label:'🔗 Share portfolio',      q:'How to share my portfolio publicly?' },
  { label:'📊 Improve score',        q:'How do I improve my portfolio score?' },
  { label:'⬇ Download portfolio',   q:'How do I download my portfolio?' },
  { label:'🎨 Change template',      q:'How to change the template?' },
  { label:'🔐 Account & login',      q:'How does account and login work?' },
];

export default function HelpPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([{
    from:'ai', text:`👋 **Hi! I'm your PortfolioGen AI Assistant.**\n\nI can help you with anything about this portfolio builder. Ask me questions like:\n\n• "How do I upload my photo?"\n• "Why is QR code not working?"\n• "How to import GitHub projects?"\n\nOr click a quick question below to get started!`, time: new Date()
  }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef();
  const inputRef  = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const sendMessage = (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setInput('');
    const userMsg = { from:'user', text:q, time:new Date() };
    setMessages(m => [...m, userMsg]);
    setTyping(true);

    setTimeout(() => {
      const answer = getAnswer(q);
      const aiText = answer || `I don't have a specific answer for that yet, but here are some things I can help with:\n\n• Photo upload, resume parsing, GitHub import\n• AI bio generation, template selection\n• QR code & sharing fixes\n• Portfolio scoring & improvements\n• Skills, projects, experience, education\n\nTry rephrasing your question, or check the **Quick Questions** below!`;
      setMessages(m => [...m, { from:'ai', text:aiText, time:new Date() }]);
      setTyping(false);
    }, 600 + Math.random() * 500);
  };

  const handleKeyDown = (e) => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div className="help-page">
      {/* Header */}
      <div className="help-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/builder')}>← Builder</button>
        <div className="help-title">
          <div className="help-ai-avatar">🤖</div>
          <div>
            <div className="help-title-name">PortfolioGen AI Assistant</div>
            <div className="help-title-sub">
              <span className="help-online-dot"/>
              Online · Answers instantly
            </div>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/preview')}>👁 Preview</button>
      </div>

      <div className="help-body">
        {/* Chat */}
        <div className="help-chat">
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`}>
                {m.from==='ai' && <div className="chat-ai-icon">🤖</div>}
                <div className="chat-bubble">
                  <div className="chat-text" dangerouslySetInnerHTML={{ __html: formatMessage(m.text) }}/>
                  <div className="chat-time">{m.time.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="chat-msg ai">
                <div className="chat-ai-icon">🤖</div>
                <div className="chat-bubble typing">
                  <span/><span/><span/>
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>

          {/* Quick questions */}
          <div className="quick-questions">
            <div className="quick-label">Quick Questions</div>
            <div className="quick-chips">
              {QUICK.map((q) => (
                <button key={q.label} className="quick-chip" onClick={() => sendMessage(q.q)}>{q.label}</button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="chat-input-wrap">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Ask anything about the portfolio builder…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            <button className="chat-send" onClick={() => sendMessage()} disabled={!input.trim() || typing}>
              {typing ? <span className="spinner"/> : '→'}
            </button>
          </div>
        </div>

        {/* Sidebar: how-to guide */}
        <div className="help-sidebar">
          <h3>📚 Step-by-Step Guide</h3>
          {[
            { step:1, title:'Sign Up or Continue as Guest', desc:'Create an account to save to cloud, or use Guest mode for browser-only storage.' },
            { step:2, title:'Choose a Template', desc:'Pick from 15 animated templates. You can change it anytime.' },
            { step:3, title:'Add Personal Info', desc:'Upload your photo from computer, import GitHub profile, or type manually.' },
            { step:4, title:'Upload Resume (Optional)', desc:'Drag your PDF resume to auto-fill all sections instantly.' },
            { step:5, title:'Write or Generate Bio', desc:'Click "Generate Bio" — choose tone and get a 3-paragraph About Me.' },
            { step:6, title:'Add Skills', desc:'Type skills, use suggestions, or get AI recommendations for your role.' },
            { step:7, title:'Add Projects', desc:'Import from GitHub or add manually with tech stack and links.' },
            { step:8, title:'Add Experience & Education', desc:'Select dates from the calendar. Add internships, jobs, degrees.' },
            { step:9, title:'Customize Theme', desc:'Change colors, fonts, and accent colors in Step 8.' },
            { step:10, title:'Preview & Download', desc:'Switch between Desktop/Tablet/Mobile. Download ZIP to deploy.' },
            { step:11, title:'Deploy & Share', desc:'Drag the HTML to Netlify Drop (60 sec). Share the public URL!' },
          ].map(({step,title,desc}) => (
            <div key={step} className="help-step">
              <div className="help-step-num">{step}</div>
              <div>
                <div className="help-step-title">{title}</div>
                <div className="help-step-desc">{desc}</div>
              </div>
            </div>
          ))}
        </div>
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,.07)' }}>
            <h4 style={{ fontFamily:'Outfit,sans-serif', fontSize:'.82rem', fontWeight:700, color:'#1a1f5e', marginBottom:12 }}>🔗 Quick Links</h4>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {[
                ['↗ Netlify Drop', 'https://app.netlify.com/drop'],
                ['↗ GitHub Pages Guide', 'https://pages.github.com'],
                ['↗ Vercel Deploy', 'https://vercel.com/new'],
                ['↗ Optimize Resume PDF', 'https://smallpdf.com/compress-pdf'],
              ].map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer"
                  style={{ color:'#f05a28', fontSize:'.78rem', textDecoration:'none', padding:'6px 0', borderBottom:'1px solid #e0e3f0' }}>
                  {label}
                </a>
              ))}
            </div>
          </div>
      </div>
    </div>
  );
}
