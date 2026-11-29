// Curated Auto Mode ("Modo Automático") Showcase Controller
// Smoothly walks the portfolio sections, cycles skill categories, and spotlights projects
// while keeping the visitor free to play 3D Nokia Snake uninterrupted.

export class AutoModeController {
  constructor({ i18n, onSkillCategory, onProjectHighlight, onStateChange }) {
    this.i18n = i18n;
    this.onSkillCategory = onSkillCategory;
    this.onProjectHighlight = onProjectHighlight;
    this.onStateChange = onStateChange;

    this.active = false;
    this.paused = false;
    this.speed = 1; // 1x or 1.5x
    this.stepIndex = 0;
    this.stepElapsed = 0;
    this.lastFrame = 0;
    this.rafId = null;
    this.isProgrammaticScroll = false;

    this.steps = [
      { id: 'hero', selector: '#inicio', labelKey: 'auto.step.hero', duration: 4800 },
      { id: 'about', selector: '#sobre', labelKey: 'auto.step.about', duration: 5400 },
      { id: 'skills-fe', selector: '#skills', labelKey: 'auto.step.skills.frontend', duration: 4200, skillCat: 'frontend' },
      { id: 'skills-be', selector: '#skills', labelKey: 'auto.step.skills.backend', duration: 4200, skillCat: 'backend' },
      { id: 'skills-mp', selector: '#skills', labelKey: 'auto.step.skills.multiplatform', duration: 3800, skillCat: 'multiplatform' },
      { id: 'skills-data', selector: '#skills', labelKey: 'auto.step.skills.data', duration: 4000, skillCat: 'data' },
      { id: 'projects-1', selector: '#projetos', labelKey: 'auto.step.projects', duration: 4400, projectId: 'keypiano' },
      { id: 'projects-2', selector: '#projetos', labelKey: 'auto.step.projects', duration: 4200, projectId: 'estoque-os' },
      { id: 'projects-3', selector: '#projetos', labelKey: 'auto.step.projects', duration: 4200, projectId: 'glpi-sso' },
      { id: 'services', selector: '#servicos', labelKey: 'auto.step.services', duration: 4800 },
      { id: 'contact', selector: '#contato', labelKey: 'auto.step.contact', duration: 5000 },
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
    if (this.active) {
      this.stop();
    } else {
      this.start();
    }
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
  }

  enterStep(idx) {
    const step = this.steps[idx];
    this.clearHighlights();

    if (step.skillCat && this.onSkillCategory) {
      this.onSkillCategory(step.skillCat);
    }
    if (this.onProjectHighlight) {
      this.onProjectHighlight(step.projectId || null);
    }

    const target = document.querySelector(step.selector);
    if (target) {
      target.classList.add('auto-spotlight');
      this.isProgrammaticScroll = true;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        this.isProgrammaticScroll = false;
      }, 900);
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
