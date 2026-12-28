/* 造梦西游 V1.0 — 赤魇妖王（DATA-04：自旧 BossEnemy 拆出；行为/数值不变） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || !Z.BossEnemyBase) throw new Error('bosses/chiyan.js 必须在 js/bossbase.js 之后加载。');

  class ChiyanBoss extends Z.BossEnemyBase {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.chiyan, x);
      this.x = Z.clamp(x, 420, 1130);
      this.y = Z.GROUND - 150;
      this.vx = 0; this.vy = 0;
      this.onGround = false;
      this.face = -1;
      this.comboCount = 0;
      this.patternIndex = 0;
      this.lastPattern = '';
      this.targetX = this.x;
      this.introFx = false;
      this.slamFx = false;
      this.speed = 138;
    }

    _onPhaseChanged(game) {
      this.comboCount = 0;
      this.speed = this.phase === 2 ? 158 : 180;
    }

    _onBroken(game) {
      this.comboCount = 0;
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
          this.updateBroken(dt, game);
          break;
        default:
          this._setState('chase');
      }
    }
  }

  Z.ChiyanBoss = ChiyanBoss;
  /* DATA-04 过渡兼容别名：旧测试/调试可直接取用；后续可按计划移除。 */
  Z.BossEnemy = ChiyanBoss;
  if (typeof Z.registerEnemyClass === 'function') Z.registerEnemyClass('chiyan', ChiyanBoss);
})();
