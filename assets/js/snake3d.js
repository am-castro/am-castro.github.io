import * as THREE from '../vendor/three.module.min.js';
import { SNAKE_TECH_FACTS } from './data.js';

const GRID_SIZE = 16;
const HALF = (GRID_SIZE - 1) / 2;

const LCD_COLORS = {
  bg: 0x9bbc0f,
  bgHex: '#9bbc0f',
  mid: 0x8bac0f,
  dark: 0x306230,
  ink: 0x0f380f,
  frame: 0x1a281a,
  food: 0x164a16,
  foodGlow: 0xd8f542,
  bonus: 0x4d1d0f,
  bonusGlow: 0xffd166,
};

function buildStageWalls(stageIndex) {
  const walls = new Set();
  const add = (x, y) => walls.add(`${x},${y}`);

  if (stageIndex === 0) {
    // Stage 1: Classic Open (wrap-around, no walls)
    return walls;
  }

  if (stageIndex === 1) {
    // Stage 2: Walled Box (solid border)
    for (let i = 0; i < GRID_SIZE; i++) {
      add(i, 0);
      add(i, GRID_SIZE - 1);
      add(0, i);
      add(GRID_SIZE - 1, i);
    }
    return walls;
  }

  if (stageIndex === 2) {
    // Stage 3: Nokia II Rails (parallel horizontal tunnels + corner anchors)
    for (let x = 3; x <= 12; x++) {
      add(x, 4);
      add(x, 11);
    }
    add(0, 0); add(1, 0); add(0, 1);
    add(15, 0); add(14, 0); add(15, 1);
    add(0, 15); add(1, 15); add(0, 14);
    add(15, 15); add(14, 15); add(15, 14);
    return walls;
  }

  if (stageIndex === 3) {
    // Stage 4: Senior Maze (symmetric gated chambers)
    for (let y = 2; y <= 5; y++) { add(7, y); add(8, y); }
    for (let y = 10; y <= 13; y++) { add(7, y); add(8, y); }
    for (let x = 2; x <= 4; x++) { add(x, 7); add(x, 8); }
    for (let x = 11; x <= 13; x++) { add(x, 7); add(x, 8); }
    add(3, 3); add(12, 3); add(3, 12); add(12, 12);
    return walls;
  }

  if (stageIndex === 4) {
    // Stage 5: F13 Core (portal border with 4 center gates + inner pillars)
    for (let i = 0; i < GRID_SIZE; i++) {
      if (i < 6 || i > 9) {
        add(i, 0);
        add(i, GRID_SIZE - 1);
        add(0, i);
        add(GRID_SIZE - 1, i);
      }
    }
    // Inner symmetric brackets leaving center highway (y=7,8) clear
    add(4, 4); add(5, 4); add(4, 5);
    add(11, 4); add(10, 4); add(11, 5);
    add(4, 11); add(5, 11); add(4, 10);
    add(11, 11); add(10, 11); add(11, 10);
    return walls;
  }

  // Endless Turbo: sleek diagonal corner bumpers
  const corners = [
    [2, 2], [3, 2], [2, 3],
    [13, 2], [12, 2], [13, 3],
    [2, 13], [3, 13], [2, 12],
    [13, 13], [12, 13], [13, 12],
  ];
  corners.forEach(([x, y]) => add(x, y));
  return walls;
}

export const STAGES = [
  { id: 1, nameKey: 'game.stage1', wrap: true, speedMs: 155, goal: 5, spawn: { x: 5, y: 8 } },
  { id: 2, nameKey: 'game.stage2', wrap: false, speedMs: 140, goal: 6, spawn: { x: 5, y: 8 } },
  { id: 3, nameKey: 'game.stage3', wrap: true, speedMs: 128, goal: 7, spawn: { x: 5, y: 8 } },
  { id: 4, nameKey: 'game.stage4', wrap: true, speedMs: 118, goal: 8, spawn: { x: 6, y: 7 } },
  { id: 5, nameKey: 'game.stage5', wrap: true, speedMs: 106, goal: 9, spawn: { x: 5, y: 8 } },
  { id: 6, nameKey: 'game.stageEndless', wrap: true, speedMs: 92, goal: Infinity, spawn: { x: 5, y: 8 } },
];

