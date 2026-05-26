const axios = require('axios')
const dns = require('dns').promises
const env = require('../config/env')
const { analyzeWithHuggingFace } = require('./providers/huggingfaceProvider')
const { analyzeWithHeuristics } = require('./providers/heuristicProvider')

const HF_HOST = 'api-inference.huggingface.co'
const { recordLatency, getRecentLatency } = require('../utils/providerLatency')

const testDns = async () => {
  const started = Date.now()
  try {
    await dns.lookup(HF_HOST)
    return { ok: true, latencyMs: Date.now() - started }
  } catch (error) {
    return { ok: false, latencyMs: Date.now() - started, error: error.message }
  }
}

const testConnectivity = async () => {
  const dnsResult = await testDns()
  if (!env.huggingfaceApiKey) {
    return {
      online: false,
      mode: 'offline',
      provider: 'heuristic_fallback',
      dns: dnsResult,
      message: 'HuggingFace API key not configured — using local heuristic scoring',
    }
  }

  const started = Date.now()
  try {
  const probe = await axios.head(`https://${HF_HOST}`, { timeout: 5000 })
    const latencyMs = Date.now() - started
    recordLatency('huggingface', latencyMs, true)
    return {
      online: probe.status < 500,
      mode: 'online',
      provider: 'huggingface',
      dns: dnsResult,
      latencyMs,
      status: probe.status,
    }
  } catch (error) {
    const latencyMs = Date.now() - started
    recordLatency('huggingface', latencyMs, false)
    return {
      online: false,
      mode: 'offline',
      provider: 'heuristic_fallback',
      dns: dnsResult,
      latencyMs,
      error: error.message,
    }
  }
}

const getProviderHealth = async () => {
  const connectivity = await testConnectivity()
  const recent = getRecentLatency(20)
  const hfSamples = recent.filter((r) => r.provider === 'huggingface')
  const avgLatency =
    hfSamples.length > 0
      ? Math.round(hfSamples.reduce((s, r) => s + r.ms, 0) / hfSamples.length)
      : null

  return {
    primary: env.huggingfaceApiKey ? 'huggingface' : 'heuristic',
    fallback: 'heuristic',
    connectivity,
    avgLatencyMs: avgLatency,
    recentSamples: recent,
    offlineMode: !connectivity.online,
  }
}

const probeAnalysis = async (text = 'connectivity probe') => {
  const started = Date.now()
  const hf = await analyzeWithHuggingFace(text)
  if (hf) {
    recordLatency('huggingface', Date.now() - started, true)
    return { provider: 'huggingface', latencyMs: Date.now() - started, result: hf }
  }
  const heuristic = analyzeWithHeuristics(text)
  recordLatency('heuristic', Date.now() - started, true)
  return { provider: 'heuristic', latencyMs: Date.now() - started, result: heuristic }
}

module.exports = {
  testConnectivity,
  getProviderHealth,
  probeAnalysis,
  recordLatency,
}
