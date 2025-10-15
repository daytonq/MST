
export class Animator {
  constructor({ onApply, onHighlight, onFinish }) {
    this.steps = []; this.index = 0; this.timer = null; this.speed = 1;
    this.onApply = onApply; this.onHighlight = onHighlight; this.onFinish = onFinish;
  }
  setSteps(steps) { this.stop(); this.steps = steps || []; this.index = 0; }
  reset() { this.stop(); this.index = 0; }
  step() {
    if (this.index >= this.steps.length) { if (this.onFinish) this.onFinish(); return; }
    const s = this.steps[this.index++];
    if (this.onHighlight) this.onHighlight(s);
    if (s.type === 'take' && this.onApply) { this.onApply(s); }
  }
  play() {
    if (this.timer) return;
    const tick = () => {
      if (this.index >= this.steps.length) { this.stop(); if (this.onFinish) this.onFinish(); return; }
      this.step();
      const interval = 60 / this.speed;
      this.timer = setTimeout(tick, interval);
    };
    tick();
  }
  stop() { if (this.timer) { clearTimeout(this.timer); this.timer = null; } }
  setSpeed(v) { this.speed = Math.max(0.1, +v || 1); }
}
