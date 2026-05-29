const { getPool } = require('../config/db');

async function upsertProfile(data) {
  const sql = `
    INSERT INTO profiles (
      username, name, bio, avatar_url, profile_url, location, company, blog,
      email, twitter_username, public_repos, public_gists, followers, following,
      account_created_at, account_updated_at,
      top_languages, total_stars, total_forks, avg_repo_size,
      has_readme_count, most_recent_repo, most_starred_repo, most_starred_repo_stars
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      name = VALUES(name), bio = VALUES(bio), avatar_url = VALUES(avatar_url),
      location = VALUES(location), company = VALUES(company), blog = VALUES(blog),
      email = VALUES(email), twitter_username = VALUES(twitter_username),
      public_repos = VALUES(public_repos), public_gists = VALUES(public_gists),
      followers = VALUES(followers), following = VALUES(following),
      account_updated_at = VALUES(account_updated_at),
      top_languages = VALUES(top_languages), total_stars = VALUES(total_stars),
      total_forks = VALUES(total_forks), avg_repo_size = VALUES(avg_repo_size),
      has_readme_count = VALUES(has_readme_count), most_recent_repo = VALUES(most_recent_repo),
      most_starred_repo = VALUES(most_starred_repo), most_starred_repo_stars = VALUES(most_starred_repo_stars)
  `;

  // 24 values matching 24 columns (analyzed_at uses DEFAULT / ON UPDATE)
  const values = [
    data.username, data.name, data.bio, data.avatar_url, data.profile_url,
    data.location, data.company, data.blog, data.email, data.twitter_username,
    data.public_repos, data.public_gists, data.followers, data.following,
    data.account_created_at, data.account_updated_at,
    JSON.stringify(data.top_languages), data.total_stars, data.total_forks,
    data.avg_repo_size, data.has_readme_count, data.most_recent_repo,
    data.most_starred_repo, data.most_starred_repo_stars,
  ];

  const [result] = await getPool().execute(sql, values);
  return result;
}

async function getAllProfiles() {
  const [rows] = await getPool().execute(
    'SELECT * FROM profiles ORDER BY analyzed_at DESC'
  );
  return rows.map(parseProfile);
}

async function getProfileByUsername(username) {
  const [rows] = await getPool().execute(
    'SELECT * FROM profiles WHERE username = ?',
    [username]
  );
  return rows.length ? parseProfile(rows[0]) : null;
}

async function deleteProfile(username) {
  const [result] = await getPool().execute(
    'DELETE FROM profiles WHERE username = ?',
    [username]
  );
  return result.affectedRows > 0;
}

function parseProfile(row) {
  return {
    ...row,
    top_languages:
      typeof row.top_languages === 'string'
        ? JSON.parse(row.top_languages)
        : row.top_languages,
  };
}

module.exports = { upsertProfile, getAllProfiles, getProfileByUsername, deleteProfile };
