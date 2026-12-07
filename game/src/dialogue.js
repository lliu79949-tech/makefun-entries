// Dialogue runner for The Night Ferry: a queue of spoken lines with a typewriter reveal,
// plus clickable choice menus for talking to Old Tam. The UI layer draws what this holds.

export const SPEAKERS = {
  wren: { name: 'Wren', colour: '#ffd98a' },
  tam: { name: 'Old Tam', colour: '#a8d8b9' },
  narration: { name: '', colour: '#cfdaf0' },
  sign: { name: 'Sign', colour: '#e8dcc0' },
};

export class DialogueRunner {
  constructor() {
    this.queue = [];
    this.current = null; // { speaker, text, shown, done }
    this.choices = null; // [{ label, run }]
    this.onFinish = null;
    this.charTimer = 0;
  }

  get active() {
    return Boolean(this.current || this.choices || this.queue.length);
  }

  /** Queue lines: [{ speaker, text }] or plain strings for Wren. Calls onFinish at the end. */
  say(lines, onFinish = null) {
    const normalised = (Array.isArray(lines) ? lines : [lines]).map((line) =>
      typeof line === 'string' ? { speaker: 'wren', text: line } : line,
    );
    this.queue.push(...normalised);
    if (onFinish) this.onFinish = onFinish;
    if (!this.current && !this.choices) this.advance();
  }

  /** Show a choice menu; each choice runs its callback when picked. */
  ask(choices) {
    this.choices = choices;
  }

  advance() {
    if (this.queue.length === 0) {
      this.current = null;
      const finish = this.onFinish;
      this.onFinish = null;
      if (finish) finish();
      return;
    }
    const next = this.queue.shift();
    this.current = { speaker: next.speaker, text: next.text, shown: 0, done: false };
    this.charTimer = 0;
  }

  /** Click handling: complete the line, or move to the next. Returns true if consumed. */
  click() {
    if (this.choices) return true;
    if (!this.current) return false;
    if (!this.current.done) {
      this.current.shown = this.current.text.length;
      this.current.done = true;
    } else {
      this.advance();
    }
    return true;
  }

  pick(index) {
    if (!this.choices || !this.choices[index]) return;
    const choice = this.choices[index];
    this.choices = null;
    choice.run();
  }

  update(dt) {
    if (!this.current || this.current.done) return;
    this.charTimer += dt;
    const charsPerSecond = 46;
    this.current.shown = Math.min(
      this.current.text.length,
      Math.floor(this.charTimer * charsPerSecond),
    );
    if (this.current.shown >= this.current.text.length) this.current.done = true;
  }

  visibleText() {
    if (!this.current) return '';
    return this.current.text.slice(0, this.current.shown);
  }
}
