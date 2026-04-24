const QRCode = require('qrcode');

exports.generate = async (req, res) => {
  try {
    const { url, size = 300, color = '#000000', bgColor = '#ffffff' } = req.body;
    
    if (!url) return res.status(400).json({ success: false, message: 'URL is required' });

    const qrDataURL = await QRCode.toDataURL(url, {
      width: size,
      margin: 2,
      color: { dark: color, light: bgColor },
      errorCorrectionLevel: 'M',
    });

    res.json({ success: true, qrCode: qrDataURL });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
