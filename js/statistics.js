// statistics.js - Track and display user stats with localStorage
let stats = {
  tests: [],
  bestWpm: 0,
  totalTests: 0,
  totalWords: 0,
  totalTime: 0, // seconds
  bestAccuracy: 0
};

export function loadStats() {
  const saved = localStorage.getItem("keyflow_stats");
  if (saved) {
    stats = JSON.parse(saved);
  }
  return stats;
}

export function saveTestResult(result) {
  // result: { wpm, rawWpm, accuracy, correctChars, incorrectChars, words, duration, lang, mode, date }
  stats.tests.push(result);
  stats.totalTests++;
  stats.totalWords += result.words || 0;
  stats.totalTime += result.duration || 0;
  if (result.wpm > stats.bestWpm) stats.bestWpm = result.wpm;
  if (result.accuracy > stats.bestAccuracy) stats.bestAccuracy = result.accuracy;
  localStorage.setItem("keyflow_stats", JSON.stringify(stats));
  return stats;
}

export function getAverageWpm() {
  if (stats.tests.length === 0) return 0;
  const sum = stats.tests.reduce((a, t) => a + t.wpm, 0);
  return Math.round(sum / stats.tests.length);
}

export function getDashboardData() {
  return {
    bestWpm: stats.bestWpm,
    avgWpm: getAverageWpm(),
    bestAccuracy: stats.bestAccuracy,
    totalTests: stats.totalTests,
    totalWords: stats.totalWords,
    practiceTime: Math.round(stats.totalTime / 60), // minutes
    recentTests: stats.tests.slice(-10).reverse()
  };
}

export function getWeakKeys() {
  const mistakes = {};
  stats.tests.forEach(t => {
    if (t.mistakes) {
      Object.keys(t.mistakes).forEach(k => {
        mistakes[k] = (mistakes[k] || 0) + t.mistakes[k];
      });
    }
  });
  return Object.entries(mistakes).sort((a, b) => b[1] - a[1]).slice(0, 10);
}