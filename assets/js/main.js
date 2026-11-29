import { PROFILE, SKILL_CATEGORIES, PROJECTS, SERVICES } from './data.js';
import { I18n } from './i18n.js';
import { RetroAudio } from './audio.js';
import { NokiaSnake3D, STAGES } from './snake3d.js';
import { AutoModeController } from './automode.js';

const i18n = new I18n();
const audio = new RetroAudio();

let activeSkillCat = 'frontend';
let activeProjectFilter = 'all';
let highlightedProjectId = null;
let snake = null;
let autoMode = null;

function createServiceIcon(type) {
  const icons = {
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    mobile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18h3"/></svg>',
    desktop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7.5 3v6c0 4.6-3.1 7.8-7.5 9-4.4-1.2-7.5-4.4-7.5-9V6L12 3z"/><path d="m9.2 12.2 2 2 3.8-4.2"/></svg>',
  };
  return icons[type] || icons.globe;
}

function createProjectVisual(project) {
  if (project.visual === 'image' && project.image) {
    return `
      <div class="project-visual project-visual--photo">
        <img src="${project.image}" alt="${i18n.lang === 'en' ? project.titleEn : project.titlePt}" loading="lazy" />
        <div class="project-visual__scrim"></div>
      </div>
    `;
  }

  if (project.visual === 'piano') {
    return `
      <div class="project-visual project-visual--art project-visual--piano" aria-hidden="true">
        <div class="mini-piano">
          <div class="mini-piano__whites">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="mini-piano__blacks">
            <span class="b1"></span><span class="b2"></span>
            <span class="b3"></span><span class="b4"></span><span class="b5"></span>
          </div>
        </div>
        <span class="visual-tag">C4 — B5 • WEB AUDIO API</span>
      </div>
    `;
  }

  if (project.visual === 'sso') {
    return `
      <div class="project-visual project-visual--art project-visual--sso" aria-hidden="true">
        <div class="sso-diagram">
          <span class="sso-node">GLPI</span>
          <span class="sso-wire"></span>
          <span class="sso-node sso-node--core">OIDC</span>
          <span class="sso-wire"></span>
          <span class="sso-node">IdP</span>
        </div>
        <span class="visual-tag">OAUTH 2.0 • SINGLE SIGN-ON</span>
      </div>
    `;
  }

  if (project.visual === 'ldap') {
    return `
      <div class="project-visual project-visual--art project-visual--ldap" aria-hidden="true">
        <div class="ldap-tree">
          <div class="ldap-row"><code>dc=corp,dc=local</code><span class="ldap-ok">AUDIT OK</span></div>
          <div class="ldap-row"><code>ou=engineering</code><span class="ldap-ok">RBAC</span></div>
          <div class="ldap-row"><code>cn=marcos.castro</code><span class="ldap-ok">TLS</span></div>
        </div>
        <span class="visual-tag">ACTIVE DIRECTORY • ZERO-EXPOSURE</span>
      </div>
    `;
  }

  return `
    <div class="project-visual project-visual--art project-visual--algo" aria-hidden="true">
      <pre class="algo-snippet">int solve(int n) {
  // O(n log n) • UECE CS
  return dp[n];
}</pre>
      <span class="visual-tag">C99 • URI / BEECROWD</span>
    </div>
  `;
}

function renderSkills() {
  const tabsEl = document.getElementById('skillTabs');
  const gridEl = document.getElementById('skillsGrid');
  if (!tabsEl || !gridEl) return;

  tabsEl.innerHTML = SKILL_CATEGORIES.map((cat) => `
    <button
      type="button"
      class="filter-pill ${cat.id === activeSkillCat ? 'is-active' : ''}"
      data-skill-cat="${cat.id}"
      aria-pressed="${cat.id === activeSkillCat}"
    >
      <span class="pill-dot" style="background:${cat.accent}"></span>
      ${i18n.t(cat.labelKey)}
    </button>
  `).join('');

  const current = SKILL_CATEGORIES.find((c) => c.id === activeSkillCat) || SKILL_CATEGORIES[0];
  gridEl.innerHTML = current.items.map((item) => `
    <article class="skill-card" style="--cat-accent:${current.accent}">
      <div class="skill-card__top">
        <h3 class="skill-card__name">${item.name}</h3>
        <span class="skill-tier skill-tier--${item.tier}">${i18n.t(`skills.tier.${item.tier}`)}</span>
      </div>
      <p class="skill-card__note">${i18n.lang === 'en' ? item.noteEn : item.notePt}</p>
    </article>
  `).join('');

  tabsEl.querySelectorAll('[data-skill-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSkillCat = btn.getAttribute('data-skill-cat');
      renderSkills();
    });
  });
}

