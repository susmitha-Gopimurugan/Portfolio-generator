const express = require('express');
const router = express.Router();
const githubController = require('../controllers/githubController');

router.get('/user/:username', githubController.getUserInfo);
router.get('/repos/:username', githubController.getRepos);

module.exports = router;
