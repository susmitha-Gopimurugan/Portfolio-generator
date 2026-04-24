const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

router.post('/generate-bio', aiController.generateBio);
router.post('/suggest-skills', aiController.suggestSkills);
router.post('/improve-description', aiController.improveDescription);
router.post('/generate-project-desc', aiController.generateProjectDescription);

module.exports = router;
