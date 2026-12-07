// app.js - Main application logic for KeyFlow
import { TypingEngine } from './typing-engine.js';
import { loadSettings, saveSettings, getSettings } from './settings.js';
import { loadStats, getDashboardData } from './statistics.js';
import { renderDashboard } from './dashboard.js';
import { setLanguage, getTranslation } from './translations.js';

let engine = null;
let currentSection = "test";

const sampleLeaderboard = [
  { rank: 1, user: "SpeedDemon", wpm: 142, accuracy: 99 },
  { rank: 2, user: "TypeMaster", wpm: 128, accuracy: 98 },
  { rank: 3, user: "KeyboardNinja", wpm: 115, accuracy: 97 },
  { rank: 4, user: "FlowState", wpm: 108, accuracy: 96 },
  { rank: 5, user: "DemoUser", wpm: 95, accuracy: 94 }
];

document.addEventListener("DOMContentLoaded", () => {
  loadSettings();
  loadStats();
  initNavigation();
  initTest();
  initSettings();
  initLeaderboard();
  initTrain();
  setLanguage(getSettings().interfaceLang);
  document.getElementById("interface-lang").value = getSettings().interfaceLang;
  document.getElementById("typing-lang").value = getSettings().typingLang;
  generateKeyboard();
});

function initNavigation() {
  document.querySelectorAll(".nav button").forEach(btn => {
    btn.addEventListener("click", () => {
      const section = btn.dataset.section;
      showSection(section);
    });
  });
  document.getElementById("interface-lang").addEventListener("change", (e) => {
    const lang = e.target.value;
    setLanguage(lang);
    saveSettings({ interfaceLang: lang });
  });
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    saveSettings({ theme: next });
    document.getElementById("theme-toggle").textContent = next === "dark" ? "🌙" : "☀️";
  });
}

function showSection(section) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.getElementById(section + "-section").classList.add("active");
  document.querySelectorAll(".nav button").forEach(b => b.classList.remove("active"));
  document.querySelector(`[data-section="${section}"]`).classList.add("active");
  currentSection = section;
  if (section === "dashboard") {
    renderDashboard(document.getElementById("dashboard-content"));
    setLanguage(getSettings().interfaceLang); // reapply translations
  }
}

function initTest() {
  const container = document.getElementById("typing-area");
  const modeSelect = document.getElementById("test-mode");
  const timeSelect = document.getElementById("time-limit");
  const wordSelect = document.getElementById("word-count");
  const quoteSelect = document.getElementById("quote-length");
  const langSelect = document.getElementById("typing-lang");
  const customText = document.getElementById("custom-text");
  const restartBtn = document.getElementById("restart-btn");

  function updateModeOptions() {
    const mode = modeSelect.value;
    document.querySelectorAll(".mode-option").forEach(el => el.style.display = "none");
    if (mode === "time") timeSelect.style.display = "inline-block";
    if (mode === "words") wordSelect.style.display = "inline-block";
    if (mode === "quote") quoteSelect.style.display = "inline-block";
    if (mode === "custom") customText.style.display = "block";
    else customText.style.display = "none";
  }

  modeSelect.addEventListener("change", updateModeOptions);
  updateModeOptions();

  function startNewTest() {
    if (engine) engine.destroy();
    const options = {
      mode: modeSelect.value,
      timeLimit: parseInt(timeSelect.value),
      wordCount: parseInt(wordSelect.value),
      quoteLength: quoteSelect.value,
      lang: langSelect.value,
      customText: customText.value,
      onUpdate: updateLiveStats,
      onFinish: showResults
    };
    engine = new TypingEngine(container, options);
    drawGraph([]);
  }

  restartBtn.addEventListener("click", startNewTest);
  langSelect.addEventListener("change", () => {
    saveSettings({ typingLang: langSelect.value });
    startNewTest();
  });
  [timeSelect, wordSelect, quoteSelect].forEach(el => el.addEventListener("change", startNewTest));
  customText.addEventListener("input", () => {
    if (modeSelect.value === "custom") startNewTest();
  });

  startNewTest();

  document.getElementById("retry-btn").addEventListener("click", () => {
    document.getElementById("results-modal").classList.remove("show");
    startNewTest();
  });
  document.getElementById("new-test-btn").addEventListener("click", () => {
    document.getElementById("results-modal").classList.remove("show");
    startNewTest();
  });
  document.getElementById("close-results").addEventListener("click", () => {
    document.getElementById("results-modal").classList.remove("show");
  });
}

function updateLiveStats(stats) {
  document.getElementById("live-wpm").textContent = `${stats.wpm} WPM`;
  document.getElementById("live-acc").textContent = `${stats.accuracy}%`;
  document.getElementById("live-time").textContent = `${Math.round(stats.elapsed || 0)}s`;
  if (stats.history) drawGraph(stats.history);
}

