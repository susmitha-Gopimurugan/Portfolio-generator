const axios = require('axios');

const githubAPI = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    'Accept': 'application/vnd.github.v3+json',
    ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` })
  }
});

exports.getUserInfo = async (req, res) => {
  try {
    const { username } = req.params;
    const response = await githubAPI.get(`/users/${username}`);
    const user = response.data;
    
    res.json({
      success: true,
      data: {
        name: user.name,
        bio: user.bio,
        avatar: user.avatar_url,
        location: user.location,
        website: user.blog,
        company: user.company,
        publicRepos: user.public_repos,
        followers: user.followers,
        following: user.following,
        githubUrl: user.html_url,
      }
    });
  } catch (err) {
    res.status(err.response?.status || 500).json({ 
      success: false, 
      message: err.response?.status === 404 ? 'GitHub user not found' : 'Failed to fetch GitHub data' 
    });
  }
};

exports.getRepos = async (req, res) => {
  try {
    const { username } = req.params;
    const response = await githubAPI.get(`/users/${username}/repos?sort=stars&per_page=20`);
    
    const repos = response.data.map(repo => ({
      id: repo.id,
      title: repo.name,
      description: repo.description || '',
      githubUrl: repo.html_url,
      liveUrl: repo.homepage || '',
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      topics: repo.topics || [],
      techStack: repo.language ? [repo.language, ...repo.topics.slice(0, 3)] : repo.topics.slice(0, 4),
      updatedAt: repo.updated_at,
    }));

    res.json({ success: true, data: repos });
  } catch (err) {
    res.status(err.response?.status || 500).json({ 
      success: false, 
      message: 'Failed to fetch GitHub repos' 
    });
  }
};
