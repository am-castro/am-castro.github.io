// Streamlined Auto Mode ("Modo Automático") Showcase Controller
// Smoothly walks the portfolio sections & highlights pinned projects + stack groups
// while the visitor plays 3D Nokia Snake uninterrupted.

export class AutoModeController {
  constructor({ i18n, onProjectHighlight, onStackHighlight, onStateChange }) {
    this.i18n = i18n;
    this.onProjectHighlight = onProjectHighlight;
    this.onStackHighlight = onStackHighlight;
    this.onStateChange = onStateChange;

    this.active = false;
    this.paused = false;
    this.speed = 1;
    this.stepIndex = 0;
    this.stepElapsed = 0;
    this.lastFrame = 0;
    this.rafId = null;

    this.steps = [
      { id: 'overview', selector: '#overview', labelKey: 'auto.step.overview', duration: 4200 },
      { id: 'proj-1', selector: '#projects', labelKey: 'auto.step.project1', duration: 4000, projectId: 'estoque-os' },
      { id: 'proj-2', selector: '#projects', labelKey: 'auto.step.project2', duration: 4000, projectId: 'glpi-sso' },
      { id: 'proj-3', selector: '#projects', labelKey: 'auto.step.project3', duration: 3800, projectId: 'ldap-manager' },
      { id: 'proj-4', selector: '#projects', labelKey: 'auto.step.project4', duration: 3800, projectId: 'keypiano' },
      { id: 'stack-lang', selector: '#stack', labelKey: 'auto.step.stack.languages', duration: 3600, stackGroup: 'languages' },
      { id: 'stack-fe', selector: '#stack', labelKey: 'auto.step.stack.frontend', duration: 3600, stackGroup: 'frontend-mobile' },
      { id: 'stack-be', selector: '#stack', labelKey: 'auto.step.stack.backend', duration: 3800, stackGroup: 'databases' },
      { id: 'exp', selector: '#experience', labelKey: 'auto.step.experience', duration: 4500 },
    ];
  }

  start() {
    this.active = true;
    this.paused = false;
    this.stepIndex = 0;
    this.stepElapsed = 0;
    this.enterStep(this.stepIndex);
    this.lastFrame = performance.now();
    this.tick();
    this.emit();
  }

  stop() {
    this.active = false;
    this.paused = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearHighlights();
    this.emit();
  }

  toggle() {
    if (this.active) this.stop();
    else this.start();
  }

  togglePause() {
    if (!this.active) return;
    this.paused = !this.paused;
    this.lastFrame = performance.now();
    this.emit();
  }

  cycleSpeed() {
    this.speed = this.speed === 1 ? 1.5 : 1;
    this.emit();
  }

  next() {
    if (!this.active) return;
    this.stepIndex = (this.stepIndex + 1) % this.steps.length;
    this.stepElapsed = 0;
    this.enterStep(this.stepIndex);
    this.emit();
  }

  prev() {
    if (!this.active) return;
    this.stepIndex = (this.stepIndex - 1 + this.steps.length) % this.steps.length;
    this.stepElapsed = 0;
    this.enterStep(this.stepIndex);
    this.emit();
  }

  clearHighlights() {
    document.querySelectorAll('.auto-spotlight').forEach((el) => el.classList.remove('auto-spotlight'));
    if (this.onProjectHighlight) this.onProjectHighlight(null);
    if (this.onStackHighlight) this.onStackHighlight(null);
  }

  enterStep(idx) {
    const step = this.steps[idx];
    this.clearHighlights();

    if (this.onProjectHighlight) this.onProjectHighlight(step.projectId || null);
    if (this.onStackHighlight) this.onStackHighlight(step.stackGroup || null);

    const target = document.querySelector(step.selector);
    if (target) {
      target.classList.add('auto-spotlight');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  tick() {
    if (!this.active) return;
    this.rafId = requestAnimationFrame(() => this.tick());
    const now = performance.now();
    const dt = now - this.lastFrame;
    this.lastFrame = now;

    if (this.paused) return;

    const step = this.steps[this.stepIndex];
    this.stepElapsed += dt * this.speed;

    if (this.stepElapsed >= step.duration) {
      this.stepIndex = (this.stepIndex + 1) % this.steps.length;
      this.stepElapsed = 0;
      this.enterStep(this.stepIndex);
    }

    this.emit();
  }

  getSnapshot() {
    const step = this.steps[this.stepIndex];
    const progress = step ? Math.min(1, this.stepElapsed / step.duration) : 0;
    return {
      active: this.active,
      paused: this.paused,
      speed: this.speed,
      stepIndex: this.stepIndex,
      totalSteps: this.steps.length,
      stepLabel: step ? this.i18n.t(step.labelKey) : '',
      progress,
    };
  }

  emit() {
    if (this.onStateChange) this.onStateChange(this.getSnapshot());
  }
}
