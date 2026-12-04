/**
 * NEON HEX // BITS — 1-BIT 至 128-BIT 音色與視覺外觀全面進化核心引擎
 * 100% 原創程式碼・8 大專屬合成器音色・8 大視覺時代材質與即時音頻反應爐
 */
(() => {
  'use strict';

  // ================= 8 大 BIT 視覺時代 & 音色關卡定義 =================
  const BIT_STAGES = [
    {
      tier: 0,
      bits: 1,
      label: '1-BIT',
      name: 'MONO',
      synthLabel: '♪ 1-BIT BEEPER',
      minScore: 0,
      bpm: 112,
      speedFactor: 0.84,
      spawnInterval: 1.92,
      doubleChance: 0.08,
      colorCount: 3,
      wildChance: 0,
      style: 'mono1bit',
      accent: '#FFFFFF',
      secondary: '#9CA3AF',
      bgInner: [22, 24, 30],
      bgMid: '#07080B',
      bgOuter: '#020204',
      gridColor: 'rgba(255, 255, 255, 0.08)',
      palette: [
        { hex: '#FFFFFF', light: '#FFFFFF', dark: '#CFD6E0', glow: 'rgba(255,255,255,0.45)', pattern: 'solid' },
        { hex: '#9BA5B4', light: '#CBD5E1', dark: '#525B68', glow: 'rgba(180,190,205,0.35)', pattern: 'stripe' },
        { hex: '#2B313D', light: '#FFFFFF', dark: '#151820', glow: 'rgba(255,255,255,0.3)', pattern: 'hollow' },
        { hex: '#E5E7EB', light: '#FFFFFF', dark: '#9CA3AF', glow: 'rgba(255,255,255,0.4)', pattern: 'dots' },
        { hex: '#6B7280', light: '#D1D5DB', dark: '#374151', glow: 'rgba(200,200,200,0.3)', pattern: 'stripe' }
      ]
    },
    {
      tier: 1,
      bits: 2,
      label: '2-BIT',
      name: 'GAMEBOY',
      synthLabel: '♪ DMG PULSE',
      minScore: 80,
      bpm: 118,
      speedFactor: 0.96,
      spawnInterval: 1.68,
      doubleChance: 0.15,
      colorCount: 4,
      wildChance: 0.02,
      style: 'lcd2bit',
      accent: '#C4F042',
      secondary: '#4E8C2B',
      bgInner: [16, 42, 18],
      bgMid: '#081709',
      bgOuter: '#030A04',
      gridColor: 'rgba(155, 188, 15, 0.12)',
      palette: [
        { hex: '#C4F042', light: '#E9FF9E', dark: '#7CA818', glow: 'rgba(196,240,66,0.55)', pattern: 'solid' },
        { hex: '#52B788', light: '#95D5B2', dark: '#2D6A4F', glow: 'rgba(82,183,136,0.5)', pattern: 'stripe' },
        { hex: '#22572A', light: '#74C69D', dark: '#0E2E14', glow: 'rgba(116,198,157,0.4)', pattern: 'hollow' },
        { hex: '#E9FF9E', light: '#FFFFFF', dark: '#A3CF32', glow: 'rgba(233,255,158,0.6)', pattern: 'dots' },
        { hex: '#8BAC0F', light: '#D4F553', dark: '#4B6307', glow: 'rgba(139,172,15,0.5)', pattern: 'solid' }
      ]
    },
    {
      tier: 2,
      bits: 4,
      label: '4-BIT',
      name: 'ARCADE',
      synthLabel: '♪ NES CHIPTUNE',
      minScore: 200,
      bpm: 124,
      speedFactor: 1.08,
      spawnInterval: 1.50,
      doubleChance: 0.22,
      colorCount: 4,
      wildChance: 0.03,
      style: 'arcade4bit',
      accent: '#FACC15',
      secondary: '#FF3B5C',
      bgInner: [22, 20, 56],
      bgMid: '#0B0A1F',
      bgOuter: '#040410',
      gridColor: 'rgba(56, 189, 248, 0.11)',
      palette: [
        { hex: '#FF3B5C', light: '#FF8FA3', dark: '#99112A', glow: 'rgba(255,59,92,0.62)' },
        { hex: '#38BDF8', light: '#BAE6FD', dark: '#0369A1', glow: 'rgba(56,189,248,0.62)' },
        { hex: '#FACC15', light: '#FEF08A', dark: '#A16207', glow: 'rgba(250,204,21,0.62)' },
        { hex: '#4ADE80', light: '#BBF7D0', dark: '#15803D', glow: 'rgba(74,222,128,0.62)' },
        { hex: '#C084FC', light: '#E9D5FF', dark: '#7E22CE', glow: 'rgba(192,132,252,0.62)' }
      ]
    },
    {
      tier: 3,
      bits: 8,
      label: '8-BIT',
      name: 'FM CHIP',
      synthLabel: '♪ FM BELL SYNTH',
      minScore: 380,
      bpm: 130,
      speedFactor: 1.20,
      spawnInterval: 1.34,
      doubleChance: 0.30,
      colorCount: 4,
      wildChance: 0.05,
      style: 'fm8bit',
      accent: '#00F0FF',
      secondary: '#FF2A85',
      bgInner: [12, 28, 52],
      bgMid: '#070B1A',
      bgOuter: '#03050C',
      gridColor: 'rgba(0, 240, 255, 0.13)',
      palette: [
        { hex: '#00F0FF', light: '#A6FAFF', dark: '#00738A', glow: 'rgba(0,240,255,0.74)' },
        { hex: '#FF2A85', light: '#FF94C2', dark: '#8C0D44', glow: 'rgba(255,42,133,0.74)' },
        { hex: '#00FF94', light: '#A3FFD6', dark: '#00854D', glow: 'rgba(0,255,148,0.74)' },
        { hex: '#FFE600', light: '#FFF599', dark: '#8C7A00', glow: 'rgba(255,230,0,0.74)' },
        { hex: '#B44CFF', light: '#DFB3FF', dark: '#5C1B8F', glow: 'rgba(180,76,255,0.74)' }
      ]
    },
    {
      tier: 4,
      bits: 16,
      label: '16-BIT',
      name: 'SYNTHWAVE',
      synthLabel: '♪ ANALOG PAD',
      minScore: 620,
      bpm: 136,
      speedFactor: 1.34,
      spawnInterval: 1.20,
      doubleChance: 0.38,
      colorCount: 5,
      wildChance: 0.06,
      style: 'synth16bit',
      accent: '#FF2A85',
      secondary: '#FF8A00',
      bgInner: [52, 14, 68],
      bgMid: '#150726',
      bgOuter: '#07020F',
      gridColor: 'rgba(255, 42, 133, 0.15)',
      palette: [
        { hex: '#FF1E8E', light: '#FF9AD0', dark: '#7A0045', glow: 'rgba(255,30,142,0.8)' },
        { hex: '#FF8A00', light: '#FFD180', dark: '#944300', glow: 'rgba(255,138,0,0.8)' },
        { hex: '#00F5D4', light: '#A8FFF4', dark: '#007B6E', glow: 'rgba(0,245,212,0.8)' },
        { hex: '#A855F7', light: '#E0B8FF', dark: '#581C87', glow: 'rgba(168,85,247,0.8)' },
        { hex: '#FFE600', light: '#FFF8A8', dark: '#917C00', glow: 'rgba(255,230,0,0.8)' }
      ]
    },
    {
      tier: 5,
      bits: 32,
      label: '32-BIT',
      name: 'ACID RAVE',
      synthLabel: '♪ TB-303 ACID',
      minScore: 950,
      bpm: 142,
      speedFactor: 1.48,
      spawnInterval: 1.06,
      doubleChance: 0.45,
      colorCount: 5,
      wildChance: 0.08,
      style: 'acid32bit',
      accent: '#C084FC',
      secondary: '#00F0FF',
      bgInner: [34, 12, 74],
      bgMid: '#0A0518',
      bgOuter: '#04020A',
      gridColor: 'rgba(192, 132, 252, 0.16)',
      palette: [
        { hex: '#00F0FF', light: '#E0FFFF', dark: '#005F80', glow: 'rgba(0,240,255,0.85)' },
        { hex: '#F43F5E', light: '#FECDD3', dark: '#881337', glow: 'rgba(244,63,94,0.85)' },
        { hex: '#A855F7', light: '#F3E8FF', dark: '#4C1D95', glow: 'rgba(168,85,247,0.85)' },
        { hex: '#10B981', light: '#A7F3D0', dark: '#065F46', glow: 'rgba(16,185,129,0.85)' },
        { hex: '#FBBF24', light: '#FEF3C7', dark: '#92400E', glow: 'rgba(251,191,36,0.85)' }
      ]
    },
    {
      tier: 6,
      bits: 64,
      label: '64-BIT',
      name: 'LIQUID D&B',
      synthLabel: '♪ LIQUID D&B',
      minScore: 1400,
      bpm: 152,
      speedFactor: 1.62,
      spawnInterval: 0.94,
      doubleChance: 0.52,
      colorCount: 5,
      wildChance: 0.09,
      style: 'dnb64bit',
      accent: '#00FF94',
      secondary: '#00E5FF',
      bgInner: [14, 46, 60],
      bgMid: '#060D1A',
      bgOuter: '#02040A',
      gridColor: 'rgba(0, 255, 148, 0.18)',
      palette: [
        { hex: '#00FF94', light: '#E0FFF2', dark: '#007A47', glow: 'rgba(0,255,148,0.9)' },
        { hex: '#00E5FF', light: '#E0FBFF', dark: '#006A7A', glow: 'rgba(0,229,255,0.9)' },
        { hex: '#FF2A85', light: '#FFD1E5', dark: '#8A003F', glow: 'rgba(255,42,133,0.9)' },
        { hex: '#FFD600', light: '#FFF8CC', dark: '#8C7400', glow: 'rgba(255,214,0,0.9)' },
        { hex: '#C04DFF', light: '#F2D6FF', dark: '#630099', glow: 'rgba(192,77,255,0.9)' }
      ]
    },
    {
      tier: 7,
      bits: 128,
      label: '128-BIT',
      name: 'SINGULARITY',
      synthLabel: '♪ CELESTIAL HYPER',
      minScore: 2100,
      bpm: 162,
      speedFactor: 1.78,
      spawnInterval: 0.82,
      doubleChance: 0.60,
      colorCount: 5,
      wildChance: 0.12,
      style: 'singularity128bit',
      accent: '#FDE047',
      secondary: '#38BDF8',
      bgInner: [52, 42, 16],
      bgMid: '#0B0914',
      bgOuter: '#020207',
      gridColor: 'rgba(253, 224, 71, 0.18)',
      palette: [
        { hex: '#FDE047', light: '#FFFBEB', dark: '#A16207', glow: 'rgba(253,224,71,0.95)' },
        { hex: '#38BDF8', light: '#F0F9FF', dark: '#0369A1', glow: 'rgba(56,189,248,0.95)' },
        { hex: '#F472B6', light: '#FDF2F8', dark: '#9D174D', glow: 'rgba(244,114,182,0.95)' },
        { hex: '#34D399', light: '#ECFDF5', dark: '#047857', glow: 'rgba(52,211,153,0.95)' },
        { hex: '#E879F9', light: '#FDF4FF', dark: '#86198F', glow: 'rgba(232,121,249,0.95)' }
      ]
    }
  ];

  // ================= 工具：Mulberry32 確定性隨機數 =================
  function createSeededRandom(seedStr) {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) {
      h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    let a = h >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getTodayString() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // ================= DOM 綁定 =================
  const appEl = document.getElementById('app');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const shareCanvas = document.getElementById('shareCanvas');

  const els = {
    hud: document.getElementById('hud'),
    bottomHud: document.getElementById('bottomHud'),
    hudBitBadge: document.getElementById('hudBitBadge'),
    hudSynthPill: document.getElementById('hudSynthPill'),
    hudScoreLabel: document.getElementById('hudScoreLabel'),
    hudBest: document.getElementById('hudBest'),
    hudBpm: document.getElementById('hudBpm'),
    bpmDot: document.getElementById('bpmDot'),
    hudScore: document.getElementById('hudScore'),
    hudCombo: document.getElementById('hudCombo'),
    bitProgressFill: document.getElementById('bitProgressFill'),
    bitProgressText: document.getElementById('bitProgressText'),
    bitLadder: document.getElementById('bitLadder'),
    dangerEdge: document.getElementById('dangerEdge'),
    btnOverdrive: document.getElementById('btnOverdrive'),
    overdriveFill: document.getElementById('overdriveFill'),
    overdriveHint: document.getElementById('overdriveHint'),
    btnAudio: document.getElementById('btnAudio'),
    iconSoundOn: document.getElementById('iconSoundOn'),
    iconSoundOff: document.getElementById('iconSoundOff'),
    btnHaptic: document.getElementById('btnHaptic'),
    btnPause: document.getElementById('btnPause'),

    startOverlay: document.getElementById('startOverlay'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    gameOverOverlay: document.getElementById('gameOverOverlay'),

    modeArcade: document.getElementById('modeArcade'),
    modeDaily: document.getElementById('modeDaily'),
    dailyDateTag: document.getElementById('dailyDateTag'),
    btnStart: document.getElementById('btnStart'),
    btnResume: document.getElementById('btnResume'),
    btnRestartPause: document.getElementById('btnRestartPause'),
    btnQuitMenu: document.getElementById('btnQuitMenu'),

    goTitle: document.getElementById('goTitle'),
    goSubtitle: document.getElementById('goSubtitle'),
    goMaxBit: document.getElementById('goMaxBit'),
    goScore: document.getElementById('goScore'),
    goNewBest: document.getElementById('goNewBest'),
    goMaxCombo: document.getElementById('goMaxCombo'),
    goCleared: document.getElementById('goCleared'),
    goTime: document.getElementById('goTime'),
    goPeakBpm: document.getElementById('goPeakBpm'),
    btnPlayAgain: document.getElementById('btnPlayAgain'),
    btnViewRankingsGo: document.getElementById('btnViewRankingsGo'),
    btnShareCard: document.getElementById('btnShareCard'),
    btnBackHome: document.getElementById('btnBackHome'),

    btnOpenLeaderboard: document.getElementById('btnOpenLeaderboard'),
    leaderboardOverlay: document.getElementById('leaderboardOverlay'),
    btnCloseLeaderboard: document.getElementById('btnCloseLeaderboard'),
    btnCloseLbBottom: document.getElementById('btnCloseLbBottom'),
    btnRefreshLb: document.getElementById('btnRefreshLb'),
    lbTabArcade: document.getElementById('lbTabArcade'),
    lbTabDaily: document.getElementById('lbTabDaily'),
    lbList: document.getElementById('lbList'),
    lbMeta: document.getElementById('lbMeta'),

    lbSubmitBox: document.getElementById('lbSubmitBox'),
    lbSubmitForm: document.getElementById('lbSubmitForm'),
    lbNameInput: document.getElementById('lbNameInput'),
    btnSubmitScore: document.getElementById('btnSubmitScore'),
    lbSubmitStatus: document.getElementById('lbSubmitStatus'),

    touchLeft: document.getElementById('touchLeft'),
    touchRight: document.getElementById('touchRight'),
    touchDrop: document.getElementById('touchDrop'),
    toast: document.getElementById('toast')
  };

  const ladderNodes = Array.from(els.bitLadder.querySelectorAll('.ladder-node'));
  els.dailyDateTag.textContent = getTodayString().slice(5);

  // ================= 遊戲核心狀態 =================
  const MAX_STACK = 8;
  const COS30 = Math.cos(Math.PI / 6);

  const state = {
    phase: 'menu',
    mode: 'arcade',
    rng: Math.random,

    stageIdx: 0,
    maxStageIdx: 0,
    evolveBannerTimer: 0,
    evolveBannerText: '',
    evolveBannerSub: '',

    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    cx: window.innerWidth / 2,
    cy: window.innerHeight / 2,
    coreApothem: 62,
    blockH: 22,
    outerApothem: 238,
    spawnApothem: 340,

    rotationSteps: 0,
    currentAngle: 0,
    targetAngle: 0,
    angularVel: 0,
    stacks: [[], [], [], [], [], []],
    falling: [],

    score: 0,
    displayScore: 0,
    bestArcade: Number(localStorage.getItem('neonhex_bits_best_arcade') || 0),
    bestDaily: Number(localStorage.getItem(`neonhex_bits_best_daily_${getTodayString()}`) || 0),
    combo: 1,
    maxCombo: 1,
    comboTimer: 0,
    comboDuration: 4.8,
    clearedBlocks: 0,
    elapsedTime: 0,
    bpm: 112,
    peakBpm: 112,

    overdrive: 20,
    spawnTimer: 0.4,
    fastDrop: false,
    keyFastDrop: false,
    btnFastDrop: false,
    gestureFastDrop: false,
    multiTouchFastDrop: false,
    tapFlashLeft: 0,
    tapFlashRight: 0,
    pendingChainTimer: 0,
    currentChain: 0,
    inDanger: false,
    dangerSlots: [false, false, false, false, false, false],

    beatPulse: 0,
    hitStop: 0,
    shakeMag: 0,
    shakeX: 0,
    shakeY: 0,
    flashAlpha: 0,
    flashColor: '#FFFFFF',
    rotateTrail: 0,
    bgTime: 0,
    spectrumSmoothed: new Float32Array(12),

    particles: [],
    shockwaves: [],
    floatingTexts: [],
    ambientDots: []
  };

  function getStage(idx = state.stageIdx) {
    return BIT_STAGES[Math.max(0, Math.min(BIT_STAGES.length - 1, idx))];
  }

  function applyThemeToDOM(stage) {
    appEl.setAttribute('data-bit', String(stage.bits));
    document.documentElement.style.setProperty('--theme-accent', stage.accent);
    document.documentElement.style.setProperty('--theme-secondary', stage.secondary);

    els.hudBitBadge.textContent = stage.label;
    els.hudSynthPill.textContent = stage.synthLabel.replace('♪ ', '');
    els.hudScoreLabel.textContent = `STAGE 0${stage.tier + 1} // ${stage.label} ${stage.name}`;

    ladderNodes.forEach((node, idx) => {
      node.classList.toggle('active', idx === stage.tier);
      node.classList.toggle('unlocked', idx < stage.tier);
    });
  }

  // ================= 畫面尺寸自適應 =================
  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const isMobileLayout = state.width < 720;
    if (isMobileLayout) {
      const topSafe = 148;
      const bottomSafe = 158;
      const availH = Math.max(250, state.height - topSafe - bottomSafe);
      state.cx = state.width / 2;
      state.cy = topSafe + availH / 2;

      const fitDim = Math.min(state.width * 0.96, availH * 0.95);
      state.coreApothem = Math.max(36, fitDim * 0.112);
      state.blockH = Math.max(13, fitDim * 0.036);
    } else {
      state.cx = state.width / 2;
      state.cy = state.height / 2 + 8;

      const minDim = Math.min(state.width, state.height);
      state.coreApothem = Math.max(42, minDim * 0.095 * 0.9);
      state.blockH = Math.max(15, minDim * 0.032 * 0.9);
    }
    state.outerApothem = state.coreApothem + MAX_STACK * state.blockH;
    state.spawnApothem = Math.max(state.outerApothem + Math.min(state.width, state.height) * 0.16, Math.hypot(state.width, state.height) * 0.34);

    if (state.ambientDots.length === 0) {
      for (let i = 0; i < 54; i++) {
        state.ambientDots.push({
          angle: Math.random() * Math.PI * 2,
          radius: 0.16 + Math.random() * 0.65,
          size: 1 + Math.random() * 2.4,
          speed: (0.04 + Math.random() * 0.13) * (Math.random() < 0.5 ? 1 : -1),
          alpha: 0.18 + Math.random() * 0.48,
          slot: i % 5
        });
      }
    }
  }

  window.addEventListener('resize', resize);
  resize();

  window.audioEngine.onBeatCallback = (strength) => {
    state.beatPulse = Math.max(state.beatPulse, strength);
    els.bpmDot.classList.add('beat');
    setTimeout(() => els.bpmDot.classList.remove('beat'), 90);
  };

  // ================= 幾何輔助 =================
  function worldToSlot(worldLane) {
    return ((worldLane - state.rotationSteps) % 6 + 6) % 6;
  }

  function laneBaseAngle(laneIdx, offsetAngle = 0) {
    return -Math.PI / 2 + laneIdx * (Math.PI / 3) + offsetAngle;
  }

  function getTrapezoidPoints(centerAngle, innerApothem, outerApothem, insetRad = 0.018) {
    const halfArc = Math.PI / 6 - insetRad;
    const a1 = centerAngle - halfArc;
    const a2 = centerAngle + halfArc;
    const rIn = innerApothem / COS30;
    const rOut = outerApothem / COS30;
    return [
      { x: state.cx + Math.cos(a1) * rIn,  y: state.cy + Math.sin(a1) * rIn },
      { x: state.cx + Math.cos(a2) * rIn,  y: state.cy + Math.sin(a2) * rIn },
      { x: state.cx + Math.cos(a2) * rOut, y: state.cy + Math.sin(a2) * rOut },
      { x: state.cx + Math.cos(a1) * rOut, y: state.cy + Math.sin(a1) * rOut }
    ];
  }

  // ================= 視覺特效生成器 =================
  function addShake(amount) {
    state.shakeMag = Math.min(22, Math.max(state.shakeMag, amount));
  }

  function spawnShockwave(color, startRadius, maxRadius, lineWidth = 4) {
    state.shockwaves.push({
      color,
      radius: startRadius,
      maxRadius,
      lineWidth,
      alpha: 0.94
    });
  }

  function spawnBlockExplosion(x, y, color, count = 14) {
    const stage = getStage();
    const shape = stage.tier <= 2 ? 'square' : (stage.tier >= 6 ? 'diamond' : 'circle');
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * (240 + stage.tier * 24);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * (4 + stage.tier * 0.4),
        color,
        shape,
        life: 0.36 + Math.random() * 0.36,
        maxLife: 0.72,
        drag: 0.93
      });
    }
  }

  function spawnFloatingText(x, y, text, color = '#FFFFFF', scale = 1) {
    state.floatingTexts.push({
      x,
      y,
      vy: -65,
      text,
      color,
      scale,
      life: 1.0,
      maxLife: 1.0
    });
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 2400);
  }

  // ================= 位元關卡進化判定 =================
  function checkBitEvolution() {
    let targetIdx = 0;
    for (let i = BIT_STAGES.length - 1; i >= 0; i--) {
      if (state.score >= BIT_STAGES[i].minScore) {
        targetIdx = i;
        break;
      }
    }

    if (targetIdx > state.stageIdx) {
      state.stageIdx = targetIdx;
      state.maxStageIdx = Math.max(state.maxStageIdx, targetIdx);
      const newStage = getStage();

      applyThemeToDOM(newStage);
      window.audioEngine.playBitEvolve(newStage.tier);
      window.audioEngine.setMusicState({
        bitTier: newStage.tier,
        bpm: newStage.bpm,
        combo: state.comboTimer > 0 ? state.combo : 1,
        danger: state.inDanger
      });

      addShake(15);
      state.hitStop = 0.055;
      state.flashColor = newStage.accent;
      state.flashAlpha = 0.38;
      spawnShockwave(newStage.accent, state.coreApothem * 0.7, state.outerApothem * 1.55, 7);
      spawnShockwave(newStage.secondary, state.coreApothem, state.outerApothem * 1.25, 4);

      for (let s = 0; s < 6; s++) {
        for (const blk of state.stacks[s]) {
          blk.flash = 1.0;
          blk.squash = 0.55;
        }
      }

      state.evolveBannerTimer = 2.4;
      state.evolveBannerText = `▲ ${newStage.label} // ${newStage.name}`;
      state.evolveBannerSub = `SYNTH ENGINE: ${newStage.synthLabel} · SPEED UP!`;

      els.hudBitBadge.classList.add('levelup');
      setTimeout(() => els.hudBitBadge.classList.remove('levelup'), 380);
    }
  }

  // ================= 遊戲流程控制 =================
  function resetGame() {
    if (state.mode === 'daily') {
      state.rng = createSeededRandom(`NEONHEX-BITS-DAILY-${getTodayString()}`);
    } else {
      state.rng = Math.random;
    }

    state.stageIdx = 0;
    state.maxStageIdx = 0;
    state.evolveBannerTimer = 1.8;
    state.evolveBannerText = 'STAGE 01 // 1-BIT MONO';
    state.evolveBannerSub = 'SYNTH: ♪ 1-BIT BEEPER';

    state.rotationSteps = 0;
    state.currentAngle = 0;
    state.targetAngle = 0;
    state.angularVel = 0;
    state.stacks = [[], [], [], [], [], []];
    state.falling = [];

    state.score = 0;
    state.displayScore = 0;
    state.combo = 1;
    state.maxCombo = 1;
    state.comboTimer = 0;
    state.comboDuration = 4.8;
    state.clearedBlocks = 0;
    state.elapsedTime = 0;
    state.bpm = BIT_STAGES[0].bpm;
    state.peakBpm = BIT_STAGES[0].bpm;

    state.overdrive = 20;
    state.spawnTimer = 0.35;
    state.fastDrop = false;
    state.keyFastDrop = false;
    state.btnFastDrop = false;
    state.gestureFastDrop = false;
    state.multiTouchFastDrop = false;
    state.tapFlashLeft = 0;
    state.tapFlashRight = 0;
    els.touchDrop.classList.remove('pressed');
    state.pendingChainTimer = 0;
    state.currentChain = 0;
    state.inDanger = false;
    state.dangerSlots = [false, false, false, false, false, false];

    state.hitStop = 0;
    state.shakeMag = 0;
    state.flashAlpha = 0;
    state.particles = [];
    state.shockwaves = [];
    state.floatingTexts = [];

    for (let i = 0; i < 3; i++) {
      const slot = Math.floor(state.rng() * 6);
      if (state.stacks[slot].length === 0) {
        const c = Math.floor(state.rng() * BIT_STAGES[0].colorCount);
        state.stacks[slot].push({
          colorIdx: c,
          isWild: false,
          visualDist: state.coreApothem,
          squash: 0,
          flash: 0.7
        });
      }
    }

    applyThemeToDOM(BIT_STAGES[0]);
    updateHudAll();
  }

  function startGame() {
    window.audioEngine.init();
    resetGame();
    state.phase = 'playing';

    els.startOverlay.classList.add('hidden');
    els.gameOverOverlay.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    els.hud.classList.remove('hidden');
    els.bottomHud.classList.remove('hidden');

    window.audioEngine.setMusicState({
      bitTier: 0,
      bpm: BIT_STAGES[0].bpm,
      combo: 1,
      danger: false
    });
    window.audioEngine.startMusic();
    window.audioEngine.pauseMusic(false);
    spawnShockwave('#FFFFFF', state.coreApothem, state.outerApothem * 1.2, 4);
  }

  function togglePause() {
    if (state.phase === 'playing') {
      state.phase = 'paused';
      els.pauseOverlay.classList.remove('hidden');
      window.audioEngine.pauseMusic(true);
    } else if (state.phase === 'paused') {
      state.phase = 'playing';
      els.pauseOverlay.classList.add('hidden');
      window.audioEngine.pauseMusic(false);
    }
  }

  function backToMenu() {
    state.phase = 'menu';
    window.audioEngine.stopMusic();
    els.hud.classList.add('hidden');
    els.bottomHud.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    els.gameOverOverlay.classList.add('hidden');
    els.dangerEdge.classList.remove('active');
    els.startOverlay.classList.remove('hidden');
    applyThemeToDOM(BIT_STAGES[3]);
  }

  function triggerGameOver() {
    state.phase = 'gameover';
    window.audioEngine.playGameOver();
    window.audioEngine.pauseMusic(true);
    addShake(16);
    state.flashColor = '#FF2A85';
    state.flashAlpha = 0.42;
    els.dangerEdge.classList.remove('active');

    let isNewBest = false;
    if (state.mode === 'daily') {
      if (state.score > state.bestDaily) {
        state.bestDaily = state.score;
        localStorage.setItem(`neonhex_bits_best_daily_${getTodayString()}`, String(state.score));
        isNewBest = true;
      }
    } else {
      if (state.score > state.bestArcade) {
        state.bestArcade = state.score;
        localStorage.setItem('neonhex_bits_best_arcade', String(state.score));
        isNewBest = true;
      }
    }

    const reachedStage = getStage(state.maxStageIdx);
    els.goSubtitle.textContent = state.mode === 'daily'
      ? `DAILY // ${getTodayString()}`
      : 'RUN TERMINATED';
    els.goTitle.textContent = isNewBest ? 'NEW HIGH SCORE' : 'FINAL SCORE';
    els.goMaxBit.textContent = `${reachedStage.label} // ${reachedStage.name}`;
    els.goScore.textContent = state.score.toLocaleString();
    els.goNewBest.classList.toggle('hidden', !isNewBest);
    els.goMaxCombo.textContent = `x${state.maxCombo}`;
    els.goCleared.textContent = String(state.clearedBlocks);
    els.goTime.textContent = formatTime(state.elapsedTime);
    els.goPeakBpm.textContent = `${Math.round(state.peakBpm)} BPM`;

    // 重置本局全球榜登錄表單（分數 > 0 才開放送出）
    resetSubmitForm();

    setTimeout(() => {
      if (state.phase === 'gameover') {
        els.gameOverOverlay.classList.remove('hidden');
      }
    }, 360);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  // ================= 玩家操作 =================
  function syncFastDrop() {
    const active = state.keyFastDrop || state.btnFastDrop || state.gestureFastDrop || state.multiTouchFastDrop;
    state.fastDrop = active;
    els.touchDrop.classList.toggle('pressed', active);
  }

  function rotateHex(dir) {
    if (state.phase !== 'playing') return;

    // 防止高塔側面旋轉穿模撞進已低於塔頂的落塊造成瞬移破圖
    const nextSteps = state.rotationSteps + dir;
    for (const b of state.falling) {
      const nextSlot = ((b.worldLane - nextSteps) % 6 + 6) % 6;
      const nextStackTop = state.coreApothem + state.stacks[nextSlot].length * state.blockH;
      if (b.dist < nextStackTop - state.blockH * 0.32) {
        // 側面受阻：給予輕微反作用力回饋，避免穿模瞬移
        state.angularVel += dir * 3.2;
        addShake(2.2);
        window.audioEngine.vibrate([12]);
        return;
      }
    }

    state.rotationSteps = nextSteps;
    state.targetAngle = state.rotationSteps * (Math.PI / 3);
    state.rotateTrail = dir * 1.0;
    if (dir < 0) state.tapFlashLeft = 1.0;
    else state.tapFlashRight = 1.0;
    window.audioEngine.playRotate(dir);
  }

  function triggerOverdrive() {
    if (state.phase !== 'playing' || state.overdrive < 100) return;

    const stage = getStage();
    state.overdrive = 0;
    window.audioEngine.playOverdrive();
    addShake(15);
    state.hitStop = 0.055;
    state.flashColor = stage.accent;
    state.flashAlpha = 0.35;
    spawnShockwave(stage.accent, state.coreApothem, state.outerApothem * 1.5, 8);
    spawnShockwave(stage.secondary, state.coreApothem * 0.8, state.outerApothem * 1.25, 4);

    let removed = 0;
    for (let slot = 0; slot < 6; slot++) {
      const stack = state.stacks[slot];
      for (let k = 0; k < 2 && stack.length > 0; k++) {
        const popped = stack.pop();
        const layerIdx = stack.length;
        const ang = laneBaseAngle(slot, state.currentAngle);
        const dist = state.coreApothem + (layerIdx + 0.5) * state.blockH;
        const px = state.cx + Math.cos(ang) * dist;
        const py = state.cy + Math.sin(ang) * dist;
        const col = popped.isWild ? '#FFFFFF' : stage.palette[popped.colorIdx].hex;
        spawnBlockExplosion(px, py, col, 14);
        removed++;
      }
    }

    state.falling = state.falling.filter((b) => {
      if (b.dist < state.outerApothem * 1.05) {
        const ang = laneBaseAngle(b.worldLane, 0);
        const px = state.cx + Math.cos(ang) * b.dist;
        const py = state.cy + Math.sin(ang) * b.dist;
        spawnBlockExplosion(px, py, b.isWild ? '#FFFFFF' : stage.palette[b.colorIdx].hex, 10);
        removed++;
        return false;
      }
      return true;
    });

    const bonus = removed * 18 + 60;
    addScore(bonus);
    state.clearedBlocks += removed;
    spawnFloatingText(state.cx, state.cy - 26, `⚡ OVERDRIVE +${bonus}`, stage.accent, 1.35);

    updateHudAll();
  }

  // ================= 方塊生成 =================
  function getDynamicSpeedMultiplier() {
    const stage = getStage();
    const scoreBoost = Math.min(0.75, state.score / 4600);
    return stage.speedFactor + scoreBoost;
  }

  function spawnWave() {
    const stage = getStage();
    const waveSize = state.rng() < stage.doubleChance ? 2 : 1;
    const usedLanes = new Set();
    const baseSpeed = state.outerApothem * 0.55 * getDynamicSpeedMultiplier();

    for (let i = 0; i < waveSize; i++) {
      let lane = Math.floor(state.rng() * 6);
      let tries = 0;
      while (usedLanes.has(lane) && tries < 10) {
        lane = (lane + 1) % 6;
        tries++;
      }
      usedLanes.add(lane);

      const isWild = state.rng() < stage.wildChance;
      const colorIdx = Math.floor(state.rng() * stage.colorCount);

      state.falling.push({
        worldLane: lane,
        colorIdx,
        isWild,
        dist: state.spawnApothem + i * state.blockH * 1.65,
        speed: baseSpeed
      });
    }
  }

  // ================= 三消 Flood-Fill 與連鎖 =================
  function checkMatches(isChain = false) {
    const maxColors = 5;
    const toClear = new Set();

    for (let targetColor = 0; targetColor < maxColors; targetColor++) {
      const visited = new Set();

      for (let s = 0; s < 6; s++) {
        const stack = state.stacks[s];
        for (let l = 0; l < stack.length; l++) {
          const block = stack[l];
          const key = `${s},${l}`;
          if (visited.has(key)) continue;
          if (!block.isWild && block.colorIdx !== targetColor) continue;

          const queue = [[s, l]];
          const group = [];
          visited.add(key);

          while (queue.length > 0) {
            const [cs, cl] = queue.shift();
            group.push([cs, cl]);

            const neighbors = [
              [cs, cl - 1],
              [cs, cl + 1],
              [(cs + 1) % 6, cl],
              [(cs + 5) % 6, cl]
            ];

            for (const [ns, nl] of neighbors) {
              if (nl < 0 || nl >= state.stacks[ns].length) continue;
              const nKey = `${ns},${nl}`;
              if (visited.has(nKey)) continue;
              const nb = state.stacks[ns][nl];
              if (nb.isWild || nb.colorIdx === targetColor) {
                visited.add(nKey);
                queue.push([ns, nl]);
              }
            }
          }

          if (group.length >= 3) {
            const hasSolid = group.some(([gs, gl]) => !state.stacks[gs][gl].isWild);
            if (hasSolid || targetColor === 0) {
              group.forEach(([gs, gl]) => toClear.add(`${gs},${gl}`));
            }
          }
        }
      }
    }

    if (toClear.size === 0) {
      state.currentChain = 0;
      return false;
    }

    const stage = getStage();
    if (isChain) state.currentChain += 1;
    else state.currentChain = 1;

    if (state.comboTimer > 0) state.combo += 1;
    else state.combo = 1;

    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.comboTimer = state.comboDuration;

    const clearedCount = toClear.size;
    state.clearedBlocks += clearedCount;

    let avgX = 0;
    let avgY = 0;
    let primaryHex = stage.accent;

    toClear.forEach((key) => {
      const [s, l] = key.split(',').map(Number);
      const blk = state.stacks[s][l];
      const ang = laneBaseAngle(s, state.currentAngle);
      const dist = state.coreApothem + (l + 0.5) * state.blockH;
      const px = state.cx + Math.cos(ang) * dist;
      const py = state.cy + Math.sin(ang) * dist;
      avgX += px;
      avgY += py;
      primaryHex = blk.isWild ? '#FFFFFF' : stage.palette[blk.colorIdx].hex;
      spawnBlockExplosion(px, py, primaryHex, clearedCount >= 5 ? 18 : 13);
    });

    avgX /= clearedCount;
    avgY /= clearedCount;

    for (let s = 0; s < 6; s++) {
      state.stacks[s] = state.stacks[s].filter((_, idx) => !toClear.has(`${s},${idx}`));
    }

    const remaining = state.stacks.reduce((acc, st) => acc + st.length, 0);
    const perfectBonus = remaining === 0 ? 150 : 0;

    const bitBonusMult = 1 + stage.tier * 0.14;
    const basePts = clearedCount * clearedCount * 5;
    const comboFactor = 1 + (state.combo - 1) * 0.45;
    const chainFactor = 1 + (state.currentChain - 1) * 0.6;
    const gained = Math.round((basePts * comboFactor * chainFactor + perfectBonus) * bitBonusMult);

    addScore(gained);

    const chargeGain = clearedCount * 5.4 + (state.combo - 1) * 2.5;
    state.overdrive = Math.min(100, state.overdrive + chargeGain);

    window.audioEngine.playClear(state.combo, clearedCount, state.currentChain);
    addShake(Math.min(14, 4.5 + clearedCount * 1.1 + state.currentChain * 2.2));
    if (clearedCount >= 4 || state.currentChain >= 2) {
      state.hitStop = 0.042;
      state.flashColor = primaryHex;
      state.flashAlpha = 0.2;
    }

    spawnShockwave(primaryHex, state.coreApothem * 0.9, state.outerApothem * 1.18, clearedCount >= 5 ? 6 : 4);

    let label = `+${gained}`;
    if (perfectBonus > 0) label = `★ PERFECT CLEAR +${gained}`;
    else if (state.currentChain >= 2) label = `CHAIN x${state.currentChain}! +${gained}`;
    else if (state.combo >= 3) label = `COMBO x${state.combo}! +${gained}`;

    spawnFloatingText(avgX, avgY - 8, label, primaryHex, Math.min(1.45, 1 + (state.combo - 1) * 0.08));

    state.pendingChainTimer = 0.14;
    updateHudAll();
    return true;
  }

  function addScore(pts) {
    state.score += pts;
    els.hudScore.classList.add('bump');
    clearTimeout(addScore._t);
    addScore._t = setTimeout(() => els.hudScore.classList.remove('bump'), 130);
    checkBitEvolution();
  }

  function checkOverflow() {
    let overflowed = false;
    let dangerAny = false;

    for (let s = 0; s < 6; s++) {
      const len = state.stacks[s].length;
      state.dangerSlots[s] = len >= MAX_STACK - 1;
      if (len >= MAX_STACK - 1) dangerAny = true;
      if (len > MAX_STACK) overflowed = true;
    }

    state.inDanger = dangerAny;
    els.dangerEdge.classList.toggle('active', dangerAny && state.phase === 'playing');

    if (overflowed) {
      triggerGameOver();
      return true;
    }
    return false;
  }

  // ================= HUD 更新 =================
  function updateHudAll() {
    const stage = getStage();
    const nextStage = BIT_STAGES[state.stageIdx + 1];

    const best = state.mode === 'daily'
      ? Math.max(state.bestDaily, state.score)
      : Math.max(state.bestArcade, state.score);
    els.hudBest.textContent = best.toLocaleString();
    els.hudBpm.textContent = `${Math.round(state.bpm)} BPM`;

    if (nextStage) {
      const span = nextStage.minScore - stage.minScore;
      const pct = Math.max(0, Math.min(100, ((state.score - stage.minScore) / span) * 100));
      els.bitProgressFill.style.width = `${pct}%`;
      const remain = Math.max(0, nextStage.minScore - state.score);
      els.bitProgressText.textContent = `NEXT: ${nextStage.label} (-${remain})`;
    } else {
      els.bitProgressFill.style.width = '100%';
      const overclock = Math.floor((state.score - stage.minScore) / 450);
      els.bitProgressText.textContent = overclock > 0
        ? `MAX 128-BIT · SINGULARITY +${overclock}`
        : 'MAX 128-BIT · SINGULARITY';
    }

    if (state.combo > 1 && state.comboTimer > 0) {
      els.hudCombo.textContent = `COMBO x${state.combo}`;
      els.hudCombo.classList.add('visible');
      els.hudCombo.classList.toggle('hot', state.combo >= 4);
    } else {
      els.hudCombo.classList.remove('visible', 'hot');
    }

    const odPct = Math.floor(state.overdrive);
    els.overdriveFill.style.width = `${odPct}%`;
    const ready = odPct >= 100;
    els.btnOverdrive.disabled = !ready;
    els.btnOverdrive.classList.toggle('ready', ready);
    els.overdriveHint.textContent = ready ? 'READY [SPACE]' : `${odPct}% [SPACE]`;
  }

  // ================= 物理與主循環更新 =================
  function update(dt) {
    state.bgTime += dt;
    state.beatPulse = Math.max(0, state.beatPulse - dt * 3.8);
    state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.9);
    state.tapFlashLeft = Math.max(0, state.tapFlashLeft - dt * 6.5);
    state.tapFlashRight = Math.max(0, state.tapFlashRight - dt * 6.5);
    state.rotateTrail *= Math.pow(0.001, dt);
    if (state.evolveBannerTimer > 0) state.evolveBannerTimer = Math.max(0, state.evolveBannerTimer - dt);

    // 平滑採樣真實即時音頻頻譜
    const rawSpec = window.audioEngine.getSpectrum(12);
    for (let i = 0; i < 12; i++) {
      const fallback = state.phase === 'playing' ? state.beatPulse * (0.45 + 0.35 * Math.sin(state.bgTime * 7 + i)) : 0;
      const targetVal = Math.max(rawSpec[i], fallback * 0.55);
      state.spectrumSmoothed[i] += (targetVal - state.spectrumSmoothed[i]) * Math.min(1, dt * 18);
    }

    if (state.shakeMag > 0.1) {
      state.shakeX = (Math.random() * 2 - 1) * state.shakeMag;
      state.shakeY = (Math.random() * 2 - 1) * state.shakeMag;
      state.shakeMag *= Math.pow(0.0008, dt);
    } else {
      state.shakeMag = 0;
      state.shakeX = 0;
      state.shakeY = 0;
    }

    const stage = getStage();
    const dotSpeedMult = 1 + stage.tier * 0.25 + state.beatPulse * 0.5;
    for (const d of state.ambientDots) {
      d.angle += d.speed * dt * dotSpeedMult;
    }

    updateEffects(dt);

    if (state.phase === 'menu') {
      state.currentAngle += dt * 0.28;
      return;
    }

    if (state.phase !== 'playing') return;

    if (state.hitStop > 0) {
      state.hitStop -= dt;
      return;
    }

    state.elapsedTime += dt;

    const scoreBpmBoost = Math.min(12, state.score / 320);
    const targetBpm = Math.min(174, stage.bpm + scoreBpmBoost + Math.min(6, (state.combo - 1) * 1.2));
    state.bpm += (targetBpm - state.bpm) * Math.min(1, dt * 3);
    state.peakBpm = Math.max(state.peakBpm, state.bpm);

    window.audioEngine.setMusicState({
      bitTier: stage.tier,
      bpm: state.bpm,
      combo: state.comboTimer > 0 ? state.combo : 1,
      danger: state.inDanger
    });

    if (state.displayScore < state.score) {
      const diff = state.score - state.displayScore;
      state.displayScore += Math.max(1, Math.ceil(diff * Math.min(1, dt * 14)));
      if (state.displayScore > state.score) state.displayScore = state.score;
      els.hudScore.textContent = state.displayScore.toLocaleString();
    } else {
      els.hudScore.textContent = state.score.toLocaleString();
    }
    els.hudBpm.textContent = `${Math.round(state.bpm)} BPM`;

    const stiffness = 380;
    const damping = 26;
    const angleDiff = state.targetAngle - state.currentAngle;
    state.angularVel += angleDiff * stiffness * dt;
    state.angularVel *= Math.exp(-damping * dt);
    state.currentAngle += state.angularVel * dt;

    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.comboTimer = 0;
        state.combo = 1;
        updateHudAll();
      }
    }

    if (state.pendingChainTimer > 0) {
      state.pendingChainTimer -= dt;
      if (state.pendingChainTimer <= 0) {
        checkMatches(true);
      }
    }

    for (let s = 0; s < 6; s++) {
      const stack = state.stacks[s];
      for (let l = 0; l < stack.length; l++) {
        const blk = stack[l];
        const targetDist = state.coreApothem + l * state.blockH;
        blk.visualDist += (targetDist - blk.visualDist) * Math.min(1, dt * 20);
        blk.squash = Math.max(0, blk.squash - dt * 6.5);
        blk.flash = Math.max(0, blk.flash - dt * 4.2);
      }
    }

    const dynamicInterval = Math.max(0.58, stage.spawnInterval - Math.min(0.24, state.score / 10000));
    state.spawnTimer -= dt * (state.fastDrop ? 1.9 : 1.0);
    if (state.spawnTimer <= 0) {
      spawnWave();
      state.spawnTimer = dynamicInterval;
    }

    const speedFactor = state.fastDrop ? 3.4 : 1.0;
    for (let i = state.falling.length - 1; i >= 0; i--) {
      const b = state.falling[i];
      b.dist -= b.speed * speedFactor * dt;

      const slot = worldToSlot(b.worldLane);
      const stack = state.stacks[slot];
      const landingDist = state.coreApothem + stack.length * state.blockH;

      if (b.dist <= landingDist) {
        stack.push({
          colorIdx: b.colorIdx,
          isWild: b.isWild,
          visualDist: landingDist + state.blockH * 0.25,
          squash: 1.0,
          flash: 1.0
        });
        state.falling.splice(i, 1);

        window.audioEngine.playLand(stack.length / MAX_STACK);
        addShake(state.fastDrop ? 3.8 : 2.0);

        const ang = laneBaseAngle(b.worldLane, 0);
        const hx = state.cx + Math.cos(ang) * (landingDist + state.blockH * 0.4);
        const hy = state.cy + Math.sin(ang) * (landingDist + state.blockH * 0.4);
        const pCol = b.isWild ? '#FFFFFF' : stage.palette[b.colorIdx].light;
        spawnBlockExplosion(hx, hy, pCol, 5);

        const matched = checkMatches(false);
        if (!matched) {
          if (checkOverflow()) return;
        }
      }
    }

    let dangerAny = false;
    for (let s = 0; s < 6; s++) {
      const isHigh = state.stacks[s].length >= MAX_STACK - 1;
      state.dangerSlots[s] = isHigh;
      if (isHigh) dangerAny = true;
    }
    state.inDanger = dangerAny;
    els.dangerEdge.classList.toggle('active', dangerAny);
  }

  function updateEffects(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const w = state.shockwaves[i];
      w.radius += (w.maxRadius - w.radius) * Math.min(1, dt * 9.5);
      w.alpha -= dt * 2.1;
      if (w.alpha <= 0.02) state.shockwaves.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const f = state.floatingTexts[i];
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.92, dt * 60);
      f.life -= dt;
      if (f.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  // ================= 8 大 BIT 外觀客製化 Canvas 精修渲染 =================
  function render() {
    const w = state.width;
    const h = state.height;
    const stage = state.phase === 'menu' ? BIT_STAGES[3] : getStage();

    // 1. 背景漸層
    const bgGrad = ctx.createRadialGradient(
      state.cx, state.cy, state.coreApothem * 0.35,
      state.cx, state.cy, Math.max(w, h) * 0.72
    );
    if (stage.style === 'dnb64bit') {
      const hue = (state.bgTime * 48) % 360;
      bgGrad.addColorStop(0, `hsla(${hue}, 78%, ${14 + state.beatPulse * 8}%, 1)`);
      bgGrad.addColorStop(0.52, '#060B18');
      bgGrad.addColorStop(1, '#020308');
    } else if (stage.style === 'singularity128bit') {
      const hue = (44 + Math.sin(state.bgTime * 1.4) * 26) % 360;
      bgGrad.addColorStop(0, `hsla(${hue}, 82%, ${18 + state.beatPulse * 10}%, 1)`);
      bgGrad.addColorStop(0.45, '#120C22');
      bgGrad.addColorStop(1, '#020207');
    } else {
      const [r, g, b] = stage.bgInner;
      const boost = Math.floor(state.beatPulse * 18);
      bgGrad.addColorStop(0, `rgb(${r + boost}, ${g + boost}, ${b + boost})`);
      bgGrad.addColorStop(0.55, stage.bgMid);
      bgGrad.addColorStop(1, stage.bgOuter);
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(state.shakeX, state.shakeY);

    // 2. 階段專屬背景幾何與光效
    drawStageBackground(stage);

    // 3. 漂浮星塵微粒
    drawAmbientDots(stage);

    // 4. 6 條軌道導引線
    drawLaneGuides(stage);

    // 5. 外圍六角邊界 + 連擊倒數光條
    drawOuterBoundaryAndComboBar(stage);

    // 6. 落下方塊
    drawFallingBlocks(stage);

    // 7. 已堆疊方塊
    drawStackedBlocks(stage);

    // 8. 中心六角反應爐（含各階段專屬幾何核心＋即時音頻頻譜光環！）
    drawHexCore(stage);

    // 9. 衝擊波圓環
    for (const sw of state.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth;
      if (stage.tier >= 3) {
        ctx.shadowBlur = 18;
        ctx.shadowColor = sw.color;
      }
      drawHexagonPath(state.cx, state.cy, sw.radius / COS30, state.currentAngle);
      ctx.stroke();
      ctx.restore();
    }

    // 10. 爆破粒子（方形像素 / 霓虹圓光點 / 水晶菱形）
    for (const p of state.particles) {
      const ratio = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.fillStyle = p.color;
      if (stage.tier >= 3) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;
      }
      const sz = p.size * ratio;
      if (p.shape === 'square') {
        ctx.fillRect(p.x - sz, p.y - sz, sz * 2, sz * 2);
      } else if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - sz * 1.4);
        ctx.lineTo(p.x + sz * 1.1, p.y);
        ctx.lineTo(p.x, p.y + sz * 1.4);
        ctx.lineTo(p.x - sz * 1.1, p.y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 11. 漂浮分數 / Combo 文字
    for (const f of state.floatingTexts) {
      const ratio = Math.max(0, f.life / f.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.4);
      ctx.font = `900 ${Math.round(18 * f.scale)}px 'Orbitron', 'Noto Sans TC', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = stage.tier >= 3 ? 16 : 6;
      ctx.shadowColor = f.color;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(f.text, f.x, f.y);
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 1.2;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.restore();
    }

    // 12. 關卡與音色進化橫幅公告
    if (state.evolveBannerTimer > 0 && state.phase === 'playing') {
      const alpha = Math.min(1, state.evolveBannerTimer * 1.5);
      const slideY = (1 - Math.min(1, (2.4 - state.evolveBannerTimer) * 5)) * 14;
      ctx.save();
      ctx.globalAlpha = alpha;
      const yPos = state.cy - state.outerApothem - 42 + slideY;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 21px 'Orbitron', sans-serif`;
      ctx.shadowBlur = 22;
      ctx.shadowColor = stage.accent;
      ctx.fillStyle = stage.accent;
      ctx.fillText(state.evolveBannerText, state.cx, yPos);

      ctx.font = `700 12px 'JetBrains Mono', monospace`;
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fillText(state.evolveBannerSub, state.cx, yPos + 22);
      ctx.restore();
    }

    ctx.restore();

    if (state.flashAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 觸控左右點擊邊緣極簡微光回饋
    if (state.phase === 'playing') {
      if (state.tapFlashLeft > 0.02) {
        const gL = ctx.createLinearGradient(0, 0, 56, 0);
        gL.addColorStop(0, stage.accent);
        gL.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = state.tapFlashLeft * 0.22;
        ctx.fillStyle = gL;
        ctx.fillRect(0, 0, 56, h);
        ctx.restore();
      }
      if (state.tapFlashRight > 0.02) {
        const gR = ctx.createLinearGradient(w, 0, w - 56, 0);
        gR.addColorStop(0, stage.accent);
        gR.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = state.tapFlashRight * 0.22;
        ctx.fillStyle = gR;
        ctx.fillRect(w - 56, 0, 56, h);
        ctx.restore();
      }
    }
  }

  function drawHexagonPath(cx, cy, vertexRadius, angleOffset) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 - Math.PI / 6 + i * (Math.PI / 3) + angleOffset;
      const x = cx + Math.cos(a) * vertexRadius;
      const y = cy + Math.sin(a) * vertexRadius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawStageBackground(stage) {
    const pulseScale = 1 + state.beatPulse * (0.025 + stage.tier * 0.005);
    ctx.save();

    // 1-BIT & 2-BIT：復古點陣直角像素網格
    if (stage.tier <= 1) {
      const step = 36;
      ctx.strokeStyle = stage.gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = (state.cx % step); x < state.width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, state.height);
      }
      for (let y = (state.cy % step); y < state.height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(state.width, y);
      }
      ctx.stroke();
    }

    // 16-BIT SYNTHWAVE：復古蒸氣波水平透視線
    if (stage.style === 'synth16bit') {
      ctx.strokeStyle = 'rgba(255, 138, 0, 0.09)';
      ctx.lineWidth = 1;
      const offset = (state.bgTime * 28) % 32;
      for (let y = state.cy + 40; y < state.height; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y + offset * 0.5);
        ctx.lineTo(state.width, y + offset * 0.5);
        ctx.stroke();
      }
    }

    // 同心六角脈動網格（128-BIT 加入雙重神聖六芒星外陣！）
    const rings = stage.tier <= 1 ? [1.2, 1.65] : [1.18, 1.52, 1.92, 2.38];
    rings.forEach((mult, idx) => {
      const r = (state.outerApothem / COS30) * mult * pulseScale;
      if (stage.style === 'dnb64bit') {
        const hue = (state.bgTime * 75 + idx * 55) % 360;
        ctx.strokeStyle = `hsla(${hue}, 95%, 65%, ${0.15 - idx * 0.02})`;
      } else if (stage.style === 'singularity128bit') {
        ctx.strokeStyle = idx % 2 === 0
          ? `rgba(253, 224, 71, ${0.22 - idx * 0.03})`
          : `rgba(56, 189, 248, ${0.18 - idx * 0.025})`;
      } else {
        ctx.strokeStyle = stage.gridColor;
      }
      ctx.lineWidth = idx === 0 ? 1.6 : 1;
      const spin = stage.tier >= 4
        ? state.bgTime * (0.14 + stage.tier * 0.04) * (idx % 2 === 0 ? 1 : -1)
        : Math.sin(state.bgTime * 0.25 + idx) * 0.02;
      drawHexagonPath(state.cx, state.cy, r, spin);
      ctx.stroke();

      // 128-BIT 額外繪製交錯六角形成神聖十二芒星陣
      if (stage.style === 'singularity128bit' && idx <= 1) {
        drawHexagonPath(state.cx, state.cy, r * 1.03, -spin + Math.PI / 6);
        ctx.stroke();
      }
    });

    // 32-BIT / 64-BIT / 128-BIT：高速星際衝刺流線（Warp Rays）
    if (stage.tier >= 5) {
      const rayCount = stage.tier === 7 ? 32 : (stage.tier === 6 ? 24 : 14);
      for (let i = 0; i < rayCount; i++) {
        const a = (i / rayCount) * Math.PI * 2 + state.bgTime * 0.22;
        const cycle = (state.bgTime * (0.85 + stage.tier * 0.14) + i * 0.37) % 1;
        const r1 = state.outerApothem * (1.05 + cycle * 1.45);
        const r2 = r1 + 26 + state.beatPulse * 26;
        if (stage.tier === 7) {
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(253, 224, 71, ${0.32 * (1 - cycle)})`
            : `rgba(56, 189, 248, ${0.28 * (1 - cycle)})`;
        } else if (stage.tier === 6) {
          ctx.strokeStyle = `hsla(${(state.bgTime * 120 + i * 25) % 360}, 100%, 70%, ${0.26 * (1 - cycle)})`;
        } else {
          ctx.strokeStyle = `rgba(192, 132, 252, ${0.22 * (1 - cycle)})`;
        }
        ctx.lineWidth = stage.tier === 7 ? 2 : 1.6;
        ctx.beginPath();
        ctx.moveTo(state.cx + Math.cos(a) * r1, state.cy + Math.sin(a) * r1);
        ctx.lineTo(state.cx + Math.cos(a) * r2, state.cy + Math.sin(a) * r2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawAmbientDots(stage) {
    const minDim = Math.min(state.width, state.height);
    for (const d of state.ambientDots) {
      const dist = minDim * d.radius * (1 + state.beatPulse * 0.025);
      const px = state.cx + Math.cos(d.angle) * dist;
      const py = state.cy + Math.sin(d.angle) * dist;
      ctx.globalAlpha = d.alpha * (0.6 + state.beatPulse * 0.4);
      ctx.fillStyle = stage.palette[d.slot % stage.colorCount].hex;
      if (stage.tier <= 2) {
        ctx.fillRect(px - d.size, py - d.size, d.size * 2, d.size * 2);
      } else {
        ctx.beginPath();
        ctx.arc(px, py, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawLaneGuides(stage) {
    ctx.save();
    const outerR = (state.outerApothem / COS30) * 1.48;
    const innerR = state.coreApothem / COS30;

    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 - Math.PI / 6 + i * (Math.PI / 3);
      ctx.strokeStyle = stage.tier <= 1 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(state.cx + Math.cos(a) * innerR, state.cy + Math.sin(a) * innerR);
      ctx.lineTo(state.cx + Math.cos(a) * outerR, state.cy + Math.sin(a) * outerR);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawOuterBoundaryAndComboBar(stage) {
    const outerR = state.outerApothem / COS30;
    const verts = [];
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 - Math.PI / 6 + i * (Math.PI / 3);
      verts.push({
        x: state.cx + Math.cos(a) * outerR,
        y: state.cy + Math.sin(a) * outerR
      });
    }

    ctx.save();
    ctx.strokeStyle = stage.tier === 0
      ? 'rgba(255, 255, 255, 0.34)'
      : stage.tier === 1
        ? 'rgba(155, 188, 15, 0.35)'
        : stage.tier === 7
          ? 'rgba(253, 224, 71, 0.42)'
          : 'rgba(180, 205, 255, 0.24)';
    ctx.lineWidth = stage.tier === 7 ? 3.5 : 3;
    ctx.beginPath();
    verts.forEach((v, idx) => (idx === 0 ? ctx.moveTo(v.x, v.y) : ctx.lineTo(v.x, v.y)));
    ctx.closePath();
    ctx.stroke();

    if (state.phase === 'playing') {
      for (let worldLane = 0; worldLane < 6; worldLane++) {
        const slot = worldToSlot(worldLane);
        if (state.dangerSlots[slot]) {
          const v1 = verts[worldLane];
          const v2 = verts[(worldLane + 1) % 6];
          ctx.save();
          ctx.strokeStyle = stage.tier === 0 ? '#FFFFFF' : '#FF2A85';
          ctx.lineWidth = 5;
          ctx.shadowBlur = 18;
          ctx.shadowColor = stage.tier === 0 ? '#FFFFFF' : '#FF2A85';
          ctx.globalAlpha = 0.55 + Math.sin(state.bgTime * 14) * 0.4;
          ctx.beginPath();
          ctx.moveTo(v1.x, v1.y);
          ctx.lineTo(v2.x, v2.y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (state.comboTimer > 0 && state.phase === 'playing') {
      const progress = Math.max(0, Math.min(1, state.comboTimer / state.comboDuration));
      let barColor = stage.accent;
      if (stage.tier >= 3 && stage.tier < 7) {
        if (state.combo >= 6) barColor = '#FFE600';
        else if (state.combo >= 4) barColor = '#FF2A85';
        else if (state.combo >= 2) barColor = '#00FF94';
      }

      const segLen = Math.hypot(verts[1].x - verts[0].x, verts[1].y - verts[0].y);
      const drawLen = segLen * 6 * progress;

      ctx.save();
      ctx.strokeStyle = barColor;
      ctx.lineWidth = 5.5;
      ctx.lineCap = stage.tier <= 2 ? 'butt' : 'round';
      ctx.shadowBlur = stage.tier <= 1 ? 8 : 22;
      ctx.shadowColor = barColor;

      let remaining = drawLen;
      ctx.beginPath();
      for (let i = 0; i < 6 && remaining > 0; i++) {
        const p1 = verts[i];
        const p2 = verts[(i + 1) % 6];
        if (i === 0) ctx.moveTo(p1.x, p1.y);
        if (remaining >= segLen) {
          ctx.lineTo(p2.x, p2.y);
          remaining -= segLen;
        } else {
          const t = remaining / segLen;
          ctx.lineTo(p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t);
          remaining = 0;
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function traceQuadPath(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.closePath();
  }

  // ================= 8 種專屬方塊外觀材質渲染 =================
  function drawBlockTrapezoid(centerAngle, innerApothem, outerApothem, block, stage, isFalling = false) {
    const inset = stage.tier <= 1 ? 0.028 : 0.022;
    const pts = getTrapezoidPoints(centerAngle, innerApothem, outerApothem, inset);
    const pal = stage.palette[block.colorIdx % stage.palette.length];

    ctx.save();
    traceQuadPath(pts);

    if (block.isWild) {
      const hue = (state.bgTime * 210) % 360;
      const grad = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[2].x, pts[2].y);
      grad.addColorStop(0, `hsl(${hue}, 100%, 66%)`);
      grad.addColorStop(0.5, '#FFFFFF');
      grad.addColorStop(1, `hsl(${(hue + 120) % 360}, 100%, 60%)`);
      ctx.fillStyle = grad;
      ctx.shadowBlur = 18;
      ctx.shadowColor = `hsl(${hue}, 100%, 65%)`;
      ctx.fill();
    } else if (stage.style === 'mono1bit' || stage.style === 'lcd2bit') {
      ctx.fillStyle = pal.hex;
      ctx.shadowBlur = isFalling ? 8 : 3;
      ctx.shadowColor = pal.glow;
      ctx.fill();

      ctx.save();
      ctx.shadowBlur = 0;
      ctx.clip();
      const midX = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
      const midY = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;

      if (pal.pattern === 'stripe') {
        // 在方塊自身旋轉座標系繪製足夠長度的斜線，轉動任何角度都不會斷裂閃爍
        const span = Math.max(state.outerApothem * 1.4, Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y));
        ctx.translate(midX, midY);
        ctx.rotate(centerAngle + Math.PI / 2);
        ctx.strokeStyle = stage.style === 'mono1bit' ? 'rgba(10,12,18,0.65)' : 'rgba(8,25,10,0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = -span; k <= span; k += 8) {
          ctx.moveTo(k - span * 0.35, -span * 0.5);
          ctx.lineTo(k + span * 0.35, span * 0.5);
        }
        ctx.stroke();
      } else if (pal.pattern === 'hollow') {
        const innerPts = getTrapezoidPoints(centerAngle, innerApothem + state.blockH * 0.28, outerApothem - state.blockH * 0.28, inset + 0.035);
        ctx.strokeStyle = pal.light;
        ctx.lineWidth = 2;
        traceQuadPath(innerPts);
        ctx.stroke();
      } else if (pal.pattern === 'dots') {
        ctx.fillStyle = 'rgba(10, 30, 12, 0.45)';
        ctx.fillRect(midX - 3, midY - 3, 6, 6);
      }
      ctx.restore();
    } else if (stage.style === 'arcade4bit') {
      ctx.fillStyle = pal.hex;
      ctx.shadowBlur = isFalling ? 10 : 5;
      ctx.shadowColor = pal.glow;
      ctx.fill();

      ctx.save();
      ctx.shadowBlur = 0;
      const hiPts = getTrapezoidPoints(centerAngle, outerApothem - state.blockH * 0.26, outerApothem, inset + 0.005);
      ctx.fillStyle = pal.light;
      ctx.globalAlpha = 0.65;
      traceQuadPath(hiPts);
      ctx.fill();
      ctx.restore();
    } else {
      // 8-BIT / 16-BIT / 32-BIT / 64-BIT / 128-BIT 進階光學材質
      const grad = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[2].x, pts[2].y);
      grad.addColorStop(0, pal.dark);
      grad.addColorStop(0.38, pal.hex);
      grad.addColorStop(1, pal.light);
      ctx.fillStyle = grad;
      ctx.shadowBlur = (isFalling ? 16 : 10) + (stage.tier - 3) * 3;
      ctx.shadowColor = pal.glow;
      ctx.fill();

      // 32-BIT ACID：動態全息斜向掃描反光（使用方塊本地旋轉座標避免截斷）
      if (stage.style === 'acid32bit') {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.clip();
        const midX = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
        const midY = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
        const width = Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y);
        const shimmer = (((state.bgTime * 1.9 + centerAngle) % 1.8) - 0.9) * width;
        ctx.translate(midX, midY);
        ctx.rotate(centerAngle + Math.PI / 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(shimmer - 14, -state.blockH * 1.4);
        ctx.lineTo(shimmer + 14, state.blockH * 1.4);
        ctx.stroke();
        ctx.restore();
      }

      // 64-BIT LIQUID D&B：水晶多面體稜面切割高光
      if (stage.style === 'dnb64bit') {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.clip();
        const midX = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
        const midY = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(midX, midY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.stroke();
        ctx.restore();
      }

      // 128-BIT SINGULARITY：液態白金內光線與脈衝亮核
      if (stage.style === 'singularity128bit') {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.clip();
        const innerPts = getTrapezoidPoints(centerAngle, innerApothem + state.blockH * 0.25, outerApothem - state.blockH * 0.25, inset + 0.025);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 + state.beatPulse * 0.4})`;
        ctx.lineWidth = 1.6;
        traceQuadPath(innerPts);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 重建完整方塊外框 Path（修正 ctx.restore() 不會還原 Path 的 Canvas 破圖問題）
    ctx.shadowBlur = 0;
    traceQuadPath(pts);

    const edgeColor = block.flash > 0.1
      ? '#FFFFFF'
      : stage.tier === 0
        ? '#FFFFFF'
        : stage.tier >= 6
          ? 'rgba(255, 255, 255, 0.88)'
          : 'rgba(255, 255, 255, 0.46)';
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = block.flash > 0.1 ? 2.4 : (stage.tier === 0 || stage.tier === 7 ? 1.8 : 1.15);
    ctx.stroke();

    if (block.flash > 0.05) {
      ctx.globalAlpha = block.flash * 0.55;
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }

    ctx.restore();
  }

  function drawFallingBlocks(stage) {
    for (const b of state.falling) {
      const ang = laneBaseAngle(b.worldLane, 0);
      const inner = b.dist;
      const outer = b.dist + state.blockH * 0.92;

      if (state.fastDrop || stage.tier >= 3) {
        const trailMult = state.fastDrop ? 2.1 : (0.55 + stage.tier * 0.14);
        const tPts = getTrapezoidPoints(ang, outer, outer + state.blockH * trailMult, 0.035);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(tPts[0].x, tPts[0].y);
        ctx.lineTo(tPts[1].x, tPts[1].y);
        ctx.lineTo(tPts[2].x, tPts[2].y);
        ctx.lineTo(tPts[3].x, tPts[3].y);
        ctx.closePath();
        ctx.fillStyle = b.isWild ? 'rgba(255,255,255,0.28)' : stage.palette[b.colorIdx % stage.palette.length].glow;
        ctx.globalAlpha = state.fastDrop ? 0.34 : 0.16;
        ctx.fill();
        ctx.restore();
      }

      drawBlockTrapezoid(ang, inner, outer, b, stage, true);
    }
  }

  function drawStackedBlocks(stage) {
    for (let s = 0; s < 6; s++) {
      const stack = state.stacks[s];
      const ang = laneBaseAngle(s, state.currentAngle);
      for (let l = 0; l < stack.length; l++) {
        const blk = stack[l];
        const squashOffset = blk.squash * state.blockH * 0.16;
        const inner = blk.visualDist;
        const outer = blk.visualDist + state.blockH * 0.94 - squashOffset;
        drawBlockTrapezoid(ang, inner, outer, blk, stage, false);
      }
    }
  }

  // ================= 中心六角反應爐：8 種階段專屬核心幾何 ＋ 即時音頻頻譜光環 =================
  function drawCoreGeometry(stage, coreR) {
    ctx.save();
    ctx.translate(state.cx, state.cy);

    // 1. 環繞中心 12 根即時音頻頻譜條（Audio Visualizer Ring）
    if (state.phase === 'playing') {
      const bars = 12;
      const baseR = coreR * 0.50;
      for (let i = 0; i < bars; i++) {
        const val = state.spectrumSmoothed[i] || 0;
        const ang = (i / bars) * Math.PI * 2 + state.bgTime * (0.4 + stage.tier * 0.12);
        const len = Math.max(2, val * coreR * (0.24 + stage.tier * 0.02));
        const x1 = Math.cos(ang) * baseR;
        const y1 = Math.sin(ang) * baseR;
        const x2 = Math.cos(ang) * (baseR + len);
        const y2 = Math.sin(ang) * (baseR + len);

        ctx.strokeStyle = stage.tier === 6
          ? `hsl(${(state.bgTime * 110 + i * 30) % 360}, 100%, 66%)`
          : (i % 2 === 0 ? stage.accent : stage.secondary);
        ctx.globalAlpha = 0.45 + val * 0.55;
        ctx.lineWidth = stage.tier <= 1 ? 2 : 2.6;
        ctx.lineCap = stage.tier <= 2 ? 'butt' : 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 2. 各階段專屬中央幾何圖騰
    if (stage.tier === 0) {
      // 1-BIT：極簡旋轉像素方框
      ctx.rotate(state.bgTime * 0.6);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.4;
      const s = coreR * 0.46;
      ctx.strokeRect(-s, -s, s * 2, s * 2);
    } else if (stage.tier === 1) {
      // 2-BIT：掌機雙重旋轉菱形
      ctx.strokeStyle = 'rgba(196, 240, 66, 0.35)';
      ctx.lineWidth = 1.5;
      [0.48, 0.64].forEach((m, i) => {
        ctx.save();
        ctx.rotate(state.bgTime * (i === 0 ? 0.8 : -0.5) + Math.PI / 4);
        const s = coreR * m;
        ctx.strokeRect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4);
        ctx.restore();
      });
    } else if (stage.tier === 2) {
      // 4-BIT：街機齒輪六角
      drawHexagonPath(0, 0, coreR * 0.52, -state.currentAngle * 0.7);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (stage.tier === 3) {
      // 8-BIT FM：雙層對向旋轉能量環
      [0.46, 0.62].forEach((m, i) => {
        drawHexagonPath(0, 0, coreR * m, state.bgTime * (i === 0 ? 1.1 : -0.9));
        ctx.strokeStyle = i === 0 ? 'rgba(0, 240, 255, 0.45)' : 'rgba(255, 42, 133, 0.32)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    } else if (stage.tier === 4) {
      // 16-BIT SYNTHWAVE：經典蒸氣波條紋夕陽圓盤
      const sunR = coreR * 0.48;
      const sunGrad = ctx.createLinearGradient(0, -sunR, 0, sunR);
      sunGrad.addColorStop(0, 'rgba(255, 230, 0, 0.36)');
      sunGrad.addColorStop(1, 'rgba(255, 30, 142, 0.36)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(0, 0, sunR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#150726';
      ctx.lineWidth = 2.5;
      for (let y = 2; y < sunR; y += 6) {
        ctx.beginPath();
        ctx.moveTo(-sunR, y);
        ctx.lineTo(sunR, y);
        ctx.stroke();
      }
    } else if (stage.tier === 5) {
      // 32-BIT ACID：電漿螺旋雙三角
      [0, Math.PI].forEach((off, idx) => {
        ctx.save();
        ctx.rotate(state.bgTime * (idx === 0 ? 1.5 : -1.5) + off);
        ctx.strokeStyle = idx === 0 ? 'rgba(192, 132, 252, 0.55)' : 'rgba(0, 240, 255, 0.45)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI * 2) / 3;
          const x = Math.cos(a) * coreR * 0.56;
          const y = Math.sin(a) * coreR * 0.56;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });
    } else if (stage.tier === 6) {
      // 64-BIT LIQUID D&B：虹彩棱鏡脈動雙六角
      const hue = (state.bgTime * 120) % 360;
      drawHexagonPath(0, 0, coreR * (0.48 + state.beatPulse * 0.1), state.bgTime * 1.2);
      ctx.strokeStyle = `hsla(${hue}, 100%, 68%, 0.65)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawHexagonPath(0, 0, coreR * 0.64, -state.bgTime * 0.9);
      ctx.strokeStyle = `hsla(${(hue + 140) % 360}, 100%, 68%, 0.45)`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (stage.tier >= 7) {
      // 128-BIT SINGULARITY：神聖幾何雙重六芒星陣！
      [0, Math.PI / 3].forEach((off, idx) => {
        ctx.save();
        ctx.rotate(state.bgTime * (idx === 0 ? 1.2 : -1.2) + off);
        ctx.strokeStyle = idx === 0 ? 'rgba(253, 224, 71, 0.78)' : 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI * 2) / 3;
          const r = coreR * (0.62 + state.beatPulse * 0.08);
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });
    }

    ctx.restore();
  }

  function drawHexCore(stage) {
    const pulse = 1 + state.beatPulse * (0.045 + stage.tier * 0.008);
    const coreR = (state.coreApothem / COS30) * pulse;

    ctx.save();

    if (Math.abs(state.rotateTrail) > 0.05) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.35, Math.abs(state.rotateTrail) * 0.35);
      ctx.strokeStyle = stage.accent;
      ctx.lineWidth = 3;
      drawHexagonPath(state.cx, state.cy, coreR * 1.06, state.currentAngle - state.rotateTrail * 0.18);
      ctx.stroke();
      ctx.restore();
    }

    const coreGrad = ctx.createRadialGradient(state.cx, state.cy, 4, state.cx, state.cy, coreR);
    coreGrad.addColorStop(0, stage.tier === 0 ? '#181a20' : stage.tier === 1 ? '#133217' : stage.tier === 7 ? '#2c2310' : '#1b2646');
    coreGrad.addColorStop(1, '#070a14');

    drawHexagonPath(state.cx, state.cy, coreR, state.currentAngle);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    let borderCol = state.overdrive >= 100 ? '#00FF94' : (state.inDanger ? '#FF2A85' : stage.accent);
    if (stage.style === 'dnb64bit' && !state.inDanger) {
      borderCol = `hsl(${(state.bgTime * 110) % 360}, 100%, 66%)`;
    }
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = stage.tier >= 5 ? 3.8 : 3;
    ctx.shadowBlur = stage.tier <= 1 ? 8 : (18 + state.beatPulse * 16);
    ctx.shadowColor = borderCol;
    ctx.stroke();

    // 繪製階段專屬核心幾何與即時音頻頻譜
    ctx.shadowBlur = 0;
    drawCoreGeometry(stage, coreR);

    if (state.phase === 'playing') {
      // 外環過載能量條
      const arcR = coreR * 0.74;
      ctx.beginPath();
      ctx.arc(state.cx, state.cy, arcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (state.overdrive / 100));
      ctx.strokeStyle = state.overdrive >= 100 ? '#00FF94' : stage.accent;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.stroke();

      // 中心數字（BIT 等級 / Combo 倍率）
      ctx.fillStyle = state.combo > 1 ? stage.accent : '#FFFFFF';
      ctx.font = `900 ${Math.round(state.coreApothem * (stage.bits >= 100 ? 0.27 : 0.33))}px 'Orbitron', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 12;
      ctx.shadowColor = stage.accent;
      const centerLabel = state.combo > 1
        ? `x${state.combo}`
        : (state.overdrive >= 100 ? '⚡' : `${stage.bits}B`);
      ctx.fillText(centerLabel, state.cx, state.cy + 1);
    }

    ctx.restore();
  }

  // ================= 戰績圖卡 PNG 匯出 =================
  function exportShareCard() {
    const sCtx = shareCanvas.getContext('2d');
    const W = shareCanvas.width;
    const H = shareCanvas.height;
    const stage = getStage(state.maxStageIdx);

    const grad = sCtx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#050812');
    grad.addColorStop(0.55, stage.bgMid);
    grad.addColorStop(1, '#04060d');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, W, H);

    sCtx.save();
    sCtx.translate(W / 2, 465);
    [240, 310, 385].forEach((r, idx) => {
      sCtx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 - Math.PI / 6 + i * (Math.PI / 3);
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) sCtx.moveTo(x, y);
        else sCtx.lineTo(x, y);
      }
      sCtx.closePath();
      sCtx.strokeStyle = idx === 0 ? stage.accent : 'rgba(255, 255, 255, 0.16)';
      sCtx.lineWidth = idx === 0 ? 5 : 2;
      sCtx.stroke();
    });
    sCtx.restore();

    sCtx.textAlign = 'center';
    sCtx.fillStyle = stage.accent;
    sCtx.font = "700 28px 'Orbitron', sans-serif";
    const modeTitle = state.mode === 'daily'
      ? `DAILY CHALLENGE // ${getTodayString()}`
      : `BIT EVOLUTION // ${stage.synthLabel}`;
    sCtx.fillText(modeTitle, W / 2, 115);

    sCtx.fillStyle = '#FFFFFF';
    sCtx.font = "900 72px 'Orbitron', sans-serif";
    sCtx.fillText('NEON HEX // BITS', W / 2, 195);

    sCtx.fillStyle = stage.accent;
    sCtx.font = "700 32px 'JetBrains Mono', monospace";
    sCtx.fillText(`${stage.label} · ${stage.name}`, W / 2, 395);

    sCtx.save();
    sCtx.shadowBlur = 40;
    sCtx.shadowColor = stage.accent;
    sCtx.fillStyle = '#FFFFFF';
    sCtx.font = "700 132px 'JetBrains Mono', monospace";
    sCtx.fillText(state.score.toLocaleString(), W / 2, 520);
    sCtx.restore();

    const cards = [
      { label: 'MAX BIT TIER', val: stage.label, col: stage.accent },
      { label: 'MAX COMBO', val: `x${state.maxCombo}`, col: '#00F0FF' },
      { label: 'BLOCKS CLEARED', val: `${state.clearedBlocks}`, col: '#00FF94' },
      { label: 'PEAK TEMPO', val: `${Math.round(state.peakBpm)} BPM`, col: '#FF2A85' }
    ];

    const startY = 760;
    const cardW = 420;
    const cardH = 160;
    const gap = 36;
    const leftX = (W - (cardW * 2 + gap)) / 2;

    cards.forEach((c, idx) => {
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const x = leftX + colIdx * (cardW + gap);
      const y = startY + rowIdx * (cardH + gap);

      sCtx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      sCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      sCtx.lineWidth = 2;
      roundRect(sCtx, x, y, cardW, cardH, 24);
      sCtx.fill();
      sCtx.stroke();

      sCtx.textAlign = 'left';
      sCtx.fillStyle = '#8b9bb8';
      sCtx.font = "700 22px 'Orbitron', sans-serif";
      sCtx.fillText(c.label, x + 32, y + 54);

      sCtx.fillStyle = c.col;
      sCtx.font = "700 52px 'JetBrains Mono', monospace";
      sCtx.fillText(c.val, x + 32, y + 122);
    });

    sCtx.textAlign = 'center';
    sCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    sCtx.font = "500 24px 'Noto Sans TC', sans-serif";
    sCtx.fillText('從 1-BIT 起跳，你能突破 128-BIT 奇點嗎？ #NeonHexBits', W / 2, 1245);

    const link = document.createElement('a');
    link.download = `neon-hex-bits-${stage.label}-${state.score}-${getTodayString()}.png`;
    link.href = shareCanvas.toDataURL('image/png');
    link.click();

    window.audioEngine.vibrate([15, 20, 25]);
    showToast('CARD SAVED // PNG');
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // ================= 全球排行榜 API 串接 =================
  const lbState = {
    mode: 'arcade',
    submittedThisRun: false,
    myEntryId: null,
    submitting: false
  };

  // 若在同網域 (Vercel) 直接打相對路徑；在 GitHub Pages 等純靜態環境自動導向正式 Vercel API
  function getLeaderboardApiUrl() {
    const host = window.location.hostname;
    if (host.endsWith('vercel.app')) return '/api/leaderboard';
    if (host === '127.0.0.1' || host === 'localhost') return 'https://neon-hex-bits.vercel.app/api/leaderboard';
    return 'https://neon-hex-bits.vercel.app/api/leaderboard';
  }

  function resetSubmitForm() {
    lbState.submittedThisRun = false;
    lbState.submitting = false;
    const savedName = localStorage.getItem('neonhex_player_name') || '';
    els.lbNameInput.value = savedName;
    els.lbSubmitStatus.classList.add('hidden');
    els.lbSubmitStatus.textContent = '';

    if (state.score > 0) {
      els.lbSubmitBox.classList.remove('hidden');
      els.lbSubmitForm.classList.remove('hidden');
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = 'SUBMIT';
    } else {
      els.lbSubmitBox.classList.add('hidden');
    }
  }

  function renderLeaderboardRows(entries) {
    els.lbList.innerHTML = '';
    if (!entries || entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = lbState.mode === 'daily'
        ? 'TODAY HAS NO RECORDS YET // 成為今日第一位上榜玩家！'
        : 'NO RECORDS YET // 搶下全球第一位紀錄！';
      els.lbList.appendChild(empty);
      return;
    }

    const myName = (localStorage.getItem('neonhex_player_name') || '').trim().toLowerCase();

    entries.forEach((item, idx) => {
      const rank = idx + 1;
      const row = document.createElement('div');
      const isMe = (lbState.myEntryId && item.id === lbState.myEntryId)
        || (myName && item.name && item.name.toLowerCase() === myName);
      row.className = `lb-row${rank <= 3 ? ` r${rank}` : ''}${isMe ? ' me' : ''}`;

      const colRank = document.createElement('span');
      colRank.className = 'lb-rank';
      colRank.textContent = String(rank).padStart(2, '0');

      const colName = document.createElement('span');
      colName.className = 'lb-player';
      colName.textContent = item.name || 'ANON';
      if (isMe) {
        const tag = document.createElement('span');
        tag.className = 'lb-you-tag';
        tag.textContent = 'YOU';
        colName.appendChild(tag);
      }

      const colBit = document.createElement('span');
      colBit.className = 'lb-bit';
      colBit.textContent = `${item.maxBits || 1}B`;

      const colScore = document.createElement('span');
      colScore.className = 'lb-score';
      colScore.textContent = Number(item.score || 0).toLocaleString();

      row.appendChild(colRank);
      row.appendChild(colName);
      row.appendChild(colBit);
      row.appendChild(colScore);
      els.lbList.appendChild(row);
    });
  }

  async function fetchLeaderboard(mode = lbState.mode) {
    lbState.mode = mode === 'daily' ? 'daily' : 'arcade';
    els.lbTabArcade.classList.toggle('active', lbState.mode === 'arcade');
    els.lbTabDaily.classList.toggle('active', lbState.mode === 'daily');
    els.lbList.innerHTML = '<div class="lb-empty">SYNCING GLOBAL DATA...</div>';
    els.lbMeta.textContent = 'CONNECTING...';

    try {
      const api = getLeaderboardApiUrl();
      const qs = new URLSearchParams({ mode: lbState.mode, date: getTodayString() });
      const res = await fetch(`${api}?${qs.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'LOAD_FAILED');

      renderLeaderboardRows(data.entries || []);
      const modeTag = lbState.mode === 'daily' ? `DAILY ${data.date}` : 'ALL-TIME';
      els.lbMeta.textContent = data.persistent
        ? `LIVE CLOUD · ${modeTag}`
        : `SYNCED · ${modeTag}`;
    } catch (_) {
      els.lbList.innerHTML = '<div class="lb-empty">UNABLE TO REACH LEADERBOARD SERVER<br>請確認網路連線或稍後重新整理</div>';
      els.lbMeta.textContent = 'OFFLINE';
    }
  }

  function openLeaderboard(preferredMode) {
    els.leaderboardOverlay.classList.remove('hidden');
    fetchLeaderboard(preferredMode || state.mode || 'arcade');
  }

  function closeLeaderboard() {
    els.leaderboardOverlay.classList.add('hidden');
  }

  async function handleScoreSubmit(e) {
    e.preventDefault();
    if (lbState.submitting || lbState.submittedThisRun || state.score <= 0) return;

    const rawName = els.lbNameInput.value.trim();
    const playerName = rawName.slice(0, 14) || 'ANON';
    localStorage.setItem('neonhex_player_name', playerName);
    els.lbNameInput.value = playerName;

    lbState.submitting = true;
    els.btnSubmitScore.disabled = true;
    els.btnSubmitScore.textContent = '...';

    try {
      const reachedStage = getStage(state.maxStageIdx);
      const res = await fetch(getLeaderboardApiUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: state.mode,
          date: getTodayString(),
          name: playerName,
          score: state.score,
          maxBits: reachedStage.bits,
          maxCombo: state.maxCombo,
          cleared: state.clearedBlocks,
          elapsedSec: Math.max(1, Math.round(state.elapsedTime))
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'SUBMIT_FAILED');

      lbState.submittedThisRun = true;
      lbState.myEntryId = data.entryId || null;
      els.lbSubmitForm.classList.add('hidden');
      els.lbSubmitStatus.classList.remove('hidden');
      const rankLabel = data.rank ? `#${String(data.rank).padStart(2, '0')} GLOBAL` : 'REGISTERED';
      els.lbSubmitStatus.textContent = data.improved
        ? `RECORD UPLOADED // ${rankLabel}`
        : `BEST KEPT // ${rankLabel}`;

      window.audioEngine.vibrate([15, 20, 30]);
      showToast(`RANKED ${rankLabel}`);

      // 直接開啟全球榜並顯示最新榜單（不用再多等一次 GET）
      lbState.mode = state.mode;
      els.lbTabArcade.classList.toggle('active', lbState.mode === 'arcade');
      els.lbTabDaily.classList.toggle('active', lbState.mode === 'daily');
      renderLeaderboardRows(data.entries || []);
      els.lbMeta.textContent = data.persistent
        ? `LIVE CLOUD · ${lbState.mode === 'daily' ? `DAILY ${data.date}` : 'ALL-TIME'}`
        : `SYNCED · ${lbState.mode === 'daily' ? `DAILY ${data.date}` : 'ALL-TIME'}`;
      els.leaderboardOverlay.classList.remove('hidden');
    } catch (_) {
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = 'RETRY';
      showToast('UPLOAD FAILED // TRY AGAIN');
    } finally {
      lbState.submitting = false;
    }
  }

  // ================= 輸入事件監聽 =================
  window.addEventListener('keydown', (e) => {
    // 正在輸入排行榜暱稱時不攔截按鍵
    if (document.activeElement === els.lbNameInput) {
      if (e.key === 'Escape') els.lbNameInput.blur();
      return;
    }

    if (e.key === 'Escape' && !els.leaderboardOverlay.classList.contains('hidden')) {
      closeLeaderboard();
      return;
    }

    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      if (state.phase === 'playing' || state.phase === 'paused') togglePause();
      return;
    }

    if (state.phase !== 'playing') return;

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      rotateHex(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      rotateHex(1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      state.keyFastDrop = true;
      syncFastDrop();
    } else if (e.code === 'Space') {
      triggerOverdrive();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      state.keyFastDrop = false;
      syncFastDrop();
    }
  });

  // 進階觸控手勢：單指點左右旋轉 + 單指往下滑加速 + 雙指同時按住加速
  const activePointers = new Map();

  canvas.addEventListener('pointerdown', (e) => {
    if (state.phase !== 'playing') return;
    activePointers.set(e.pointerId, { startX: e.clientX, startY: e.clientY });

    if (activePointers.size >= 2) {
      // 雙指同時按住螢幕 -> 立即進入渦輪加速模式！
      state.multiTouchFastDrop = true;
      syncFastDrop();
      window.audioEngine.vibrate([12]);
      return;
    }

    // 單指按下立即 0ms 響應左右旋轉
    if (e.clientX < state.width / 2) rotateHex(-1);
    else rotateHex(1);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state.phase !== 'playing') return;
    const rec = activePointers.get(e.pointerId);
    if (!rec) return;
    const dx = e.clientX - rec.startX;
    const dy = e.clientY - rec.startY;
    if (dy > 28 && Math.abs(dy) > Math.abs(dx) * 1.1) {
      if (!state.gestureFastDrop) {
        state.gestureFastDrop = true;
        syncFastDrop();
        window.audioEngine.vibrate([10]);
      }
    }
  });

  const releaseCanvasPointer = (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      state.multiTouchFastDrop = false;
    }
    if (activePointers.size === 0) {
      state.gestureFastDrop = false;
    }
    syncFastDrop();
  };

  canvas.addEventListener('pointerup', releaseCanvasPointer);
  canvas.addEventListener('pointercancel', releaseCanvasPointer);
  window.addEventListener('blur', () => {
    activePointers.clear();
    state.keyFastDrop = false;
    state.btnFastDrop = false;
    state.gestureFastDrop = false;
    state.multiTouchFastDrop = false;
    syncFastDrop();
  });

  // 行動端底部觸控按鍵（支援高回饋按壓狀態）
  const bindTapBtn = (el, dir) => {
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      el.classList.add('pressed');
      rotateHex(dir);
    });
    const clear = () => el.classList.remove('pressed');
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointerleave', clear);
    el.addEventListener('pointercancel', clear);
  };
  bindTapBtn(els.touchLeft, -1);
  bindTapBtn(els.touchRight, 1);

  els.touchDrop.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    state.btnFastDrop = true;
    syncFastDrop();
    window.audioEngine.vibrate([10]);
  });
  const stopBtnFastDrop = () => {
    state.btnFastDrop = false;
    syncFastDrop();
  };
  els.touchDrop.addEventListener('pointerup', stopBtnFastDrop);
  els.touchDrop.addEventListener('pointerleave', stopBtnFastDrop);
  els.touchDrop.addEventListener('pointercancel', stopBtnFastDrop);

  [els.modeArcade, els.modeDaily].forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      els.modeArcade.classList.toggle('active', state.mode === 'arcade');
      els.modeDaily.classList.toggle('active', state.mode === 'daily');
      window.audioEngine.init();
      window.audioEngine.playRotate(state.mode === 'daily' ? 1 : -1);
    });
  });

  els.btnStart.addEventListener('click', startGame);
  els.btnPlayAgain.addEventListener('click', startGame);
  els.btnRestartPause.addEventListener('click', startGame);
  els.btnResume.addEventListener('click', togglePause);
  els.btnPause.addEventListener('click', togglePause);
  els.btnQuitMenu.addEventListener('click', backToMenu);
  els.btnBackHome.addEventListener('click', backToMenu);
  els.btnOverdrive.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerOverdrive();
  });
  els.btnShareCard.addEventListener('click', exportShareCard);

  els.btnOpenLeaderboard.addEventListener('click', () => openLeaderboard(state.mode));
  const btnCornerRankings = document.getElementById('btnCornerRankings');
  if (btnCornerRankings) {
    btnCornerRankings.addEventListener('click', () => openLeaderboard(state.mode));
  }
  els.btnViewRankingsGo.addEventListener('click', () => openLeaderboard(state.mode));
  els.btnCloseLeaderboard.addEventListener('click', closeLeaderboard);
  els.btnCloseLbBottom.addEventListener('click', closeLeaderboard);
  els.btnRefreshLb.addEventListener('click', () => fetchLeaderboard(lbState.mode));
  els.lbTabArcade.addEventListener('click', () => fetchLeaderboard('arcade'));
  els.lbTabDaily.addEventListener('click', () => fetchLeaderboard('daily'));
  els.lbSubmitForm.addEventListener('submit', handleScoreSubmit);
  els.leaderboardOverlay.addEventListener('click', (e) => {
    if (e.target === els.leaderboardOverlay) closeLeaderboard();
  });

  els.btnAudio.addEventListener('click', () => {
    const next = !window.audioEngine.soundEnabled;
    window.audioEngine.setSoundEnabled(next);
    els.iconSoundOn.classList.toggle('hidden', !next);
    els.iconSoundOff.classList.toggle('hidden', next);
    els.btnAudio.classList.toggle('muted', !next);
    showToast(next ? 'AUDIO // ON' : 'AUDIO // MUTED');
  });

  els.btnHaptic.addEventListener('click', () => {
    const next = !window.audioEngine.hapticEnabled;
    window.audioEngine.setHapticEnabled(next);
    els.btnHaptic.classList.toggle('muted', !next);
    showToast(next ? 'HAPTIC // ON' : 'HAPTIC // OFF');
  });

  applyThemeToDOM(BIT_STAGES[3]);

  // 靜默進站監控回報（僅正式線上網域且同分頁 session 只發一次，完全不阻塞畫面）
  (function pingVisitMonitor() {
    try {
      const host = window.location.hostname;
      if (host === '127.0.0.1' || host === 'localhost') return;
      if (sessionStorage.getItem('neonhex_visit_sent')) return;
      sessionStorage.setItem('neonhex_visit_sent', '1');
      const apiUrl = host.endsWith('vercel.app')
        ? '/api/visit'
        : 'https://neon-hex-bits.vercel.app/api/visit';
      fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          referrer: document.referrer || '',
          screen: `${window.screen.width}x${window.screen.height}`
        })
      }).catch(() => {});
    } catch (_) {}
  })();

  // ================= 主循環啟動 =================
  let lastTs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
