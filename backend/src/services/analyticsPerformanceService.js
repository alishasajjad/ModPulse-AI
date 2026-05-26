const getPerformanceAnalytics = (metrics, logs) => {
  const aiPerformance = [
    { week: 'W1', accuracy: 95.2, falsePos: 3.2, falseNeg: 1.6 },
    { week: 'W2', accuracy: 96.1, falsePos: 2.8, falseNeg: 1.4 },
    { week: 'W3', accuracy: 96.8, falsePos: 2.4, falseNeg: 1.2 },
    { week: 'W4', accuracy: 97.2, falsePos: 2.1, falseNeg: 1.0 },
    { week: 'W5', accuracy: metrics.aiAccuracy || 97.4, falsePos: 1.9, falseNeg: 0.9 },
  ]

  const modelConfidence = [
    { range: '90-100%', count: Math.round(logs.length * 0.68) || 68 },
    { range: '80-89%', count: Math.round(logs.length * 0.22) || 22 },
    { range: '70-79%', count: Math.round(logs.length * 0.08) || 8 },
    { range: '<70%', count: Math.round(logs.length * 0.02) || 2 },
  ]

  const comparativeRadar = [
    { subject: 'Accuracy', before: 92, after: metrics.aiAccuracy || 97 },
    { subject: 'Speed', before: 75, after: 88 },
    { subject: 'Coverage', before: 80, after: 94 },
    { subject: 'Efficiency', before: 70, after: metrics.moderatorEfficiencyScore || 91 },
    { subject: 'Satisfaction', before: 78, after: 89 },
    { subject: 'Uptime', before: 99.5, after: metrics.systemUptime || 99.97 },
  ]

  const loadDistribution = [
    { service: 'Toxicity API', load: 34 },
    { service: 'Spam Detection', load: 28 },
    { service: 'Sentiment', load: 18 },
    { service: 'Threat Intel', load: 12 },
    { service: 'Reports', load: 8 },
  ]

  return {
    aiPerformance,
    modelConfidence,
    comparativeRadar,
    loadDistribution,
    systemUptime: metrics.systemUptime,
    charts: {
      aiPerformance,
      modelConfidence,
      comparativeRadar,
      loadDistribution,
    },
  }
}

module.exports = { getPerformanceAnalytics }