function showResults(stats) {
  const modal = document.getElementById("results-modal");
  const content = document.getElementById("results-stats");
  content.innerHTML = `
    <p><strong>${stats.wpm}</strong> WPM</p>
    <p>Accuracy: ${stats.accuracy}%</p>
    <p>Raw WPM: ${stats.rawWpm}</p>
    <p>Correct: ${stats.correctChars} | Incorrect: ${stats.incorrectChars}</p>
    <p>Duration: ${stats.duration}s | Words: ${stats.words}</p>
  `;
  drawResultsGraph(stats.history);
  modal.classList.add("show");
}

function drawGraph(history) {
  const canvas = document.getElementById("wpm-graph");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!history || history.length < 2) return;
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#f59e0b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const maxWpm = Math.max(...history.map(h => h.wpm), 50);
  history.forEach((h, i) => {
    const x = (i / (history.length - 1)) * canvas.width;
    const y = canvas.height - (h.wpm / maxWpm) * canvas.height;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function drawResultsGraph(history) {
  const canvas = document.getElementById("results-graph");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!history || history.length < 2) return;
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const maxWpm = Math.max(...history.map(h => h.wpm), 50);
  history.forEach((h, i) => {
    const x = (i / (history.length - 1)) * canvas.width;
    const y = canvas.height - (h.wpm / maxWpm) * (canvas.height - 20);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function initSettings() {
  const s = getSettings();
  document.getElementById("set-interface-lang").value = s.interfaceLang;
  document.getElementById("set-typing-lang").value = s.typingLang;
  document.getElementById("set-theme").value = s.theme;
  document.getElementById("set-accent").value = s.accent;
  document.getElementById("set-fontsize").value = s.fontSize;
  document.getElementById("set-sound").checked = s.sound;
  document.getElementById("set-livewpm").checked = s.liveWpm;
  document.getElementById("set-liveacc").checked = s.liveAccuracy;
  document.getElementById("set-smoothcaret").checked = s.smoothCaret;
  document.getElementById("set-blind").checked = s.blindMode;

  document.getElementById("save-settings").addEventListener("click", () => {
    const newS = {
      interfaceLang: document.getElementById("set-interface-lang").value,
      typingLang: document.getElementById("set-typing-lang").value,
      theme: document.getElementById("set-theme").value,
      accent: document.getElementById("set-accent").value,
      fontSize: parseInt(document.getElementById("set-fontsize").value),
      sound: document.getElementById("set-sound").checked,
      liveWpm: document.getElementById("set-livewpm").checked,
      liveAccuracy: document.getElementById("set-liveacc").checked,
      smoothCaret: document.getElementById("set-smoothcaret").checked,
      blindMode: document.getElementById("set-blind").checked
    };
    saveSettings(newS);
    setLanguage(newS.interfaceLang);
    document.documentElement.setAttribute("data-theme", newS.theme);
    alert("Settings saved!");
  });
}

function initLeaderboard() {
  const tbody = document.getElementById("leaderboard-body");
  tbody.innerHTML = sampleLeaderboard.map(row => `
    <tr>
      <td>${row.rank}</td>
      <td>${row.user}</td>
      <td>${row.wpm}</td>
      <td>${row.accuracy}%</td>
    </tr>
  `).join("");
}

function initTrain() {
  document.querySelectorAll(".train-modes button").forEach(btn => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.train;
      showSection("test");
      const modeSelect = document.getElementById("test-mode");
      if (type === "custom") {
        modeSelect.value = "custom";
      } else if (type === "punctuation") {
        modeSelect.value = "punctuation"; // will need handling
      } else if (type === "numbers") {
        modeSelect.value = "numbers";
      } else {
        modeSelect.value = "time";
      }
      modeSelect.dispatchEvent(new Event("change"));
      // For weak keys, daily etc., could enhance later with specific text
      if (engine) engine.restart();
    });
  });
}

function generateKeyboard() {
  const kb = document.getElementById("virtual-keyboard");
  const rows = [
    ["q","w","e","r","t","y","u","i","o","p"],
    ["a","s","d","f","g","h","j","k","l"],
    ["z","x","c","v","b","n","m"]
  ];
  rows.forEach(row => {
    const rowDiv = document.createElement("div");
    rowDiv.style.display = "flex";
    rowDiv.style.justifyContent = "center";
    rowDiv.style.gap = "6px";
    rowDiv.style.marginBottom = "6px";
    row.forEach(k => {
      const key = document.createElement("div");
      key.className = "key";
      key.textContent = k;
      key.dataset.key = k;
      rowDiv.appendChild(key);
    });
    kb.appendChild(rowDiv);
  });
  // Simple key highlight on press (global)
  document.addEventListener("keydown", (e) => {
    const keyEl = kb.querySelector(`[data-key="${e.key.toLowerCase()}"]`);
    if (keyEl) keyEl.classList.add("pressed");
  });
  document.addEventListener("keyup", (e) => {
    const keyEl = kb.querySelector(`[data-key="${e.key.toLowerCase()}"]`);
    if (keyEl) keyEl.classList.remove("pressed");
  });
}

// ESC restart global
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && engine && currentSection === "test") {
    engine.restart();
  }
});