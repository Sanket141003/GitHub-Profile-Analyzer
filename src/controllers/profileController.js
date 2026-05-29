const { fetchUserProfile, fetchUserRepos, analyzeRepos } = require('../services/githubService');
const { upsertProfile, getAllProfiles, getProfileByUsername, deleteProfile } = require('../models/profileModel');

// POST /api/analyze/:username
async function analyzeProfile(req, res) {
  const { username } = req.params;
  try {
    const [ghProfile, repos] = await Promise.all([
      fetchUserProfile(username),
      fetchUserRepos(username),
    ]);

    const repoInsights = analyzeRepos(repos);

    const profileData = {
      username: ghProfile.login,
      name: ghProfile.name || null,
      bio: ghProfile.bio || null,
      avatar_url: ghProfile.avatar_url || null,
      profile_url: ghProfile.html_url || null,
      location: ghProfile.location || null,
      company: ghProfile.company || null,
      blog: ghProfile.blog || null,
      email: ghProfile.email || null,
      twitter_username: ghProfile.twitter_username || null,
      public_repos: ghProfile.public_repos || 0,
      public_gists: ghProfile.public_gists || 0,
      followers: ghProfile.followers || 0,
      following: ghProfile.following || 0,
      account_created_at: new Date(ghProfile.created_at),
      account_updated_at: new Date(ghProfile.updated_at),
      ...repoInsights,
    };

    await upsertProfile(profileData);
    // Use ghProfile.login (canonical GitHub casing) not the raw param
    const saved = await getProfileByUsername(ghProfile.login);

    return res.status(200).json({
      success: true,
      message: `Profile for '${username}' analyzed and stored successfully.`,
      data: saved,
    });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ success: false, message: `GitHub user '${username}' not found.` });
    }
    if (err.response?.status === 403) {
      return res.status(429).json({ success: false, message: 'GitHub API rate limit exceeded. Add a GITHUB_TOKEN to increase limits.' });
    }
    console.error('analyzeProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

// GET /api/profiles
async function listProfiles(req, res) {
  try {
    const profiles = await getAllProfiles();
    return res.status(200).json({ success: true, count: profiles.length, data: profiles });
  } catch (err) {
    console.error('listProfiles error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

// GET /api/profiles/:username
async function getProfile(req, res) {
  const { username } = req.params;
  try {
    const profile = await getProfileByUsername(username);
    if (!profile) {
      return res.status(404).json({ success: false, message: `No stored analysis found for '${username}'. Use POST /api/analyze/${username} first.` });
    }
    return res.status(200).json({ success: true, data: profile });
  } catch (err) {
    console.error('getProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

// DELETE /api/profiles/:username
async function removeProfile(req, res) {
  const { username } = req.params;
  try {
    const deleted = await deleteProfile(username);
    if (!deleted) {
      return res.status(404).json({ success: false, message: `No stored profile found for '${username}'.` });
    }
    return res.status(200).json({ success: true, message: `Profile '${username}' deleted successfully.` });
  } catch (err) {
    console.error('removeProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

module.exports = { analyzeProfile, listProfiles, getProfile, removeProfile };
