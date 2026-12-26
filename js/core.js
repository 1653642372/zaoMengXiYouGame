/* 造梦西游 V0.2 — 常量、工具与本地存储 */
(function () {
  'use strict';

  var Z = window.ZMXY = window.ZMXY || {};
  Z.VERSION = '0.2.0';
  Z.W = 1280;
  Z.H = 720;
  Z.GROUND = 622;
  Z.LEFT = 64;
  Z.RIGHT = 1216;
  Z.GRAVITY = 2600;
  Z.STEP = 1 / 60;
  Z.FONT_UI = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  Z.FONT_DISPLAY = '"Kaiti SC", "STKaiti", "KaiTi", "FangSong", "Songti SC", "Noto Serif CJK SC", serif';
  Z.FONT_SERIF = '"Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", serif';
  /* PERF-04：画质档位；粒子系数只影响视觉效果，不影响伤害/判定。 */
  Z.QUALITY = {
    high: { label: '高清', dprCap: 2, particleScale: 1 },
    balanced: { label: '均衡', dprCap: 1.5, particleScale: .8 },
    low: { label: '流畅', dprCap: 1, particleScale: .5 }
  };
  /* PERF-05：顿帧强度倍数（标准 / 减弱 / 关闭）；只缩放 hitstop 时长。 */
  Z.HITSTOP_SCALES = [1, 0.5, 0];

  Z.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  Z.lerp = function (a, b, t) { return a + (b - a) * t; };
  Z.invLerp = function (a, b, v) { return (v - a) / (b - a); };
  Z.damp = function (current, target, rate, dt) { return target + (current - target) * Math.exp(-rate * dt); };
  Z.rand = function (a, b) { return a + Math.random() * (b - a); };
  Z.randInt = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  Z.chance = function (p) { return Math.random() < p; };
  Z.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  Z.sign = function (v) { return v < 0 ? -1 : 1; };
  Z.easeOut = function (t) { t = Z.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  Z.easeIn = function (t) { t = Z.clamp(t, 0, 1); return t * t * t; };
  Z.easeInOut = function (t) { t = Z.clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  Z.easeOutBack = function (t) { t = Z.clamp(t, 0, 1); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  Z.approach = function (v, target, step) { return v < target ? Math.min(v + step, target) : Math.max(v - step, target); };
  Z.angleLerp = function (a, b, t) { var d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; return a + d * t; };

  Z.overlap = function (a, b) {
    return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
  };
  Z.circleRect = function (cx, cy, r, box) {
    var nx = Z.clamp(cx, box.x1, box.x2);
    var ny = Z.clamp(cy, box.y1, box.y2);
    var dx = cx - nx, dy = cy - ny;
    return dx * dx + dy * dy <= r * r;
  };
  Z.normBox = function (x1, y1, x2, y2) {
    return { x1: Math.min(x1, x2), y1: Math.min(y1, y2), x2: Math.max(x1, x2), y2: Math.max(y1, y2) };
  };
  Z.formatTime = function (seconds) {
    seconds = Math.max(0, Math.floor(seconds || 0));
    var m = Math.floor(seconds / 60), s = seconds % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  };
  Z.escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };

  Z.roundRect = function (ctx, x, y, w, h, r) {
    var rr = typeof r === 'number' ? [r, r, r, r] : r;
    var tl = Math.min(rr[0], Math.abs(w) / 2, Math.abs(h) / 2);
    var tr = Math.min(rr[1], Math.abs(w) / 2, Math.abs(h) / 2);
    var br = Math.min(rr[2], Math.abs(w) / 2, Math.abs(h) / 2);
    var bl = Math.min(rr[3], Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  };

  Z.bar = function (ctx, x, y, w, h, ratio, fill, bg) {
    ratio = Z.clamp(ratio, 0, 1);
    Z.roundRect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = bg || 'rgba(8, 12, 19, .72)';
    ctx.fill();
    if (ratio > 0) {
      ctx.save();
      Z.roundRect(ctx, x, y, w, h, h / 2);
      ctx.clip();
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w * ratio, h);
      ctx.restore();
    }
  };

  /* 本地存储只保存设置与最佳战绩；失败时降级为仅本次会话可用。 */
  Z.Storage = function Storage() {
    this.settingsKey = 'zmxy.settings.v1';
    this.recordKey = 'zmxy.records.v1';
    this.available = false;
    try {
      var probe = 'zmxy.__probe';
      window.localStorage.setItem(probe, '1');
      this.available = window.localStorage.getItem(probe) === '1';
      window.localStorage.removeItem(probe);
    } catch (err) {
      this.available = false;
    }
    var reduced = false;
    try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err2) { reduced = false; }
    this.defaultSettings = { sound: true, shake: !reduced, quality: 'balanced', hitstopScale: 1 };
    this._settings = this._loadSettings();
    this._records = this._loadRecords();
  };

  Z.Storage.prototype._read = function (key) {
    if (!this.available) return null;
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (err) { return null; }
  };
  Z.Storage.prototype._write = function (key, value) {
    if (!this.available) return false;
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (err) { return false; }
  };
  Z.Storage.prototype._loadSettings = function () {
    var raw = this._read(this.settingsKey) || {};
    return {
      sound: typeof raw.sound === 'boolean' ? raw.sound : this.defaultSettings.sound,
      shake: typeof raw.shake === 'boolean' ? raw.shake : this.defaultSettings.shake,
      quality: Z.QUALITY[raw.quality] ? raw.quality : this.defaultSettings.quality,
      hitstopScale: Z.HITSTOP_SCALES.indexOf(raw.hitstopScale) !== -1 ? raw.hitstopScale : this.defaultSettings.hitstopScale
    };
  };
  Z.Storage.prototype.getSettings = function () {
    return { sound: this._settings.sound, shake: this._settings.shake, quality: this._settings.quality, hitstopScale: this._settings.hitstopScale };
  };
  Z.Storage.prototype.updateSettings = function (patch) {
    if (patch && typeof patch.sound === 'boolean') this._settings.sound = patch.sound;
    if (patch && typeof patch.shake === 'boolean') this._settings.shake = patch.shake;
    if (patch && typeof patch.quality === 'string' && Z.QUALITY[patch.quality]) this._settings.quality = patch.quality;
    if (patch && Z.HITSTOP_SCALES.indexOf(patch.hitstopScale) !== -1) this._settings.hitstopScale = patch.hitstopScale;
    var ok = this._write(this.settingsKey, this._settings);
    return ok;
  };
  Z.Storage.prototype._loadRecords = function () {
    var raw = this._read(this.recordKey) || {};
    return {
      clears: Math.max(0, parseInt(raw.clears, 10) || 0),
      bestCombo: Math.max(0, parseInt(raw.bestCombo, 10) || 0),
      bestTime: typeof raw.bestTime === 'number' && raw.bestTime > 0 ? raw.bestTime : null,
      bestGrade: typeof raw.bestGrade === 'string' ? raw.bestGrade : ''
    };
  };
  Z.Storage.prototype.getRecords = function () {
    var r = this._records;
    return { clears: r.clears, bestCombo: r.bestCombo, bestTime: r.bestTime, bestGrade: r.bestGrade };
  };
  Z.Storage.prototype.submitWin = function (result) {
    var prev = this._records;
    var next = {
      clears: prev.clears + 1,
      bestCombo: Math.max(prev.bestCombo, result.maxCombo || 0),
      bestTime: prev.bestTime === null ? result.elapsed : Math.min(prev.bestTime, result.elapsed),
      bestGrade: prev.bestGrade || result.grade || ''
    };
    var info = {
      firstClear: prev.clears === 0,
      newCombo: (result.maxCombo || 0) > prev.bestCombo,
      newTime: prev.bestTime === null || result.elapsed < prev.bestTime,
      records: next
    };
    this._records = next;
    this._write(this.recordKey, next);
    return info;
  };
  Z.Storage.prototype.clearRecords = function () {
    this._records = { clears: 0, bestCombo: 0, bestTime: null, bestGrade: '' };
    if (this.available) {
      try { window.localStorage.removeItem(this.recordKey); } catch (err) { /* 忽略存储不可用 */ }
    }
    return this.getRecords();
  };
})();
