// dashboard.js - Render dashboard stats
import { getDashboardData } from './statistics.js';

export function renderDashboard(container) {
  const data = getDashboardData();
  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><h3 data-i18n="bestWpm">Best WPM</h3><p>${data.bestWpm}</p></div>
      <div class="stat-card"><h3 data-i18n="avgWpm">Average WPM</h3><p>${data.avgWpm}</p></div>
      <div class="stat-card"><h3 data-i18n="bestAccuracy">Best Accuracy</h3><p>${data.bestAccuracy}%</p></div>
      <div class="stat-card"><h3 data-i18n="totalTests">Total Tests</h3><p>${data.totalTests}</p></div>
      <div class="stat-card"><h3 data-i18n="totalWords">Total Words</h3><p>${data.totalWords}</p></div>
      <div class="stat-card"><h3 data-i18n="practiceTime">Practice Time</h3><p>${data.practiceTime} min</p></div>
    </div>
    <div class="recent-tests">
      <h3>Recent Tests</h3>
      <ul>
        ${data.recentTests.map(t => `<li>${t.wpm} WPM • ${t.accuracy}% • ${t.mode} • ${new Date(t.date).toLocaleDateString()}</li>`).join("") || "<li data-i18n='noData'>No data yet</li>"}
      </ul>
    </div>
  `;
}