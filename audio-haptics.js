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
    this.bpm = 112;
    this.targetBpm = 112;
    this.currentStep = 0;
    this.nextNoteTime = 0;
    this.schedulerId = null;

    this.bitTier = 0; // 0..7
    this.comboLevel = 1;
    this.inDanger = false;

    this.onBeatCallback = null;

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

  setMusicState({ bpm, combo, danger, bitTier }) {
    if (typeof bpm === 'number') {
      this.targetBpm = Math.max(108, Math.min(174, bpm));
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
  }

  startMusic() {
    this.init();
    if (!this.ctx || this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.currentStep = 0;
    this.bpm = this.targetBpm;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.schedulerId = setInterval(() => this._scheduler(), 25);
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  pauseMusic(paused) {
    if (!this.musicGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(paused ? 0.14 : 0.56, now, 0.08);
  }

  _scheduler() {
    if (!this.ctx || !this.isPlayingMusic) return;
    const scheduleAheadTime = 0.11;
    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      this._scheduleStep(this.currentStep, this.nextNoteTime);
      this.bpm += (this.targetBpm - this.bpm) * 0.08;
      const secondsPerBeat = 60.0 / this.bpm;
      this.nextNoteTime += 0.25 * secondsPerBeat;
      this.currentStep = (this.currentStep + 1) % 64;
    }
  }

  _triggerVisualBeat(time, strength, stepInBar) {
    const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
    setTimeout(() => {
      if (this.isPlayingMusic && this.onBeatCallback) {
        this.onBeatCallback(strength, stepInBar);
      }
    }, delayMs);
  }

  _scheduleStep(step, time) {
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16);
    const rootFreq = this.bassRoots[barIndex];
    const tier = this.bitTier;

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

    chord.forEach((freq, i) => {
      const t = now + i * 0.03;
      if (this.bitTier === 3 || this.bitTier >= 6) {
        this._playFmBell(t, freq, 0.22);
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
  }

  playBitEvolve(tier) {
    this.vibrate([30, 22, 42, 22, 70]);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 392.0, 523.25, 587.33, 783.99, 1046.5];

    notes.forEach((f, idx) => {
      const t = now + idx * 0.046;
      if (tier === 3 || tier >= 6) {
        this._playFmBell(t, f * (1 + tier * 0.02), 0.22);
      } else {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = tier <= 2 ? 'square' : 'sawtooth';
        osc.frequency.setValueAtTime(f * (1 + tier * 0.02), t);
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
