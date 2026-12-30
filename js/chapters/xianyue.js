/* 造梦西游 V1.0 — 第二章 · 斜月三星洞：三星道童 / 观星灵鹤 / 镇洞石狮（CH2-02 正式 AI + 美术 + 预警） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || !Z.Enemy) throw new Error('js/chapters/xianyue.js 必须在 js/enemies.js 之后加载。');
  if (!Z.Actors || !Z.Actors._helpers) throw new Error('js/chapters/xianyue.js 必须在 js/actors.js 之后加载。');
  var H = Z.Actors._helpers;
  var ellipse = H.ellipse, circle = H.circle, poly = H.poly, path = H.path, shadow = H.shadow;
  var lerp = H.lerp, clamp = H.clamp, easeOut = H.easeOut;
  var TAU = Math.PI * 2;

  /* ============================================================
     行为类
     ============================================================ */

  /* ---------------- 三星道童：近战；蓄力 0.46s，前方两连刺（间隔 0.12s，reach 140） ---------------- */
  class SanxingDaotongEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.sanxing_daotong, x);
      this.y = Z.GROUND;
      this.thrustHits = 0;
      this.thrustTimes = [0.04, 0.16];
    }

    _thrustBox() {
      var reach = 140, back = 6;
      var x1 = this.face > 0 ? this.x - back : this.x - reach;
      return { x1: x1, x2: x1 + reach + back, y1: this.y - 104, y2: this.y + 8 };
    }

    _beginThrust(game) {
      this._setState('thrust');
      this.thrustHits = 0;
      this.attackHit = false;
      this.vx = this.face * 70;
      game.fx.dust(this.x, Z.GROUND, this.face, 3, '#a8cfe0');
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
            if (dist > 104) desired = this.face * this.moveSpeed;
            else if (dist < 62) desired = -this.face * this.moveSpeed * 0.55;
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
          if (this.stateTime < 0.22) this.face = dx >= 0 ? 1 : -1;
          this._physics(dt, game, false);
          if (this.stateTime >= 0.46) this._beginThrust(game);
          break;
        case 'thrust':
          this.vx = Z.damp(this.vx, 0, 9, dt);
          this._physics(dt, game, false);
          while (this.thrustHits < this.thrustTimes.length && this.stateTime >= this.thrustTimes[this.thrustHits]) {
            this.thrustHits++;
            this.attackHit = true;
            game.tryHitPlayer(this._thrustBox(), 8, { sourceX: this.x, knockX: 160, lift: 0 });
            var tipX = this.x + this.face * 112, tipY = this.y - 60;
            game.fx.burst(tipX, tipY, { count: 4, colors: ['#c7f6ff', '#8fe4ff', '#fff4c4'], speed: 160, minSpeed: 20, life: [0.12, 0.25], size: 4, gravity: 0, drag: 2, shape: 'ember', glow: true, jitter: 4 });
          }
          if (this.stateTime >= 0.28) this._setState('recover');
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.40) {
            this._setState('chase');
            this.cooldown = 0.85;
          }
          break;
        default:
          this._setState('chase');
      }
    }
  }

  /* ---------------- 观星灵鹤：远程；蓄力 0.60s，扇形三枚星羽（±0.22rad，430 速） ---------------- */
  class GuanxingLingheEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.guanxing_linghe, x);
      this.homeY = Z.GROUND - 54;
      this.y = this.homeY;
      this.onGround = false;
      this.shotsFired = 0;
      this.spread = [-0.22, 0, 0.22];
    }

    _float(dt) {
      this.x = Z.clamp(this.x + this.vx * dt, Z.LEFT + 24, Z.RIGHT - 24);
      var want = this.homeY + Math.sin(this.game.worldTime * 2.5 + this.seed) * 6;
      this.y = Z.damp(this.y, want, 5, dt);
      this.vy = 0;
      this.onGround = false;
    }

    _fireVolley(game) {
      var p = game.player;
      var ox = this.x + this.face * 26, oy = this.y - 64;
      var tx = p.x, ty = p.y - p.h * 0.55;
      var base = Math.atan2(ty - oy, tx - ox);
      var speed = 430;
      for (var i = 0; i < this.spread.length; i++) {
        var a = base + this.spread[i];
        game.spawnEnemyProjectile('starFeather', ox, oy, Math.cos(a) * speed, Math.sin(a) * speed, 9, { radius: 12, life: 4.2, sourceX: this.x, knockX: 120, lift: 0, owner: this });
      }
      this.shotsFired = 3;
      game.fx.burst(ox, oy, { count: 12, colors: ['#dff7ff', '#9fe8ff', '#fff4c4'], speed: 190, minSpeed: 30, life: [0.20, 0.45], size: 5, gravity: 10, drag: 2, shape: 'ember', glow: true });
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
            if (dist < 235) desired = -this.face * this.moveSpeed;
            else if (dist > 470) desired = this.face * this.moveSpeed * 0.9;
            else desired = this.face * this.moveSpeed * 0.14 * Math.sin(game.worldTime * 1.4 + this.seed);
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
          if (this.stateTime < 0.28) this.face = dx >= 0 ? 1 : -1;
          this._float(dt);
          if (this.stateTime >= 0.60) {
            this._fireVolley(game);
            this._setState('recover');
          }
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 10, dt);
          this._float(dt);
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

  /* ---------------- 镇洞石狮：精英；震地吼（0.72s）与石扑（0.55s），破势 105 ---------------- */
  class ZhendongShishiEnemy extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def || Z.ENEMY_DEFS.zhendong_shishi, x);
      this.y = Z.GROUND;
      this.staggerDuration = 1.15;
      this.attackKind = '';
      this.lastMove = '';
      this.slamRadius = 170;
      this.slamAhead = 80;
      this.pounceReach = 260;
      this.pounceHeight = 90;
    }

    _chooseMove(dist) {
      if (dist > 210) return this.lastMove === 'pounce' ? 'slam' : 'pounce';
      if (dist < 130) return this.lastMove === 'slam' ? 'pounce' : 'slam';
      return this.lastMove === 'slam' ? 'pounce' : 'slam';
    }

    _slamBox() {
      var cx = this.x + this.face * this.slamAhead;
      return { x1: cx - this.slamRadius, x2: cx + this.slamRadius, y1: this.y - 86, y2: this.y + 18 };
    }

    _pounceBox() {
      var back = 8;
      var x1 = this.face > 0 ? this.x - back : this.x - this.pounceReach;
      return { x1: x1, x2: x1 + this.pounceReach + back, y1: this.y - this.pounceHeight, y2: this.y };
    }

    _startMove(move, game) {
      this.attackKind = move;
      this.lastMove = move;
      this.vx = 0;
      this._setState('windup');
    }

    _doSlam(game) {
      var box = this._slamBox();
      var cx = this.x + this.face * this.slamAhead;
      game.tryHitPlayer(box, 22, { sourceX: cx, knockX: 420, lift: 220 });
      var fx = game.fx;
      fx.addRing({ x: cx, y: this.y, r0: 20, r1: this.slamRadius + 24, life: 0.42, color: '#a9e6ff', width: 10, aspect: 0.27, fill: true });
      fx.addRing({ x: cx, y: this.y, r0: 8, r1: this.slamRadius * 0.62, life: 0.26, color: '#f1fbff', width: 5, aspect: 0.25, fill: false });
      fx.groundCracks(cx, this.slamRadius, 8, '#9fd8e8');
      fx.burst(cx, Z.GROUND - 8, { count: 20, colors: ['#d6e7f0', '#8fa9ba', '#b8cedb', '#667b8c'], angle: -Math.PI / 2, spread: 1.3, speed: 340, minSpeed: 60, life: [0.35, 0.78], size: 7, gravity: 980, drag: 1.1, shape: 'shard', glow: false, jitter: 20 });
      fx.burst(cx, Z.GROUND - 20, { count: 15, colors: ['#c6d9e4', '#8aa1b1'], angle: -Math.PI / 2, spread: 1.2, speed: 150, minSpeed: 30, life: [0.45, 0.85], size: 18, gravity: -40, drag: 2.2, shape: 'smoke', glow: false, alpha: 0.36 });
      game.shake = Math.max(game.shake, 14);
      game.audio.play('bossSlam');
    }

    _doPounce(game) {
      var box = this._pounceBox();
      game.tryHitPlayer(box, 20, { sourceX: this.x, knockX: 380, lift: 0 });
      var fx = game.fx;
      var tipX = this.x + this.face * 150;
      fx.dust(this.x, Z.GROUND, this.face, 7, '#aab8c4');
      fx.burst(tipX, this.y - 44, { count: 12, colors: ['#cfe5f0', '#9fb6c8', '#f2fbff'], angle: this.face > 0 ? 0 : Math.PI, spread: 0.6, speed: 260, minSpeed: 40, life: [0.25, 0.5], size: 6, gravity: 300, drag: 1.5, shape: 'shard', glow: false, jitter: 12 });
      game.shake = Math.max(game.shake, 8);
      game.audio.play('swing', { stage: 1 });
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
            if (dist > 148) desired = this.face * this.moveSpeed;
            else if (dist < 86) desired = -this.face * this.moveSpeed * 0.35;
          }
          this.vx = Z.damp(this.vx, desired, 6.5, dt);
          if (pAlive && dist < 230 && this.cooldown <= 0 && Math.abs((p.y - 45) - (this.y - this.h * 0.5)) < 155) {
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
          if (this.stateTime >= (this.attackKind === 'slam' ? 0.72 : 0.55)) {
            this._setState('attack');
            this.vx = this.attackKind === 'pounce' ? this.face * 300 : 0;
          }
          break;
        case 'attack':
          this.vx = Z.damp(this.vx, 0, this.attackKind === 'pounce' ? 4.5 : 12, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.04 && !this.attackHit) {
            this.attackHit = true;
            if (this.attackKind === 'slam') this._doSlam(game); else this._doPounce(game);
          }
          if (this.stateTime >= 0.24) this._setState('recover');
          break;
        case 'recover':
          this.vx = Z.damp(this.vx, 0, 15, dt);
          this._physics(dt, game, false);
          if (this.stateTime >= 0.60) {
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
      g.fillStyle = '#d9f4ff';
      g.fillText('◆ ' + e.name + ' · 精英', e.x, top - 7);
      Z.bar(g, e.x - 52, top, 104, 10, e.hp / e.maxHp, '#cf5d52', 'rgba(8,12,20,.82)');
      Z.bar(g, e.x - 52, top + 12, 104, 4.5, e.poise / e.poiseMax, e.poise >= e.poiseMax * 0.8 ? '#ffe08f' : '#b9e7f2', 'rgba(8,12,20,.7)');
      g.font = '500 10px ' + Z.FONT_UI; g.textAlign = 'right'; g.fillStyle = 'rgba(226,247,255,.72)';
      g.fillText('破势 ' + Math.floor(e.poise) + '/' + e.poiseMax, e.x + 52, top + 28);
      g.restore();
    } else if (e.hp < e.maxHp || e.state === 'windup' || e.state === 'thrust' || e.state === 'attack') {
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

  function star4(g, x, y, r, fill, stroke, lw, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 4;
      var rr = i % 2 ? r * 0.38 : r;
      if (i === 0) g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.4; g.stroke(); }
    g.restore();
  }

  /* ---------------- 三星道童：青蓝道袍、星簪发髻、木剑 ---------------- */
  function drawWoodSword(g, hand, angle, glow) {
    g.save(); g.translate(hand[0], hand[1]); g.rotate(angle);
    if (glow > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(150, 235, 255, ' + (0.12 + 0.28 * glow) + ')';
      g.beginPath(); g.ellipse(28, 0, 34, 9, 0, 0, TAU); g.fill();
      g.restore();
    }
    g.lineCap = 'round';
    g.strokeStyle = '#122530'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-9, 0); g.lineTo(40, 0); g.stroke();
    g.strokeStyle = '#b98a52'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-9, 0); g.lineTo(40, 0); g.stroke();
    g.strokeStyle = '#f0d39a'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-4, -1.2); g.lineTo(36, -1.2); g.stroke();
    if (glow > 0) {
      g.strokeStyle = 'rgba(202, 247, 255, ' + (0.45 + 0.45 * glow) + ')'; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(8, 0); g.lineTo(50, 0); g.stroke();
    }
    g.restore();
  }

  function drawSanxingDaotong(g, e, time) {
    shadow(g, e.x, e.y, 23, 0.38);
    enemyBegin(g, e);
    var s = e.state, st = e.stateTime, t = time;
    var stride = Math.sin(t * 10 + e.seed);
    var bob = 0, lean = 0.04;
    var hand = [20, -58], swordAngle = -0.55, glow = 0;
    if (s === 'chase') {
      bob = -Math.abs(stride) * 2;
      hand = [20 + stride * 3, -58];
    } else if (s === 'windup') {
      var u = easeOut(clamp(st / 0.46, 0, 1));
      lean = -0.12 * u; bob = -2 * u;
      hand = [lerp(20, 8, u), lerp(-58, -84, u)];
      swordAngle = lerp(-0.55, -1.15, u); glow = u;
    } else if (s === 'thrust') {
      var w = easeOut(clamp(st / 0.28, 0, 1));
      var jab = Math.sin((st / 0.12) * Math.PI);
      lean = 0.18; hand = [44 + jab * 8, -66];
      swordAngle = lerp(-1.15, -0.06, w); glow = 1;
    } else if (s === 'recover') {
      var r = easeOut(clamp(st / 0.40, 0, 1));
      lean = lerp(0.18, 0.04, r); hand = [lerp(44, 20, r), -58];
      swordAngle = lerp(-0.06, -0.55, r); glow = 1 - r;
    } else if (s === 'hurt') {
      lean = -0.22; hand = [12, -48]; glow = 0;
    } else if (s === 'dead') {
      lean = 0.20; hand = [26, -24]; glow = 0;
    }
    g.translate(0, bob);
    /* 腿与云靴 */
    limb(g, -7, -32, -11 + stride * 4, -6, '#122530', '#2b5264', 13, 7);
    limb(g, 7, -32, 11 - stride * 4, -6, '#122530', '#3a6a7d', 13, 7);
    ellipse(g, -12 + stride * 4, -3, 9, 4.6, '#1f3540', '#0d1d26', 2, 0);
    ellipse(g, 12 - stride * 4, -3, 9, 4.6, '#2c4b59', '#0d1d26', 2, 0);
    /* 后臂 */
    limb(g, -12, -62, -20, -46, '#122530', '#27566a', 11, 6);
    circle(g, -20, -46, 4.5, '#f0c9a6', '#5b3a34', 1.4);
    g.save(); g.translate(0, -32); g.rotate(lean); g.translate(0, 32);
    /* 道袍 */
    path(g, '#2f7288', '#102530', 2.6, function (c) {
      c.moveTo(-15, -69); c.quadraticCurveTo(-20, -51, -17, -31); c.lineTo(-8, -24);
      c.lineTo(0, -29); c.lineTo(8, -24); c.lineTo(17, -31); c.quadraticCurveTo(20, -51, 15, -69);
      c.quadraticCurveTo(0, -76, -15, -69); c.closePath();
    });
    path(g, '#4d9db1', null, 0, function (c) {
      c.moveTo(-8, -68); c.lineTo(0, -58); c.lineTo(8, -68); c.quadraticCurveTo(0, -73, -8, -68); c.closePath();
    });
    g.fillStyle = '#d9f7ff'; g.fillRect(-16, -43, 32, 4);
    g.fillStyle = 'rgba(220, 250, 255, .55)'; g.fillRect(-12, -41.8, 20, 1.3);
    star4(g, 0, -51, 6, '#e6fbff', '#1a3c4a', 1.2, t * 0.45);
    circle(g, 0, -39, 3.6, '#f0d38a', '#4c3a22', 1.2);
    /* 头 */
    g.save(); g.translate(2, -84 + Math.sin(t * 2.2 + e.seed) * 0.8); g.rotate(lean * 0.3);
    circle(g, -1, 1, 14, '#f0c9a6', '#5b3a34', 2.2);
    path(g, '#173b4b', '#0c2029', 2.2, function (c) {
      c.moveTo(-15, 0); c.quadraticCurveTo(-15, -16, 0, -15); c.quadraticCurveTo(15, -16, 15, 0);
      c.quadraticCurveTo(8, -6, 1, -5); c.quadraticCurveTo(-7, -5, -15, 0); c.closePath();
    });
    circle(g, -2, -19, 6.5, '#173b4b', '#0c2029', 2);
    g.strokeStyle = '#e6fbff'; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-11, -21); g.lineTo(9, -22); g.stroke();
    star4(g, 9, -22, 4, '#fff4c4', '#3a5a62', 1, -0.2);
    g.fillStyle = '#f7f2e4'; g.beginPath(); g.arc(-5, 1, 1.9, 0, TAU); g.fill();
    g.beginPath(); g.arc(6, 1, 1.9, 0, TAU); g.fill();
    g.fillStyle = '#1a2a33'; g.beginPath(); g.arc(-5, 1, 0.8, 0, TAU); g.fill();
    g.beginPath(); g.arc(6, 1, 0.8, 0, TAU); g.fill();
    g.strokeStyle = '#8a4b45'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2, 7); g.quadraticCurveTo(1, 9, 4, 7); g.stroke();
    g.restore();
    /* 前臂与木剑 */
    limb(g, 13, -63, hand[0], hand[1], '#122530', '#3f879d', 11, 6);
    drawWoodSword(g, hand, swordAngle, glow);
    circle(g, hand[0], hand[1], 4.6, '#f0c9a6', '#5b3a34', 1.4);
    if (glow > 0.35) {
      star4(g, hand[0] + 24, hand[1] - 13, 4.5 + glow * 2, 'rgba(215, 250, 255, ' + (0.55 + 0.3 * glow) + ')', null, 0, t * 1.2);
    }
    g.restore();
    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  /* ---------------- 观星灵鹤：月白羽、丹顶、长喙、星羽 ---------------- */
  function drawCraneWing(g, x, y, angle, scale, fill, stroke) {
    g.save(); g.translate(x, y); g.rotate(angle); g.scale(scale, 1);
    path(g, fill, stroke, 2, function (c) {
      c.moveTo(0, 0); c.quadraticCurveTo(-24, -14, -48, -4); c.quadraticCurveTo(-34, 4, -38, 12);
      c.quadraticCurveTo(-22, 9, -10, 14); c.quadraticCurveTo(-4, 8, 0, 0); c.closePath();
    });
    g.strokeStyle = 'rgba(42, 78, 96, .55)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-8, 2); g.lineTo(-35, -2); g.moveTo(-8, 4); g.lineTo(-28, 8); g.stroke();
    g.restore();
  }

  function drawGuanxingLinghe(g, e, time) {
    shadow(g, e.x, e.y, 21, 0.28);
    enemyBegin(g, e);
    var s = e.state, st = e.stateTime, t = time;
    var bob = Math.sin(t * 2.6 + e.seed) * 4;
    var wing = 0.35 + 0.12 * Math.sin(t * 5.5 + e.seed);
    var glow = 0, lean = 0, headDy = 0;
    if (s === 'windup') {
      var u = clamp(st / 0.60, 0, 1);
      glow = u; wing = lerp(0.35, 1.0, u); lean = -0.06 * u; headDy = -3 * u;
    } else if (s === 'recover') {
      var r = clamp(st / 0.50, 0, 1);
      glow = 1 - r; wing = lerp(1.0, 0.35, r); lean = -0.06 * (1 - r);
    } else if (s === 'hurt') {
      lean = -0.24; wing = 0.12; headDy = 3;
    } else if (s === 'dead') {
      lean = 0.26; wing = 0.10;
    }
    g.translate(0, bob);
    /* 尾羽 */
    path(g, '#a9d3e5', '#21465a', 1.8, function (c) {
      c.moveTo(-8, -52); c.quadraticCurveTo(-36, -48, -44, -30); c.quadraticCurveTo(-30, -36, -10, -42); c.closePath();
    });
    path(g, '#cceaf5', '#21465a', 1.8, function (c) {
      c.moveTo(-10, -56); c.quadraticCurveTo(-38, -60, -48, -48); c.quadraticCurveTo(-30, -50, -10, -48); c.closePath();
    });
    /* 远侧翅膀 */
    drawCraneWing(g, -8, -64, -2.45 - wing * 0.75, 1, '#b7deee', '#21465a');
    /* 腿与爪 */
    limb(g, -4, -38, -8, -16, '#21465a', '#d9a95c', 3.4, 1.6);
    limb(g, 4, -38, 6, -15, '#21465a', '#e6bb70', 3.4, 1.6);
    g.strokeStyle = '#d9a95c'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-8, -16); g.lineTo(-13, -12); g.moveTo(-8, -16); g.lineTo(-4, -11);
    g.moveTo(6, -15); g.lineTo(2, -11); g.moveTo(6, -15); g.lineTo(11, -11); g.stroke();
    /* 身体 */
    g.save(); g.translate(0, -44); g.rotate(lean); g.translate(0, 44);
    ellipse(g, 0, -56, 17, 21, '#eaf8ff', '#21465a', 2.4, -0.08);
    ellipse(g, 4, -53, 9, 13, '#bfe2ef', null, 0, -0.12);
    /* 颈与头 */
    g.save(); g.translate(0, headDy);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#21465a'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(5, -67); g.bezierCurveTo(19, -76, 10, -92, 18, -101); g.stroke();
    g.strokeStyle = '#eaf8ff'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(5, -67); g.bezierCurveTo(19, -76, 10, -92, 18, -101); g.stroke();
    circle(g, 20, -104, 8.4, '#f4fcff', '#21465a', 2);
    circle(g, 18, -112, 4.2, '#e85f5f', '#7a2f38', 1.2);
    g.fillStyle = '#16323e'; g.beginPath(); g.arc(23, -106, 1.7, 0, TAU); g.fill();
    g.fillStyle = '#fff6d2'; g.beginPath(); g.arc(23.6, -106.6, 0.55, 0, TAU); g.fill();
    poly(g, [[27, -105], [47, -101], [27, -98]], '#e8c56e', '#5b4225', 1.4);
    g.restore();
    /* 近侧翅膀 */
    drawCraneWing(g, 5, -64, -1.25 - wing * 0.65, 0.94, '#f4fcff', '#21465a');
    if (glow > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(160, 235, 255, ' + (0.10 + 0.24 * glow) + ')';
      g.beginPath(); g.arc(16, -98, 16 + 10 * glow, 0, TAU); g.fill();
      g.restore();
      star4(g, 4 + Math.cos(t * 3) * 16, -82 + Math.sin(t * 3) * 7, 4 + glow * 2, 'rgba(225, 250, 255, ' + (0.55 + 0.35 * glow) + ')', null, 0, t * 1.4);
      star4(g, 30 + Math.cos(t * 2.4 + 1) * 10, -70 + Math.sin(t * 2.4 + 1) * 8, 3.2, 'rgba(255, 244, 196, ' + (0.5 + 0.3 * glow) + ')', null, 0, -t);
    }
    g.restore();
    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  /* ---------------- 镇洞石狮：青灰石甲、云纹鬃毛、星纹、四足 ---------------- */
  function drawShishiPaw(g, x, y, far) {
    ellipse(g, x, y, 11, 6.5, far ? '#465b6d' : '#5f7689', '#162530', 2.4, 0);
    g.strokeStyle = 'rgba(20, 36, 48, .75)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x - 5, y + 1); g.lineTo(x - 5, y + 4); g.moveTo(x, y + 1); g.lineTo(x, y + 5); g.moveTo(x + 5, y + 1); g.lineTo(x + 5, y + 4); g.stroke();
  }

  function drawZhendongShishi(g, e, time) {
    shadow(g, e.x, e.y, 44, 0.42);
    enemyBegin(g, e);
    var s = e.state, st = e.stateTime, kind = e.attackKind, t = time;
    var bob = Math.sin(t * 2.1 + e.seed) * 1.4;
    var crouch = 0, lean = 0.02, mouth = 0, glow = 0, headDrop = 0;
    if (s === 'windup') {
      var u = easeOut(clamp(st / (kind === 'slam' ? 0.72 : 0.55), 0, 1));
      if (kind === 'slam') { crouch = 7 * u; lean = -0.08 * u; mouth = u; glow = u; }
      else { crouch = 4 * u; lean = -0.16 * u; mouth = 0.4 * u; glow = 0.55 * u; }
    } else if (s === 'attack') {
      var w = easeOut(clamp(st / 0.24, 0, 1));
      if (kind === 'slam') { crouch = 7 * (1 - w); lean = 0.18 * w; mouth = 1; glow = 1 - w * 0.4; }
      else { lean = 0.24 * w; mouth = 0.6; glow = 0.55; }
    } else if (s === 'recover') {
      var r = easeOut(clamp(st / 0.60, 0, 1));
      lean = lerp(0.18, 0.02, r); crouch = lerp(4, 0, r); glow = 1 - r;
    } else if (s === 'stagger') {
      crouch = 11; headDrop = 9; lean = 0.05; mouth = 0.2;
    } else if (s === 'hurt') {
      lean = -0.15; mouth = 0.3;
    } else if (s === 'dead') {
      lean = 0.22; crouch = 4; mouth = 0.2;
    }
    /* 远侧腿 */
    limb(g, -22, -48, -28, -7, '#14232e', '#3e5365', 19, 11);
    limb(g, 15, -48, 20, -7, '#14232e', '#40576a', 19, 11);
    drawShishiPaw(g, -29, -4, true); drawShishiPaw(g, 21, -4, true);
    /* 近侧腿 */
    limb(g, -12, -48, -15, -5, '#14232e', '#566e82', 21, 12);
    limb(g, 26, -50, 31, -5, '#14232e', '#627b90', 21, 12);
    drawShishiPaw(g, -16, -2, false); drawShishiPaw(g, 32, -2, false);
    g.save();
    g.translate(0, -40 + crouch * 0.25 + bob);
    g.rotate(lean);
    g.translate(0, 40);
    /* 尾巴 */
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#162530'; g.lineWidth = 13;
    g.beginPath(); g.moveTo(-34, -80); g.bezierCurveTo(-56, -86, -58, -104, -46, -112); g.stroke();
    g.strokeStyle = '#5a7285'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-34, -80); g.bezierCurveTo(-56, -86, -58, -104, -46, -112); g.stroke();
    circle(g, -46, -114, 8, '#7d97a9', '#162530', 2.2);
    g.restore();
    /* 躯干 */
    path(g, '#5c7387', '#162530', 3, function (c) {
      c.moveTo(-36, -80); c.quadraticCurveTo(-40, -104, -14, -108);
      c.quadraticCurveTo(18, -113, 32, -95); c.quadraticCurveTo(38, -77, 26, -62);
      c.quadraticCurveTo(-8, -51, -34, -64); c.closePath();
    });
    ellipse(g, -8, -84, 21, 15, '#6f889b', null, 0, -0.12);
    path(g, '#86a1b3', null, 0, function (c) {
      c.moveTo(-30, -90); c.quadraticCurveTo(-24, -104, -8, -105); c.quadraticCurveTo(-16, -96, -18, -86); c.closePath();
    });
    /* 肩部星纹与裂纹 */
    star4(g, -8, -85, 9, '#d8f5ff', '#24495c', 1.6, 0.15);
    g.strokeStyle = 'rgba(27, 50, 64, .7)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-26, -76); g.lineTo(-18, -70); g.lineTo(-20, -63); g.moveTo(10, -68); g.lineTo(16, -76); g.lineTo(22, -78); g.stroke();
    /* 鬃毛（石卷） */
    var mane = [[-2, -122, 13], [-18, -114, 12], [-22, -98, 12], [-8, -88, 11], [8, -96, 11], [12, -118, 11], [0, -132, 10]];
    for (var i = 0; i < mane.length; i++) circle(g, mane[i][0], mane[i][1], mane[i][2], i % 2 ? '#7892a5' : '#668094', '#162530', 2.2);
    /* 头与耳 */
    poly(g, [[14, -122], [18, -137], [27, -123]], '#6f889b', '#162530', 2.4);
    poly(g, [[30, -122], [40, -134], [42, -116]], '#7e98aa', '#162530', 2.4);
    ellipse(g, 26 + (headDrop * 0.25), -108 + headDrop, 21, 18, '#7b96a9', '#162530', 2.8, 0.08);
    ellipse(g, 38 + (headDrop * 0.25), -100 + headDrop, 13, 10, '#9bb4c4', '#162530', 2.2, 0.08);
    /* 眼与鼻 */
    var eye = glow > 0.25 ? '#e4fbff' : '#ffd66b';
    circle(g, 22, -112 + headDrop, 3.4, eye, '#152a35', 1.4);
    circle(g, 22.8, -112.6 + headDrop, 1.1, '#fffbe8', null, 0);
    circle(g, 42 + (headDrop * 0.25), -102 + headDrop, 2.8, '#1b2e3a', null, 0);
    /* 张口与獠牙 */
    if (mouth > 0.08) {
      var open = 3 + mouth * 7;
      path(g, '#1a2630', '#0e1a22', 1.8, function (c) {
        c.moveTo(33 + (headDrop * 0.25), -96 + headDrop); c.lineTo(49 + (headDrop * 0.25), -98 + headDrop);
        c.lineTo(48 + (headDrop * 0.25), -94 + headDrop + open); c.lineTo(35 + (headDrop * 0.25), -94 + headDrop + open * 0.7); c.closePath();
      });
      poly(g, [[37 + (headDrop * 0.25), -96 + headDrop], [40 + (headDrop * 0.25), -89 + headDrop + open * 0.4], [43 + (headDrop * 0.25), -96 + headDrop]], '#f4fbff', '#20333f', 1.2);
      poly(g, [[40 + (headDrop * 0.25), -94 + headDrop + open * 0.7], [43 + (headDrop * 0.25), -88 + headDrop + open * 0.8], [46 + (headDrop * 0.25), -94 + headDrop + open * 0.7]], '#d9f2ff', '#20333f', 1.2);
    } else {
      g.strokeStyle = '#20333f'; g.lineWidth = 2; g.beginPath(); g.moveTo(35 + (headDrop * 0.25), -95 + headDrop); g.quadraticCurveTo(41 + (headDrop * 0.25), -91 + headDrop, 47 + (headDrop * 0.25), -95 + headDrop); g.stroke();
    }
    /* 额心星印 */
    star4(g, 26 + (headDrop * 0.25), -120 + headDrop, 4.2, '#d8f5ff', '#24495c', 1.1, 0);
    /* 蓄力/攻击星辉 */
    if (glow > 0.08) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(160, 235, 255, ' + (0.07 + 0.18 * glow) + ')';
      g.beginPath(); g.arc(26, -96 + headDrop, 22 + 16 * glow, 0, TAU); g.fill();
      g.restore();
    }
    /* 破势硬直：头顶环绕星屑 */
    if (s === 'stagger') {
      for (var k = 0; k < 4; k++) {
        var a = t * 4.2 + k * Math.PI / 2;
        star4(g, 24 + Math.cos(a) * 24, -142 + Math.sin(a) * 6, 4.4, k % 2 ? '#ffe8a8' : '#d8f5ff', '#3a5864', 1, a);
      }
    }
    g.restore();
    g.restore();
    Z.Flash.hit(g, e);
    drawBar(g, e);
  }

  /* ============================================================
     预警：只读 state；由 renderer 的 _drawTelegraphs 分派
     ============================================================ */
  function daotongTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup') return;
    var p = clamp(e.stateTime / 0.46, 0, 1);
    renderer._drawWedge(g, e, 140, 0.24, 0, p, '#9fe8ff', 0.26, e.y - 58, time);
    g.save(); g.translate(e.x + e.face * 12, e.y - 58); g.scale(e.face, 1);
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(210, 247, 255, ' + (0.25 + p * 0.38) + ')';
    g.lineWidth = 2; g.setLineDash([9, 8]); g.lineDashOffset = -time * 44;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(140, 0); g.stroke();
    g.setLineDash([]);
    g.restore();
    renderer._warnIcon(g, e, time);
  }

  function lingheTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup') return;
    var pl = e.game.player;
    if (!pl) return;
    var ox = e.x + e.face * 26, oy = e.y - 64;
    var tx = pl.x, ty = pl.y - pl.h * 0.55;
    var base = Math.atan2(ty - oy, tx - ox);
    var p = clamp(e.stateTime / 0.60, 0, 1);
    var reach = 720;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (var i = -1; i <= 1; i++) {
      var a = base + i * 0.22;
      g.strokeStyle = 'rgba(178, 238, 255, ' + (0.26 + p * 0.36) + ')';
      g.lineWidth = 2; g.setLineDash([7, 9]); g.lineDashOffset = -time * 42;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(a) * reach, oy + Math.sin(a) * reach); g.stroke();
      g.setLineDash([]);
      g.fillStyle = 'rgba(219, 248, 255, ' + (0.34 + p * 0.4) + ')';
      var ex = ox + Math.cos(a) * reach, ey = oy + Math.sin(a) * reach;
      g.beginPath(); g.arc(ex, ey, 5, 0, TAU); g.fill();
    }
    g.restore();
    renderer._warnIcon(g, e, time);
  }

  function shishiTelegraph(g, e, time, renderer) {
    if (e.state !== 'windup') return;
    if (e.attackKind === 'slam') {
      var p = clamp(e.stateTime / 0.72, 0, 1);
      var cx = e.x + e.face * 80;
      renderer._drawGroundWarning(g, cx, 170, p, '#a9e6ff', time, true, 0.27);
    } else if (e.attackKind === 'pounce') {
      var q = clamp(e.stateTime / 0.55, 0, 1);
      g.save(); g.translate(e.x + e.face * 8, e.y - 90); g.scale(e.face, 1);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(158, 226, 255, ' + (0.05 + q * 0.16) + ')';
      g.fillRect(0, 0, 260, 90);
      g.strokeStyle = 'rgba(205, 245, 255, ' + (0.34 + q * 0.38) + ')';
      g.lineWidth = 2.2; g.setLineDash([12, 9]); g.lineDashOffset = -time * 44;
      g.strokeRect(0, 0, 260, 90);
      g.setLineDash([]);
      g.fillStyle = 'rgba(219, 248, 255, ' + (0.38 + q * 0.36) + ')';
      g.beginPath(); g.moveTo(246, 45); g.lineTo(216, 30); g.lineTo(216, 60); g.closePath(); g.fill();
      g.restore();
    }
    renderer._warnIcon(g, e, time);
  }

  Z.SanxingDaotongEnemy = SanxingDaotongEnemy;
  Z.GuanxingLingheEnemy = GuanxingLingheEnemy;
  Z.ZhendongShishiEnemy = ZhendongShishiEnemy;
  if (typeof Z.registerEnemyClass === 'function') {
    Z.registerEnemyClass('sanxing_daotong', SanxingDaotongEnemy);
    Z.registerEnemyClass('guanxing_linghe', GuanxingLingheEnemy);
    Z.registerEnemyClass('zhendong_shishi', ZhendongShishiEnemy);
  }
  if (typeof Z.registerEnemyArt === 'function') {
    Z.registerEnemyArt('sanxing_daotong', { drawFull: drawSanxingDaotong, telegraph: daotongTelegraph });
    Z.registerEnemyArt('guanxing_linghe', { drawFull: drawGuanxingLinghe, telegraph: lingheTelegraph });
    Z.registerEnemyArt('zhendong_shishi', { drawFull: drawZhendongShishi, telegraph: shishiTelegraph });
  }
})();
