/**
 * Translation provider adapter.
 *
 * The rest of the app only ever calls `translate({ text, sourceLanguage,
 * targetLanguage })` from this module. Which provider actually does the work
 * is controlled by TRANSLATION_PROVIDER in .env, so swapping the mock for
 * the real Bhashini Inference API later is a one-file change.
 */

const { getLanguage } = require('../utils/languages');

/**
 * MOCK PROVIDER
 * --------------
 * Returns a clearly-labelled placeholder "translation" so the rest of the
 * workflow (diff highlighting, submission log, export) can be built and
 * demoed end-to-end before real Bhashini credentials are available.
 * It is deliberately obvious that this is not a real translation.
 */
async function mockTranslate({ text, sourceLanguage, targetLanguage }) {
  const target = getLanguage(targetLanguage);
  const targetLabel = target ? target.name : targetLanguage;

  // Simulate network latency so the frontend's loading state is exercised.
  await new Promise((resolve) => setTimeout(resolve, 400));

  return {
    translatedText: `[MOCK ${targetLabel} MT] ${text}`,
    provider: 'mock',
    raw: null,
  };
}

/**
 * BHASHINI PROVIDER (stub)
 * -------------------------
 * Fill this in once you have real Bhashini / ULCA Inference API access.
 * The Bhashini pipeline API generally works in two calls:
 *   1. POST {BHASHINI_PIPELINE_ENDPOINT}/pipeline (or /ulca/apis/v0/model/getModelsPipeline)
 *      with your serviceId + task config (NMT, source/target language) to
 *      get back a callback URL and an inference API key for that session.
 *   2. POST to the returned callback URL with the actual text payload and
 *      the inference API key in the header to get the translation.
 *
 * Exact field names change between Bhashini API versions, so confirm the
 * current contract against https://bhashini.gov.in/ulca/apis before wiring
 * this up - this stub only shows where it plugs in.
 */
async function bhashiniTranslate({ text, sourceLanguage, targetLanguage }) {
  const endpoint = process.env.BHASHINI_PIPELINE_ENDPOINT;
  const serviceId = process.env.BHASHINI_SERVICE_ID;
  const apiKey = process.env.BHASHINI_API_KEY;

  if (!endpoint || !serviceId || !apiKey) {
    throw new Error(
      'TRANSLATION_PROVIDER is set to "bhashini" but BHASHINI_* env vars are not configured. ' +
        'Set them in backend/.env, or switch TRANSLATION_PROVIDER back to "mock".'
    );
  }

  const payload = {
    pipelineTasks: [
      {
        taskType: 'translation',
        config: {
          language: {
            sourceLanguage,
            targetLanguage
          },
          serviceId: serviceId,
        },
      },
    ],
    inputData: {
      input: [{ source: text }],
    },
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      "Authorization": apiKey,
      "Content-Type": 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Bhashini API request failed (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  console.log('[bhashini] raw response:', JSON.stringify(data));

  const translatedText = data.pipelineResponse?.[0]?.output?.[0]?.target;

  if (!translatedText) {
    throw new Error('Could not find translated text in the Bhashini response - check the console.log above.');
  }

  return { translatedText, provider: 'bhashini', raw: data };
}

const PROVIDERS = {
  mock: mockTranslate,
  bhashini: bhashiniTranslate,
};

async function translate({ text, sourceLanguage, targetLanguage }) {
  const providerName = (process.env.TRANSLATION_PROVIDER || 'mock').toLowerCase();
  const provider = PROVIDERS[providerName];

  if (!provider) {
    throw new Error(`Unknown TRANSLATION_PROVIDER "${providerName}". Use "mock" or "bhashini".`);
  }

  return provider({ text, sourceLanguage, targetLanguage });
}

module.exports = { translate };
