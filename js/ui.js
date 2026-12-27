/* 造梦西游 V0.2 — 菜单、简报、暂停、设置、结算与触屏输入绑定 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function UI(game, storage, audio) {
    this.game = game;
    this.storage = storage;
    this.audio = audio;
    this.current = null;
    this.returnTo = 'menu';
    this.settingsReturn = 'menu';
    this.guideReturn = 'menu';
    this.touchPointers = new Map();
    this.clearArmed = false;
    this.clearTimer = 0;
    this.saveOk = true;

    this.el = {};
    var ids = ['stage', 'overlay', 'pauseBtn', 'btnStart', 'btnGuide', 'btnSettings', 'btnIntroBackX', 'btnIntroBack', 'btnEnter',
      'btnGuideBackX', 'btnGuideBack', 'btnSettingsBackX', 'btnSettingsBack', 'optSound', 'optShake', 'optQuality', 'optHitstop', 'settingsSaveStatus',
      'btnClearRecord', 'menuRecord', 'btnResume', 'btnPauseRestart', 'btnPauseSettings', 'btnPauseMenu', 'pauseSummary',
      'resultRibbon', 'resultKicker', 'resultTitle', 'resultSub', 'resultSeal', 'resultStats', 'resultRecord', 'resultTip',
      'btnRetry', 'btnResultMenu', 'touchDock', 'screen-menu', 'screen-world', 'screen-intro', 'screen-guide', 'screen-settings', 'screen-pause', 'screen-result',
      'portraitStage', 'portraitCombo', 'portraitHp', 'portraitMp', 'portraitHpBar', 'portraitMpBar'];
    for (var i = 0; i < ids.length; i++) this.el[ids[i]] = document.getElementById(ids[i]);
    this.screens = {
      menu: this.el['screen-menu'], intro: this.el['screen-intro'], guide: this.el['screen-guide'],
      world: this.el['screen-world'], settings: this.el['screen-settings'], pause: this.el['screen-pause'], result: this.el['screen-result']
    };
    this.saveDot = document.querySelector('#screen-settings .save-dot');
    this.stageShell = document.getElementById('stageShell');
    this._portraitCache = {};
    this.world = new Z.WorldMap(this);
    this._bind();
    this._initTouch();
    this.refreshSettingsUI();
    this.refreshRecord();
    this.syncTouchMode();
    game.onStateChange = this._onStateChange.bind(this);
    this.showScreen('menu', null);
  }

  UI.prototype._bind = function () {
    var self = this;
    var on = function (id, fn) {
      var el = self.el[id];
      if (el) el.addEventListener('click', function (ev) { self._clickSound(); fn(ev); });
    };
    var click = function (id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); };

    on('btnStart', function () { self.audio.unlock(); self.audio.play('start'); self.openWorld(); });
    on('btnGuide', function () { self.guideReturn = 'menu'; self.showScreen('guide', 'btnGuideBack'); });
    on('btnSettings', function () { self.openSettings('menu'); });
    on('btnIntroBackX', function () { self.game.toMenu(); });
    on('btnIntroBack', function () { self.game.toMenu(); });
    on('btnEnter', function () { self.audio.unlock(); self.audio.play('start'); self.game.beginBattle(); });
    on('btnGuideBackX', function () { self.showScreen(self.guideReturn, 'btnGuide'); });
    on('btnGuideBack', function () { self.showScreen(self.guideReturn, 'btnGuide'); });
    on('btnSettingsBackX', function () { self.closeSettings(); });
    on('btnSettingsBack', function () { self.closeSettings(); });
    on('btnResume', function () { self.game.resume(); });
    on('btnPauseRestart', function () { self._releaseTouches(); self.game.restartBattle(); });
    on('btnPauseSettings', function () { self.openSettings('pause'); });
    on('btnPauseMenu', function () { self.game.toMenu(); });
    on('btnRetry', function () { self.audio.unlock(); self.audio.play('start'); self._releaseTouches(); self.game.restartBattle(); });
    on('btnResultMenu', function () { self.game.toMenu(); });
    on('pauseBtn', function () { self.game.pause(); });

    this.el.optSound.addEventListener('change', function () {
      self.saveOk = self.game.setSetting('sound', self.el.optSound.checked);
      if (self.el.optSound.checked) self.audio.unlock();
      self.refreshSettingsUI();
    });
    this.el.optShake.addEventListener('change', function () {
      self.saveOk = self.game.setSetting('shake', self.el.optShake.checked);
      self.refreshSettingsUI();
    });
    this.el.optQuality.addEventListener('change', function () {
      self.saveOk = self.game.setSetting('quality', self.el.optQuality.value);
      self.refreshSettingsUI();
    });
    this.el.optHitstop.addEventListener('change', function () {
      self.saveOk = self.game.setSetting('hitstopScale', Number(self.el.optHitstop.value));
      self.refreshSettingsUI();
    });
    this.el.btnClearRecord.addEventListener('click', function () {
      self._clickSound();
      if (!self.storage.available) return;
      if (!self.clearArmed) {
        self.clearArmed = true;
        self.el.btnClearRecord.textContent = '再次点击 · 确认清除';
        clearTimeout(self.clearTimer);
        self.clearTimer = setTimeout(function () {
          self.clearArmed = false;
          self.refreshSettingsUI();
        }, 3200);
        return;
      }
      clearTimeout(self.clearTimer);
      self.clearArmed = false;
      self.storage.resetProgress();
      self.saveOk = true;
      self.refreshRecord();
      self.refreshSettingsUI();
      self.el.btnClearRecord.textContent = '本地进度已清除';
      self.el.settingsSaveStatus.textContent = '本地进度已清除 · 设置保留';
      setTimeout(function () {
        if (self.current === 'settings') self.refreshSettingsUI();
      }, 1800);
    });

    window.addEventListener('keydown', function (e) { self._onKeyDown(e); });
    window.addEventListener('blur', function () { self._releaseTouches(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) self._releaseTouches(); });
  };

  UI.prototype._clickSound = function () {
    this.audio.unlock();
    this.audio.play('ui');
  };

  UI.prototype._onKeyDown = function (e) {
    var key = e.key;
    if (key === 'Escape') {
      if (this.current === 'world') { e.preventDefault(); if (this.world && this.world.currentId) this.world.closePanel(); else this.closeWorld(); }
      else if (this.current === 'guide') { e.preventDefault(); this.showScreen(this.guideReturn, 'btnGuide'); }
      else if (this.current === 'settings') { e.preventDefault(); this.closeSettings(); }
      else if (this.current === 'intro') { e.preventDefault(); this.game.toMenu(); }
      else if (this.current === 'pause') { e.preventDefault(); this.game.resume(); }
      else if (this.game.state === 'playing') { e.preventDefault(); this.game.pause(); }
      return;
    }
    if (key === 'p' || key === 'P') {
      if (this.game.state === 'playing') { e.preventDefault(); this.game.pause(); }
      else if (this.game.state === 'paused' && this.current === 'pause') { e.preventDefault(); this.game.resume(); }
      return;
    }
    if (key === 'Enter' && this.current === 'intro') {
      var ae = document.activeElement;
      if (!ae || ae.tagName !== 'BUTTON') { e.preventDefault(); this.el.btnEnter.click(); }
    }
  };

  UI.prototype.openSettings = function (from) {
    this.settingsReturn = from;
    this.saveOk = true;
    this.refreshSettingsUI();
    this.showScreen('settings', 'optSound');
  };

  UI.prototype.openWorld = function () {
    if (!this.world) return;
    this.world.closePanel(false);
    this.world.refresh();
    this.showScreen('world', null);
    this.world.fit();
    this.world.focusDefault();
  };

  UI.prototype.closeWorld = function () {
    if (this.world) this.world.closePanel(false);
    this.showScreen('menu', 'btnStart');
  };

  UI.prototype.closeSettings = function () {
    this.showScreen(this.settingsReturn, this.settingsReturn === 'pause' ? 'btnResume' : 'btnSettings');
  };

  UI.prototype.refreshSettingsUI = function () {
    if (!this.el.optSound) return;
    var s = this.game.settings;
    this.el.optSound.checked = !!s.sound;
    this.el.optShake.checked = !!s.shake;
    if (this.el.optQuality) this.el.optQuality.value = s.quality;
    if (this.el.optHitstop) this.el.optHitstop.value = String(s.hitstopScale);
    var locked = !!(this.storage.isProgressLocked && this.storage.isProgressLocked());
    if (this.saveDot) this.saveDot.classList.toggle('is-offline', !this.storage.available || !this.saveOk || locked);
    if (!this.storage.available) {
      this.el.settingsSaveStatus.textContent = '浏览器禁用了本地存储 · 本次改动仅在当前会话生效';
      this.el.btnClearRecord.disabled = true;
      this.el.btnClearRecord.textContent = '本地存档不可用';
    } else if (locked) {
      this.el.settingsSaveStatus.textContent = '存档版本不兼容，本次进度不保存 · 设置仍可保存，可清除本地进度后重新开始';
      this.el.btnClearRecord.disabled = false;
      if (!this.clearArmed) this.el.btnClearRecord.textContent = '清除本地进度与战绩';
    } else if (!this.saveOk) {
      this.el.settingsSaveStatus.textContent = '写入本地存档失败 · 本次改动仅在当前会话生效';
      this.el.btnClearRecord.disabled = false;
      if (!this.clearArmed) this.el.btnClearRecord.textContent = '清除本地进度与战绩';
    } else {
      this.el.settingsSaveStatus.textContent = '本地存档可用 · 改动即时保存';
      this.el.btnClearRecord.disabled = false;
      if (!this.clearArmed) this.el.btnClearRecord.textContent = '清除本地进度与战绩';
    }
  };

  UI.prototype.refreshRecord = function () {
    var r = this.storage.getRecords();
    var el = this.el.menuRecord;
    if (!el) return;
    if (r.clears <= 0) {
      el.classList.remove('is-record');
      el.lastElementChild.textContent = '尚无通关记录，落霞谷正等第一位行者。';
    } else {
      el.classList.add('is-record');
      el.lastElementChild.textContent = '已通关 ' + r.clears + ' 次 · 最高连击 ' + r.bestCombo + ' · 最快 ' + Z.formatTime(r.bestTime) + ' · 最高评价 ' + (r.bestGrade || '—');
    }
  };

  UI.prototype.syncTouchMode = function () {
    var coarse = false;
    try { coarse = window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(max-width: 760px)').matches; } catch (err) { coarse = false; }
    this.game.setTouchMode(coarse);
  };

  UI.prototype._releaseTouches = function () {
    var self = this;
    this.touchPointers.forEach(function (btn) { btn.classList.remove('is-pressed'); });
    this.touchPointers.clear();
    var buttons = this.el.touchDock ? this.el.touchDock.querySelectorAll('.touch-btn.is-pressed') : [];
    for (var i = 0; i < buttons.length; i++) buttons[i].classList.remove('is-pressed');
    if (buttons.length && this.game.input) {
      /* Input.clear 会在禁用时被调用；这里再清一次虚拟按键，避免浮层切换后卡键 */
      ['left', 'right', 'jump', 'attack', 'skill', 'dodge'].forEach(function (a) { self.game.input.setVirtual(a, false, 'release-all'); });
    }
  };

  UI.prototype._initTouch = function () {
    var self = this;
    var buttons = this.el.touchDock ? this.el.touchDock.querySelectorAll('.touch-btn[data-action]') : [];
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        var action = btn.getAttribute('data-action');
        btn.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          if (!self.game.input.enabled) return;
          self.audio.unlock();
          try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 老浏览器忽略 */ }
          self.touchPointers.set(e.pointerId, btn);
          btn.classList.add('is-pressed');
          self.game.input.setVirtual(action, true, e.pointerId);
        });
        var release = function (e) {
          if (!self.touchPointers.has(e.pointerId)) return;
          self.touchPointers.delete(e.pointerId);
          var stillSame = false;
          self.touchPointers.forEach(function (b) { if (b === btn) stillSame = true; });
          if (!stillSame) btn.classList.remove('is-pressed');
          self.game.input.setVirtual(action, false, e.pointerId);
        };
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointercancel', release);
        btn.addEventListener('lostpointercapture', release);
        btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      })(buttons[i]);
    }
  };

  UI.prototype.hideOverlay = function () {
    this.el.overlay.classList.add('is-hidden');
    if (this.stageShell) this.stageShell.classList.remove('is-modal');
    this.el.pauseBtn.hidden = false;
    this.current = 'playing';
  };

  UI.prototype.showScreen = function (name, focusId) {
    var names = Object.keys(this.screens);
    for (var i = 0; i < names.length; i++) {
      var el = this.screens[names[i]];
      if (el) el.hidden = names[i] !== name;
    }
    this.el.overlay.classList.remove('is-hidden');
    if (this.stageShell) this.stageShell.classList.add('is-modal');
    this.el.pauseBtn.hidden = true;
    this.current = name;
    this._releaseTouches();
    var active = this.screens[name];
    if (active) active.scrollTop = 0;
    if (active) {
      var cards = active.querySelectorAll('.paper-card');
      for (var c = 0; c < cards.length; c++) cards[c].scrollTop = 0;
    }
    if (focusId) {
      var target = document.getElementById(focusId);
      if (target) {
        try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
      }
    } else if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
  };

  /* 触屏竖屏专用信息板；只更新变化过的 DOM 文本，避免无谓重排。 */
  UI.prototype.tick = function () {
    if (!this.el.portraitStage || this.game.state !== 'playing') return;
    var g = this.game, c = this._portraitCache;
    var d = g.director, label = '试炼';
    if (d.phase === 'wave') label = d.waveIndex === 0 ? '第一阵 · 妖卒拦路' : d.waveIndex === 1 ? '第二阵 · 藤甲赤羽' : '第' + (d.waveIndex + 1) + '阵';
    else if (d.phase === 'intermission') label = d.waveIndex === 0 ? '第一阵已破' : '第二阵已破';
    else if (d.phase === 'boss') label = '妖王 · 赤魇';
    else if (d.phase === 'clear') label = '试炼已定';
    var stage = '落霞谷 · ' + label;
    if (c.stage !== stage) { c.stage = stage; this.el.portraitStage.textContent = stage; }
    var combo = g.combo >= 2 ? '连击 ×' + g.combo : '';
    if (c.combo !== combo) { c.combo = combo; this.el.portraitCombo.textContent = combo; }
    var hp = '气血 ' + Math.max(0, Math.ceil(g.player.hp)) + ' / ' + g.player.maxHp;
    if (c.hp !== hp) { c.hp = hp; this.el.portraitHp.textContent = hp; this.el.portraitHpBar.style.width = (100 * Z.clamp(g.player.hp / g.player.maxHp, 0, 1)).toFixed(1) + '%'; }
    var mp = '灵力 ' + Math.floor(g.player.mp) + ' / ' + g.player.maxMp;
    if (c.mp !== mp) { c.mp = mp; this.el.portraitMp.textContent = mp; this.el.portraitMpBar.style.width = (100 * Z.clamp(g.player.mp / g.player.maxMp, 0, 1)).toFixed(1) + '%'; }
  };

  UI.prototype._pauseSummary = function () {
    var g = this.game;
    var d = g.director, label = '落霞谷';
    if (d.phase === 'wave') label = d.waveIndex === 0 ? '第一阵' : d.waveIndex === 1 ? '第二阵' : '第' + (d.waveIndex + 1) + '阵';
    else if (d.phase === 'intermission') label = d.waveIndex === 0 ? '第一阵已破' : '第二阵已破';
    else if (d.phase === 'boss') label = '妖王亲临';
    else if (d.phase === 'clear') label = '试炼已定';
    this.el.pauseSummary.textContent = '落霞谷 · ' + label + ' · 已战 ' + Z.formatTime(g.battleTime) + ' · 气血 ' + Math.max(0, Math.ceil(g.player.hp)) + ' / ' + g.player.maxHp;
  };

  UI.prototype._onStateChange = function (state, result) {
    if (state === 'playing') {
      this._releaseTouches();
      this.hideOverlay();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    } else if (state === 'menu') {
      this.refreshRecord();
      this.showScreen('menu', null);
    } else if (state === 'intro') {
      this.showScreen('intro', 'btnEnter');
    } else if (state === 'paused') {
      this._pauseSummary();
      this.showScreen('pause', 'btnResume');
    } else if (state === 'victory' || state === 'defeat') {
      this._fillResult(result);
      this.showScreen('result', 'btnRetry');
    }
  };

  function stat(label, value, unit) {
    return '<div class="result-stat"><small>' + label + '</small><strong>' + Z.escapeHtml(value) + '</strong>' + (unit ? '<em>' + Z.escapeHtml(unit) + '</em>' : '') + '</div>';
  }

  UI.prototype._fillResult = function (r) {
    var win = r.win;
    this.el.resultRibbon.textContent = win ? '试炼完成' : '暂别落霞';
    this.el.resultKicker.textContent = win ? '落霞谷 · 战报' : '落霞谷 · 行者未折';
    this.el.resultTitle.textContent = win ? '妖王伏诛' : '道心未折';
    if (win) {
      var sub = r.grade === '甲' ? '赤霞散尽，古道重归清明。' : r.grade === '乙' ? '妖雾已散，山门重见天光。' : '险胜一筹，落霞谷留待再访。';
      this.el.resultSub.textContent = sub;
      this.el.resultSeal.hidden = false;
      this.el.resultSeal.className = 'grade-seal' + (r.grade === '乙' ? ' is-b' : r.grade === '丙' ? ' is-c' : '');
      this.el.resultSeal.querySelector('span').textContent = r.grade || '甲';
      this.el.resultSeal.querySelector('small').textContent = r.grade === '甲' ? '上评' : r.grade === '乙' ? '中评' : '下评';
    } else {
      this.el.resultSub.textContent = '暮色沉沉，玄猿收棍再起。山门未闭，来路仍可重踏。';
      this.el.resultSeal.hidden = true;
    }
    this.el.resultStats.innerHTML =
      stat('用时', Z.formatTime(r.elapsed)) +
      stat('最高连击', String(r.maxCombo), '击') +
      stat('击败妖物', String(r.kills), '/ 6') +
      stat('承受伤害', String(r.damageTaken), '点') +
      stat('踏云闪避', String(r.perfectDodges), '次');

    var record = this.el.resultRecord;
    if (!win) {
      record.hidden = false;
      record.textContent = r.kills >= 6
        ? '妖王已倒下，玄猿却也耗尽了最后一口气。先退身闪开余波，再补上最后一棍。'
        : '这一战止于第 ' + Math.min(6, r.kills + 1) + ' 位对手。看准红光预警，用踏云步穿过杀招，再重新入谷。';
    } else if (!this.storage.available) {
      record.hidden = false;
      record.textContent = '浏览器禁用了本地存储，本次战绩只保留在当前页面，关闭后不会写入最佳纪录。';
    } else if (r.locked) {
      record.hidden = false;
      record.textContent = '存档版本不兼容，本次进度不保存；可在设置中清除本地进度后重新开始。';
    } else if (r.saved === false) {
      record.hidden = false;
      record.textContent = '本次战绩未能写入本地存档，仅在当前会话生效；请检查浏览器存储空间后重试。';
    } else {
      var bits = [];
      if (r.firstClear) bits.push('首次通关落霞谷');
      if (r.newBestCombo) bits.push('最高连击刷新为 ' + r.maxCombo + ' 击');
      if (r.newBestTime) bits.push('最快通关刷新为 ' + Z.formatTime(r.elapsed));
      record.hidden = false;
      if (bits.length) {
        record.textContent = '新纪录 · ' + bits.join(' · ') + '。战绩已写入本地存档。';
      } else {
        var rr = r.records || this.storage.getRecords();
        record.textContent = '本地最佳 · 最高连击 ' + rr.bestCombo + ' 击 · 最快通关 ' + Z.formatTime(rr.bestTime) + ' · 已通关 ' + rr.clears + ' 次。';
      }
    }

    var tips = {
      jia: '四段连击与踏云步衔接得很漂亮。V0.3 将在此战斗基础上开放等级、装备与本地成长存档。',
      yi: '试试在妖王跪地破绽时打满四连，再用流火棍取消收招；伤害还能再高一些。',
      bing: '多看地面预警圈：亮圈成形时用踏云步穿过，别贪最后一棍。先清小妖，再围着妖王打。',
      loseWave1: '第一阵别急：按 J 连按四段，命中能回复灵力；红色扇形亮起时闪身绕到妖物背后。',
      loseWave2: '青藤力士抬拳时，地面的圆圈就是落点。跃起或踏云步穿过，再回头处理赤羽妖。',
      loseBoss: '妖王的抬刀、落点圈与焚珠都有预警。二阶段后别贪刀，三段连斩结束才是安全输出窗。'
    };
    var tip = '';
    if (win) tip = r.grade === '甲' ? tips.jia : r.grade === '乙' ? tips.yi : tips.bing;
    else if (r.waveIndex >= 2 || r.phase === 'boss' || r.phase === 'clear') tip = tips.loseBoss;
    else if (r.waveIndex === 1) tip = tips.loseWave2;
    else tip = tips.loseWave1;
    this.el.resultTip.textContent = tip;

    var strong = this.el.btnRetry.querySelector('.btn-label strong');
    var small = this.el.btnRetry.querySelector('.btn-label small');
    if (strong) strong.textContent = win ? '再战落霞谷' : '重新挑战';
    if (small) small.textContent = win ? '从第一阵重新出发，刷新最佳战绩' : '整备心神，从第一阵重新出发';
  };

  Z.UI = UI;
})();
