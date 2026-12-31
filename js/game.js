/* 造梦西游 V0.2 — 战斗流程、碰撞判定、波次编排、Boss 转阶段与结算 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function newStats() {
    return { kills: 0, hits: 0, damageDealt: 0, damageTaken: 0, maxCombo: 0, perfectDodges: 0, pickups: 0, skillsUsed: 0 };
  }

  function idleDirector() {
    return { stageId: null, chapterId: null, waveIndex: 0, phase: 'idle', waveSpawned: false, delay: 0, bossId: null, clearDelay: 0 };
  }

  function waveHasBoss(wave) {
    if (!wave || !Array.isArray(wave.enemies)) return false;
    for (var i = 0; i < wave.enemies.length; i++) {
      var def = Z.ENEMY_DEFS[wave.enemies[i].type];
      if (def && def.boss) return true;
    }
    return false;
  }

  function stageThemeId(stageId) {
    var st = Z.STAGE_BY_ID && Z.STAGE_BY_ID[stageId];
    var ch = st && Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[st.chapterId];
    return (ch && ch.themeId) || 'prologue';
  }

  function Game(opts) {
    this.input = opts.input;
    this.audio = opts.audio;
    this.storage = opts.storage;
    this.settings = this.storage.getSettings();
    this.onStateChange = null;
    this.onQualityChange = null;
    this.touchMode = false;
    this.heroId = 'xuanyuan';
    this.stageId = (Z.STAGES && Z.STAGES[0]) ? Z.STAGES[0].id : '0-1';
    this.chapterId = (Z.STAGES && Z.STAGES[0]) ? Z.STAGES[0].chapterId : 'prologue';
    this.themeId = 'prologue';

    this.fx = new Z.Effects(this);
    this.fx.setQuality((Z.QUALITY[this.settings.quality] || Z.QUALITY.balanced).particleScale);
    this.player = new Z.Player(this);
    this.state = 'menu';
    this.result = null;
    this.accumulator = 0;
    this.ambientTime = 0;
    this.worldTime = 0;
    this.battleTime = 0;
    this.nextId = 1;
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.groundZones = [];
    this.stats = newStats();
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.comboPulse = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.hurtVignette = 0;
    this.banner = { text: '', sub: '', style: 'gold', time: 0, max: 0 };
    this.hint = { text: '', time: 0, max: 0 };
    this.toastInfo = { text: '', style: 'warn', time: 0, max: 0 };
    this.director = idleDirector();
    this.storyRequest = null;
    this.cinematic = null;
    this._storySkipped = false;

    this.player.reset(350);
    this.audio.setEnabled(this.settings.sound);
    this.audio.setMusicMode('menu');
    this.input.setEnabled(false);
  }

  Game.prototype.nextEntityId = function () { return ++this.nextId; };

  Game.prototype._announce = function () {
    if (typeof this.onStateChange === 'function') this.onStateChange(this.state, this.result);
  };

  Game.prototype.setTouchMode = function (on) {
    this.touchMode = !!on;
    if (this.state === 'playing' && this.hint.time > 6.2) {
      this.hint.text = this._hintText();
    }
  };

  Game.prototype._hintText = function () {
    var hero = Z.HEROES && Z.HEROES[this.heroId];
    var skillName = (hero && hero.skill && hero.skill.name) || '流火棍';
    var dodgeName = (hero && hero.dodge && hero.dodge.name) || '踏云步';
    return this.touchMode
      ? ('点按【击】可连四段 · 【术】' + skillName + ' · 【闪】' + dodgeName + '无敌')
      : ('J 连按四段普攻 · K ' + skillName + ' · Shift ' + dodgeName + '（无敌帧）');
  };

  /* UI-01：UI 负责解锁校验与持久化；Game 只校验 stage/hero 是否存在，战斗/暂停中不可切换。 */
  Game.prototype.setStage = function (stageId) {
    if (this.state === 'playing' || this.state === 'paused' || this.state === 'dialogue') return false;
    if (!Z.STAGE_BY_ID || !Object.prototype.hasOwnProperty.call(Z.STAGE_BY_ID, stageId)) return false;
    this.stageId = stageId;
    this.themeId = stageThemeId(stageId);
    if (this.audio && this.audio.setTheme) this.audio.setTheme(this.themeId);
    return true;
  };

  Game.prototype.setHero = function (heroId) {
    if (this.state === 'playing' || this.state === 'paused' || this.state === 'dialogue') return false;
    if (!Z.HEROES || !Object.prototype.hasOwnProperty.call(Z.HEROES, heroId)) return false;
    this.heroId = heroId;
    this.player.reset(350);
    return true;
  };

  Game.prototype.setSetting = function (key, value) {
    if (key === 'quality') {
      if (!Z.QUALITY[value]) return false;
      this.settings.quality = value;
      this.fx.setQuality(Z.QUALITY[value].particleScale);
      if (typeof this.onQualityChange === 'function') this.onQualityChange(value);
      return this.storage.updateSettings(this.settings);
    }
    if (key === 'hitstopScale') {
      var hs = Number(value);
      if (Z.HITSTOP_SCALES.indexOf(hs) === -1) return false;
      var prevScale = this.settings.hitstopScale || 1;
      this.settings.hitstopScale = hs;
      /* 设置面板可在暂停中打开：若当前 hitstop 还在，按新/旧倍数即时调整。 */
      if (this.hitstop > 0) this.hitstop = hs === 0 ? 0 : this.hitstop * (hs / prevScale);
      return this.storage.updateSettings(this.settings);
    }
    if (key !== 'sound' && key !== 'shake') return false;
    this.settings[key] = !!value;
    if (key === 'sound') this.audio.setEnabled(!!value);
    return this.storage.updateSettings(this.settings);
  };

  /* PERF-05：所有命中/击杀/受击/破势的 hitstop 都经此乘上 hitstopScale。只改观感时长，不改伤害/冷却/无敌帧。 */
  Game.prototype._addHitstop = function (seconds) {
    var scale = this.settings.hitstopScale;
    if (Z.HITSTOP_SCALES.indexOf(scale) === -1) scale = 1;
    var amount = Math.max(0, seconds || 0) * scale;
    if (amount > 0) this.hitstop = Math.max(this.hitstop, amount);
  };

  Game.prototype._clearBattle = function () {
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.groundZones = [];
    this.fx.reset();
    this.nextId = 1;
    this.accumulator = 0;
    this.worldTime = 0;
    this.battleTime = 0;
    this.stats = newStats();
    this.combo = 0; this.maxCombo = 0; this.comboTimer = 0; this.comboPulse = 0;
    this.hitstop = 0; this.shake = 0; this.hurtVignette = 0;
    this.banner = { text: '', sub: '', style: 'gold', time: 0, max: 0 };
    this.hint = { text: '', time: 0, max: 0 };
    this.toastInfo = { text: '', style: 'warn', time: 0, max: 0 };
    this.director = idleDirector();
    this.result = null;
  };

  Game.prototype._resetIdleScene = function () {
    this._clearBattle();
    this.player.reset(350);
    this.audio.setMusicMode('menu');
    this.audio.setMusicPaused(false);
  };

  Game.prototype.toMenu = function () {
    this.state = 'menu';
    this.storyRequest = null;
    this.cinematic = null;
    this.input.setEnabled(false);
    this.themeId = 'prologue';
    if (this.audio && this.audio.setTheme) this.audio.setTheme('prologue');
    this._resetIdleScene();
    this._announce();
  };

  Game.prototype.enterIntro = function () {
    this.state = 'intro';
    this.storyRequest = null;
    this.cinematic = null;
    this.input.setEnabled(false);
    this.themeId = stageThemeId(this.stageId);
    if (this.audio && this.audio.setTheme) this.audio.setTheme(this.themeId);
    this.player.reset(350);
    this._clearBattle();
    this.audio.setMusicMode('menu');
    this.audio.setMusicPaused(false);
    this._announce();
  };

  Game.prototype._startBattle = function () {
    this.input.setEnabled(false);
    this._clearBattle();
    this.player.reset(250);
    this.player.face = 1;
    var stage = Z.STAGE_BY_ID[this.stageId] || (Z.STAGES && Z.STAGES[0]);
    if (!stage) throw new Error('未注册当前关卡数据：' + this.stageId);
    this.stageId = stage.id;
    this.chapterId = stage.chapterId;
    this.themeId = stageThemeId(stage.id);
    if (this.audio && this.audio.setTheme) this.audio.setTheme(this.themeId);
    this.director = {
      stageId: stage.id, chapterId: stage.chapterId, waveIndex: 0,
      phase: waveHasBoss(stage.waves[0]) ? 'boss' : 'wave',
      waveSpawned: false, delay: 0.68, bossId: null, clearDelay: 0
    };
    this.hint = {
      text: this._hintText(),
      time: 9.0, max: 9.0
    };
    this.audio.setMusicMode('battle');
    this.audio.setMusicPaused(false);
    this.input.clear();
    this.input.setEnabled(true);
  };

  Game.prototype.beginBattle = function () {
    if (this.state !== 'intro' && this.state !== 'menu' && this.state !== 'defeat' && this.state !== 'victory') return;
    if (this._beginStory('before')) return;
    this._enterBattleNow();
  };

  Game.prototype.restartBattle = function () {
    if (this.state !== 'paused' && this.state !== 'victory' && this.state !== 'defeat') return;
    if (this._beginStory('before')) return;
    this._enterBattleNow();
  };

  /* STORY-01：关卡内剧情对话的切入/切出。Game 只维护状态与演出请求，DOM/输入由 Z.Dialogue 负责。 */
  Game.prototype._storyFor = function (stageId, phase) {
    var def = Z.DIALOGUE_BY_STAGE && Z.DIALOGUE_BY_STAGE[stageId];
    var seg = def && def.segments && def.segments[phase];
    return (seg && Array.isArray(seg.beats) && seg.beats.length) ? def : null;
  };

  Game.prototype._beginStory = function (phase) {
    var stage = Z.STAGE_BY_ID && Z.STAGE_BY_ID[this.stageId];
    if (!stage) return false;
    var def = this._storyFor(stage.id, phase);
    if (!def) return false;
    this.state = 'dialogue';
    this.storyRequest = { dialogueId: def.id, stageId: stage.id, chapterId: stage.chapterId, phase: phase };
    this.input.setEnabled(false);
    this.audio.setMusicPaused(false);
    if (phase === 'before') {
      this._clearBattle();
      this._storySkipped = false;
      this.player.reset(350);
      this.player.face = 1;
      this.audio.setMusicMode('story');
    } else {
      /* 战后对话保留本局 stats/battleTime；只清掉残留弹道/掉落/横幅，避免盖住剧情场景。 */
      this.enemies = [];
      this.projectiles = [];
      this.pickups = [];
      this.banner = { text: '', sub: '', style: 'gold', time: 0, max: 0 };
      this.hint = { text: '', time: 0, max: 0 };
      this.hitstop = 0;
      this.shake = 0;
      /* 战后立绘叙事时让主角安稳站在谷中，不把战斗中的挥棍/受击姿势定格进结局。 */
      this.player.action = null;
      this.player.actionTime = 0;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.y = Z.GROUND;
      this.player.onGround = true;
      this.player.invuln = 0;
      this.player.hurtFlash = 0;
      this.player.face = 1;
      this.audio.setMusicMode('story');
    }
    this._announce();
    return true;
  };

  Game.prototype.endStory = function (phase, skipped) {
    var req = this.storyRequest;
    if (this.state !== 'dialogue' || !req || req.phase !== phase) return false;
    this.storyRequest = null;
    this.cinematic = null;
    this._storySkipped = !!skipped;
    if (phase === 'before') {
      this._enterBattleNow();
      return true;
    }
    if (phase === 'after') {
      this._settle(true);
      return true;
    }
    return false;
  };

  Game.prototype._enterBattleNow = function () {
    this.storyRequest = null;
    this.cinematic = null;
    this._storySkipped = false;
    this.state = 'playing';
    this._startBattle();
    this._announce();
  };

  Game.prototype.pause = function () {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.input.setEnabled(false);
    this.audio.setMusicPaused(true);
    this._announce();
  };

  Game.prototype.resume = function () {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.accumulator = 0;
    this.input.clear();
    this.input.setEnabled(true);
    this.audio.setMusicPaused(false);
    this._announce();
  };

  Game.prototype.toast = function (text, style) {
    this.toastInfo = { text: text, style: style || 'warn', time: 1.65, max: 1.65 };
  };

  Game.prototype.showBanner = function (text, sub, style, duration) {
    var dur = duration || 2.1;
    this.banner = { text: text, sub: sub || '', style: style || 'gold', time: dur, max: dur };
  };

  Game.prototype.showHint = function (text, duration) {
    var dur = duration || 2.6;
    this.hint = { text: text, time: dur, max: dur };
  };

  Game.prototype.update = function (dtRaw) {
    if (this.state === 'paused') return 0;
    var dt = Math.max(0, Math.min(dtRaw || 0, 0.08));
    var steps = 0;
    if (this.state === 'playing') {
      this.ambientTime += dt;
      this.accumulator += dt;
      /* PERF-04：慢帧时最多追 2 步（正常帧率仍最多 4 步），避免在一帧里把逻辑雪球越滚越大。 */
      var maxSteps = dtRaw > 0.05 ? 2 : 4;
      while (this.accumulator >= Z.STEP && steps < maxSteps && this.state === 'playing') {
        this.accumulator -= Z.STEP;
        this.step(Z.STEP);
        steps++;
      }
      if (steps >= maxSteps) this.accumulator = Math.min(this.accumulator, Z.STEP);
    } else {
      this.ambientTime += dt;
      this.player.animTime += dt;
    }
    return steps;
  };

  Game.prototype.step = function (dt) {
    if (this.state !== 'playing') return;
    this.worldTime += dt;
    this.battleTime += dt;
    this.stats.elapsed = this.battleTime;

    this.player.storeActions(this.input.consumeCombatActions());

    /* 界面提示与震屏即便在顿帧中也照常衰减。 */
    if (this.banner.time > 0) this.banner.time = Math.max(0, this.banner.time - dt);
    if (this.hint.time > 0) this.hint.time = Math.max(0, this.hint.time - dt);
    if (this.toastInfo.time > 0) this.toastInfo.time = Math.max(0, this.toastInfo.time - dt);
    this.shake = Math.max(0, this.shake - dt * 36);
    this.hurtVignette = Math.max(0, this.hurtVignette - dt * 1.5);
    this._decayFlashTimers(dt);

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      return;
    }

    if (this.combo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.comboTimer = 0;
        this.comboPulse = 0;
      }
    }
    this.comboPulse = Math.max(0, this.comboPulse - dt * 5.2);

    this.player.update(dt);
    this._updateProjectiles(dt);
    this._updatePickups(dt);

    for (var i = 0; i < this.enemies.length; i++) {
      if (this.state !== 'playing') break;
      this.enemies[i].update(dt, this);
    }
    var zoneList = [];
    for (var zi = 0; zi < this.enemies.length; zi++) {
      if (this.enemies[zi].fireZones && this.enemies[zi].fireZones.length) zoneList = zoneList.concat(this.enemies[zi].fireZones);
    }
    this.groundZones = zoneList;
    if (this.enemies.length) {
      this.enemies = this.enemies.filter(function (e) { return !e.remove; });
    }
    this._separateEnemies();
    this.fx.update(dt);
    if (this.state !== 'playing') return;
    this._updateDirector(dt);
    if (this.state !== 'playing') return;

    if (!this.player.isAlive() && this.player.deadTime >= 1.05) {
      this.finish(false);
      return;
    }
    if (this.director.phase === 'clear') {
      this.director.clearDelay -= dt;
      if (this.director.clearDelay <= 0) this.finish(true);
    }
  };

  /* PERF-02：命中/受击闪白是视觉状态，用真实步进时间在 hitstop 的提前 return 前衰减，
     避免顿帧期间 hitFlash 一直停在高位；全局只此一处递减，Enemy._tick / Player.update 不再重复递减。 */
  Game.prototype._decayFlashTimers = function (dt) {
    if (this.player.hurtFlash > 0) this.player.hurtFlash = Math.max(0, this.player.hurtFlash - dt);
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
    }
  };

  Game.prototype.findAssistTarget = function (x, y, range) {
    var best = null, bestD = range;
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (!e.isAlive() || e.invuln > 0) continue;
      var dx = Math.abs(e.x - x);
      var cy = e.y - e.h * 0.52;
      if (dx < bestD && Math.abs(cy - (y - 60)) < 170) {
        best = e; bestD = dx;
      }
    }
    return best;
  };

  Game.prototype.playerMeleeHit = function (player, def, hitIds, opts) {
    opts = opts || {};
    var reach = def.reach || 120;
    var back = def.back === undefined ? 12 : def.back;
    var x1, x2;
    if (player.face > 0) { x1 = player.x - back; x2 = player.x + reach; }
    else { x1 = player.x - reach; x2 = player.x + back; }
    var box = { x1: x1, x2: x2, y1: player.y - (def.height || 150), y2: player.y + 18 };
    var hit = {
      damage: def.damage, poise: def.poise || 0, knockX: def.knockX || 0, lift: def.lift || 0,
      hitstop: def.hitstop || 0.035, heavy: !!def.heavy, isSkill: !!opts.skill, stage: opts.stage || 0, name: def.name || '', applyStatus: def.applyStatus || ''
    };
    var hooks = player.heroHooks;
    if (hooks && typeof hooks.prepareHit === 'function') hooks.prepareHit(player, hit, def, opts);
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (!e.isAlive() || hitIds.has(e.id) || e.invuln > 0) continue;
      if (!Z.overlap(box, e.box)) continue;
      hitIds.add(e.id);
      var dir = Z.sign(e.x - player.x) || player.face;
      var res = e.takeHit(hit, dir, this);
      if (res && hooks && typeof hooks.afterHitLanded === 'function') hooks.afterHitLanded(player, hit, e, res, this);
    }
  };

  Game.prototype.onSkillStart = function (player) {
    this.stats.skillsUsed++;
    var fx = this.fx;
    fx.addRing({ x: player.x + player.face * 12, y: player.y - 76, r0: 8, r1: 106, life: 0.26, color: '#ffc372', width: 5, aspect: 0.72, fill: false, add: true });
    fx.burst(player.x + player.face * 18, player.y - 70, { count: 16, colors: ['#fff0c2', '#ffb05e', '#ef5e3f'], speed: 330, minSpeed: 50, angle: player.face > 0 ? 0 : Math.PI, spread: 1.4, life: [0.25, 0.52], size: 6, gravity: -30, drag: 2, shape: 'ember', glow: true });
    this.audio.play('skill', { heroId: player.heroId });
  };

  Game.prototype.registerHit = function (enemy, dmg, hit, meta) {
    this.stats.damageDealt += dmg;
    this.stats.hits++;
    this.combo++;
    this.comboTimer = 2.35;
    this.comboPulse = 1;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    if (this.combo > this.stats.maxCombo) this.stats.maxCombo = this.combo;
    this.player.mp = Math.min(this.player.maxMp, this.player.mp + 1.2);

    var dir = Z.sign(enemy.x - this.player.x) || this.player.face;
    var hx = enemy.x + Z.rand(-10, 10), hy = enemy.centerY + Z.rand(-12, 10);
    this.fx.floater(hx, hy - 26, String(dmg), {
      color: meta.bonus ? '#ffd47e' : (hit.heavy ? '#ffeba9' : '#fff5df'),
      size: meta.bonus ? 35 : (hit.heavy ? 29 : 24), heavy: !!hit.heavy, life: 0.82
    });
    if (meta.bonus) {
      this.fx.floater(enemy.x, hy - 60, '破绽', { color: '#ffd47e', size: 17, life: 0.72, vy: -55 });
    }
    this.fx.hitSpark(hx, hy, dir, { heavy: !!hit.heavy, slash: !!hit.isSkill || !!hit.heavy, colors: hit.isSkill ? ['#fff1c4', '#ffbb62', '#ff6e46', '#ffe0a0'] : null });
    this._addHitstop(meta.died ? Math.max(hit.hitstop || 0.035, 0.075) : (hit.hitstop || 0.035));
    this.shake = Math.max(this.shake, hit.heavy ? 9 : 4);
    this.audio.play('hit', { heavy: !!hit.heavy, heroId: this.heroId });

    if (meta.died) {
      this.stats.kills++;
      this.fx.deathBurst(enemy.x, enemy.centerY, enemy.boss ? '#ffb25e' : enemy.type === 'brute' ? '#b9d79f' : '#ff8e68', enemy.boss ? 64 : 24);
      this.audio.play('enemyDown');
      if (enemy.boss) {
        this.projectiles = [];
        this.groundZones = [];
        if (enemy.fireZones) enemy.fireZones = [];
        this._addHitstop(0.20);
        this.shake = Math.max(this.shake, 22);
        this.showBanner('妖王伏诛', '赤霞散尽，古道重开', 'gold', 2.2);
      } else if (Z.chance(enemy.dropChance)) {
        this._spawnPickup(enemy.x, enemy.y - 45);
      }
    }
  };

  Game.prototype.onPlayerHit = function (dmg, opts, dir) {
    this.stats.damageTaken += dmg;
    this.combo = 0; this.comboTimer = 0; this.comboPulse = 0;
    this.hurtVignette = 1;
    this._addHitstop(0.055);
    this.shake = Math.max(this.shake, 12);
    var p = this.player;
    this.fx.hitSpark(p.x, p.y - p.h * 0.55, dir, { heavy: true, colors: ['#ffd4c0', '#ff7d70', '#ffbd8a', '#fff1dd'] });
    this.fx.floater(p.x, p.y - p.h - 8, '-' + dmg, { color: '#ff9b88', size: 29, heavy: true, life: 0.85 });
    this.audio.play('hurt');
  };

  Game.prototype.onDodgeSuccess = function (player) {
    this.stats.perfectDodges++;
    this.fx.floater(player.x, player.y - player.h - 15, '踏云 · 闪避', { color: '#b6f5ed', size: 21, life: 0.7, vy: -65 });
    this.fx.addRing({ x: player.x, y: player.y - 62, r0: 8, r1: 64, life: 0.24, color: '#baf5ed', width: 3, aspect: 0.68, fill: false, add: true });
    this.fx.burst(player.x, player.y - 62, { count: 10, colors: ['#c8fbf3', '#72ded2', '#e1fff9'], speed: 220, minSpeed: 40, life: [0.22, 0.45], size: 4.5, gravity: -80, drag: 2.2, shape: 'spark', glow: true });
    this.audio.play('dodgePerfect', { heroId: player.heroId });
  };

  Game.prototype.tryHitPlayer = function (box, damage, opts) {
    if (this.state !== 'playing' || !this.player.isAlive()) return false;
    var p = this.player;
    if (!Z.overlap(box, p.getHurtBox())) return false;
    var res = p.takeHit(damage, opts && opts.sourceX !== undefined ? opts.sourceX : p.x, opts || {}, this);
    return res === 'hit' || res === 'killed';
  };

  Game.prototype.onBossPhase = function (boss, phase) {
    var names = boss.phaseNames || [];
    var phaseName = names[phase] || ('第' + phase + '阶段');
    var hint = (boss.def && boss.def.phaseHints && boss.def.phaseHints[phase]) || (phase === 2 ? 'Boss 进入新阶段，留意新的招式与落点。' : 'Boss 进入最终阶段，留意新的招式与落点。');
    this.showBanner(
      (phase === 2 ? '二阶段 · ' : '三阶段 · ') + phaseName,
      hint,
      'danger', 2.35
    );
    this.audio.play('phase');
    this.shake = Math.max(this.shake, 15);
  };

  Game.prototype.onBossBroken = function (boss) {
    this.fx.floater(boss.x, boss.y - boss.h - 26, '破绽！', { color: '#ffe19a', size: 35, heavy: true, life: 1.05, vy: -55 });
    this.showHint('破绽已现！妖王跪地期间受到的伤害提升 25%', 2.7);
    this.audio.play('broken');
    this._addHitstop(0.045);
  };

  Game.prototype.onPoiseBreak = function (enemy) {
    this.fx.floater(enemy.x, enemy.y - enemy.h - 18, '破势！', { color: '#c7f0cf', size: 26, heavy: true, life: 0.95 });
    this.fx.addRing({ x: enemy.x, y: enemy.y - enemy.h * 0.45, r0: 10, r1: 108, life: 0.34, color: '#d9f3c8', width: 5, aspect: 0.75, fill: false });
    this.audio.play('broken');
    this._addHitstop(0.035);
  };

  Game.prototype._spawnWave = function (wave, waveIndex) {
    if (!wave) return;
    var banner = wave.banner;
    if (banner) this.showBanner(banner.title, banner.sub, banner.style || 'gold', banner.duration || 2.2);
    var boss = null;
    for (var i = 0; i < wave.enemies.length; i++) {
      var spec = wave.enemies[i], def = Z.ENEMY_DEFS[spec.type];
      var e = Z.spawnEnemy(this, spec.type, spec.x);
      this.enemies.push(e);
      if (def && def.boss) boss = e;
      this.fx.burst(e.x, e.y - 46, { count: 10, colors: ['#d2b59a', '#ffd394', '#8b7a70'], speed: 160, minSpeed: 25, life: [0.3, 0.6], size: 14, gravity: -30, drag: 2, shape: 'smoke', alpha: 0.32, jitter: 22 });
      this.fx.addRing({ x: e.x, y: Z.GROUND, r0: 14, r1: 78, life: 0.34, color: '#d3ad83', width: 4, aspect: 0.31, fill: false });
    }
    this.director.bossId = boss ? boss.id : null;
    if (boss) {
      this.audio.setMusicMode('boss');
      this.audio.play('banner');
      this.fx.dust(boss.x, Z.GROUND, 1, 18, '#bfa189');
      this.shake = Math.max(this.shake, 10);
    } else {
      this.audio.play('banner');
    }
  };

  Game.prototype._anyAlive = function () {
    for (var i = 0; i < this.enemies.length; i++) if (this.enemies[i].state !== 'dead') return true;
    return false;
  };

  Game.prototype.getBoss = function () {
    for (var i = 0; i < this.enemies.length; i++) if (this.enemies[i].boss) return this.enemies[i];
    return null;
  };

  Game.prototype._updateDirector = function (dt) {
    var d = this.director;
    var stage = Z.STAGE_BY_ID[d.stageId];
    if (!stage || !stage.waves || !stage.waves.length) return;
    if (d.phase === 'wave' || d.phase === 'boss') {
      if (!d.waveSpawned) {
        d.delay -= dt;
        if (d.delay <= 0) { d.waveSpawned = true; this._spawnWave(stage.waves[d.waveIndex], d.waveIndex); }
      } else if (!this._anyAlive()) {
        var wave = stage.waves[d.waveIndex];
        if (d.waveIndex < stage.waves.length - 1) {
          var heal = wave.clearHeal || { hp: 16, mp: 16 };
          this.player.heal(heal.hp, heal.mp);
          var cb = wave.clearBanner || { title: '第' + (d.waveIndex + 1) + '阵已破', sub: '灵息流转 · 气血 +' + heal.hp + ' · 灵力 +' + heal.mp, style: 'jade', duration: 1.9 };
          this.showBanner(cb.title, cb.sub, cb.style || 'jade', cb.duration || 1.9);
          this.audio.play('pickup');
          d.phase = 'intermission';
          d.delay = 1.18;
        } else {
          d.phase = 'clear';
          d.clearDelay = 1.38;
        }
      }
    } else if (d.phase === 'intermission') {
      d.delay -= dt;
      if (d.delay <= 0) {
        d.waveIndex++;
        d.phase = waveHasBoss(stage.waves[d.waveIndex]) ? 'boss' : 'wave';
        d.waveSpawned = false;
        d.delay = 0.48;
      }
    }
  };

  Game.prototype._spawnPickup = function (x, y) {
    this.pickups.push({
      id: this.nextEntityId(), x: Z.clamp(x, 90, 1180), y: y || Z.GROUND - 60,
      vx: Z.rand(-55, 55), vy: -270, life: 14, age: 0, radius: 18, spin: Z.rand(0, 6), dead: false
    });
  };

  Game.prototype._updatePickups = function (dt) {
    var p = this.player;
    for (var i = this.pickups.length - 1; i >= 0; i--) {
      var q = this.pickups[i];
      q.life -= dt; q.age += dt; q.spin += dt * 2.2;
      var tx = p.x, ty = p.y - 55;
      var dx = tx - q.x, dy = ty - q.y, dist = Math.hypot(dx, dy);
      if (dist < 230 && p.isAlive()) {
        var pull = 920 * dt;
        q.vx += dx / Math.max(1, dist) * pull;
        q.vy += dy / Math.max(1, dist) * pull;
      }
      q.vy += 1220 * dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
      q.x = Z.clamp(q.x, 70, 1210);
      if (q.y > Z.GROUND - 24) {
        q.y = Z.GROUND - 24;
        q.vy = q.vy < -150 ? -q.vy * 0.36 : 0;
        q.vx *= Math.exp(-5 * dt);
      }
      if (p.isAlive() && dist < 54) {
        p.heal(14, 10);
        this.stats.pickups++;
        this.fx.floater(p.x, p.y - p.h - 8, '灵露 +14 气血 / +10 灵力', { color: '#b7edb5', size: 19, life: 0.88, vy: -58 });
        this.fx.addRing({ x: p.x, y: p.y - 56, r0: 12, r1: 76, life: 0.3, color: '#b4edb3', width: 4, aspect: 0.7, fill: false });
        this.fx.burst(p.x, p.y - 58, { count: 13, colors: ['#d9ffc5', '#88d7b5', '#fff2c2'], speed: 190, minSpeed: 30, life: [0.25, 0.55], size: 5, gravity: -100, drag: 2, shape: 'spark', glow: true });
        this.audio.play('pickup');
        this.pickups.splice(i, 1);
        continue;
      }
      if (q.life <= 0) this.pickups.splice(i, 1);
    }
  };

  Game.prototype.spawnEnemyProjectile = function (kind, x, y, vx, vy, damage, opts) {
    opts = opts || {};
    var life = opts.life || 4;
    this.projectiles.push({
      id: this.nextEntityId(), team: 'enemy', kind: kind, x: x, y: y,
      px: x, py: y, vx: vx, vy: vy, radius: opts.radius || 14,
      life: life, maxLife: life, damage: damage,
      knockX: opts.knockX === undefined ? 190 : opts.knockX,
      lift: opts.lift === undefined ? 120 : opts.lift,
      sourceX: opts.sourceX === undefined ? x : opts.sourceX,
      phase: opts.phase || 1, age: 0, trail: 0, rot: Math.atan2(vy, vx), dead: false,
      range: opts.range || 0, startX: x, startY: y, onceOnly: !!opts.onceOnly
    });
  };

  Game.prototype._updateProjectiles = function (dt) {
    var p = this.player;
    for (var i = this.projectiles.length - 1; i >= 0; i--) {
      var q = this.projectiles[i];
      q.px = q.x; q.py = q.y;
      q.age += dt; q.life -= dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
      q.trail -= dt;
      if (q.trail <= 0) {
        q.trail = q.kind === 'fireOrb' ? 0.055 : 0.045;
        if (q.kind === 'fireOrb') {
          this.fx.burst(q.x - q.vx * 0.015, q.y - q.vy * 0.015, { count: 2, colors: ['#ffd180', '#ff8653', '#f65e4d'], speed: 50, minSpeed: 5, life: [0.22, 0.5], size: 7, gravity: -20, drag: 2.2, shape: 'ember', glow: true, jitter: 3 });
        } else if (q.kind === 'starFeather') {
          this.fx.burst(q.x - q.vx * 0.012, q.y - q.vy * 0.012, { count: 1, colors: ['#d9f8ff', '#8fe4ff', '#fff2b0'], speed: 30, minSpeed: 5, life: [0.18, 0.34], size: 4, gravity: 0, drag: 2, shape: 'ember', glow: true, jitter: 2 });
        } else if (q.kind === 'flyingSword') {
          this.fx.burst(q.x - q.vx * 0.012, q.y - q.vy * 0.012, { count: 1, colors: ['#fff1b8', '#ffd36e', '#cfe8f5'], speed: 34, minSpeed: 6, life: [0.16, 0.32], size: 4, gravity: 0, drag: 2, shape: 'spark', glow: true, jitter: 2 });
        } else if (q.kind === 'ringDisc') {
          this.fx.burst(q.x - q.vx * 0.012, q.y - q.vy * 0.012, { count: 1, colors: ['#ffe28a', '#ff7554', '#ffd0dc'], speed: 26, minSpeed: 4, life: [0.16, 0.30], size: 4.5, gravity: 0, drag: 2, shape: 'ember', glow: true, jitter: 2 });
        } else {
          this.fx.burst(q.x - q.vx * 0.012, q.y - q.vy * 0.012, { count: 1, colors: ['#ffcc83', '#ff8b59'], speed: 30, minSpeed: 5, life: [0.18, 0.34], size: 4, gravity: 0, drag: 2, shape: 'ember', glow: true, jitter: 2 });
        }
      }
      var out = q.x < -60 || q.x > Z.W + 60 || q.y < -70 || q.life <= 0;
      if (q.range && Math.hypot(q.x - q.startX, q.y - q.startY) >= q.range) out = true;
      var groundHit = q.kind !== 'ringDisc' && q.y > Z.GROUND - 10;
      if (groundHit) {
        this.fx.burst(q.x, Z.GROUND - 8, { count: 10, colors: q.kind === 'fireOrb' ? ['#ffd082', '#ff8553', '#f25e4d'] : q.kind === 'starFeather' ? ['#d9f8ff', '#8fe4ff', '#fff2b0'] : q.kind === 'flyingSword' ? ['#fff1b8', '#ffd36e', '#cfe8f5'] : ['#ffd59c', '#ff925e'], angle: -Math.PI / 2, spread: 1.25, speed: 230, minSpeed: 35, life: [0.25, 0.55], size: 6, gravity: 500, drag: 2, shape: 'ember', glow: true });
        this.fx.addRing({ x: q.x, y: Z.GROUND, r0: 8, r1: q.kind === 'fireOrb' ? 74 : q.kind === 'starFeather' ? 48 : q.kind === 'flyingSword' ? 46 : 42, life: 0.26, color: q.kind === 'fireOrb' ? '#ff9d59' : q.kind === 'starFeather' ? '#9fe8ff' : q.kind === 'flyingSword' ? '#ffe0a0' : '#ffd091', width: 4, aspect: 0.28, fill: true });
        out = true;
      }
      if (!out && !q.hitPlayer && p.isAlive() && Z.circleRect(q.x, q.y, q.radius, p.getHurtBox())) {
        var res = p.takeHit(q.damage, q.sourceX, { knockX: q.knockX, lift: q.lift, source: 'projectile' }, this);
        if (res === 'hit' || res === 'killed') {
          this.fx.burst(q.x, q.y, { count: 16, colors: q.kind === 'fireOrb' ? ['#ffdc99', '#ff9152', '#f25c48'] : q.kind === 'ringDisc' ? ['#ffeaa6', '#ff7b59', '#ffd5df'] : q.kind === 'starFeather' ? ['#e2fbff', '#9fe8ff', '#fff2b0'] : q.kind === 'flyingSword' ? ['#fff1b8', '#ffd36e', '#cfe8f5'] : ['#ffe5b0', '#ffad6f', '#ff7a55'], speed: 300, minSpeed: 40, life: [0.25, 0.55], size: 6, gravity: 230, drag: 2, shape: 'ember', glow: true });
          if (q.onceOnly) q.hitPlayer = true; else out = true;
        }
      }
      if (out) this.projectiles.splice(i, 1);
    }
  };

  Game.prototype._separateEnemies = function () {
    var arr = this.enemies;
    for (var i = 0; i < arr.length; i++) {
      var a = arr[i];
      if (a.state === 'dead') continue;
      for (var j = i + 1; j < arr.length; j++) {
        var b = arr[j];
        if (b.state === 'dead') continue;
        var dx = b.x - a.x;
        var minDist = (a.w + b.w) * 0.36;
        if (Math.abs(dx) < minDist && Math.abs(a.y - b.y) < 100) {
          var push = (minDist - Math.abs(dx)) * 0.22;
          var s = dx >= 0 ? 1 : -1;
          if (a.boss) { b.x += s * push * 1.4; }
          else if (b.boss) { a.x -= s * push * 1.4; }
          else { a.x -= s * push; b.x += s * push; }
          a.x = Z.clamp(a.x, Z.LEFT + a.w * 0.36, Z.RIGHT - a.w * 0.36);
          b.x = Z.clamp(b.x, Z.LEFT + b.w * 0.36, Z.RIGHT - b.w * 0.36);
        }
      }
    }
  };

  Game.prototype.finish = function (win) {
    if (this.state !== 'playing') return;
    if (win) {
      this._storySkipped = false;
      if (this._beginStory('after')) return;
    }
    this._settle(win);
  };

  /* 实际写入战果并切换到 victory/defeat；序章战后剧情结束后才由 endStory 调用。 */
  Game.prototype._settle = function (win) {
    if (this.state === 'victory' || this.state === 'defeat') return;
    this.state = win ? 'victory' : 'defeat';
    this.input.setEnabled(false);
    this.audio.setMusicPaused(false);
    this.audio.setMusicMode('menu');
    this.audio.play(win ? 'victory' : 'defeat');

    var base = {
      win: win,
      elapsed: Math.round(this.battleTime * 10) / 10,
      kills: this.stats.kills,
      maxCombo: this.maxCombo,
      damageTaken: Math.round(this.stats.damageTaken),
      perfectDodges: this.stats.perfectDodges,
      killsTotal: this.stats.kills,
      hits: this.stats.hits,
      hpRemaining: Math.max(0, Math.round(this.player.hp)),
      mpRemaining: Math.round(this.player.mp),
      pickups: this.stats.pickups,
      stageId: this.stageId,
      chapterId: this.chapterId,
      heroId: this.heroId,
      storySkipped: !!this._storySkipped,
      waveIndex: this.director.waveIndex,
      phase: this.director.phase
    };
    if (win) {
      var score = 100 - Math.floor(base.damageTaken / 4.5) - Math.max(0, Math.floor((base.elapsed - 160) / 6)) + Math.min(10, Math.floor(base.maxCombo / 3));
      base.grade = score >= 88 ? '甲' : score >= 68 ? '乙' : '丙';
      var info = this.storage.submitStageResult(this.stageId, base);
      if (info) {
        base.newRecord = info.firstClear || info.newBestCombo || info.newBestTime || info.newBestGrade;
        base.newBestCombo = info.newBestCombo;
        base.newBestTime = info.newBestTime;
        base.newBestGrade = info.newBestGrade;
        base.firstClear = info.firstClear;
        base.unlockedStageId = info.unlockedStageId;
        base.unlockedChapterId = info.unlockedChapterId;
        base.nextStageId = info.nextStageId;
        base.progress = info.progress;
        base.saved = info.saved;
        base.locked = !!info.locked;
      } else {
        /* 存储层拒绝写入（例如 stageId 失效）：仍给出结算结果，但明确标记未保存。 */
        base.newRecord = false;
        base.newBestCombo = false;
        base.newBestTime = false;
        base.newBestGrade = false;
        base.firstClear = false;
        base.unlockedStageId = null;
        base.unlockedChapterId = null;
        base.nextStageId = this.storage.getNextStage(this.stageId);
        base.progress = this.storage.getProgress();
        base.saved = false;
        base.locked = !!(this.storage.isProgressLocked && this.storage.isProgressLocked());
      }
      base.records = this.storage.getStageRecord(this.stageId) || { clears: 0, bestCombo: 0, bestTime: null, bestGrade: '' };
    } else {
      base.grade = '';
      base.newRecord = false;
      base.records = this.storage.getStageRecord(this.stageId) || { clears: 0, bestCombo: 0, bestTime: null, bestGrade: '' };
    }
    this.result = base;
    this._announce();
  };

  Game.prototype.getScreenshotSafeState = function () {
    return {
      state: this.state, wave: this.director.phase, waveIndex: this.director.waveIndex, combo: this.combo, maxCombo: this.maxCombo,
      enemies: this.enemies.map(function (e) { return { type: e.type, hp: e.hp, maxHp: e.maxHp, state: e.state, x: Math.round(e.x), phase: e.phase || 0 }; }),
      player: { x: Math.round(this.player.x), y: Math.round(this.player.y), hp: this.player.hp, mp: Math.round(this.player.mp), action: this.player.action, attackStage: this.player.attackStage, dodgeCooldown: this.player.dodgeCooldown, skillCooldown: this.player.skillCooldown, onGround: this.player.onGround },
      elapsed: Math.round(this.battleTime * 10) / 10,
      stats: this.stats
    };
  };

  Game.newStats = newStats;
  Z.Game = Game;
})();
