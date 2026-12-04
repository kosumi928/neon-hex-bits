/**
 * NEON HEX // BITS — 8 大原創合成器音色引擎 & 即時頻譜分析 & 觸覺回饋控制器
 * 100% 純數學 Web Audio 即時合成（零版權風險、零外部音檔）
 *
 * Tier 0 (1-BIT)   : 1-BIT BEEPER      (極簡原始方波脈衝)
 * Tier 1 (2-BIT)   : DMG PULSE         (掌機方波低音 + 像素噪音 Hi-Hat)
 * Tier 2 (4-BIT)   : NES CHIPTUNE      (三角波貝斯 + 紅白機小鼓 + 雙音跳躍)
 * Tier 3 (8-BIT)   : FM BELL SYNTH     (雙振盪器 FM 金屬鐘琴 + 8-bit 高速琶音)
 * Tier 4 (16-BIT)  : ANALOG SYNTHWAVE  (雙失諧鋸齒貝斯 + 溫暖復古和弦 Pad)
 * Tier 5 (32-BIT)  : TB-303 ACID RAVE  (高共振酸味濾波貝斯 + 電音 Clap + 主音)
 * Tier 6 (64-BIT)  : LIQUID D&B        (切分碎拍鼓組 + Reese Sub-Bass + 晶瑩 Pluck)
 * Tier 7 (128-BIT) : CELESTIAL HYPER   (天界 Shimmer 合唱和弦 + 史詩雙八度主音)
 */
class AudioHapticsEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.compressor = null;
    this.analyser = null;
    this.freqData = null;

    this.soundEnabled = true;
    this.hapticEnabled = true;

    this.isPlayingMusic = false;
    this.musicMode = 'none'; // 'none' | 'menu' | 'game'
    this.bpm = 116;
    this.targetBpm = 116;
    this.currentStep = 0;
    this.nextNoteTime = 0;
    this.schedulerId = null;

    this.bitTier = 0; // 0..7
    this.overclockLevel = 0; // 0 = 1B..128B, 1 = 256B, 2 = 512B, 3 = 1K-B... 無限進化！
    this.scoreLevel = 0; // 依分數解鎖額外音軌層次 (0..3)
    this.comboLevel = 1;
    this.inDanger = false;

    this.onBeatCallback = null;
    this.lastBeatAudioTime = 0;

    // 100% 原創 D Minor / Cyber Pentatonic 音階表 (Hz)
    this.scale = [
      293.66, // 0: D4
      349.23, // 1: F4
      392.00, // 2: G4
      440.00, // 3: A4
      523.25, // 4: C5
      587.33, // 5: D5
      698.46, // 6: F5
      783.99, // 7: G5
      880.00, // 8: A5
      1046.50,// 9: C6
      1174.66 // 10: D6
    ];

    // 4 小節和聲根音進行 (Dm -> F -> Bb -> C)
    this.bassRoots = [73.42, 87.31, 58.27, 65.41];
    this.padChords = [
      [293.66, 349.23, 440.00], // Dm
      [349.23, 440.00, 523.25], // F
      [233.08, 293.66, 349.23], // Bb
      [261.63, 329.63, 392.00]  // C
    ];
    this.arpPattern = [0, 2, 3, 5, 3, 2, 4, 3, 0, 3, 5, 7, 5, 4, 2, 1];
    this.acidPattern = [1, 1, 2, 1, 1.5, 1, 2, 1.33, 1, 1, 2, 1, 1.5, 2, 1.33, 1];
    this.epicLeadPattern = [5, -1, 7, 8, 9, -1, 8, 7, 5, -1, 4, 5, 7, -1, 10, 8];
    // 主畫面專屬夢幻 Chill Synthwave / osu! Lobby 音階進行 (Dm9 -> Fmaj7 -> Bbmaj7 -> C6)
    this.menuChords = [
      [293.66, 349.23, 440.00, 523.25], // Dm7
      [349.23, 440.00, 523.25, 659.25], // Fmaj7
      [233.08, 293.66, 349.23, 440.00], // Bbmaj7
      [261.63, 329.63, 392.00, 440.00]  // C6
    ];
    this.menuMelody = [
      5, -1, 7, -1, 8, -1, 7, 5, -1, 4, -1, 3, -1, -1, 4, -1,
      5, -1, 7, -1, 9, -1, 8, 7, -1, 5, -1, 4, -1, 5, -1, -1,
      3, -1, 5, -1, 7, -1, 5, 4, -1, 3, -1, 2, -1, -1, 3, -1,
      4, -1, 5, -1, 7, -1, 8, 7, -1, 5, -1, 3, -1, -1, -1, -1
    ];
    this.noiseBuffer = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -13;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.14;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.72;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.soundEnabled ? 0.78 : 0.0001;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.56;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.92;

      this.musicGain.connect(this.compressor);
      this.sfxGain.connect(this.compressor);
      this.compressor.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this._createNoiseBuffer();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // 供中心六角視覺化核心讀取即時 0..1 頻譜能量
  getSpectrum(bars = 12) {
    const out = new Float32Array(bars);
    if (!this.analyser || !this.freqData || !this.isPlayingMusic) return out;
    this.analyser.getByteFrequencyData(this.freqData);
    const step = Math.max(1, Math.floor(this.freqData.length / bars));
    for (let i = 0; i < bars; i++) {
      const v = this.freqData[Math.min(this.freqData.length - 1, i * step)] / 255;
      out[i] = v;
    }
    return out;
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(enabled ? 0.78 : 0.0001, now, 0.03);
    }
  }

  setHapticEnabled(enabled) {
    this.hapticEnabled = enabled;
    if (enabled) this.vibrate([12]);
  }

  vibrate(pattern) {
    if (!this.hapticEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
    }
  }

  setMusicState({ bpm, combo, danger, bitTier, overclockLevel, score }) {
    if (typeof bpm === 'number') {
      this.targetBpm = Math.max(108, Math.min(182, bpm));
    }
    if (typeof combo === 'number') {
      this.comboLevel = combo;
    }
    if (typeof danger === 'boolean') {
      this.inDanger = danger;
    }
    if (typeof bitTier === 'number') {
      this.bitTier = Math.max(0, Math.min(7, bitTier));
    }
    if (typeof overclockLevel === 'number') {
      this.overclockLevel = Math.max(0, Math.floor(overclockLevel));
    }
    if (typeof score === 'number') {
      if (score >= 1500) this.scoreLevel = 3;
      else if (score >= 700) this.scoreLevel = 2;
      else if (score >= 250) this.scoreLevel = 1;
      else this.scoreLevel = 0;
    }
  }

  // 突破 128-BIT 後每次升階都進行「動態移調（Key Modulation）」，越打越熱血！
  _getKeyPitchMult() {
    if (this.overclockLevel <= 0) return 1.0;
    const semitoneMap = [0, 2, 4, 5, 7, 9, 11, 12];
    const semi = semitoneMap[this.overclockLevel % semitoneMap.length];
    return Math.pow(2, semi / 12);
  }

  startMusic() {
    this.init();
    if (!this.ctx) return;
    if (this.isPlayingMusic && this.musicMode === 'game') return;
    this.musicMode = 'game';
    this.isPlayingMusic = true;
    this.currentStep = 0;
    this.bpm = this.targetBpm;
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.56, this.ctx.currentTime, 0.08);
    }
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    if (!this.schedulerId) {
      this.schedulerId = setInterval(() => this._scheduler(), 25);
    }
  }

  startMenuMusic() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.isPlayingMusic && this.musicMode === 'menu') {
      return this.ctx.state === 'running';
    }
    this.musicMode = 'menu';
    this.isPlayingMusic = true;
    this.currentStep = 0;
    this.bpm = 96;
    this.targetBpm = 96;
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.14);
    }
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    if (!this.schedulerId) {
      this.schedulerId = setInterval(() => this._scheduler(), 25);
    }
    return this.ctx.state === 'running';
  }

  stopMusic() {
    this.isPlayingMusic = false;
    this.musicMode = 'none';
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  pauseMusic(paused) {
    if (!this.musicGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const activeVol = this.musicMode === 'menu' ? 0.42 : 0.56;
    this.musicGain.gain.setTargetAtTime(paused ? 0.14 : activeVol, now, 0.08);
  }

  _scheduler() {
    if (!this.ctx || !this.isPlayingMusic || this.ctx.state !== 'running') return;
    const scheduleAheadTime = 0.11;
    if (this.nextNoteTime < this.ctx.currentTime - 0.25) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }
    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      if (this.musicMode === 'menu') {
        this._scheduleMenuStep(this.currentStep, this.nextNoteTime);
        const secondsPerBeat = 60.0 / 96;
        this.nextNoteTime += 0.25 * secondsPerBeat;
      } else {
        this._scheduleStep(this.currentStep, this.nextNoteTime);
        this.bpm += (this.targetBpm - this.bpm) * 0.08;
        const secondsPerBeat = 60.0 / this.bpm;
        this.nextNoteTime += 0.25 * secondsPerBeat;
      }
      this.currentStep = (this.currentStep + 1) % 64;
    }
  }

  _scheduleMenuStep(step, time) {
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16);
    const rootFreq = this.bassRoots[barIndex];
    const barDur = (60 / 96) * 3.9;

    // 1. 溫暖柔和的寬廣和弦 Pad（每小節起點鋪底）
    if (stepInBar === 0) {
      this._playMenuPad(time, this.menuChords[barIndex], 0.16, barDur);
    }

    // 2. 輕柔 Lo-Fi 心跳低鼓與極細膩沙沙聲 Hi-Hat
    if (stepInBar === 0 || stepInBar === 8) {
      this._playMenuKick(time, stepInBar === 0 ? 0.55 : 0.38);
      this._triggerVisualBeat(time, stepInBar === 0 ? 0.65 : 0.42, stepInBar);
    }
    if (stepInBar % 4 === 2) {
      this._playHat(time, 0.12, false);
    }

    // 3. 溫暖深沉子低音脈動
    if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
      this._playMenuBass(time, rootFreq, stepInBar === 0 ? 0.55 : 0.36);
    }

    // 4. 晶瑩剔透的星光主旋律電鋼琴／鐘琴
    const melIdx = this.menuMelody[step];
    if (melIdx >= 0 && melIdx < this.scale.length) {
      this._playMenuBell(time, this.scale[melIdx], 0.15);
    }
  }

  _playMenuPad(time, chordFreqs, velocity = 0.15, duration = 2.4) {
    chordFreqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 5, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, time);
      filter.frequency.linearRampToValueAtTime(1250, time + duration * 0.45);
      filter.frequency.linearRampToValueAtTime(520, time + duration);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(velocity * 0.34, time + 0.32);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + duration + 0.06);
    });
  }

  _playMenuKick(time, vel = 0.5) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.13);
    gain.gain.setValueAtTime(0.55 * vel, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  _playMenuBass(time, freq, vel = 0.4) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.26 * vel, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.38);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  _playMenuBell(time, freq, vel = 0.14) {
    const carrier = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const hGain = this.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, time);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vel, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.65);

    hGain.gain.setValueAtTime(0.001, time);
    hGain.gain.linearRampToValueAtTime(vel * 0.24, time + 0.01);
    hGain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

    carrier.connect(gain);
    harmonic.connect(hGain);
    gain.connect(this.musicGain);
    hGain.connect(this.musicGain);

    carrier.start(time);
    harmonic.start(time);
    carrier.stop(time + 0.68);
    harmonic.stop(time + 0.32);
  }

  _triggerVisualBeat(time, strength, stepInBar) {
    this.lastBeatAudioTime = time;
    const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
    setTimeout(() => {
      if (this.isPlayingMusic && this.onBeatCallback) {
        this.onBeatCallback(strength, stepInBar);
      }
    }, delayMs);
  }

  // 取得目前距離最近音樂重拍的時間相位 (0 = 完美重拍點, 0.5 = 半拍正中央)
  getBeatProximity() {
    if (!this.ctx || !this.isPlayingMusic) return 0.5;
    const secPerBeat = 60 / Math.max(80, this.bpm);
    const delta = Math.abs(this.ctx.currentTime - this.lastBeatAudioTime);
    const mod = delta % secPerBeat;
    const dist = Math.min(mod, secPerBeat - mod);
    return dist / secPerBeat; // 0..0.5
  }

  _scheduleStep(step, time) {
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16);
    const pitchMult = this._getKeyPitchMult();
    const rootFreq = this.bassRoots[barIndex] * pitchMult;
    const tier = this.bitTier;
    const oc = this.overclockLevel;

    // ========== 突破 128-BIT 無限超頻專屬五大音色引擎（自動移調＋輪換創意編曲！） ==========
    if (oc >= 1) {
      const ocStyle = (oc - 1) % 5; // 0: Psytrance, 1: Future Bass, 2: Quantum Hardstyle, 3: Prism Symphony, 4: Omega Trance
      const transposedChord = this.padChords[barIndex].map((f) => f * pitchMult);

      if (ocStyle === 0) {
        // 256-BIT HYPERNOVA: Psytrance 滾動十六分低音 + 雷射掃頻主音
        if (stepInBar % 4 === 0) {
          this._playKick(time, 1.0, true);
          this._triggerVisualBeat(time, stepInBar === 0 ? 1.0 : 0.82, stepInBar);
        } else {
          this._playPsyBass(time, rootFreq * (stepInBar % 4 === 2 ? 2 : 1));
        }
        if (stepInBar === 4 || stepInBar === 12) this._playSnare(time, 0.85, true);
        if (stepInBar % 2 === 1) this._playHat(time, 0.28, stepInBar === 15);
        if (stepInBar % 2 === 0) {
          const idx = (this.arpPattern[stepInBar] + barIndex) % this.scale.length;
          this._playLaserLead(time, this.scale[idx] * pitchMult, 0.16);
        }
      } else if (ocStyle === 1) {
        // 512-BIT CYBER AURORA: Future Bass 側鏈抽吸寬廣和弦 + 晶瑩風鈴高音
        if (stepInBar === 0 || stepInBar === 10) {
          this._playKick(time, 1.0, true);
          this._triggerVisualBeat(time, stepInBar === 0 ? 1.0 : 0.8, stepInBar);
        }
        if (stepInBar === 8) this._playSnare(time, 0.92, true);
        if (stepInBar === 2 || stepInBar === 6 || stepInBar === 12) {
          this._playSupersawChord(time, transposedChord, 0.15, (60 / this.bpm) * 0.95);
        }
        if (stepInBar % 2 === 0) {
          const idx = this.arpPattern[(stepInBar + 4) % 16];
          this._playCrystalPing(time, this.scale[idx] * pitchMult * 2, 0.11);
        }
        this._playHat(time, stepInBar % 2 === 1 ? 0.24 : 0.12, stepInBar === 14);
      } else if (ocStyle === 2) {
        // 1024-BIT QUANTUM VOID: Hardstyle 反拍重低音 + 量子高速跳音
        if (stepInBar % 4 === 0) {
          this._playKick(time, 1.05, true);
          this._triggerVisualBeat(time, 0.95, stepInBar);
        }
        if (stepInBar % 4 === 2) {
          this._playAcid303Bass(time, rootFreq * 1.5, true);
        }
        if (stepInBar === 4 || stepInBar === 12) this._playSnare(time, 0.88, true);
        const qIdx = (step * 3 + barIndex) % this.scale.length;
        this._playFmBell(time, this.scale[qIdx] * pitchMult * (stepInBar % 4 === 0 ? 2 : 1), 0.14);
        this._playHat(time, 0.26, stepInBar % 4 === 2);
      } else if (ocStyle === 3) {
        // 2048-BIT PRISM MATRIX: 炫彩交響八度鐘琴 + 雙倍速碎鼓
        if (stepInBar % 4 === 0) {
          this._playKick(time, 0.98, true);
          this._triggerVisualBeat(time, stepInBar === 0 ? 1.0 : 0.84, stepInBar);
        }
        if (stepInBar === 0 || stepInBar === 8) {
          this._playCelestialChoir(time, transposedChord, (60 / this.bpm) * 1.9);
        }
        if (stepInBar === 4 || stepInBar === 12) this._playSnare(time, 0.82, true);
        this._playHat(time, stepInBar % 2 === 0 ? 0.22 : 0.3, stepInBar === 14);
        const leadIdx = this.epicLeadPattern[(stepInBar + barIndex * 2) % 16];
        if (leadIdx >= 0) {
          this._playFmBell(time, this.scale[leadIdx] * pitchMult * 2, 0.17);
          this._playHyperLead(time, this.scale[leadIdx] * pitchMult, 0.15);
        }
      } else {
        // 4096-BIT+ OMEGA ASCENSION: 史詩 Uplifting Trance 昇華音牆
        if (stepInBar % 4 === 0) {
          this._playKick(time, 1.05, true);
          this._triggerVisualBeat(time, 1.0, stepInBar);
        }
        if (stepInBar === 0) {
          this._playCelestialChoir(time, transposedChord, (60 / this.bpm) * 3.9);
          this._playSupersawChord(time, transposedChord, 0.12, (60 / this.bpm) * 1.8);
        }
        this._playPsyBass(time, rootFreq * (stepInBar % 2 === 1 ? 2 : 1));
        if (stepInBar === 4 || stepInBar === 12) this._playSnare(time, 0.9, true);
        this._playHat(time, 0.28, stepInBar % 4 === 2);
        const trIdx = this.arpPattern[(stepInBar * 2) % 16];
        this._playHyperLead(time, this.scale[Math.min(this.scale.length - 1, trIdx + 2)] * pitchMult, 0.18);
      }

      if (step === 0) this._playCrash(time, 0.19);
      if (step >= 60) this._playSnare(time, 0.38 + (step - 60) * 0.1, true);
      if (this.inDanger && stepInBar % 8 === 0) this._playDangerPing(time);
      return;
    }

    // ========== 1. 鼓組節奏型（64-BIT 切換為 Liquid D&B 碎拍！） ==========
    if (tier === 6) {
      // Liquid Drum & Bass 切分鼓點：Kick on 0, 10; Snare on 4, 12; Ghost hats
      if (stepInBar === 0 || stepInBar === 10) {
        this._playKick(time, stepInBar === 0 ? 1.0 : 0.9, true);
        this._triggerVisualBeat(time, stepInBar === 0 ? 1.0 : 0.78, stepInBar);
      }
      if (stepInBar === 4 || stepInBar === 12) {
        this._playSnare(time, 0.85, true);
      }
      this._playHat(time, stepInBar % 2 === 0 ? 0.28 : 0.16, stepInBar === 14);
    } else {
      // 標準四四拍（1-BIT 使用原始 Beeper，高階逐步增強重低音與 Clap）
      if (stepInBar % 4 === 0) {
        if (tier === 0) {
          this._play1BitBeepKick(time, stepInBar === 0 ? 1.0 : 0.72);
        } else {
          this._playKick(time, stepInBar === 0 ? 1.0 : 0.88, tier >= 4);
        }
        this._triggerVisualBeat(time, stepInBar === 0 ? 1.0 : 0.72, stepInBar);
      }

      if (tier >= 1) {
        if (stepInBar % 2 === 1) {
          this._playHat(time, 0.2 + tier * 0.02, false);
        } else if (tier >= 5 && stepInBar % 4 === 2) {
          this._playHat(time, 0.3, true);
        }
      }

      if (tier >= 2 && (stepInBar === 4 || stepInBar === 12)) {
        this._playSnare(time, tier >= 5 ? 0.78 : 0.58, tier >= 5);
      }
    }

    // ========== 2. 專屬各關卡的低音與和弦音色引擎 ==========
    if (tier === 0) {
      // 1-BIT: 極簡單音脈衝
      if (stepInBar === 8 || (this.comboLevel >= 2 && stepInBar % 4 === 2)) {
        this._play1BitPulse(time, rootFreq * 4, 0.15);
      }
    } else if (tier === 1) {
      // 2-BIT: DMG 掌機方波低音
      if (stepInBar % 2 === 0) {
        this._playChipBass(time, rootFreq * (stepInBar === 14 ? 2 : 1), stepInBar % 4 === 2 ? 0.95 : 0.62, 'square');
      }
    } else if (tier === 2) {
      // 4-BIT: NES 三角波低音 + 復古雙音方波跳躍
      if (stepInBar % 2 === 0) {
        this._playChipBass(time, rootFreq * (stepInBar === 14 ? 2 : 1), 0.9, 'triangle');
      }
      if (stepInBar % 4 === 2 || (this.comboLevel >= 2 && stepInBar % 2 === 1)) {
        const idx = this.arpPattern[stepInBar] % 6;
        this._play1BitPulse(time, this.scale[idx], 0.12);
      }
    } else if (tier === 3) {
      // 8-BIT: FM 金屬鐘琴調頻音色 + 厚實方波貝斯
      if (stepInBar % 2 === 0) {
        this._playChipBass(time, rootFreq * (stepInBar === 14 ? 2 : 1), 0.85, 'square');
      }
      if (stepInBar % 2 === 0 || this.comboLevel >= 3) {
        const idx = this.arpPattern[stepInBar];
        this._playFmBell(time, this.scale[idx], 0.18);
      }
    } else if (tier === 4) {
      // 16-BIT: Analog Synthwave 雙失諧鋸齒貝斯 + 復古溫暖 Pad 和弦鋪底
      if (stepInBar === 0) {
        this._playAnalogPad(time, this.padChords[barIndex], 0.12, (60 / this.bpm) * 3.8);
      }
      if (stepInBar % 2 === 0 || (this.comboLevel >= 3 && stepInBar % 4 === 3)) {
        this._playDetunedSawBass(time, rootFreq * (stepInBar === 14 ? 2 : 1), stepInBar % 4 === 2 ? 0.95 : 0.65);
      }
      if (stepInBar % 2 === 1) {
        const idx = this.arpPattern[stepInBar];
        this._playPluckArp(time, this.scale[idx], 0.15, 'triangle');
      }
    } else if (tier === 5) {
      // 32-BIT: TB-303 Acid Rave 高共振濾波貝斯 + 狂熱電音琶音
      const mult = this.acidPattern[stepInBar];
      this._playAcid303Bass(time, rootFreq * mult, stepInBar % 4 === 2 || stepInBar === 14);
      if (stepInBar % 2 === 0) {
        const idx = this.arpPattern[stepInBar];
        this._playFmBell(time, this.scale[Math.min(this.scale.length - 1, idx + 1)], 0.15);
      }
    } else if (tier === 6) {
      // 64-BIT: Liquid D&B 深沉 Reese Bass + 高速清脆 Pluck 琶音
      if (stepInBar === 0 || stepInBar === 8) {
        this._playReeseBass(time, rootFreq, (60 / this.bpm) * 1.9);
      }
      const idx = this.arpPattern[stepInBar];
      this._playPluckArp(time, this.scale[Math.min(this.scale.length - 1, idx + 2)], 0.17, 'sine');
    } else if (tier >= 7) {
      // 128-BIT SINGULARITY: 天界 Shimmer 合唱 Pad + 雙失諧滾動貝斯 + 史詩原創雙八度主音
      if (stepInBar === 0) {
        this._playCelestialChoir(time, this.padChords[barIndex], (60 / this.bpm) * 3.9);
      }
      this._playDetunedSawBass(time, rootFreq * (stepInBar % 4 === 2 ? 2 : 1), 0.82);
      const leadIdx = this.epicLeadPattern[stepInBar];
      if (leadIdx >= 0) {
        this._playHyperLead(time, this.scale[leadIdx], 0.19);
      }
    }

    // ========== 3. 高分動態加料層（分數越高，過門、晶體泛音與銅鈸越豐富！） ==========
    if (this.scoreLevel >= 1 && stepInBar === 15 && barIndex % 2 === 1) {
      // 小節尾律動過門小鼓
      this._playSnare(time, 0.52, false);
    }
    if (this.scoreLevel >= 2 && (stepInBar === 6 || stepInBar === 14)) {
      // 高頻晶體泛音點綴（Shimmer）
      const shimmerIdx = (barIndex * 2 + (stepInBar === 6 ? 5 : 7)) % this.scale.length;
      this._playCrystalPing(time, this.scale[shimmerIdx] * 2, 0.085);
    }
    if (this.scoreLevel >= 3) {
      // 每 4 小節頭爆發銅鈸 + 尾段碎鼓過門
      if (step === 0) {
        this._playCrash(time, 0.16);
      }
      if (step >= 60) {
        this._playSnare(time, 0.35 + (step - 60) * 0.1, true);
      }
    }

    if (this.inDanger && stepInBar % 8 === 0) {
      this._playDangerPing(time);
    }
  }

  // ================= 各種專屬合成器發聲單元 =================

  _play1BitBeepKick(time, vel = 1) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.075);
    gain.gain.setValueAtTime(0.28 * vel, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.1);
  }

  _play1BitPulse(time, freq, vel = 0.15) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(vel, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.07);
  }

  _playKick(time, velocity = 1, punchy = false) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(punchy ? 172 : 142, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.11);
    gain.gain.setValueAtTime((punchy ? 1.0 : 0.85) * velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.21);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  _playSnare(time, velocity = 0.6, clapLayer = false) {
    if (!this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = clapLayer ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(clapLayer ? 1800 : 1150, time);
    if (clapLayer) filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32 * velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + 0.15);

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(110, time + 0.08);
    oscGain.gain.setValueAtTime(0.22 * velocity, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
    osc.connect(oscGain);
    oscGain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.1);
  }

  _playHat(time, velocity = 0.24, open = false) {
    if (!this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7200, time);

    const dur = open ? 0.11 : 0.036;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(velocity * 0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + dur + 0.01);
  }

  _playChipBass(time, freq, vel = 0.7, wave = 'square') {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(wave === 'triangle' ? 1200 : 680, time);
    filter.frequency.exponentialRampToValueAtTime(220, time + 0.11);
    gain.gain.setValueAtTime((wave === 'triangle' ? 0.32 : 0.18) * vel, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.13);
  }

  // 8-BIT 專屬：FM 調頻合成金屬鐘琴音色
  _playFmBell(time, freq, velocity = 0.18) {
    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const outGain = this.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, time);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.0, time); // 2:1 金屬明亮諧波比

    modGain.gain.setValueAtTime(freq * 1.8, time);
    modGain.gain.exponentialRampToValueAtTime(10, time + 0.16);

    outGain.gain.setValueAtTime(0.001, time);
    outGain.gain.linearRampToValueAtTime(velocity, time + 0.008);
    outGain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    outGain.connect(this.musicGain);

    carrier.start(time);
    mod.start(time);
    carrier.stop(time + 0.24);
    mod.stop(time + 0.24);
  }

  // 16-BIT 專屬：雙失諧 Analog Sawtooth 貝斯
  _playDetunedSawBass(time, freq, velocity = 0.75) {
    [-6, 6].forEach((detune) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(detune, time);

      filter.type = 'lowpass';
      filter.Q.value = 3.2;
      filter.frequency.setValueAtTime(920, time);
      filter.frequency.exponentialRampToValueAtTime(170, time + 0.12);

      gain.gain.setValueAtTime(0.14 * velocity, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + 0.14);
    });
  }

  // 16-BIT 專屬：溫暖蒸氣波和弦 Pad
  _playAnalogPad(time, chordFreqs, velocity = 0.1, duration = 1.6) {
    chordFreqs.forEach((f) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, time);
      filter.frequency.linearRampToValueAtTime(1150, time + duration * 0.5);
      filter.frequency.linearRampToValueAtTime(420, time + duration);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(velocity * 0.45, time + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
  }

  // 32-BIT 專屬：TB-303 高共振 Acid Bass
  _playAcid303Bass(time, freq, accent = false) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    if (accent) {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, time + 0.05);
    }

    filter.type = 'lowpass';
    filter.Q.value = accent ? 11.5 : 7.5;
    filter.frequency.setValueAtTime(accent ? 2600 : 1250, time);
    filter.frequency.exponentialRampToValueAtTime(190, time + 0.11);

    gain.gain.setValueAtTime(accent ? 0.25 : 0.16, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.13);
  }

  // 64-BIT 專屬：Liquid D&B 深沉雙失諧 Reese Bass
  _playReeseBass(time, freq, duration = 0.75) {
    [-14, 14].forEach((detune) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(detune, time);

      filter.type = 'lowpass';
      filter.Q.value = 2.4;
      filter.frequency.setValueAtTime(480, time);
      filter.frequency.exponentialRampToValueAtTime(180, time + duration);

      gain.gain.setValueAtTime(0.18, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    });
  }

  _playPluckArp(time, freq, velocity = 0.16, wave = 'triangle') {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4.5, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, time + 0.12);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.16);
  }

  // 128-BIT 專屬：天界 Shimmer 合唱和弦 + 雙八度主音
  _playCelestialChoir(time, chordFreqs, duration = 1.5) {
    chordFreqs.forEach((f) => {
      [f, f * 2].forEach((hz, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, time);
        osc.detune.setValueAtTime(idx === 0 ? -5 : 7, time);

        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.07 : 0.045, time + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(time);
        osc.stop(time + duration + 0.05);
      });
    });
  }

  _playHyperLead(time, freq, velocity = 0.18) {
    [freq, freq * 0.5].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, time);
      filter.frequency.exponentialRampToValueAtTime(900, time + 0.16);

      gain.gain.setValueAtTime(velocity * (idx === 0 ? 0.8 : 0.45), time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + 0.19);
    });
  }

  // ================= 突破 128-BIT 專屬超頻合成器單元 =================
  _playPsyBass(time, freq) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.Q.value = 5.5;
    filter.frequency.setValueAtTime(1650, time);
    filter.frequency.exponentialRampToValueAtTime(160, time + 0.085);
    gain.gain.setValueAtTime(0.22, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.095);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.1);
  }

  _playLaserLead(time, freq, velocity = 0.15) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 1.18, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.045);
    filter.type = 'bandpass';
    filter.Q.value = 3.0;
    filter.frequency.setValueAtTime(freq * 2.5, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.18);
  }

  _playSupersawChord(time, chordFreqs, velocity = 0.14, duration = 0.45) {
    chordFreqs.forEach((f) => {
      [-9, 9].forEach((det) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, time);
        osc.detune.setValueAtTime(det, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, time);
        filter.frequency.linearRampToValueAtTime(2800, time + duration * 0.35);
        filter.frequency.exponentialRampToValueAtTime(480, time + duration);
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(velocity * 0.32, time + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        osc.start(time);
        osc.stop(time + duration + 0.04);
      });
    });
  }

  _playCrystalPing(time, freq, velocity = 0.09) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  _playCrash(time, velocity = 0.18) {
    if (!this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(4200, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.48);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + 0.5);
  }

  // osu! 風格清脆踩拍擊打音 (Hitsound: 清脆擊鼓 + 高頻點撃)
  playOsuHit(isPerfect = true, combo = 1) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. 清脆木魚／擊點主體
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const basePitch = isPerfect ? 960 + Math.min(280, combo * 16) : 720;
    osc.frequency.setValueAtTime(basePitch, now);
    osc.frequency.exponentialRampToValueAtTime(basePitch * 0.42, now + 0.045);

    gain.gain.setValueAtTime(isPerfect ? 0.26 : 0.17, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.065);

    // 2. Perfect 專屬高頻清響 (hitclap shimmer)
    if (isPerfect && this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400, now);
      bp.Q.value = 2.0;

      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      noise.connect(bp);
      bp.connect(ng);
      ng.connect(this.sfxGain);
      noise.start(now);
      noise.stop(now + 0.05);
    }
  }

  _playDangerPing(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = this.bitTier <= 1 ? 'square' : 'sine';
    osc.frequency.setValueAtTime(880, time);
    osc.frequency.exponentialRampToValueAtTime(520, time + 0.12);
    gain.gain.setValueAtTime(0.1, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  // ================= 隨 BIT 音色同步變換的互動回饋音效 =================

  playRotate(direction) {
    this.vibrate([8]);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const base = direction > 0 ? 440 : 395;

    if (this.bitTier === 3 || this.bitTier === 7) {
      // FM / 128-BIT 旋轉帶清脆星晶泛音
      this._playFmBell(now, base * 1.5, 0.14);
      return;
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = this.bitTier <= 2 ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.42, now + 0.04);
    gain.gain.setValueAtTime(this.bitTier <= 2 ? 0.14 : 0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.056);
  }

  playLand(stackHeightRatio = 0.2) {
    this.vibrate([14]);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = this.bitTier === 0 ? 'square' : 'sine';
    const pitch = 155 + stackHeightRatio * 140;
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.07);
    gain.gain.setValueAtTime(this.bitTier === 0 ? 0.18 : 0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playClear(combo = 1, clearedCount = 3, chain = 1) {
    if (clearedCount >= 5 || chain >= 2) this.vibrate([26, 20, 48]);
    else this.vibrate([22, 16, 28]);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = this.bitTier === 0 ? 'square' : 'sine';
    sub.frequency.setValueAtTime(175, now);
    sub.frequency.exponentialRampToValueAtTime(46, now + 0.15);
    subGain.gain.setValueAtTime(this.bitTier === 0 ? 0.24 : 0.44, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.18);

    const baseIdx = Math.min(this.scale.length - 4, Math.max(0, (combo - 1) + (chain - 1)));
    const chord = [
      this.scale[baseIdx],
      this.scale[Math.min(this.scale.length - 1, baseIdx + 2)],
      this.scale[Math.min(this.scale.length - 1, baseIdx + 4)]
    ];
    // 分數越高或高連擊時，追加八度高音泛音讓和弦更華麗
    if (this.scoreLevel >= 2 || combo >= 4) {
      chord.push(this.scale[baseIdx] * 2);
    }

    chord.forEach((freq, i) => {
      const t = now + i * 0.028;
      if (this.bitTier === 3 || this.bitTier >= 6 || i === 3) {
        this._playFmBell(t, freq, i === 3 ? 0.14 : 0.22);
      } else {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = this.bitTier <= 2 ? 'square' : (i === 2 ? 'sine' : 'triangle');
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.008, t + 0.24);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.bitTier <= 2 ? 0.14 : 0.23, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.36);
      }
    });

    // 高連擊里程碑追加銅鈸爆發感
    if (combo >= 5 && combo % 5 === 0) {
      this._playCrash(now, 0.2);
    }
  }

  playBitEvolve(tier, overclockLevel = 0) {
    this.vibrate(overclockLevel > 0 ? [35, 18, 45, 18, 60, 18, 95] : [30, 22, 42, 22, 70]);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const pitchBoost = overclockLevel > 0 ? Math.pow(2, ((overclockLevel * 2) % 12) / 12) : 1;
    const notes = overclockLevel > 0
      ? [349.23, 440.0, 587.33, 698.46, 880.0, 1174.66, 1567.98]
      : [293.66, 392.0, 523.25, 587.33, 783.99, 1046.5];

    if (overclockLevel > 0) {
      this._playCrash(now, 0.24);
    }

    notes.forEach((f, idx) => {
      const t = now + idx * 0.044;
      const hz = f * (1 + tier * 0.02) * pitchBoost;
      if (tier === 3 || tier >= 6 || overclockLevel > 0) {
        this._playFmBell(t, hz, 0.23);
      } else {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = tier <= 2 ? 'square' : 'sawtooth';
        osc.frequency.setValueAtTime(hz, t);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2800, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(tier <= 2 ? 0.16 : 0.22, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.36);
      }
    });
  }

  playOverdrive() {
    this.vibrate([45, 25, 95]);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.45);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.45);
    filter.Q.value = 6;

    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.54);

    [587.33, 880, 1174.66, 1396.91].forEach((f, idx) => {
      const t = now + idx * 0.04;
      this._playFmBell(t, f, 0.2);
    });
  }

  playGameOver() {
    this.vibrate([85, 45, 130]);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [349.23, 293.66, 220.0, 146.83].forEach((f, i) => {
      const t = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.bitTier <= 2 ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.85, t + 0.22);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900 - i * 160, t);

      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }
}

window.audioEngine = new AudioHapticsEngine();
