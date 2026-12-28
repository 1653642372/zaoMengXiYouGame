/* 造梦西游 V1.0 — 关卡内剧情对话导演与古风对话层（STORY-01）*/
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z) throw new Error('js/dialogue.js 必须在 js/core.js 之后加载。');

  /* 动画节奏常量（与 css/game.css 中名称/立绘/面板过渡保持一致；改这里必须同步 CSS 与文档） */
  var TIMING = {
    typeMs: 28,
    nameDelayMs: 150,
    nameFadeMs: 160,
    portraitMs: 260,
    panelMs: 340,
    sceneMs: 600,
    chapterMs: 500,
    pauseCommaMs: 45,
    pauseStopMs: 75,
    pauseEllipsisMs: 75
  };
  var MOOD_MUSIC = { calm: 'story', omen: 'omen', ending: 'hope' };
  var SIDE_TO_PORTRAIT = { left: 'hero', right: 'elder' };

  function nowMs() {
    if (window.performance && typeof window.performance.now === 'function') return window.performance.now();
    return Date.now();
  }

  function Dialogue(game, audio, doc) {
    this.game = game;
    this.audio = audio;
    doc = doc || document;
    this.doc = doc;
    this.active = false;
    this.def = null;
    this.phase = null;
    this.beats = [];
    this.onFinish = null;
    this.index = -1;
    this.beat = null;
    this.kind = 'line';
    this.mood = 'calm';
    this.shot = 'calm';
    this.fx = 'none';
    this.act = '';
    this.speaker = null;
    this.chars = [];
    this.length = 0;
    this.visible = 0;
    this.typing = false;
    this.acc = 0;
    this.nextDelay = 0;
    this.lastNow = 0;
    this.skipOpen = false;
    this.elderGone = false;
    this._lastMood = null;
    this._lastSide = null;

    this.root = doc.getElementById('dialogueLayer');
    this.sceneTitleEl = doc.getElementById('dlgSceneTitle');
    this.skipBtn = doc.getElementById('dlgSkipBtn');
    this.heroEl = doc.getElementById('dlgPortraitHero');
    this.elderEl = doc.getElementById('dlgPortraitElder');
    this.panelEl = doc.getElementById('dlgPanel');
    this.nameplateEl = doc.getElementById('dlgNameplate');
    this.nameEl = doc.getElementById('dlgName');
    this.sealEl = doc.getElementById('dlgSeal');
    this.textEl = doc.getElementById('dlgText');
    this.nextEl = doc.getElementById('dlgNext');
    this.chapterEl = doc.getElementById('dlgChapter');
    this.chapterKickerEl = doc.getElementById('dlgChapterKicker');
    this.chapterTitleEl = doc.getElementById('dlgChapterTitle');
    this.chapterTextEl = doc.getElementById('dlgChapterText');
    this.confirmEl = doc.getElementById('dlgConfirm');
    this.skipStayEl = doc.getElementById('dlgSkipStay');
    this.skipConfirmEl = doc.getElementById('dlgSkipConfirm');

    this._bind();
  }

  Dialogue.TIMING = TIMING;

  Dialogue.prototype._bind = function () {
    var self = this;
    this._onRootClick = function (e) { self._handleRootClick(e); };
    this._onSkipClick = function (e) {
      e.preventDefault(); e.stopPropagation();
      if (self.audio && self.audio.unlock) self.audio.unlock();
      if (self.audio && self.audio.play) self.audio.play('storyUi');
      self._openSkipConfirm();
    };
    this._onStayClick = function (e) {
      e.preventDefault(); e.stopPropagation();
      if (self.audio && self.audio.play) self.audio.play('ui');
      self._closeSkipConfirm(false);
    };
    this._onConfirmClick = function (e) {
      e.preventDefault(); e.stopPropagation();
      if (self.audio && self.audio.play) self.audio.play('storySkip');
      self._closeSkipConfirm(true);
      self._finish(true);
    };
    this._onConfirmBackdrop = function (e) {
      e.preventDefault(); e.stopPropagation();
      if (e.target === self.confirmEl) self._closeSkipConfirm(false);
    };
    this._onKeyDown = function (e) { self._handleKeyDown(e); };

    if (this.root) this.root.addEventListener('click', this._onRootClick);
    if (this.skipBtn) this.skipBtn.addEventListener('click', this._onSkipClick);
    if (this.skipStayEl) this.skipStayEl.addEventListener('click', this._onStayClick);
    if (this.skipConfirmEl) this.skipConfirmEl.addEventListener('click', this._onConfirmClick);
    if (this.confirmEl) this.confirmEl.addEventListener('click', this._onConfirmBackdrop);
    window.addEventListener('keydown', this._onKeyDown);
  };

  Dialogue.prototype._handleRootClick = function (e) {
    if (!this.active || this.skipOpen) return;
    var t = e.target;
    if (t && t.closest && t.closest('button')) return;
    this.advance('click');
  };

  Dialogue.prototype._handleKeyDown = function (e) {
    if (!this.active) return;
    if (this.skipOpen) {
      if (e.key === 'Escape') { e.preventDefault(); this._closeSkipConfirm(false); }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.kind !== 'chapter') this._openSkipConfirm();
      return;
    }
    var t = e.target;
    var onButton = !!(t && t.closest && t.closest('button'));
    if (e.repeat) return;
    if (onButton && (e.key === 'Enter' || e.key === ' ' || e.code === 'Space')) return;
    var advanceKey = (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar' || e.code === 'Space' || e.key === 'e' || e.key === 'E' || e.code === 'KeyE' || e.key === 'ArrowDown' || e.code === 'ArrowDown');
    if (!advanceKey) return;
    e.preventDefault();
    this.advance('key');
  };

  Dialogue.prototype.start = function (request, onFinish) {
    if (!this.root || !Z.DIALOGUES) { if (onFinish) onFinish(true); return false; }
    if (this.active) this.close();
    request = request || {};
    var def = Z.DIALOGUES[request.dialogueId] || (Z.DIALOGUE_BY_STAGE && Z.DIALOGUE_BY_STAGE[request.stageId]);
    var seg = def && def.segments && def.segments[request.phase];
    if (!def || !seg || !Array.isArray(seg.beats) || !seg.beats.length) { if (onFinish) onFinish(true); return false; }

    this.def = def;
    this.phase = request.phase;
    this.beats = seg.beats;
    this.onFinish = onFinish || null;
    this.index = -1;
    this.beat = null;
    this.kind = 'line';
    this.mood = 'calm';
    this.shot = 'calm';
    this.fx = 'none';
    this.act = '';
    this.speaker = null;
    this.chars = [];
    this.length = 0;
    this.visible = 0;
    this.typing = false;
    this.acc = 0;
    this.nextDelay = 0;
    this.skipOpen = false;
    this.elderGone = false;
    this._lastMood = null;
    this._lastSide = null;
    this.lastNow = nowMs();
    this.active = true;

    this.root.hidden = false;
    this.root.classList.remove('is-open', 'is-chapter');
    this.root.classList.remove('is-entering');
    void this.root.offsetWidth;
    this.root.classList.add('is-entering');
    this.root.setAttribute('data-mood', 'calm');
    this.root.setAttribute('data-side', 'none');
    this.root.setAttribute('aria-label', (def.title || '剧情') + ' 对话');
    this.confirmEl.hidden = true;
    this.chapterEl.hidden = true;
    this.chapterEl.classList.remove('is-open');
    this.heroEl.classList.remove('is-active', 'is-leaving');
    this.elderEl.classList.remove('is-active', 'is-leaving');
    this.heroEl.setAttribute('aria-hidden', 'true');
    this.elderEl.setAttribute('aria-hidden', 'true');
    this.panelEl.classList.remove('is-complete', 'is-narration', 'is-scene');
    if (this.sceneTitleEl) this.sceneTitleEl.textContent = '';
    this.nameplateEl.classList.remove('is-in');
    this.textEl.textContent = '';

    var self = this;
    this._openRaf = window.requestAnimationFrame(function () {
      if (self.active) self.root.classList.add('is-open');
    });
    try { this.root.focus({ preventScroll: true }); } catch (err) { /* 老浏览器忽略 */ }
    this._showBeat(0, true);
    return true;
  };

  Dialogue.prototype._speakerOf = function (beat) {
    var kind = beat.kind || 'line';
    if (kind === 'scene') return { name: beat.act, seal: '幕', side: 'none', kind: 'scene', id: 'scene' };
    if (kind === 'chapter') return null;
    var sp = (this.def.speakers && this.def.speakers[beat.speaker]) || { name: beat.speaker || '旁白', seal: '言', side: 'none' };
    var side = sp.side || 'none';
    return { name: sp.name, seal: sp.seal, side: side, kind: side === 'none' ? 'narration' : 'line', id: beat.speaker };
  };

  Dialogue.prototype._setAct = function (act, force) {
    if (!act || (!force && this.act === act)) return;
    this.act = act;
    if (!this.sceneTitleEl) return;
    this.sceneTitleEl.textContent = act;
    this.sceneTitleEl.classList.remove('is-in');
    void this.sceneTitleEl.offsetWidth;
    this.sceneTitleEl.classList.add('is-in');
  };

  Dialogue.prototype._applyMood = function (beat, immediate) {
    var prevMood = this._lastMood;
    this.mood = beat.mood || (prevMood || 'calm');
    this._lastMood = this.mood;
    if (this.root) this.root.setAttribute('data-mood', this.mood);
    if (this.audio) {
      if (typeof this.audio.setMusicMode === 'function') this.audio.setMusicMode(MOOD_MUSIC[this.mood] || 'story');
      if (typeof this.audio.play === 'function') {
        if (this.mood === 'omen' && prevMood !== 'omen') this.audio.play('storyThreat');
        if (beat.fx === 'wind') this.audio.play('wind');
        if (beat.fx === 'shadows' && prevMood === 'omen') this.audio.play('shadows');
        if (beat.fx === 'elder-leave') this.audio.play('elderLeave');
        if (beat.fx === 'mountain-reveal') this.audio.play('storyReveal');
      }
    }
  };

  Dialogue.prototype._applySpeaker = function (sp, beat, immediate) {
    var wantHero = !!(sp && sp.side === 'left');
    var wantElder = !!(sp && sp.side === 'right');
    var leavingElder = beat && beat.fx === 'elder-leave';
    if (leavingElder) { wantElder = false; this.elderGone = true; }
    if (wantElder) this.elderGone = false;
    if (this.elderGone) wantElder = false;
    if (this.heroEl) {
      this.heroEl.classList.toggle('is-active', wantHero);
      this.heroEl.classList.remove('is-leaving');
      this.heroEl.setAttribute('aria-hidden', wantHero ? 'false' : 'true');
    }
    if (this.elderEl) {
      this.elderEl.classList.toggle('is-active', wantElder);
      this.elderEl.classList.toggle('is-leaving', !!leavingElder);
      this.elderEl.setAttribute('aria-hidden', wantElder ? 'false' : 'true');
    }
    if (!immediate && this.audio && typeof this.audio.play === 'function' && sp && sp.side !== 'none' && this._lastSide !== sp.id + ':' + sp.side) {
      this.audio.play('storySwitch');
    }
    this._lastSide = sp ? (sp.id + ':' + sp.side) : null;
  };

  Dialogue.prototype._showBeat = function (index, immediate) {
    var beat = this.beats[index];
    if (!beat) return;
    this.index = index;
    this.beat = beat;
    var kind = beat.kind || 'line';
    this.kind = kind;
    var sp = this._speakerOf(beat);
    this.speaker = sp;
    if (this.root) this.root.setAttribute('data-side', sp ? sp.side : 'none');
    this._applyMood(beat, immediate);

    if (kind === 'chapter') {
      this.shot = 'chapter';
      this.fx = beat.fx || 'none';
      this.chars = Array.from(String(beat.text || ''));
      this.length = this.chars.length;
      this.visible = this.length;
      this.typing = false;
      this.acc = 0;
      if (this.chapterKickerEl) this.chapterKickerEl.textContent = beat.kicker || '';
      if (this.chapterTitleEl) this.chapterTitleEl.textContent = beat.title || '';
      if (this.chapterTextEl) this.chapterTextEl.textContent = beat.text || '';
      this.panelEl.classList.remove('is-complete');
      if (this.heroEl) this.heroEl.classList.remove('is-active', 'is-leaving');
      if (this.elderEl) this.elderEl.classList.remove('is-active', 'is-leaving');
      if (this.root) this.root.classList.add('is-chapter');
      this.chapterEl.hidden = false;
      this.chapterEl.classList.remove('is-open');
      var self = this;
      window.requestAnimationFrame(function () { if (self.active && self.kind === 'chapter') self.chapterEl.classList.add('is-open'); });
      this._setCinematic(true);
      if (this.audio && typeof this.audio.play === 'function') this.audio.play('storyChapter');
      return;
    }

    this.chapterEl.hidden = true;
    this.chapterEl.classList.remove('is-open');
    if (this.root) this.root.classList.remove('is-chapter');

    if (kind === 'scene') this._setAct(beat.act, false);
    else if (!this.act) this._setAct(this.def.title || '', false);

    var defaultShot = kind === 'scene' ? 'calm' : (sp && sp.side === 'left' ? 'hero' : sp && sp.side === 'right' ? 'elder' : 'calm');
    this.shot = beat.shot || defaultShot;
    this.fx = beat.fx || 'none';

    this._applySpeaker(sp, beat, immediate);

    this.panelEl.classList.remove('is-complete', 'is-narration', 'is-scene');
    if (sp.kind === 'narration') this.panelEl.classList.add('is-narration');
    if (sp.kind === 'scene') this.panelEl.classList.add('is-scene');
    if (this.nameEl) this.nameEl.textContent = sp.name || '';
    if (this.sealEl) this.sealEl.textContent = sp.seal || '言';
    if (this.nameplateEl) {
      this.nameplateEl.classList.remove('is-in');
      void this.nameplateEl.offsetWidth;
      this.nameplateEl.classList.add('is-in');
    }

    this.chars = Array.from(String(beat.text || ''));
    this.length = this.chars.length;
    this.visible = 0;
    this.acc = 0;
    this.nextDelay = TIMING.nameDelayMs / 1000;
    this.textEl.textContent = '';
    this.typing = true;
    this._setCinematic(false);
    if (sp.kind === 'line' && this.length === 0) this._completeLine();
  };

  Dialogue.prototype._showHeroForCinematic = function () {
    /* 战前以立绘讲故事，场景保持空谷；战后与结尾才让主角站在山谷里。 */
    if (this.phase === 'before') return false;
    if (this.kind === 'chapter') return true;
    return true;
  };

  Dialogue.prototype._setCinematic = function (isChapter) {
    if (!this.game) return;
    this.game.cinematic = {
      dialogueId: this.def.id,
      phase: this.phase,
      beatIndex: this.index,
      total: this.beats.length,
      kind: this.kind,
      shot: isChapter ? 'chapter' : this.shot,
      mood: this.mood,
      fx: this.fx || 'none',
      showHero: this._showHeroForCinematic(),
      chapter: !!isChapter
    };
  };

  Dialogue.prototype._pauseAfter = function (ch) {
    if (ch === '…' || ch === '—') return TIMING.pauseEllipsisMs / 1000;
    if (ch === '，' || ch === '、' || ch === '；' || ch === '：' || ch === ',' || ch === ';' || ch === ':') return TIMING.pauseCommaMs / 1000;
    if (ch === '。' || ch === '！' || ch === '？' || ch === '!' || ch === '?') return TIMING.pauseStopMs / 1000;
    return 0;
  };

  Dialogue.prototype._delayAfter = function (ch) {
    return TIMING.typeMs / 1000 + this._pauseAfter(ch);
  };

  Dialogue.prototype._completeLine = function () {
    if (this.kind === 'chapter') return;
    this.typing = false;
    this.visible = this.length;
    this.acc = 0;
    if (this.textEl) this.textEl.textContent = this.chars.join('');
    if (this.panelEl) this.panelEl.classList.add('is-complete');
  };

  /* 主循环每帧调用；输入不依赖本函数，点击/按键可同步跳过打字或切到下一句。 */
  Dialogue.prototype.tick = function (now) {
    if (!this.active || !this.typing || this.kind === 'chapter') return;
    if (now === undefined || now === null) now = nowMs();
    if (!this.lastNow) this.lastNow = now;
    var dt = (now - this.lastNow) / 1000;
    this.lastNow = now;
    if (!isFinite(dt) || dt <= 0) return;
    if (dt > 0.12) dt = 0.12;
    this.acc += dt;
    var guard = 0;
    var changed = false;
    while (this.typing && this.acc >= this.nextDelay && guard < 80) {
      this.acc -= this.nextDelay;
      guard++;
      this.visible++;
      if (this.visible >= this.length) { this._completeLine(); break; }
      changed = true;
      this.nextDelay = this._delayAfter(this.chars[this.visible - 1]);
      if (this.visible % 6 === 0 && this.audio && typeof this.audio.play === 'function') this.audio.play('storyText');
    }
    if (changed && this.textEl) this.textEl.textContent = this.chars.slice(0, this.visible).join('');
  };

  /* 一次有效输入只做一件事：未显示完→整句；已显示完→下一句；最后一句→结束。无冷却、不等待动画。 */
  Dialogue.prototype.advance = function (source) {
    if (!this.active || this.skipOpen) return false;
    if (this.kind === 'chapter') { this._finish(false); return true; }
    if (this.typing) { this._completeLine(); return true; }
    if (this.index < this.beats.length - 1) {
      this._showBeat(this.index + 1, false);
      return true;
    }
    this._finish(false);
    return true;
  };

  Dialogue.prototype._openSkipConfirm = function () {
    if (!this.active || this.skipOpen) return;
    this.skipOpen = true;
    if (this.confirmEl) this.confirmEl.hidden = false;
    if (this.skipStayEl && this.skipStayEl.focus) {
      try { this.skipStayEl.focus({ preventScroll: true }); } catch (err) { /* 忽略 */ }
    }
  };

  Dialogue.prototype._closeSkipConfirm = function (silent) {
    if (!this.skipOpen) return;
    this.skipOpen = false;
    if (this.confirmEl) this.confirmEl.hidden = true;
    if (!silent && this.root && this.root.focus) {
      try { this.root.focus({ preventScroll: true }); } catch (err) { /* 忽略 */ }
    }
  };

  Dialogue.prototype._finish = function (skipped) {
    if (!this.active) return;
    this.active = false;
    this.typing = false;
    if (this._openRaf) { window.cancelAnimationFrame(this._openRaf); this._openRaf = 0; }
    this.skipOpen = false;
    if (this.confirmEl) this.confirmEl.hidden = true;
    var cb = this.onFinish;
    this.onFinish = null;
    if (cb) cb(!!skipped);
  };

  Dialogue.prototype.close = function () {
    if (this._openRaf) { window.cancelAnimationFrame(this._openRaf); this._openRaf = 0; }
    this.active = false;
    this.typing = false;
    this.skipOpen = false;
    this.onFinish = null;
    if (this.root) {
      this.root.hidden = true;
      this.root.classList.remove('is-open', 'is-entering', 'is-chapter');
      this.root.removeAttribute('data-mood');
    }
    if (this.chapterEl) { this.chapterEl.hidden = true; this.chapterEl.classList.remove('is-open'); }
    if (this.confirmEl) this.confirmEl.hidden = true;
    if (this.panelEl) this.panelEl.classList.remove('is-complete');
    if (this.heroEl) this.heroEl.classList.remove('is-active', 'is-leaving');
    if (this.elderEl) this.elderEl.classList.remove('is-active', 'is-leaving');
    if (this.sceneTitleEl) this.sceneTitleEl.classList.remove('is-in');
    this.def = null; this.beat = null; this.beats = []; this.index = -1; this.phase = null; this.speaker = null;
    if (this.game) this.game.cinematic = null;
  };

  Dialogue.prototype.state = function () {
    var sp = this.speaker;
    return {
      active: !!this.active,
      phase: this.phase,
      index: this.index,
      total: this.beats.length,
      kind: this.kind,
      typing: !!this.typing,
      revealed: this.visible,
      length: this.length,
      text: this.kind === 'chapter' ? '' : this.chars.join(''),
      speaker: sp ? sp.name : '',
      seal: sp ? sp.seal : '',
      speakerId: sp ? sp.id : '',
      side: sp ? sp.side : 'none',
      act: this.act,
      shot: this.kind === 'chapter' ? 'chapter' : this.shot,
      mood: this.mood,
      fx: this.fx,
      skipOpen: !!this.skipOpen,
      chapter: this.kind === 'chapter',
      elderGone: !!this.elderGone,
      musicMode: this.audio ? this.audio.musicMode : '',
      typingMs: TIMING.typeMs
    };
  };

  Z.Dialogue = Dialogue;
})();