function renderProjects() {
  const filterEl = document.getElementById('projectFilters');
  const gridEl = document.getElementById('projectsGrid');
  if (!filterEl || !gridEl) return;

  const filters = [
    { id: 'all', key: 'projects.filter.all' },
    { id: 'enterprise', key: 'projects.filter.enterprise' },
    { id: 'opensource', key: 'projects.filter.opensource' },
  ];

  filterEl.innerHTML = filters.map((f) => `
    <button
      type="button"
      class="filter-pill ${f.id === activeProjectFilter ? 'is-active' : ''}"
      data-project-filter="${f.id}"
      aria-pressed="${f.id === activeProjectFilter}"
    >
      ${i18n.t(f.key)}
    </button>
  `).join('');

  const list = activeProjectFilter === 'all'
    ? PROJECTS
    : PROJECTS.filter((p) => p.category === activeProjectFilter);

  gridEl.innerHTML = list.map((p) => {
    const title = i18n.lang === 'en' ? p.titleEn : p.titlePt;
    const desc = i18n.lang === 'en' ? p.descEn : p.descPt;
    const badge = i18n.lang === 'en' ? p.badgeEn : p.badgePt;
    const isSpot = highlightedProjectId === p.id;
    return `
      <article class="project-card ${isSpot ? 'is-spotlight' : ''}" data-project-id="${p.id}">
        ${createProjectVisual(p)}
        <div class="project-card__body">
          <div class="project-card__meta">
            <span class="project-badge">${badge}</span>
            <span class="project-year">${p.year}</span>
          </div>
          <h3 class="project-card__title">${title}</h3>
          <p class="project-card__desc">${desc}</p>
          <div class="project-card__tech">
            ${p.tech.map((t) => `<span>${t}</span>`).join('')}
          </div>
          <div class="project-card__footer">
            ${p.repoUrl
              ? `<a class="project-link" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">
                  ${i18n.t('projects.viewRepo')}
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M9 7h8v8"/></svg>
                 </a>`
              : `<span class="project-private">${i18n.t('projects.privateTag')}</span>`
            }
          </div>
        </div>
      </article>
    `;
  }).join('');

  filterEl.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProjectFilter = btn.getAttribute('data-project-filter');
      renderProjects();
    });
  });
}

function renderServices() {
  const gridEl = document.getElementById('servicesGrid');
  if (!gridEl) return;
  gridEl.innerHTML = SERVICES.map((s) => `
    <article class="service-card">
      <div class="service-card__head">
        <div class="service-icon">${createServiceIcon(s.icon)}</div>
        <span class="service-tag">${i18n.lang === 'en' ? s.tagEn : s.tagPt}</span>
      </div>
      <h3 class="service-card__title">${i18n.lang === 'en' ? s.titleEn : s.titlePt}</h3>
      <p class="service-card__desc">${i18n.lang === 'en' ? s.descEn : s.descPt}</p>
    </article>
  `).join('');
}

function renderStagePills(currentStageIdx) {
  const row = document.getElementById('stagePills');
  if (!row) return;
  row.innerHTML = STAGES.slice(0, 5).map((st, idx) => `
    <button
      type="button"
      class="stage-pill ${idx === currentStageIdx ? 'is-current' : ''} ${idx < currentStageIdx ? 'is-cleared' : ''}"
      data-stage-idx="${idx}"
      title="${i18n.t(st.nameKey)}"
    >
      F${st.id}
    </button>
  `).join('');

  row.querySelectorAll('[data-stage-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-stage-idx'));
      snake.selectStage(idx);
    });
  });
}

