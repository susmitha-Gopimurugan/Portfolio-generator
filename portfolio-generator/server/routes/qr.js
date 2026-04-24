const express = require('express');
const router = express.Router();
const qrController = require('../controllers/qrController');

router.post('/generate', qrController.generate);

module.exports = router;
