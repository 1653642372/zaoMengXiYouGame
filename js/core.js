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

  /* 本地存储：设置 + 进度 v2（旧战绩 v1 只读迁移）；失败时降级为仅本次会话可用。 */
  var GRADE_RANK = { '': 0, '丙': 1, '乙': 2, '甲': 3 };

  function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function hasOwn(obj, key) { return !!obj && Object.prototype.hasOwnProperty.call(obj, key); }
  function firstStageId() { return (Z.STAGES && Z.STAGES[0] && Z.STAGES[0].id) || '0-1'; }
  function validStageId(id) {
    if (typeof id !== 'string') return false;
    if (Z.STAGE_BY_ID) return hasOwn(Z.STAGE_BY_ID, id);
    return id === '0-1';
  }
  function validHeroId(id) {
    if (typeof id !== 'string') return false;
    if (Z.CONTENT_TARGETS && Z.CONTENT_TARGETS.heroes) return Z.CONTENT_TARGETS.heroes.indexOf(id) !== -1;
    return hasOwn(Z.HEROES, id);
  }
  function cloneStageRecord(r) { return { clears: r.clears, bestGrade: r.bestGrade, bestTime: r.bestTime, bestCombo: r.bestCombo }; }
  function gradeRank(g) { return GRADE_RANK[g] !== undefined ? GRADE_RANK[g] : 0; }
  function defaultProgress() {
    return { version: 2, lastHeroId: 'xuanyuan', lastStageId: firstStageId(), stages: {} };
  }
  function cleanStageRecord(raw) {
    if (!isPlainObject(raw)) return null;
    var clears = (typeof raw.clears === 'number' && isFinite(raw.clears) && raw.clears >= 0) ? Math.floor(raw.clears) : 0;
    var bestCombo = (typeof raw.bestCombo === 'number' && isFinite(raw.bestCombo) && raw.bestCombo >= 0) ? Math.floor(raw.bestCombo) : 0;
    var bestTime = (typeof raw.bestTime === 'number' && isFinite(raw.bestTime) && raw.bestTime > 0) ? raw.bestTime : null;
    var bestGrade = GRADE_RANK[raw.bestGrade] !== undefined ? raw.bestGrade : '';
    if (clears === 0 && bestCombo === 0 && bestTime === null && bestGrade === '') return null;
    return { clears: clears, bestGrade: bestGrade, bestTime: bestTime, bestCombo: bestCombo };
  }
  function cleanProgress(raw) {
    var p = defaultProgress();
    if (!isPlainObject(raw)) return p;
    if (validHeroId(raw.lastHeroId)) p.lastHeroId = raw.lastHeroId;
    if (validStageId(raw.lastStageId)) p.lastStageId = raw.lastStageId;
    if (isPlainObject(raw.stages)) {
      for (var id in raw.stages) {
        if (!Object.prototype.hasOwnProperty.call(raw.stages, id) || !validStageId(id)) continue;
        var rec = cleanStageRecord(raw.stages[id]);
        if (rec) p.stages[id] = rec;
      }
    }
    return p;
  }
  function mergeProgress(a, b) {
    var p = defaultProgress();
    if (isPlainObject(a)) {
      if (validHeroId(a.lastHeroId)) p.lastHeroId = a.lastHeroId;
      if (validStageId(a.lastStageId)) p.lastStageId = a.lastStageId;
    }
    if (isPlainObject(b)) {
      if (validHeroId(b.lastHeroId)) p.lastHeroId = b.lastHeroId;
      if (validStageId(b.lastStageId)) p.lastStageId = b.lastStageId;
    }
    var ids = {};
    var lists = [a && a.stages, b && b.stages];
    for (var n = 0; n < lists.length; n++) {
      var stages = lists[n];
      if (!isPlainObject(stages)) continue;
      for (var id in stages) {
        if (Object.prototype.hasOwnProperty.call(stages, id) && validStageId(id)) ids[id] = true;
      }
    }
    for (var id2 in ids) {
      var ra = a && a.stages ? cleanStageRecord(a.stages[id2]) : null;
      var rb = b && b.stages ? cleanStageRecord(b.stages[id2]) : null;
      if (!ra && !rb) continue;
      var rec = { clears: 0, bestGrade: '', bestTime: null, bestCombo: 0 };
      if (ra) { rec.clears = ra.clears; rec.bestGrade = ra.bestGrade; rec.bestTime = ra.bestTime; rec.bestCombo = ra.bestCombo; }
      if (rb) {
        rec.clears = Math.max(rec.clears, rb.clears);
        rec.bestCombo = Math.max(rec.bestCombo, rb.bestCombo);
        if (rb.bestTime !== null && (rec.bestTime === null || rb.bestTime < rec.bestTime)) rec.bestTime = rb.bestTime;
        if (gradeRank(rb.bestGrade) > gradeRank(rec.bestGrade)) rec.bestGrade = rb.bestGrade;
      }
      p.stages[id2] = rec;
    }
    return p;
  }

  Z.Storage = function Storage() {
    this.settingsKey = 'zmxy.settings.v1';
    this.progressKey = 'zmxy.progress.v2';
    this.backupKey = 'zmxy.progress.v2.backup';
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
    this._progressLocked = false;
    this._progress = this._loadProgress();
  };

  Z.Storage.prototype._readRaw = function (key) {
    if (!this.available) return null;
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  };
  Z.Storage.prototype._read = function (key) {
    var raw = this._readRaw(key);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (err) { return null; }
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
    return this._write(this.settingsKey, this._settings);
  };
  Z.Storage.prototype._loadRecords = function () {
    var raw = this._read(this.recordKey);
    if (!isPlainObject(raw)) raw = {};
    return {
      clears: Math.max(0, parseInt(raw.clears, 10) || 0),
      bestCombo: Math.max(0, parseInt(raw.bestCombo, 10) || 0),
      bestTime: typeof raw.bestTime === 'number' && isFinite(raw.bestTime) && raw.bestTime > 0 ? raw.bestTime : null,
      bestGrade: typeof raw.bestGrade === 'string' ? raw.bestGrade : ''
    };
  };
  Z.Storage.prototype._loadProgress = function () {
    var raw = this._readRaw(this.progressKey);
    if (raw !== null) {
      var parsed = null;
      try { parsed = JSON.parse(raw); } catch (err) { parsed = null; }
      if (isPlainObject(parsed)) {
        if (parsed.version === 2) return cleanProgress(parsed);
        if (hasOwn(parsed, 'version')) { this._progressLocked = true; return defaultProgress(); }
        /* 缺少 version：按损坏的 v2 存档逐字段清洗，保留合法部分；显式非 2 版本才锁定不覆盖。 */
        return cleanProgress(parsed);
      }
      /* JSON 解析失败/非对象：视为读不到有效 v2，继续尝试可解析的旧档迁移；否则按全新进度。 */
    }
    var p = defaultProgress();
    var legacyRaw = this._readRaw(this.recordKey);
    if (legacyRaw !== null) {
      var legacyParsed = null;
      try { legacyParsed = JSON.parse(legacyRaw); } catch (err2) { legacyParsed = null; }
      /* 旧档可解析才迁移（含 clears=0 时创建空新档）；损坏旧档不写新键、不抛错。 */
      if (isPlainObject(legacyParsed)) {
        var legacy = this._loadRecords();
        if (legacy.clears > 0) {
          var rec = cleanStageRecord(legacy);
          if (rec) p.stages['0-1'] = rec;
        }
        if (this.available) this._write(this.progressKey, p);
      }
    }
    return p;
  };
  Z.Storage.prototype.getProgress = function () {
    var p = this._progress;
    var stages = {};
    for (var id in p.stages) if (Object.prototype.hasOwnProperty.call(p.stages, id)) stages[id] = cloneStageRecord(p.stages[id]);
    return { version: 2, lastHeroId: p.lastHeroId, lastStageId: p.lastStageId, stages: stages };
  };
  Z.Storage.prototype.getStageRecord = function (stageId) {
    var r = this._progress.stages[stageId];
    return r ? cloneStageRecord(r) : null;
  };
  Z.Storage.prototype.getNextStage = function (stageId) {
    var stages = Z.STAGES || [];
    for (var i = 0; i < stages.length; i++) if (stages[i].id === stageId) return stages[i + 1] ? stages[i + 1].id : null;
    return null;
  };
  Z.Storage.prototype.isProgressLocked = function () { return !!this._progressLocked; };
  /* UI 回到上次关卡：lastStageId 合法且已解锁则用它，否则回退到第一个已解锁关。 */
  Z.Storage.prototype.getResumeStage = function () {
    var stages = Z.STAGES || [];
    if (!stages.length) return null;
    var last = this._progress.lastStageId;
    if (validStageId(last) && this.isStageUnlocked(last)) return last;
    for (var i = 0; i < stages.length; i++) if (this.isStageUnlocked(stages[i].id)) return stages[i].id;
    return stages[0].id;
  };
  Z.Storage.prototype.isStageUnlocked = function (stageId) {
    var stages = Z.STAGES || [], index = -1;
    for (var i = 0; i < stages.length; i++) if (stages[i].id === stageId) { index = i; break; }
    if (index < 0) return false;
    if (index === 0) return true;
    var prev = this._progress.stages[stages[index - 1].id];
    return !!(prev && prev.clears > 0);
  };
  Z.Storage.prototype.setLastHero = function (heroId) {
    if (!validHeroId(heroId) || this._progressLocked) return false;
    this._progress.lastHeroId = heroId;
    return this._write(this.progressKey, this._progress);
  };
  Z.Storage.prototype.setLastStage = function (stageId) {
    if (!validStageId(stageId) || this._progressLocked) return false;
    this._progress.lastStageId = stageId;
    return this._write(this.progressKey, this._progress);
  };
  Z.Storage.prototype._readProgressSnapshot = function () {
    var raw = this._readRaw(this.progressKey);
    if (raw === null) return null;
    try {
      var parsed = JSON.parse(raw);
      if (isPlainObject(parsed)) {
        if (parsed.version === 2) return cleanProgress(parsed);
        /* 另一个标签页写入了未知版本：立即锁定，避免本次写入覆盖未来数据。 */
        if (hasOwn(parsed, 'version')) { this._progressLocked = true; return null; }
        return cleanProgress(parsed);
      }
    } catch (err) { /* 损坏时用当前内存进度 */ }
    return null;
  };
  Z.Storage.prototype._lockedSubmitInfo = function (stageId) {
    return {
      firstClear: false, newBestTime: false, newBestCombo: false, newBestGrade: false,
      progress: this.getProgress(), unlockedStageId: null, unlockedChapterId: null,
      nextStageId: this.getNextStage(stageId), saved: false, locked: true
    };
  };
  Z.Storage.prototype.submitStageResult = function (stageId, result) {
    if (!validStageId(stageId) || !result || result.win === false) return null;
    if (this._progressLocked) return this._lockedSubmitInfo(stageId);
    var current = this.getProgress();
    var snapshot = this._readProgressSnapshot();
    if (this._progressLocked) return this._lockedSubmitInfo(stageId);
    var base = snapshot ? mergeProgress(snapshot, current) : current;
    var prev = base.stages[stageId] || { clears: 0, bestGrade: '', bestTime: null, bestCombo: 0 };
    var elapsed = (typeof result.elapsed === 'number' && isFinite(result.elapsed) && result.elapsed > 0) ? result.elapsed : null;
    var combo = (typeof result.maxCombo === 'number' && isFinite(result.maxCombo) && result.maxCombo > 0) ? Math.floor(result.maxCombo) : 0;
    var grade = GRADE_RANK[result.grade] !== undefined ? result.grade : '';
    var firstClear = prev.clears === 0;
    var newBestTime = elapsed !== null && (prev.bestTime === null || elapsed < prev.bestTime);
    var newBestCombo = combo > prev.bestCombo;
    var newBestGrade = gradeRank(grade) > gradeRank(prev.bestGrade);
    var nextRecord = {
      clears: prev.clears + 1,
      bestGrade: newBestGrade ? grade : prev.bestGrade,
      bestTime: newBestTime ? elapsed : prev.bestTime,
      bestCombo: newBestCombo ? combo : prev.bestCombo
    };
    var next = { version: 2, lastHeroId: base.lastHeroId, lastStageId: base.lastStageId, stages: base.stages };
    next.stages[stageId] = nextRecord;
    this._progress = next;
    var saved = this._write(this.progressKey, next);
    var nextStageId = this.getNextStage(stageId);
    var unlockedStageId = null, unlockedChapterId = null;
    if (firstClear && nextStageId && this.isStageUnlocked(nextStageId)) {
      unlockedStageId = nextStageId;
      var from = Z.STAGE_BY_ID && Z.STAGE_BY_ID[stageId];
      var to = Z.STAGE_BY_ID && Z.STAGE_BY_ID[nextStageId];
      if (from && to && from.chapterId !== to.chapterId) unlockedChapterId = to.chapterId;
    }
    return {
      firstClear: firstClear, newBestTime: newBestTime, newBestCombo: newBestCombo, newBestGrade: newBestGrade,
      progress: this.getProgress(), unlockedStageId: unlockedStageId, unlockedChapterId: unlockedChapterId,
      nextStageId: nextStageId, saved: saved, locked: false
    };
  };
  Z.Storage.prototype.resetProgress = function () {
    this._progressLocked = false;
    this._progress = defaultProgress();
    if (this.available) {
      try {
        window.localStorage.removeItem(this.progressKey);
        window.localStorage.removeItem(this.backupKey);
        window.localStorage.removeItem(this.recordKey);
      } catch (err) { /* 忽略存储不可用 */ }
    }
    return this.getProgress();
  };

  /* 旧 API 兼容适配层：指向 0-1 记录 / resetProgress。 */
  Z.Storage.prototype.getRecords = function () {
    var r = this._progress.stages['0-1'];
    return r ? cloneStageRecord(r) : { clears: 0, bestCombo: 0, bestTime: null, bestGrade: '' };
  };
  Z.Storage.prototype.submitWin = function (result) {
    var info = this.submitStageResult('0-1', result);
    if (!info) return null;
    return { firstClear: info.firstClear, newCombo: info.newBestCombo, newTime: info.newBestTime, newGrade: info.newBestGrade, records: this.getRecords(), saved: info.saved };
  };
  Z.Storage.prototype.clearRecords = function () {
    this.resetProgress();
    return this.getRecords();
  };
})();
