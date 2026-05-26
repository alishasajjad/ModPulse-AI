const axios = require('axios')
const env = require('../../config/env')
const { recordLatency } = require('../../utils/providerLatency')

const HF_API_URL = 'https://api-inference.huggingface.co/models'
const TIMEOUT_MS = 8000
const MAX_ATTEMPTS = 3

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const detectSpamHeuristic = (text) => {
  const lower = text.toLowerCase()
  let score = 0
  if (/https?:\/\//.test(text)) score += 0.25
  if (/(crypto|bitcoin|dm me|click here|free money|onlyfans)/i.test(lower)) score += 0.35
  if ((text.match(/!/g) || []).length > 3) score += 0.1
  return Math.min(1, score)
}

const round = (n) => Math.round(n * 1000) / 1000

const parseHfResponse = (data, commentText) => {
  let toxicityScore = 0
  let label = 'neutral'

  if (Array.isArray(data) && data[0]) {
    const results = Array.isArray(data[0]) ? data[0] : [data[0]]
    const toxic = results.find(
      (r) =>
        r.label?.toLowerCase().includes('toxic') ||
        r.label?.toLowerCase().includes('hate') ||
        r.label === 'LABEL_1',
    )
    const top = results.sort((a, b) => (b.score || 0) - (a.score || 0))[0]
    toxicityScore = toxic?.score ?? top?.score ?? 0
    if (toxicityScore < 0.2) label = 'positive'
    else if (toxicityScore >= 0.45) label = 'negative'
  }

  return {
    toxicityScore: round(toxicityScore),
    spamProbability: round(detectSpamHeuristic(commentText)),
    aggressionLevel: round(Math.min(1, toxicityScore * 1.1)),
    sentiment: label,
    provider: 'huggingface',
  }
}

/**
 * HuggingFace Inference API — primary toxicity provider with exponential backoff.
 */
const analyzeWithHuggingFace = async (commentText) => {
  if (!env.huggingfaceApiKey) {
    return null
  }

  let lastError
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const started = Date.now()
    try {
      if (attempt === 1) {
        console.log('[AI] Using HuggingFace')
      }
      const { data } = await axios.post(
        `${HF_API_URL}/${env.huggingfaceModel}`,
        { inputs: commentText },
        {
          headers: {
            Authorization: `Bearer ${env.huggingfaceApiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: TIMEOUT_MS,
        },
      )
      recordLatency('huggingface', Date.now() - started, true)
      return parseHfResponse(data, commentText)
    } catch (error) {
      recordLatency('huggingface', Date.now() - started, false)
      lastError = error
      const status = error.response?.status
      const retryable = !status || status >= 500 || status === 429 || status === 503
      if (!retryable || attempt === MAX_ATTEMPTS) break
      const delay = 400 * 2 ** (attempt - 1)
      console.warn(`[AI] HuggingFace retry ${attempt}/${MAX_ATTEMPTS} in ${delay}ms`, error.message)
      await sleep(delay)
    }
  }

  console.warn('[AI] HuggingFace failed:', lastError?.message)
  return null
}

module.exports = { analyzeWithHuggingFace }
