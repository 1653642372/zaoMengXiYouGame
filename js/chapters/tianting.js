/* 造梦西游 V1.0 — 第三章 · 天庭：南天兵 / 御剑仙官 / 金甲天将（CH3-02 正式 AI + 美术 + 预警） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || !Z.Enemy) throw new Error('js/chapters/tianting.js 必须在 js/enemies.js 之后加载。');
  if (!Z.Actors || !Z.Actors._helpers) throw new Error('js/chapters/tianting.js 必须在 js/actors.js 之后加载。');
  var H = Z.Actors._helpers;
  var ellipse = H.ellipse, circle = H.circle, clamp = H.clamp, easeOut = H.easeOut;
  var TAU = Math.PI * 2;

  /* ============================================================
     行为类
     ============================================================ */

  /* ---------------- 南天兵：银枪突刺；0.50s 蓄力，前方直线 180×50，17 伤害 ---------------- */
  class NantianBingEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.nantian_bing, x);
      this.y = Z.GROUND;
    }

    _thrustBox() {
      var reach = 180, back = 6, h = 50;
      var x1 = this.face > 0 ? this.x - back : this.x - reach;
      return { x1: x1, x2: x1 + reach + back, y1: this.y - 72, y2: this.y - 72 + h };
    }

    _beginThrust(game) {
      this._setState('thrust');
      this.attackHit = false;
      this.vx = this.face * 84;
      game.fx.dust(this.x, Z.GROUND, this.face, 3, '#a9cfe8');
      game.audio.play('swing', { stage: 1 });
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      if (this.state === 'hurt') { this._updateHurt(dt, game); return; }
      var p = game.player, dx = p.x - this.x, dist = Math.abs(dx), pAlive = p.action !== 'dead';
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
            if (dist > 108) desired = this.face * this.moveSpeed;
            else if (dist < 64) desired = -this.face * this.moveSpeed * 0.55;
          }
          this.vx = Z.damp(this.vx, desired, 11, dt);
          if (pAlive && dist < 158 && this.cooldown <= 0 && Math.abs((p.y - p.h * 0.5) - (this.y - this.h * 0.5)) < 120) {
            this._setState('windup');
            this.vx = 0;
          }
          this._physics(dt, game, false);
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 16, dt);
          if (this.stateTime < 0.22) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.50) this._beginThrust(game);
          break;
        case 'thrust':
          this.vx = Z.damp(this.vx, 0, 9, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.04 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._thrustBox(), 17, { sourceX: this.x, knockX: 300, lift: 100 });
            var tipX = this.x + this.face * 158, tipY = this.y - 50;
            game.fx.burst(tipX, tipY, { count: 5, colors: ['#fff4c4', '#ffd36e', '#cfe8f5'], speed: 170, minSpeed: 25, life: [0.12, 0.28], size: 4.5, gravity: 0, drag: 2, shape: 'spark', glow: true, jitter: 4 });
            game.audio.play('hit', { heavy: false, stage: 1 });
          }
          if (this.stateTime >= 0.24) this._setState('recover');
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.40) {
            this._setState('chase');
            this.cooldown = 0.9;
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 御剑仙官：双剑逐风；0.58s 蓄力，两把飞剑间隔 0.16s，460 速/12 半径/10 伤害 ---------------- */
  class YujianXianguanEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.yujian_xianguan, x);
      this.y = Z.GROUND;
      this.shotsFired = 0;
      this.shotInterval = 0.16;
      this.castTime = 0.58;
      this.predict = 0.18;
      this.swordSpeed = 460;
    }

    /* 出招时按玩家当前速度外推约 0.18s 的落点；测试可直接读 _aim 的 tx/ty/angle。 */
    _aim(game) {
      var p = game.player;
      var ox = this.x + this.face * 24, oy = this.y - 64;
      var tx = p.x + (p.vx || 0) * this.predict;
      var ty = (p.y - p.h * 0.55) + (p.vy || 0) * this.predict;
      return { ox: ox, oy: oy, tx: tx, ty: ty, angle: Math.atan2(ty - oy, tx - ox) };
    }

    _fireSword(game) {
      var a = this._aim(game);
      var speed = this.swordSpeed;
      game.spawnEnemyProjectile('flyingSword', a.ox, a.oy, Math.cos(a.angle) * speed, Math.sin(a.angle) * speed, 10, {
        radius: 12, life: 2.2, sourceX: this.x, knockX: 180, lift: 100, owner: this, onceOnly: true
      });
      this.shotsFired++;
      game.fx.burst(a.ox, a.oy, { count: 8, colors: ['#fff4c4', '#ffd36e', '#cfe8f5'], speed: 150, minSpeed: 25, life: [0.16, 0.34], size: 4.5, gravity: 0, drag: 2, shape: 'spark', glow: true });
      game.audio.play('orb');
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      if (this.state === 'hurt') { this._updateHurt(dt, game); return; }
      var p = game.player, dx = p.x - this.x, dist = Math.abs(dx), pAlive = p.action !== 'dead';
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
            if (dist < 235) desired = -this.face * this.moveSpeed;
            else if (dist > 470) desired = this.face * this.moveSpeed * 0.9;
            else desired = this.face * this.moveSpeed * 0.14 * Math.sin(game.worldTime * 1.4 + this.seed);
          }
          this.vx = Z.damp(this.vx, desired, 5.6, dt);
          this._physics(dt, game, false);
          if (pAlive && dist < 720 && this.cooldown <= 0) {
            this._setState('windup');
            this.vx = 0;
            this.shotsFired = 0;
          }
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          if (this.stateTime < 0.28) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= this.castTime) {
            this._setState('cast');
            this._fireSword(game);
          }
          break;
        case 'cast':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.shotsFired < 2 && this.stateTime >= this.shotInterval) {
            this._fireSword(game);
            this._setState('recover');
          }
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 10, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.50) {
            this._setState('chase');
            this.cooldown = 1.35;
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 金甲天将（精英）：戟扫 0.60s 扇形 190/0.72；震岳踏 0.80s 落点圈 190；破势 120 ---------------- */
  class JinjiaTianjiangEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.jinjia_tianjiang, x);
      this.y = Z.GROUND;
      this.staggerDuration = 1.15;
      this.attackKind = '';
      this.lastMove = '';
      this.sweepRadius = 190;
      this.sweepHalf = 0.72;
      this.sweepAhead = 18;
      this.slamRadius = 190;
      this.slamAhead = 80;
    }

    _chooseMove(dist) {
      if (dist > 210) return this.lastMove === 'slam' ? 'sweep' : 'slam';
      if (dist < 130) return this.lastMove === 'sweep' ? 'slam' : 'sweep';
      return this.lastMove === 'sweep' ? 'slam' : 'sweep';
    }

    _slamBox() {
      var cx = this.x + this.face * this.slamAhead;
      return { x1: cx - this.slamRadius, x2: cx + this.slamRadius, y1: this.y - 90, y2: this.y + 18 };
    }

    /* 与 NezhaBoss 相同的扇形判定：取玩家受击框中心及两侧采样点。 */
    _sweepHits(game) {
      var p = game.player;
      if (!p || !p.isAlive()) return false;
      var hb = p.getHurtBox();
      var cx = this.x + this.face * this.sweepAhead, cy = this.y - 82;
      var samples = [
        [p.x, (hb.y1 + hb.y2) * 0.5],
        [(hb.x1 * 0.6 + hb.x2 * 0.4), (hb.y1 + hb.y2) * 0.5],
        [(hb.x2 * 0.6 + hb.x1 * 0.4), (hb.y1 + hb.y2) * 0.5]
      ];
      for (var i = 0; i < samples.length; i++) {
        var dx = samples[i][0] - cx, dy = samples[i][1] - cy;
        if (Math.hypot(dx, dy) > this.sweepRadius) continue;
        if (Math.abs(Math.atan2(dy, dx * this.face)) <= this.sweepHalf) return true;
      }
      return false;
    }

    _startMove(move, game) {
      this.attackKind = move;
      this.lastMove = move;
      this.vx = 0;
      this._setState('windup');
    }

    _doSweep(game) {
      if (this._sweepHits(game)) {
        game.tryHitPlayer(game.player.getHurtBox(), 24, { sourceX: this.x, knockX: 360, lift: 200 });
      }
      var fx = game.fx;
      fx.slashes.push({ kind: 'arc', x: this.x + this.face * 24, y: this.y - 82, face: this.face, radius: this.sweepRadius * 0.86, startAngle: -0.95, endAngle: 0.95, width: 17, life: 0.24, max: 0.24, color: '#ffd36e', core: '#fff8d8', glow: true });
      fx.burst(this.x + this.face * 120, this.y - 70, { count: 12, colors: ['#fff1b8', '#ffd36e', '#cfe8f5'], angle: this.face > 0 ? -0.3 : Math.PI + 0.3, spread: 0.9, speed: 260, minSpeed: 40, life: [0.2, 0.45], size: 5, gravity: 0, drag: 2, shape: 'spark', glow: true, jitter: 8 });
      game.shake = Math.max(game.shake, 9);
      game.audio.play('swing', { stage: 3 });
    }

    _doSlam(game) {
      var box = this._slamBox();
      var cx = this.x + this.face * this.slamAhead;
      game.tryHitPlayer(box, 28, { sourceX: cx, knockX: 520, lift: 360 });
      var fx = game.fx;
      fx.addRing({ x: cx, y: this.y, r0: 20, r1: this.slamRadius + 26, life: 0.44, color: '#ffd36e', width: 11, aspect: 0.27, fill: true });
      fx.addRing({ x: cx, y: this.y, r0: 8, r1: this.slamRadius * 0.62, life: 0.28, color: '#fff8d8', width: 5, aspect: 0.25, fill: false });
      fx.groundCracks(cx, this.slamRadius, 9, '#e0b45c');
      fx.burst(cx, Z.GROUND - 8, { count: 22, colors: ['#fff1b8', '#ffd36e', '#8fa9ba', '#667b8c'], angle: -Math.PI / 2, spread: 1.3, speed: 350, minSpeed: 60, life: [0.35, 0.8], size: 7, gravity: 980, drag: 1.1, shape: 'shard', glow: false, jitter: 20 });
      fx.burst(cx, Z.GROUND - 20, { count: 15, colors: ['#e8d8a8', '#b8a078'], angle: -Math.PI / 2, spread: 1.2, speed: 150, minSpeed: 30, life: [0.45, 0.85], size: 18, gravity: -40, drag: 2.2, shape: 'smoke', glow: false, alpha: 0.36 });
      game.shake = Math.max(game.shake, 16);
      game.audio.play('bossSlam');
    }

    update(dt, game) {
      this._tick(dt);
      if (this.state === 'dead') { this._updateDead(dt, game); return; }
      if (this.state === 'hurt') { this._updateHurt(dt, game); return; }
      var p = game.player, dx = p.x - this.x, dist = Math.abs(dx), pAlive = p.action !== 'dead';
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
            if (dist > 150) desired = this.face * this.moveSpeed;
            else if (dist < 88) desired = -this.face * this.moveSpeed * 0.35;
          }
          this.vx = Z.damp(this.vx, desired, 6.5, dt);
          if (pAlive && dist < 245 && this.cooldown <= 0 && Math.abs((p.y - 45) - (this.y - this.h * 0.5)) < 160) {
            this._startMove(this._chooseMove(dist), game);
            this.vx = 0;
          }
          this._physics(dt, game, false);
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 15, dt);
          if (this.stateTime < 0.24) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= (this.attackKind === 'sweep' ? 0.60 : 0.80)) {
            this._setState('attack');
            this.vx = 0;
          }
          break;
        case 'attack':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.04 && !this.attackHit) {
            this.attackHit = true;
            if (this.attackKind === 'sweep') this._doSweep(game); else this._doSlam(game);
          }
          if (this.stateTime >= 0.24) this._setState('recover');
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 15, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.55) {
            this._setState('chase');
            this.cooldown = 1.2;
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

  /* ============================================================
     美术
     ============================================================ */

  function enemyBegin(g, e) {
    g.save();
    g.translate(e.x, e.y);
    if (e.state === 'dead') {
      var c = easeOut(clamp((e.stateTime - 0.05) / 0.3, 0, 1));
      var fade = clamp(1 - (e.stateTime - e.deathDuration * 0.55) / (e.deathDuration * 0.45), 0, 1);
      g.globalAlpha *= fade;
      g.translate(e.face > 0 ? -4 : 4, 1);
      g.rotate(-c * 1.26);
    }
    g.scale(e.face, 1);
  }

  function drawBar(g, e) {
    if (e.state === 'dead') return;
    if (e.elite) {
      var top = e.y - e.h - 29;
      g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = '700 13px ' + Z.FONT_SERIF;
      g.fillStyle = '#ffe8b0';
      g.fillText('◆ ' + e.name + ' · 精英', e.x, top - 7);
      Z.bar(g, e.x - 52, top, 104, 10, e.hp / e.maxHp, '#cf5d52', 'rgba(8,12,20,.82)');
      Z.bar(g, e.x - 52, top + 12, 104, 4.5, e.poise / e.poiseMax, e.poise >= e.poiseMax * 0.8 ? '#ffe08f' : '#b9e7f2', 'rgba(8,12,20,.7)');
      g.font = '500 10px ' + Z.FONT_UI; g.textAlign = 'right'; g.fillStyle = 'rgba(255,238,196,.78)';
      g.fillText('破势 ' + Math.floor(e.poise) + '/' + e.poiseMax, e.x + 52, top + 28);
      g.restore();
    } else if (e.hp < e.maxHp || e.state === 'windup' || e.state === 'thrust' || e.state === 'cast' || e.state === 'attack') {
      Z.bar(g, e.x - 28, e.y - e.h - 19, 56, 6, e.hp / e.maxHp, '#cf5d52', 'rgba(8,12,20,.76)');
    }
  }

  function limb(g, x1, y1, x2, y2, outer, inner, ow, iw) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = outer; g.lineWidth = ow;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = inner; g.lineWidth = iw;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.restore();
  }

  function glowEllipse(g, x, y, rx, ry, color, alpha) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha;
    g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.restore();
  }

  /* ---------------- 南天兵：银蓝甲、金饰、红缨盔、银枪 ---------------- */
  function drawNantianBing(g, e, time) {
    enemyBegin(g, e);
    var st = e.state, s = e.stateTime;
    var bob = st === 'chase' || st === 'idle' ? Math.sin(time * 5 + e.seed) * 1.6 : 0;
    var lunge = st === 'thrust' ? Math.min(1, s / 0.06) * 16 : 0;
    var lean = st === 'windup' ? -5 * clamp(s / 0.4, 0, 1) : 0;
    g.translate(lunge, bob + lean * 0.3);
    if (st === 'hurt') g.rotate(0.12);

    glowEllipse(g, 0, 0, 34, 7, 'rgba(0,0,0,.34)', 0.5);
    /* 披风/战袍 */
    g.fillStyle = '#214b72'; g.strokeStyle = '#10263c'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-14, -64); g.quadraticCurveTo(-30, -44, -24, -8); g.lineTo(-6, -12); g.lineTo(-8, -62); g.closePath(); g.fill(); g.stroke();
    /* 腿与战靴 */
    limb(g, -10, -32, -13, -4, '#b8d3e4', '#e9f4fa', 11, 6);
    limb(g, 9, -32, 13, -4, '#b8d3e4', '#e9f4fa', 11, 6);
    g.fillStyle = '#4b6378'; g.strokeStyle = '#1a2a38'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-22, -2); g.lineTo(-7, -6); g.lineTo(-5, 2); g.lineTo(-22, 3); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(22, -2); g.lineTo(7, -6); g.lineTo(5, 2); g.lineTo(22, 3); g.closePath(); g.fill(); g.stroke();
    /* 甲裙 */
    g.fillStyle = '#7ea9c8'; g.strokeStyle = '#1b3449'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-18, -42); g.lineTo(18, -42); g.lineTo(23, -26); g.lineTo(8, -23); g.lineTo(0, -29); g.lineTo(-8, -23); g.lineTo(-23, -26); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e4c26e'; g.fillRect(-19, -43, 38, 5);
    /* 胸甲 */
    g.fillStyle = '#cfe5f2'; g.strokeStyle = '#1b3449'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-19, -68); g.lineTo(19, -68); g.lineTo(22, -46); g.lineTo(0, -38); g.lineTo(-22, -46); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8db8d4'; g.beginPath(); g.moveTo(-12, -63); g.lineTo(12, -63); g.lineTo(13, -48); g.lineTo(0, -42); g.lineTo(-13, -48); g.closePath(); g.fill();
    g.fillStyle = '#e4c26e'; g.beginPath(); g.arc(0, -54, 5.4, 0, TAU); g.fill(); g.strokeStyle = '#7a5a22'; g.lineWidth = 1.4; g.stroke();
    /* 肩甲 */
    g.fillStyle = '#a9cce0'; g.strokeStyle = '#1b3449'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(-22, -66, 11, 9, -0.3, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(22, -66, 11, 9, 0.3, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#e4c26e'; g.beginPath(); g.arc(-22, -68, 3.4, 0, TAU); g.fill(); g.beginPath(); g.arc(22, -68, 3.4, 0, TAU); g.fill();
    /* 头盔与红缨 */
    g.fillStyle = '#d9edf8'; g.strokeStyle = '#1b3449'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-15, -86); g.quadraticCurveTo(0, -103, 15, -86); g.lineTo(13, -72); g.lineTo(-13, -72); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#9cc4da'; g.fillRect(-15, -83, 30, 5);
    g.fillStyle = '#e4c26e'; g.beginPath(); g.moveTo(-3, -99); g.lineTo(0, -108); g.lineTo(3, -99); g.closePath(); g.fill();
    g.fillStyle = '#c8473e'; g.beginPath(); g.moveTo(0, -103); g.quadraticCurveTo(16, -116 + Math.sin(time * 6) * 3, 28, -100 + Math.sin(time * 5) * 3); g.quadraticCurveTo(15, -104, 4, -98); g.closePath(); g.fill();
    /* 面部阴影 */
    g.fillStyle = '#f2d2b4'; g.beginPath(); g.ellipse(0, -80, 9, 8, 0, 0, TAU); g.fill();
    g.fillStyle = '#26303b'; g.fillRect(-5.5, -82, 3, 2.2); g.fillRect(2.5, -82, 3, 2.2);
    /* 长枪：蓄力后拉，突刺前送 */
    var spearX = st === 'windup' ? -10 - clamp(s / 0.5, 0, 1) * 12 : st === 'thrust' ? 10 + clamp(s / 0.08, 0, 1) * 18 : 0;
    g.save(); g.translate(spearX, 0);
    g.strokeStyle = '#4b3a28'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-28, -52); g.lineTo(62, -54); g.stroke();
    g.strokeStyle = '#d8c08a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-28, -53); g.lineTo(62, -55); g.stroke();
    g.fillStyle = '#f6fbff'; g.strokeStyle = '#2a3d50'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(62, -62); g.lineTo(88, -54); g.lineTo(62, -46); g.lineTo(68, -54); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c8473e'; g.beginPath(); g.moveTo(60, -54); g.lineTo(50, -64); g.lineTo(52, -52); g.closePath(); g.fill();
    g.restore();
    /* 持枪手臂 */
    limb(g, 15, -62, 26 + spearX, -55, '#cfe5f2', '#e9f4fa', 8, 4.5);
    g.fillStyle = '#f2d2b4'; g.beginPath(); g.arc(27 + spearX, -55, 4.2, 0, TAU); g.fill();
    /* 另侧手臂 */
    limb(g, -17, -62, -25, -40, '#cfe5f2', '#e9f4fa', 8, 4.5);
    g.fillStyle = '#e4c26e'; g.beginPath(); g.arc(-25, -40, 4, 0, TAU); g.fill();

    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  /* ---------------- 飞剑图形 ---------------- */
  function drawSword(g, x, y, angle, scale, glow) {
    g.save(); g.translate(x, y); g.rotate(angle); g.scale(scale, scale);
    if (glow > 0) glowEllipse(g, 4, 0, 30, 8, 'rgba(255,220,140,.35)', glow);
    g.strokeStyle = '#4a3a28'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-25, 0); g.lineTo(-11, 0); g.stroke();
    g.fillStyle = '#e4c26e'; g.strokeStyle = '#6d5224'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-13, -7); g.lineTo(-8, -7); g.lineTo(-8, 7); g.lineTo(-13, 7); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f7fbff'; g.strokeStyle = '#263a4a'; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(-8, -5); g.lineTo(10, -4.5); g.lineTo(28, 0); g.lineTo(10, 4.5); g.lineTo(-8, 5); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(120,180,200,.65)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-4, 0); g.lineTo(18, 0); g.stroke();
    g.fillStyle = '#ffd36e'; g.beginPath(); g.arc(-15, 0, 2, 0, TAU); g.fill();
    g.restore();
  }

  /* ---------------- 御剑仙官：青白道袍、金冠、双剑悬于身侧 ---------------- */
  function drawYujianXianguan(g, e, time) {
    enemyBegin(g, e);
    var st = e.state, s = e.stateTime;
    var bob = Math.sin(time * 3.4 + e.seed) * 3;
    g.translate(0, bob);
    if (st === 'hurt') g.rotate(0.12);
    glowEllipse(g, 0, 4 - bob, 30, 6, 'rgba(0,0,0,.32)', 0.45);
    /* 长袍 */
    g.fillStyle = '#dbe9ef'; g.strokeStyle = '#263d4f'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-15, -70); g.quadraticCurveTo(-26, -38, -24, 0); g.lineTo(24, 0); g.quadraticCurveTo(26, -38, 15, -70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3c8ea5'; g.beginPath(); g.moveTo(-9, -68); g.lineTo(9, -68); g.lineTo(12, -12); g.lineTo(0, -4); g.lineTo(-12, -12); g.closePath(); g.fill();
    g.strokeStyle = '#e4c26e'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-12, -46); g.lineTo(0, -40); g.lineTo(12, -46); g.stroke();
    g.fillStyle = '#e4c26e'; g.fillRect(-24, -6, 48, 4);
    /* 宽袖 */
    g.fillStyle = '#eef5f8'; g.strokeStyle = '#263d4f'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-15, -66); g.quadraticCurveTo(-36, -56, -34, -34); g.lineTo(-22, -28); g.lineTo(-12, -48); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(15, -66); g.quadraticCurveTo(36, -56, 34, -34); g.lineTo(22, -28); g.lineTo(12, -48); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#3c8ea5'; g.lineWidth = 2; g.beginPath(); g.moveTo(-32, -37); g.lineTo(-23, -31); g.moveTo(32, -37); g.lineTo(23, -31); g.stroke();
    /* 手 */
    g.fillStyle = '#f2d2b4'; g.beginPath(); g.arc(-27, -33, 4, 0, TAU); g.fill(); g.beginPath(); g.arc(27, -33, 4, 0, TAU); g.fill();
    /* 头与道冠 */
    g.fillStyle = '#f2d2b4'; g.beginPath(); g.ellipse(0, -81, 10, 10, 0, 0, TAU); g.fill();
    g.fillStyle = '#26303b'; g.fillRect(-5, -83, 3, 2.2); g.fillRect(2.5, -83, 3, 2.2);
    g.fillStyle = '#24384d'; g.strokeStyle = '#13202c'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-12, -88); g.lineTo(-8, -105); g.lineTo(8, -105); g.lineTo(12, -88); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e4c26e'; g.fillRect(-10, -91, 20, 4); g.beginPath(); g.moveTo(-2, -105); g.lineTo(0, -113); g.lineTo(2, -105); g.closePath(); g.fill();
    g.fillStyle = '#3c8ea5'; g.fillRect(-11, -87, 22, 2.2);
    /* 双剑：蓄力时并拢亮起，出招时向前送出 */
    var glow = st === 'windup' ? clamp(s / 0.58, 0, 1) : st === 'cast' ? 1 : 0;
    var push = st === 'cast' ? 12 : 0;
    var ang1 = st === 'windup' || st === 'cast' ? -0.08 : -0.35 + Math.sin(time * 2.2 + e.seed) * 0.08;
    var ang2 = st === 'windup' || st === 'cast' ? -0.02 : 0.25 + Math.cos(time * 2 + e.seed) * 0.08;
    drawSword(g, -26 + push, -94 - glow * 6, ang1, 0.92, glow);
    drawSword(g, 30 + push, -84 - glow * 6, ang2, 0.92, glow);
    if (glow > 0) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,224,140,' + (0.16 + glow * 0.24) + ')'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, -88, 38 + glow * 8, 0, TAU); g.stroke(); g.restore();
    }
    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  /* ---------------- 金甲天将：金甲重铠、红披风、长戟 ---------------- */
  function drawJinjiaTianjiang(g, e, time) {
    enemyBegin(g, e);
    var st = e.state, s = e.stateTime, kind = e.attackKind;
    var bob = st === 'chase' || st === 'idle' ? Math.sin(time * 4 + e.seed) * 1.8 : 0;
    var kneel = st === 'stagger' ? 14 * clamp(s / 0.2, 0, 1) : 0;
    g.translate(0, bob + kneel);
    if (st === 'hurt') g.rotate(0.08);
    if (st === 'stagger') g.rotate(-0.06);
    glowEllipse(g, 0, -kneel, 46, 9, 'rgba(0,0,0,.36)', 0.5);
    /* 红披风 */
    g.fillStyle = '#9c2e2c'; g.strokeStyle = '#4a1515'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-24, -122); g.quadraticCurveTo(-52, -86, -44, -14); g.lineTo(-18, -22); g.lineTo(-14, -110); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,211,110,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-38, -74); g.quadraticCurveTo(-42, -44, -34, -24); g.stroke();
    /* 腿与重靴 */
    limb(g, -15, -56, -19, -6, '#8d6a2f', '#c9a24e', 17, 9);
    limb(g, 14, -56, 19, -6, '#8d6a2f', '#c9a24e', 17, 9);
    g.fillStyle = '#5a4a30'; g.strokeStyle = '#211a10'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-34, -4); g.lineTo(-11, -11); g.lineTo(-8, 3); g.lineTo(-34, 4); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(34, -4); g.lineTo(11, -11); g.lineTo(8, 3); g.lineTo(34, 4); g.closePath(); g.fill(); g.stroke();
    /* 甲裙 */
    g.fillStyle = '#c9a24e'; g.strokeStyle = '#3b2a12'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-26, -72); g.lineTo(26, -72); g.lineTo(33, -42); g.lineTo(12, -38); g.lineTo(0, -46); g.lineTo(-12, -38); g.lineTo(-33, -42); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e8cc87'; g.beginPath(); g.moveTo(-22, -68); g.lineTo(22, -68); g.lineTo(27, -48); g.lineTo(-27, -48); g.closePath(); g.fill();
    g.fillStyle = '#7a5a22'; g.fillRect(-28, -74, 56, 6);
    /* 胸甲 */
    g.fillStyle = '#d8b25f'; g.strokeStyle = '#3b2a12'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(-31, -118); g.lineTo(31, -118); g.lineTo(36, -78); g.lineTo(0, -66); g.lineTo(-36, -78); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#b28a3c'; g.beginPath(); g.moveTo(-20, -112); g.lineTo(20, -112); g.lineTo(23, -84); g.lineTo(0, -74); g.lineTo(-23, -84); g.closePath(); g.fill();
    g.fillStyle = '#6ac3b2'; g.beginPath(); g.arc(0, -96, 9, 0, TAU); g.fill(); g.strokeStyle = '#2c5f57'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#fff1b8'; g.beginPath(); g.arc(0, -96, 3.6, 0, TAU); g.fill();
    /* 肩甲 */
    g.fillStyle = '#e8cc87'; g.strokeStyle = '#3b2a12'; g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(-35, -114, 19, 14, -0.35, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(35, -114, 19, 14, 0.35, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#c8473e'; g.beginPath(); g.arc(-36, -118, 5, 0, TAU); g.fill(); g.beginPath(); g.arc(36, -118, 5, 0, TAU); g.fill();
    /* 头盔与红缨 */
    g.fillStyle = '#d8b25f'; g.strokeStyle = '#3b2a12'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-22, -140); g.quadraticCurveTo(0, -162, 22, -140); g.lineTo(18, -122); g.lineTo(-18, -122); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f2d2b4'; g.beginPath(); g.ellipse(0, -133, 13, 11, 0, 0, TAU); g.fill();
    g.fillStyle = '#26303b'; g.fillRect(-8, -137, 4.4, 3); g.fillRect(3.6, -137, 4.4, 3);
    g.fillStyle = '#e8cc87'; g.fillRect(-20, -143, 40, 5);
    g.fillStyle = '#c8473e'; g.beginPath(); g.moveTo(0, -158); g.quadraticCurveTo(24, -186 + Math.sin(time * 5) * 4, 48, -160 + Math.sin(time * 4) * 4); g.quadraticCurveTo(24, -166, 6, -151); g.closePath(); g.fill();
    g.fillStyle = '#c8473e'; g.beginPath(); g.arc(0, -160, 5, 0, TAU); g.fill();
    /* 长戟：不同状态摆动/劈落 */
    var ang = -0.34;
    if (st === 'windup') ang = kind === 'sweep' ? -1.15 + clamp(s / 0.6, 0, 1) * 0.25 : -0.9 - clamp(s / 0.8, 0, 1) * 0.75;
    else if (st === 'attack') ang = kind === 'sweep' ? 0.45 + clamp(s / 0.2, 0, 1) * 0.75 : 0.62 + clamp(s / 0.16, 0, 1) * 0.55;
    else if (st === 'recover') ang = kind === 'sweep' ? 0.95 - clamp(s / 0.55, 0, 1) * 0.9 : 0.95 - clamp(s / 0.55, 0, 1) * 1.1;
    else if (st === 'stagger') ang = 1.1;
    g.save(); g.translate(20, -96); g.rotate(ang);
    g.strokeStyle = '#4a3520'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-38, 0); g.lineTo(82, 0); g.stroke();
    g.strokeStyle = '#d8b25f'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-38, -1.5); g.lineTo(82, -1.5); g.stroke();
    g.fillStyle = '#f7fbff'; g.strokeStyle = '#263a4a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(80, -5); g.lineTo(116, 0); g.lineTo(80, 5); g.lineTo(90, 0); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(92, -1); g.quadraticCurveTo(104, -20, 118, -19); g.quadraticCurveTo(108, -8, 106, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c8473e'; g.beginPath(); g.moveTo(78, 0); g.lineTo(66, 11); g.lineTo(68, -2); g.closePath(); g.fill();
    g.restore();
    /* 双手 */
    limb(g, 24, -108, 38, -97, '#d8b25f', '#f0dca4', 10, 5.5);
    limb(g, -22, -106, 8, -92, '#d8b25f', '#f0dca4', 10, 5.5);
    g.fillStyle = '#f2d2b4'; g.beginPath(); g.arc(40, -96, 5, 0, TAU); g.fill(); g.beginPath(); g.arc(8, -92, 5, 0, TAU); g.fill();
    if (st === 'stagger') {
      g.fillStyle = '#ffe08f'; g.font = '700 14px ' + Z.FONT_SERIF; g.textAlign = 'center';
      g.fillText('破', 22, -164 + Math.sin(time * 8) * 3);
      g.fillText('绽', -22, -170 + Math.cos(time * 8) * 3);
    }
    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  /* ============================================================
     预警：只读 state；由 renderer 的 _drawTelegraphs 分派
     ============================================================ */
  function nantianTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup') return;
    var p = clamp(e.stateTime / 0.50, 0, 1);
    g.save(); g.translate(e.x + e.face * 6, e.y - 72); g.scale(e.face, 1);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(255, 211, 110, ' + (0.05 + p * 0.14) + ')';
    g.fillRect(0, 0, 180, 50);
    g.strokeStyle = 'rgba(255, 236, 180, ' + (0.34 + p * 0.42) + ')';
    g.lineWidth = 2.2; g.setLineDash([13, 8]); g.lineDashOffset = -time * 46;
    g.strokeRect(0, 0, 180, 50);
    g.setLineDash([]);
    g.fillStyle = 'rgba(255, 244, 200, ' + (0.4 + p * 0.4) + ')';
    g.beginPath(); g.moveTo(168, 25); g.lineTo(140, 12); g.lineTo(140, 38); g.closePath(); g.fill();
    g.restore();
    renderer._warnIcon(g, e, time);
  }

  function xianguanTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup') return;
    var p = clamp(e.stateTime / 0.58, 0, 1);
    var pl = e.game.player;
    if (!pl) return;
    var a = e._aim(e.game);
    var reach = 520;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (var i = -1; i <= 1; i += 2) {
      var sx = a.ox, sy = a.oy + i * 6;
      g.strokeStyle = 'rgba(255, 224, 140, ' + (0.24 + p * 0.4) + ')';
      g.lineWidth = 2; g.setLineDash([8, 9]); g.lineDashOffset = -time * 46;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a.angle) * reach, sy + Math.sin(a.angle) * reach); g.stroke();
      g.setLineDash([]);
    }
    g.strokeStyle = 'rgba(255, 224, 140, ' + (0.32 + p * 0.42) + ')'; g.lineWidth = 2;
    g.beginPath(); g.arc(a.tx, a.ty, 17 + p * 8, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(a.tx - 8, a.ty); g.lineTo(a.tx + 8, a.ty); g.moveTo(a.tx, a.ty - 8); g.lineTo(a.tx, a.ty + 8); g.stroke();
    g.restore();
    renderer._warnIcon(g, e, time);
  }

  function tianjiangTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup') return;
    if (e.attackKind === 'sweep') {
      var p = clamp(e.stateTime / 0.60, 0, 1);
      renderer._drawWedge(g, e, 190, 0.72, 0, p, '#ffd36e', 0.25, e.y - 82, time);
    } else if (e.attackKind === 'slam') {
      var q = clamp(e.stateTime / 0.80, 0, 1);
      var cx = e.x + e.face * 80;
      renderer._drawGroundWarning(g, cx, 190, q, '#ffd36e', time, true, 0.27);
    }
    renderer._warnIcon(g, e, time);
  }

  Z.NantianBingEnemy = NantianBingEnemy;
  Z.YujianXianguanEnemy = YujianXianguanEnemy;
  Z.JinjiaTianjiangEnemy = JinjiaTianjiangEnemy;
  if (typeof Z.registerEnemyClass === 'function') {
    Z.registerEnemyClass('nantian_bing', NantianBingEnemy);
    Z.registerEnemyClass('yujian_xianguan', YujianXianguanEnemy);
    Z.registerEnemyClass('jinjia_tianjiang', JinjiaTianjiangEnemy);
  }
  if (typeof Z.registerEnemyArt === 'function') {
    Z.registerEnemyArt('nantian_bing', { drawFull: drawNantianBing, telegraph: nantianTelegraph });
    Z.registerEnemyArt('yujian_xianguan', { drawFull: drawYujianXianguan, telegraph: xianguanTelegraph });
    Z.registerEnemyArt('jinjia_tianjiang', { drawFull: drawJinjiaTianjiang, telegraph: tianjiangTelegraph });
  }
})();
