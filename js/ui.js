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
    this.heroesReturn = 'menu';
    this.touchPointers = new Map();
    this.clearArmed = false;
    this.clearTimer = 0;
    this.saveOk = true;
    this.nextStageId = null;

    this.el = {};
    var ids = ['stage', 'overlay', 'pauseBtn', 'btnStart', 'btnHeroes', 'btnGuide', 'btnSettings', 'btnIntroBackX', 'btnIntroBack', 'btnEnter',
      'btnGuideBackX', 'btnGuideBack', 'btnSettingsBackX', 'btnSettingsBack', 'optSound', 'optShake', 'optQuality', 'optHitstop', 'settingsSaveStatus',
      'btnClearRecord', 'menuRecord', 'btnResume', 'btnPauseRestart', 'btnPauseSettings', 'btnPauseMenu', 'pauseSummary',
      'resultRibbon', 'resultKicker', 'resultTitle', 'resultSub', 'resultSeal', 'resultStats', 'resultRecord', 'resultTip',
      'btnRetry', 'btnResultMenu', 'btnNextStage', 'btnHeroesBackX', 'btnHeroesBack', 'heroCards', 'menuHeroLine',
      'touchDock', 'screen-menu', 'screen-world', 'screen-heroes', 'screen-intro', 'screen-guide', 'screen-settings', 'screen-pause', 'screen-result',
      'introKicker', 'introTitle', 'introPoem', 'introCopy', 'introObjective', 'introBoss', 'introHeroLabel', 'introHeroPerk', 'introEnterStrong', 'introEnterSmall',
      'portraitStage', 'portraitCombo', 'portraitHp', 'portraitMp', 'portraitHpBar', 'portraitMpBar'];
    for (var i = 0; i < ids.length; i++) this.el[ids[i]] = document.getElementById(ids[i]);
    this.screens = {
      menu: this.el['screen-menu'], intro: this.el['screen-intro'], guide: this.el['screen-guide'],
      world: this.el['screen-world'], heroes: this.el['screen-heroes'], settings: this.el['screen-settings'], pause: this.el['screen-pause'], result: this.el['screen-result']
    };
    this.saveDot = document.querySelector('#screen-settings .save-dot');
    this.stageShell = document.getElementById('stageShell');
    this._portraitCache = {};
    this._syncFromProgress();
    this.world = new Z.WorldMap(this);
    this._bind();
    this._initTouch();
    this.refreshSettingsUI();
    this.refreshRecord();
    this.refreshHeroUI();
    this.syncTouchMode();
    this.dialogue = new Z.Dialogue(game, audio);
    game.onStateChange = this._onStateChange.bind(this);
    this.showScreen('menu', null);
  }

  UI.prototype._syncFromProgress = function () {
    var p = this.storage.getProgress();
    if (p && p.lastHeroId && typeof this.game.setHero === 'function') this.game.setHero(p.lastHeroId);
    if (p && p.lastStageId && typeof this.game.setStage === 'function') this.game.setStage(p.lastStageId);
  };

  UI.prototype._bind = function () {
    var self = this;
    var on = function (id, fn) {
      var el = self.el[id];
      if (el) el.addEventListener('click', function (ev) { self._clickSound(); fn(ev); });
    };
    var click = function (id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); };

    on('btnStart', function () { self.audio.unlock(); self.audio.play('start'); self.openWorld(); });
    on('btnHeroes', function () { self.openHeroes('menu'); });
    on('btnGuide', function () { self.guideReturn = 'menu'; self.showScreen('guide', 'btnGuideBack'); });
    on('btnSettings', function () { self.openSettings('menu'); });
    on('btnIntroBackX', function () { self.openWorld(); });
    on('btnIntroBack', function () { self.openWorld(); });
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
    on('btnResultMenu', function () { self.openWorld(); });
    on('btnNextStage', function () { self._goNextStage(); });
    on('btnHeroesBackX', function () { self.closeHeroes(); });
    on('btnHeroesBack', function () { self.closeHeroes(); });
    on('pauseBtn', function () { self.game.pause(); });
    if (this.el.heroCards) {
      this.el.heroCards.addEventListener('click', function (ev) {
        var card = ev.target && ev.target.closest ? ev.target.closest('[data-hero]') : null;
        if (!card) return;
        self._clickSound();
        self._selectHero(card.getAttribute('data-hero'));
      });
    }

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
    if (this.game.state === 'dialogue') return;
    if (key === 'Escape') {
      if (this.current === 'world') { e.preventDefault(); if (this.world && this.world.currentId) this.world.closePanel(); else this.closeWorld(); }
      else if (this.current === 'guide') { e.preventDefault(); this.showScreen(this.guideReturn, 'btnGuide'); }
      else if (this.current === 'settings') { e.preventDefault(); this.closeSettings(); }
      else if (this.current === 'heroes') { e.preventDefault(); this.closeHeroes(); }
      else if (this.current === 'intro') { e.preventDefault(); this.openWorld(); }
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
    if (this.game.state !== 'menu') this.game.toMenu();
    this.world.closePanel(false);
    this.world.refresh();
    this.showScreen('world', null);
    this.world.fit();
    this.world.focusDefault();
  };

  UI.prototype.refreshHeroUI = function () {
    var hero = Z.HEROES && Z.HEROES[this.game.heroId];
    if (this.el.menuHeroLine && hero) this.el.menuHeroLine.textContent = '当前行者：' + (hero.name || '玄猿') + ' · ' + (hero.title || '');
  };

  UI.prototype._renderHeroes = function () {
    if (!this.el.heroCards) return;
    var esc = Z.escapeHtml;
    var ids = (Z.CONTENT_TARGETS && Z.CONTENT_TARGETS.heroes) ? Z.CONTENT_TARGETS.heroes.slice() : [];
    var keys = Object.keys(Z.HEROES || {});
    for (var k = 0; k < keys.length; k++) if (ids.indexOf(keys[k]) === -1) ids.push(keys[k]);
    var html = '';
    for (var i = 0; i < ids.length; i++) {
      var hero = Z.HEROES && Z.HEROES[ids[i]];
      if (!hero) continue;
      var selected = this.game.heroId === hero.id;
      var diff = Math.max(1, Math.min(5, hero.difficulty || 1));
      var stars = '';
      for (var d = 0; d < 5; d++) stars += d < diff ? '★' : '☆';
      var skill = hero.skill || {};
      var dodge = hero.dodge || {};
      var passive = hero.passive || {};
      var comboName = hero.comboName || (hero.attacks && hero.attacks[0] && hero.attacks[0].name) || '四段连击';
      var cd = String(Math.round((skill.cooldown === undefined ? 5 : skill.cooldown) * 10) / 10).replace(/\.0$/, '');
      var art = Z.HERO_ART && Z.HERO_ART[hero.id];
      var seal = (art && typeof art.portrait === 'function')
        ? '<canvas class="hero-card-canvas" width="84" height="84" data-hero-portrait="' + esc(hero.id) + '" aria-hidden="true"></canvas>'
        : esc((hero.name || '行').charAt(0));
      html += '<button type="button" class="hero-card' + (selected ? ' is-selected' : '') + '" data-hero="' + esc(hero.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '" aria-label="选择' + esc(hero.name) + '，' + esc(hero.role) + '">' +
        '<span class="hero-card-head"><span class="hero-card-seal" aria-hidden="true">' + seal + '</span>' +
        '<span class="hero-card-title"><strong>' + esc(hero.name) + '</strong><small>' + esc(hero.title || '') + '</small></span>' +
        '<span class="hero-card-pick">' + (selected ? '已选' : '选择') + '</span></span>' +
        '<span class="hero-card-role">' + esc(hero.role || '') + '<em>难度 ' + stars + '</em></span>' +
        '<span class="hero-card-lines">' +
        '<span><b>普攻</b>' + esc(comboName) + ' · ' + (hero.attacks ? hero.attacks.length : 4) + '段</span>' +
        '<span><b>技能</b>' + esc(skill.name || '技能') + ' · ' + esc(String(skill.cost || 0)) + '灵力 · ' + esc(cd) + '秒</span>' +
        '<span><b>闪避</b>' + esc(dodge.name || '闪避') + '</span>' +
        '<span class="hero-card-passive"><b>被动</b>' + esc(passive.name || '无') + '：' + esc(passive.text || '') + '</span>' +
        '</span></button>';
    }
    this.el.heroCards.innerHTML = html;
    this._paintHeroPortraits();
  };

  UI.prototype._paintHeroPortraits = function () {
    if (!this.el.heroCards) return;
    var list = this.el.heroCards.querySelectorAll('canvas[data-hero-portrait]');
    for (var i = 0; i < list.length; i++) {
      var canvas = list[i];
      var id = canvas.getAttribute('data-hero-portrait');
      var art = Z.HERO_ART && Z.HERO_ART[id];
      if (!art || typeof art.portrait !== 'function') continue;
      var ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2 + 4);
      ctx.scale(1.75, 1.75);
      art.portrait(ctx);
      ctx.restore();
    }
  };

  UI.prototype._focusSelectedHero = function () {
    if (!this.el.heroCards) return;
    var target = this.el.heroCards.querySelector('.hero-card[aria-pressed="true"]') || this.el.heroCards.querySelector('.hero-card');
    if (target && target.focus) { try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); } }
  };

  UI.prototype.openHeroes = function (from) {
    if (this.game.state === 'playing' || this.game.state === 'paused') return;
    this.heroesReturn = from === 'world' ? 'world' : 'menu';
    this._renderHeroes();
    this.showScreen('heroes', null);
    this._focusSelectedHero();
  };

  UI.prototype.closeHeroes = function () {
    if (this.heroesReturn === 'world' && this.world) {
      this.world.refresh();
      this.showScreen('world', null);
      this.world.fit();
      this.world.focusDefault();
    } else {
      this.refreshRecord();
      this.refreshHeroUI();
      this.showScreen('menu', 'btnHeroes');
    }
  };

  UI.prototype._selectHero = function (heroId) {
    if (this.game.state === 'playing' || this.game.state === 'paused') return;
    if (!Z.HEROES || !Object.prototype.hasOwnProperty.call(Z.HEROES, heroId)) return;
    if (!this.game.setHero(heroId)) return;
    this.storage.setLastHero(heroId);
    this._renderHeroes();
    this.refreshHeroUI();
    this._focusSelectedHero();
    if (this.world) this.world.refresh();
  };

  UI.prototype._cnNum = function (n) {
    var names = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    return names[n] || String(n);
  };

  UI.prototype._chapterLabel = function (ch) {
    var names = ['序章', '第一章', '第二章', '第三章', '第四章', '第五章'];
    if (ch && typeof ch.order === 'number' && names[ch.order]) return names[ch.order];
    if (ch && ch.id === 'prologue') return '序章';
    return (ch && (ch.subtitle || ch.name)) || '新章节';
  };

  UI.prototype._stageBoss = function (stage) {
    if (!stage || !stage.waves) return null;
    for (var i = stage.waves.length - 1; i >= 0; i--) {
      var enemies = stage.waves[i].enemies || [];
      for (var j = 0; j < enemies.length; j++) {
        var def = Z.ENEMY_DEFS && Z.ENEMY_DEFS[enemies[j].type];
        if (def && def.boss) return def;
      }
    }
    return null;
  };

  UI.prototype._stageEnemyTotal = function (stage) {
    var total = 0;
    if (!stage || !stage.waves) return 0;
    for (var i = 0; i < stage.waves.length; i++) total += (stage.waves[i].enemies || []).length;
    return total;
  };

  UI.prototype._renderIntro = function (stageId) {
    var stage = (Z.STAGE_BY_ID && Z.STAGE_BY_ID[stageId]) || (Z.STAGES && Z.STAGES[0]);
    if (!stage) return;
    var chapter = (Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[stage.chapterId]) || {};
    var meta = Z.worldChapter ? Z.worldChapter(stage.chapterId) : null;
    var chIntro = chapter.intro || {};
    var stIntro = stage.intro || {};
    var poem = stIntro.poem || chIntro.poem || '';
    var copy = stIntro.copy || chIntro.copy || '';
    var objective = stIntro.objective || chIntro.objective || '完成本关试炼';
    var hero = (Z.HEROES && Z.HEROES[this.game.heroId]) || (Z.HEROES && Z.HEROES.xuanyuan) || {};
    var boss = this._stageBoss(stage);
    var kicker = ((meta && meta.kicker) || chapter.subtitle || chapter.name || '试炼') + ' · 第' + this._cnNum(stage.index || 1) + '战';
    var set = function (id, text) { var el = document.getElementById(id); if (el) el.textContent = text; };
    set('introKicker', kicker);
    set('introTitle', stage.name || '试炼');
    set('introPoem', poem ? '“' + poem + '”' : '');
    set('introCopy', copy);
    set('introObjective', objective);
    set('introBoss', boss ? boss.name : '—');
    set('introHeroLabel', (hero.name || '玄猿') + '底牌');
    set('introHeroPerk', [hero.skill && hero.skill.name, hero.dodge && hero.dodge.name].filter(Boolean).join(' · ') || '四连棍 · 无敌闪');
    set('introEnterStrong', '迎战 · ' + (stage.name || '试炼'));
    set('introEnterSmall', '按 Enter 亦可开始');
  };

  UI.prototype._goNextStage = function () {
    var nextId = this.nextStageId || (this.game.result && this.game.result.nextStageId);
    if (!nextId || !Z.STAGE_BY_ID || !Object.prototype.hasOwnProperty.call(Z.STAGE_BY_ID, nextId)) return;
    if (!this.storage.isStageUnlocked(nextId)) return;
    if (!this.game.setStage(nextId)) return;
    this.storage.setLastStage(nextId);
    this.audio.unlock(); this.audio.play('start');
    this.game.enterIntro();
  };

  UI.prototype._renderNextStage = function (r) {
    var btn = this.el.btnNextStage;
    this.nextStageId = null;
    if (!btn) return;
    var nextId = r && r.win ? r.nextStageId : null;
    var nextStage = nextId && Z.STAGE_BY_ID ? Z.STAGE_BY_ID[nextId] : null;
    var show = !!(nextStage && this.storage.isStageUnlocked(nextId));
    if (!show) {
      btn.hidden = true;
      btn.removeAttribute('data-next-stage');
      if (this.el.btnRetry) { this.el.btnRetry.classList.add('btn-primary'); this.el.btnRetry.classList.remove('btn-ghost'); }
      return;
    }
    this.nextStageId = nextId;
    var nextCh = Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[nextStage.chapterId];
    var strong = btn.querySelector('.btn-label strong');
    var small = btn.querySelector('.btn-label small');
    var currentStage = Z.STAGE_BY_ID && Z.STAGE_BY_ID[r.stageId];
    var currentCh = (currentStage && currentStage.chapterId) || r.chapterId;
    var crossChapter = !!(r.unlockedChapterId && r.unlockedChapterId !== currentCh);
    if (strong) strong.textContent = crossChapter
      ? ('解锁' + this._chapterLabel(nextCh || { id: nextStage.chapterId }) + ' · ' + (nextCh ? nextCh.name : nextStage.name))
      : ('下一关 · ' + nextStage.name);
    if (small) small.textContent = '下一关 · ' + nextStage.id + ' ' + nextStage.name;
    btn.hidden = false;
    btn.setAttribute('data-next-stage', nextId);
    if (this.el.btnRetry) { this.el.btnRetry.classList.remove('btn-primary'); this.el.btnRetry.classList.add('btn-ghost'); }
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

  UI.prototype._closeDialogue = function () {
    if (this.dialogue) this.dialogue.close();
    if (this.stageShell) this.stageShell.classList.remove('is-dialogue');
  };

  UI.prototype.showScreen = function (name, focusId) {
    this._closeDialogue();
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
  UI.prototype.tick = function (now) {
    if (this.dialogue) this.dialogue.tick(now);
    if (!this.el.portraitStage || this.game.state !== 'playing') return;
    var g = this.game, c = this._portraitCache;
    var d = g.director, label = '试炼';
    if (d.phase === 'wave') label = d.waveIndex === 0 ? '第一阵 · 妖卒拦路' : d.waveIndex === 1 ? '第二阵 · 藤甲赤羽' : '第' + (d.waveIndex + 1) + '阵';
    else if (d.phase === 'intermission') label = d.waveIndex === 0 ? '第一阵已破' : '第二阵已破';
    else if (d.phase === 'boss') label = '妖王 · 赤魇';
    else if (d.phase === 'clear') label = '试炼已定';
    var stageDef = Z.STAGE_BY_ID && Z.STAGE_BY_ID[d.stageId];
    var stage = (stageDef ? stageDef.name : '落霞谷') + ' · ' + label;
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
    var d = g.director, stageDef = Z.STAGE_BY_ID && Z.STAGE_BY_ID[d.stageId];
    var stageName = stageDef ? stageDef.name : '落霞谷', label = '试炼';
    if (d.phase === 'wave') label = d.waveIndex === 0 ? '第一阵' : d.waveIndex === 1 ? '第二阵' : '第' + (d.waveIndex + 1) + '阵';
    else if (d.phase === 'intermission') label = d.waveIndex === 0 ? '第一阵已破' : '第二阵已破';
    else if (d.phase === 'boss') label = '妖王亲临';
    else if (d.phase === 'clear') label = '试炼已定';
    this.el.pauseSummary.textContent = stageName + ' · ' + label + ' · 已战 ' + Z.formatTime(g.battleTime) + ' · 气血 ' + Math.max(0, Math.ceil(g.player.hp)) + ' / ' + g.player.maxHp;
  };

  UI.prototype._onStateChange = function (state, result) {
    if (state === 'dialogue') {
      this._releaseTouches();
      this.el.overlay.classList.add('is-hidden');
      if (this.stageShell) this.stageShell.classList.add('is-dialogue');
      this.el.pauseBtn.hidden = true;
      this.current = 'dialogue';
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      var req = this.game.storyRequest;
      var self = this;
      if (this.dialogue && req && this.dialogue.start(req, function (skipped) { self.game.endStory(req.phase, skipped); })) return;
      if (req) this.game.endStory(req.phase, true);
      return;
    }
    this._closeDialogue();
    if (state === 'playing') {
      this._releaseTouches();
      this.hideOverlay();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    } else if (state === 'menu') {
      this.refreshRecord();
      this.refreshHeroUI();
      this.showScreen('menu', null);
    } else if (state === 'intro') {
      this._renderIntro(this.game.stageId);
      this.showScreen('intro', 'btnEnter');
    } else if (state === 'paused') {
      this._pauseSummary();
      this.showScreen('pause', 'btnResume');
    } else if (state === 'victory' || state === 'defeat') {
      this._fillResult(result);
      var focusId = (state === 'victory' && this.el.btnNextStage && !this.el.btnNextStage.hidden) ? 'btnNextStage' : 'btnRetry';
      this.showScreen('result', focusId);
    }
  };

  function stat(label, value, unit) {
    return '<div class="result-stat"><small>' + label + '</small><strong>' + Z.escapeHtml(value) + '</strong>' + (unit ? '<em>' + Z.escapeHtml(unit) + '</em>' : '') + '</div>';
  }

  UI.prototype._fillResult = function (r) {
    var win = r.win;
    var stage = (Z.STAGE_BY_ID && Z.STAGE_BY_ID[r.stageId]) || null;
    var chapterId = (stage && stage.chapterId) || r.chapterId || 'prologue';
    var chapter = (Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[chapterId]) || null;
    var hero = (Z.HEROES && Z.HEROES[r.heroId || this.game.heroId]) || (Z.HEROES && Z.HEROES.xuanyuan) || {};
    var stageName = stage ? stage.name : '落霞谷';
    var chapterName = chapter ? chapter.name : '落霞谷';
    var heroName = hero.name || '玄猿';
    var legacy = chapterId === 'prologue';
    var boss = stage ? this._stageBoss(stage) : null;
    var total = this._stageEnemyTotal(stage) || 6;
    this.el.resultRibbon.textContent = win ? '试炼完成' : (legacy ? '暂别落霞' : '暂别' + chapterName);
    this.el.resultKicker.textContent = win ? (chapterName + ' · ' + heroName + ' · 战报') : (chapterName + ' · ' + heroName + ' · 行者未折');
    this.el.resultTitle.textContent = win ? (legacy ? '妖王伏诛' : (boss ? (boss.name + '伏诛') : '试炼已定')) : '道心未折';
    if (win) {
      var sub = legacy
        ? (r.grade === '甲' ? '赤霞散尽，古道重归清明。' : r.grade === '乙' ? '妖雾已散，山门重见天光。' : '险胜一筹，落霞谷留待再访。')
        : ('问心一程已定，' + stageName + '的执念散去。');
      this.el.resultSub.textContent = sub;
      this.el.resultSeal.hidden = false;
      this.el.resultSeal.className = 'grade-seal' + (r.grade === '乙' ? ' is-b' : r.grade === '丙' ? ' is-c' : '');
      this.el.resultSeal.querySelector('span').textContent = r.grade || '甲';
      this.el.resultSeal.querySelector('small').textContent = r.grade === '甲' ? '上评' : r.grade === '乙' ? '中评' : '下评';
    } else {
      this.el.resultSub.textContent = legacy
        ? '暮色沉沉，玄猿收棍再起。山门未闭，来路仍可重踏。'
        : ('道心未折，整备心神再启' + stageName + '。');
      this.el.resultSeal.hidden = true;
    }
    this.el.resultStats.innerHTML =
      stat('用时', Z.formatTime(r.elapsed)) +
      stat('最高连击', String(r.maxCombo), '击') +
      stat('击败妖物', String(r.kills), '/ ' + total) +
      stat('承受伤害', String(r.damageTaken), '点') +
      stat('踏云闪避', String(r.perfectDodges), '次');

    var record = this.el.resultRecord;
    if (!win) {
      record.hidden = false;
      if (legacy) {
        record.textContent = r.kills >= total
          ? '妖王已倒下，玄猿却也耗尽了最后一口气。先退身闪开余波，再补上最后一棍。'
          : '这一战止于第 ' + Math.min(total, r.kills + 1) + ' 位对手。看准红光预警，用踏云步穿过杀招，再重新入谷。';
      } else {
        record.textContent = '这一战止于第 ' + Math.min(total, r.kills + 1) + ' 位对手。看清预警、留好闪避，再启' + stageName + '。';
      }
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
      if (r.firstClear) bits.push('首次通关' + stageName);
      if (r.newBestCombo) bits.push('最高连击刷新为 ' + r.maxCombo + ' 击');
      if (r.newBestTime) bits.push('最快通关刷新为 ' + Z.formatTime(r.elapsed));
      record.hidden = false;
      if (bits.length) {
        var extra = '';
        if (r.unlockedChapterId) {
          var unlockedCh = Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[r.unlockedChapterId];
          extra = ' · 解锁' + this._chapterLabel(unlockedCh || { id: r.unlockedChapterId });
        } else if (r.unlockedStageId) {
          var unlockedStage = Z.STAGE_BY_ID && Z.STAGE_BY_ID[r.unlockedStageId];
          extra = ' · 解锁' + (unlockedStage ? unlockedStage.name : r.unlockedStageId);
        }
        record.textContent = '新纪录 · ' + bits.join(' · ') + extra + '。战绩已写入本地存档。';
      } else {
        var rr = r.records || this.storage.getStageRecord(r.stageId) || { bestCombo: 0, bestTime: null, clears: 0 };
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
    if (win) {
      if (legacy) tip = r.grade === '甲' ? tips.jia : r.grade === '乙' ? tips.yi : tips.bing;
      else tip = r.grade === '甲' ? '四段连击与闪避衔接得很好，' + stageName + '的试炼已定。' : r.grade === '乙' ? '留意破绽窗口与技能取消，下一次还能更稳。' : '先看清预警再出手，保住气血就能提高评级。';
    } else if (legacy) {
      if (r.waveIndex >= 2 || r.phase === 'boss' || r.phase === 'clear') tip = tips.loseBoss;
      else if (r.waveIndex === 1) tip = tips.loseWave2;
      else tip = tips.loseWave1;
    } else {
      tip = '看清预警再出手，留好闪避；失败不会写入进度，可以再启' + stageName + '。';
    }
    this.el.resultTip.textContent = tip;

    var strong = this.el.btnRetry.querySelector('.btn-label strong');
    var small = this.el.btnRetry.querySelector('.btn-label small');
    if (strong) strong.textContent = win ? ('再战' + stageName) : '重新挑战';
    if (small) small.textContent = win
      ? (legacy ? '从第一阵重新出发，刷新最佳战绩' : '从本关起点重新出发，刷新最佳战绩')
      : (legacy ? '整备心神，从第一阵重新出发' : '整备心神，从本关起点重新出发');

    this._renderNextStage(r);
  };

  Z.UI = UI;
})();
