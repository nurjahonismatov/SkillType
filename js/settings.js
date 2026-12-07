// settings.js - Manage user settings with localStorage
const defaultSettings = {
  interfaceLang: "en",
  typingLang: "en",
  theme: "dark",
  accent: "#f59e0b", // amber
  fontSize: 24,
  fontFamily: "JetBrains Mono",
  sound: true,
  liveWpm: true,
  liveAccuracy: true,
  smoothCaret: true,
  blindMode: false,
  confidenceMode: false,
  restartConfirm: true
};

export let settings = { ...defaultSettings };

export function loadSettings() {
  const saved = localStorage.getItem("keyflow_settings");
  if (saved) {
    settings = { ...defaultSettings, ...JSON.parse(saved) };
  }
  applySettings();
  return settings;
}

export function saveSettings(newSettings) {
  settings = { ...settings, ...newSettings };
  localStorage.setItem("keyflow_settings", JSON.stringify(settings));
  applySettings();
}

export function applySettings() {
  document.documentElement.setAttribute("data-theme", settings.theme);
  document.documentElement.style.setProperty("--accent", settings.accent);
  document.documentElement.style.setProperty("--font-size", settings.fontSize + "px");
  document.body.style.fontFamily = settings.fontFamily === "system" ? "sans-serif" : "'Inter', sans-serif";
  // Typing area font
  const typingArea = document.getElementById("typing-area");
  if (typingArea) {
    typingArea.style.fontSize = settings.fontSize + "px";
    typingArea.style.fontFamily = "'JetBrains Mono', monospace";
  }
  // Update UI toggles if exist
  updateSettingsUI();
}

function updateSettingsUI() {
  // Will be called after DOM ready in app.js
}

export function getSettings() {
  return settings;
}