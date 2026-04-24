const axios = require('axios');

async function callOpenAI(prompt, maxTokens = 400) {
  if (!process.env.OPENAI_API_KEY) return null;
  try {
    const res = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are an expert portfolio writer. Generate rich, detailed, multi-paragraph bios.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: maxTokens, temperature: 0.75,
    }, { headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' } });
    return res.data.choices[0].message.content.trim();
  } catch (err) {
    console.log('OpenAI error:', err.message);
    return null;
  }
}

function buildRichBio({ name, title, skills, experience, tone, location }) {
  const n = name || 'I';
  const firstName = n.split(' ')[0];
  const t = title || 'software developer';
  const skillNames = (skills || []).slice(0, 6).map(s => s.name || s).filter(Boolean);
  const skillStr = skillNames.length > 2 ? skillNames.slice(0,-1).join(', ') + ' and ' + skillNames.at(-1) : skillNames.join(' and ') || 'modern technologies';
  const expYears = experience?.length ? `With ${experience.length > 1 ? 'multiple roles' : 'hands-on'} of professional experience` : '';
  const locStr = location ? ` Based in ${location},` : '';

  const bios = {
    professional: `${n} is a highly motivated and results-driven ${t} with a passion for crafting robust, scalable, and user-centric software solutions. Specializing in ${skillStr}, ${firstName} brings a meticulous approach to every stage of development — from architecture and implementation to testing and deployment.\n\n${expYears ? expYears + ', they have consistently delivered high-impact projects, collaborated effectively in cross-functional teams, and driven measurable improvements in performance and user experience.' : 'They thrive in fast-paced, collaborative environments where innovation meets precision.'} ${locStr} ${firstName} is deeply committed to writing clean, maintainable code and staying at the forefront of emerging technologies and industry best practices.\n\nSeeking opportunities to contribute meaningful work to forward-thinking organizations, ${firstName} brings not just technical expertise, but a growth mindset, strong communication skills, and an unwavering commitment to excellence in everything they build.`,

    creative: `Hey there! I'm ${n}, a ${t} who genuinely believes the best code tells a story. I don't just build software — I craft digital experiences that are intuitive, performant, and a little bit beautiful. My toolkit includes ${skillStr}, and I wield these tools with equal parts technical precision and creative flair.\n\n${expYears ? expYears + ', building products that real people love and use every day.' : 'Every project is a fresh adventure in problem-solving, design thinking, and creative engineering.'}${locStr ? ' ' + locStr : ''} I'm endlessly curious, perpetually caffeinated, and always chasing that perfect balance between form and function.\n\nWhen I'm not shipping features, you'll find me exploring new design trends, contributing to open source, or mentoring the next generation of developers. If you're looking for someone who brings both heart and hustle to their craft — let's build something amazing together!`,

    casual: `Hi! I'm ${n}, and I'm a ${t} who truly loves what I do. I work with ${skillStr} to build things that actually work well and feel good to use. ${expYears ? expYears + ' under my belt, I\'ve learned that the simplest solution is usually the best one — and that a well-named variable can change someone\'s day.' : 'I\'m always experimenting with new approaches and learning from every project.'}\n\n${locStr ? locStr + ' I ' : 'I '}care about the details — the micro-interactions, the loading states, the error messages that actually explain what went wrong. I believe great software is built by great teams, and I bring positivity, curiosity, and genuine enthusiasm to every collaboration.\n\nIf you're looking for someone who's reliable, creative, and genuinely excited about their work, I'd love to connect. Let's make something worth being proud of!`,

    technical: `${n} | ${t}\nCore Stack: ${skillStr}\n\n${expYears ? expYears + ', delivering production-grade systems with a focus on performance, scalability, and code quality.' : 'Focused on engineering best practices, clean architecture, and scalable system design.'}${locStr ? ' ' + locStr : ''}\n\nTechnical competencies span full-stack development, RESTful API design, relational and NoSQL database optimization, CI/CD pipeline configuration, and cloud infrastructure management. Strong advocate for test-driven development (TDD), code review culture, and agile methodologies.\n\nCommitted to continuous improvement through open source contributions, technical blogging, and staying current with evolving industry standards. Available for challenging roles that require both deep technical expertise and effective cross-functional communication.`,
  };

  return bios[tone] || bios.professional;
}

exports.generateBio = async (req, res) => {
  try {
    const { name, title, skills, experience, tone = 'professional', location } = req.body;
    const prompt = `Write a rich, multi-paragraph professional bio for a portfolio website for ${name}, a ${title}.
Skills: ${(skills||[]).slice(0,6).map(s=>s.name||s).join(', ')}.
${experience?.length ? `They have ${experience.length} professional experience entries.` : ''}
${location ? `Based in ${location}.` : ''}
Tone: ${tone}. Write 3 full paragraphs, first person, no clichés, highly compelling. Minimum 120 words.`;

    let bio = await callOpenAI(prompt, 450);
    if (!bio) bio = buildRichBio({ name, title, skills, experience, tone, location });
    res.json({ success: true, bio });
  } catch (err) {
    const bio = buildRichBio(req.body);
    res.json({ success: true, bio });
  }
};

exports.suggestSkills = async (req, res) => {
  const { title = '', currentSkills = [] } = req.body;
  const t = title.toLowerCase();
  const maps = {
    frontend: ['React','TypeScript','Next.js','Tailwind CSS','Vue.js','Webpack','Jest','Storybook'],
    backend:  ['Node.js','PostgreSQL','Redis','Docker','REST APIs','GraphQL','Microservices','Kafka'],
    full:     ['React','Node.js','MongoDB','TypeScript','Docker','AWS','GraphQL','CI/CD'],
    design:   ['Figma','Adobe XD','CSS','Prototyping','User Research','Design Systems','Sketch'],
    data:     ['Python','Pandas','SQL','TensorFlow','Tableau','scikit-learn','NumPy','R'],
    devops:   ['Docker','Kubernetes','AWS','CI/CD','Terraform','Linux','Jenkins','Prometheus'],
  };
  let suggestions = maps.full;
  for (const [key, list] of Object.entries(maps)) { if (t.includes(key)) { suggestions = list; break; } }
  res.json({ success: true, suggestions: suggestions.filter(s => !currentSkills.includes(s)).slice(0, 8) });
};

exports.improveDescription = async (req, res) => {
  try {
    const { text, type = 'experience' } = req.body;
    const prompt = `Improve this ${type} description for a developer portfolio. Use strong action verbs, quantify impact where possible, keep it 2-3 sentences. Return ONLY the improved text.\n\nOriginal: "${text}"`;
    const improved = await callOpenAI(prompt, 200);
    res.json({ success: true, improved: improved || text });
  } catch { res.json({ success: true, improved: req.body.text }); }
};

exports.generateProjectDescription = async (req, res) => {
  try {
    const { title, techStack } = req.body;
    const prompt = `Write a 2-3 sentence project description for portfolio for "${title}" built with ${(techStack||[]).join(', ')}. Be specific, impressive, concise.`;
    const description = await callOpenAI(prompt, 150);
    res.json({ success: true, description: description || `${title} is a full-featured application built with ${(techStack||[]).join(', ')}. Features clean architecture, responsive design, and optimized performance for a seamless user experience.` });
  } catch { res.json({ success: true, description: `A project built with ${(req.body.techStack||[]).join(', ')}.` }); }
};
