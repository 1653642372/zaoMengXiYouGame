/* 造梦西游 V0.2 — 三类小妖、精英力士与多阶段赤魇妖王 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  var DEFS = {
    scout: { type: 'scout', name: '赤尾妖卒', hp: 78, attack: 12, defense: 1, speed: 168, w: 48, h: 96, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.28, idleMax: 0.52, dropChance: 0.36, removalTime: 1.12, deathDuration: 0.9 },
    archer: { type: 'archer', name: '赤羽妖', hp: 62, attack: 10, defense: 0, speed: 124, w: 46, h: 98, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.36, idleMax: 0.62, dropChance: 0.38, removalTime: 1.18, deathDuration: 0.95 },
    brute: { type: 'brute', name: '青藤力士', hp: 238, attack: 20, defense: 4, speed: 84, w: 86, h: 142, poiseMax: 95, armor: true, elite: true, boss: false, idleMin: 0.40, idleMax: 0.64, dropChance: 0.82, removalTime: 1.25, deathDuration: 1.05 },
    boss: { type: 'boss', name: '赤魇妖王', hp: 1080, attack: 20, defense: 4, speed: 142, w: 118, h: 198, poiseMax: 125, armor: true, elite: false, boss: true, idleMin: 0.2, idleMax: 0.2, dropChance: 0, removalTime: 2.6, deathDuration: 1.6 }
  };

  class Enemy {
    constructor(game, def, x) {
      this.game = game;
      this.id = game.nextEntityId();
      this.type = def.type;
      this.name = def.name;
      this.def = def;
      this.w = def.w; this.h = def.h;
      this.x = Z.clamp(x, Z.LEFT + def.w / 2, Z.RIGHT - def.w / 2);
      this.y = Z.GROUND;
      this.vx = 0; this.vy = 0;
      this.face = -1;
      this.onGround = true;
      this.maxHp = def.hp; this.hp = def.hp;
      this.attackPower = def.attack;
      this.defense = def.defense;
      this.speed = def.speed;
      this.poiseMax = def.poiseMax;
      this.poise = 0;
      this.poiseTimer = 0;
      this.poiseShow = 0;
      this.state = 'idle';
      this.stateTime = 0;
      this.cooldown = Z.rand(0.35, 0.85);
      this.idleDuration = Z.rand(def.idleMin, def.idleMax);
      this.hitFlash = 0;
      this.invuln = 0;
      this.attackHit = false;
      this.hurtDuration = 0.28;
      this.armor = !!def.armor;
      this.elite = !!def.elite;
      this.boss = !!def.boss;
      this.seed = Z.rand(0, 60);
      this.removalTime = def.removalTime;
      this.deathDuration = def.deathDuration;
      this.dropChance = def.dropChance;
      this.remove = false;
      this.lastHitAt = -10;
    }

    get box() { return { x1: this.x - this.w / 2, x2: this.x + this.w / 2, y1: this.y - this.h, y2: this.y }; }
    get centerX() { return this.x; }
    get centerY() { return this.y - this.h * 0.54; }
    isAlive() { return this.state !== 'dead'; }
    isInvulnerable() { return this.invuln > 0 || this.state === 'dead'; }

    _setState(state) {
      this.state = state;
      this.stateTime = 0;
      this.attackHit = false;
    }

    _tick(dt) {
      this.stateTime += dt;
      /* hitFlash 由 Game.step 的视觉计时统一递减（包括顿帧期间，见 PERF-02）。 */
      this.invuln = Math.max(0, this.invuln - dt);
      this.cooldown = Math.max(0, this.cooldown - dt);
      if (this.poiseMax > 0 && this.poise > 0 && this.state !== 'broken' && this.state !== 'stagger') {
        this.poiseTimer -= dt;
        if (this.poiseTimer <= 0) {
          this.poise = Math.max(0, this.poise - 13 * dt);
          this.poiseShow = Math.max(0, this.poiseShow - dt * 1.4);
        }
      }
    }

    /* 地面物理；返回“本帧是否高速落地”。 */
    _physics(dt, game, silentLand) {
      var wasGround = this.onGround;
      this.x += this.vx * dt;
      this.vy += Z.GRAVITY * dt;
      this.y += this.vy * dt;
      this.x = Z.clamp(this.x, Z.LEFT + this.w * 0.37, Z.RIGHT - this.w * 0.37);
      var landed = false;
      if (this.y >= Z.GROUND) {
        if (!wasGround && this.vy > 240) {
          landed = true;
          if (!silentLand) {
            game.fx.dust(this.x, Z.GROUND, this.face, 5, '#c7aa8f');
          }
        }
        this.y = Z.GROUND;
        this.vy = 0;
        this.onGround = true;
      } else {
        this.onGround = false;
      }
      return landed;
    }

    _updateDead(dt, game) {
      this.vx = Z.damp(this.vx, 0, 3.0, dt);
      this._physics(dt, game, true);
      if (this.stateTime >= this.removalTime) this.remove = true;
    }

    _updateHurt(dt, game) {
      this.vx = Z.damp(this.vx, 0, 4.4, dt);
      this._physics(dt, game, false);
      if (this.stateTime >= this.hurtDuration && this.onGround) {
        this._setState('chase');
        this.cooldown = Math.max(this.cooldown, 0.28);
        this.invuln = Math.max(this.invuln, 0.12);
      }
    }

    enterHurt(dir, hit) {
      this._setState('hurt');
      this.hurtDuration = hit.heavy ? 0.36 : 0.28;
      this.vx = dir * Math.max(90, Math.min(hit.knockX || 120, 620));
      this.vy = -(hit.lift || 0);
      if (this.vy < 0) this.onGround = false;
      this.cooldown = Math.max(this.cooldown, 0.42);
    }

    die(dir, hit, game) {
      this._setState('dead');
      this.attackHit = true;
      this.hp = 0;
      this.vx = dir * Z.clamp((hit.knockX || 0) * 0.45, 40, 300);
      this.vy = -(Math.min(hit.lift || 0, 250));
      if (this.vy < 0) this.onGround = false;
    }

    takeHit(hit, dir, game) {
      if (this.state === 'dead' || this.invuln > 0) return null;
      var wasBroken = this.boss ? this.state === 'broken' : this.state === 'stagger';
      var multiplier = wasBroken ? (this.boss ? 1.25 : 1.15) : 1;
      var dmg = Math.max(1, Math.round((hit.damage || 1) * multiplier - (this.defense || 0)));
      this.hp = Math.max(0, this.hp - dmg);
      this.hitFlash = 0.13;
      this.lastHitAt = game.worldTime;
      var died = this.hp <= 0;

      if (died) {
        this.die(dir, hit, game);
      } else {
        if (this.boss) {
          this.checkPhase(game);
          if (this.state !== 'roar' && this.state !== 'broken' && this.state !== 'intro' && this.state !== 'slamAir') {
            this.poise = Math.min(this.poiseMax, this.poise + (hit.poise || 0));
            this.poiseShow = 0.8;
            this.poiseTimer = 3.2;
            if (this.poise >= this.poiseMax) this.breakPoise(game);
          }
        } else if (this.poiseMax > 0) {
          if (this.state !== 'stagger') {
            this.poise = Math.min(this.poiseMax, this.poise + (hit.poise || 0));
            this.poiseShow = 0.8;
            this.poiseTimer = 2.8;
            if (this.poise >= this.poiseMax) this.enterStagger(game);
            else this.vx += dir * Math.min(110, (hit.knockX || 0) * 0.15);
          }
        }
        if (!this.armor) {
          this.enterHurt(dir, hit);
        } else if (this.state !== 'stagger' && this.state !== 'broken' && this.state !== 'roar') {
          this.vx += dir * Math.min(60, (hit.knockX || 0) * 0.06);
        }
      }
      game.registerHit(this, dmg, hit, { died: died, bonus: wasBroken });
      return { damage: dmg, died: died, bonus: wasBroken };
    }

    enterStagger(game) {
      this._setState('stagger');
      this.poise = 0;
      this.vx = 0;
      game.onPoiseBreak(this);
    }

    update(dt, game) { this._tick(dt); }
  }

  /* ---------------- 赤尾妖卒：近战伏击，蓄力后前扑挥刀 ---------------- */
  class ScoutEnemy extends Enemy {
    constructor(game, x) {
      super(game, DEFS.scout, x);
      this.y = Z.GROUND;
    }

    _attackBox() {
      var x1 = this.face > 0 ? this.x + 14 : this.x - 14 - 130;
      return { x1: x1, x2: x1 + 130, y1: this.y - 112, y2: this.y + 8 };
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      if (this.state === 'hurt') { this._updateHurt(dt, game); return; }
      var p = game.player;
      var dx = p.x - this.x, dist = Math.abs(dx);
      var pAlive = p.action !== 'dead';

      switch (this.state) {
        case 'idle':
          this.vx = Z.damp(this.vx, 0, 10, dt);
          this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= this.idleDuration) this._setState('chase');
          break;
        case 'chase': {
          this.face = dx >= 0 ? 1 : -1;
          var desired = 0;
          if (pAlive) {
            if (dist > 112) desired = this.face * this.speed;
            else if (dist < 66) desired = -this.face * this.speed * 0.65;
          }
          this.vx = Z.damp(this.vx, desired, 11, dt);
          if (pAlive && dist < 150 && this.cooldown <= 0 && Math.abs((p.y - p.h * 0.5) - (this.y - this.h * 0.5)) < 120) {
            this._setState('windup');
            this.vx = 0;
          }
          this._physics(dt, game, false);
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 16, dt);
          if (this.stateTime < 0.18) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.42) {
            this._setState('attack');
            this.vx = this.face * 165;
            game.fx.dust(this.x, Z.GROUND, this.face, 3, '#c6a991');
            game.audio.play('swing', { stage: 1 });
          }
          break;
        case 'attack':
          this.vx = Z.damp(this.vx, 0, 9, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.045 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._attackBox(), 12, { sourceX: this.x, knockX: 250, lift: 155 });
          }
          if (this.stateTime >= 0.23) this._setState('recover');
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.44) {
            this._setState('chase');
            this.cooldown = Z.rand(0.72, 1.18);
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 赤羽妖：悬浮在后排，蓄力射出追踪翎火 ---------------- */
  class ArcherEnemy extends Enemy {
    constructor(game, x) {
      super(game, DEFS.archer, x);
      this.homeY = Z.GROUND - 48;
      this.y = this.homeY;
      this.onGround = false;
      this.windupDuration = 0.55;
    }

    _float(dt) {
      this.x = Z.clamp(this.x + this.vx * dt, Z.LEFT + 24, Z.RIGHT - 24);
      var want = this.homeY + Math.sin(this.game.worldTime * 2.4 + this.seed) * 7;
      this.y = Z.damp(this.y, want, 5, dt);
      this.vy = 0;
      this.onGround = false;
    }

    _fire(game) {
      var p = game.player;
      var ox = this.x + this.face * 34, oy = this.y - 70;
      var tx = p.x + p.vx * 0.22, ty = p.y - p.h * 0.55;
      var dx = tx - ox, dy = ty - oy;
      var len = Math.max(1, Math.hypot(dx, dy));
      var speed = 386;
      game.spawnEnemyProjectile('feather', ox, oy, dx / len * speed, dy / len * speed, 10, { radius: 11, life: 4.2, sourceX: this.x, knockX: 190, lift: 110, owner: this });
      game.fx.burst(ox, oy, { count: 7, colors: ['#ffd88a', '#ff704f', '#fff0cc'], speed: 170, minSpeed: 30, life: [0.2, 0.42], size: 5, gravity: 20, drag: 2, shape: 'ember', glow: true });
      game.audio.play('orb');
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      if (this.state === 'hurt') { this._updateHurt(dt, game); return; }
      var p = game.player;
      var dx = p.x - this.x, dist = Math.abs(dx);
      var pAlive = p.action !== 'dead';

      switch (this.state) {
        case 'idle':
          this.vx = Z.damp(this.vx, 0, 8, dt);
          this.face = dx >= 0 ? 1 : -1;
          this._float(dt);
          if (this.stateTime >= this.idleDuration) this._setState('chase');
          break;
        case 'chase': {
          this.face = dx >= 0 ? 1 : -1;
          var desired = 0;
          if (pAlive) {
            if (dist < 255) desired = -this.face * this.speed;
            else if (dist > 480) desired = this.face * this.speed * 0.9;
            else desired = this.face * this.speed * 0.12 * Math.sin(game.worldTime * 1.3 + this.seed);
          }
          this.vx = Z.damp(this.vx, desired, 5.4, dt);
          this._float(dt);
          if (pAlive && dist < 690 && this.cooldown <= 0) {
            this._setState('windup');
            this.vx = 0;
          }
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          if (this.stateTime < 0.3) this.face = dx >= 0 ? 1 : -1;
          this._float(dt);
          if (this.stateTime >= this.windupDuration) {
            this._fire(game);
            this._setState('recover');
            this.cooldown = Z.rand(1.75, 2.45);
          }
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 10, dt);
          this._float(dt);
          if (this.stateTime >= 0.48) this._setState('chase');
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 青藤力士：带韧性条的精英，震地范围攻击 ---------------- */
  class BruteEnemy extends Enemy {
    constructor(game, x) {
      super(game, DEFS.brute, x);
      this.staggerDuration = 1.15;
      this.slamRadius = 158;
      this.slamAhead = 26;
    }

    _doSlam(game) {
      var cx = this.x + this.face * this.slamAhead;
      var box = { x1: cx - this.slamRadius, x2: cx + this.slamRadius, y1: Z.GROUND - 86, y2: Z.GROUND + 18 };
      game.tryHitPlayer(box, 20, { sourceX: cx, knockX: 390, lift: 310 });
      var fx = game.fx;
      fx.addRing({ x: cx, y: Z.GROUND, r0: 22, r1: this.slamRadius + 22, life: 0.42, color: '#bde2bd', width: 10, aspect: 0.27, fill: true });
      fx.addRing({ x: cx, y: Z.GROUND, r0: 8, r1: this.slamRadius * 0.62, life: 0.26, color: '#f4edc2', width: 5, aspect: 0.25, fill: false });
      fx.groundCracks(cx, this.slamRadius, 8, '#c4d692');
      fx.burst(cx, Z.GROUND - 8, { count: 20, colors: ['#d0c5a6', '#8ea780', '#e5d7b4', '#706b60'], angle: -Math.PI / 2, spread: 1.3, speed: 340, minSpeed: 60, life: [0.35, 0.78], size: 7, gravity: 980, drag: 1.1, shape: 'shard', glow: false, jitter: 20 });
      fx.burst(cx, Z.GROUND - 20, { count: 15, colors: ['#d4c8ae', '#948a7d'], angle: -Math.PI / 2, spread: 1.2, speed: 150, minSpeed: 30, life: [0.45, 0.85], size: 18, gravity: -40, drag: 2.2, shape: 'smoke', glow: false, alpha: 0.36 });
      game.shake = Math.max(game.shake, 14);
      game.audio.play('bossSlam');
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      var p = game.player;
      var dx = p.x - this.x, dist = Math.abs(dx);
      var pAlive = p.action !== 'dead';

      switch (this.state) {
        case 'idle':
          this.vx = Z.damp(this.vx, 0, 8, dt);
          this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= this.idleDuration) this._setState('chase');
          break;
        case 'chase': {
          this.face = dx >= 0 ? 1 : -1;
          var desired = 0;
          if (pAlive) {
            if (dist > 148) desired = this.face * this.speed;
            else if (dist < 84) desired = -this.face * this.speed * 0.35;
          }
          this.vx = Z.damp(this.vx, desired, 6.5, dt);
          if (pAlive && dist < 198 && this.cooldown <= 0 && Math.abs((p.y - 45) - (this.y - this.h * 0.5)) < 155) {
            this._setState('windup');
            this.vx = 0;
          }
          this._physics(dt, game, false);
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 15, dt);
          if (this.stateTime < 0.24) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.74) {
            this._setState('attack');
            this.vx = this.face * 80;
          }
          break;
        case 'attack':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.055 && !this.attackHit) {
            this.attackHit = true;
            this._doSlam(game);
          }
          if (this.stateTime >= 0.36) this._setState('recover');
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 15, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.66) {
            this._setState('chase');
            this.cooldown = Z.rand(1.0, 1.4);
          }
          break;
        case 'stagger':
          this.vx = Z.damp(this.vx, 0, 14, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= this.staggerDuration) {
            this._setState('chase');
            this.cooldown = 0.48;
            this.poise = 0;
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 赤魇妖王：裂爪 → 跃斩 → 焚珠 → 三连烬斩；二、三阶段逐步解锁 ---------------- */
  class BossEnemy extends Enemy {
    constructor(game, x) {
      super(game, DEFS.boss, x);
      this.name = '赤魇妖王';
      this.phase = 1;
      this.phaseNames = ['', '赤魇', '焚渊', '烬灭'];
      this.state = 'intro';
      this.stateTime = 0;
      this.x = Z.clamp(x, 420, 1130);
      this.y = Z.GROUND - 150;
      this.vx = 0; this.vy = 0;
      this.onGround = false;
      this.face = -1;
      this.invuln = 1.42;
      this.comboCount = 0;
      this.patternIndex = 0;
      this.lastPattern = '';
      this.targetX = this.x;
      this.roarFx = false;
      this.introFx = false;
      this.slamFx = false;
      this.brokenDuration = 1.5;
      this.speed = 138;
    }

    get displayName() {
      return this.phase === 1 ? '赤魇妖王' : '赤魇妖王 · ' + this.phaseNames[this.phase];
    }

    checkPhase(game) {
      var ratio = this.hp / this.maxHp;
      var target = ratio <= 0.3 ? 3 : ratio <= 0.6 ? 2 : 1;
      if (target > this.phase) this.startRoar(target, game);
    }

    startRoar(newPhase, game) {
      this.phase = Math.min(3, Math.max(this.phase, newPhase));
      this._setState('roar');
      this.invuln = 1.22;
      this.vx = 0; this.vy = 0;
      this.y = Z.GROUND;
      this.onGround = true;
      this.comboCount = 0;
      this.targetX = this.x;
      this.roarFx = false;
      this.poise = 0;
      this.speed = this.phase === 2 ? 158 : 180;
      game.onBossPhase(this, this.phase);
    }

    breakPoise(game) {
      this._setState('broken');
      this.poise = 0;
      this.vx = 0; this.vy = 0;
      this.y = Z.GROUND;
      this.onGround = true;
      this.invuln = 0;
      this.comboCount = 0;
      game.onBossBroken(this);
    }

    _choosePattern(dist) {
      var order;
      if (this.phase === 3) {
        if (dist < 260) order = ['combo', 'swipe', 'slam', 'orbs'];
        else if (dist > 330) order = ['slam', 'orbs', 'combo'];
        else order = ['slam', 'combo', 'orbs', 'swipe'];
      } else if (this.phase === 2) {
        if (dist < 235) order = ['swipe', 'slam', 'orbs'];
        else if (dist > 330) order = ['slam', 'orbs'];
        else order = ['slam', 'swipe', 'orbs'];
      } else {
        order = dist < 250 ? ['swipe', 'slam'] : ['slam', 'swipe'];
      }
      var pick = order[0];
      for (var k = 0; k < order.length; k++) {
        var cand = order[(this.patternIndex + k) % order.length];
        if (cand !== this.lastPattern || k === order.length - 1) {
          pick = cand;
          this.patternIndex = (this.patternIndex + k + 1) % order.length;
          break;
        }
      }
      return pick;
    }

    _startPattern(pattern, game) {
      this.lastPattern = pattern;
      this.comboCount = 0;
      if (pattern === 'swipe') {
        this._setState('swipeWind');
      } else if (pattern === 'slam') {
        this._setState('slamCrouch');
      } else if (pattern === 'orbs') {
        this._setState('orbsWind');
      } else {
        this._setState('comboWind');
        this.vx = this.face * 150;
      }
    }

    _swipeBox() {
      var front = 208, back = 30;
      var x1 = this.face > 0 ? this.x - back : this.x - front;
      return { x1: x1, x2: x1 + front + back, y1: this.y - 210, y2: this.y + 14 };
    }

    _fireOrbs(game) {
      var p = game.player;
      var ox = this.x + this.face * 36, oy = this.y - 148;
      var tx = p.x, ty = p.y - p.h * 0.55;
      var base = Math.atan2(ty - oy, tx - ox);
      var count = this.phase >= 3 ? 5 : 3;
      var step = this.phase >= 3 ? 0.185 : 0.22;
      var speed = this.phase >= 3 ? 342 : 308;
      for (var i = 0; i < count; i++) {
        var a = base + (i - (count - 1) / 2) * step;
        game.spawnEnemyProjectile('fireOrb', ox, oy, Math.cos(a) * speed, Math.sin(a) * speed, 14, { radius: 17, life: 4.6, sourceX: this.x, knockX: 260, lift: 200, owner: this, phase: this.phase });
      }
      game.fx.burst(ox, oy, { count: 22, colors: ['#ffde9e', '#ff8b4d', '#d7433f', '#fff2d5'], speed: 300, minSpeed: 50, life: [0.25, 0.55], size: 6, gravity: 40, drag: 2, shape: 'ember', glow: true });
      game.fx.addRing({ x: ox, y: oy, r0: 18, r1: 76, life: 0.26, color: '#ff9f63', width: 5, aspect: 1, fill: false, add: true });
      game.audio.play('skill');
    }

    _slamImpact(game) {
      var cx = this.x;
      var fx = game.fx;
      fx.addRing({ x: cx, y: Z.GROUND, r0: 34, r1: 276, life: 0.56, color: '#ffc16f', width: 13, aspect: 0.26, fill: true });
      fx.addRing({ x: cx, y: Z.GROUND, r0: 18, r1: 208, life: 0.36, color: '#fff0c1', width: 7, aspect: 0.26, fill: false });
      fx.addRing({ x: cx, y: Z.GROUND, r0: 60, r1: 330, life: 0.72, color: '#e25e44', width: 5, aspect: 0.23, fill: false });
      fx.groundCracks(cx, 238, 12, '#ffbf6e');
      fx.burst(cx, Z.GROUND - 10, { count: 34, colors: ['#f5d6ae', '#8d8279', '#ffb05e', '#e96746', '#4c4650'], angle: -Math.PI / 2, spread: 1.36, speed: 470, minSpeed: 90, life: [0.4, 0.95], size: 9, gravity: 1200, drag: 1.0, shape: 'shard', glow: false, jitter: 32 });
      fx.burst(cx, Z.GROUND - 24, { count: 24, colors: ['#ffd38e', '#ff7d4e', '#ffedc4'], angle: -Math.PI / 2, spread: 1.25, speed: 320, minSpeed: 60, life: [0.4, 0.9], size: 7, gravity: -60, drag: 1.3, shape: 'ember', glow: true, jitter: 24 });
      fx.burst(cx, Z.GROUND - 25, { count: 20, colors: ['#d1b39c', '#897a72'], angle: -Math.PI / 2, spread: 1.3, speed: 170, minSpeed: 30, life: [0.5, 1.05], size: 22, gravity: -70, drag: 2.1, shape: 'smoke', glow: false, alpha: 0.32, jitter: 26 });
      game.shake = Math.max(game.shake, 24);
      game.audio.play('bossSlam');
      game.tryHitPlayer({ x1: cx - 230, x2: cx + 230, y1: Z.GROUND - 94, y2: Z.GROUND + 24 }, 28 + this.phase * 2, { sourceX: cx, knockX: 540, lift: 390 });
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      var p = game.player;
      var dx = p.x - this.x, dist = Math.abs(dx);
      var pAlive = p.action !== 'dead';

      switch (this.state) {
        case 'intro': {
          var landed = this._physics(dt, game, true);
          if ((landed || this.onGround) && !this.introFx) {
            this.introFx = true;
            game.fx.addRing({ x: this.x, y: Z.GROUND, r0: 26, r1: 220, life: 0.48, color: '#ffba70', width: 10, aspect: 0.25, fill: true });
            game.fx.groundCracks(this.x, 180, 8, '#c58d61');
            game.fx.dust(this.x, Z.GROUND, 1, 18, '#bfa189');
            game.fx.burst(this.x, Z.GROUND - 30, { count: 24, colors: ['#ffca82', '#ff8353', '#fff0cf'], angle: -Math.PI / 2, spread: 1.3, speed: 300, minSpeed: 40, life: [0.4, 0.85], size: 7, gravity: -20, drag: 1.6, shape: 'ember', glow: true });
            game.shake = Math.max(game.shake, 17);
            game.audio.play('bossSlam');
          }
          if (this.stateTime >= 1.45) {
            this._setState('chase');
            this.cooldown = 0.42;
            this.invuln = 0;
          }
          break;
        }
        case 'chase': {
          this.face = dx >= 0 ? 1 : -1;
          var desired = pAlive && dist > 190 ? this.face * this.speed : 0;
          this.vx = Z.damp(this.vx, desired, 8, dt);
          this._physics(dt, game, false);
          if (pAlive && this.cooldown <= 0) {
            this._startPattern(this._choosePattern(dist), game);
          }
          break;
        }
        case 'swipeWind': {
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.22) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          var wind = this.phase === 1 ? 0.52 : this.phase === 2 ? 0.44 : 0.36;
          if (this.stateTime >= wind) {
            this._setState('swipeHit');
            this.vx = this.face * 130;
            game.audio.play('swing', { stage: 4 });
            game.fx.dust(this.x, Z.GROUND, this.face, 5, '#d3ab87');
          }
          break;
        }
        case 'swipeHit': {
          this.vx = Z.damp(this.vx, 0, 8, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.025 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._swipeBox(), 19 + this.phase * 2, { sourceX: this.x, knockX: 400 + this.phase * 35, lift: 260 + this.phase * 20 });
          }
          if (this.stateTime >= 0.22) this._setState('swipeRec');
          break;
        }
        case 'swipeRec':
          this.vx = Z.damp(this.vx, 0, 11, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= (this.phase === 3 ? 0.52 : 0.66)) {
            this._setState('chase');
            this.cooldown = this.phase === 1 ? 0.95 : this.phase === 2 ? 0.72 : 0.50;
          }
          break;
        case 'orbsWind': {
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.3) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.62) {
            this._fireOrbs(game);
            this._setState('orbsRec');
          }
          break;
        }
        case 'orbsRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= (this.phase === 3 ? 0.52 : 0.72)) {
            this._setState('chase');
            this.cooldown = this.phase === 2 ? 0.66 : 0.48;
          }
          break;
        case 'slamCrouch':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.13) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.28) {
            var tx = Z.clamp(p.x + Z.clamp(p.vx * 0.22, -90, 90), 210, 1070);
            var flight = 0.68;
            this.vx = Z.clamp((tx - this.x) / flight, -590, 590);
            this.vy = -Z.GRAVITY * flight / 2;
            this.targetX = Z.clamp(this.x + this.vx * flight, 210, 1070);
            this.onGround = false;
            this.slamFx = false;
            this._setState('slamAir');
            game.audio.play('dodge');
          }
          break;
        case 'slamAir': {
          var wasAir = !this.onGround;
          this.vy += Z.GRAVITY * dt;
          this.x += this.vx * dt;
          this.y += this.vy * dt;
          if (this.y >= Z.GROUND) {
            this.y = Z.GROUND;
            this.vx = 0; this.vy = 0;
            this.onGround = true;
            this._setState('slamRec');
            this._slamImpact(game);
          } else {
            this.onGround = false;
          }
          if (this.stateTime > 1.4) { this.y = Z.GROUND; this._setState('slamRec'); this._slamImpact(game); }
          break;
        }
        case 'slamRec':
          this.vx = 0;
          this._physics(dt, game, false);
          if (this.stateTime >= (this.phase === 3 ? 0.64 : 0.82)) {
            this._setState('chase');
            this.cooldown = this.phase === 1 ? 0.85 : 0.55;
          }
          break;
        case 'comboWind': {
          this.vx = Z.damp(this.vx, this.face * 90, 7, dt);
          if (this.stateTime < 0.10) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.28) {
            this._setState('comboHit');
            game.audio.play('swing', { stage: 3 });
          }
          break;
        }
        case 'comboHit': {
          this.vx = Z.damp(this.vx, 0, 9, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.018 && !this.attackHit) {
            this.attackHit = true;
            var last = this.comboCount >= 2;
            game.tryHitPlayer(this._swipeBox(), last ? 24 : 15, { sourceX: this.x, knockX: last ? 360 : 150, lift: last ? 330 : 90 });
          }
          if (this.stateTime >= 0.16) {
            if (this.comboCount < 2) {
              this.comboCount += 1;
              this._setState('comboWind');
              this.vx = this.face * 150;
            } else {
              this._setState('comboRec');
            }
          }
          break;
        }
        case 'comboRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.62) {
            this._setState('chase');
            this.cooldown = 0.56;
          }
          break;
        case 'roar':
          this.vx = 0;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.22 && !this.roarFx) {
            this.roarFx = true;
            game.fx.addRing({ x: this.x, y: Z.GROUND, r0: 28, r1: 340, life: 0.64, color: this.phase === 3 ? '#ffd27d' : '#ff9766', width: 12, aspect: 0.24, fill: true });
            game.fx.addRing({ x: this.x, y: Z.GROUND, r0: 46, r1: 460, life: 0.82, color: this.phase === 3 ? '#ffedb7' : '#ffb27e', width: 5, aspect: 0.22, fill: false });
            game.fx.groundCracks(this.x, 240, 12, this.phase === 3 ? '#ffd693' : '#ef9565');
            game.fx.burst(this.x, this.y - 120, { count: 40, colors: this.phase === 3 ? ['#fff0c0', '#ffc569', '#ff884e'] : ['#ffd196', '#ff8f63', '#cf5047'], speed: 470, minSpeed: 70, life: [0.4, 0.95], size: 8, gravity: -30, drag: 1.4, shape: 'ember', glow: true, jitter: 40 });
            game.fx.burst(this.x, Z.GROUND - 25, { count: 14, colors: ['#c9b5a1', '#766962'], angle: -Math.PI / 2, spread: 1.2, speed: 160, minSpeed: 30, life: [0.5, 1.0], size: 24, gravity: -50, drag: 2, shape: 'smoke', glow: false, alpha: 0.3, jitter: 60 });
            game.shake = Math.max(game.shake, 19);
            game.audio.play('bossRoar');
            if (pAlive && Math.abs(p.x - this.x) < 230) {
              p.vx += Z.sign(p.x - this.x) * 360;
            }
          }
          if (this.stateTime >= 1.02) {
            this._setState('chase');
            this.cooldown = 0.45;
          }
          break;
        case 'broken':
          this.vx = Z.damp(this.vx, 0, 15, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= this.brokenDuration) {
            this._setState('chase');
            this.cooldown = 0.68;
            this.poise = 0;
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  function spawnEnemy(game, type, x) {
    switch (type) {
      case 'scout': return new ScoutEnemy(game, x);
      case 'archer': return new ArcherEnemy(game, x);
      case 'brute': return new BruteEnemy(game, x);
      case 'boss': return new BossEnemy(game, x);
      default: return new ScoutEnemy(game, x);
    }
  }

  Z.Enemy = Enemy;
  Z.ScoutEnemy = ScoutEnemy;
  Z.ArcherEnemy = ArcherEnemy;
  Z.BruteEnemy = BruteEnemy;
  Z.BossEnemy = BossEnemy;
  Z.ENEMY_DEFS = DEFS;
  Z.spawnEnemy = spawnEnemy;
})();
