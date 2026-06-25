const mammoth = require('mammoth');

const MAX_TASK_TEXT_LENGTH = 50000;

/**
 * Pulls plain text out of an uploaded task file. Supports .txt (read
 * as-is) and .docx (text extracted via mammoth, which strips formatting
 * but keeps paragraph breaks - exactly what we need for a translation
 * source document).
 */
async function extractTextFromUpload(file) {
  if (!file) {
    throw Object.assign(new Error('A source file is required.'), { status: 400 });
  }

  const name = (file.originalname || '').toLowerCase();

  let text;
  if (name.endsWith('.docx')) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    text = result.value;
  } else if (name.endsWith('.txt')) {
    text = file.buffer.toString('utf-8');
  } else {
    throw Object.assign(new Error('Only .txt and .docx files are supported.'), { status: 400 });
  }

  text = text.trim();

  if (!text) {
    throw Object.assign(new Error('The uploaded file does not contain any readable text.'), { status: 400 });
  }
  if (text.length > MAX_TASK_TEXT_LENGTH) {
    throw Object.assign(
      new Error(`Source text exceeds the ${MAX_TASK_TEXT_LENGTH.toLocaleString()} character limit per task.`),
      { status: 400 }
    );
  }

  return text;
}

module.exports = { extractTextFromUpload, MAX_TASK_TEXT_LENGTH };
