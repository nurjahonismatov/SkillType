// typing-engine.js - Accurate real-time typing test engine
import { generateWords, getQuote, getSpecialText } from './languages.js';
import { saveTestResult } from './statistics.js';

export class TypingEngine {
  constructor(container, options = {}) {
    this.container = container;
    this.text = "";
    this.userInput = "";
    this.currentIndex = 0;
    this.startTime = null;
    this.endTime = null;
    this.isRunning = false;
    this.isFinished = false;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.extraChars = 0;
    this.missedChars = 0;
    this.mistakes = {}; // char -> count
    this.wpmHistory = [];
    this.options = {
      mode: "time", // time, words, quote, custom
      timeLimit: 60,
      wordCount: 25,
      quoteLength: "medium",
      lang: "en",
      customText: "",
      ...options
    };
    this.onUpdate = options.onUpdate || (() => {});
    this.onFinish = options.onFinish || (() => {});
    this.init();
  }

  init() {
    this.generateText();
    this.render();
    this.attachListeners();
  }

  generateText() {
    const { mode, wordCount, quoteLength, lang, customText, timeLimit } = this.options;
    if (mode === "words") {
      this.text = generateWords(lang, wordCount);
    } else if (mode === "quote") {
      this.text = getQuote(lang, quoteLength);
    } else if (mode === "custom" && customText) {
      this.text = customText.trim();
    } else if (mode === "time") {
      // Generate enough words for time mode (approx 5-10 words per second max)
      this.text = generateWords(lang, 200);
    } else if (mode === "punctuation") {
      this.text = getSpecialText(lang, "punctuation");
    } else if (mode === "numbers") {
      this.text = getSpecialText(lang, "numbers");
    } else {
      this.text = generateWords(lang, 50);
    }
    this.userInput = "";
    this.currentIndex = 0;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.extraChars = 0;
    this.missedChars = 0;
    this.mistakes = {};
    this.wpmHistory = [];
    this.isFinished = false;
    this.isRunning = false;
    this.startTime = null;
  }

  render() {
    this.container.innerHTML = "";
    const words = this.text.split(" ");
    words.forEach((word, wIdx) => {
      const wordSpan = document.createElement("span");
      wordSpan.className = "word";
      for (let i = 0; i < word.length; i++) {
        const charSpan = document.createElement("span");
        charSpan.className = "char";
        charSpan.textContent = word[i];
        charSpan.dataset.index = this.getGlobalIndex(wIdx, i);
        wordSpan.appendChild(charSpan);
      }
      // Space after word except last
      if (wIdx < words.length - 1) {
        const space = document.createElement("span");
        space.className = "char space";
        space.textContent = " ";
        space.dataset.index = this.getGlobalIndex(wIdx, word.length);
        wordSpan.appendChild(space);
      }
      this.container.appendChild(wordSpan);
    });
    this.updateHighlight();
  }

  getGlobalIndex(wordIdx, charIdx) {
    const words = this.text.split(" ");
    let idx = 0;
    for (let i = 0; i < wordIdx; i++) {
      idx += words[i].length + 1; // +1 for space
    }
    return idx + charIdx;
  }

  attachListeners() {
    document.addEventListener("keydown", this.handleKeyDown.bind(this));
  }

  handleKeyDown(e) {
    if (this.isFinished) return;
    if (e.key === "Escape") {
      this.restart();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      return;
    }
    if (!this.isRunning && e.key.length === 1) {
      this.start();
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      if (this.currentIndex > 0) {
        this.currentIndex--;
        this.userInput = this.userInput.slice(0, -1);
        this.updateHighlight();
        this.onUpdate(this.getLiveStats());
      }
      return;
    }
    if (e.key.length === 1) {
      e.preventDefault();
      const expected = this.text[this.currentIndex];
      if (expected === undefined) return;
      this.userInput += e.key;
      if (e.key === expected) {
        this.correctChars++;
      } else {
        this.incorrectChars++;
        this.mistakes[expected] = (this.mistakes[expected] || 0) + 1;
      }
      this.currentIndex++;
      this.updateHighlight();
      this.recordWpm();
      this.onUpdate(this.getLiveStats());
      // Check finish conditions
      if (this.options.mode === "time" && this.getElapsed() >= this.options.timeLimit) {
        this.finish();
      } else if (this.currentIndex >= this.text.length) {
        this.finish();
      }
    }
  }

  start() {
    this.isRunning = true;
    this.startTime = Date.now();
  }

  getElapsed() {
    if (!this.startTime) return 0;
    return (Date.now() - this.startTime) / 1000;
  }

  recordWpm() {
    const elapsed = this.getElapsed();
    if (elapsed > 0) {
      const wpm = Math.round((this.correctChars / 5) / (elapsed / 60));
      this.wpmHistory.push({ time: elapsed, wpm });
    }
  }

  getLiveStats() {
    const elapsed = this.getElapsed() || 0.1;
    const wpm = Math.round((this.correctChars / 5) / (elapsed / 60));
    const rawWpm = Math.round(((this.correctChars + this.incorrectChars) / 5) / (elapsed / 60));
    const total = this.correctChars + this.incorrectChars;
    const accuracy = total > 0 ? Math.round((this.correctChars / total) * 100) : 100;
    return { wpm, rawWpm, accuracy, correct: this.correctChars, incorrect: this.incorrectChars, elapsed };
  }

  updateHighlight() {
    const chars = this.container.querySelectorAll(".char");
    chars.forEach((char, i) => {
      char.classList.remove("correct", "incorrect", "current", "extra");
      if (i < this.currentIndex) {
        if (this.userInput[i] === this.text[i]) {
          char.classList.add("correct");
        } else {
          char.classList.add("incorrect");
        }
      } else if (i === this.currentIndex) {
        char.classList.add("current");
      }
    });
    // Auto scroll
    const current = this.container.querySelector(".current");
    if (current) {
      current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  finish() {
    this.isFinished = true;
    this.isRunning = false;
    this.endTime = Date.now();
    const stats = this.getFinalStats();
    saveTestResult({
      ...stats,
      lang: this.options.lang,
      mode: this.options.mode,
      date: new Date().toISOString(),
      mistakes: this.mistakes
    });
    this.onFinish(stats);
  }

  getFinalStats() {
    const elapsed = this.getElapsed();
    const wpm = Math.round((this.correctChars / 5) / (elapsed / 60));
    const rawWpm = Math.round(((this.correctChars + this.incorrectChars) / 5) / (elapsed / 60));
    const totalAttempted = this.correctChars + this.incorrectChars;
    const accuracy = totalAttempted > 0 ? Math.round((this.correctChars / totalAttempted) * 100) : 100;
    const wordsTyped = Math.floor(this.correctChars / 5);
    return {
      wpm,
      rawWpm,
      accuracy,
      correctChars: this.correctChars,
      incorrectChars: this.incorrectChars,
      extraChars: this.extraChars,
      missedChars: this.text.length - this.currentIndex,
      words: wordsTyped,
      duration: Math.round(elapsed),
      history: this.wpmHistory
    };
  }

  restart() {
    this.generateText();
    this.render();
    this.onUpdate({ wpm: 0, accuracy: 100 });
  }

  destroy() {
    document.removeEventListener("keydown", this.handleKeyDown.bind(this));
  }
}