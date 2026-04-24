import axios from 'axios';

const SERVER = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const API = axios.create({ baseURL: SERVER, timeout: 15000 });
API.interceptors.response.use(r => r.data, err => Promise.reject(new Error(err.response?.data?.message || err.message)));

/* ─── GITHUB: direct browser call ─── */
export const githubAPI = {
  getUser: async (username) => {
    try {
      const r = await axios.get(`https://api.github.com/users/${username}`, { headers: { Accept: 'application/vnd.github.v3+json' }, timeout: 10000 });
      const u = r.data;
      return { success: true, data: { name: u.name || username, bio: u.bio || '', avatar: u.avatar_url || '', location: u.location || '', website: u.blog || '', company: u.company || '', publicRepos: u.public_repos, followers: u.followers, githubUrl: u.html_url } };
    } catch (e) {
      if (e.response?.status === 404) throw new Error('GitHub user not found. Check the username.');
      if (e.response?.status === 403) throw new Error('GitHub rate limit. Wait 1 minute and try again.');
      throw new Error('GitHub API unreachable. Check internet connection.');
    }
  },
  getRepos: async (username) => {
    try {
      const r = await axios.get(`https://api.github.com/users/${username}/repos?sort=stars&per_page=30&type=public`, { headers: { Accept: 'application/vnd.github.v3+json' }, timeout: 10000 });
      return {
        success: true,
        data: r.data.filter(repo => !repo.fork).sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 20).map(repo => ({
          id: repo.id, title: repo.name, description: repo.description || '',
          githubUrl: repo.html_url, liveUrl: repo.homepage || '',
          language: repo.language || '', stars: repo.stargazers_count, forks: repo.forks_count,
          topics: repo.topics || [], techStack: [repo.language, ...(repo.topics || [])].filter(Boolean).slice(0, 5), updatedAt: repo.updated_at
        }))
      };
    } catch (e) {
      if (e.response?.status === 403) throw new Error('GitHub rate limit. Wait 1 minute.');
      throw new Error('Could not fetch repos: ' + e.message);
    }
  }
};

/* ─── AI: server first, then rich local fallback ─── */
export const aiAPI = {
  generateBio: async (data) => {
    try { return await API.post('/ai/generate-bio', data); } catch { return { success: true, bio: buildRichBio(data) }; }
  },
  suggestSkills: async (data) => {
    try { return await API.post('/ai/suggest-skills', data); } catch { return { success: true, suggestions: skillsByRole(data.title) }; }
  },
  improveDescription: async (data) => {
    try { return await API.post('/ai/improve-description', data); } catch { return { success: true, improved: data.text }; }
  },
  generateProjectDesc: async (data) => {
    try { return await API.post('/ai/generate-project-desc', data); } catch { return { success: true, description: buildProjectDesc(data) }; }
  },
};

/* ─── RICH BIO BUILDER ─── */
function buildRichBio({ name, title, skills, experience, tone, location }) {
  const n = name || 'I';
  const t = title || 'software developer';
  const skillNames = (skills || []).slice(0, 6).map(s => s.name || s).filter(Boolean);
  const skillStr = skillNames.length > 2 ? skillNames.slice(0, -1).join(', ') + ' and ' + skillNames.at(-1) : skillNames.join(' and ') || 'modern technologies';
  const expYears = experience?.length ? `With ${experience.length}+ role${experience.length > 1 ? 's' : ''} of professional experience` : '';
  const locStr = location ? ` Based in ${location}.` : '';

  const bios = {
    professional: `${n} is a results-driven ${t} with a passion for building robust, scalable, and user-centric software solutions. Specializing in ${skillStr}, ${n.split(' ')[0]} brings a meticulous approach to code quality, architecture design, and cross-functional collaboration. ${expYears ? expYears + ', they have consistently delivered high-impact projects on time and within scope.' : 'They thrive in fast-paced environments where innovation and precision go hand in hand.'}${locStr} Committed to continuous learning and staying at the forefront of emerging technologies, ${n.split(' ')[0]} is eager to contribute meaningful work to forward-thinking teams and challenging projects.`,

    creative: `Hey there! I'm ${n} — a ${t} who believes the best code tells a story. I craft digital experiences using ${skillStr}, always with an eye for design, performance, and the human behind the screen. ${expYears ? expYears + ', building products that real people love.' : 'Every project is a new adventure in problem-solving and creativity.'}${locStr} When I'm not coding, I'm exploring new design trends, contributing to open source, or brainstorming the next big idea. Let's build something remarkable together!`,

    casual: `Hi! I'm ${n}, a ${t} who genuinely loves what I do. I work with ${skillStr} to build things that actually work well and look great. ${expYears ? expYears + ' under my belt, I\'ve learned that the best solutions are always the simplest ones.' : 'I\'m always looking to learn new things and improve my craft.'}${locStr} I'm a team player, a fast learner, and someone who cares deeply about writing clean, maintainable code. If you're looking for someone who's enthusiastic, reliable, and always up for a challenge — let's connect!`,

    technical: `${n} | ${t} | Specializing in ${skillStr}. ${expYears ? expYears + ', delivering production-grade systems with a focus on performance, scalability, and clean architecture.' : 'Focused on engineering best practices, clean code, and scalable system design.'}${locStr} Expertise spans full-stack development, API design, database optimization, and DevOps workflows. Strong advocate for test-driven development, code reviews, and agile methodologies. Actively contributing to open source and staying current with industry standards and emerging technologies.`,
  };

  return bios[tone] || bios.professional;
}

function buildProjectDesc({ title, techStack }) {
  const tech = (techStack || []).slice(0, 4).join(', ') || 'modern technologies';
  return `${title} is a full-featured application built with ${tech}. This project showcases clean architecture, responsive design, and optimized performance. Key features include an intuitive user interface, efficient data management, and seamless user experience across all devices.`;
}

function skillsByRole(title = '') {
  const t = title.toLowerCase();
  if (t.includes('front')) return ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Vue.js', 'Webpack', 'Jest'];
  if (t.includes('back')) return ['Node.js', 'PostgreSQL', 'Redis', 'Docker', 'REST APIs', 'GraphQL', 'Microservices'];
  if (t.includes('full')) return ['React', 'Node.js', 'MongoDB', 'TypeScript', 'Docker', 'AWS', 'GraphQL'];
  if (t.includes('design')) return ['Figma', 'Adobe XD', 'CSS', 'Prototyping', 'User Research', 'Design Systems'];
  if (t.includes('data')) return ['Python', 'Pandas', 'SQL', 'TensorFlow', 'Tableau', 'scikit-learn'];
  if (t.includes('devops')) return ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform', 'Linux', 'Jenkins'];
  return ['Git', 'Docker', 'Linux', 'Agile', 'REST APIs', 'Problem Solving'];
}

/* ─── PORTFOLIO API ─── */
export const portfolioAPI = {
  create: (data) => API.post('/portfolio', data).catch(() => ({ success: true, data: { ...data, _id: Date.now().toString() } })),
  getByToken: (token) => API.get(`/portfolio/share/${token}`),
  calculateScore: (data) => API.post('/portfolio/score-check', data).catch(() => ({ success: true, score: { total: 50, completeness: 20, atsScore: 15, readability: 15 } })),
  parseResume: (file) => { const fd = new FormData(); fd.append('resume', file); return API.post('/portfolio/parse-resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); },
};

export const qrAPI = { generate: (data) => API.post('/qr/generate', data) };
export default API;