export class NokiaSnake3D {
  constructor({ canvas, audio, i18n, onStateChange, onFact }) {
    this.canvas = canvas;
    this.audio = audio;
    this.i18n = i18n;
    this.onStateChange = onStateChange || (() => {});
    this.onFact = onFact || (() => {});

    this.state = 'ready'; // ready | playing | paused | stageClear | victory | gameover
    this.stageIndex = 0;
    this.score = 0;
    this.highScore = Number(localStorage.getItem('am_snake_highscore') || '0');
    this.eatenInStage = 0;
    this.totalEaten = 0;
    this.cameraMode = 'iso'; // iso | dyn | top
    this.pointer = { x: 0, y: 0 };

    this.snake = [];
    this.prevSnake = [];
    this.dir = { x: 1, y: 0 };
    this.inputQueue = [];
    this.walls = new Set();
    this.food = { x: 10, y: 8 };
    this.bonus = null; // { x, y, expiresAt, duration }
    this.particles = [];
    this.factIndex = 0;

    this.lastTickAt = 0;
    this.lastFrameAt = performance.now();
    this.tickProgress = 1;
    this.stageClearTimer = null;
    this.useWebGL = false;

    this.initRenderer();
    this.loadStage(0, false);
    this.bindPointerParallax();
    this.startLoop();
  }

