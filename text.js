// Gesture to text: hold a gesture to add its word to a sentence. Pure logic, tested in Node.
//
// A word is added only after the gesture has been held for `holdMs` (default 0.8 s), so a hand
// passing through a pose does not type anything. After a word is added, the gesture must be
// released (a different gesture, or the hand leaving the frame) before it can add again.

export const DEFAULT_WORDS = {
  "Open Palm": "Hello",
  "Thumbs Up": "Yes",
  "Fist": "No",
  "Peace": "Thank you",
  "Pointing": "I need help",
};

export const MAX_WORD_LENGTH = 40;

/** Keep only known gestures with a short, non-empty string. Anything else falls back to the default. */
export function cleanWords(input) {
  const out = {};
  for (const g of Object.keys(DEFAULT_WORDS)) {
    const v = input && Object.prototype.hasOwnProperty.call(input, g) ? input[g] : undefined;
    out[g] = typeof v === "string" ? v.trim().slice(0, MAX_WORD_LENGTH) : DEFAULT_WORDS[g];
  }
  return out;
}

export class WordBuilder {
  constructor({ holdMs = 800 } = {}) {
    this.holdMs = holdMs;
    this.reset();
  }

  reset() {
    this.current = null;
    this.since = 0;
    this.fired = false;
  }

  /**
   * gesture: smoothed gesture name; t: time in ms; words: gesture -> text.
   * Returns { word, progress, gesture }: `word` is set on the frame a word is added,
   * `progress` is 0..1 for a hold-to-confirm bar, `gesture` is the gesture being held (or null).
   */
  update(gesture, t, words) {
    if (gesture !== this.current) {
      this.current = gesture;
      this.since = t;
      this.fired = false;
    }
    const text = Object.prototype.hasOwnProperty.call(words, gesture) ? words[gesture] : "";
    if (!text) return { word: null, progress: 0, gesture: null };
    const progress = Math.min(1, (t - this.since) / this.holdMs);
    if (!this.fired && progress >= 1) {
      this.fired = true;
      return { word: text, progress: 1, gesture };
    }
    return { word: null, progress: this.fired ? 1 : progress, gesture };
  }
}

export class Sentence {
  constructor(maxWords = 30) {
    this.words = [];
    this.maxWords = maxWords;
  }
  add(word) {
    if (this.words.length >= this.maxWords) this.words.shift();
    this.words.push(word);
  }
  backspace() { return this.words.pop(); }
  clear() { this.words = []; }
  text() { return this.words.join(" "); }
}
