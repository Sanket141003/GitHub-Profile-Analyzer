const axios = require('axios');

const githubAPI = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github+json',
  },
});

// Add auth header at request time so GITHUB_TOKEN is read after dotenv loads
githubAPI.interceptors.request.use((config) => {
  if (process.env.GITHUB_TOKEN) {
    config.headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return config;
});

async function fetchUserProfile(username) {
  const { data } = await githubAPI.get(`/users/${username}`);
  return data;
}

async function fetchUserRepos(username) {
  const repos = [];
  let page = 1;
  while (true) {
    const { data } = await githubAPI.get(`/users/${username}/repos`, {
      params: { per_page: 100, page, sort: 'updated' },
    });
    repos.push(...data);
    if (data.length < 100) break;
    page++;
  }
  return repos;
}

function analyzeRepos(repos) {
  if (!repos.length) {
    return {
      top_languages: {},
      total_stars: 0,
      total_forks: 0,
      avg_repo_size: 0,
      has_readme_count: 0,
      most_recent_repo: null,
      most_starred_repo: null,
      most_starred_repo_stars: 0,
    };
  }

  const langCount = {};
  let total_stars = 0;
  let total_forks = 0;
  let total_size = 0;
  let has_readme_count = 0;
  let most_starred_repo = repos[0];
  let most_recent_repo = repos[0];

  for (const repo of repos) {
    if (repo.language) langCount[repo.language] = (langCount[repo.language] || 0) + 1;
    total_stars += repo.stargazers_count || 0;
    total_forks += repo.forks_count || 0;
    total_size += repo.size || 0;
    if (repo.has_pages || repo.description?.toLowerCase().includes('readme')) has_readme_count++;
    if ((repo.stargazers_count || 0) > (most_starred_repo.stargazers_count || 0)) most_starred_repo = repo;
    if (new Date(repo.updated_at) > new Date(most_recent_repo.updated_at)) most_recent_repo = repo;
  }

  // Sort languages by usage count
  const top_languages = Object.fromEntries(
    Object.entries(langCount).sort((a, b) => b[1] - a[1]).slice(0, 5)
  );

  return {
    top_languages,
    total_stars,
    total_forks,
    avg_repo_size: parseFloat((total_size / repos.length).toFixed(2)),
    has_readme_count,
    most_recent_repo: most_recent_repo?.name || null,
    most_starred_repo: most_starred_repo?.name || null,
    most_starred_repo_stars: most_starred_repo?.stargazers_count || 0,
  };
}

module.exports = { fetchUserProfile, fetchUserRepos, analyzeRepos };
