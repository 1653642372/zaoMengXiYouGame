/* 造梦西游 V1.0 — 第一章 · 花果山：石甲猴 / 灵桃精（CH1-02 正式 AI + 美术 + 预警） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || !Z.Enemy) throw new Error('js/chapters/huaguoshan.js 必须在 js/enemies.js 之后加载。');
  if (!Z.Actors || !Z.Actors._helpers) throw new Error('js/chapters/huaguoshan.js 必须在 js/actors.js 之后加载。');
  var H = Z.Actors._helpers;
  var ellipse = H.ellipse, circle = H.circle, poly = H.poly, path = H.path, shadow = H.shadow;
  var lerp = H.lerp, clamp = H.clamp, easeOut = H.easeOut;
  var TAU = Math.PI * 2;

  /* ---------------- 石甲猴：近战；蓄力 0.42s，前方扇形 135 / 半角 0.62 ---------------- */
  class ShijiahouEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.shijiahou, x);
      this.y = Z.GROUND;
    }

    _attackBox() {
      var front = 135, back = 8;
      var x1 = this.face > 0 ? this.x - back : this.x - front;
      return { x1: x1, x2: x1 + front + back, y1: this.y - 124, y2: this.y + 12 };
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
            if (dist > 102) desired = this.face * this.speed;
            else if (dist < 62) desired = -this.face * this.speed * 0.58;
          }
          this.vx = Z.damp(this.vx, desired, 11, dt);
          if (pAlive && dist < 138 && this.cooldown <= 0 && Math.abs((p.y - p.h * 0.5) - (this.y - this.h * 0.5)) < 120) {
            this._setState('windup');
            this.vx = 0;
          }
          this._physics(dt, game, false);
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 16, dt);
          if (this.stateTime < 0.20) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.42) {
            this._setState('attack');
            this.vx = this.face * 168;
            game.fx.dust(this.x, Z.GROUND, this.face, 3, '#b7a38c');
            game.audio.play('swing', { stage: 1 });
          }
          break;
        case 'attack':
          this.vx = Z.damp(this.vx, 0, 9, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.05 && !this.attackHit) {
            this.attackHit = true;
            game.tryHitPlayer(this._attackBox(), 13, { sourceX: this.x, knockX: 200, lift: 0 });
          }
          if (this.stateTime >= 0.25) this._setState('recover');
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.35) {
            this._setState('chase');
            this.cooldown = Z.rand(0.85, 1.25);
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 灵桃精：中距；蓄力 0.55s，连发两枚桃核（间隔 0.14s） ---------------- */
  class LingtaojingEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.lingtaojing, x);
      this.homeY = Z.GROUND - 54;
      this.y = this.homeY;
      this.onGround = false;
      this.shotsFired = 0;
    }

    _float(dt) {
      this.x = Z.clamp(this.x + this.vx * dt, Z.LEFT + 24, Z.RIGHT - 24);
      var want = this.homeY + Math.sin(this.game.worldTime * 2.5 + this.seed) * 6;
      this.y = Z.damp(this.y, want, 5, dt);
      this.vy = 0;
      this.onGround = false;
    }

    _firePeach(game) {
      var p = game.player;
      var ox = this.x + this.face * 28, oy = this.y - 62;
      var tx = p.x, ty = p.y - p.h * 0.55;
      var dx = tx - ox, dy = ty - oy;
      var len = Math.max(1, Math.hypot(dx, dy));
      var speed = 420;
      game.spawnEnemyProjectile('peachPit', ox, oy, dx / len * speed, dy / len * speed, 9, { radius: 12, life: 4.2, sourceX: this.x, knockX: 120, lift: 0, owner: this });
      game.fx.burst(ox, oy, { count: 7, colors: ['#ffd1b8', '#f58f84', '#fff0d8'], speed: 170, minSpeed: 30, life: [0.18, 0.38], size: 5, gravity: 20, drag: 2, shape: 'ember', glow: true });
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
          this._float(dt);
          if (this.stateTime >= this.idleDuration) this._setState('chase');
          break;
        case 'chase': {
          this.face = dx >= 0 ? 1 : -1;
          var desired = 0;
          if (pAlive) {
            if (dist < 235) desired = -this.face * this.speed;
            else if (dist > 470) desired = this.face * this.speed * 0.9;
            else desired = this.face * this.speed * 0.14 * Math.sin(game.worldTime * 1.4 + this.seed);
          }
          this.vx = Z.damp(this.vx, desired, 5.6, dt);
          this._float(dt);
          if (pAlive && dist < 720 && this.cooldown <= 0) {
            this._setState('windup');
            this.vx = 0;
          }
          break;
        }
        case 'windup':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          if (this.stateTime < 0.26) this.face = dx >= 0 ? 1 : -1;
          this._float(dt);
          if (this.stateTime >= 0.55) {
            this._firePeach(game);
            this.shotsFired = 1;
            this._setState('volley');
          }
          break;
        case 'volley':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._float(dt);
          if (this.stateTime >= 0.14) {
            this._firePeach(game);
            this.shotsFired = 2;
            this._setState('recover');
          }
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 10, dt);
          this._float(dt);
          if (this.stateTime >= 0.40) {
            this._setState('chase');
            this.cooldown = Z.rand(1.85, 2.45);
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 美术：共用 enemyBegin/Bar；本地坐标 y=0 为脚底 ---------------- */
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
    if (e.hp < e.maxHp || e.state === 'windup' || e.state === 'attack' || e.state === 'volley') {
      Z.bar(g, e.x - 28, e.y - e.h - 19, 56, 6, e.hp / e.maxHp, '#cf5d52', 'rgba(8,12,20,.76)');
    }
  }

  function stoneArm(g, shoulder, hand, front) {
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    var bend = front ? -5 : 5;
    g.strokeStyle = '#2a2320'; g.lineWidth = 15;
    g.beginPath(); g.moveTo(shoulder[0], shoulder[1]); g.quadraticCurveTo((shoulder[0] + hand[0]) * 0.5 + bend, (shoulder[1] + hand[1]) * 0.5, hand[0], hand[1]); g.stroke();
    g.strokeStyle = front ? '#8f7c66' : '#756350'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(shoulder[0], shoulder[1]); g.quadraticCurveTo((shoulder[0] + hand[0]) * 0.5 + bend, (shoulder[1] + hand[1]) * 0.5, hand[0], hand[1]); g.stroke();
    g.restore();
    circle(g, hand[0], hand[1], 9.5, '#8c7963', '#2a2320', 2.2);
    circle(g, hand[0] + 5, hand[1] - 4, 3.2, '#b7a48b', '#2a2320', 1.2);
    circle(g, hand[0] - 4, hand[1] - 4, 3.2, '#a48f78', '#2a2320', 1.2);
  }

  function drawShijiahou(g, e, time) {
    shadow(g, e.x, e.y, 27, 0.42);
    enemyBegin(g, e);
    var s = e.state, st = e.stateTime, t = time;
    var stride = Math.sin(t * 9 + e.seed);
    var bob = 0, lean = 0.08;
    var front = [22, -50], back = [-17, -48];
    if (s === 'chase') {
      bob = -Math.abs(stride) * 2;
      front = [20 + stride * 5, -50];
      back = [-16 - stride * 5, -48];
    } else if (s === 'windup') {
      var u = easeOut(clamp(st / 0.42, 0, 1));
      lean = -0.14 * u; bob = -3 * u;
      front = [lerp(20, 16, u), lerp(-50, -90, u)];
      back = [lerp(-16, -14, u), lerp(-48, -82, u)];
    } else if (s === 'attack') {
      var w = easeOut(clamp(st / 0.25, 0, 1));
      lean = lerp(-0.14, 0.28, w);
      front = [lerp(16, 54, w), lerp(-90, -48, w)];
      back = [lerp(-14, -20, w), lerp(-82, -46, w)];
    } else if (s === 'recover') {
      var r = easeOut(clamp(st / 0.35, 0, 1));
      lean = lerp(0.28, 0.08, r);
      front = [lerp(54, 22, r), lerp(-48, -50, r)];
      back = [lerp(-20, -17, r), lerp(-46, -48, r)];
    } else if (s === 'hurt') {
      lean = -0.30; front = [10, -42]; back = [-15, -42];
    } else if (s === 'dead') {
      lean = 0.20; front = [30, -10]; back = [-22, -12];
    }
    g.translate(0, bob);
    /* 尾巴 */
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#2d2521'; g.lineWidth = 11; g.beginPath(); g.moveTo(-12, -36); g.bezierCurveTo(-32, -38, -44, -48, -43, -68); g.stroke();
    g.strokeStyle = '#7b6651'; g.lineWidth = 6; g.beginPath(); g.moveTo(-12, -36); g.bezierCurveTo(-32, -38, -44, -48, -43, -68); g.stroke();
    g.restore();
    /* 腿与脚 */
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#2d2521'; g.lineWidth = 15; g.beginPath(); g.moveTo(-10, -30); g.lineTo(-16 + stride * 5, -5); g.moveTo(10, -30); g.lineTo(17 - stride * 5, -5); g.stroke();
    g.strokeStyle = '#7e6c59'; g.lineWidth = 9; g.beginPath(); g.moveTo(-10, -30); g.lineTo(-16 + stride * 5, -5); g.moveTo(10, -30); g.lineTo(17 - stride * 5, -5); g.stroke();
    g.restore();
    ellipse(g, -15 + stride * 5, -4, 12, 6, '#9e8a74', '#2d2521', 2.2, 0);
    ellipse(g, 16 - stride * 5, -4, 12, 6, '#b39f85', '#2d2521', 2.2, 0);
    g.save(); g.translate(0, -30); g.rotate(lean); g.translate(0, 30);
    stoneArm(g, [-12, -56], back, false);
    /* 石甲躯干 */
    path(g, '#6c5e51', '#2a2320', 2.6, function (c) {
      c.moveTo(-19, -62); c.quadraticCurveTo(-24, -48, -18, -32); c.lineTo(-8, -25); c.lineTo(0, -32);
      c.lineTo(9, -25); c.lineTo(20, -34); c.quadraticCurveTo(24, -48, 19, -62); c.quadraticCurveTo(0, -72, -19, -62); c.closePath();
    });
    ellipse(g, 0, -47, 15, 20, '#9a8873', '#2a2320', 1.6, 0);
    poly(g, [[-21, -59], [-13, -67], [-3, -64], [-2, -53], [-12, -46], [-20, -49]], '#b0a08a', '#2a2320', 1.5);
    poly(g, [[4, -64], [15, -65], [22, -56], [20, -47], [9, -48], [3, -54]], '#85735f', '#2a2320', 1.5);
    g.fillStyle = '#b95e44'; Z.roundRect(g, -19, -37, 38, 7, 3); g.fill();
    g.fillStyle = 'rgba(255, 207, 146, .65)'; g.fillRect(-15, -35.5, 21, 1.6);
    circle(g, 0, -33, 4.2, '#e2b36d', '#2a2320', 1.4);
    stoneArm(g, [14, -56], front, true);
    /* 岩石猴头 */
    g.save(); g.translate(5, -80 + Math.sin(t * 2.2 + e.seed) * 1.1); g.rotate(lean * 0.3);
    circle(g, -15, 0, 6.5, '#7a644f', '#2a2320', 1.8); circle(g, 15, 0, 6.5, '#7a644f', '#2a2320', 1.8);
    circle(g, 0, 0, 17, '#79604c', '#2a2320', 2.6);
    ellipse(g, 5, 2, 12, 11, '#c2a57f', '#2a2320', 1.5, 0);
    poly(g, [[-15, -10], [-7, -18], [7, -17], [17, -8], [7, -4], [-2, -8], [-9, -4]], '#5d534b', '#2a2320', 1.4);
    circle(g, -1, -1, 2.3, '#ffd66b', '#2a2320', 1); circle(g, 10, -1, 2.3, '#ffd66b', '#2a2320', 1);
    circle(g, -1, -1, 0.9, '#2a1b16', null, 0); circle(g, 10, -1, 0.9, '#2a1b16', null, 0);
    g.strokeStyle = '#3b2620'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(4, 3); g.lineTo(7, 6); g.lineTo(10, 3); g.moveTo(1, 9); g.quadraticCurveTo(7, 11, 12, 8); g.stroke();
    circle(g, -5, -15, 4.4, '#6f6257', '#2a2320', 1.3); circle(g, 3, -18, 3.6, '#8d7d6b', '#2a2320', 1.2);
    g.restore();
    g.restore();
    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  function leaf(g, x, y, len, w, rot, fill) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -w, len, 0); g.quadraticCurveTo(len * 0.45, w, 0, 0); g.closePath();
    g.fillStyle = fill; g.fill(); g.strokeStyle = '#1d3a32'; g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = 'rgba(223, 255, 230, .34)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(len * 0.8, 0); g.stroke();
    g.restore();
  }

  function drawLingtaojing(g, e, time) {
    shadow(g, e.x, e.y, 21, 0.30);
    enemyBegin(g, e);
    var s = e.state, st = e.stateTime, t = time;
    var bob = Math.sin(t * 2.5 + e.seed) * 4;
    var wing = 0.35 + 0.12 * Math.sin(t * 5 + e.seed);
    var hand = [24, -58], glow = 0, lean = 0;
    if (s === 'windup') {
      var u = clamp(st / 0.55, 0, 1); glow = u; hand = [20, -72]; wing = lerp(0.35, 0.8, u); lean = -0.05 * u;
    } else if (s === 'volley') {
      glow = 1; hand = [28, -66]; wing = 0.8;
    } else if (s === 'recover') {
      var r = clamp(st / 0.40, 0, 1); glow = 1 - r; hand = [28, -66]; wing = lerp(0.8, 0.35, r);
    } else if (s === 'hurt') {
      lean = -0.22; hand = [10, -48]; wing = 0.18;
    } else if (s === 'dead') {
      lean = 0.25; hand = [20, -25]; wing = 0.15;
    }
    g.translate(0, bob);
    leaf(g, -13, -56, 30 + wing * 12, 10, -2.35 - wing * 0.3, '#4f9d73');
    leaf(g, -12, -47, 26 + wing * 10, 9, -1.8, '#3d8063');
    leaf(g, 11, -58, 32 + wing * 10, 11, -0.75 + wing * 0.3, '#65b17d');
    leaf(g, 10, -49, 26 + wing * 8, 9, -1.1, '#4a916b');
    leaf(g, -5, -29, 19, 8, -2.0, '#4b9268');
    leaf(g, 2, -27, 24, 9, -0.9, '#5da679');
    leaf(g, 7, -30, 18, 7, -0.5, '#79bc8b');
    g.save(); g.translate(0, -45); g.rotate(lean); g.translate(0, 45);
    ellipse(g, 0, -46, 21, 25, '#f2a48e', '#4a2c34', 2.6, 0);
    ellipse(g, -3, -52, 14, 17, '#ffcab0', null, 0, 0);
    circle(g, -6, -50, 3.6, '#2a1c25', null, 0); circle(g, 7, -50, 3.6, '#2a1c25', null, 0);
    circle(g, -7, -51, 1.1, '#fff5e6', null, 0); circle(g, 6, -51, 1.1, '#fff5e6', null, 0);
    ellipse(g, -14, -42, 4, 2.4, 'rgba(214, 94, 80, .38)', null, 0, 0);
    ellipse(g, 14, -42, 4, 2.4, 'rgba(214, 94, 80, .38)', null, 0, 0);
    g.strokeStyle = '#6a3136'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -42, 3.3, 0.15, Math.PI - 0.15); g.stroke();
    leaf(g, -4, -68, 18, 6, -2.2, '#5fae79');
    leaf(g, 2, -68, 16, 5, -0.8, '#82c892');
    g.save(); g.translate(hand[0], hand[1]);
    if (glow > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(255, 190, 150, ' + (0.10 + 0.25 * glow) + ')';
      g.beginPath(); g.arc(0, 0, 12 + 12 * glow, 0, TAU); g.fill(); g.restore();
    }
    circle(g, 0, 0, 5 + glow * 2, '#ffd0a6', '#6d3c3e', 1.4);
    g.restore();
    g.restore();
    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  /* ---------------- 预警：只读 state；由 renderer 的 _drawTelegraphs 分派 ---------------- */
  function shijiahouTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup') return;
    var p = clamp(e.stateTime / 0.42, 0, 1);
    renderer._drawWedge(g, e, 135, 0.62, 0.03, p, '#ffb36b', 0.26, e.y - 58, time);
    renderer._warnIcon(g, e, time);
  }

  function lingtaoTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup' && e.state !== 'volley') return;
    var pl = e.game.player;
    if (!pl) return;
    var ox = e.x + e.face * 28, oy = e.y - 62;
    var tx = pl.x, ty = pl.y - pl.h * 0.55;
    var gx = tx - ox, gy = ty - oy, len = Math.max(1, Math.hypot(gx, gy));
    var nx = gx / len, ny = gy / len, reach = 720;
    var p = clamp(e.stateTime / 0.55, 0, 1);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255, 190, 160, ' + (0.30 + p * 0.42) + ')';
    g.lineWidth = 2; g.setLineDash([8, 9]); g.lineDashOffset = -time * 42;
    g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + nx * reach, oy + ny * reach); g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(255, 215, 180, ' + (0.35 + p * 0.4) + ')';
    g.beginPath(); g.arc(ox + nx * reach, oy + ny * reach, 6, 0, TAU); g.fill();
    g.restore();
    renderer._warnIcon(g, e, time);
  }

  /* ---------------- 巨灵神（CH1-03）：双斧石甲巨神，开山/法天象地 ---------------- */
  function julingArm(g, shoulder, hand, far) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#1f2620'; g.lineWidth = 24;
    g.beginPath(); g.moveTo(shoulder[0], shoulder[1]); g.quadraticCurveTo((shoulder[0] + hand[0]) * 0.5, (shoulder[1] + hand[1]) * 0.5 + 8, hand[0], hand[1]); g.stroke();
    g.strokeStyle = far ? '#59634f' : '#738166'; g.lineWidth = 16;
    g.beginPath(); g.moveTo(shoulder[0], shoulder[1]); g.quadraticCurveTo((shoulder[0] + hand[0]) * 0.5, (shoulder[1] + hand[1]) * 0.5 + 8, hand[0], hand[1]); g.stroke();
    g.restore();
  }

  function julingAxe(g, hand, angle, far) {
    g.save(); g.translate(hand[0], hand[1]); g.rotate(angle);
    g.strokeStyle = '#1c211c'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-14, 0); g.lineTo(28, 0); g.stroke();
    g.strokeStyle = '#a47b45'; g.lineWidth = 5.5; g.beginPath(); g.moveTo(-14, 0); g.lineTo(28, 0); g.stroke();
    path(g, far ? '#8f9b7f' : '#bac6a2', '#1f2620', 2.4, function (c) {
      c.moveTo(22, -7); c.quadraticCurveTo(38, -29, 58, -37); c.quadraticCurveTo(48, -15, 54, 0);
      c.quadraticCurveTo(48, 15, 58, 37); c.quadraticCurveTo(38, 29, 22, 7); c.closePath();
    });
    g.strokeStyle = 'rgba(255, 238, 190, .55)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(34, -23); g.quadraticCurveTo(48, -28, 55, -31); g.moveTo(34, 23); g.quadraticCurveTo(48, 28, 55, 31); g.stroke();
    g.restore();
    circle(g, hand[0], hand[1], 9, far ? '#6c7d62' : '#8a9c79', '#1f2620', 2.2);
  }

  function drawJuling(g, e, time) {
    shadow(g, e.x, e.y, 48, 0.44);
    enemyBegin(g, e);
    if (e.phase === 2 && e.state !== 'dead') g.scale(1.14, 1.14);
    var s = e.state, st = e.stateTime, t = time;
    var stride = Math.sin(t * 5.8 + e.seed);
    var lean = 0.02, bob = 0, crouch = 0;
    var front = [46, -94], back = [-43, -91];
    var aF = -0.55, aB = -2.45;
    if (s === 'chase') {
      bob = -Math.abs(stride) * 3;
      front = [44 + stride * 6, -94 - Math.abs(stride) * 4];
      back = [-42 - stride * 6, -91 - Math.abs(stride) * 3];
    } else if (s === 'axeWind') {
      var u = easeOut(clamp(st / 0.62, 0, 1));
      lean = -0.11 * u;
      front = [lerp(44, 26, u), lerp(-94, -151, u)];
      back = [lerp(-42, -24, u), lerp(-91, -144, u)];
      aF = lerp(-0.55, -2.20, u); aB = lerp(-2.45, -0.95, u);
    } else if (s === 'axeHit') {
      var w = easeOut(clamp(st / 0.25, 0, 1));
      lean = lerp(-0.11, 0.25, w);
      front = [lerp(26, 86, w), lerp(-151, -101, w)];
      back = [lerp(-24, 16, w), lerp(-144, -108, w)];
      aF = lerp(-2.20, -0.12, w); aB = lerp(-0.95, -1.35, w);
    } else if (s === 'axeRec') {
      var r = easeOut(clamp(st / 0.55, 0, 1));
      lean = lerp(0.25, 0.02, r);
      front = [lerp(86, 46, r), lerp(-101, -94, r)];
      back = [lerp(16, -43, r), lerp(-108, -91, r)];
      aF = lerp(-0.12, -0.55, r); aB = lerp(-1.35, -2.45, r);
    } else if (s === 'leapCrouch') {
      var c = easeOut(clamp(st / (e.phase === 2 ? 0.40 : 0.48), 0, 1));
      crouch = 16 * c; lean = -0.08 * c;
      front = [lerp(44, 35, c), lerp(-94, -63, c)];
      back = [lerp(-42, -33, c), lerp(-91, -67, c)];
      aF = lerp(-0.55, -1.45, c); aB = lerp(-2.45, -1.7, c);
    } else if (s === 'leapAir') {
      front = [35, -150]; back = [-30, -143];
      aF = -1.7; aB = -1.45; lean = 0.09; crouch = -4;
    } else if (s === 'leapRec') {
      var lr = easeOut(clamp(st / 0.70, 0, 1));
      crouch = 12 * (1 - lr); lean = lerp(0.15, 0.02, lr);
      front = [lerp(82, 46, lr), lerp(-35, -94, lr)];
      back = [lerp(-25, -43, lr), lerp(-42, -91, lr)];
      aF = lerp(-0.12, -0.55, lr); aB = lerp(-1.35, -2.45, lr);
    } else if (s === 'sweepWind1' || s === 'sweepWind2') {
      var sw = easeOut(clamp(st / (s === 'sweepWind1' ? 0.52 : 0.30), 0, 1));
      lean = -0.06 * sw;
      front = [lerp(44, 17, sw), lerp(-94, -136, sw)];
      back = [lerp(-42, -16, sw), lerp(-91, -130, sw)];
      aF = lerp(-0.55, -2.55, sw); aB = lerp(-2.45, -0.6, sw);
    } else if (s === 'sweepHit1' || s === 'sweepHit2') {
      var sh = easeOut(clamp(st / 0.25, 0, 1));
      lean = lerp(-0.06, 0.22, sh);
      front = [lerp(17, 87, sh), lerp(-136, -94, sh)];
      back = [lerp(-16, 12, sh), lerp(-130, -104, sh)];
      aF = lerp(-2.55, 0.05, sh); aB = lerp(-0.6, -1.2, sh);
    } else if (s === 'sweepRec') {
      var sr = easeOut(clamp(st / 0.50, 0, 1));
      lean = lerp(0.22, 0.02, sr);
      front = [lerp(87, 46, sr), lerp(-94, -94, sr)];
      back = [lerp(12, -43, sr), lerp(-104, -91, sr)];
      aF = lerp(0.05, -0.55, sr); aB = lerp(-1.2, -2.45, sr);
    } else if (s === 'rocksWind') {
      var rw = easeOut(clamp(st / 0.75, 0, 1));
      lean = -0.10 * rw;
      front = [lerp(44, 38, rw), lerp(-94, -171, rw)];
      back = [lerp(-42, -34, rw), lerp(-91, -72, rw)];
      aF = lerp(-0.55, -1.6, rw); aB = lerp(-2.45, -1.8, rw);
    } else if (s === 'rocksRec') {
      var rr = easeOut(clamp(st / 0.35, 0, 1));
      front = [lerp(38, 46, rr), lerp(-171, -94, rr)];
      back = [lerp(-34, -43, rr), lerp(-72, -91, rr)];
      aF = lerp(-1.6, -0.55, rr); aB = lerp(-1.8, -2.45, rr);
    } else if (s === 'roar') {
      lean = -0.07; front = [64, -124]; back = [-60, -120]; aF = -0.35; aB = -2.35;
    } else if (s === 'broken') {
      crouch = 18; lean = 0.15; front = [52, -50]; back = [-42, -48]; aF = -0.95; aB = -2.05;
    } else if (s === 'hurt') {
      lean = -0.25; front = [36, -98]; back = [-34, -95];
    } else if (s === 'dead') {
      lean = 0.32; front = [58, -30]; back = [-30, -25]; aF = -0.2; aB = -2.4;
    }

    g.translate(0, crouch + bob);
    /* 腿 */
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    var legA = [-15, -57], legB = [15, -57];
    g.strokeStyle = '#1f2620'; g.lineWidth = 26;
    g.beginPath(); g.moveTo(legA[0], legA[1]); g.lineTo(-20 + stride * 5, -7); g.moveTo(legB[0], legB[1]); g.lineTo(20 - stride * 5, -7); g.stroke();
    g.strokeStyle = '#57624f'; g.lineWidth = 17;
    g.beginPath(); g.moveTo(legA[0], legA[1]); g.lineTo(-20 + stride * 5, -7); g.moveTo(legB[0], legB[1]); g.lineTo(20 - stride * 5, -7); g.stroke();
    g.restore();
    ellipse(g, -21 + stride * 5, -6, 19, 9, '#7d715e', '#1f2620', 2.6, 0);
    ellipse(g, 21 - stride * 5, -6, 19, 9, '#91846d', '#1f2620', 2.6, 0);
    g.save(); g.translate(0, -54); g.rotate(lean); g.translate(0, 54);
    julingArm(g, [-34, -112], back, true); julingAxe(g, back, aB, true);
    /* 岩石巨躯 */
    path(g, '#56624f', '#1f2620', 3.2, function (c) {
      c.moveTo(-39, -142); c.quadraticCurveTo(-54, -112, -43, -75); c.lineTo(-29, -47); c.lineTo(-8, -37);
      c.lineTo(0, -49); c.lineTo(10, -37); c.lineTo(31, -48); c.lineTo(45, -78); c.quadraticCurveTo(54, -113, 39, -142); c.quadraticCurveTo(0, -163, -39, -142); c.closePath();
    });
    ellipse(g, 0, -94, 34, 44, '#73815f', '#1f2620', 2.2, 0);
    /* 胸甲/腹甲岩片 */
    poly(g, [[-43, -137], [-27, -151], [-6, -146], [-3, -117], [-22, -95], [-42, -106]], '#a8956e', '#1f2620', 2.0);
    poly(g, [[6, -146], [28, -149], [45, -134], [43, -108], [21, -96], [5, -118]], '#8e815f', '#1f2620', 2.0);
    poly(g, [[-19, -106], [0, -114], [20, -105], [15, -78], [0, -69], [-15, -78]], '#c0a87c', '#1f2620', 1.8);
    circle(g, 0, -91, 7, '#e6b96a', '#1f2620', 1.8);
    g.fillStyle = '#b0543e'; Z.roundRect(g, -43, -64, 86, 12, 5); g.fill();
    g.fillStyle = 'rgba(255, 209, 140, .62)'; g.fillRect(-36, -61, 42, 2.5);
    /* 鬃毛/肩甲 */
    circle(g, -43, -137, 16, '#6e7a63', '#1f2620', 2.5); circle(g, 43, -137, 16, '#7e8b70', '#1f2620', 2.5);
    poly(g, [[-58, -148], [-44, -160], [-28, -151], [-33, -136], [-51, -131]], '#c2a97b', '#1f2620', 1.8);
    poly(g, [[28, -151], [44, -160], [58, -148], [52, -131], [34, -136]], '#b2976b', '#1f2620', 1.8);
    /* 头：石冠、红眼、长须 */
    g.save(); g.translate(0, -166 + Math.sin(t * 2 + e.seed) * 1.4); g.rotate(lean * 0.4);
    ellipse(g, -19, 0, 7, 10, '#69785e', '#1f2620', 2); ellipse(g, 19, 0, 7, 10, '#69785e', '#1f2620', 2);
    ellipse(g, 0, 0, 24, 23, '#7e8b70', '#1f2620', 2.8, 0);
    ellipse(g, 4, 5, 16, 15, '#c9b18a', '#1f2620', 1.6, 0);
    poly(g, [[-24, -9], [-15, -23], [3, -28], [20, -22], [27, -8], [14, -7], [5, -12], [-6, -8], [-16, -10]], '#b8a37c', '#1f2620', 2.0);
    circle(g, -2, 1, 3.4, '#ffcf6a', '#1f2620', 1.4); circle(g, 13, 1, 3.4, '#ffcf6a', '#1f2620', 1.4);
    circle(g, -2, 1, 1.4, '#331b13', null, 0); circle(g, 13, 1, 1.4, '#331b13', null, 0);
    g.strokeStyle = '#402a20'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(3, 6); g.lineTo(7, 11); g.lineTo(12, 6); g.stroke();
    path(g, '#dfd2ae', '#1f2620', 1.5, function (c) { c.moveTo(-9, 15); c.lineTo(-17, 34); c.lineTo(-2, 27); c.lineTo(2, 42); c.lineTo(8, 27); c.lineTo(19, 35); c.lineTo(10, 15); c.closePath(); });
    g.restore();
    julingArm(g, [34, -112], front, false); julingAxe(g, front, aF, false);
    g.restore();
    g.restore();
    Z.Flash.hit(g, e);
  }

  function julingTelegraph(g, e, time, renderer) {
    var s = e.state, st = e.stateTime;
    var cy = e.y - 86;
    if (s === 'axeWind') {
      renderer._drawWedge(g, e, 210, 0.80, 0.02, clamp(st / 0.62, 0, 1), '#ffb36b', 0.28, cy, time);
      renderer._warnIcon(g, e, time);
    } else if (s === 'leapCrouch') {
      var wind = e.phase === 2 ? 0.40 : 0.48;
      var tx = e.game.player ? e.game.player.x : e.x;
      renderer._drawGroundWarning(g, tx, e.phase === 2 ? 180 : 170, clamp(st / wind, 0, 1), '#ffb36b', time, true, 0.27);
      renderer._warnIcon(g, e, time);
    } else if (s === 'leapAir') {
      renderer._drawGroundWarning(g, e.targetX || e.x, e.phase === 2 ? 180 : 170, 1, '#ffb36b', time, true, 0.27);
    } else if (s === 'sweepWind1') {
      renderer._drawWedge(g, e, 220, 0.90, 0.02, clamp(st / 0.52, 0, 1), '#ffb36b', 0.28, cy, time);
      renderer._warnIcon(g, e, time);
    } else if (s === 'sweepWind2') {
      renderer._drawWedge(g, e, 220, 0.90, 0.02, clamp(st / 0.30, 0, 1), '#ffb36b', 0.28, cy, time);
    } else if (s === 'rocksWind') {
      for (var i = 0; i < e.rocks.length; i++) {
        var r = e.rocks[i];
        if (r.hit) continue;
        var prog = clamp(1 - Math.max(0, r.timer) / 0.75, 0, 1);
        renderer._drawGroundWarning(g, r.x, 70, prog, '#ffb36b', time, true, 0.27);
      }
    }
  }

  Z.ShijiahouEnemy = ShijiahouEnemy;
  Z.LingtaojingEnemy = LingtaojingEnemy;
  Z.registerEnemyClass('shijiahou', ShijiahouEnemy);
  Z.registerEnemyClass('lingtaojing', LingtaojingEnemy);
  Z.registerEnemyArt('shijiahou', { drawFull: drawShijiahou, telegraph: shijiahouTelegraph });
  Z.registerEnemyArt('lingtaojing', { drawFull: drawLingtaojing, telegraph: lingtaoTelegraph });
  Z.registerBossArt('juling', { drawFull: drawJuling, telegraph: julingTelegraph });
})();