function updateGameUI(snap) {
  const scoreEl = document.getElementById('hudScore');
  const bestEl = document.getElementById('hudBest');
  const stageEl = document.getElementById('hudStage');
  const stageNameEl = document.getElementById('hudStageName');
  const goalEl = document.getElementById('hudGoal');
  const progressBar = document.getElementById('stageProgressFill');
  const overlay = document.getElementById('gameOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlaySub = document.getElementById('overlaySub');
  const overlayBtn = document.getElementById('overlayActionBtn');
  const camBtn = document.getElementById('btnCamera');
  const pauseBtn = document.getElementById('btnPauseGame');
  const bonusIndicator = document.getElementById('bonusIndicator');

  if (scoreEl) scoreEl.textContent = String(snap.score).padStart(4, '0');
  if (bestEl) bestEl.textContent = String(snap.highScore).padStart(4, '0');
  if (stageEl) stageEl.textContent = snap.stageIndex < 5 ? `${snap.stageNumber}/5` : 'INF';
  if (stageNameEl) stageNameEl.textContent = i18n.t(snap.stageNameKey);

  if (goalEl) {
    goalEl.textContent = Number.isFinite(snap.stageGoal)
      ? `${snap.eatenInStage}/${snap.stageGoal}`
      : `${snap.eatenInStage}/∞`;
  }
  if (progressBar) {
    const pct = Number.isFinite(snap.stageGoal)
      ? Math.min(100, (snap.eatenInStage / snap.stageGoal) * 100)
      : 100;
    progressBar.style.width = `${pct}%`;
  }

  if (bonusIndicator) {
    bonusIndicator.hidden = !snap.hasBonus;
  }

  if (camBtn) {
    const camKey = snap.cameraMode === 'iso'
      ? 'game.cam.iso'
      : (snap.cameraMode === 'dyn' ? 'game.cam.dyn' : 'game.cam.top');
    camBtn.textContent = i18n.t(camKey);
  }

  if (pauseBtn) {
    pauseBtn.textContent = snap.state === 'paused' ? i18n.t('game.resume') : i18n.t('game.pause');
  }

  renderStagePills(snap.stageIndex);

  if (!overlay) return;
  if (snap.state === 'playing') {
    overlay.classList.add('is-hidden');
  } else {
    overlay.classList.remove('is-hidden');
    if (snap.state === 'ready') {
      overlayTitle.textContent = i18n.t('game.ready.title');
      overlaySub.textContent = i18n.t('game.ready.sub');
      overlayBtn.textContent = i18n.t('game.start');
    } else if (snap.state === 'paused') {
      overlayTitle.textContent = i18n.t('game.paused.title');
      overlaySub.textContent = i18n.t('game.paused.sub');
      overlayBtn.textContent = i18n.t('game.resume');
    } else if (snap.state === 'stageClear') {
      overlayTitle.textContent = i18n.t('game.stageClear.title');
      overlaySub.textContent = i18n.t('game.stageClear.sub');
      overlayBtn.textContent = i18n.t('game.nextStage');
    } else if (snap.state === 'victory') {
      overlayTitle.textContent = i18n.t('game.victory.title');
      overlaySub.textContent = i18n.t('game.victory.sub');
      overlayBtn.textContent = i18n.t('game.nextStage');
    } else if (snap.state === 'gameover') {
      overlayTitle.textContent = i18n.t('game.gameover.title');
      overlaySub.textContent = i18n.t('game.gameover.sub');
      overlayBtn.textContent = i18n.t('game.playAgain');
    }
  }
}

let factTimeout = null;
function showFactTicker(fact) {
  const el = document.getElementById('lcdFactTicker');
  if (!el) return;
  el.textContent = `${fact.bonus ? '★ BONUS! ' : '+ '}${fact.text}`;
  el.classList.add('is-visible');
  if (factTimeout) clearTimeout(factTimeout);
  factTimeout = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2600);
}