  initRenderer() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.useWebGL = true;
      this.setupThreeScene();
    } catch {
      this.useWebGL = false;
      this.ctx2d = this.canvas.getContext('2d');
    }
    this.resize();
  }

  createLcdTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    // Nokia 3310 backlit olive-green LCD base
    const grad = ctx.createRadialGradient(size * 0.45, size * 0.42, 20, size * 0.5, size * 0.5, size * 0.72);
    grad.addColorStop(0, '#a9c920');
    grad.addColorStop(0.75, '#9bbc0f');
    grad.addColorStop(1, '#7ea00c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Crisp dot-matrix pixel grid (16x16)
    const step = size / GRID_SIZE;
    ctx.strokeStyle = 'rgba(15, 56, 15, 0.14)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Subtle sub-pixel LCD cell bevel dots
    ctx.fillStyle = 'rgba(15, 56, 15, 0.05)';
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        ctx.fillRect(x * step + 4, y * step + 4, step - 8, step - 8);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  setupThreeScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b120d);

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 16.5, 13.5);
    this.camera.lookAt(0, 0, 0.4);

    // Lighting for crisp 3D depth on the LCD matrix
    const ambient = new THREE.AmbientLight(0xd9f2a7, 0.95);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf6ffdb, 1.35);
    keyLight.position.set(9, 18, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 45;
    const d = 12;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.001;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bbc0f, 0.55);
    rimLight.position.set(-10, 7, -10);
    this.scene.add(rimLight);

    this.boardGroup = new THREE.Group();
    this.scene.add(this.boardGroup);

    // Outer Nokia-inspired sculpted bezel chassis
    const chassisGeo = new THREE.BoxGeometry(GRID_SIZE + 1.4, 0.9, GRID_SIZE + 1.4);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x1c2721,
      roughness: 0.48,
      metalness: 0.25,
    });
    const chassis = new THREE.Mesh(chassisGeo, chassisMat);
    chassis.position.y = -0.58;
    chassis.receiveShadow = true;
    this.boardGroup.add(chassis);

    // Recessed dark LCD inner lip
    const lipGeo = new THREE.BoxGeometry(GRID_SIZE + 0.5, 0.22, GRID_SIZE + 0.5);
    const lipMat = new THREE.MeshStandardMaterial({
      color: 0x0f2612,
      roughness: 0.7,
    });
    const lip = new THREE.Mesh(lipGeo, lipMat);
    lip.position.y = -0.14;
    this.boardGroup.add(lip);

    // Main illuminated LCD matrix surface
    const lcdGeo = new THREE.BoxGeometry(GRID_SIZE, 0.16, GRID_SIZE);
    const lcdMat = new THREE.MeshStandardMaterial({
      map: this.createLcdTexture(),
      roughness: 0.55,
      metalness: 0.04,
    });
    const lcdMesh = new THREE.Mesh(lcdGeo, lcdMat);
    lcdMesh.position.y = -0.08;
    lcdMesh.receiveShadow = true;
    this.boardGroup.add(lcdMesh);

    // Groups for dynamic entities
    this.wallGroup = new THREE.Group();
    this.snakeGroup = new THREE.Group();
    this.particleGroup = new THREE.Group();
    this.boardGroup.add(this.wallGroup, this.snakeGroup, this.particleGroup);

    // Shared geometries & materials
    this.wallGeo = new THREE.BoxGeometry(0.92, 0.75, 0.92);
    this.wallCapGeo = new THREE.BoxGeometry(0.68, 0.12, 0.68);
    this.wallMat = new THREE.MeshStandardMaterial({ color: 0x183918, roughness: 0.55 });
    this.wallCapMat = new THREE.MeshStandardMaterial({ color: 0x3b6e22, roughness: 0.4 });

    this.segGeo = new THREE.BoxGeometry(0.84, 0.62, 0.84);
    this.headGeo = new THREE.BoxGeometry(0.9, 0.72, 0.9);
    this.snakeHeadMat = new THREE.MeshStandardMaterial({ color: 0x0c2e0c, roughness: 0.35, metalness: 0.1 });
    this.snakeBodyMat = new THREE.MeshStandardMaterial({ color: 0x164016, roughness: 0.42, metalness: 0.08 });
    this.eyeMat = new THREE.MeshStandardMaterial({ color: 0xcff043, emissive: 0x9bbc0f, emissiveIntensity: 0.6 });
    this.eyeGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);

    // Food mesh (3D pulsing pixel gem — crisp high-contrast dark-amber retro pixel)
    this.foodGroup = new THREE.Group();
    const foodCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      new THREE.MeshStandardMaterial({
        color: 0x0b260b,
        emissive: 0x1d4d0e,
        emissiveIntensity: 0.35,
        roughness: 0.2,
        metalness: 0.15,
      })
    );
    foodCore.castShadow = true;
    const foodHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.34, 0.52, 4),
      new THREE.MeshBasicMaterial({ color: 0x0f380f, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    foodHalo.rotation.x = -Math.PI / 2;
    foodHalo.position.y = -0.44;
    this.foodGroup.add(foodCore, foodHalo);
    this.foodCore = foodCore;
    this.boardGroup.add(this.foodGroup);

    // Bonus critter mesh
    this.bonusGroup = new THREE.Group();
    const bonusCore = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      })
    );
    bonusCore.castShadow = true;
    this.bonusGroup.add(bonusCore);
    this.bonusGroup.visible = false;
    this.bonusCore = bonusCore;
    this.boardGroup.add(this.bonusGroup);

    this.particleGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    this.particleMat = new THREE.MeshStandardMaterial({ color: 0x0f380f, roughness: 0.5 });

    this.snakeMeshes = [];
    this.headEyes = null;
  }

  bindPointerParallax() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    parent.addEventListener('pointermove', (e) => {
      const rect = parent.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      this.pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    parent.addEventListener('pointerleave', () => {
      this.pointer.x = 0;
      this.pointer.y = 0;
    });
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(260, Math.floor(parent.clientWidth));
    const h = Math.max(240, Math.floor(parent.clientHeight));

    if (this.useWebGL && this.renderer) {
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    } else {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      if (this.ctx2d) this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.viewW = w;
      this.viewH = h;
    }
  }

  gridToWorld(gx, gy) {
    return { x: gx - HALF, z: gy - HALF };
  }

  loadStage(index, autoPlay = false) {
    if (this.stageClearTimer) {
      clearTimeout(this.stageClearTimer);
      this.stageClearTimer = null;
    }
    this.stageIndex = Math.min(Math.max(index, 0), STAGES.length - 1);
    const stage = STAGES[this.stageIndex];
    this.walls = buildStageWalls(this.stageIndex);
    this.eatenInStage = 0;
    this.bonus = null;
    this.inputQueue = [];
    this.dir = { x: 1, y: 0 };

    // Build initial 4-segment snake heading right from safe spawn
    const { x, y } = stage.spawn;
    this.snake = [
      { x, y },
      { x: x - 1, y },
      { x: x - 2, y },
      { x: x - 3, y },
    ];
    this.prevSnake = this.snake.map((s) => ({ ...s }));
    this.tickProgress = 1;

    this.rebuildWalls3D();
    this.spawnFood();
    this.syncSnakeMeshes();

    if (autoPlay) {
      this.state = 'playing';
      this.lastTickAt = performance.now();
    }
    this.emitState();
  }

  rebuildWalls3D() {
    if (!this.useWebGL) return;
    while (this.wallGroup.children.length > 0) {
      this.wallGroup.remove(this.wallGroup.children[0]);
    }
    this.walls.forEach((key) => {
      const [gx, gy] = key.split(',').map(Number);
      const pos = this.gridToWorld(gx, gy);
      const block = new THREE.Mesh(this.wallGeo, this.wallMat);
      block.position.set(pos.x, 0.375, pos.z);
      block.castShadow = true;
      block.receiveShadow = true;
      const cap = new THREE.Mesh(this.wallCapGeo, this.wallCapMat);
      cap.position.set(pos.x, 0.78, pos.z);
      this.wallGroup.add(block, cap);
    });
  }

  syncSnakeMeshes() {
    if (!this.useWebGL) return;
    while (this.snakeMeshes.length < this.snake.length) {
      const isHead = this.snakeMeshes.length === 0;
      const mesh = new THREE.Mesh(
        isHead ? this.headGeo : this.segGeo,
        isHead ? this.snakeHeadMat : this.snakeBodyMat
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (isHead) {
        const leftEye = new THREE.Mesh(this.eyeGeo, this.eyeMat);
        const rightEye = new THREE.Mesh(this.eyeGeo, this.eyeMat);
        leftEye.position.set(0.22, 0.34, -0.22);
        rightEye.position.set(0.22, 0.34, 0.22);
        mesh.add(leftEye, rightEye);
      }
      this.snakeGroup.add(mesh);
      this.snakeMeshes.push(mesh);
    }
    while (this.snakeMeshes.length > this.snake.length) {
      const removed = this.snakeMeshes.pop();
      this.snakeGroup.remove(removed);
    }
  }

  isCellOccupied(x, y) {
    if (this.walls.has(`${x},${y}`)) return true;
    if (this.snake.some((s) => s.x === x && s.y === y)) return true;
    if (this.food && this.food.x === x && this.food.y === y) return true;
    if (this.bonus && this.bonus.x === x && this.bonus.y === y) return true;
    return false;
  }

  findFreeCell() {
    const free = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        if (!this.isCellOccupied(x, y)) free.push({ x, y });
      }
    }
    if (free.length === 0) return { x: 8, y: 8 };
    return free[Math.floor(Math.random() * free.length)];
  }

  spawnFood() {
    this.food = null;
    this.food = this.findFreeCell();
    if (this.useWebGL && this.foodGroup) {
      const pos = this.gridToWorld(this.food.x, this.food.y);
      this.foodGroup.position.set(pos.x, 0.5, pos.z);
    }
  }

  spawnBonus() {
    const cell = this.findFreeCell();
    this.bonus = {
      x: cell.x,
      y: cell.y,
      expiresAt: performance.now() + 7500,
      duration: 7500,
    };
    if (this.useWebGL && this.bonusGroup) {
      const pos = this.gridToWorld(cell.x, cell.y);
      this.bonusGroup.position.set(pos.x, 0.56, pos.z);
      this.bonusGroup.visible = true;
    }
  }

  spawnParticles(gx, gy, count = 10) {
    const pos = this.gridToWorld(gx, gy);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.8 + Math.random() * 2.8;
      const p = {
        x: pos.x,
        y: 0.45,
        z: pos.z,
        vx: Math.cos(angle) * speed,
        vy: 3.2 + Math.random() * 2.8,
        vz: Math.sin(angle) * speed,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.75,
        mesh: null,
      };
      if (this.useWebGL) {
        p.mesh = new THREE.Mesh(this.particleGeo, this.particleMat);
        p.mesh.position.set(p.x, p.y, p.z);
        this.particleGroup.add(p.mesh);
      }
      this.particles.push(p);
    }
  }

  start() {
    this.audio.playClick();
    if (this.state === 'gameover') {
      this.score = 0;
      this.totalEaten = 0;
      this.loadStage(0, true);
      return;
    }
    if (this.state === 'victory') {
      this.loadStage(5, true); // Endless Turbo
      return;
    }
    if (this.state === 'stageClear') {
      this.loadStage(this.stageIndex + 1, true);
      return;
    }
    this.state = 'playing';
    this.lastTickAt = performance.now();
    this.emitState();
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.audio.playClick();
      this.emitState();
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.lastTickAt = performance.now();
      this.audio.playClick();
      this.emitState();
    } else if (this.state === 'ready') {
      this.start();
    }
  }

  restart(stageIdx = 0) {
    this.audio.playClick();
    this.score = 0;
    this.totalEaten = 0;
    this.loadStage(stageIdx, true);
  }

  selectStage(stageIdx) {
    this.audio.playClick();
    this.score = 0;
    this.totalEaten = 0;
    this.loadStage(stageIdx, true);
  }

  cycleCamera() {
    const order = ['iso', 'dyn', 'top'];
    const next = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.cameraMode = next;
    this.audio.playClick();
    this.emitState();
    return next;
  }

  queueDirection(dx, dy) {
    if (this.state === 'ready') {
      this.start();
    }
    if (this.state !== 'playing') return;

    const last = this.inputQueue.length > 0
      ? this.inputQueue[this.inputQueue.length - 1]
      : this.dir;

    // Prevent 180-degree reversal and duplicate directions
    if ((dx === -last.x && dy === -last.y) || (dx === last.x && dy === last.y)) {
      return;
    }
    if (this.inputQueue.length < 2) {
      this.inputQueue.push({ x: dx, y: dy });
    }
  }

  stepGame(now) {
    const stage = STAGES[this.stageIndex];
    if (this.inputQueue.length > 0) {
      this.dir = this.inputQueue.shift();
    }

    this.prevSnake = this.snake.map((s) => ({ ...s }));
    const head = this.snake[0];
    let nx = head.x + this.dir.x;
    let ny = head.y + this.dir.y;

    // Boundary handling
    if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) {
      if (stage.wrap) {
        nx = (nx + GRID_SIZE) % GRID_SIZE;
        ny = (ny + GRID_SIZE) % GRID_SIZE;
      } else {
        this.triggerGameOver();
        return;
      }
    }

    // Wall collision
    if (this.walls.has(`${nx},${ny}`)) {
      this.triggerGameOver();
      return;
    }

    const willEatFood = this.food && nx === this.food.x && ny === this.food.y;
    const willEatBonus = this.bonus && nx === this.bonus.x && ny === this.bonus.y;

    // Self collision (ignore tail tip if not growing)
    const checkLen = (willEatFood || willEatBonus) ? this.snake.length : this.snake.length - 1;
    for (let i = 0; i < checkLen; i++) {
      if (this.snake[i].x === nx && this.snake[i].y === ny) {
        this.triggerGameOver();
        return;
      }
    }

    this.snake.unshift({ x: nx, y: ny });
    if (!willEatFood && !willEatBonus) {
      this.snake.pop();
    } else {
      // Keep prevSnake aligned for smooth interpolation of newly added tail
      this.prevSnake.push({ ...this.prevSnake[this.prevSnake.length - 1] });
    }

    if (willEatFood) {
      this.score += 10 + this.stageIndex * 5;
      this.eatenInStage += 1;
      this.totalEaten += 1;
      this.updateHighScore();
      this.audio.playEat();
      this.spawnParticles(nx, ny, 10);
      this.emitTechFact();

      if (this.totalEaten % 5 === 0 && !this.bonus) {
        this.spawnBonus();
      }

      if (this.eatenInStage >= stage.goal) {
        this.handleStageComplete();
        return;
      }
      this.spawnFood();
    }

    if (willEatBonus) {
      this.score += 35 + this.stageIndex * 10;
      this.updateHighScore();
      this.audio.playBonus();
      this.spawnParticles(nx, ny, 16);
      this.bonus = null;
      if (this.useWebGL && this.bonusGroup) this.bonusGroup.visible = false;
      this.emitTechFact(true);
    }

    // Check bonus expiration
    if (this.bonus && now >= this.bonus.expiresAt) {
      this.bonus = null;
      if (this.useWebGL && this.bonusGroup) this.bonusGroup.visible = false;
    }

    this.syncSnakeMeshes();
    this.emitState();
  }

  emitTechFact(isBonus = false) {
    const fact = SNAKE_TECH_FACTS[this.factIndex % SNAKE_TECH_FACTS.length];
    this.factIndex += 1;
    this.onFact({
      text: this.i18n.lang === 'en' ? fact.en : fact.pt,
      bonus: isBonus,
    });
  }

  handleStageComplete() {
    this.score += 50;
    this.updateHighScore();
    this.audio.playStageClear();
    this.syncSnakeMeshes();

    if (this.stageIndex >= 4) {
      // Beat all 5 retro stages!
      this.state = 'victory';
      this.emitState();
      return;
    }

    this.state = 'stageClear';
    this.emitState();
    this.stageClearTimer = setTimeout(() => {
      if (this.state === 'stageClear') {
        this.loadStage(this.stageIndex + 1, true);
      }
    }, 1900);
  }

  triggerGameOver() {
    this.state = 'gameover';
    this.audio.playGameOver();
    this.updateHighScore();
    this.emitState();
  }

  updateHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('am_snake_highscore', String(this.highScore));
    }
  }

  getSnapshot() {
    const stage = STAGES[this.stageIndex];
    const bonusPct = this.bonus
      ? Math.max(0, (this.bonus.expiresAt - performance.now()) / this.bonus.duration)
      : 0;
    return {
      state: this.state,
      score: this.score,
      highScore: this.highScore,
      stageIndex: this.stageIndex,
      stageNumber: stage.id,
      stageNameKey: stage.nameKey,
      eatenInStage: this.eatenInStage,
      stageGoal: stage.goal,
      cameraMode: this.cameraMode,
      hasBonus: Boolean(this.bonus),
      bonusPct,
      useWebGL: this.useWebGL,
    };
  }

  emitState() {
    this.onStateChange(this.getSnapshot());
  }

  startLoop() {
    const loop = (now) => {
      this.rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this.lastFrameAt) / 1000);
      this.lastFrameAt = now;

      const stage = STAGES[this.stageIndex];
      const effectiveSpeed = Math.max(76, stage.speedMs - Math.min(18, Math.floor(this.eatenInStage * 2)));

      if (this.state === 'playing') {
        if (now - this.lastTickAt >= effectiveSpeed) {
          this.lastTickAt = now;
          this.stepGame(now);
        }
        this.tickProgress = Math.min(1, (now - this.lastTickAt) / effectiveSpeed);
      } else {
        this.tickProgress = 1;
      }

      this.updateParticles(dt);

      if (this.useWebGL) {
        this.renderWebGL(now, dt);
      } else {
        this.render2DFallback(now);
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        if (p.mesh) this.particleGroup.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= 11 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.08, p.y + p.vy * dt);
      p.z += p.vz * dt;
      if (p.mesh) {
        p.mesh.position.set(p.x, p.y, p.z);
        const s = Math.max(0.05, p.life / p.maxLife);
        p.mesh.scale.setScalar(s);
        p.mesh.rotation.x += 5 * dt;
        p.mesh.rotation.y += 6 * dt;
      }
    }
  }

  renderWebGL(now, dt) {
    const t = now * 0.001;
    const interp = this.tickProgress;

    // Position snake segments with smooth interpolation (skip wrap jump)
    for (let i = 0; i < this.snake.length; i++) {
      const mesh = this.snakeMeshes[i];
      if (!mesh) continue;
      const curr = this.snake[i];
      const prev = this.prevSnake[i] || curr;
      const wrapped = Math.abs(curr.x - prev.x) > 1 || Math.abs(curr.y - prev.y) > 1;
      const gx = wrapped ? curr.x : prev.x + (curr.x - prev.x) * interp;
      const gy = wrapped ? curr.y : prev.y + (curr.y - prev.y) * interp;
      const pos = this.gridToWorld(gx, gy);

      const scale = i === 0 ? 1 : Math.max(0.72, 0.96 - (i / Math.max(12, this.snake.length)) * 0.22);
      const bob = Math.sin(t * 6 - i * 0.5) * 0.025;
      mesh.position.set(pos.x, (i === 0 ? 0.36 : 0.31) + bob, pos.z);
      mesh.scale.set(scale, 1, scale);

      if (i === 0) {
        const angle = Math.atan2(-this.dir.y, this.dir.x);
        mesh.rotation.y = angle;
      }
    }

    // Animate food & bonus
    if (this.foodGroup && this.foodCore) {
      this.foodCore.rotation.y = t * 2.4;
      this.foodCore.rotation.x = Math.sin(t * 2) * 0.3;
      this.foodGroup.position.y = 0.52 + Math.sin(t * 4.2) * 0.12;
    }
    if (this.bonusGroup && this.bonusGroup.visible && this.bonusCore) {
      this.bonusCore.rotation.y = -t * 3.8;
      this.bonusCore.rotation.z = t * 2.1;
      this.bonusGroup.position.y = 0.62 + Math.sin(t * 6.5) * 0.16;
    }

    // Camera positioning with aspect-aware framing so all 16x16 cells + bezel fit cleanly
    const targetCamPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3(0, 0, 0.2);
    const aspect = this.camera.aspect || 1;
    // Scale camera distance up when viewport is narrower than 1:1 (portrait consoles)
    const fitScale = aspect < 1.05 ? (1.14 / Math.max(0.55, aspect)) : 1.0;

    if (this.cameraMode === 'top') {
      targetCamPos.set(0, 24.5 * fitScale, 0.01);
      targetLook.set(0, 0, 0);
    } else if (this.cameraMode === 'dyn' && this.snake[0]) {
      const hPos = this.gridToWorld(this.snake[0].x, this.snake[0].y);
      targetCamPos.set(
        hPos.x * 0.35 + this.pointer.x * 1.4,
        15.2 * fitScale,
        hPos.z * 0.35 + 12.6 * fitScale
      );
      targetLook.set(hPos.x * 0.22, 0, hPos.z * 0.22);
    } else {
      // Classic Isometric 3D with gentle pointer parallax and full-board framing
      targetCamPos.set(
        this.pointer.x * 1.8 + Math.sin(t * 0.45) * 0.3,
        18.2 * fitScale - this.pointer.y * 0.7,
        14.6 * fitScale + this.pointer.y * 0.7
      );
      targetLook.set(0, -0.35, 0.35);
    }

    const damp = 1 - Math.exp(-5.5 * dt);
    this.camera.position.lerp(targetCamPos, damp);
    this.camera.lookAt(targetLook);

    this.renderer.render(this.scene, this.camera);
  }

  render2DFallback(now) {
    const ctx = this.ctx2d;
    if (!ctx) return;
    const w = this.viewW || 360;
    const h = this.viewH || 300;
    const t = now * 0.001;

    ctx.fillStyle = '#0b120d';
    ctx.fillRect(0, 0, w, h);

    // Draw isometric 3D Nokia LCD slab
    const iso = this.cameraMode !== 'top';
    const tileW = iso ? Math.min(w / 18.5, h / 12) : Math.min((w - 28) / GRID_SIZE, (h - 28) / GRID_SIZE);
    const tileH = iso ? tileW * 0.58 : tileW;
    const originX = w / 2;
    const originY = iso ? h * 0.2 : (h - GRID_SIZE * tileW) / 2;

    const project = (gx, gy, elev = 0) => {
      if (!iso) {
        return {
          x: originX - (GRID_SIZE * tileW) / 2 + gx * tileW,
          y: originY + gy * tileW - elev,
        };
      }
      return {
        x: originX + (gx - gy) * (tileW * 0.5),
        y: originY + (gx + gy) * (tileH * 0.5) - elev,
      };
    };

    const drawIsoBox = (gx, gy, height, topColor, leftColor, rightColor) => {
      if (!iso) {
        const p = project(gx, gy);
        ctx.fillStyle = topColor;
        ctx.fillRect(p.x + 1, p.y + 1, tileW - 2, tileW - 2);
        return;
      }
      const p0 = project(gx, gy, height);
      const p1 = project(gx + 1, gy, height);
      const p2 = project(gx + 1, gy + 1, height);
      const p3 = project(gx, gy + 1, height);

      // Left face
      ctx.fillStyle = leftColor;
      ctx.beginPath();
      ctx.moveTo(p3.x, p3.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p2.x, p2.y + height);
      ctx.lineTo(p3.x, p3.y + height);
      ctx.closePath();
      ctx.fill();

      // Right face
      ctx.fillStyle = rightColor;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p2.x, p2.y + height);
      ctx.lineTo(p1.x, p1.y + height);
      ctx.closePath();
      ctx.fill();

      // Top face
      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fill();
    };

    // Board surface
    if (iso) {
      const b0 = project(0, 0);
      const b1 = project(GRID_SIZE, 0);
      const b2 = project(GRID_SIZE, GRID_SIZE);
      const b3 = project(0, GRID_SIZE);

      // Chassis slab depth
      ctx.fillStyle = '#1d321c';
      ctx.beginPath();
      ctx.moveTo(b3.x, b3.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.lineTo(b2.x, b2.y + 14);
      ctx.lineTo(b3.x, b3.y + 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#122112';
      ctx.beginPath();
      ctx.moveTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.lineTo(b2.x, b2.y + 14);
      ctx.lineTo(b1.x, b1.y + 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#9bbc0f';
      ctx.beginPath();
      ctx.moveTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.lineTo(b3.x, b3.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(15,56,15,0.16)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        const a = project(i, 0);
        const b = project(i, GRID_SIZE);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        const c = project(0, i);
        const d = project(GRID_SIZE, i);
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
    } else {
      const p0 = project(0, 0);
      ctx.fillStyle = '#9bbc0f';
      ctx.fillRect(p0.x, p0.y, GRID_SIZE * tileW, GRID_SIZE * tileW);
      ctx.strokeStyle = 'rgba(15,56,15,0.16)';
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(p0.x + i * tileW, p0.y);
        ctx.lineTo(p0.x + i * tileW, p0.y + GRID_SIZE * tileW);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y + i * tileW);
        ctx.lineTo(p0.x + GRID_SIZE * tileW, p0.y + i * tileW);
        ctx.stroke();
      }
    }

    // Painter's algorithm draw queue for 3D depth sorting
    const drawList = [];
    this.walls.forEach((key) => {
      const [x, y] = key.split(',').map(Number);
      drawList.push({ x, y, type: 'wall', depth: x + y });
    });
    if (this.food) {
      drawList.push({ x: this.food.x, y: this.food.y, type: 'food', depth: this.food.x + this.food.y });
    }
    if (this.bonus) {
      drawList.push({ x: this.bonus.x, y: this.bonus.y, type: 'bonus', depth: this.bonus.x + this.bonus.y });
    }
    this.snake.forEach((seg, idx) => {
      drawList.push({ x: seg.x, y: seg.y, type: idx === 0 ? 'head' : 'body', depth: seg.x + seg.y + 0.01 });
    });

    drawList.sort((a, b) => a.depth - b.depth);

    drawList.forEach((item) => {
      if (item.type === 'wall') {
        drawIsoBox(item.x, item.y, 11, '#306230', '#183818', '#0f280f');
      } else if (item.type === 'head') {
        drawIsoBox(item.x, item.y, 10, '#0f380f', '#0a260a', '#061906');
      } else if (item.type === 'body') {
        drawIsoBox(item.x, item.y, 8, '#1b4a1b', '#123612', '#0b240b');
      } else if (item.type === 'food') {
        const pulse = 8 + Math.sin(t * 5) * 3;
        drawIsoBox(item.x, item.y, pulse, '#245814', '#14380c', '#0b2407');
      } else if (item.type === 'bonus') {
        const pulse = 11 + Math.sin(t * 7) * 3;
        drawIsoBox(item.x, item.y, pulse, '#f59e0b', '#b45309', '#78350f');
      }
    });
  }
}
