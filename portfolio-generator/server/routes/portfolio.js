const express = require('express');
const router = express.Router();
const multer = require('multer');
const archiver = require('archiver');
const portfolioController = require('../controllers/portfolioController');
const { generatePortfolioHTML } = require('../utils/htmlGenerator');

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Direct download — no DB needed (must be before /:id routes)
router.post('/download-zip', (req, res) => {
  try {
    const portfolioData = req.body;
    const htmlContent = generatePortfolioHTML(portfolioData);
    const name = (portfolioData.personalInfo?.name || 'portfolio').replace(/\s+/g, '_');
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${name}_portfolio.zip"`);
    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.pipe(res);
    archive.append(htmlContent, { name: 'index.html' });
    archive.append(JSON.stringify(portfolioData, null, 2), { name: 'portfolio-data.json' });
    archive.append(`# ${portfolioData.personalInfo?.name || 'My'}'s Portfolio\n\nGenerated with **PortfolioGen AI**\n\n## Deploy\n- GitHub Pages\n- Netlify\n- Vercel\n\nOpen index.html to view locally.`, { name: 'README.md' });
    archive.finalize();
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/score-check', portfolioController.calculateScore);
router.post('/parse-resume', upload.single('resume'), portfolioController.parseResume);
router.post('/', portfolioController.create);
router.get('/share/:token', portfolioController.getByToken);
router.get('/:id', portfolioController.getById);
router.put('/:id', portfolioController.update);
router.delete('/:id', portfolioController.remove);
router.post('/:id/download', portfolioController.downloadZip);
router.post('/:id/generate-token', portfolioController.generateShareToken);

// User-linked portfolio routes
try {
  const { optionalAuth, verifyToken } = require('../middleware/auth');
  const portfolioCtrl = require('../controllers/portfolioController');
  router.post('/save-user', optionalAuth, portfolioCtrl.saveForUser);
  router.get('/user/:userId', verifyToken, portfolioCtrl.getForUser);
} catch(e) { console.log('Auth routes optional:', e.message); }

module.exports = router;
