/* 造梦西游 V1.0 — 巨灵神（CH1-03）：开山斧 / 力拔山 / 双斧连扫 / 落石，2 阶段 */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || !Z.BossEnemyBase) throw new Error('bosses/juling.js 必须在 js/bossbase.js 之后加载。');

  class JulingBoss extends Z.BossEnemyBase {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.juling, x);
      this.x = Z.clamp(x, 420, 1130);
      this.y = Z.GROUND;
      this.vx = 0; this.vy = 0;
      this.onGround = true;
      this.face = -1;
      this.speed = 126;
      this.patternIndex = 0;
      this.lastPattern = '';
      this.targetX = this.x;
      this.introFx = false;
      this.roarFx = false;
      this.rocks = [];
      this.attackHit = false;
    }

    _onPhaseChanged(game) {
      this.speed = this.phase === 2 ? 145 : 126;
      this.invuln = 1.10;
      this.rocks = [];
    }

    _onBroken(game) {
      this.rocks = [];
    }

    _attackBox(reach, height) {
      var back = 12;
      var x1 = this.face > 0 ? this.x - back : this.x - reach;
      return { x1: x1, x2: x1 + reach + back, y1: this.y - height, y2: this.y + 18 };
    }

    _chooseMove(dist) {
      var pool;
      if (this.phase === 1) pool = dist > 250 ? ['leap', 'axe'] : ['axe', 'leap'];
      else pool = dist < 230 ? ['sweep', 'leap', 'rocks', 'axe'] : ['rocks', 'leap', 'sweep', 'axe'];
      var pick = pool[0];
      for (var k = 0; k < pool.length; k++) {
        var cand = pool[(this.patternIndex + k) % pool.length];
        if (cand !== this.lastPattern || k === pool.length - 1) {
          pick = cand;
          this.patternIndex = (this.patternIndex + k + 1) % pool.length;
          break;
        }
      }
      return pick;
    }

    _startMove(move, game) {
      this.lastPattern = move;
      this.attackHit = false;
      this.vx = 0;
      if (move === 'axe') this._setState('axeWind');
      else if (move === 'leap') this._setState('leapCrouch');
      else if (move === 'sweep') this._setState('sweepWind1');
      else { this._prepareRocks(game); this._setState('rocksWind'); }
    }

    _startLeap(game) {
      var p = game.player;
      var tx = Z.clamp(p.x + Z.clamp(p.vx * 0.16, -80, 80), 210, 1070);
      var flight = 0.55;
      this.vx = Z.clamp((tx - this.x) / flight, -660, 660);
      this.vy = -Z.GRAVITY * flight / 2;
      this.targetX = Z.clamp(this.x + this.vx * flight, 210, 1070);
      this.face = tx >= this.x ? 1 : -1;
      this.onGround = false;
      this.y = Z.GROUND;
      this._setState('leapAir');
      game.audio.play('dodge');
    }

    _land(game) {
      var radius = this.phase === 2 ? 180 : 170;
      var damage = this.phase === 2 ? 24 : 22;
      var fx = game.fx;
      fx.addRing({ x: this.x, y: Z.GROUND, r0: 30, r1: radius + 90, life: 0.5, color: '#ffc16f', width: 12, aspect: 0.25, fill: true });
      fx.addRing({ x: this.x, y: Z.GROUND, r0: 18, r1: radius, life: 0.34, color: '#fff0c1', width: 6, aspect: 0.25, fill: false });
      fx.groundCracks(this.x, radius, 10, '#ffbf6e');
      fx.dust(this.x, Z.GROUND, 1, 18, '#c9b49c');
      game.shake = Math.max(game.shake, 22);
      game.audio.play('bossSlam');
      game.tryHitPlayer({ x1: this.x - radius, x2: this.x + radius, y1: Z.GROUND - 100, y2: Z.GROUND + 22 }, damage, { sourceX: this.x, knockX: 520, lift: 380 });
      this._setState('leapRec');
    }

    _prepareRocks(game) {
      var p = game.player;
      var offsets = [-210, -105, 0, 105, 210];
      this.rocks = [];
      for (var i = 0; i < offsets.length; i++) {
        this.rocks.push({ x: Z.clamp(p.x + offsets[i], 110, 1170), timer: 0.75 + i * 0.18, hit: false, impact: 0 });
      }
    }

    _updateRocks(dt, game) {
      for (var i = 0; i < this.rocks.length; i++) {
        var r = this.rocks[i];
        if (r.impact > 0) r.impact = Math.max(0, r.impact - dt);
        if (r.hit) continue;
        r.timer -= dt;
        if (r.timer > 0) continue;
        r.hit = true;
        r.impact = 0.28;
        game.tryHitPlayer({ x1: r.x - 70, x2: r.x + 70, y1: Z.GROUND - 120, y2: Z.GROUND + 22 }, 16, { sourceX: r.x, knockX: 240, lift: 0 });
        game.fx.addRing({ x: r.x, y: Z.GROUND, r0: 12, r1: 94, life: 0.3, color: '#ffbf7e', width: 7, aspect: 0.27, fill: true });
        game.fx.dust(r.x, Z.GROUND, 1, 10, '#b9a58f');
        game.shake = Math.max(game.shake, 7);
        game.audio.play('bossSlam');
      }
    }

    _rocksFinished() {
      if (!this.rocks.length) return true;
      for (var i = 0; i < this.rocks.length; i++) if (!this.rocks[i].hit) return false;
      return this.stateTime >= 0.75 + (this.rocks.length - 1) * 0.18 + 0.28;
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      if (this.state === 'hurt') { this._updateHurt(dt, game); return; }
      var p = game.player, dx = p.x - this.x, dist = Math.abs(dx), pAlive = p.action !== 'dead';

      switch (this.state) {
        case 'intro':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 1.0) {
            this._setState('chase');
            this.cooldown = 0.35;
            this.invuln = 0;
          }
          break;
        case 'chase': {
          this.face = dx >= 0 ? 1 : -1;
      var desired = pAlive && dist > 170 ? this.face * this.moveSpeed : 0;
          this.vx = Z.damp(this.vx, desired, 8, dt);
          this._physics(dt, game, false);
          if (pAlive && this.cooldown <= 0) this._startMove(this._chooseMove(dist), game);
          break;
        }
        case 'axeWind':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.24) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.62) {
            this._setState('axeHit');
            this.vx = this.face * 120;
            game.audio.play('swing', { stage: 4 });
            game.fx.dust(this.x, Z.GROUND, this.face, 4, '#cdbb9d');
          }
          break;
        case 'axeHit':
          this.vx = Z.damp(this.vx, 0, 8, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.05 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._attackBox(210, 190), this.phase === 2 ? 20 : 18, { sourceX: this.x, knockX: 360, lift: 220 });
          }
          if (this.stateTime >= 0.24) this._setState('axeRec');
          break;
        case 'axeRec':
          this.vx = Z.damp(this.vx, 0, 11, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.55) {
            this._setState('chase');
            this.cooldown = Z.rand(this.phase === 2 ? 0.65 : 0.85, this.phase === 2 ? 0.85 : 1.1);
          }
          break;
        case 'leapCrouch':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.20) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= (this.phase === 2 ? 0.40 : 0.48)) this._startLeap(game);
          break;
        case 'leapAir':
          this.vy += Z.GRAVITY * dt;
          this.x = Z.clamp(this.x + this.vx * dt, 120, 1160);
          this.y += this.vy * dt;
          if (this.y >= Z.GROUND) {
            this.y = Z.GROUND; this.vx = 0; this.vy = 0; this.onGround = true;
            this._land(game);
          } else {
            this.onGround = false;
          }
          if (this.stateTime > 1.25) {
            this.y = Z.GROUND; this.vx = 0; this.vy = 0; this.onGround = true;
            this._land(game);
          }
          break;
        case 'leapRec':
          this.vx = 0;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.70) {
            this._setState('chase');
            this.cooldown = Z.rand(this.phase === 2 ? 0.65 : 0.85, this.phase === 2 ? 0.85 : 1.1);
          }
          break;
        case 'sweepWind1':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.22) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.52) {
            this._setState('sweepHit1');
            this.vx = this.face * 100;
            game.audio.play('swing', { stage: 3 });
          }
          break;
        case 'sweepHit1':
          this.vx = Z.damp(this.vx, 0, 8, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.05 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._attackBox(220, 190), 20, { sourceX: this.x, knockX: 380, lift: 160 });
          }
          if (this.stateTime >= 0.24) { this._setState('sweepWind2'); this.vx = 0; }
          break;
        case 'sweepWind2':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.12) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.30) {
            this._setState('sweepHit2');
            this.vx = this.face * 100;
            game.audio.play('swing', { stage: 3 });
          }
          break;
        case 'sweepHit2':
          this.vx = Z.damp(this.vx, 0, 8, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.05 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._attackBox(220, 190), 20, { sourceX: this.x, knockX: 380, lift: 160 });
          }
          if (this.stateTime >= 0.24) this._setState('sweepRec');
          break;
        case 'sweepRec':
          this.vx = Z.damp(this.vx, 0, 11, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.50) {
            this._setState('chase');
            this.cooldown = Z.rand(0.65, 0.85);
          }
          break;
        case 'rocksWind':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.32) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          this._updateRocks(dt, game);
          if (this._rocksFinished()) {
            this.rocks = [];
            this._setState('rocksRec');
          }
          break;
        case 'rocksRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.35) {
            this._setState('chase');
            this.cooldown = Z.rand(0.65, 0.85);
          }
          break;
        case 'roar':
          this.vx = 0;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.22 && !this.roarFx) {
            this.roarFx = true;
            game.fx.addRing({ x: this.x, y: Z.GROUND, r0: 28, r1: 360, life: 0.64, color: '#ffd27d', width: 12, aspect: 0.24, fill: true });
            game.fx.addRing({ x: this.x, y: Z.GROUND, r0: 46, r1: 480, life: 0.82, color: '#ffedb7', width: 5, aspect: 0.22, fill: false });
            game.fx.groundCracks(this.x, 250, 12, '#ffd693');
            game.shake = Math.max(game.shake, 19);
            game.audio.play('bossRoar');
          }
          if (this.stateTime >= 1.0) {
            this._setState('chase');
            this.cooldown = 0.45;
          }
          break;
        case 'broken':
          this.updateBroken(dt, game);
          break;
        default:
          this._setState('chase');
      }
    }
  }

  Z.JulingBoss = JulingBoss;
  if (typeof Z.registerEnemyClass === 'function') Z.registerEnemyClass('juling', JulingBoss);
})();
