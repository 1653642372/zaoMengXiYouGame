/* 造梦西游 V1.0 — Enemy 基类、三类小妖/精英与生成工厂（Boss 在 bossbase.js + bosses/chiyan.js） */
(function () {
  'use strict';
  var Z = window.ZMXY;

  class Enemy {
    constructor(game, def, x) {
      this.game = game;
      this.id = game.nextEntityId();
      this.type = def.id || def.type;
      this.artId = def.artId || def.id || def.type;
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
      this.wetTime = 0;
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
    /* 潮湿只降低移动/追击速度，不改攻击动作时序。 */
    get moveSpeed() { return this.speed * ((this.wetTime || 0) > 0 ? 0.8 : 1); }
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
      this.wetTime = Math.max(0, (this.wetTime || 0) - dt);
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
      var breakMul = wasBroken ? (this.boss ? 1.25 : 1.15) : 1;
      var wetMul = (this.wetTime || 0) > 0 ? 1.08 : 1;
      var extraMul = hit.extraMul || 1;
      var base = (hit.damage || 1) + (hit.flat || 0);
      var dmg = Math.max(1, Math.round(base * breakMul * wetMul * extraMul - (this.defense || 0)));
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
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.scout, x);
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
      if (dist > 112) desired = this.face * this.moveSpeed;
      else if (dist < 66) desired = -this.face * this.moveSpeed * 0.65;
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
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.archer, x);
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
      if (dist < 255) desired = -this.face * this.moveSpeed;
      else if (dist > 480) desired = this.face * this.moveSpeed * 0.9;
      else desired = this.face * this.moveSpeed * 0.12 * Math.sin(game.worldTime * 1.3 + this.seed);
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
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.brute, x);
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
      if (dist > 148) desired = this.face * this.moveSpeed;
      else if (dist < 84) desired = -this.face * this.moveSpeed * 0.35;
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

  function spawnEnemy(game, type, x) {
    var def = Z.ENEMY_DEFS[type];
    if (!def) throw new Error('未注册的敌人类型：' + type);
    var Ctor = Z.CONTENT.enemyClasses[def.classId];
    if (!Ctor) throw new Error('未注册的敌人行为类：' + def.classId);
    return new Ctor(game, def, x);
  }

  Z.Enemy = Enemy;
  Z.ScoutEnemy = ScoutEnemy;
  Z.ArcherEnemy = ArcherEnemy;
  Z.BruteEnemy = BruteEnemy;
  Z.spawnEnemy = spawnEnemy;
  if (typeof Z.registerEnemyClass === 'function') {
    Z.registerEnemyClass('scout', ScoutEnemy);
    Z.registerEnemyClass('archer', ArcherEnemy);
    Z.registerEnemyClass('brute', BruteEnemy);
  }
})();
