const { translate } = require('../services/translationService');
const { isValidLanguageCode, getLanguage } = require('../utils/languages');

async function translateText(req, res) {
  const { text, sourceLanguage, targetLanguage } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: 'Source text is required.' });
  }
  if (!isValidLanguageCode(sourceLanguage) || !isValidLanguageCode(targetLanguage)) {
    return res.status(400).json({ message: 'Invalid source or target language code.' });
  }
  if (sourceLanguage === targetLanguage) {
    return res.status(400).json({ message: 'Source and target languages must be different.' });
  }
  if (text.length > 5000) {
    return res.status(400).json({ message: 'Source text exceeds the 5000 character limit.' });
  }

  const result = await translate({ text, sourceLanguage, targetLanguage });

  res.json({
    translatedText: result.translatedText,
    provider: result.provider,
    sourceLanguage: getLanguage(sourceLanguage),
    targetLanguage: getLanguage(targetLanguage),
  });
}

module.exports = { translateText };
