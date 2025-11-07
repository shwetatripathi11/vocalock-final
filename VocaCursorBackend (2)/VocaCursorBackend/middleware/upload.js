// middleware/upload.js (disk)
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const dest = path.join(__dirname, '..', 'uploads', 'voice');
fs.mkdirSync(dest, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, dest),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname) || '.wav';
    cb(null, `voice_${Date.now()}${ext}`);
  }
});

module.exports = multer({ storage, limits: { fileSize: 30 * 1024 * 1024 } });