function updateAutoModeUI(snap) {
  const bar = document.getElementById('autoModeBar');
  const stepEl = document.getElementById('autoStepLabel');
  const counterEl = document.getElementById('autoStepCounter');
  const fillEl = document.getElementById('autoProgressFill');
  const pauseBtn = document.getElementById('autoPauseBtn');
  const speedBtn = document.getElementById('autoSpeedBtn');
  const navBtn = document.getElementById('navAutoModeBtn');
  const heroBtn = document.getElementById('heroAutoModeBtn');
  const consoleBtn = document.getElementById('consoleAutoModeBtn');

  if (bar) bar.classList.toggle('is-active', snap.active);
  if (stepEl) stepEl.textContent = snap.stepLabel;
  if (counterEl) counterEl.textContent = `${snap.stepIndex + 1}/${snap.totalSteps}`;
  if (fillEl) fillEl.style.width = `${Math.round(snap.progress * 100)}%`;
  if (pauseBtn) pauseBtn.textContent = snap.paused ? '▶' : '❚❚';
  if (speedBtn) speedBtn.textContent = `${snap.speed}x`;

  if (navBtn) {
    navBtn.classList.toggle('is-active', snap.active);
    navBtn.querySelector('.btn-label').textContent = snap.active
      ? i18n.t('nav.automode.stop')
      : i18n.t('nav.automode');
  }
  if (heroBtn) {
    heroBtn.classList.toggle('is-active', snap.active);
    heroBtn.querySelector('.btn-label').textContent = snap.active
      ? i18n.t('hero.cta.auto.active')
      : i18n.t('hero.cta.auto');
  }
  if (consoleBtn) {
    consoleBtn.classList.toggle('is-active', snap.active);
    consoleBtn.querySelector('.btn-label').textContent = snap.active
      ? i18n.t('game.autoBtn.on')
      : i18n.t('game.autoBtn');
  }
}

