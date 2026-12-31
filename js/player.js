/* 造梦西游 V0.2 — 玄猿：移动、跳跃、四段连击、技能与无敌闪避 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  var HURT_DURATION = 0.30;
  var COMBO_GRACE = 0.43;

  function Player(game) {
    this.game = game;
    this.kind = 'player';
    this.w = 46;
    this.h = 112;
    this.reset(320);
  }

  Player.prototype.reset = function (x) {
    var heroId = (this.game && this.game.heroId) || 'xuanyuan';
    var def = Z.HEROES && (Z.HEROES[heroId] || Z.HEROES.xuanyuan);
    if (!def) throw new Error('未注册英雄数据：' + heroId + '（需要 js/content/heroes.js）');
    this.heroId = def.id;
    this.heroDef = def;
    this.heroHooks = (Z.HERO_HOOKS && Z.HERO_HOOKS[def.id]) || null;
    this.attacks = def.attacks;
    this.skill = def.skill;
    this.dodge = def.dodge;
    this.passive = def.passive;
    this.heroState = {};
    this.maxHp = def.stats.maxHp;
    this.maxMp = def.stats.maxMp;
    this.mpStart = def.stats.mpStart;
    this.mpRegen = def.stats.mpRegen;
    this.speed = def.stats.speed;
    this.jumpVel = def.stats.jumpVel;
    this.x = x === undefined ? 320 : x;
    this.y = Z.GROUND;
    this.vx = 0; this.vy = 0;
    this.face = 1;
    this.onGround = true;
    this.airDodges = 1;
    this.coyote = 0;
    this.hp = this.maxHp;
    this.mp = this.mpStart;
    this.action = null;
    this.actionTime = 0;
    this.attackStage = 0;
    this.attackHitIds = new Set();
    this.skillHitIds = new Set();
    this.attackSerial = 0;
    this.skillSerial = 0;
    this.animTime = 0;
    this.runTime = 0;
    this.jumpBuffer = 0;
    this.attackBuffer = 0;
    this.skillBuffer = 0;
    this.dodgeBuffer = 0;
    this.comboGrace = 0;
    this.invuln = 0;
    this.hurtFlash = 0;
    this.hurtDuration = HURT_DURATION;
    this.dodgeCooldown = 0;
    this.skillCooldown = 0;
    this.dodgeDir = 1;
    this.dodgeRewarded = false;
    this.dodgeFxTimer = 0;
    this.skillFxTimer = 0;
    this.dustTimer = 0;
    this.deadTime = 0;
    this.lastSkillAt = 0;
    this.slamFxDone = false;
    if (this.heroHooks && typeof this.heroHooks.reset === 'function') this.heroHooks.reset(this);
  };

  Player.prototype.isAlive = function () { return this.action !== 'dead'; };
  Player.prototype.isDodgeInvulnerable = function () {
    return this.action === 'dodge' && this.actionTime <= this.dodge.invulnEnd;
  };
  Player.prototype.isInvulnerable = function () {
    return this.action === 'dead' || this.invuln > 0 || this.isDodgeInvulnerable();
  };
  Player.prototype.getHurtBox = function () {
    return { x1: this.x - 17, x2: this.x + 17, y1: this.y - this.h + 13, y2: this.y - 4 };
  };
  Player.prototype.getAttackDef = function () {
    return this.action === 'attack' ? this.attacks[this.attackStage - 1] : null;
  };

  Player.prototype.storeActions = function (actions) {
    if (this.action === 'dead' || !actions || !actions.length) return;
    for (var i = 0; i < actions.length; i++) {
      var a = actions[i];
      if (a === 'jump') this.jumpBuffer = 0.135;
      else if (a === 'attack') this.attackBuffer = 0.29;
      else if (a === 'skill') this.skillBuffer = 0.14;
      else if (a === 'dodge') this.dodgeBuffer = 0.15;
    }
  };

  Player.prototype._horizontalInput = function () {
    return (this.game.input.isDown('right') ? 1 : 0) - (this.game.input.isDown('left') ? 1 : 0);
  };

  Player.prototype._autoFace = function (range) {
    var target = this.game.findAssistTarget(this.x, this.y, range);
    if (target) {
      var dx = target.x - this.x;
      if (Math.abs(dx) > 8) this.face = dx >= 0 ? 1 : -1;
    }
  };

  Player.prototype.startAttack = function (stage) {
    var def = this.attacks[stage - 1];
    if (!def) return;
    this.action = 'attack';
    this.actionTime = 0;
    this.attackStage = stage;
    this.attackHitIds.clear();
    this.attackSerial++;
    this.attackBuffer = 0;
    this.comboGrace = 0;
    if (stage === 4) this.slamFxDone = false;
    this.vx = this.face * def.lunge;
    this.dustTimer = 0.08;
    this.game.audio.play('swing', { stage: stage, heroId: this.heroId });
    if (stage === 4) {
      this.game.fx.dust(this.x, Z.GROUND, this.face, 4, '#cfae91');
    }
  };

  Player.prototype._tryStartSkill = function (autoFace) {
    if (this.skillCooldown > 0) {
      this.game.toast(this.skill.name + '调息中 · ' + this.skillCooldown.toFixed(1) + ' 秒', 'warn');
      this.game.audio.play('deny');
      this.skillBuffer = 0;
      return false;
    }
    if (this.mp < this.skill.cost) {
      this.game.toast('灵力不足 · ' + this.skill.name + '需 ' + this.skill.cost + ' 灵力', 'warn');
      this.game.audio.play('deny');
      this.skillBuffer = 0;
      return false;
    }
    if (autoFace && this._horizontalInput() === 0) this._autoFace(360);
    this.mp = Math.max(0, this.mp - this.skill.cost);
    this.skillCooldown = this.skill.cooldown;
    this.action = 'skill';
    this.actionTime = 0;
    this.skillBuffer = 0;
    this.attackStage = 0;
    this.comboGrace = 0;
    this.skillHitIds.clear();
    this.skillSerial++;
    this.vx = this.face * this.skill.lunge;
    this.invuln = Math.max(this.invuln, 0.10);
    this.skillFxTimer = 0;
    this.lastSkillAt = this.game.worldTime;
    this.game.onSkillStart(this);
    return true;
  };

  Player.prototype._startDodge = function (dir) {
    var actualDir = dir !== 0 ? dir : this.face;
    if (!this.onGround) this.airDodges = Math.max(0, this.airDodges - 1);
    this.action = 'dodge';
    this.actionTime = 0;
    this.dodgeDir = actualDir;
    this.face = actualDir;
    this.vx = actualDir * this.dodge.speed;
    this.vy = 0;
    this.dodgeCooldown = this.dodge.cooldown;
    this.dodgeRewarded = false;
    this.dodgeFxTimer = 0;
    this.dodgeBuffer = 0;
    this.attackBuffer = 0;
    this.skillBuffer = 0;
    this.attackStage = 0;
    this.comboGrace = 0;
    this.game.audio.play('dodge', { heroId: this.heroId });
    this.game.fx.dust(this.x, this.y > Z.GROUND - 3 ? Z.GROUND : this.y, actualDir, 5, '#c9c1b5');
    this._spawnDodgeGhost();
  };

  Player.prototype._spawnDodgeGhost = function () {
    this.game.fx.afterimage({
      kind: 'player', heroId: this.heroId, x: this.x, y: this.y, face: this.face, action: this.action,
      actionTime: this.actionTime, attackStage: this.attackStage, onGround: this.onGround,
      vy: this.vy, animTime: this.animTime, dodgeDir: this.dodgeDir, vx: this.vx
    }, { color: '#8ce9dc', life: 0.30 });
  };

  Player.prototype._tryJump = function () {
    if (!(this.onGround || this.coyote > 0)) return false;
    this.jumpBuffer = 0;
    this.vy = this.jumpVel;
    this.onGround = false;
    this.coyote = 0;
    this.airDodges = 1;
    this.dustTimer = 0.08;
    this.game.audio.play('jump', { heroId: this.heroId });
    this.game.fx.dust(this.x, Z.GROUND, this.face, 4, '#d2b294');
    return true;
  };

  Player.prototype.onDodgeSuccess = function () {
    if (this.dodgeRewarded) return;
    this.dodgeRewarded = true;
    this.mp = Math.min(this.maxMp, this.mp + 6);
    this.game.onDodgeSuccess(this);
    if (this.heroHooks && typeof this.heroHooks.afterPerfectDodge === 'function') this.heroHooks.afterPerfectDodge(this, this.game);
  };

  Player.prototype.takeHit = function (amount, sourceX, opts, game) {
    opts = opts || {};
    if (this.action === 'dead') return 'dead';
    if (this.isInvulnerable()) {
      if (this.isDodgeInvulnerable()) this.onDodgeSuccess();
      return 'avoid';
    }
    if (this.heroHooks && typeof this.heroHooks.beforeTakeHit === 'function') {
      var blocked = this.heroHooks.beforeTakeHit(this, amount, opts, game);
      if (blocked && blocked.blocked) {
        this.invuln = Math.max(this.invuln, blocked.invuln || 0.35);
        return 'blocked';
      }
    }
    var dmg = Math.max(1, Math.round(amount));
    this.hp = Math.max(0, this.hp - dmg);
    this.invuln = opts.zoneDamage ? (opts.invulnDuration || 0.45) : 0.72;
    this.hurtFlash = 0.22;
    this.comboGrace = 0;
    this.attackStage = 0;
    this.attackHitIds.clear();
    this.skillHitIds.clear();
    this.jumpBuffer = 0;
    this.attackBuffer = 0;
    this.skillBuffer = 0;
    this.dodgeBuffer = 0;
    this.dodgeRewarded = false;
    var dir = Z.sign(this.x - (sourceX === undefined ? this.x : sourceX));
    if (sourceX === undefined || Math.abs(sourceX - this.x) < 0.01) dir = this.face > 0 ? -1 : 1;
    this.face = -dir;
    if (opts.zoneDamage) {
      /* 场地持续伤害（如业火红莲）：不击退、不打断动作、不进入 hurt；仍受无敌帧/护盾保护。 */
      if (this.hp > 0 && this.onGround && this.action !== 'dead') this.vx *= 0.6;
    } else {
      this.vx = dir * (opts.knockX === undefined ? 230 : opts.knockX);
      this.vy = -(opts.lift === undefined ? 170 : opts.lift);
      this.onGround = false;
    }
    this.comboGrace = 0;
    this.attackStage = 0;
    if (this.hp <= 0) {
      this.action = 'dead';
      this.deadTime = 0;
      this.actionTime = 0;
    } else if (!opts.zoneDamage) {
      this.action = 'hurt';
      this.actionTime = 0;
      this.hurtDuration = HURT_DURATION;
    }
    if (game) game.onPlayerHit(dmg, opts, dir);
    return this.hp <= 0 ? 'killed' : 'hit';
  };

  Player.prototype.heal = function (hp, mp) {
    if (this.action === 'dead') return;
    this.hp = Math.min(this.maxHp, this.hp + (hp || 0));
    this.mp = Math.min(this.maxMp, this.mp + (mp || 0));
  };

  Player.prototype._updateHurt = function (dt) {
    this.actionTime += dt;
    this.vx = Z.damp(this.vx, 0, 5.2, dt);
    if (this.actionTime >= this.hurtDuration && this.y >= Z.GROUND - 0.5) {
      this.action = null;
      this.actionTime = 0;
      this.comboGrace = 0;
      this.attackStage = 0;
    }
  };

  Player.prototype._updateDodge = function (dt) {
    this.actionTime += dt;
    this.vx = this.dodgeDir * this.dodge.speed * (1 - 0.30 * Math.min(1, this.actionTime / this.dodge.duration));
    this.dodgeFxTimer -= dt;
    if (this.dodgeFxTimer <= 0 && this.actionTime < this.dodge.duration - 0.04) {
      this._spawnDodgeGhost();
      this.dodgeFxTimer = 0.042;
    }
    if (this.actionTime >= this.dodge.duration) {
      this.action = null;
      this.actionTime = 0;
      this.vx = this.dodgeDir * 270;
    }
  };

  Player.prototype._updateSkill = function (dt) {
    this.actionTime += dt;
    this.vx = Z.damp(this.vx, 0, 5.4, dt);
    this.skillFxTimer -= dt;
    if (this.actionTime >= 0.045 && this.actionTime <= 0.32 && this.skillFxTimer <= 0) {
      var fx = this.game.fx;
      fx.burst(this.x + this.face * Z.rand(-26, 54), this.y - Z.rand(42, 130), {
        count: 2, colors: ['#ffd27b', '#ff8a4d', '#ff5c3d'], angle: this.face > 0 ? Math.PI * 0.86 + Z.rand(-.4, .4) : Z.rand(-.4, .4),
        speed: 230, minSpeed: 60, life: [0.22, 0.48], size: 5, gravity: -120, drag: 1.5, shape: 'ember', glow: true
      });
      this.skillFxTimer = 0.026;
    }
    if (this.actionTime >= this.skill.hitStart && this.actionTime <= this.skill.hitEnd) {
      this.game.playerMeleeHit(this, this.skill, this.skillHitIds, { skill: true });
    }
    if (this.actionTime >= 0.34 && this.dodgeBuffer > 0) {
      /* 闪避已经由公共分支处理，这里只保留以作阅读路径 */
    }
    if (this.actionTime >= this.skill.duration) {
      this.action = null;
      this.actionTime = 0;
      this.attackStage = 0;
      this.comboGrace = 0;
    }
  };

  Player.prototype._updateAttack = function (dt) {
    this.actionTime += dt;
    var t = this.actionTime;
    var stage = this.attackStage;
    var def = this.attacks[stage - 1];
    if (!def) { this.action = null; return; }
    this.vx = Z.damp(this.vx, 0, 8.5, dt);

    if (t >= def.hitStart && t <= def.hitEnd) {
      this.game.playerMeleeHit(this, def, this.attackHitIds, { stage: stage });
    }

    if (stage === 4 && !this.slamFxDone && t >= def.hitStart) {
      this.slamFxDone = true;
      var sx = this.x + this.face * 86;
      var fx = this.game.fx;
      fx.addRing({ x: sx, y: Z.GROUND, r0: 18, r1: 188, life: 0.40, color: '#ffb15c', width: 9, aspect: 0.27, fill: true });
      fx.addRing({ x: sx, y: Z.GROUND, r0: 10, r1: 116, life: 0.28, color: '#fff0c2', width: 4, aspect: 0.26, fill: false });
      fx.groundCracks(sx, 174, 8, '#ffc17a');
      fx.dust(sx, Z.GROUND, this.face, 9, '#d3b193');
      fx.burst(sx, Z.GROUND - 10, { count: 18, colors: ['#f4d3a2', '#ba9c80', '#ffbd71', '#766b68'], angle: -Math.PI / 2, spread: 1.25, speed: 310, minSpeed: 45, life: [0.3, 0.65], size: 6, gravity: 860, drag: 1.5, shape: 'shard', glow: false, jitter: 18 });
      this.game.shake = Math.max(this.game.shake, 9);
      this.game.audio.play('land', { heroId: this.heroId });
    }

    if (t >= def.cancelAt) {
      if (this.skillBuffer > 0) {
        if (this._tryStartSkill(false)) return;
      }
      if (this.attackBuffer > 0 && stage < 4) {
        this.startAttack(stage + 1);
        return;
      }
    }
    if (t >= def.duration) {
      this.action = null;
      this.actionTime = 0;
      this.comboGrace = COMBO_GRACE;
      /* 保留攻击缓冲：第四段结束时按下的攻击会在下一帧从第一段重新起手 */
    }
  };

  Player.prototype.update = function (dt) {
    this.animTime += dt;
    this.invuln = Math.max(0, this.invuln - dt);
    /* hurtFlash 由 Game.step 的视觉计时统一递减（包括顿帧期间，见 PERF-02）。 */
    this.dodgeCooldown = Math.max(0, this.dodgeCooldown - dt);
    this.skillCooldown = Math.max(0, this.skillCooldown - dt);
    this.comboGrace = Math.max(0, this.comboGrace - dt);
    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.attackBuffer = Math.max(0, this.attackBuffer - dt);
    this.skillBuffer = Math.max(0, this.skillBuffer - dt);
    this.dodgeBuffer = Math.max(0, this.dodgeBuffer - dt);
    if (this.heroHooks && typeof this.heroHooks.update === 'function') this.heroHooks.update(this, dt);

    if (this.action === 'dead') {
      this.deadTime += dt;
      this.vx = Z.damp(this.vx, 0, 4, dt);
      this._integrate(dt);
      return;
    }

    this.mp = Math.min(this.maxMp, this.mp + this.mpRegen * dt);
    var move = this._horizontalInput();
    if (this.onGround) this.coyote = 0.10; else this.coyote = Math.max(0, this.coyote - dt);

    if (this.action === 'hurt') {
      this._updateHurt(dt);
      this._integrate(dt);
      return;
    }

    /* 闪避可取消普攻/技能后摇，但不取消受击硬直。 */
    if (this.action !== 'dodge' && this.dodgeBuffer > 0 && this.dodgeCooldown <= 0 && (this.onGround || this.airDodges > 0)) {
      this._startDodge(move);
    }

    if (this.action === 'dodge') {
      this._updateDodge(dt);
      this._integrate(dt);
      return;
    }
    if (this.action === 'skill') {
      this._updateSkill(dt);
      this._integrate(dt);
      return;
    }
    if (this.action === 'attack') {
      this._updateAttack(dt);
      this._integrate(dt);
      return;
    }

    /* 自由状态：方向、技能、普攻、跳跃 */
    if (move !== 0) this.face = move;
    if (this.skillBuffer > 0) {
      if (this._tryStartSkill(true)) { this._integrate(dt); return; }
    }
    if (this.attackBuffer > 0) {
      var nextStage = 1;
      if (this.attackStage >= 1 && this.attackStage < 4 && this.comboGrace > 0) nextStage = this.attackStage + 1;
      else if (this.attackStage === 4 && this.comboGrace <= 0) nextStage = 1;
      this.face = move !== 0 ? move : this.face;
      if (move === 0) this._autoFace(286);
      this.startAttack(nextStage);
      this._integrate(dt);
      return;
    }
    if (this.jumpBuffer > 0 && (this.onGround || this.coyote > 0)) {
      this._tryJump();
      this._integrate(dt);
      return;
    }

    if (this.attackStage > 0 && this.comboGrace <= 0) this.attackStage = 0;

    if (move !== 0) {
      var accel = this.onGround ? 3100 : 2200;
      this.vx = Z.approach(this.vx, move * this.speed, accel * dt);
      if (Math.abs(this.vx) > 24) {
        this.runTime += dt * (0.58 + Math.abs(this.vx) / this.speed * 1.45);
        this.dustTimer -= dt;
        if (this.onGround && this.dustTimer <= 0) {
          this.game.fx.dust(this.x - this.face * 14, Z.GROUND, this.face, 2, '#cbb098');
          this.dustTimer = 0.17;
        }
      }
    } else {
      this.vx = Z.damp(this.vx, 0, this.onGround ? 19 : 2.7, dt);
    }
    this._integrate(dt);
  };

  Player.prototype._integrate = function (dt) {
    if (this.action === 'dodge') {
      this.x = Z.clamp(this.x + this.vx * dt, Z.LEFT, Z.RIGHT);
      if (this.onGround) this.y = Z.GROUND;
      return;
    }
    var prevGround = this.onGround;
    var holdingJump = this.game.input.isDown('jump');
    if (!this.onGround && this.vy < -260 && !holdingJump) this.vy += Z.GRAVITY * 1.45 * dt;
    this.vy += Z.GRAVITY * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.x = Z.clamp(this.x, Z.LEFT, Z.RIGHT);
    if (this.y >= Z.GROUND) {
      if (!prevGround && this.vy > 320) {
        if (this.action !== 'dead') {
          this.game.fx.dust(this.x, Z.GROUND, this.face, 6, '#cbb096');
          this.game.audio.play('land', { heroId: this.heroId });
        }
      }
      this.y = Z.GROUND;
      this.vy = 0;
      this.onGround = true;
      this.airDodges = 1;
      this.coyote = 0.10;
    } else {
      this.onGround = false;
    }
  };

  Player.HURT_DURATION = HURT_DURATION;
  Z.Player = Player;
})();
