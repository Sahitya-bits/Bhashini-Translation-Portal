const multer = require('multer');

const ALLOWED_EXTENSIONS = ['.txt', '.docx'];

function fileFilter(req, file, cb) {
  const name = (file.originalname || '').toLowerCase();
  const allowed = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!allowed) {
    return cb(Object.assign(new Error('Only .txt and .docx files are accepted.'), { status: 400 }));
  }
  cb(null, true);
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter,
});

module.exports = upload;
