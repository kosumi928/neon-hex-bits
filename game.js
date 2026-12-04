/**
 * NEON HEX // BITS — 通用 3/4/5/6 邊形節拍進化引擎
 * 支援 osu! 風格 Approach Ring 節拍逼近圈、300/100 踩拍判定、高分流暢特效與 8 大 BIT 視覺音色
 */
(() => {
  'use strict';

  // ================= 多邊形難度與專屬手感設定 (3 / 4 / 5 / 6 邊形) =================
  const SHAPE_PRESETS = {
    3: {
      sides: 3, name: '三邊形', diff: '入門',
      speedScale: 0.86, spawnScale: 1.08, maxStack: 6, maxColors: 3,
      coreRatio: 0.31, inset: 0.052, stiffness: 450, damping: 28,
      doubleScale: 0.35, wildBonus: 0.03, perfectBonus: 0.015, twinOppositeChance: 0
    },
    4: {
      sides: 4, name: '四邊形', diff: '簡單',
      speedScale: 0.92, spawnScale: 1.04, maxStack: 7, maxColors: 4,
      coreRatio: 0.31, inset: 0.032, stiffness: 420, damping: 27,
      doubleScale: 0.72, wildBonus: 0.015, perfectBonus: 0.015, twinOppositeChance: 0.38
    },
    5: {
      sides: 5, name: '五邊形', diff: '進階',
      speedScale: 0.97, spawnScale: 1.00, maxStack: 8, maxColors: 5,
      coreRatio: 0.295, inset: 0.024, stiffness: 400, damping: 26,
      doubleScale: 0.88, wildBonus: 0.01, perfectBonus: 0.03, twinOppositeChance: 0
    },
    6: {
      sides: 6, name: '六邊形', diff: '經典',
      speedScale: 1.00, spawnScale: 1.00, maxStack: 8, maxColors: 5,
      coreRatio: 0.285, inset: 0.022, stiffness: 380, damping: 26,
      doubleScale: 1.00, wildBonus: 0, perfectBonus: 0, twinOppositeChance: 0
    }
  };

  // ================= 8 大 BIT 視覺時代 & 音色關卡定義（明快起手、流暢長線推進） =================
  const BIT_STAGES = [
    {
      tier: 0, bits: 1, label: '1-BIT', name: 'MONO', synthLabel: '1-BIT BEEPER',
      minScore: 0, bpm: 116, speedFactor: 0.80, spawnInterval: 1.72, doubleChance: 0.06,
      colorCount: 3, wildChance: 0, style: 'mono1bit',
      accent: '#FFFFFF', secondary: '#9CA3AF',
      bgInner: [22, 24, 30], bgMid: '#07080B', bgOuter: '#020204', gridColor: 'rgba(255, 255, 255, 0.08)',
      palette: [
        { hex: '#FFFFFF', light: '#FFFFFF', dark: '#CFD6E0', glow: 'rgba(255,255,255,0.45)', pattern: 'solid' },
        { hex: '#9BA5B4', light: '#CBD5E1', dark: '#525B68', glow: 'rgba(180,190,205,0.35)', pattern: 'stripe' },
        { hex: '#2B313D', light: '#FFFFFF', dark: '#151820', glow: 'rgba(255,255,255,0.3)', pattern: 'hollow' },
        { hex: '#E5E7EB', light: '#FFFFFF', dark: '#9CA3AF', glow: 'rgba(255,255,255,0.4)', pattern: 'dots' },
        { hex: '#6B7280', light: '#D1D5DB', dark: '#374151', glow: 'rgba(200,200,200,0.3)', pattern: 'stripe' }
      ]
    },
    {
      tier: 1, bits: 2, label: '2-BIT', name: 'GAMEBOY', synthLabel: 'DMG PULSE',
      minScore: 130, bpm: 122, speedFactor: 0.90, spawnInterval: 1.56, doubleChance: 0.13,
      colorCount: 4, wildChance: 0.03, style: 'lcd2bit',
      accent: '#C4F042', secondary: '#4E8C2B',
      bgInner: [16, 42, 18], bgMid: '#081709', bgOuter: '#030A04', gridColor: 'rgba(155, 188, 15, 0.12)',
      palette: [
        { hex: '#C4F042', light: '#E9FF9E', dark: '#7CA818', glow: 'rgba(196,240,66,0.55)', pattern: 'solid' },
        { hex: '#52B788', light: '#95D5B2', dark: '#2D6A4F', glow: 'rgba(82,183,136,0.5)', pattern: 'stripe' },
        { hex: '#22572A', light: '#74C69D', dark: '#0E2E14', glow: 'rgba(116,198,157,0.4)', pattern: 'hollow' },
        { hex: '#E9FF9E', light: '#FFFFFF', dark: '#A3CF32', glow: 'rgba(233,255,158,0.6)', pattern: 'dots' },
        { hex: '#8BAC0F', light: '#D4F553', dark: '#4B6307', glow: 'rgba(139,172,15,0.5)', pattern: 'solid' }
      ]
    },
    {
      tier: 2, bits: 4, label: '4-BIT', name: 'ARCADE', synthLabel: 'NES CHIPTUNE',
      minScore: 340, bpm: 128, speedFactor: 1.00, spawnInterval: 1.42, doubleChance: 0.20,
      colorCount: 4, wildChance: 0.04, style: 'arcade4bit',
      accent: '#FACC15', secondary: '#FF3B5C',
      bgInner: [22, 20, 56], bgMid: '#0B0A1F', bgOuter: '#040410', gridColor: 'rgba(56, 189, 248, 0.11)',
      palette: [
        { hex: '#FF3B5C', light: '#FF8FA3', dark: '#99112A', glow: 'rgba(255,59,92,0.62)' },
        { hex: '#38BDF8', light: '#BAE6FD', dark: '#0369A1', glow: 'rgba(56,189,248,0.62)' },
        { hex: '#FACC15', light: '#FEF08A', dark: '#A16207', glow: 'rgba(250,204,21,0.62)' },
        { hex: '#4ADE80', light: '#BBF7D0', dark: '#15803D', glow: 'rgba(74,222,128,0.62)' },
        { hex: '#C084FC', light: '#E9D5FF', dark: '#7E22CE', glow: 'rgba(192,132,252,0.62)' }
      ]
    },
    {
      tier: 3, bits: 8, label: '8-BIT', name: 'FM CHIP', synthLabel: 'FM BELL SYNTH',
      minScore: 660, bpm: 134, speedFactor: 1.12, spawnInterval: 1.28, doubleChance: 0.26,
      colorCount: 4, wildChance: 0.05, style: 'fm8bit',
      accent: '#00F0FF', secondary: '#FF66AB',
      bgInner: [12, 28, 52], bgMid: '#070B1A', bgOuter: '#03050C', gridColor: 'rgba(0, 240, 255, 0.13)',
      palette: [
        { hex: '#00F0FF', light: '#A6FAFF', dark: '#00738A', glow: 'rgba(0,240,255,0.74)' },
        { hex: '#FF2A85', light: '#FF94C2', dark: '#8C0D44', glow: 'rgba(255,42,133,0.74)' },
        { hex: '#00FF94', light: '#A3FFD6', dark: '#00854D', glow: 'rgba(0,255,148,0.74)' },
        { hex: '#FFE600', light: '#FFF599', dark: '#8C7A00', glow: 'rgba(255,230,0,0.74)' },
        { hex: '#B44CFF', light: '#DFB3FF', dark: '#5C1B8F', glow: 'rgba(180,76,255,0.74)' }
      ]
    },
    {
      tier: 4, bits: 16, label: '16-BIT', name: 'SYNTHWAVE', synthLabel: 'ANALOG PAD',
      minScore: 1100, bpm: 140, speedFactor: 1.24, spawnInterval: 1.16, doubleChance: 0.32,
      colorCount: 5, wildChance: 0.06, style: 'synth16bit',
      accent: '#FF66AB', secondary: '#FF8A00',
      bgInner: [52, 14, 68], bgMid: '#150726', bgOuter: '#07020F', gridColor: 'rgba(255, 102, 171, 0.15)',
      palette: [
        { hex: '#FF1E56', light: '#FF6B8E', dark: '#990B2E', glow: 'rgba(255,30,86,0.82)' },
        { hex: '#FF8A00', light: '#FFB559', dark: '#994F00', glow: 'rgba(255,138,0,0.82)' },
        { hex: '#00B4FF', light: '#66D2FF', dark: '#005A87', glow: 'rgba(0,180,255,0.82)' },
        { hex: '#22C55E', light: '#6EE798', dark: '#116B32', glow: 'rgba(34,197,94,0.82)' },
        { hex: '#9D4EDD', light: '#C78BFF', dark: '#541E85', glow: 'rgba(157,78,221,0.82)' }
      ]
    },
    {
      tier: 5, bits: 32, label: '32-BIT', name: 'ACID RAVE', synthLabel: 'TB-303 ACID',
      minScore: 1700, bpm: 146, speedFactor: 1.36, spawnInterval: 1.05, doubleChance: 0.38,
      colorCount: 5, wildChance: 0.08, style: 'acid32bit',
      accent: '#C084FC', secondary: '#00F0FF',
      bgInner: [34, 12, 74], bgMid: '#0A0518', bgOuter: '#04020A', gridColor: 'rgba(192, 132, 252, 0.16)',
      palette: [
        { hex: '#00B8FF', light: '#66D6FF', dark: '#005B85', glow: 'rgba(0,184,255,0.85)' },
        { hex: '#F42C52', light: '#FF7892', dark: '#8E0E2A', glow: 'rgba(244,44,82,0.85)' },
        { hex: '#9333EA', light: '#C084FC', dark: '#4C1D95', glow: 'rgba(147,51,234,0.85)' },
        { hex: '#16C968', light: '#68E8A2', dark: '#086332', glow: 'rgba(22,201,104,0.85)' },
        { hex: '#FACC15', light: '#FDE047', dark: '#8A6900', glow: 'rgba(250,204,21,0.85)' }
      ]
    },
    {
      tier: 6, bits: 64, label: '64-BIT', name: 'LIQUID D&B', synthLabel: 'LIQUID D&B',
      minScore: 2500, bpm: 152, speedFactor: 1.48, spawnInterval: 0.94, doubleChance: 0.45,
      colorCount: 5, wildChance: 0.09, style: 'dnb64bit',
      accent: '#00FF94', secondary: '#00E5FF',
      bgInner: [14, 46, 60], bgMid: '#060D1A', bgOuter: '#02040A', gridColor: 'rgba(0, 255, 148, 0.18)',
      palette: [
        { hex: '#10E858', light: '#6DF599', dark: '#066E28', glow: 'rgba(16,232,88,0.88)' },
        { hex: '#0099FF', light: '#66C2FF', dark: '#004A85', glow: 'rgba(0,153,255,0.88)' },
        { hex: '#FF1E56', light: '#FF7094', dark: '#8F0A2B', glow: 'rgba(255,30,86,0.88)' },
        { hex: '#FFD600', light: '#FFEA66', dark: '#8F7500', glow: 'rgba(255,214,0,0.88)' },
        { hex: '#9D4EDD', light: '#C78BFF', dark: '#521A85', glow: 'rgba(157,78,221,0.88)' }
      ]
    },
    {
      tier: 7, bits: 128, label: '128-BIT', name: 'SINGULARITY', synthLabel: 'CELESTIAL HYPER',
      minScore: 3500, bpm: 160, speedFactor: 1.62, spawnInterval: 0.84, doubleChance: 0.52,
      colorCount: 5, wildChance: 0.12, style: 'singularity128bit',
      accent: '#FDE047', secondary: '#38BDF8',
      bgInner: [52, 42, 16], bgMid: '#0B0914', bgOuter: '#020207', gridColor: 'rgba(253, 224, 71, 0.18)',
      palette: [
        { hex: '#FFB800', light: '#FFD866', dark: '#946200', glow: 'rgba(255,184,0,0.92)' },
        { hex: '#0096FF', light: '#66C2FF', dark: '#004D8C', glow: 'rgba(0,150,255,0.92)' },
        { hex: '#FF2442', light: '#FF7085', dark: '#940B1F', glow: 'rgba(255,36,66,0.92)' },
        { hex: '#00D26A', light: '#66E8A6', dark: '#006B35', glow: 'rgba(0,210,106,0.92)' },
        { hex: '#9B51E0', light: '#C592F2', dark: '#521D87', glow: 'rgba(155,81,224,0.92)' }
      ]
    }
  ];

  // ================= 突破 128-BIT 無限超頻維度（嚴格色相 70° 分離，高飽和零混淆！） =================
  const OVERCLOCK_THEMES = [
    {
      name: 'HYPERNOVA', synthLabel: 'PSYTRANCE ROLL', style: 'hypernova',
      accent: '#FF5E3A', secondary: '#FFD60A',
      bgInner: [68, 20, 14], bgMid: '#180608', bgOuter: '#060103', gridColor: 'rgba(255, 94, 58, 0.2)',
      palette: [
        { hex: '#FF3B1D', light: '#FF816E', dark: '#991805', glow: 'rgba(255,59,29,0.92)' },
        { hex: '#FFD000', light: '#FFE566', dark: '#947700', glow: 'rgba(255,208,0,0.92)' },
        { hex: '#00A8FF', light: '#66CBFF', dark: '#00558A', glow: 'rgba(0,168,255,0.92)' },
        { hex: '#22C55E', light: '#6EE798', dark: '#0E6B31', glow: 'rgba(34,197,94,0.92)' },
        { hex: '#A855F7', light: '#CE96FA', dark: '#581C87', glow: 'rgba(168,85,247,0.92)' }
      ]
    },
    {
      name: 'CYBER AURORA', synthLabel: 'FUTURE BASS', style: 'aurora',
      accent: '#2DD4BF', secondary: '#A78BFA',
      bgInner: [12, 54, 58], bgMid: '#051521', bgOuter: '#02060D', gridColor: 'rgba(45, 212, 191, 0.2)',
      palette: [
        { hex: '#00D4AA', light: '#66E8CF', dark: '#006B55', glow: 'rgba(0,212,170,0.92)' },
        { hex: '#2563EB', light: '#6E9DF5', dark: '#123285', glow: 'rgba(37,99,235,0.92)' },
        { hex: '#F43F5E', light: '#FB8599', dark: '#94112B', glow: 'rgba(244,63,94,0.92)' },
        { hex: '#FACC15', light: '#FDE066', dark: '#8F6E00', glow: 'rgba(250,204,21,0.92)' },
        { hex: '#9333EA', light: '#C084FC', dark: '#4C1D95', glow: 'rgba(147,51,234,0.92)' }
      ]
    },
    {
      name: 'QUANTUM VOID', synthLabel: 'QUANTUM PULSE', style: 'quantum',
      accent: '#E879F9', secondary: '#22D3EE',
      bgInner: [46, 12, 62], bgMid: '#0B0414', bgOuter: '#030106', gridColor: 'rgba(232, 121, 249, 0.2)',
      palette: [
        { hex: '#06B6D4', light: '#67E0F5', dark: '#075E70', glow: 'rgba(6,182,212,0.92)' },
        { hex: '#E11D48', light: '#F56E8B', dark: '#820B26', glow: 'rgba(225,29,72,0.92)' },
        { hex: '#EAB308', light: '#F7D25C', dark: '#856200', glow: 'rgba(234,179,8,0.92)' },
        { hex: '#22C55E', light: '#6EE798', dark: '#0F6B31', glow: 'rgba(34,197,94,0.92)' },
        { hex: '#A855F7', light: '#CE96FA', dark: '#581C87', glow: 'rgba(168,85,247,0.92)' }
      ]
    },
    {
      name: 'PRISM MATRIX', synthLabel: 'PRISM SYMPHONY', style: 'prism',
      accent: '#38BDF8', secondary: '#F472B6',
      bgInner: [26, 36, 68], bgMid: '#090A1C', bgOuter: '#020208', gridColor: 'rgba(255, 255, 255, 0.2)',
      palette: [
        { hex: '#EF4444', light: '#F88A8A', dark: '#8F1616', glow: 'rgba(239,68,68,0.92)' },
        { hex: '#3B82F6', light: '#85B3FA', dark: '#174294', glow: 'rgba(59,130,246,0.92)' },
        { hex: '#FACC15', light: '#FDE066', dark: '#8F6E00', glow: 'rgba(250,204,21,0.92)' },
        { hex: '#10B981', light: '#64DFB6', dark: '#076143', glow: 'rgba(16,185,129,0.92)' },
        { hex: '#D946EF', light: '#EB8CF7', dark: '#7E1791', glow: 'rgba(217,70,239,0.92)' }
      ]
    },
    {
      name: 'OMEGA ASCENSION', synthLabel: 'HYPER TRANCE', style: 'omega',
      accent: '#FEF08A', secondary: '#C084FC',
      bgInner: [60, 48, 22], bgMid: '#110D1C', bgOuter: '#030208', gridColor: 'rgba(254, 240, 138, 0.22)',
      palette: [
        { hex: '#F59E0B', light: '#FBC75E', dark: '#8F5700', glow: 'rgba(245,158,11,0.94)' },
        { hex: '#2563EB', light: '#6E9DF5', dark: '#11338A', glow: 'rgba(37,99,235,0.94)' },
        { hex: '#DC2626', light: '#F27474', dark: '#7F1111', glow: 'rgba(220,38,38,0.94)' },
        { hex: '#16A34A', light: '#65DA8E', dark: '#095927', glow: 'rgba(22,163,74,0.94)' },
        { hex: '#9333EA', light: '#C084FC', dark: '#4C1D95', glow: 'rgba(147,51,234,0.94)' }
      ]
    }
  ];

  function formatBitLabel(bits) {
    if (bits >= 1073741824) return `${Math.round(bits / 1073741824)}G-BIT`;
    if (bits >= 1048576) return `${Math.round(bits / 1048576)}M-BIT`;
    if (bits >= 1024) return `${Math.round(bits / 1024)}K-BIT`;
    return `${bits}-BIT`;
  }

  function formatBitShort(bits) {
    if (bits >= 1073741824) return `${Math.round(bits / 1073741824)}GB`;
    if (bits >= 1048576) return `${Math.round(bits / 1048576)}MB`;
    if (bits >= 1024) return `${Math.round(bits / 1024)}KB`;
    return `${bits}B`;
  }

  const stageScoreCache = BIT_STAGES.map((s) => s.minScore);
  function getScoreForStage(idx) {
    if (idx < stageScoreCache.length) return stageScoreCache[idx];
    // 128-BIT(3500) -> 256B(4700) -> 512B(6100) -> 1KB(7700) -> 2KB(9500) -> 4KB(11500)
    // 超過 4K-BIT 後改為 1.45x 等比平滑成長，一路暢通至百萬／千萬／億分零卡頓！
    while (stageScoreCache.length <= idx) {
      const k = stageScoreCache.length - (BIT_STAGES.length - 1); // 1, 2, 3...
      const prev = stageScoreCache[stageScoreCache.length - 1];
      let step;
      if (k <= 5) {
        step = 1000 + k * 200;
      } else {
        const prevStep = prev - stageScoreCache[stageScoreCache.length - 2];
        step = Math.round((prevStep * 1.45) / 100) * 100;
      }
      stageScoreCache.push(prev + step);
    }
    return stageScoreCache[idx];
  }

  // 對循環第 2 輪以上的超頻維度進行 HSL 色相平移，讓顏色永遠有新鮮感
  function shiftHexHue(hex, deg) {
    if (!deg || !hex.startsWith('#') || hex.length !== 7) return hex;
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    const nh = ((h * 360 + deg) % 360 + 360) % 360;
    const clampedS = Math.max(0.78, Math.min(0.96, s));
    const clampedL = Math.max(0.42, Math.min(0.58, l));
    return `hsl(${Math.round(nh)}, ${Math.round(clampedS * 100)}%, ${Math.round(clampedL * 100)}%)`;
  }

  const overclockStageCache = new Map();

  // 嚴格效能池上限（確保高分滿屏華麗特效依然 60fps 絲滑流暢）
  const MAX_PARTICLES = 150;
  const MAX_SHOCKWAVES = 10;
  const MAX_ARCS = 14;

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
    hudShapeTag: document.getElementById('hudShapeTag'),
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
    btnMenuAudio: document.getElementById('btnMenuAudio'),
    menuIconSoundOn: document.getElementById('menuIconSoundOn'),
    menuIconSoundOff: document.getElementById('menuIconSoundOff'),
    btnOpenTutorial: document.getElementById('btnOpenTutorial'),
    btnHaptic: document.getElementById('btnHaptic'),
    btnPause: document.getElementById('btnPause'),

    startOverlay: document.getElementById('startOverlay'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    gameOverOverlay: document.getElementById('gameOverOverlay'),

    tutorialHud: document.getElementById('tutorialHud'),
    tutStepDots: document.getElementById('tutStepDots'),
    tutStepBadge: document.getElementById('tutStepBadge'),
    tutTitle: document.getElementById('tutTitle'),
    tutDesc: document.getElementById('tutDesc'),
    btnSkipTutorial: document.getElementById('btnSkipTutorial'),
    tutorialDoneOverlay: document.getElementById('tutorialDoneOverlay'),
    btnTutStartReal: document.getElementById('btnTutStartReal'),
    btnTutBackMenu: document.getElementById('btnTutBackMenu'),

    modeArcade: document.getElementById('modeArcade'),
    modeDaily: document.getElementById('modeDaily'),
    dailyDateTag: document.getElementById('dailyDateTag'),
    shapeSelector: document.getElementById('shapeSelector'),
    centerShapeHint: document.getElementById('centerShapeHint'),
    btnCenterPlay: document.getElementById('btnCenterPlay'),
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
    goPerfects: document.getElementById('goPerfects'),
    goCleared: document.getElementById('goCleared'),
    goTime: document.getElementById('goTime'),
    goPeakBpm: document.getElementById('goPeakBpm'),
    btnPlayAgain: document.getElementById('btnPlayAgain'),
    btnViewRankingsGo: document.getElementById('btnViewRankingsGo'),
    btnShareCard: document.getElementById('btnShareCard'),
    btnBackHome: document.getElementById('btnBackHome'),

    btnOpenLeaderboard: document.getElementById('btnOpenLeaderboard'),
    btnCornerRankings: document.getElementById('btnCornerRankings'),
    leaderboardOverlay: document.getElementById('leaderboardOverlay'),
    btnCloseLeaderboard: document.getElementById('btnCloseLeaderboard'),
    btnCloseLbBottom: document.getElementById('btnCloseLbBottom'),
    btnRefreshLb: document.getElementById('btnRefreshLb'),
    lbShapeTabs: document.getElementById('lbShapeTabs'),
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
  const shapeBtns = Array.from(els.shapeSelector.querySelectorAll('.shape-btn'));
  const lbShapeBtns = els.lbShapeTabs ? Array.from(els.lbShapeTabs.querySelectorAll('.lb-shape-tab')) : [];
  const tutDots = els.tutStepDots ? Array.from(els.tutStepDots.querySelectorAll('.tut-dot')) : [];
  if (els.dailyDateTag) els.dailyDateTag.textContent = getTodayString().slice(5);

  function getBestForSides(sides) {
    const key = sides === 6 ? 'neonhex_bits_best_arcade' : `neonhex_bits_best_s${sides}`;
    return Number(localStorage.getItem(key) || 0);
  }

  function setBestForSides(sides, score) {
    const key = sides === 6 ? 'neonhex_bits_best_arcade' : `neonhex_bits_best_s${sides}`;
    localStorage.setItem(key, String(score));
  }

  // ================= 遊戲核心狀態 =================
  const state = {
    phase: 'menu',
    mode: 'arcade',
    sides: 6, // 支援 3 / 4 / 5 / 6 邊形！
    maxStack: 8,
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
    bestBySides: {
      3: getBestForSides(3),
      4: getBestForSides(4),
      5: getBestForSides(5),
      6: getBestForSides(6)
    },
    combo: 1,
    maxCombo: 1,
    comboTimer: 0,
    comboDuration: 5.2,
    perfectHits: 0,
    clearedBlocks: 0,
    elapsedTime: 0,
    bpm: 116,
    peakBpm: 116,

    tutorial: {
      step: 0, // 0: rotate, 1: match-3, 2: overdrive
      rotations: 0,
      targetSlot: 0,
      targetLane: 3,
      advanceTimer: 0,
      waitingNext: false
    },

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
    dangerSlots: [],

    beatPulse: 0,
    approachPhase: 1.0, // osu! 節拍逼近縮圈 (1.0 -> 0.0)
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
    arcs: [], // 高分專屬：消除方塊連線閃電弧！
    floatingTexts: [],
    ambientDots: []
  };

  function getShape() {
    return SHAPE_PRESETS[state.sides] || SHAPE_PRESETS[6];
  }

  function getHalfArc() {
    return Math.PI / state.sides;
  }

  function getCosHalf() {
    return Math.cos(Math.PI / state.sides);
  }

  function getStage(idx = state.stageIdx) {
    const safeIdx = Math.max(0, Math.floor(idx));
    if (safeIdx < BIT_STAGES.length) {
      const s = BIT_STAGES[safeIdx];
      s.overclockLevel = 0;
      return s;
    }
    if (overclockStageCache.has(safeIdx)) return overclockStageCache.get(safeIdx);

    const oc = safeIdx - (BIT_STAGES.length - 1); // 1 -> 256-BIT, 2 -> 512-BIT...
    const themeIdx = (oc - 1) % OVERCLOCK_THEMES.length;
    const cycleNum = Math.floor((oc - 1) / OVERCLOCK_THEMES.length);
    const base = OVERCLOCK_THEMES[themeIdx];
    const hueShift = cycleNum * 65;
    const bits = Math.min(1073741824, 128 * Math.pow(2, Math.min(23, oc)));

    const palette = hueShift === 0
      ? base.palette
      : base.palette.map((p) => ({
          hex: shiftHexHue(p.hex, hueShift),
          light: shiftHexHue(p.light, hueShift),
          dark: shiftHexHue(p.dark, hueShift),
          glow: p.glow
        }));

    const stageObj = {
      tier: 7,
      stageIndex: safeIdx,
      overclockLevel: oc,
      bits,
      label: formatBitLabel(bits),
      name: cycleNum > 0 ? `${base.name} ${'I'.repeat(Math.min(4, cycleNum + 1))}` : base.name,
      synthLabel: `${base.synthLabel} +${(oc * 2) % 12 || 12}st`,
      minScore: getScoreForStage(safeIdx),
      bpm: Math.min(176, 160 + oc * 2.5),
      speedFactor: Math.min(2.15, 1.62 + oc * 0.065),
      spawnInterval: Math.max(0.62, 0.84 - oc * 0.028),
      doubleChance: Math.min(0.68, 0.52 + oc * 0.025),
      colorCount: 5,
      wildChance: Math.min(0.18, 0.12 + oc * 0.01),
      style: base.style,
      accent: hueShift === 0 ? base.accent : shiftHexHue(base.accent, hueShift),
      secondary: hueShift === 0 ? base.secondary : shiftHexHue(base.secondary, hueShift),
      bgInner: base.bgInner,
      bgMid: base.bgMid,
      bgOuter: base.bgOuter,
      gridColor: base.gridColor,
      palette
    };
    overclockStageCache.set(safeIdx, stageObj);
    return stageObj;
  }

  function applyThemeToDOM(stage) {
    const oc = stage.overclockLevel || 0;
    appEl.setAttribute('data-bit', String(Math.min(128, stage.bits)));
    appEl.setAttribute('data-overclock', oc > 0 ? '1' : '0');
    document.documentElement.style.setProperty('--theme-accent', stage.accent);
    document.documentElement.style.setProperty('--theme-secondary', stage.secondary);

    els.hudBitBadge.textContent = stage.label;
    els.hudShapeTag.textContent = getShape().name;
    els.hudSynthPill.textContent = `${stage.synthLabel} · ${Math.round(state.bpm)} BPM`;

    ladderNodes.forEach((node, idx) => {
      if (oc > 0) {
        node.classList.toggle('active', idx === 7);
        node.classList.toggle('unlocked', idx < 7);
        if (idx === 7) node.textContent = formatBitShort(stage.bits);
      } else {
        if (idx === 7) node.textContent = '128B';
        node.classList.toggle('active', idx === stage.tier);
        node.classList.toggle('unlocked', idx < stage.tier);
      }
    });
  }

  // ================= 畫面尺寸自適應（精算 3/4/5/6 邊形皆不爆框！） =================
  function syncMenuCenter() {
    if (state.phase !== 'menu' || !els.btnCenterPlay) return;
    const rect = els.btnCenterPlay.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      state.cx = rect.left + rect.width / 2;
      state.cy = rect.top + rect.height / 2;
    }
  }

  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const shape = getShape();
    state.maxStack = shape.maxStack;
    const cosHalf = getCosHalf();

    const isMobileLayout = state.width < 720;
    let fitDim;
    if (isMobileLayout) {
      const topSafe = 138;
      const bottomSafe = 156;
      const availH = Math.max(250, state.height - topSafe - bottomSafe);
      state.cx = state.width / 2;
      state.cy = topSafe + availH / 2;
      fitDim = Math.min(state.width * 0.92, availH * 0.94);
    } else {
      state.cx = state.width / 2;
      state.cy = state.height / 2 + 6;
      fitDim = Math.min(state.width, state.height) * 0.84;
    }

    // 主畫面時讓旋轉多邊形精準同心對齊中央 osu! PLAY 圓盤！
    if (state.phase === 'menu') {
      syncMenuCenter();
    }

    // 依外接圓最大半徑反推外框內切圓距離，確保 3/4/5/6 邊形皆有舒適寬裕的視覺比例
    const maxVertexR = fitDim * (state.sides === 3 ? 0.47 : (state.sides === 4 ? 0.45 : 0.44));
    state.outerApothem = Math.max(105, maxVertexR * cosHalf);
    state.coreApothem = Math.max(34, state.outerApothem * shape.coreRatio);
    state.blockH = Math.max(12, (state.outerApothem - state.coreApothem) / state.maxStack);
    state.spawnApothem = Math.max(
      state.outerApothem + Math.min(state.width, state.height) * 0.14,
      maxVertexR * cosHalf * 1.38
    );

    if (state.ambientDots.length === 0) {
      for (let i = 0; i < 46; i++) {
        state.ambientDots.push({
          angle: Math.random() * Math.PI * 2,
          radius: 0.16 + Math.random() * 0.64,
          size: 1 + Math.random() * 2.2,
          speed: (0.04 + Math.random() * 0.12) * (Math.random() < 0.5 ? 1 : -1),
          alpha: 0.16 + Math.random() * 0.42,
          slot: i % 5
        });
      }
    }
  }

  window.addEventListener('resize', resize);
  resize();

  window.audioEngine.onBeatCallback = (strength) => {
    state.beatPulse = Math.max(state.beatPulse, strength);
    state.approachPhase = 1.0; // 重拍重置 osu! 逼近圈
    els.bpmDot.classList.add('beat');
    setTimeout(() => els.bpmDot.classList.remove('beat'), 90);
  };

  // ================= 通用 N 邊形幾何輔助 =================
  function worldToSlot(worldLane) {
    const n = state.sides;
    return ((worldLane - state.rotationSteps) % n + n) % n;
  }

  function laneBaseAngle(laneIdx, offsetAngle = 0) {
    return -Math.PI / 2 + laneIdx * ((Math.PI * 2) / state.sides) + offsetAngle;
  }

  function getTrapezoidPoints(centerAngle, innerApothem, outerApothem, insetRad = 0.018) {
    const halfArc = getHalfArc() - insetRad;
    const cosHalf = getCosHalf();
    const a1 = centerAngle - halfArc;
    const a2 = centerAngle + halfArc;
    const rIn = innerApothem / cosHalf;
    const rOut = outerApothem / cosHalf;
    return [
      { x: state.cx + Math.cos(a1) * rIn,  y: state.cy + Math.sin(a1) * rIn },
      { x: state.cx + Math.cos(a2) * rIn,  y: state.cy + Math.sin(a2) * rIn },
      { x: state.cx + Math.cos(a2) * rOut, y: state.cy + Math.sin(a2) * rOut },
      { x: state.cx + Math.cos(a1) * rOut, y: state.cy + Math.sin(a1) * rOut }
    ];
  }

  function drawPolygonPath(cx, cy, vertexRadius, angleOffset, sides = state.sides) {
    const step = (Math.PI * 2) / sides;
    const half = Math.PI / sides;
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = -Math.PI / 2 - half + i * step + angleOffset;
      const x = cx + Math.cos(a) * vertexRadius;
      const y = cy + Math.sin(a) * vertexRadius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function traceQuadPath(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.closePath();
  }

  // ================= 高分漸進特效生成器（附效能池上限保護） =================
  function getEffectIntensity() {
    // 分數越高，特效階數越高 (0..4)
    if (state.score >= 1600) return 4;
    if (state.score >= 900) return 3;
    if (state.score >= 420) return 2;
    if (state.score >= 140) return 1;
    return 0;
  }

  function addShake(amount) {
    state.shakeMag = Math.min(20, Math.max(state.shakeMag, amount));
  }

  function spawnShockwave(color, startRadius, maxRadius, lineWidth = 4) {
    if (state.shockwaves.length >= MAX_SHOCKWAVES) state.shockwaves.shift();
    state.shockwaves.push({
      color,
      radius: startRadius,
      maxRadius,
      lineWidth,
      alpha: 0.92
    });
  }

  function spawnElectricArc(x1, y1, x2, y2, color) {
    if (state.arcs.length >= MAX_ARCS) state.arcs.shift();
    const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * 26;
    const my = (y1 + y2) / 2 + (Math.random() - 0.5) * 26;
    state.arcs.push({ x1, y1, mx, my, x2, y2, color, life: 0.24, maxLife: 0.24 });
  }

  function spawnBlockExplosion(x, y, color, baseCount = 12) {
    const stage = getStage();
    const fxTier = getEffectIntensity();
    const count = Math.min(20, baseCount + fxTier * 2);
    const shape = stage.tier <= 2 ? 'square' : (stage.tier >= 6 || fxTier >= 3 ? 'diamond' : 'circle');
    for (let i = 0; i < count; i++) {
      if (state.particles.length >= MAX_PARTICLES) state.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = 75 + Math.random() * (220 + stage.tier * 22 + fxTier * 25);
      state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.4 + Math.random() * (3.6 + fxTier * 0.5),
        color,
        shape,
        life: 0.34 + Math.random() * 0.34,
        maxLife: 0.68,
        drag: 0.93
      });
    }
  }

  function spawnFloatingText(x, y, text, color = '#FFFFFF', scale = 1) {
    if (state.floatingTexts.length > 18) state.floatingTexts.shift();
    state.floatingTexts.push({
      x, y, vy: -68, text, color, scale, life: 0.95, maxLife: 0.95
    });
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 2200);
  }

  // ================= 位元關卡進化判定（突破 128-BIT 後持續無限進化！） =================
  function checkBitEvolution() {
    let targetIdx = state.stageIdx;
    while (state.score >= getScoreForStage(targetIdx + 1)) {
      targetIdx += 1;
    }

    if (targetIdx > state.stageIdx) {
      state.stageIdx = targetIdx;
      state.maxStageIdx = Math.max(state.maxStageIdx, targetIdx);
      const newStage = getStage();
      const oc = newStage.overclockLevel || 0;

      applyThemeToDOM(newStage);
      window.audioEngine.playBitEvolve(newStage.tier, oc);
      window.audioEngine.setMusicState({
        bitTier: newStage.tier,
        overclockLevel: oc,
        bpm: newStage.bpm,
        combo: state.comboTimer > 0 ? state.combo : 1,
        danger: state.inDanger,
        score: state.score
      });

      addShake(oc > 0 ? 17 : 14);
      state.hitStop = 0.055;
      state.flashColor = newStage.accent;
      state.flashAlpha = oc > 0 ? 0.4 : 0.32;
      spawnShockwave(newStage.accent, state.coreApothem * 0.7, state.outerApothem * 1.6, 8);
      spawnShockwave(newStage.secondary, state.coreApothem, state.outerApothem * 1.32, 4.5);
      if (oc > 0) {
        spawnShockwave('#FFFFFF', state.coreApothem * 0.5, state.outerApothem * 1.1, 3);
      }

      for (let s = 0; s < state.sides; s++) {
        for (const blk of state.stacks[s]) {
          blk.flash = 1.0;
          blk.squash = 0.55;
        }
      }

      state.evolveBannerTimer = oc > 0 ? 2.8 : 2.2;
      state.evolveBannerText = oc > 0
        ? `突破 ${newStage.label} · ${newStage.name}`
        : `進化 ${newStage.label} · ${newStage.name}`;
      state.evolveBannerSub = oc > 0
        ? `超頻維度覺醒 · 移調音色：${newStage.synthLabel}`
        : `音色升級：${newStage.synthLabel}`;

      els.hudBitBadge.classList.add('levelup');
      setTimeout(() => els.hudBitBadge.classList.remove('levelup'), 360);
    }
  }

  // ================= 遊戲流程控制 =================
  function resetGame() {
    const shape = getShape();
    state.maxStack = shape.maxStack;
    resize();

    state.rng = Math.random;

    state.stageIdx = 0;
    state.maxStageIdx = 0;
    state.evolveBannerTimer = 1.6;
    state.evolveBannerText = `${shape.name} · 1-BIT`;
    state.evolveBannerSub = '踩拍接塊觸發 300 PERFECT 加分';

    state.rotationSteps = 0;
    state.currentAngle = 0;
    state.targetAngle = 0;
    state.angularVel = 0;
    state.stacks = Array.from({ length: state.sides }, () => []);
    state.dangerSlots = Array.from({ length: state.sides }, () => false);
    state.falling = [];

    state.score = 0;
    state.displayScore = 0;
    state.combo = 1;
    state.maxCombo = 1;
    state.comboTimer = 0;
    state.comboDuration = 5.4;
    state.perfectHits = 0;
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

    state.hitStop = 0;
    state.shakeMag = 0;
    state.flashAlpha = 0;
    state.approachPhase = 1.0;
    state.particles = [];
    state.shockwaves = [];
    state.arcs = [];
    state.floatingTexts = [];

    // 預先佈置初始方塊（依圖形最佳化色數，3 邊形 2 顆、其餘 3 顆）
    const initColors = Math.min(BIT_STAGES[0].colorCount, shape.maxColors);
    const initCount = state.sides === 3 ? 2 : 3;
    for (let i = 0; i < initCount; i++) {
      const slot = Math.floor(state.rng() * state.sides);
      if (state.stacks[slot].length === 0) {
        const c = Math.floor(state.rng() * initColors);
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
    state.phase = 'playing';
    resetGame();

    els.startOverlay.classList.add('hidden');
    els.gameOverOverlay.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    els.tutorialHud.classList.add('hidden');
    els.tutorialDoneOverlay.classList.add('hidden');
    els.hud.classList.remove('hidden');
    els.bottomHud.classList.remove('hidden');

    window.audioEngine.setMusicState({
      bitTier: 0,
      overclockLevel: 0,
      bpm: BIT_STAGES[0].bpm,
      combo: 1,
      danger: false,
      score: 0
    });
    window.audioEngine.startMusic();
    window.audioEngine.pauseMusic(false);
    spawnShockwave('#FFFFFF', state.coreApothem, state.outerApothem * 1.2, 4);

    // 僅限本機預覽 (localhost / 127.0.0.1) 使用 ?preview=256|512|1024|2048|4096 快速體驗超頻維度（正式線上完全停用）
    const host = window.location.hostname;
    if (host === '127.0.0.1' || host === 'localhost') {
      const pBit = Number(new URLSearchParams(window.location.search).get('preview') || 0);
      if (pBit >= 256 && (pBit & (pBit - 1)) === 0) {
        const ocIdx = BIT_STAGES.length - 1 + Math.round(Math.log2(pBit / 128));
        state.score = getScoreForStage(ocIdx);
        state.displayScore = state.score;
        checkBitEvolution();
        updateHudAll();
      }
    }
  }

  // ================= 新手互動演示教學關卡 =================
  function isTouchDevice() {
    return window.matchMedia('(hover: none) and (pointer: coarse)').matches || window.innerWidth <= 720;
  }

  function updateTutorialHud() {
    const step = state.tutorial.step;
    tutDots.forEach((d, idx) => {
      d.classList.toggle('active', idx === step);
      d.classList.toggle('done', idx < step);
    });
    els.tutStepBadge.textContent = `新手教學 ${step + 1}/3`;
    const touch = isTouchDevice();

    if (step === 0) {
      els.tutTitle.textContent = '1. 旋轉中心多邊形';
      els.tutDesc.textContent = touch
        ? '點擊畫面左側／右側（或下方左右鈕）轉動中心核心'
        : '按鍵盤 ← / →（或點擊畫面左右側）轉動中心核心';
    } else if (step === 1) {
      els.tutTitle.textContent = '2. 同色三消得分';
      els.tutDesc.textContent = '旋轉核心，讓發光的兩塊青色方塊接住落下的同色方塊！';
    } else {
      els.tutTitle.textContent = '3. 能量滿格・震波清場';
      els.tutDesc.textContent = touch
        ? '點擊下方發光的「震波清場」按鈕，一口氣清除威脅！'
        : '按 SPACE 空白鍵（或點擊下方發光能量條）施放震波清場！';
    }
  }

  function setupTutorialStep(step) {
    state.tutorial.step = step;
    state.tutorial.waitingNext = false;
    state.tutorial.advanceTimer = 0;
    state.falling = [];
    state.stacks = Array.from({ length: state.sides }, () => []);
    state.dangerSlots = Array.from({ length: state.sides }, () => false);
    state.rotationSteps = 0;
    state.currentAngle = 0;
    state.targetAngle = 0;
    state.angularVel = 0;

    if (step === 0) {
      state.tutorial.rotations = 0;
      state.overdrive = 0;
    } else if (step === 1) {
      // 放兩塊青色方塊在 slot 0，並從對面軌道緩慢降下一塊青色方塊讓玩家轉去接！
      state.tutorial.targetSlot = 0;
      state.tutorial.targetLane = Math.max(1, Math.floor(state.sides / 2));
      state.stacks[0].push(
        { colorIdx: 0, isWild: false, visualDist: state.coreApothem, squash: 0, flash: 0.9 },
        { colorIdx: 0, isWild: false, visualDist: state.coreApothem + state.blockH, squash: 0, flash: 0.9 }
      );
      spawnTutorialMatchBlock();
      state.overdrive = 45;
    } else if (step === 2) {
      // 每一面放 1-2 個展示方塊，並將能量填滿至 100% 體驗震波清場！
      for (let s = 0; s < state.sides; s++) {
        state.stacks[s].push({
          colorIdx: (s % 3) + 1,
          isWild: false,
          visualDist: state.coreApothem,
          squash: 0,
          flash: 0.5
        });
        if (s % 2 === 0) {
          state.stacks[s].push({
            colorIdx: ((s + 1) % 3) + 1,
            isWild: false,
            visualDist: state.coreApothem + state.blockH,
            squash: 0,
            flash: 0.5
          });
        }
      }
      state.overdrive = 100;
    }

    updateTutorialHud();
    updateHudAll();
  }

  function spawnTutorialMatchBlock() {
    state.falling = [{
      worldLane: state.tutorial.targetLane,
      colorIdx: 0,
      isWild: false,
      dist: state.spawnApothem * 0.98,
      speed: state.outerApothem * 0.25
    }];
  }

  function startTutorial() {
    state.phase = 'tutorial';
    state.stageIdx = 3; // 教學使用最鮮明高對比的 8-BIT 霓虹青粉配色
    state.maxStageIdx = 3;
    state.score = 0;
    state.displayScore = 0;
    state.combo = 1;
    state.comboTimer = 0;
    state.particles = [];
    state.shockwaves = [];
    state.arcs = [];
    state.floatingTexts = [];
    state.evolveBannerTimer = 0;
    state.inDanger = false;

    resize();
    applyThemeToDOM(BIT_STAGES[3]);

    els.startOverlay.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    els.gameOverOverlay.classList.add('hidden');
    els.leaderboardOverlay.classList.add('hidden');
    els.tutorialDoneOverlay.classList.add('hidden');
    els.hud.classList.add('hidden');
    els.bottomHud.classList.remove('hidden');
    els.tutorialHud.classList.remove('hidden');
    els.dangerEdge.classList.remove('active');

    setupTutorialStep(0);
    window.audioEngine.startMenuMusic();
  }

  function skipTutorial() {
    localStorage.setItem('neonhex_tutorial_done', '1');
    els.tutorialHud.classList.add('hidden');
    els.tutorialDoneOverlay.classList.add('hidden');
    backToMenu();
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
    state.stacks = Array.from({ length: state.sides }, () => []);
    state.dangerSlots = Array.from({ length: state.sides }, () => false);
    state.falling = [];
    els.hud.classList.add('hidden');
    els.bottomHud.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    els.gameOverOverlay.classList.add('hidden');
    els.tutorialHud.classList.add('hidden');
    els.tutorialDoneOverlay.classList.add('hidden');
    els.dangerEdge.classList.remove('active');
    els.startOverlay.classList.remove('hidden');
    applyThemeToDOM(BIT_STAGES[3]);
    resize();
    requestAnimationFrame(syncMenuCenter);
    window.audioEngine.startMenuMusic();
  }

  function triggerGameOver() {
    state.phase = 'gameover';
    window.audioEngine.playGameOver();
    window.audioEngine.pauseMusic(true);
    addShake(15);
    state.flashColor = '#FF2A85';
    state.flashAlpha = 0.36;
    els.dangerEdge.classList.remove('active');

    let isNewBest = false;
    const prevBest = state.bestBySides[state.sides] || 0;
    if (state.score > prevBest) {
      state.bestBySides[state.sides] = state.score;
      setBestForSides(state.sides, state.score);
      isNewBest = true;
    }

    const reachedStage = getStage(state.maxStageIdx);
    const shape = getShape();
    els.goSubtitle.textContent = `無盡挑戰 · ${shape.name}`;
    els.goTitle.textContent = isNewBest ? '刷新最高紀錄' : '本局分數';
    els.goMaxBit.textContent = `${reachedStage.label} · ${reachedStage.name}`;
    els.goScore.textContent = state.score.toLocaleString();
    els.goNewBest.classList.toggle('hidden', !isNewBest);
    els.goMaxCombo.textContent = `x${state.maxCombo}`;
    els.goPerfects.textContent = String(state.perfectHits);
    els.goCleared.textContent = String(state.clearedBlocks);
    els.goTime.textContent = formatTime(state.elapsedTime);
    els.goPeakBpm.textContent = `${Math.round(state.peakBpm)} BPM`;

    resetSubmitForm();

    setTimeout(() => {
      if (state.phase === 'gameover') {
        els.gameOverOverlay.classList.remove('hidden');
      }
    }, 340);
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
    if (state.phase !== 'playing' && state.phase !== 'tutorial') return;
    window.audioEngine.init();

    const n = state.sides;
    const nextSteps = state.rotationSteps + dir;
    for (const b of state.falling) {
      const nextSlot = ((b.worldLane - nextSteps) % n + n) % n;
      const nextStackTop = state.coreApothem + state.stacks[nextSlot].length * state.blockH;
      if (b.dist < nextStackTop - state.blockH * 0.34) {
        state.angularVel += dir * 3.2;
        addShake(2.0);
        window.audioEngine.vibrate([12]);
        return;
      }
    }

    state.rotationSteps = nextSteps;
    state.targetAngle = state.rotationSteps * ((Math.PI * 2) / n);
    state.rotateTrail = dir * 1.0;
    if (dir < 0) state.tapFlashLeft = 1.0;
    else state.tapFlashRight = 1.0;
    window.audioEngine.playRotate(dir);

    // 新手教學步驟 1：偵測旋轉兩次即順利過關
    if (state.phase === 'tutorial' && state.tutorial.step === 0 && !state.tutorial.waitingNext) {
      state.tutorial.rotations += 1;
      spawnFloatingText(state.cx, state.cy - state.coreApothem - 24, state.tutorial.rotations === 1 ? '很好！再轉一次' : '旋轉完成！', '#00F0FF', 1.1);
      if (state.tutorial.rotations >= 2) {
        state.tutorial.waitingNext = true;
        state.tutorial.advanceTimer = 0.65;
        window.audioEngine.playOsuHit(true, 4);
        spawnShockwave('#00F0FF', state.coreApothem * 0.9, state.outerApothem * 1.1, 4);
      }
    }
  }

  function triggerOverdrive() {
    if ((state.phase !== 'playing' && state.phase !== 'tutorial') || state.overdrive < 100) return;

    const stage = getStage();
    state.overdrive = 0;
    window.audioEngine.playOverdrive();
    addShake(15);
    state.hitStop = 0.05;
    state.flashColor = stage.accent;
    state.flashAlpha = 0.32;
    spawnShockwave(stage.accent, state.coreApothem, state.outerApothem * 1.55, 8);
    spawnShockwave(stage.secondary, state.coreApothem * 0.8, state.outerApothem * 1.25, 4);

    let removed = 0;
    for (let slot = 0; slot < state.sides; slot++) {
      const stack = state.stacks[slot];
      for (let k = 0; k < 2 && stack.length > 0; k++) {
        const popped = stack.pop();
        const layerIdx = stack.length;
        const ang = laneBaseAngle(slot, state.currentAngle);
        const dist = state.coreApothem + (layerIdx + 0.5) * state.blockH;
        const px = state.cx + Math.cos(ang) * dist;
        const py = state.cy + Math.sin(ang) * dist;
        const col = popped.isWild ? '#FFFFFF' : stage.palette[popped.colorIdx].hex;
        spawnBlockExplosion(px, py, col, 12);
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

    if (state.phase === 'tutorial') {
      spawnFloatingText(state.cx, state.cy - 26, '震波清場成功！', '#00FF94', 1.35);
      updateHudAll();
      if (state.tutorial.step === 2 && !state.tutorial.waitingNext) {
        state.tutorial.waitingNext = true;
        state.tutorial.advanceTimer = 0.85;
        localStorage.setItem('neonhex_tutorial_done', '1');
      }
      return;
    }

    const bonus = removed * 18 + 60;
    addScore(bonus);
    state.clearedBlocks += removed;
    spawnFloatingText(state.cx, state.cy - 26, `震波清場 +${bonus}`, stage.accent, 1.3);
    updateHudAll();
  }

  // ================= 方塊生成（明快流暢節奏 ＋ 3/4/5/6 邊形專屬波次設計） =================
  function getDynamicSpeedMultiplier() {
    const stage = getStage();
    const shape = getShape();
    const scoreBoost = Math.min(0.42, state.score / 10500);
    return (stage.speedFactor + scoreBoost) * shape.speedScale;
  }

  function spawnWave() {
    const stage = getStage();
    const shape = getShape();
    const n = state.sides;
    const dChance = stage.doubleChance * shape.doubleScale;
    const waveSize = state.rng() < dChance ? 2 : 1;
    const usedLanes = new Set();
    const baseSpeed = state.outerApothem * 0.56 * getDynamicSpeedMultiplier();

    // 依多邊形邊數動態限制最大顏色數，確保 3/4/5 邊形爽快不卡死
    const colorCap = n === 5 && stage.tier < 4 ? 4 : shape.maxColors;
    const effectiveColors = Math.min(stage.colorCount, colorCap);
    const wildProb = Math.min(0.22, stage.wildChance + shape.wildBonus);

    // 四邊形專屬：高機率產生對角同色雙子波，旋轉連消極具節奏感
    if (n === 4 && waveSize === 2 && state.rng() < shape.twinOppositeChance) {
      const laneA = Math.floor(state.rng() * 4);
      const laneB = (laneA + 2) % 4;
      const sharedColor = Math.floor(state.rng() * effectiveColors);
      [laneA, laneB].forEach((lane, idx) => {
        state.falling.push({
          worldLane: lane,
          colorIdx: sharedColor,
          isWild: false,
          dist: state.spawnApothem + idx * state.blockH * 1.45,
          speed: baseSpeed
        });
      });
      return;
    }

    const firstColor = Math.floor(state.rng() * effectiveColors);
    for (let i = 0; i < waveSize; i++) {
      let lane = Math.floor(state.rng() * n);
      let tries = 0;
      while (usedLanes.has(lane) && tries < 10) {
        lane = (lane + 1) % n;
        tries++;
      }
      usedLanes.add(lane);

      const isWild = state.rng() < wildProb;
      // 三邊形雙波時 55% 共享同色且拉開間距，兼顧流暢度與操作空間
      const colorIdx = (n === 3 && i === 1 && state.rng() < 0.55)
        ? firstColor
        : Math.floor(state.rng() * effectiveColors);
      const stagger = n === 3 ? 2.25 : 1.65;

      state.falling.push({
        worldLane: lane,
        colorIdx,
        isWild,
        dist: state.spawnApothem + i * state.blockH * stagger,
        speed: baseSpeed
      });
    }
  }

  // ================= 通用 N 邊形三消 Flood-Fill ＋ 高分閃電弧特效 =================
  function checkMatches(isChain = false) {
    const n = state.sides;
    const maxColors = 5;
    const toClear = new Set();

    for (let targetColor = 0; targetColor < maxColors; targetColor++) {
      const visited = new Set();

      for (let s = 0; s < n; s++) {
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
              [(cs + 1) % n, cl],
              [(cs + n - 1) % n, cl]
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
    const fxTier = getEffectIntensity();
    if (isChain) state.currentChain += 1;
    else state.currentChain = 1;

    if (state.comboTimer > 0) state.combo += 1;
    else state.combo = 1;

    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.comboTimer = state.comboDuration;

    const clearedCount = toClear.size;
    state.clearedBlocks += clearedCount;

    // 計算每個消除方塊的螢幕座標（用於粒子與高分閃電連線弧）
    const clearedCoords = [];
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
      clearedCoords.push({ x: px, y: py, col: primaryHex });
      spawnBlockExplosion(px, py, primaryHex, clearedCount >= 5 ? 14 : 10);
    });

    // 高分特效：在相連消除的方塊之間閃出霓虹電弧！
    if ((fxTier >= 1 || clearedCount >= 4) && clearedCoords.length >= 2) {
      for (let i = 0; i < clearedCoords.length - 1; i++) {
        spawnElectricArc(
          clearedCoords[i].x, clearedCoords[i].y,
          clearedCoords[i + 1].x, clearedCoords[i + 1].y,
          clearedCoords[i].col
        );
      }
    }

    avgX /= clearedCount;
    avgY /= clearedCount;

    for (let s = 0; s < n; s++) {
      state.stacks[s] = state.stacks[s].filter((_, idx) => !toClear.has(`${s},${idx}`));
    }

    const remaining = state.stacks.reduce((acc, st) => acc + st.length, 0);
    const perfectClearBonus = remaining === 0 ? 150 : 0;

    // osu! 踩拍精準判定加分（五邊形擁有專屬微幅寬容窗口）
    const shapeCfg = getShape();
    const prox = window.audioEngine.getBeatProximity();
    let beatMult = 1.0;
    let beatTag = '';
    if (prox <= 0.15 + (shapeCfg.perfectBonus || 0)) {
      beatMult = 1.22;
      beatTag = '300';
      state.perfectHits += 1;
      window.audioEngine.playOsuHit(true, state.combo);
    } else if (prox <= 0.27 + (shapeCfg.perfectBonus || 0)) {
      beatMult = 1.1;
      beatTag = '100';
      window.audioEngine.playOsuHit(false, state.combo);
    }

    if (state.phase === 'tutorial') {
      window.audioEngine.playClear(2, clearedCount, 1);
      addShake(8);
      spawnShockwave(primaryHex, state.coreApothem * 0.9, state.outerApothem * 1.25, 6);
      spawnFloatingText(avgX, avgY - 12, '完美三消！', '#00FF94', 1.35);
      return true;
    }

    const bitBonusMult = 1 + stage.tier * 0.14;
    const basePts = clearedCount * clearedCount * 5;
    const comboFactor = 1 + (state.combo - 1) * 0.45;
    const chainFactor = 1 + (state.currentChain - 1) * 0.6;
    const gained = Math.round((basePts * comboFactor * chainFactor + perfectClearBonus) * bitBonusMult * beatMult);

    addScore(gained);

    const chargeGain = clearedCount * 5.4 + (state.combo - 1) * 2.5 + (beatTag === '300' ? 3 : 0);
    state.overdrive = Math.min(100, state.overdrive + chargeGain);

    window.audioEngine.playClear(state.combo, clearedCount, state.currentChain);
    addShake(Math.min(14, 4.2 + clearedCount * 1.0 + state.currentChain * 2.0));
    if (clearedCount >= 4 || state.currentChain >= 2) {
      state.hitStop = 0.038;
      state.flashColor = primaryHex;
      state.flashAlpha = 0.16 + fxTier * 0.025;
    }

    // 高分追加雙層衝擊波
    spawnShockwave(primaryHex, state.coreApothem * 0.9, state.outerApothem * 1.18, clearedCount >= 5 ? 6 : 4);
    if (fxTier >= 2 || state.combo >= 4) {
      spawnShockwave(stage.secondary, state.coreApothem * 0.6, state.outerApothem * 1.38, 2.5);
    }

    let label = `+${gained}`;
    if (perfectClearBonus > 0) label = `全場清空 +${gained}`;
    else if (state.currentChain >= 2) label = `連鎖 x${state.currentChain} +${gained}`;
    else if (beatTag === '300') label = `300 PERFECT +${gained}`;
    else if (beatTag === '100') label = `100 GREAT +${gained}`;
    else if (state.combo >= 3) label = `${state.combo}x +${gained}`;

    spawnFloatingText(
      avgX,
      avgY - 8,
      label,
      beatTag === '300' ? '#FDE047' : primaryHex,
      Math.min(1.4, 1 + (state.combo - 1) * 0.07)
    );

    state.pendingChainTimer = 0.14;
    updateHudAll();
    return true;
  }

  function addScore(pts) {
    state.score += pts;
    els.hudScore.classList.add('bump');
    clearTimeout(addScore._t);
    addScore._t = setTimeout(() => els.hudScore.classList.remove('bump'), 120);
    checkBitEvolution();
  }

  function checkOverflow() {
    let overflowed = false;
    let dangerAny = false;

    for (let s = 0; s < state.sides; s++) {
      const len = state.stacks[s].length;
      state.dangerSlots[s] = len >= state.maxStack - 1;
      if (len >= state.maxStack - 1) dangerAny = true;
      if (len > state.maxStack) overflowed = true;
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
    const nextStage = getStage(state.stageIdx + 1);

    const best = Math.max(state.bestBySides[state.sides] || 0, state.score);
    els.hudBest.textContent = best.toLocaleString();
    els.hudSynthPill.textContent = `${stage.synthLabel} · ${Math.round(state.bpm)} BPM`;

    const span = Math.max(1, nextStage.minScore - stage.minScore);
    const pct = Math.max(0, Math.min(100, ((state.score - stage.minScore) / span) * 100));
    els.bitProgressFill.style.width = `${pct}%`;
    const remain = Math.max(0, nextStage.minScore - state.score);
    els.bitProgressText.textContent = `距離 ${nextStage.label} 還差 ${remain}`;

    if (state.combo > 1 && state.comboTimer > 0) {
      els.hudCombo.textContent = `${state.combo}x COMBO`;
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
    const touchUi = isTouchDevice();
    els.overdriveHint.textContent = ready
      ? (touchUi ? '點擊施放清場' : '點擊或按 SPACE 施放')
      : (touchUi ? `${odPct}%` : `${odPct}% · SPACE`);
  }

  // ================= 主循環物理更新 =================
  function update(dt) {
    state.bgTime += dt;
    state.beatPulse = Math.max(0, state.beatPulse - dt * 3.8);
    state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.9);
    state.tapFlashLeft = Math.max(0, state.tapFlashLeft - dt * 6.5);
    state.tapFlashRight = Math.max(0, state.tapFlashRight - dt * 6.5);
    state.rotateTrail *= Math.pow(0.001, dt);
    if (state.evolveBannerTimer > 0) state.evolveBannerTimer = Math.max(0, state.evolveBannerTimer - dt);

    // osu! 逼近縮圈隨當前 BPM 持續收縮
    const beatsPerSec = state.bpm / 60;
    state.approachPhase -= dt * beatsPerSec;
    if (state.approachPhase <= 0) state.approachPhase += 1;

    // 頻譜平滑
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
      state.currentAngle += dt * 0.32;
      return;
    }

    // 新手互動演示教學物理更新
    if (state.phase === 'tutorial') {
      const shape = getShape();
      const angleDiff = state.targetAngle - state.currentAngle;
      state.angularVel += angleDiff * shape.stiffness * dt;
      state.angularVel *= Math.exp(-shape.damping * dt);
      state.currentAngle += state.angularVel * dt;

      for (let s = 0; s < state.sides; s++) {
        const stack = state.stacks[s];
        for (let l = 0; l < stack.length; l++) {
          const blk = stack[l];
          const targetDist = state.coreApothem + l * state.blockH;
          blk.visualDist += (targetDist - blk.visualDist) * Math.min(1, dt * 20);
          blk.squash = Math.max(0, blk.squash - dt * 6.5);
          blk.flash = Math.max(0, blk.flash - dt * 2.5);
        }
      }

      if (state.tutorial.waitingNext) {
        state.tutorial.advanceTimer -= dt;
        if (state.tutorial.advanceTimer <= 0) {
          state.tutorial.waitingNext = false;
          if (state.tutorial.step < 2) {
            setupTutorialStep(state.tutorial.step + 1);
          } else {
            els.tutorialHud.classList.add('hidden');
            els.bottomHud.classList.add('hidden');
            els.tutorialDoneOverlay.classList.remove('hidden');
          }
        }
        return;
      }

      // 步驟 2：緩慢降下青色方塊，未接中則溫柔重來、接中三消立即進入步驟 3
      if (state.tutorial.step === 1) {
        const speedFactor = state.fastDrop ? 3.2 : 1.0;
        for (let i = state.falling.length - 1; i >= 0; i--) {
          const b = state.falling[i];
          b.dist -= b.speed * speedFactor * dt;

          const slot = worldToSlot(b.worldLane);
          const stack = state.stacks[slot];
          const landingDist = state.coreApothem + stack.length * state.blockH;

          if (b.dist <= landingDist) {
            stack.push({
              colorIdx: b.colorIdx,
              isWild: false,
              visualDist: landingDist + state.blockH * 0.2,
              squash: 1.0,
              flash: 1.0
            });
            state.falling.splice(i, 1);
            window.audioEngine.playLand(0.3);

            const matched = checkMatches(false);
            if (matched) {
              state.tutorial.waitingNext = true;
              state.tutorial.advanceTimer = 0.85;
            } else {
              // 接錯面：溫柔重置該顆方塊並重新掉落，不卡死
              stack.pop();
              spawnFloatingText(state.cx, state.cy - state.coreApothem - 24, '差一點！把青色面對準軌道', '#FF66AB', 1.05);
              spawnTutorialMatchBlock();
            }
          }
        }
      }
      return;
    }

    if (state.phase !== 'playing') return;

    if (state.hitStop > 0) {
      state.hitStop -= dt;
      return;
    }

    state.elapsedTime += dt;

    const scoreBpmBoost = Math.min(8, state.score / 650);
    const targetBpm = Math.min(182, stage.bpm + scoreBpmBoost + Math.min(4, (state.combo - 1) * 0.8));
    state.bpm += (targetBpm - state.bpm) * Math.min(1, dt * 3);
    state.peakBpm = Math.max(state.peakBpm, state.bpm);

    window.audioEngine.setMusicState({
      bitTier: stage.tier,
      overclockLevel: stage.overclockLevel || 0,
      bpm: state.bpm,
      combo: state.comboTimer > 0 ? state.combo : 1,
      danger: state.inDanger,
      score: state.score
    });

    if (state.displayScore < state.score) {
      const diff = state.score - state.displayScore;
      state.displayScore += Math.max(1, Math.ceil(diff * Math.min(1, dt * 14)));
      if (state.displayScore > state.score) state.displayScore = state.score;
      els.hudScore.textContent = state.displayScore.toLocaleString();
    } else {
      els.hudScore.textContent = state.score.toLocaleString();
    }
    els.hudSynthPill.textContent = `${stage.synthLabel} · ${Math.round(state.bpm)} BPM`;

    const shapeSpring = getShape();
    const angleDiff = state.targetAngle - state.currentAngle;
    state.angularVel += angleDiff * shapeSpring.stiffness * dt;
    state.angularVel *= Math.exp(-shapeSpring.damping * dt);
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

    for (let s = 0; s < state.sides; s++) {
      const stack = state.stacks[s];
      for (let l = 0; l < stack.length; l++) {
        const blk = stack[l];
        const targetDist = state.coreApothem + l * state.blockH;
        blk.visualDist += (targetDist - blk.visualDist) * Math.min(1, dt * 20);
        blk.squash = Math.max(0, blk.squash - dt * 6.5);
        blk.flash = Math.max(0, blk.flash - dt * 4.2);
      }
    }

    const shape = getShape();
    const dynamicInterval = Math.max(0.76, (stage.spawnInterval - Math.min(0.18, state.score / 18000)) * shape.spawnScale);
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

        window.audioEngine.playLand(stack.length / state.maxStack);
        addShake(state.fastDrop ? 3.5 : 1.8);

        const ang = laneBaseAngle(b.worldLane, 0);
        const hx = state.cx + Math.cos(ang) * (landingDist + state.blockH * 0.4);
        const hy = state.cy + Math.sin(ang) * (landingDist + state.blockH * 0.4);
        const pCol = b.isWild ? '#FFFFFF' : stage.palette[b.colorIdx].light;
        spawnBlockExplosion(hx, hy, pCol, 5);

        const matched = checkMatches(false);
        if (!matched) {
          // 即使沒三消，若主動加速落塊剛好踩在重拍上也給 osu! 清脆回饋與 +5 踩拍小分！
          if (state.fastDrop && window.audioEngine.getBeatProximity() <= 0.14) {
            state.perfectHits += 1;
            addScore(5);
            window.audioEngine.playOsuHit(true, state.combo);
            spawnFloatingText(hx, hy - 10, '300', '#38BDF8', 0.85);
          }
          if (checkOverflow()) return;
        }
      }
    }

    let dangerAny = false;
    for (let s = 0; s < state.sides; s++) {
      const isHigh = state.stacks[s].length >= state.maxStack - 1;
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

    for (let i = state.arcs.length - 1; i >= 0; i--) {
      state.arcs[i].life -= dt;
      if (state.arcs[i].life <= 0) state.arcs.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const f = state.floatingTexts[i];
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.92, dt * 60);
      f.life -= dt;
      if (f.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  // ================= 60fps 精修 Canvas 渲染 =================
  function render() {
    const w = state.width;
    const h = state.height;
    const stage = state.phase === 'menu' ? BIT_STAGES[3] : getStage();
    const fxTier = state.phase === 'menu' ? 1 : getEffectIntensity();

    // 1. 背景漸層
    const bgGrad = ctx.createRadialGradient(
      state.cx, state.cy, state.coreApothem * 0.35,
      state.cx, state.cy, Math.max(w, h) * 0.72
    );
    if (stage.style === 'dnb64bit' || stage.style === 'prism') {
      const hue = (state.bgTime * (stage.style === 'prism' ? 82 : 48)) % 360;
      bgGrad.addColorStop(0, `hsla(${hue}, 82%, ${16 + state.beatPulse * 10}%, 1)`);
      bgGrad.addColorStop(0.52, '#060B18');
      bgGrad.addColorStop(1, '#020308');
    } else if (stage.style === 'singularity128bit' || stage.style === 'omega') {
      const hue = (44 + Math.sin(state.bgTime * 1.4) * 26) % 360;
      bgGrad.addColorStop(0, `hsla(${hue}, 86%, ${20 + state.beatPulse * 11}%, 1)`);
      bgGrad.addColorStop(0.45, stage.style === 'omega' ? '#170E2A' : '#120C22');
      bgGrad.addColorStop(1, '#020207');
    } else if (stage.style === 'aurora') {
      const hue = (172 + Math.sin(state.bgTime * 0.9) * 35) % 360;
      bgGrad.addColorStop(0, `hsla(${hue}, 78%, ${16 + state.beatPulse * 9}%, 1)`);
      bgGrad.addColorStop(0.55, '#051521');
      bgGrad.addColorStop(1, '#02060D');
    } else if (stage.style === 'hypernova') {
      const hue = (14 + Math.sin(state.bgTime * 2.2) * 14) % 360;
      bgGrad.addColorStop(0, `hsla(${hue}, 92%, ${20 + state.beatPulse * 10}%, 1)`);
      bgGrad.addColorStop(0.5, '#190609');
      bgGrad.addColorStop(1, '#060103');
    } else {
      const [r, g, b] = stage.bgInner;
      const boost = Math.floor(state.beatPulse * (16 + fxTier * 4));
      bgGrad.addColorStop(0, `rgb(${r + boost}, ${g + boost}, ${b + boost})`);
      bgGrad.addColorStop(0.55, stage.bgMid);
      bgGrad.addColorStop(1, stage.bgOuter);
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(state.shakeX, state.shakeY);

    // 2. 階段與高分專屬背景幾何（自動適應 N 邊形）
    drawStageBackground(stage, fxTier);

    // 3. 漂浮星塵微粒
    drawAmbientDots(stage);

    // 4. 軌道導引線
    drawLaneGuides(stage);

    // 5. 外圍 N 邊形邊界 + 連擊倒數光條 + osu! 逼近縮圈
    drawOuterBoundaryAndComboBar(stage);
    if (state.phase === 'playing') {
      drawOsuApproachRing(stage);
    }

    // 6. 落下方塊 & 7. 已堆疊方塊（主選單不渲染舊局殘留方塊）
    if (state.phase !== 'menu') {
      drawFallingBlocks(stage);
      drawStackedBlocks(stage);
    }

    // 8. 中心 N 邊形反應爐核心（含即時音頻頻譜光環）
    drawPolyCore(stage);

    // 8.5 新手教學互動引導視覺（旋轉箭頭 / 目標對齊軌道光束）
    if (state.phase === 'tutorial') {
      drawTutorialGuides(stage);
    }

    // 9. 高分消除連線閃電弧（極輕量、無 shadowBlur 拖慢）
    for (const arc of state.arcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.lineTo(arc.mx, arc.my);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();

      ctx.globalAlpha = a * 0.55;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
    }

    // 10. 衝擊波多邊形圓環
    const cosHalf = getCosHalf();
    for (const sw of state.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth;
      drawPolygonPath(state.cx, state.cy, sw.radius / cosHalf, state.currentAngle);
      ctx.stroke();
      ctx.restore();
    }

    // 11. 爆破粒子（高效批次繪製，不逐顆開 shadowBlur 確保 60fps！）
    for (const p of state.particles) {
      const ratio = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = ratio;
      ctx.fillStyle = p.color;
      const sz = p.size * ratio;
      if (p.shape === 'square') {
        ctx.fillRect(p.x - sz, p.y - sz, sz * 2, sz * 2);
      } else if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - sz * 1.45);
        ctx.lineTo(p.x + sz * 1.1, p.y);
        ctx.lineTo(p.x, p.y + sz * 1.45);
        ctx.lineTo(p.x - sz * 1.1, p.y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 12. 漂浮分數 / osu! 300 PERFECT 判定文字
    for (const f of state.floatingTexts) {
      const ratio = Math.max(0, f.life / f.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.4);
      ctx.font = `900 ${Math.round(17 * f.scale)}px 'Outfit', 'Noto Sans TC', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // 13. 關卡與音色進化公告
    if (state.evolveBannerTimer > 0 && state.phase === 'playing') {
      const alpha = Math.min(1, state.evolveBannerTimer * 1.5);
      const slideY = (1 - Math.min(1, (2.2 - state.evolveBannerTimer) * 5)) * 12;
      ctx.save();
      ctx.globalAlpha = alpha;
      const yPos = Math.max(138, state.cy - state.outerApothem / cosHalf - 28) + slideY;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 20px 'Outfit', 'Noto Sans TC', sans-serif`;
      ctx.fillStyle = stage.accent;
      ctx.fillText(state.evolveBannerText, state.cx, yPos);

      ctx.font = `600 12px 'Noto Sans TC', 'JetBrains Mono', sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillText(state.evolveBannerSub, state.cx, yPos + 21);
      ctx.restore();
    }

    ctx.restore();

    // 14. 高分狂熱 FEVER 節拍邊緣微光 + 爆發全屏微閃
    if (state.phase === 'playing' && (fxTier >= 3 || state.combo >= 5)) {
      ctx.save();
      ctx.globalAlpha = 0.08 + state.beatPulse * 0.14;
      ctx.strokeStyle = stage.accent;
      ctx.lineWidth = 8;
      ctx.strokeRect(0, 0, w, h);
      ctx.restore();
    }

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

  // osu! 異曲同工：隨節拍收縮逼近核心的 Approach Ring！
  function drawOsuApproachRing(stage) {
    const cosHalf = getCosHalf();
    const coreR = state.coreApothem / cosHalf;
    const approachScale = 1.0 + state.approachPhase * 0.62;
    const alpha = (1 - state.approachPhase) * 0.42;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = stage.tier === 0 ? '#FFFFFF' : stage.secondary;
    ctx.lineWidth = 2;
    drawPolygonPath(state.cx, state.cy, coreR * approachScale, state.currentAngle);
    ctx.stroke();
    ctx.restore();
  }

  function drawStageBackground(stage, fxTier) {
    const cosHalf = getCosHalf();
    const pulseScale = 1 + state.beatPulse * (0.025 + stage.tier * 0.005);
    ctx.save();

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

    if (stage.style === 'synth16bit') {
      ctx.strokeStyle = 'rgba(255, 138, 0, 0.09)';
      ctx.lineWidth = 1;
      const offset = (state.bgTime * 28) % 32;
      for (let y = state.cy + 40; y < state.height; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y + offset * 0.5);
        ctx.lineTo(state.width, y + offset * 0.5);
        ctx.stroke();
      }
    }

    // 同心 N 邊形脈動網格
    const rings = stage.tier <= 1 ? [1.18, 1.58] : [1.16, 1.48, 1.86, 2.28];
    rings.forEach((mult, idx) => {
      const r = (state.outerApothem / cosHalf) * mult * pulseScale;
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
      ctx.lineWidth = idx === 0 ? 1.5 : 1;
      const spin = stage.tier >= 4
        ? state.bgTime * (0.12 + stage.tier * 0.035) * (idx % 2 === 0 ? 1 : -1)
        : Math.sin(state.bgTime * 0.25 + idx) * 0.02;
      drawPolygonPath(state.cx, state.cy, r, spin);
      ctx.stroke();

      if (stage.style === 'singularity128bit' && idx <= 1) {
        drawPolygonPath(state.cx, state.cy, r * 1.03, -spin + Math.PI / state.sides);
        ctx.stroke();
      }
    });

    // ========== 突破 128-BIT 五大超頻維度專屬背景奇觀（全程輕量 60fps） ==========
    if (stage.style === 'hypernova') {
      // 256-BIT HYPERNOVA：太陽日冕熾焰射線
      const rays = 16;
      const baseR = state.outerApothem / cosHalf;
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + state.bgTime * 0.45;
        const flare = baseR * (1.28 + Math.sin(state.bgTime * 5 + i * 1.7) * 0.16 + state.beatPulse * 0.25);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 94, 58, 0.28)' : 'rgba(255, 214, 10, 0.24)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(state.cx + Math.cos(a) * (baseR * 0.92), state.cy + Math.sin(a) * (baseR * 0.92));
        ctx.lineTo(state.cx + Math.cos(a) * flare, state.cy + Math.sin(a) * flare);
        ctx.stroke();
      }
    } else if (stage.style === 'aurora') {
      // 512-BIT CYBER AURORA：流動極光雙波浪絲帶
      for (let band = 0; band < 2; band++) {
        ctx.beginPath();
        const yBase = state.cy + (band === 0 ? -state.height * 0.22 : state.height * 0.24);
        for (let x = 0; x <= state.width; x += 36) {
          const wave = Math.sin(x * 0.008 + state.bgTime * (1.6 + band * 0.5) + band * 2) * (34 + state.beatPulse * 24);
          if (x === 0) ctx.moveTo(x, yBase + wave);
          else ctx.lineTo(x, yBase + wave);
        }
        ctx.strokeStyle = band === 0 ? 'rgba(45, 212, 191, 0.22)' : 'rgba(167, 139, 250, 0.2)';
        ctx.lineWidth = 18;
        ctx.stroke();
      }
    } else if (stage.style === 'quantum') {
      // 1K-BIT QUANTUM VOID：雙向交錯量子橢圓軌道環
      const orbitR = (state.outerApothem / cosHalf) * 1.24;
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.translate(state.cx, state.cy);
        ctx.rotate(state.bgTime * (k === 0 ? 0.55 : -0.45) + k * Math.PI * 0.5);
        ctx.scale(1.18, 0.48);
        ctx.strokeStyle = k === 0 ? 'rgba(34, 211, 238, 0.28)' : 'rgba(232, 121, 249, 0.28)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, orbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (stage.style === 'prism') {
      // 2K-BIT PRISM MATRIX：全光譜萬花筒稜鏡星芒
      const spokes = state.sides * 2;
      const maxR = Math.max(state.width, state.height) * 0.65;
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2 + state.bgTime * 0.35;
        const hue = (state.bgTime * 110 + i * (360 / spokes)) % 360;
        ctx.strokeStyle = `hsla(${hue}, 100%, 66%, ${0.14 + state.beatPulse * 0.14})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(state.cx, state.cy);
        ctx.lineTo(state.cx + Math.cos(a) * maxR, state.cy + Math.sin(a) * maxR);
        ctx.stroke();
      }
    } else if (stage.style === 'omega') {
      // 4K-BIT+ OMEGA ASCENSION：神聖幾何黃金光輪
      const haloR = (state.outerApothem / cosHalf) * (1.2 + state.beatPulse * 0.08);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(state.cx, state.cy, haloR, 0, Math.PI * 2);
      ctx.stroke();
      drawPolygonPath(state.cx, state.cy, haloR * 1.06, state.bgTime * 0.35, state.sides);
      ctx.stroke();
      drawPolygonPath(state.cx, state.cy, haloR * 1.06, -state.bgTime * 0.35 + Math.PI / state.sides, state.sides);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.28)';
      ctx.stroke();
    }

    // 高分特效（>= 420 分或 32-BIT 以上）：放射星際流線（Warp Rays）
    if (stage.tier >= 5 || fxTier >= 2) {
      const rayCount = stage.tier === 7 ? 28 : (stage.tier >= 6 ? 22 : (fxTier >= 2 ? 14 : 10));
      const baseR = state.outerApothem / cosHalf;
      for (let i = 0; i < rayCount; i++) {
        const a = (i / rayCount) * Math.PI * 2 + state.bgTime * 0.2;
        const cycle = (state.bgTime * (0.8 + stage.tier * 0.13) + i * 0.37) % 1;
        const r1 = baseR * (1.02 + cycle * 1.25);
        const r2 = r1 + 22 + state.beatPulse * 24;
        if (stage.tier === 7) {
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(253, 224, 71, ${0.3 * (1 - cycle)})`
            : `rgba(56, 189, 248, ${0.26 * (1 - cycle)})`;
        } else if (stage.tier === 6) {
          ctx.strokeStyle = `hsla(${(state.bgTime * 120 + i * 25) % 360}, 100%, 70%, ${0.24 * (1 - cycle)})`;
        } else {
          ctx.strokeStyle = stage.accent;
          ctx.globalAlpha = 0.2 * (1 - cycle);
        }
        ctx.lineWidth = stage.tier === 7 ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(state.cx + Math.cos(a) * r1, state.cy + Math.sin(a) * r1);
        ctx.lineTo(state.cx + Math.cos(a) * r2, state.cy + Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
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
    const n = state.sides;
    const cosHalf = getCosHalf();
    const half = getHalfArc();
    const step = (Math.PI * 2) / n;
    const outerR = (state.outerApothem / cosHalf) * 1.42;
    const innerR = state.coreApothem / cosHalf;

    ctx.save();
    ctx.strokeStyle = stage.tier <= 1 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 - half + i * step;
      ctx.moveTo(state.cx + Math.cos(a) * innerR, state.cy + Math.sin(a) * innerR);
      ctx.lineTo(state.cx + Math.cos(a) * outerR, state.cy + Math.sin(a) * outerR);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawOuterBoundaryAndComboBar(stage) {
    const n = state.sides;
    const cosHalf = getCosHalf();
    const half = getHalfArc();
    const step = (Math.PI * 2) / n;
    const outerR = state.outerApothem / cosHalf;

    const verts = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 - half + i * step;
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
      for (let worldLane = 0; worldLane < n; worldLane++) {
        const slot = worldToSlot(worldLane);
        if (state.dangerSlots[slot]) {
          const v1 = verts[worldLane];
          const v2 = verts[(worldLane + 1) % n];
          ctx.save();
          ctx.strokeStyle = stage.tier === 0 ? '#FFFFFF' : '#FF2A85';
          ctx.lineWidth = 5;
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
        else if (state.combo >= 4) barColor = '#FF66AB';
        else if (state.combo >= 2) barColor = '#00FF94';
      }

      const segLen = Math.hypot(verts[1].x - verts[0].x, verts[1].y - verts[0].y);
      const drawLen = segLen * n * progress;

      ctx.save();
      ctx.strokeStyle = barColor;
      ctx.lineWidth = 5.5;
      ctx.lineCap = stage.tier <= 2 ? 'butt' : 'round';
      ctx.shadowBlur = stage.tier <= 1 ? 6 : 16;
      ctx.shadowColor = barColor;

      let remaining = drawLen;
      ctx.beginPath();
      for (let i = 0; i < n && remaining > 0; i++) {
        const p1 = verts[i];
        const p2 = verts[(i + 1) % n];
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

  // ================= 8+ 種專屬方塊外觀材質（無縫密合、純淨高辨識色調、零破圖） =================
  function drawBlockTrapezoid(centerAngle, innerApothem, outerApothem, block, stage, isFalling = false) {
    // 角度內縮歸零，徹底消除相鄰面之間越堆越寬的 V 型裂縫！
    const inset = 0;
    const pts = getTrapezoidPoints(centerAngle, innerApothem, outerApothem, inset);
    const pal = stage.palette[block.colorIdx % stage.palette.length];

    ctx.save();
    traceQuadPath(pts);

    if (block.isWild) {
      const hue = (state.bgTime * 210) % 360;
      const grad = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[2].x, pts[2].y);
      grad.addColorStop(0, `hsl(${hue}, 100%, 60%)`);
      grad.addColorStop(0.5, '#FFFFFF');
      grad.addColorStop(1, `hsl(${(hue + 120) % 360}, 100%, 58%)`);
      ctx.fillStyle = grad;
      ctx.fill();
    } else if (stage.style === 'mono1bit' || stage.style === 'lcd2bit') {
      ctx.fillStyle = pal.hex;
      ctx.fill();

      ctx.save();
      ctx.clip();
      const midX = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
      const midY = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;

      if (pal.pattern === 'stripe') {
        const span = Math.max(state.outerApothem * 1.6, Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y));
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
        const innerPts = getTrapezoidPoints(centerAngle, innerApothem + state.blockH * 0.28, outerApothem - state.blockH * 0.28, 0.032);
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
      ctx.fill();

      ctx.save();
      const hiPts = getTrapezoidPoints(centerAngle, outerApothem - state.blockH * 0.24, outerApothem, 0.004);
      ctx.fillStyle = pal.light;
      ctx.globalAlpha = 0.52;
      traceQuadPath(hiPts);
      ctx.fill();
      ctx.restore();
    } else {
      // 沿徑向（內緣 -> 外緣）著色，主體維持 90% 高飽和純色，杜絕整塊泛白混淆！
      const inMidX = (pts[0].x + pts[1].x) * 0.5;
      const inMidY = (pts[0].y + pts[1].y) * 0.5;
      const outMidX = (pts[2].x + pts[3].x) * 0.5;
      const outMidY = (pts[2].y + pts[3].y) * 0.5;
      const grad = ctx.createLinearGradient(inMidX, inMidY, outMidX, outMidY);
      grad.addColorStop(0, pal.dark);
      grad.addColorStop(0.24, pal.hex);
      grad.addColorStop(0.84, pal.hex);
      grad.addColorStop(1, pal.light);
      ctx.fillStyle = grad;
      if (isFalling) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = pal.glow;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      if (stage.style === 'acid32bit') {
        ctx.save();
        ctx.clip();
        const midX = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
        const midY = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
        const width = Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y);
        const shimmer = (((state.bgTime * 1.9 + centerAngle) % 1.8) - 0.9) * width;
        ctx.translate(midX, midY);
        ctx.rotate(centerAngle + Math.PI / 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(shimmer - 14, -state.blockH * 1.4);
        ctx.lineTo(shimmer + 14, state.blockH * 1.4);
        ctx.stroke();
        ctx.restore();
      }

      if (stage.style === 'dnb64bit') {
        ctx.save();
        ctx.clip();
        const midX = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
        const midY = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(midX, midY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (stage.style === 'singularity128bit' || stage.style === 'quantum' || stage.style === 'omega' || stage.style === 'prism') {
        ctx.save();
        ctx.clip();
        const innerPts = getTrapezoidPoints(centerAngle, innerApothem + state.blockH * 0.28, outerApothem - state.blockH * 0.28, 0.02);
        ctx.strokeStyle = stage.style === 'prism'
          ? `hsla(${(state.bgTime * 140 + centerAngle * 80) % 360}, 100%, 74%, 0.42)`
          : `rgba(255, 255, 255, ${0.24 + state.beatPulse * 0.22})`;
        ctx.lineWidth = 1.25;
        traceQuadPath(innerPts);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.shadowBlur = 0;
    traceQuadPath(pts);

    // 使用深邃精準的 1.6px 接縫線取代刺眼白框，讓緊密無縫的方塊保有清脆分層感！
    const edgeColor = block.flash > 0.1
      ? '#FFFFFF'
      : stage.tier === 0
        ? '#FFFFFF'
        : 'rgba(6, 9, 18, 0.72)';
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = block.flash > 0.1 ? 2.4 : (stage.tier === 0 ? 1.8 : 1.6);
    ctx.lineJoin = 'miter';
    ctx.stroke();

    if (block.flash > 0.05) {
      ctx.globalAlpha = block.flash * 0.52;
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }

    ctx.restore();
  }

  function drawFallingBlocks(stage) {
    for (const b of state.falling) {
      const ang = laneBaseAngle(b.worldLane, 0);
      const inner = b.dist;
      const outer = b.dist + state.blockH;

      if (state.fastDrop || stage.tier >= 3) {
        const trailMult = state.fastDrop ? 2.0 : (0.55 + stage.tier * 0.12);
        const tPts = getTrapezoidPoints(ang, outer, outer + state.blockH * trailMult, 0.01);
        ctx.save();
        traceQuadPath(tPts);
        ctx.fillStyle = b.isWild ? 'rgba(255,255,255,0.28)' : stage.palette[b.colorIdx % stage.palette.length].glow;
        ctx.globalAlpha = state.fastDrop ? 0.34 : 0.16;
        ctx.fill();
        ctx.restore();
      }

      drawBlockTrapezoid(ang, inner, outer, b, stage, true);
    }
  }

  function drawStackedBlocks(stage) {
    for (let s = 0; s < state.sides; s++) {
      const stack = state.stacks[s];
      if (!stack) continue;
      const ang = laneBaseAngle(s, state.currentAngle);
      for (let l = 0; l < stack.length; l++) {
        const blk = stack[l];
        const squashOffset = blk.squash * state.blockH * 0.12;
        const inner = blk.visualDist;
        const outer = blk.visualDist + state.blockH - squashOffset;
        drawBlockTrapezoid(ang, inner, outer, blk, stage, false);
      }
    }
  }

  function drawCoreGeometry(stage, coreR) {
    ctx.save();
    ctx.translate(state.cx, state.cy);

    // 即時 12 柱音頻頻譜光環
    if (state.phase === 'playing') {
      const bars = 12;
      const baseR = state.coreApothem * 0.56;
      for (let i = 0; i < bars; i++) {
        const val = state.spectrumSmoothed[i] || 0;
        const ang = (i / bars) * Math.PI * 2 + state.bgTime * (0.4 + stage.tier * 0.12);
        const len = Math.max(2, val * state.coreApothem * (0.3 + stage.tier * 0.025));
        ctx.strokeStyle = stage.tier === 6
          ? `hsl(${(state.bgTime * 110 + i * 30) % 360}, 100%, 66%)`
          : (i % 2 === 0 ? stage.accent : stage.secondary);
        ctx.globalAlpha = 0.45 + val * 0.55;
        ctx.lineWidth = stage.tier <= 1 ? 2 : 2.5;
        ctx.lineCap = stage.tier <= 2 ? 'butt' : 'round';
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * baseR, Math.sin(ang) * baseR);
        ctx.lineTo(Math.cos(ang) * (baseR + len), Math.sin(ang) * (baseR + len));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 內圈多邊形專屬幾何圖騰（3/4/5/6 邊形各有獨特視覺識別！）
    const innerScale = state.sides === 3 ? 0.44 : (state.sides === 4 ? 0.56 : 0.52);
    drawPolygonPath(0, 0, coreR * innerScale, -state.currentAngle * 0.65);
    ctx.strokeStyle = stage.accent;
    ctx.globalAlpha = 0.35 + state.beatPulse * 0.25;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (state.sides === 3) {
      // 三邊形專屬：倒置三角共振核心
      drawPolygonPath(0, 0, coreR * 0.66, state.currentAngle + Math.PI, 3);
      ctx.strokeStyle = stage.secondary;
      ctx.globalAlpha = 0.22 + state.beatPulse * 0.22;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (state.sides === 4) {
      // 四邊形專屬：對角十字準星脈衝
      const diagR = coreR * 0.68;
      ctx.strokeStyle = stage.secondary;
      ctx.globalAlpha = 0.22 + state.beatPulse * 0.2;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = state.currentAngle + Math.PI / 4 + i * (Math.PI / 2);
        ctx.moveTo(Math.cos(a) * (diagR * 0.38), Math.sin(a) * (diagR * 0.38));
        ctx.lineTo(Math.cos(a) * diagR, Math.sin(a) * diagR);
      }
      ctx.stroke();
    } else if (state.sides === 5) {
      // 五邊形專屬：osu! 五芒星節拍共振線
      const starR = coreR * 0.72;
      ctx.strokeStyle = stage.secondary;
      ctx.globalAlpha = 0.25 + state.beatPulse * 0.35;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = -Math.PI / 2 - Math.PI / 5 + i * ((Math.PI * 2) / 5) + state.currentAngle;
        const a2 = -Math.PI / 2 - Math.PI / 5 + ((i + 2) % 5) * ((Math.PI * 2) / 5) + state.currentAngle;
        ctx.moveTo(Math.cos(a1) * starR, Math.sin(a1) * starR);
        ctx.lineTo(Math.cos(a2) * starR, Math.sin(a2) * starR);
      }
      ctx.stroke();
    }

    if (stage.tier >= 4) {
      drawPolygonPath(0, 0, coreR * (innerScale * 0.72), state.bgTime * 1.1);
      ctx.strokeStyle = stage.secondary;
      ctx.globalAlpha = 0.35;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 新手互動教學專屬 Canvas 動態引導圖示
  function drawTutorialGuides(stage) {
    const step = state.tutorial.step;
    const pulse = 0.55 + Math.sin(state.bgTime * 6) * 0.35;
    ctx.save();

    if (step === 0 && !state.tutorial.waitingNext) {
      // 畫左右兩側呼吸旋轉弧形箭頭
      const r = state.coreApothem * 1.95;
      ctx.strokeStyle = stage.accent;
      ctx.lineWidth = 3;
      ctx.globalAlpha = pulse;
      ctx.lineCap = 'round';

      // 左側逆時針提示弧
      ctx.beginPath();
      ctx.arc(state.cx, state.cy, r, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      // 右側順時針提示弧
      ctx.beginPath();
      ctx.arc(state.cx, state.cy, r, -Math.PI * 0.28, Math.PI * 0.28);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = "900 18px 'Outfit', 'Noto Sans TC', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↺ 左轉', state.cx - r - 38, state.cy);
      ctx.fillText('右轉 ↻', state.cx + r + 38, state.cy);
    } else if (step === 1 && !state.tutorial.waitingNext) {
      // 標示方塊落下軌道光束，以及發光的目標同色面
      const laneAng = laneBaseAngle(state.tutorial.targetLane, 0);
      const slotAng = laneBaseAngle(state.tutorial.targetSlot, state.currentAngle);
      const aligned = worldToSlot(state.tutorial.targetLane) === state.tutorial.targetSlot;

      ctx.strokeStyle = aligned ? '#00FF94' : '#00F0FF';
      ctx.lineWidth = aligned ? 4 : 2.5;
      ctx.setLineDash([8, 8]);
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(state.cx + Math.cos(laneAng) * (state.coreApothem + state.blockH * 2.2), state.cy + Math.sin(laneAng) * (state.coreApothem + state.blockH * 2.2));
      ctx.lineTo(state.cx + Math.cos(laneAng) * (state.spawnApothem * 0.95), state.cy + Math.sin(laneAng) * (state.spawnApothem * 0.95));
      ctx.stroke();
      ctx.setLineDash([]);

      // 在目標青色堆疊外緣標註「對準這裡！」或「已對齊！」
      const labelDist = state.coreApothem + state.blockH * 3.15;
      const lx = state.cx + Math.cos(slotAng) * labelDist;
      const ly = state.cy + Math.sin(slotAng) * labelDist;
      ctx.globalAlpha = 0.95;
      ctx.font = "900 13px 'Noto Sans TC', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = aligned ? '#00FF94' : '#FDE047';
      ctx.fillText(aligned ? '✓ 已對齊！' : '把這面轉到虛線下', lx, ly);
    } else if (step === 2 && !state.tutorial.waitingNext) {
      // 核心脈衝提示施放清場
      const cosHalf = getCosHalf();
      const ringR = (state.coreApothem / cosHalf) * (1.28 + Math.sin(state.bgTime * 7) * 0.08);
      ctx.strokeStyle = '#00FF94';
      ctx.lineWidth = 3;
      ctx.globalAlpha = pulse;
      drawPolygonPath(state.cx, state.cy, ringR, state.currentAngle);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPolyCore(stage) {
    const cosHalf = getCosHalf();
    const pulse = 1 + state.beatPulse * (0.045 + stage.tier * 0.008);
    const coreR = (state.coreApothem / cosHalf) * pulse;

    ctx.save();

    if (Math.abs(state.rotateTrail) > 0.05) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.32, Math.abs(state.rotateTrail) * 0.32);
      ctx.strokeStyle = stage.accent;
      ctx.lineWidth = 3;
      drawPolygonPath(state.cx, state.cy, coreR * 1.06, state.currentAngle - state.rotateTrail * 0.18);
      ctx.stroke();
      ctx.restore();
    }

    const coreGrad = ctx.createRadialGradient(state.cx, state.cy, 4, state.cx, state.cy, coreR);
    coreGrad.addColorStop(0, stage.tier === 0 ? '#181a20' : stage.tier === 1 ? '#133217' : stage.tier === 7 ? '#2c2310' : '#1b2646');
    coreGrad.addColorStop(1, '#070a14');

    drawPolygonPath(state.cx, state.cy, coreR, state.currentAngle);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    let borderCol = state.overdrive >= 100 ? '#00FF94' : (state.inDanger ? '#FF2A85' : stage.accent);
    if ((stage.style === 'dnb64bit' || stage.style === 'prism') && !state.inDanger) {
      borderCol = `hsl(${(state.bgTime * 130) % 360}, 100%, 68%)`;
    }
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = stage.tier >= 5 ? 3.5 : 2.8;
    ctx.shadowBlur = stage.tier <= 1 ? 6 : (14 + state.beatPulse * 12);
    ctx.shadowColor = borderCol;
    ctx.stroke();

    ctx.shadowBlur = 0;
    drawCoreGeometry(stage, coreR);

    if (state.phase === 'playing' || state.phase === 'tutorial') {
      // 過載進度弧
      const arcR = state.coreApothem * 0.78;
      ctx.beginPath();
      ctx.arc(state.cx, state.cy, arcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (state.overdrive / 100));
      ctx.strokeStyle = state.overdrive >= 100 ? '#00FF94' : stage.accent;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      // 中心數字
      const shortBit = formatBitShort(stage.bits);
      ctx.fillStyle = state.combo > 1 ? stage.accent : '#FFFFFF';
      ctx.font = `900 ${Math.round(state.coreApothem * (shortBit.length >= 4 ? 0.30 : (shortBit.length >= 3 ? 0.34 : 0.42)))}px 'Outfit', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const centerLabel = state.phase === 'tutorial'
        ? (state.overdrive >= 100 ? '⚡' : `${state.tutorial.step + 1}/3`)
        : (state.combo > 1 ? `${state.combo}x` : (state.overdrive >= 100 ? '⚡' : shortBit));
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
    const shape = getShape();

    const grad = sCtx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#050812');
    grad.addColorStop(0.55, stage.bgMid);
    grad.addColorStop(1, '#04060d');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, W, H);

    sCtx.save();
    sCtx.translate(W / 2, 465);
    const step = (Math.PI * 2) / state.sides;
    const half = Math.PI / state.sides;
    [240, 310, 385].forEach((r, idx) => {
      sCtx.beginPath();
      for (let i = 0; i < state.sides; i++) {
        const a = -Math.PI / 2 - half + i * step;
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
    sCtx.font = "700 28px 'Outfit', 'Noto Sans TC', sans-serif";
    const modeTitle = state.mode === 'daily'
      ? `每日同局 · ${getTodayString()} · ${shape.name}`
      : `無盡挑戰 · ${shape.name} · ${stage.synthLabel}`;
    sCtx.fillText(modeTitle, W / 2, 115);

    sCtx.fillStyle = '#FFFFFF';
    sCtx.font = "900 72px 'Outfit', sans-serif";
    sCtx.fillText('NEON HEX // BITS', W / 2, 195);

    sCtx.fillStyle = stage.accent;
    sCtx.font = "700 32px 'JetBrains Mono', monospace";
    sCtx.fillText(`${stage.label} · ${stage.name}`, W / 2, 395);

    sCtx.fillStyle = '#FFFFFF';
    const scoreFontPx = state.score >= 10000000 ? 88 : (state.score >= 1000000 ? 108 : 132);
    sCtx.font = `700 ${scoreFontPx}px 'JetBrains Mono', monospace`;
    sCtx.fillText(state.score.toLocaleString(), W / 2, 520);

    const cards = [
      { label: '最高位元', val: stage.label, col: stage.accent },
      { label: '最高連擊', val: `${state.maxCombo}x`, col: '#38BDF8' },
      { label: '踩拍精準', val: `${state.perfectHits}`, col: '#FDE047' },
      { label: '消除方塊', val: `${state.clearedBlocks}`, col: '#00FF94' }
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

      sCtx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      sCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.roundRect(x, y, cardW, cardH, 24);
      sCtx.fill();
      sCtx.stroke();

      sCtx.textAlign = 'left';
      sCtx.fillStyle = '#8b9bb8';
      sCtx.font = "700 22px 'Noto Sans TC', sans-serif";
      sCtx.fillText(c.label, x + 32, y + 54);

      sCtx.fillStyle = c.col;
      sCtx.font = "700 52px 'JetBrains Mono', monospace";
      sCtx.fillText(c.val, x + 32, y + 122);
    });

    sCtx.textAlign = 'center';
    sCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    sCtx.font = "500 24px 'Noto Sans TC', sans-serif";
    sCtx.fillText('neon-hex-bits.vercel.app · 從 1-BIT 挑戰 128-BIT！', W / 2, 1245);

    const link = document.createElement('a');
    link.download = `neon-hex-${shape.sides}s-${stage.label}-${state.score}.png`;
    link.href = shareCanvas.toDataURL('image/png');
    link.click();

    window.audioEngine.vibrate([15, 20, 25]);
    showToast('已下載戰績圖卡（PNG）');
  }

  // ================= 全球排行榜 API 串接（支援 3/4/5/6 邊形獨立分榜 ＋ 今日榜／總榜 ＋ 留空自動編號） =================
  const lbState = {
    mode: 'daily',
    sides: 6,
    submittedThisRun: false,
    myEntryId: null,
    submitting: false
  };

  function getLeaderboardApiUrl() {
    const host = window.location.hostname;
    if (host.endsWith('vercel.app')) return '/api/leaderboard';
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
      els.btnSubmitScore.textContent = '送出上榜';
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
        ? '今日尚無紀錄，成為今天第一位上榜的玩家吧！'
        : '尚無紀錄，搶下全球第一位紀錄！';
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
      colBit.textContent = formatBitShort(item.maxBits || 1);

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

  async function fetchLeaderboard(mode = lbState.mode, sides = lbState.sides) {
    lbState.mode = mode === 'daily' ? 'daily' : 'arcade';
    lbState.sides = [3, 4, 5, 6].includes(Number(sides)) ? Number(sides) : 6;
    els.lbTabArcade.classList.toggle('active', lbState.mode === 'arcade');
    els.lbTabDaily.classList.toggle('active', lbState.mode === 'daily');
    lbShapeBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.lbSides) === lbState.sides));
    const shapeName = (SHAPE_PRESETS[lbState.sides] || SHAPE_PRESETS[6]).name;

    els.lbList.innerHTML = `<div class="lb-empty">正在載入 ${shapeName} 榜單...</div>`;
    els.lbMeta.textContent = '同步中...';

    try {
      const api = getLeaderboardApiUrl();
      const qs = new URLSearchParams({
        mode: lbState.mode,
        sides: String(lbState.sides),
        date: getTodayString()
      });
      const res = await fetch(`${api}?${qs.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'LOAD_FAILED');

      renderLeaderboardRows(data.entries || []);
      const modeTag = lbState.mode === 'daily' ? `今日榜 ${data.date}` : '總榜';
      els.lbMeta.textContent = data.persistent
        ? `雲端同步 · ${shapeName} · ${modeTag}`
        : `已同步 · ${shapeName} · ${modeTag}`;
    } catch (_) {
      els.lbList.innerHTML = '<div class="lb-empty">目前無法連線至排行榜伺服器<br>請稍後重新整理</div>';
      els.lbMeta.textContent = '離線';
    }
  }

  function openLeaderboard(preferredMode, preferredSides) {
    els.leaderboardOverlay.classList.remove('hidden');
    fetchLeaderboard(preferredMode || 'daily', preferredSides || state.sides);
  }

  function closeLeaderboard() {
    els.leaderboardOverlay.classList.add('hidden');
  }

  async function handleScoreSubmit(e) {
    e.preventDefault();
    if (lbState.submitting || lbState.submittedThisRun || state.score <= 0) return;

    // 留空時傳空字串給後端，讓系統自動編派專屬號碼代號（如 PLAYER #001）
    const rawName = els.lbNameInput.value.trim().slice(0, 14);
    if (rawName) {
      localStorage.setItem('neonhex_player_name', rawName);
    }

    lbState.submitting = true;
    els.btnSubmitScore.disabled = true;
    els.btnSubmitScore.textContent = '...';

    try {
      const reachedStage = getStage(state.maxStageIdx);
      const res = await fetch(getLeaderboardApiUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: getTodayString(),
          name: rawName,
          sides: state.sides,
          score: state.score,
          maxBits: reachedStage.bits,
          maxCombo: state.maxCombo,
          cleared: state.clearedBlocks,
          elapsedSec: Math.max(1, Math.round(state.elapsedTime))
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'SUBMIT_FAILED');

      const finalName = data.assignedName || rawName || 'PLAYER #001';
      localStorage.setItem('neonhex_player_name', finalName);
      els.lbNameInput.value = finalName;

      lbState.submittedThisRun = true;
      lbState.myEntryId = data.entryId || null;
      els.lbSubmitForm.classList.add('hidden');
      els.lbSubmitStatus.classList.remove('hidden');
      const dayRankLabel = data.rank ? `今日榜第 ${data.rank} 名` : '已登錄今日榜';
      const allRankLabel = data.allTimeRank ? ` · 總榜第 ${data.allTimeRank} 名` : '';
      els.lbSubmitStatus.textContent = `${finalName} ｜ ${dayRankLabel}${allRankLabel}`;

      window.audioEngine.vibrate([15, 20, 30]);
      showToast(`${finalName} 上榜成功（${dayRankLabel}）`);

      lbState.mode = 'daily';
      lbState.sides = state.sides;
      els.lbTabDaily.classList.toggle('active', true);
      els.lbTabArcade.classList.toggle('active', false);
      lbShapeBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.lbSides) === lbState.sides));
      renderLeaderboardRows(data.entries || []);
      const shapeName = getShape().name;
      els.lbMeta.textContent = data.persistent
        ? `雲端同步 · ${shapeName} · 今日榜 ${data.date}`
        : `已同步 · ${shapeName}`;
      els.leaderboardOverlay.classList.remove('hidden');
    } catch (_) {
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = '重試';
      showToast('上傳失敗，請再試一次');
    } finally {
      lbState.submitting = false;
    }
  }

  // ================= 輸入事件監聽 =================
  window.addEventListener('keydown', (e) => {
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

    if (state.phase !== 'playing' && state.phase !== 'tutorial') return;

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

  const activePointers = new Map();

  canvas.addEventListener('pointerdown', (e) => {
    if (state.phase !== 'playing' && state.phase !== 'tutorial') return;
    activePointers.set(e.pointerId, { startX: e.clientX, startY: e.clientY });

    if (activePointers.size >= 2) {
      state.multiTouchFastDrop = true;
      syncFastDrop();
      window.audioEngine.vibrate([12]);
      return;
    }

    if (e.clientX < state.width / 2) rotateHex(-1);
    else rotateHex(1);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state.phase !== 'playing' && state.phase !== 'tutorial') return;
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
    if (activePointers.size < 2) state.multiTouchFastDrop = false;
    if (activePointers.size === 0) state.gestureFastDrop = false;
    syncFastDrop();
  };

  canvas.addEventListener('pointerup', releaseCanvasPointer);
  canvas.addEventListener('pointercancel', releaseCanvasPointer);

  // ================= iOS Safari / 蘋果手機防連點放大與雙指縮放防護 =================
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      e.preventDefault();
    }, { passive: false });
  });

  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });

  // 遊戲畫布與底部高速連點按鍵：阻擋 iOS 快速連點 300ms 雙擊放大（不影響 pointerdown 旋轉反應）
  const blockIosDoubleTapZoom = (el) => {
    if (!el) return;
    el.addEventListener('touchend', (e) => {
      e.preventDefault();
    }, { passive: false });
    el.addEventListener('dblclick', (e) => {
      e.preventDefault();
    }, { passive: false });
  };
  blockIosDoubleTapZoom(canvas);
  blockIosDoubleTapZoom(els.touchLeft);
  blockIosDoubleTapZoom(els.touchRight);
  blockIosDoubleTapZoom(els.touchDrop);

  // 全域輔助防連點放大（放行排行榜列表捲動與暱稱輸入框）
  let lastGlobalTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const target = e.target;
    if (target === els.lbNameInput || (target && target.closest && target.closest('.lb-list'))) {
      return;
    }
    const now = Date.now();
    if (now - lastGlobalTouchEnd <= 320) {
      // 僅對非可點擊按鈕區域阻擋雙擊縮放；按鈕由 CSS touch-action: manipulation 負責防縮放且保留 click
      if (!target || !target.closest || !target.closest('button, input, a')) {
        e.preventDefault();
      }
    }
    lastGlobalTouchEnd = now;
  }, { passive: false });

  window.addEventListener('blur', () => {
    activePointers.clear();
    state.keyFastDrop = false;
    state.btnFastDrop = false;
    state.gestureFastDrop = false;
    state.multiTouchFastDrop = false;
    syncFastDrop();
  });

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

  // 形狀選擇器（即時預覽變形 3/4/5/6 邊形！）
  shapeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sides = Number(btn.dataset.sides) || 6;
      state.sides = sides;
      state.stacks = Array.from({ length: sides }, () => []);
      state.dangerSlots = Array.from({ length: sides }, () => false);
      state.falling = [];
      shapeBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.sides) === sides));
      resize();
      spawnShockwave('#38BDF8', state.coreApothem * 0.8, state.outerApothem * 1.15, 3);
      window.audioEngine.init();
      window.audioEngine.playOsuHit(true, sides);
    });
  });

  if (els.modeArcade && els.modeDaily) {
    [els.modeArcade, els.modeDaily].forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        els.modeArcade.classList.toggle('active', state.mode === 'arcade');
        els.modeDaily.classList.toggle('active', state.mode === 'daily');
      });
    });
  }

  els.btnStart.addEventListener('click', startGame);
  els.btnCenterPlay.addEventListener('click', startGame);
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

  els.btnCornerRankings.addEventListener('click', () => openLeaderboard('daily', state.sides));
  els.btnViewRankingsGo.addEventListener('click', () => openLeaderboard('daily', state.sides));
  els.btnCloseLeaderboard.addEventListener('click', closeLeaderboard);
  els.btnCloseLbBottom.addEventListener('click', closeLeaderboard);
  els.btnRefreshLb.addEventListener('click', () => fetchLeaderboard(lbState.mode, lbState.sides));
  els.lbTabArcade.addEventListener('click', () => fetchLeaderboard('arcade', lbState.sides));
  els.lbTabDaily.addEventListener('click', () => fetchLeaderboard('daily', lbState.sides));
  lbShapeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = Number(btn.dataset.lbSides) || 6;
      fetchLeaderboard(lbState.mode, s);
    });
  });
  els.lbSubmitForm.addEventListener('submit', handleScoreSubmit);
  els.leaderboardOverlay.addEventListener('click', (e) => {
    if (e.target === els.leaderboardOverlay) closeLeaderboard();
  });

  // 教學關卡按鈕綁定
  if (els.btnOpenTutorial) els.btnOpenTutorial.addEventListener('click', startTutorial);
  if (els.btnSkipTutorial) els.btnSkipTutorial.addEventListener('click', skipTutorial);
  if (els.btnTutStartReal) els.btnTutStartReal.addEventListener('click', startGame);
  if (els.btnTutBackMenu) els.btnTutBackMenu.addEventListener('click', backToMenu);

  function syncAudioToggleUI(enabled) {
    els.iconSoundOn.classList.toggle('hidden', !enabled);
    els.iconSoundOff.classList.toggle('hidden', enabled);
    els.btnAudio.classList.toggle('muted', !enabled);
    if (els.menuIconSoundOn) els.menuIconSoundOn.classList.toggle('hidden', !enabled);
    if (els.menuIconSoundOff) els.menuIconSoundOff.classList.toggle('hidden', enabled);
    if (els.btnMenuAudio) els.btnMenuAudio.classList.toggle('muted', !enabled);
  }

  function toggleSound() {
    window.audioEngine.init();
    const next = !window.audioEngine.soundEnabled;
    window.audioEngine.setSoundEnabled(next);
    if (next && (state.phase === 'menu' || state.phase === 'tutorial')) {
      window.audioEngine.startMenuMusic();
    }
    syncAudioToggleUI(next);
    showToast(next ? '音樂與音效已開啟' : '已靜音');
  }

  els.btnAudio.addEventListener('click', toggleSound);
  if (els.btnMenuAudio) els.btnMenuAudio.addEventListener('click', toggleSound);

  els.btnHaptic.addEventListener('click', () => {
    const next = !window.audioEngine.hapticEnabled;
    window.audioEngine.setHapticEnabled(next);
    els.btnHaptic.classList.toggle('muted', !next);
    showToast(next ? '震動回饋已開啟' : '震動回饋已關閉');
  });

  // 瀏覽器自動播放策略解鎖：首次點擊或按鍵即自動淡入主畫面背景音樂
  function unlockMenuBgmOnce() {
    window.audioEngine.init();
    if (window.audioEngine.soundEnabled && (state.phase === 'menu' || state.phase === 'tutorial')) {
      window.audioEngine.startMenuMusic();
    }
    if (window.audioEngine.ctx && window.audioEngine.ctx.state === 'running') {
      window.removeEventListener('pointerdown', unlockMenuBgmOnce);
      window.removeEventListener('keydown', unlockMenuBgmOnce);
    }
  }
  window.addEventListener('pointerdown', unlockMenuBgmOnce, { passive: true });
  window.addEventListener('keydown', unlockMenuBgmOnce, { passive: true });

  applyThemeToDOM(BIT_STAGES[3]);
  requestAnimationFrame(syncMenuCenter);

  // 嘗試直接啟動主畫面 BGM；若初次進入網頁尚未看過教學，自動進入新手演示教學關！
  const hasSeenTutorial = Boolean(localStorage.getItem('neonhex_tutorial_done'));
  if (!hasSeenTutorial) {
    startTutorial();
  } else {
    window.audioEngine.startMenuMusic();
  }

  // 靜默進站監控回報（僅正式線上網域）
  (function pingVisitMonitor() {
    try {
      const host = window.location.hostname;
      if (host === '127.0.0.1' || host === 'localhost') return;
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
