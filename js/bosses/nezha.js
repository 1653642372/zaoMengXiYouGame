/* 造梦西游 V1.0 — 哪吒三太子（CH2-03）：莲花化身 / 三头六臂 / 业火红莲，3 阶段 */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || !Z.BossEnemyBase) throw new Error('bosses/nezha.js 必须在 js/bossbase.js 之后加载。');

  class NezhaBoss extends Z.BossEnemyBase {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.nezha, x);
      this.x = Z.clamp(x, 420, 1130);
      this.y = Z.GROUND;
      this.vx = 0; this.vy = 0;
      this.onGround = true;
      this.face = -1;
      this.speed = def && def.speed ? def.speed : 150;
      this.patternIndex = 0;
      this.lastPattern = '';
      this.introFx = false;
      this.roarFx = false;
      this.attackHit = false;
      /* 连刺/乾坤圈/业火红莲运行态 */
      this.moveId = '';
      this.strikesTotal = 0;
      this.strikesFired = 0;
      this.strikeInterval = 0.16;
      this.strikeReach = 240;
      this.strikeTimes = [];
      this.ringsFired = 0;
      this.chargeStartX = this.x;
      this.chargeTargetX = this.x;
      this.dashMax = 600;
      this.fireZones = [];
    }

    _onPhaseChanged(game) {
      this.speed = this.phase === 2 ? 162 : 178;
      this.invuln = this.phase === 2 ? 1.0 : 1.1;
      this.roarDuration = this.phase === 2 ? 1.0 : 1.1;
      this.attackHit = false;
      this.strikesFired = 0;
      if (game && game.groundZones) game.groundZones = game.groundZones.filter((z) => z.owner !== this);
    }

    _onBroken(game) {
      this.attackHit = false;
      this.strikesFired = 0;
    }

    _cooldown() {
      return this.phase === 1 ? Z.rand(0.75, 1.0) : this.phase === 2 ? Z.rand(0.6, 0.8) : Z.rand(0.45, 0.65);
    }

    _attackBox(reach, height) {
      var back = 10;
      var x1 = this.face > 0 ? this.x - back : this.x - reach;
      return { x1: x1, x2: x1 + reach + back, y1: this.y - height, y2: this.y };
    }

    _trySector(radius, halfAngle, centerY, damage, opts, game) {
      var p = game.player;
      if (!p || !p.isAlive()) return false;
      var hb = p.getHurtBox();
      var cx = this.x + this.face * 18;
      var samples = [
        [p.x, (hb.y1 + hb.y2) * 0.5],
        [(hb.x1 * 0.6 + hb.x2 * 0.4), (hb.y1 + hb.y2) * 0.5],
        [(hb.x2 * 0.6 + hb.x1 * 0.4), (hb.y1 + hb.y2) * 0.5]
      ];
      var hit = false;
      for (var i = 0; i < samples.length; i++) {
        var dx = samples[i][0] - cx, dy = samples[i][1] - centerY;
        var d = Math.hypot(dx, dy);
        if (d > radius) continue;
        var rel = Math.abs(Math.atan2(dy, dx * this.face));
        if (rel <= halfAngle) { hit = true; break; }
      }
      if (!hit) return false;
      game.tryHitPlayer(hb, damage, opts);
      return true;
    }

    _chooseMove(dist) {
      var pool;
      if (this.phase === 1) pool = dist > 270 ? ['ring', 'spear', 'sash'] : dist < 150 ? ['sash', 'spear', 'ring'] : ['spear', 'ring', 'sash'];
      else if (this.phase === 2) pool = dist > 330 ? ['ring', 'charge', 'spear', 'triple', 'sash'] : dist < 170 ? ['sash', 'triple', 'spear', 'charge', 'ring'] : ['triple', 'ring', 'charge', 'sash', 'spear'];
      else pool = dist > 360 ? ['lotus', 'ring', 'charge', 'spear', 'quad', 'triple'] : ['lotus', 'quad', 'triple', 'charge', 'ring', 'spear'];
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
      this.moveId = move;
      this.attackHit = false;
      this.vx = 0;
      this.strikesFired = 0;
      this._windBase = 0;
      if (move === 'spear') this._setState('spearWind');
      else if (move === 'ring') this._setState('ringWind');
      else if (move === 'sash') this._setState('sashWind');
      else if (move === 'triple' || move === 'quad') {
        this.strikesTotal = move === 'triple' ? 3 : 4;
        this.strikeInterval = move === 'triple' ? 0.16 : 0.14;
        this.strikeReach = move === 'triple' ? 240 : 260;
        this.strikeTimes = [];
        var wind = move === 'triple' ? 0.50 : 0.45;
        this._windBase = wind;
        for (var i = 0; i < this.strikesTotal; i++) this.strikeTimes.push(wind + i * this.strikeInterval);
        this._setState('thrustWind');
      } else if (move === 'charge') {
        this.face = game.player.x >= this.x ? 1 : -1;
        this._setState('chargeWind');
      } else if (move === 'lotus') {
        this._prepareFireZones(game);
        this._setState('lotusWind');
      }
    }

    _ringSpec() {
      if (this.phase === 1) return { count: 1, spread: 0, windup: 0.58, damage: 16, speed: 480, radius: 22, range: 560 };
      if (this.phase === 2) return { count: 3, spread: 0.25, windup: 0.60, damage: 14, speed: 480, radius: 22, range: 560 };
      return { count: 5, spread: 0.40, windup: 0.55, damage: 12, speed: 480, radius: 22, range: 560 };
    }

    _fireRings(game) {
      var spec = this._ringSpec();
      var p = game.player;
      var ox = this.x + this.face * 36, oy = this.y - 118;
      var tx = p.x, ty = p.y - p.h * 0.55;
      var base = Math.atan2(ty - oy, tx - ox);
      this.ringsFired = spec.count;
      for (var i = 0; i < spec.count; i++) {
        var offset = spec.count === 1 ? 0 : (i / (spec.count - 1) - 0.5) * 2 * spec.spread;
        var a = base + offset;
        game.spawnEnemyProjectile('ringDisc', ox, oy, Math.cos(a) * spec.speed, Math.sin(a) * spec.speed, spec.damage, {
          radius: spec.radius, life: spec.range / spec.speed, sourceX: this.x, knockX: 260, lift: 140, owner: this, phase: this.phase, range: spec.range, onceOnly: true
        });
      }
      game.fx.burst(ox, oy, { count: 12, colors: ['#ffe8a3', '#ff9b54', '#ffd6e0'], speed: 220, minSpeed: 40, life: [0.2, 0.42], size: 5, gravity: 20, drag: 2, shape: 'ember', glow: true });
      game.audio.play('skill');
    }

    _prepareFireZones(game) {
      var p = game.player;
      var offsets = [-150, 0, 150];
      this.fireZones = [];
      for (var i = 0; i < offsets.length; i++) {
        this.fireZones.push({ x: Z.clamp(p.x + offsets[i], Z.LEFT + 110, Z.RIGHT - 110), r: 100, warm: 0.8, timer: 0.8, burning: false, ticks: 0, life: 2.0, tickTimer: 0 });
      }
    }

    updateFireZones(dt, game) {
      /* 火区由哪吒持有并在非死亡/非破势打断期间持续燃烧；独立逐 tick 更新便于测试与绘制。 */
      var p = game.player;
      for (var i = this.fireZones.length - 1; i >= 0; i--) {
        var z = this.fireZones[i];
        if (!z.burning) {
          z.timer -= dt;
          if (z.timer <= 0) {
            z.burning = true;
            z.timer = z.life;
            z.tickTimer = 0;
            game.fx.addRing({ x: z.x, y: Z.GROUND, r0: 14, r1: z.r + 24, life: 0.36, color: '#ff6d5a', width: 8, aspect: 0.27, fill: true });
          }
          continue;
        }
        z.timer -= dt;
        z.tickTimer += dt;
        if (z.tickTimer >= 0.5) {
          z.tickTimer -= 0.5;
          z.ticks++;
          if (p.isAlive()) {
            var dx = p.x - z.x;
            var lowEnough = p.y >= Z.GROUND - 96;
            if (Math.abs(dx) <= z.r && lowEnough) {
              p.takeHit(6, z.x, { knockX: 0, lift: 0, source: 'fireLotus', zoneDamage: true }, game);
            }
          }
        }
        if (z.timer <= 0) {
          game.fx.burst(z.x, Z.GROUND - 8, { count: 8, colors: ['#ff8a5b', '#ffd27d'], speed: 90, minSpeed: 20, life: [0.25, 0.45], size: 5, gravity: -90, drag: 1.5, shape: 'ember', glow: true });
          this.fireZones.splice(i, 1);
        }
      }
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') {
        if (this.fireZones.length) this.fireZones = [];
        this._updateDead(dt, game);
        return;
      }
      this.updateFireZones(dt, game);
      var p = game.player, dx = p.x - this.x, dist = Math.abs(dx), pAlive = p.action !== 'dead';

      switch (this.state) {
        case 'intro':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 1.0) {
            this._setState('chase');
            this.cooldown = 0.40;
            this.invuln = 0;
          }
          break;
        case 'chase': {
          this.face = dx >= 0 ? 1 : -1;
          var desired = pAlive && dist > 175 ? this.face * this.moveSpeed : 0;
          this.vx = Z.damp(this.vx, desired, 8, dt);
          this._physics(dt, game, false);
          if (pAlive && this.cooldown <= 0) this._startMove(this._chooseMove(dist), game);
          break;
        }
        case 'spearWind':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.22) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.52) {
            this._setState('spearHit');
            this.vx = this.face * 190;
            game.audio.play('swing', { stage: 4 });
            game.fx.dust(this.x, Z.GROUND, this.face, 4, '#c8b39c');
          }
          break;
        case 'spearHit':
          this.vx = Z.damp(this.vx, 0, 9, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.025 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._attackBox(260, 72), 20, { sourceX: this.x, knockX: 400, lift: 220 });
          }
          if (this.stateTime >= 0.20) this._setState('spearRec');
          break;
        case 'spearRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.45) { this._setState('chase'); this.cooldown = this._cooldown(); }
          break;
        case 'ringWind':
          this.vx = Z.damp(this.vx, 0, 16, dt);
          if (this.stateTime < 0.25) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= this._ringSpec().windup) {
            this._fireRings(game);
            this._setState('ringRec');
          }
          break;
        case 'ringRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.45) { this._setState('chase'); this.cooldown = this._cooldown(); }
          break;
        case 'sashWind':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.24) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.55) {
            this._setState('sashHit');
            this.vx = this.face * 110;
            game.audio.play('swing', { stage: 3 });
          }
          break;
        case 'sashHit':
          this.vx = Z.damp(this.vx, 0, 9, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.025 && !this.attackHit) {
            this.attackHit = true;
            this._trySector(190, 0.70, this.y - 82, 15, { sourceX: this.x, knockX: 300, lift: 100 }, game);
            game.fx.slashes.push({ kind: 'arc', x: this.x + this.face * 30, y: this.y - 86, face: this.face, radius: 155, startAngle: -0.95, endAngle: 0.85, width: 16, life: 0.24, max: 0.24, color: '#ff6f91', core: '#ffe3ec', glow: true });
          }
          if (this.stateTime >= 0.20) this._setState('sashRec');
          break;
        case 'sashRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.45) { this._setState('chase'); this.cooldown = this._cooldown(); }
          break;
        case 'thrustWind':
        case 'thrustSeries': {
          this.vx = Z.damp(this.vx, 0, 14, dt);
          if (this.state === 'thrustWind' && this.stateTime < 0.20) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          var elapsed = this.state === 'thrustWind' ? this.stateTime : this.stateTime + this._windBase;
          var nextTime = this.strikesFired < this.strikesTotal ? this._windBase + this.strikesFired * this.strikeInterval : Infinity;
          while (this.strikesFired < this.strikesTotal && elapsed >= nextTime - 1e-6) {
            this.strikesFired++;
            game.tryHitPlayer(this._attackBox(this.strikeReach, 60), 14, { sourceX: this.x, knockX: 240, lift: 100 });
            game.fx.burst(this.x + this.face * (this.strikeReach - 40), this.y - 42, { count: 6, colors: ['#ffd98a', '#ff7654', '#fff4d6'], speed: 200, minSpeed: 30, life: [0.12, 0.26], size: 5, gravity: 0, drag: 2, shape: 'ember', glow: true, jitter: 6 });
            game.audio.play('swing', { stage: this.strikesFired });
            nextTime = this._windBase + this.strikesFired * this.strikeInterval;
          }
          if (this.strikesFired >= this.strikesTotal) {
            this._setState('thrustRec');
          } else if (this.state === 'thrustWind' && this.stateTime >= this.strikeTimes[0]) {
            /* 首刺已执行，切到逐刺状态并用累计偏移保证后续间隔精确。 */
            this._windBase = this.strikeTimes[0];
            this.state = 'thrustSeries';
            this.stateTime = 0;
          }
          break;
        }
        case 'thrustRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.45) { this._setState('chase'); this.cooldown = this._cooldown(); }
          break;
        case 'chargeWind':
          this.vx = Z.damp(this.vx, 0, 18, dt);
          if (this.stateTime < 0.24) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.60) {
            this.chargeStartX = this.x;
            this.chargeTargetX = Z.clamp(this.x + this.face * this.dashMax, Z.LEFT + 52, Z.RIGHT - 52);
            this._setState('chargeRun');
            game.audio.play('skill');
            game.fx.dust(this.x, Z.GROUND, this.face, 8, '#d8b59a');
          }
          break;
        case 'chargeRun': {
          this.vx = this.face * 720;
          var prevX = this.x;
          this.x += this.vx * dt;
          this.x = Z.clamp(this.x, Z.LEFT + 52, Z.RIGHT - 52);
          if ((this.face > 0 && this.x >= this.chargeTargetX) || (this.face < 0 && this.x <= this.chargeTargetX)) {
            this.x = this.chargeTargetX;
            this.vx = 0;
            this._setState('chargeRec');
          }
          var cx = (prevX + this.x) * 0.5;
          var cbox = { x1: cx - 48, x2: cx + 48, y1: this.y - 90, y2: this.y };
          if (game.tryHitPlayer(cbox, 22, { sourceX: this.x, knockX: 420, lift: 160 })) this.vx = 0;
          game.fx.dust(this.x, Z.GROUND, this.face, 2, '#ff9b63');
          break;
        }
        case 'chargeRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.45) { this._setState('chase'); this.cooldown = this._cooldown(); }
          break;
        case 'lotusWind':
          this.vx = Z.damp(this.vx, 0, 16, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.80) {
            this._setState('lotusRec');
            game.audio.play('phase');
          }
          break;
        case 'lotusRec':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.45) { this._setState('chase'); this.cooldown = this._cooldown(); }
          break;
        case 'roar':
          this.vx = 0;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.2 && !this.roarFx) {
            this.roarFx = true;
            game.fx.addRing({ x: this.x, y: Z.GROUND, r0: 24, r1: 340, life: 0.56, color: this.phase === 3 ? '#ff7a59' : '#ffd27d', width: 11, aspect: 0.24, fill: true });
            game.fx.addRing({ x: this.x, y: Z.GROUND, r0: 40, r1: 460, life: 0.72, color: '#fff0b8', width: 4, aspect: 0.22, fill: false });
            game.fx.groundCracks(this.x, 230, 10, this.phase === 3 ? '#ff8c5c' : '#ffd693');
            game.fx.burst(this.x, this.y - 110, { count: 32, colors: ['#fff3cf', '#ffc75a', '#ff6347', '#ff8fb3'], speed: 420, minSpeed: 60, life: [0.35, 0.85], size: 7, gravity: -40, drag: 1.4, shape: 'ember', glow: true, jitter: 36 });
            game.shake = Math.max(game.shake, 16);
            game.audio.play('bossRoar');
          }
          if (this.stateTime >= (this.roarDuration || (this.phase === 2 ? 1.0 : 1.1))) {
            this.invuln = 0;
            this._setState('chase');
            this.cooldown = 0.40;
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

  Z.NezhaBoss = NezhaBoss;
  if (typeof Z.registerEnemyClass === 'function') Z.registerEnemyClass('nezha', NezhaBoss);
})();
