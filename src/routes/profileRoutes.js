const express = require('express');
const router = express.Router();
const { analyzeProfile, listProfiles, getProfile, removeProfile } = require('../controllers/profileController');

// Analyze and store a GitHub profile
router.post('/analyze/:username', analyzeProfile);

// Get all stored profiles
router.get('/profiles', listProfiles);

// Get a single stored profile by username
router.get('/profiles/:username', getProfile);

// Delete a stored profile
router.delete('/profiles/:username', removeProfile);

module.exports = router;