function bindControls() {
  // Language switcher
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      i18n.setLang(btn.getAttribute('data-lang-btn'));
      updateLangButtons();
    });
  });

  // Auto mode buttons
  const toggleAuto = () => {
    audio.playClick();
    autoMode.toggle();
  };
  document.getElementById('navAutoModeBtn')?.addEventListener('click', toggleAuto);
  document.getElementById('heroAutoModeBtn')?.addEventListener('click', toggleAuto);
  document.getElementById('consoleAutoModeBtn')?.addEventListener('click', toggleAuto);

  document.getElementById('autoPauseBtn')?.addEventListener('click', () => autoMode.togglePause());
  document.getElementById('autoNextBtn')?.addEventListener('click', () => autoMode.next());
  document.getElementById('autoPrevBtn')?.addEventListener('click', () => autoMode.prev());
  document.getElementById('autoSpeedBtn')?.addEventListener('click', () => autoMode.cycleSpeed());
  document.getElementById('autoStopBtn')?.addEventListener('click', () => autoMode.stop());

  // Game buttons
  document.getElementById('overlayActionBtn')?.addEventListener('click', () => snake.start());
  document.getElementById('btnPauseGame')?.addEventListener('click', () => snake.togglePause());
  document.getElementById('btnRestartGame')?.addEventListener('click', () => snake.restart(0));
  document.getElementById('btnCamera')?.addEventListener('click', () => snake.cycleCamera());
  document.getElementById('dpadOkBtn')?.addEventListener('click', () => {
    if (snake.state === 'playing' || snake.state === 'paused') {
      snake.togglePause();
    } else {
      snake.start();
    }
  });

  const soundBtn = document.getElementById('btnSound');
  const syncSoundBtn = () => {
    if (!soundBtn) return;
    soundBtn.textContent = audio.enabled ? 'SFX ON' : 'SFX OFF';
    soundBtn.classList.toggle('is-muted', !audio.enabled);
  };
  syncSoundBtn();
  soundBtn?.addEventListener('click', () => {
    audio.toggle();
    syncSoundBtn();
  });

  // Tactile Nokia D-Pad buttons
  document.querySelectorAll('[data-dir]').forEach((btn) => {
    const handler = (e) => {
      e.preventDefault();
      const dir = btn.getAttribute('data-dir');
      if (dir === 'up') snake.queueDirection(0, -1);
      else if (dir === 'down') snake.queueDirection(0, 1);
      else if (dir === 'left') snake.queueDirection(-1, 0);
      else if (dir === 'right') snake.queueDirection(1, 0);
    };
    btn.addEventListener('pointerdown', handler);
  });

  // Touch swipe on 3D LCD canvas
  const viewport = document.getElementById('snakeViewport');
  if (viewport) {
    let sx = 0;
    let sy = 0;
    viewport.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    viewport.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.hypot(dx, dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        snake.queueDirection(dx > 0 ? 1 : -1, 0);
      } else {
        snake.queueDirection(0, dy > 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  // Keyboard controls (ignore when typing in inputs/textarea)
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const k = e.key;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') {
      e.preventDefault();
      snake.queueDirection(0, -1);
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      e.preventDefault();
      snake.queueDirection(0, 1);
    } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
      e.preventDefault();
      snake.queueDirection(-1, 0);
    } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
      e.preventDefault();
      snake.queueDirection(1, 0);
    } else if (k === ' ') {
      if (snake.state === 'playing' || snake.state === 'paused') {
        e.preventDefault();
        snake.togglePause();
      }
    } else if (k === 'Enter') {
      if (snake.state !== 'playing') {
        snake.start();
      }
    } else if (k === 'r' || k === 'R') {
      snake.restart(0);
    }
  });

  // Mobile console drawer toggle
  const consolePanel = document.getElementById('snakeConsolePanel');
  const openBtn = document.getElementById('mobileGameFab');
  const closeBtn = document.getElementById('mobileCloseConsole');
  openBtn?.addEventListener('click', () => {
    consolePanel?.classList.add('is-mobile-open');
    document.body.classList.add('is-console-open');
    setTimeout(() => snake.resize(), 120);
  });
  closeBtn?.addEventListener('click', () => {
    consolePanel?.classList.remove('is-mobile-open');
    document.body.classList.remove('is-console-open');
  });

  // Copy email button
  const copyBtn = document.getElementById('copyEmailBtn');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PROFILE.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const label = copyBtn.querySelector('span');
    if (label) {
      label.textContent = i18n.t('contact.copied');
      setTimeout(() => {
        label.textContent = i18n.t('contact.copy');
      }, 2000);
    }
  });

  // Quick mailto form
  const form = document.getElementById('quickMailForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName')?.value.trim() || '';
    const subject = document.getElementById('contactSubject')?.value.trim() || 'Contato via Portfólio';
    const message = document.getElementById('contactMessage')?.value.trim() || '';
    const body = `${message}\n\n— ${name}`;
    const href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
  });

  // Resize observer for 3D canvas
  window.addEventListener('resize', () => snake?.resize());
  const vp = document.getElementById('snakeViewport');
  if (vp && 'ResizeObserver' in window) {
    new ResizeObserver(() => snake?.resize()).observe(vp);
  }
}

function updateLangButtons() {
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.getAttribute('data-lang-btn') === i18n.lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function bootstrap() {
  const canvas = document.getElementById('snakeCanvas');

  snake = new NokiaSnake3D({
    canvas,
    audio,
    i18n,
    onStateChange: updateGameUI,
    onFact: showFactTicker,
  });

  autoMode = new AutoModeController({
    i18n,
    onSkillCategory: (catId) => {
      activeSkillCat = catId;
      renderSkills();
    },
    onProjectHighlight: (projectId) => {
      if (projectId && activeProjectFilter !== 'all') {
        activeProjectFilter = 'all';
      }
      highlightedProjectId = projectId;
      renderProjects();
    },
    onStateChange: updateAutoModeUI,
  });

  i18n.onChange(() => {
    renderSkills();
    renderProjects();
    renderServices();
    updateGameUI(snake.getSnapshot());
    updateAutoModeUI(autoMode.getSnapshot());
  });

  i18n.setLang(i18n.lang);
  updateLangButtons();
  bindControls();

  // Expose debug handle for automated verification
  window.__PORTFOLIO__ = { snake, autoMode, i18n };
}

document.addEventListener('DOMContentLoaded', bootstrap);
