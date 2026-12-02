import { PROFILE, LANG_COLORS, STACK_GROUPS, PROJECTS, EXPERIENCE } from './data.js';
import { I18n } from './i18n.js';
import { RetroAudio } from './audio.js';
import { NokiaSnake3D, STAGES } from './snake3d.js';
import { AutoModeController } from './automode.js';

const i18n = new I18n();
const audio = new RetroAudio();

let highlightedProjectId = null;
let highlightedStackGroup = null;
let snake = null;
let autoMode = null;

const CONTRIB_TEXT = 'ANTONIO MARCOS';
const CONTRIB_FONT = {
  A: ['010', '101', '111', '101', '101'],
  N: ['101', '111', '111', '111', '101'],
  T: ['111', '010', '010', '010', '010'],
  O: ['010', '101', '101', '101', '010'],
  I: ['1', '1', '1', '1', '1'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  R: ['110', '101', '110', '101', '101'],
  C: ['011', '100', '100', '100', '011'],
  S: ['011', '100', '010', '001', '110'],
  ' ': ['00', '00', '00', '00', '00']
};

function buildContribColumns(text) {
  const columns = [];
  [...text].forEach((ch, i) => {
    const glyph = CONTRIB_FONT[ch];
    if (!glyph) return;
    if (i > 0) columns.push([0, 0, 0, 0, 0]);
    for (let x = 0; x < glyph[0].length; x++) {
      columns.push(glyph.map((row) => Number(row[x])));
    }
  });
  return columns;
}

function renderContributionGraph() {
  const grid = document.getElementById('contribGrid');
  if (!grid) return;
  const rows = 5;
  const margin = 1;
  const textCols = buildContribColumns(CONTRIB_TEXT);
  const empty = [0, 0, 0, 0, 0];
  const columns = [...Array(margin).fill(empty), ...textCols, ...Array(margin).fill(empty)];
  const cells = [];
  columns.forEach((col, c) => {
    for (let r = 0; r < rows; r++) {
      // Deterministic mix of green shades for lit pixels
      const level = col[r] ? 2 + ((c * 3 + r * 5) % 3) : 0;
      cells.push(`<span class="contrib-cell l${level}" data-idx="${c * rows + r}"></span>`);
    }
  });
  grid.style.setProperty('--contrib-cols', columns.length);
  grid.innerHTML = cells.join('');
}

function pulseContributionCell() {
  const cells = document.querySelectorAll('#contribGrid .contrib-cell:not(.l0)');
  if (!cells.length) return;
  const target = cells[Math.floor(Math.random() * cells.length)];
  target.classList.add('is-pop');
  setTimeout(() => target.classList.remove('is-pop'), 520);
}

function renderProjects() {
  const gridEl = document.getElementById('projectsGrid');
  if (!gridEl) return;

  gridEl.innerHTML = PROJECTS.map((p) => {
    const lang = i18n.lang;
    const title = p.title[lang] || p.title.pt;
    const desc = p.desc[lang] || p.desc.pt;
    const vis = p.visibility[lang] || p.visibility.pt;
    const bullets = p.highlights[lang] || p.highlights.pt;
    const dotColor = LANG_COLORS[p.primaryLang] || '#0969da';
    const isSpot = highlightedProjectId === p.id;

    return `
      <article class="repo-card ${isSpot ? 'is-spotlight' : ''}" data-project-id="${p.id}">
        <div class="repo-card__top">
          <div class="repo-card__name-wrap">
            <svg class="repo-icon" viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
              <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"/>
            </svg>
            ${p.repoUrl
              ? `<a class="repo-card__repo" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">${p.repoName}</a>`
              : `<span class="repo-card__repo repo-card__repo--static">${p.repoName}</span>`
            }
          </div>
          <span class="gh-pill">${vis}</span>
        </div>

        <h3 class="repo-card__title">${title}</h3>
        <p class="repo-card__desc">${desc}</p>

        <ul class="repo-card__bullets">
          ${bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>

        <div class="repo-card__footer">
          <div class="repo-card__langs">
            <span class="lang-item">
              <i class="lang-dot" style="background:${dotColor}"></i>
              ${p.primaryLang}
            </span>
            ${p.tech.filter((t) => t !== p.primaryLang).slice(0, 4).map((t) => `<span class="tech-tag">${t}</span>`).join('')}
          </div>

          <div class="repo-card__meta-right">
            <span class="repo-year">${p.year}</span>
            ${p.repoUrl
              ? `<a class="repo-action" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">${i18n.t('projects.viewCode')} ↗</a>`
              : ''
            }
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderStack() {
  const container = document.getElementById('stackMatrix');
  if (!container) return;

  container.innerHTML = STACK_GROUPS.map((group) => {
    const isSpot = highlightedStackGroup === group.id;
    return `
      <div class="stack-group ${isSpot ? 'is-spotlight' : ''}" data-stack-group="${group.id}">
        <div class="stack-group__head">
          <h3 class="stack-group__title">${i18n.t(group.titleKey)}</h3>
          <span class="stack-group__count">${group.items.length}</span>
        </div>
        <div class="stack-pills">
          ${group.items.map((tech) => {
            const color = LANG_COLORS[tech] || '#57606a';
            return `
              <span class="stack-pill">
                <i class="lang-dot" style="background:${color}"></i>
                ${tech}
              </span>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function renderExperience() {
  const listEl = document.getElementById('experienceList');
  if (!listEl) return;
  const lang = i18n.lang;

  listEl.innerHTML = EXPERIENCE.map((item) => `
    <article class="timeline-item">
      <div class="timeline-node" aria-hidden="true"></div>
      <div class="timeline-body">
        <div class="timeline-head">
          <div>
            <h3 class="timeline-role">${item.role[lang] || item.role.pt}</h3>
            <div class="timeline-org">${item.org} · ${item.location}</div>
          </div>
          <span class="gh-pill">${item.period[lang] || item.period.pt}</span>
        </div>
        <p class="timeline-summary">${item.summary[lang] || item.summary.pt}</p>
      </div>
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

  if (bonusIndicator) bonusIndicator.hidden = !snap.hasBonus;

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
  pulseContributionCell();
  if (!el) return;
  el.textContent = `${fact.bonus ? '★ BONUS! ' : '+ '}${fact.text}`;
  el.classList.add('is-visible');
  if (factTimeout) clearTimeout(factTimeout);
  factTimeout = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2500);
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
      ? i18n.t('profile.cta.auto.active')
      : i18n.t('profile.cta.auto');
  }
  if (consoleBtn) {
    consoleBtn.classList.toggle('is-active', snap.active);
    consoleBtn.querySelector('.btn-label').textContent = snap.active
      ? i18n.t('game.autoBtn.on')
      : i18n.t('game.autoBtn');
  }
}

function bindControls() {
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      i18n.setLang(btn.getAttribute('data-lang-btn'));
      updateLangButtons();
    });
  });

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

  document.getElementById('overlayActionBtn')?.addEventListener('click', () => snake.start());
  document.getElementById('btnPauseGame')?.addEventListener('click', () => snake.togglePause());
  document.getElementById('btnRestartGame')?.addEventListener('click', () => snake.restart(0));
  document.getElementById('btnCamera')?.addEventListener('click', () => snake.cycleCamera());
  document.getElementById('dpadOkBtn')?.addEventListener('click', () => {
    if (snake.state === 'playing' || snake.state === 'paused') snake.togglePause();
    else snake.start();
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

  document.querySelectorAll('[data-dir]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const dir = btn.getAttribute('data-dir');
      if (dir === 'up') snake.queueDirection(0, -1);
      else if (dir === 'down') snake.queueDirection(0, 1);
      else if (dir === 'left') snake.queueDirection(-1, 0);
      else if (dir === 'right') snake.queueDirection(1, 0);
    });
  });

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
      if (Math.abs(dx) > Math.abs(dy)) snake.queueDirection(dx > 0 ? 1 : -1, 0);
      else snake.queueDirection(0, dy > 0 ? 1 : -1);
    }, { passive: true });
  }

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
      if (snake.state !== 'playing') snake.start();
    } else if (k === 'r' || k === 'R') {
      snake.restart(0);
    }
  });

  // Mobile console drawer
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

  // Copy email buttons (profile header & footer)
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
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
      const label = btn.querySelector('.copy-label');
      if (label) {
        label.textContent = i18n.t('profile.cta.copied');
        setTimeout(() => {
          label.textContent = i18n.t('profile.cta.copy');
        }, 1800);
      }
    });
  });

  // Active nav tab underline on scroll
  const navLinks = document.querySelectorAll('.gh-tab[href^="#"]');
  const sections = ['overview', 'projects', 'stack', 'experience']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  window.addEventListener('scroll', () => {
    const y = window.scrollY + 140;
    let activeId = 'overview';
    for (const sec of sections) {
      if (sec.offsetTop <= y) activeId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${activeId}`);
    });
  }, { passive: true });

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
    onProjectHighlight: (projectId) => {
      highlightedProjectId = projectId;
      renderProjects();
    },
    onStackHighlight: (groupId) => {
      highlightedStackGroup = groupId;
      renderStack();
    },
    onStateChange: updateAutoModeUI,
  });

  i18n.onChange(() => {
    renderProjects();
    renderStack();
    renderExperience();
    updateGameUI(snake.getSnapshot());
    updateAutoModeUI(autoMode.getSnapshot());
  });

  renderContributionGraph();
  i18n.setLang(i18n.lang);
  updateLangButtons();
  bindControls();

  window.__PORTFOLIO__ = { snake, autoMode, i18n };
}

document.addEventListener('DOMContentLoaded', bootstrap);
