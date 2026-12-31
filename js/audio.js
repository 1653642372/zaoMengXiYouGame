/* 造梦西游 V0.2 — 无外部资源的 Web Audio 国风音效与配乐 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function SoundSystem(enabled) {
    this.enabled = !!enabled;
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.noiseBuffer = null;
    this.supported = true;
    this.lastAt = {};
    this.musicMode = 'menu';
    this.themeId = 'prologue';
    this.musicPaused = false;
    this.musicStep = 0;
    this.nextMusicAt = 0;
    this._musicStepDur = 0.3;
    this._scales = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33];
    this._patterns = {
      menu: {
        tempo: 66,
        melody: [5, -1, 7, -1, 8, -1, 7, 5, 6, -1, 5, -1, 3, -1, -1, -1],
        bass: [0, 0, 0, 0, 3, 3, 2, 2]
      },
      battle: {
        tempo: 92,
        melody: [5, 7, 8, 7, 5, -1, 4, 5, 7, -1, 8, 9, 8, 7, 5, -1],
        bass: [0, 0, 3, 2, 0, 0, 4, 3]
      },
      boss: {
        tempo: 116,
        melody: [8, -1, 9, 8, 7, 8, 5, -1, 8, 9, 10, 9, 8, 7, 5, 7],
        bass: [0, 0, 0, 3, 0, 0, 4, 3]
      },
      /* STORY-01：叙事（舒缓）、妖影（低沉神秘）、结尾（希望感）三种剧情配乐 */
      story: {
        tempo: 58,
        volume: 0.042,
        melody: [5, -1, 7, -1, 8, -1, 7, -1, 6, -1, 7, -1, 5, -1, 3, -1],
        bass: [0, 0, 3, 2]
      },
      omen: {
        tempo: 52,
        volume: 0.04,
        percussion: true,
        melody: [2, -1, -1, 3, 2, -1, 1, -1, 2, -1, -1, 1, 0, -1, -1, -1],
        bass: [0, 0, 1, 0]
      },
      hope: {
        tempo: 68,
        volume: 0.05,
        melody: [5, 7, 8, 9, 8, -1, 7, 8, 9, 10, 9, 8, 7, -1, 5, -1],
        bass: [0, 3, 4, 3]
      }
    };
  }

  SoundSystem.prototype.init = function () {
    if (this.ctx || !this.supported) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { this.supported = false; return; }
    try {
      var ctx = new AC();
      this.ctx = ctx;
      var master = ctx.createGain();
      master.gain.value = this.enabled ? 0.85 : 0;
      this.master = master;
      var compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.18;
      master.connect(compressor);
      compressor.connect(ctx.destination);

      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = 0.9;
      this.sfxBus.connect(master);
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0.62;
      this.musicBus.connect(master);

      var len = Math.floor(ctx.sampleRate * 1.2);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    } catch (err) {
      this.supported = false;
      this.ctx = null;
    }
  };

  SoundSystem.prototype.unlock = function () {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      try {
        var p = this.ctx.resume();
        if (p && p.catch) p.catch(function () {});
      } catch (err) { /* 自动播放策略阻止时保持静默 */ }
    }
  };

  SoundSystem.prototype.setEnabled = function (on) {
    this.enabled = !!on;
    if (this.enabled) this.unlock();
    if (this.ctx && this.master) {
      var now = this.ctx.currentTime;
      try {
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(this.enabled ? 0.85 : 0, now, 0.035);
      } catch (err) { this.master.gain.value = this.enabled ? 0.85 : 0; }
      this.nextMusicAt = 0;
    }
  };

  SoundSystem.prototype.setMusicMode = function (mode) {
    if (!this._patterns[mode]) mode = 'menu';
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.musicStep = 0;
    this.nextMusicAt = 0;
  };

  SoundSystem.prototype.setTheme = function (themeId) {
    if (this.themeId === themeId) return;
    this.themeId = themeId || 'prologue';
    this.musicStep = 0;
    this.nextMusicAt = 0;
  };

  SoundSystem.prototype._patternFor = function (mode) {
    var theme = Z.THEMES && Z.THEMES[this.themeId];
    var custom = theme && theme.music && theme.music[mode];
    if (custom && typeof custom.tempo === 'number' && Array.isArray(custom.melody) && Array.isArray(custom.bass)) return custom;
    return this._patterns[mode] || this._patterns.menu;
  };

  SoundSystem.prototype.setMusicPaused = function (paused) {
    this.musicPaused = !!paused;
    this.nextMusicAt = 0;
  };

  SoundSystem.prototype._tone = function (type, f0, f1, dur, vol, delay, bus) {
    if (!this.ctx) return;
    var ctx = this.ctx, t = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, f0), t);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.012, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(bus || this.sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  };

  SoundSystem.prototype._noise = function (dur, vol, type, f0, f1, q, delay, bus) {
    if (!this.ctx || !this.noiseBuffer) return;
    var ctx = this.ctx, t = ctx.currentTime + (delay || 0);
    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.setValueAtTime(Math.max(30, f0), t);
    if (f1 && f1 !== f0) filter.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    filter.Q.value = q || 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.015, dur * 0.18));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(bus || this.sfxBus);
    src.start(t);
    src.stop(t + dur + 0.03);
  };

  SoundSystem.prototype._pluck = function (freq, delay, dur, vol, bus) {
    if (!this.ctx) return;
    var ctx = this.ctx, t = ctx.currentTime + (delay || 0);
    var g = ctx.createGain();
    var o1 = ctx.createOscillator();
    var o2 = ctx.createOscillator();
    o1.type = 'triangle'; o1.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2.005;
    var g2 = ctx.createGain(); g2.gain.value = 0.22;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(bus || this.sfxBus);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.03); o2.stop(t + dur + 0.03);
  };

  SoundSystem.prototype.play = function (name, opts) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;
    opts = opts || {};
    var now = this.ctx.currentTime;
    var minGap = name === 'hit' ? 0.028 : name === 'swing' ? 0.04 : name === 'storyText' ? 0.045 : 0.015;
    if (this.lastAt[name] && now - this.lastAt[name] < minGap) return;
    this.lastAt[name] = now;
    try {
      switch (name) {
        case 'ui':
          this._tone('sine', 520, 680, 0.075, 0.035, 0);
          break;
        case 'start':
          this._tone('sine', 92, 62, 0.9, 0.22, 0);
          this._tone('triangle', 196, 196, 0.8, 0.06, 0.03);
          this._pluck(293.66, 0.16, 0.42, 0.085);
          this._pluck(440, 0.27, 0.5, 0.075);
          break;
        case 'swing': {
          var p = opts.stage || 1;
          if (opts.heroId === 'wukong') {
            this._noise(0.19, p >= 3 ? 0.2 : 0.14, 'bandpass', 760 + p * 120, 360 + p * 70, 0.5, 0);
            this._tone('sine', 150 + p * 18, 62, 0.16, p === 1 ? 0.15 : 0.085, 0);
            this._tone('triangle', 240 + p * 20, 110, 0.12, 0.045, 0.01);
          } else if (opts.heroId === 'bailong') {
            this._noise(0.15, p >= 3 ? 0.14 : 0.1, 'bandpass', 1050 + p * 130, 520 + p * 70, 0.62, 0);
            this._tone('triangle', 210 + p * 18, 118, 0.12, p === 1 ? 0.09 : 0.05, 0);
            this._tone('sine', 330 + p * 22, 190, 0.1, 0.03, 0.01);
          } else {
            this._noise(0.16, p >= 3 ? 0.16 : 0.11, 'bandpass', 900 + p * 140, 480 + p * 80, 0.55, 0);
            this._tone('sine', 170 + p * 16, 85, 0.12, p === 1 ? 0.12 : 0.06, 0);
          }
          break;
        }
        case 'hit': {
          var heavy = !!opts.heavy;
          this._tone('triangle', heavy ? 150 : 190, heavy ? 52 : 78, heavy ? 0.18 : 0.11, heavy ? 0.25 : 0.18, 0);
          this._noise(heavy ? 0.12 : 0.075, heavy ? 0.14 : 0.09, 'highpass', 1100, 2100, 0.55, 0);
          if (heavy) this._tone('sine', 72, 42, 0.22, 0.16, 0.015);
          if (opts.heroId === 'wukong') {
            this._tone('sine', 84, 38, heavy ? 0.26 : 0.14, heavy ? 0.22 : 0.14, 0.01);
            this._noise(heavy ? 0.13 : 0.08, heavy ? 0.12 : 0.08, 'lowpass', 620, 180, 0.7, 0);
          } else if (opts.heroId === 'bailong') {
            this._noise(heavy ? 0.13 : 0.08, heavy ? 0.11 : 0.075, 'bandpass', 1300, 700, 0.7, 0);
            this._tone('triangle', heavy ? 220 : 260, heavy ? 105 : 150, 0.12, 0.055, 0.01);
          }
          break;
        }
        case 'skill':
          if (opts.heroId === 'wukong') {
            this._tone('triangle', 180, 520, 0.34, 0.06, 0);
            this._pluck(392, 0.08, 0.28, 0.05);
            this._tone('sawtooth', 150, 62, 0.28, 0.10, 0.26);
            this._noise(0.38, 0.18, 'lowpass', 700, 140, 0.7, 0.24);
            this._tone('sine', 70, 34, 0.36, 0.2, 0.27);
          } else if (opts.heroId === 'bailong') {
            this._noise(0.32, 0.14, 'bandpass', 480, 2200, 0.62, 0);
            this._tone('triangle', 260, 520, 0.24, 0.055, 0.02);
            this._pluck(587.33, 0.10, 0.26, 0.045);
            this._noise(0.26, 0.12, 'highpass', 1500, 700, 0.7, 0.18);
          } else {
            this._noise(0.34, 0.16, 'bandpass', 760, 2900, 0.62, 0);
            this._tone('sawtooth', 140, 360, 0.3, 0.075, 0);
            this._tone('triangle', 295, 590, 0.28, 0.06, 0.06);
            this._noise(0.22, 0.1, 'highpass', 1600, 800, 0.7, 0.13);
          }
          break;
        case 'dodge':
          if (opts.heroId === 'wukong') {
            this._noise(0.22, 0.095, 'highpass', 600, 2800, 0.7, 0);
            this._tone('triangle', 620, 1120, 0.13, 0.04, 0);
            this._tone('sine', 160, 260, 0.16, 0.035, 0.02);
          } else if (opts.heroId === 'bailong') {
            this._noise(0.2, 0.085, 'highpass', 700, 3000, 0.72, 0);
            this._tone('sine', 540, 980, 0.13, 0.035, 0);
          } else {
            this._noise(0.19, 0.09, 'highpass', 520, 2500, 0.7, 0);
            this._tone('triangle', 760, 1220, 0.11, 0.035, 0);
          }
          break;
        case 'dodgePerfect':
          if (opts.heroId === 'wukong') {
            this._pluck(659.25, 0, 0.16, 0.07);
            this._pluck(987.77, 0.05, 0.2, 0.06);
            this._tone('sine', 1318.5, 1318.5, 0.14, 0.035, 0.04);
          } else if (opts.heroId === 'bailong') {
            this._pluck(783.99, 0, 0.16, 0.06);
            this._pluck(1046.5, 0.05, 0.2, 0.05);
            this._noise(0.18, 0.045, 'highpass', 1600, 3000, 0.65, 0.02);
          } else {
            this._pluck(880, 0, 0.16, 0.075);
            this._pluck(1174.66, 0.055, 0.2, 0.06);
            this._noise(0.2, 0.05, 'highpass', 1400, 2800, 0.6, 0);
          }
          break;
        case 'doushiUp':
          this._pluck(659.25, 0, 0.16, 0.06);
          this._pluck(880, 0.045, 0.2, 0.05);
          this._noise(0.08, 0.03, 'highpass', 1800, 2600, 0.7, 0);
          break;
        case 'doushiConsume':
          this._tone('triangle', 520, 190, 0.18, 0.075, 0);
          this._tone('sine', 260, 120, 0.22, 0.06, 0.02);
          this._noise(0.16, 0.055, 'highpass', 1700, 600, 0.7, 0);
          break;
        case 'longlinBreak':
          this._noise(0.24, 0.12, 'highpass', 1800, 3200, 0.6, 0);
          this._pluck(987.77, 0, 0.18, 0.07);
          this._tone('triangle', 520, 240, 0.2, 0.07, 0.02);
          break;
        case 'longlinReady':
          this._pluck(659.25, 0, 0.16, 0.055);
          this._pluck(987.77, 0.05, 0.22, 0.05);
          this._tone('sine', 1318.5, 1318.5, 0.16, 0.03, 0.06);
          break;
        case 'wetApply':
          this._noise(0.16, 0.06, 'bandpass', 700, 1400, 0.7, 0);
          this._pluck(587.33, 0, 0.14, 0.04);
          break;
        case 'jump':
          this._tone('sine', 250, 440, 0.13, 0.055, 0);
          this._noise(0.07, 0.035, 'highpass', 700, 1400, 0.6, 0);
          break;
        case 'land':
          this._tone('sine', 105, 48, 0.13, 0.14, 0);
          this._noise(0.09, 0.08, 'lowpass', 520, 150, 0.7, 0);
          break;
        case 'hurt':
          this._tone('sawtooth', 190, 65, 0.24, 0.11, 0);
          this._tone('sine', 92, 42, 0.3, 0.16, 0);
          this._noise(0.16, 0.11, 'lowpass', 1000, 180, 0.8, 0);
          break;
        case 'enemyDown':
          this._tone('triangle', 270, 85, 0.26, 0.09, 0);
          this._noise(0.22, 0.075, 'lowpass', 900, 180, 0.7, 0);
          break;
        case 'bossRoar':
          this._tone('sawtooth', 96, 46, 0.85, 0.16, 0);
          this._tone('sawtooth', 102, 50, 0.8, 0.11, 0.03);
          this._tone('square', 48, 34, 0.9, 0.07, 0);
          this._noise(0.82, 0.12, 'lowpass', 480, 110, 0.9, 0.02);
          break;
        case 'bossSlam':
          this._tone('sine', 76, 29, 0.55, 0.31, 0);
          this._noise(0.36, 0.22, 'lowpass', 560, 75, 0.7, 0);
          this._tone('triangle', 128, 48, 0.2, 0.11, 0.01);
          break;
        case 'orb':
          this._tone('triangle', 480, 170, 0.24, 0.075, 0);
          this._noise(0.14, 0.05, 'bandpass', 1100, 550, 0.8, 0);
          break;
        case 'broken':
          this._tone('triangle', 196, 196, 0.8, 0.1, 0);
          this._tone('sine', 293.66, 293.66, 0.75, 0.085, 0.02);
          this._tone('sine', 392, 392, 0.7, 0.06, 0.04);
          this._noise(0.25, 0.085, 'bandpass', 1800, 500, 0.7, 0);
          break;
        case 'phase':
          this._tone('sine', 120, 55, 0.9, 0.2, 0);
          this._tone('triangle', 233, 233, 0.7, 0.075, 0.06);
          this._noise(0.72, 0.1, 'bandpass', 420, 1450, 0.7, 0.03);
          break;
        case 'banner':
          this._tone('sine', 110, 86, 0.7, 0.11, 0);
          this._tone('sine', 330, 330, 0.9, 0.03, 0.02);
          break;
        case 'deny':
          this._tone('triangle', 150, 120, 0.09, 0.055, 0);
          this._tone('triangle', 120, 95, 0.1, 0.04, 0.09);
          break;
        case 'pickup':
          this._pluck(880, 0, 0.18, 0.065);
          this._pluck(1174.66, 0.06, 0.22, 0.055);
          break;
        case 'victory':
          [293.66, 349.23, 392, 440, 523.25, 587.33, 783.99].forEach(function (f, i) { this._pluck(f, i * 0.115, 0.65, 0.09); }, this);
          this._tone('sine', 98, 73.4, 1.4, 0.13, 0.02);
          break;
        case 'defeat':
          [293.66, 261.63, 220, 174.61].forEach(function (f, i) { this._pluck(f, i * 0.2, 0.75, 0.085); }, this);
          this._tone('sine', 82, 49, 1.1, 0.14, 0.12);
          break;
        case 'storyText':
          this._pluck(880 + (now % 3) * 18, 0, 0.05, 0.011);
          break;
        case 'storySwitch':
          this._noise(0.16, 0.035, 'bandpass', 520, 1100, 0.7, 0);
          this._pluck(392, 0.015, 0.2, 0.028);
          break;
        case 'wind':
          this._noise(1.1, 0.055, 'bandpass', 420, 860, 0.6, 0);
          this._noise(0.85, 0.032, 'lowpass', 520, 280, 0.7, 0.22);
          break;
        case 'shadows':
          this._noise(0.38, 0.07, 'bandpass', 1250, 420, 0.8, 0);
          this._tone('triangle', 220, 96, 0.28, 0.035, 0.03);
          break;
        case 'storyThreat':
          this._tone('sine', 78, 46, 1.25, 0.12, 0);
          this._tone('triangle', 116, 82, 0.95, 0.05, 0.06);
          this._noise(1.3, 0.085, 'bandpass', 300, 840, 0.62, 0.02);
          this._noise(0.9, 0.045, 'lowpass', 520, 220, 0.8, 0.32);
          break;
        case 'elderLeave':
          this._noise(0.95, 0.05, 'bandpass', 760, 360, 0.6, 0);
          [392, 349.23, 293.66].forEach(function (f, i) { this._pluck(f, i * 0.11, 0.62, 0.042); }, this);
          break;
        case 'storyReveal':
          [392, 440, 523.25, 659.25].forEach(function (f, i) { this._pluck(f, i * 0.13, 0.85, 0.05); }, this);
          this._tone('sine', 196, 196, 1.1, 0.035, 0.04);
          break;
        case 'storyChapter':
          [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { this._pluck(f, i * 0.12, 0.95, 0.075); }, this);
          this._tone('sine', 98, 98, 1.5, 0.11, 0.02);
          this._noise(0.55, 0.035, 'bandpass', 1600, 2600, 0.7, 0.08, this.musicBus);
          break;
        case 'storySkip':
          this._tone('triangle', 260, 180, 0.12, 0.035, 0);
          break;
      }
    } catch (err) { /* 音频节点异常不应影响战斗 */ }
  };

  /* 由主循环推进的小型程序化配乐；每 8 个八分音符调度一次。 */
  SoundSystem.prototype.updateMusic = function () {
    if (!this.ctx || !this.enabled || this.musicPaused || this.ctx.state !== 'running') return;
    var pat = this._patternFor(this.musicMode);
    var stepDur = 60 / pat.tempo / 2;
    this._musicStepDur = stepDur;
    var now = this.ctx.currentTime;
    if (!this.nextMusicAt || this.nextMusicAt < now - 0.2) this.nextMusicAt = now + 0.08;
    var guard = 0;
    while (this.nextMusicAt < now + 0.2 && guard < 8) {
      guard++;
      this._scheduleMusicStep(this.musicStep, this.nextMusicAt, stepDur, pat);
      this.musicStep = (this.musicStep + 1) % 16;
      this.nextMusicAt += stepDur;
    }
  };

  SoundSystem.prototype._scheduleMusicStep = function (step, time, stepDur, pat) {
    var ctx = this.ctx;
    var delay = Math.max(0, time - ctx.currentTime);
    var scale = this._scales;
    var note = pat.melody[step];
    if (note >= 0) {
      var vol = pat.volume !== undefined ? pat.volume : (this.musicMode === 'menu' ? 0.05 : 0.045);
      this._pluck(scale[note], delay, stepDur * 3.6, vol, this.musicBus);
    }
    if (step % 4 === 0) {
      var bassNote = pat.bass[Math.floor(step / 4)];
      if (bassNote !== undefined) {
        var f = scale[bassNote] / 2;
        var t = ctx.currentTime + delay;
        var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
        o.type = 'triangle'; o2.type = 'sine';
        o.frequency.value = f; o2.frequency.value = f * 2;
        lp.type = 'lowpass'; lp.frequency.value = 340;
        var mix = ctx.createGain(); mix.gain.value = 0.22;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.095, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 3.5);
        o.connect(lp); o2.connect(mix); mix.connect(lp); lp.connect(g); g.connect(this.musicBus);
        o.start(t); o2.start(t); o.stop(t + stepDur * 3.6 + 0.03); o2.stop(t + stepDur * 3.6 + 0.03);
      }
    }
    if (this.musicMode === 'omen' && step % 8 === 0) {
      var tDrone = ctx.currentTime + delay;
      var drone = ctx.createOscillator(), dg = ctx.createGain();
      drone.type = 'sine'; drone.frequency.setValueAtTime(73.42, tDrone);
      drone.frequency.linearRampToValueAtTime(69.3, tDrone + stepDur * 8);
      dg.gain.setValueAtTime(0.0001, tDrone);
      dg.gain.exponentialRampToValueAtTime(0.055, tDrone + stepDur * 1.4);
      dg.gain.exponentialRampToValueAtTime(0.0001, tDrone + stepDur * 8);
      drone.connect(dg); dg.connect(this.musicBus);
      drone.start(tDrone); drone.stop(tDrone + stepDur * 8.2);
    }
    if (this.musicMode !== 'menu' && this.musicMode !== 'story' && this.musicMode !== 'hope') {
      var hit = this.musicMode === 'boss' ? (step % 2 === 0 || step === 11) : (step % 4 === 0 || step === 6 || step === 14);
      if (hit) {
        var dv = this.musicMode === 'boss' ? (step % 4 === 0 ? 0.075 : 0.04) : (step % 4 === 0 ? 0.05 : 0.028);
        this._noise(0.1, dv, 'lowpass', 165, 65, 0.8, delay, this.musicBus);
      }
    }
  };

  Z.SoundSystem = SoundSystem;
})();
