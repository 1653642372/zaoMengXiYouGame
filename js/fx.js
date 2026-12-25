/* 造梦西游 V0.2 — 粒子、飘字、刀光、冲击环与残影 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function Effects(game) {
    this.game = game;
    this.reset();
  }

  Effects.prototype.reset = function () {
    this.particles = [];
    this.floaters = [];
    this.slashes = [];
    this.rings = [];
    this.afterimages = [];
    this.cracks = [];
  };

  Effects.prototype._push = function (arr, item, cap) {
    arr.push(item);
    if (arr.length > cap) arr.splice(0, arr.length - cap);
  };

  Effects.prototype.burst = function (x, y, opts) {
    opts = opts || {};
    var count = opts.count === undefined ? 10 : opts.count;
    var colors = opts.colors || [opts.color || '#ffd08a'];
    var angle = opts.angle === undefined ? 0 : opts.angle;
    var spread = opts.spread === undefined ? Math.PI : opts.spread;
    var speed = opts.speed === undefined ? 260 : opts.speed;
    var minSpeed = opts.minSpeed === undefined ? speed * 0.28 : opts.minSpeed;
    for (var i = 0; i < count; i++) {
      var a = angle + Z.rand(-spread, spread);
      var sp = Z.rand(minSpeed, speed);
      var life = opts.life === undefined ? Z.rand(0.28, 0.62) : (Array.isArray(opts.life) ? Z.rand(opts.life[0], opts.life[1]) : opts.life * Z.rand(0.72, 1.12));
      this._push(this.particles, {
        x: x + Z.rand(-(opts.jitter || 5), opts.jitter || 5),
        y: y + Z.rand(-(opts.jitter || 5), opts.jitter || 5),
        vx: Math.cos(a) * sp + (opts.vx || 0),
        vy: Math.sin(a) * sp + (opts.vy || 0),
        life: life, max: life,
        size: (opts.size || 4) * Z.rand(0.6, 1.25),
        color: colors[Math.floor(Math.random() * colors.length)],
        gravity: opts.gravity === undefined ? 620 : opts.gravity,
        drag: opts.drag === undefined ? 1.8 : opts.drag,
        shape: opts.shape || 'dot',
        rot: Z.rand(0, Math.PI * 2), vr: Z.rand(-7, 7),
        glow: !!opts.glow, add: opts.add !== false && !!opts.glow,
        alpha: opts.alpha === undefined ? 1 : opts.alpha
      }, 520);
    }
  };

  Effects.prototype.dust = function (x, y, dir, count, color) {
    this.burst(x, y - 3, {
      count: count || 5, color: color || '#d0b090', shape: 'smoke',
      speed: 120, minSpeed: 25, angle: dir > 0 ? Math.PI : 0, spread: 1.0,
      life: [0.32, 0.58], size: 9, gravity: -35, drag: 3.3, alpha: 0.38, glow: false, jitter: 8
    });
  };

  Effects.prototype.hitSpark = function (x, y, dir, opts) {
    opts = opts || {};
    var heavy = !!opts.heavy;
    var colors = opts.colors || (heavy ? ['#ffe8a8', '#ffad58', '#ff6e49', '#fff6dd'] : ['#fff1bd', '#ffc067', '#ff8557']);
    this.burst(x, y, {
      count: heavy ? 20 : 11, colors: colors, angle: dir > 0 ? 0 : Math.PI, spread: heavy ? 1.35 : 1.05,
      speed: heavy ? 520 : 390, minSpeed: 90, life: [0.18, heavy ? 0.5 : 0.36],
      size: heavy ? 4.6 : 3.4, gravity: 760, drag: 2.6, shape: 'streak', glow: true, jitter: 9
    });
    this.burst(x, y, {
      count: heavy ? 8 : 4, colors: ['#ffb45e', '#ff6c4a'], speed: 120, minSpeed: 20,
      angle: -Math.PI / 2, spread: 1.1, life: [0.3, 0.6], size: 6, gravity: -80, drag: 1.2, shape: 'ember', glow: true
    });
    this.addRing({ x: x, y: y, r0: heavy ? 12 : 7, r1: heavy ? 66 : 38, life: heavy ? 0.24 : 0.16, color: heavy ? '#ffd68f' : '#fff0c4', width: heavy ? 5 : 3, aspect: 1, fill: false, add: true });
    if (opts.slash) {
      this.addSlash({
        kind: 'sparkArc', x: x, y: y, face: dir, radius: heavy ? 78 : 50,
        startAngle: heavy ? -1.7 : -1.15, endAngle: heavy ? 1.2 : 0.85, width: heavy ? 15 : 9,
        color: '#ffe5a6', life: 0.16
      });
    }
  };

  Effects.prototype.deathBurst = function (x, y, color, count) {
    this.burst(x, y, { count: count || 22, colors: [color || '#ffb168', '#ffe3a4', '#b85d53'], speed: 380, minSpeed: 50, life: [0.4, 1.0], size: 6.5, gravity: 160, drag: 2.2, shape: 'ember', glow: true, jitter: 18 });
    this.burst(x, y, { count: 12, colors: ['#7e7770', '#b6a28a', '#403d44'], speed: 180, minSpeed: 20, life: [0.5, 1.1], size: 16, gravity: -90, drag: 2.0, shape: 'smoke', glow: false, alpha: 0.34, jitter: 20 });
  };

  Effects.prototype.addSlash = function (spec) {
    var life = spec.life || 0.24;
    this._push(this.slashes, {
      kind: spec.kind || 'arc', x: spec.x, y: spec.y, face: spec.face || 1,
      radius: spec.radius || 100, inner: spec.inner || 0.55, startAngle: spec.startAngle === undefined ? -1.25 : spec.startAngle,
      endAngle: spec.endAngle === undefined ? 0.9 : spec.endAngle,
      width: spec.width || 18, color: spec.color || '#ffe3a0', core: spec.core || '#fffaf0',
      life: life, max: life, mode: spec.mode || 'sweep', len: spec.len || 160,
      angle: spec.angle || 0, spin: spec.spin || 0, glow: spec.glow !== false
    }, 80);
  };

  Effects.prototype.addRing = function (spec) {
    var life = spec.life || 0.34;
    this._push(this.rings, {
      x: spec.x, y: spec.y, r0: spec.r0 === undefined ? 12 : spec.r0, r1: spec.r1 || 160,
      life: life, max: life, color: spec.color || '#ffd18c', width: spec.width || 7,
      aspect: spec.aspect === undefined ? 0.3 : spec.aspect, fill: spec.fill !== false,
      add: spec.add !== false, rot: spec.rot || 0, grow: spec.grow || 'out'
    }, 50);
  };

  Effects.prototype.floater = function (x, y, text, opts) {
    opts = opts || {};
    var life = opts.life || 0.76;
    this._push(this.floaters, {
      x: x + Z.rand(-7, 7), y: y, text: String(text), color: opts.color || '#fff0cd',
      size: opts.size || 25, life: life, max: life, vy: opts.vy === undefined ? -86 : opts.vy,
      vx: opts.vx === undefined ? Z.rand(-12, 12) : opts.vx, gravity: opts.gravity === undefined ? 120 : opts.gravity,
      heavy: !!opts.heavy, weight: opts.weight || 800
    }, 60);
  };

  Effects.prototype.afterimage = function (snapshot, opts) {
    opts = opts || {};
    var life = opts.life || 0.28;
    var snap = {};
    for (var k in snapshot) {
      if (Object.prototype.hasOwnProperty.call(snapshot, k) && typeof snapshot[k] !== 'object') snap[k] = snapshot[k];
    }
    this._push(this.afterimages, { snap: snap, kind: snapshot.kind || 'player', life: life, max: life, color: opts.color || '#89e9dc' }, 36);
  };

  Effects.prototype.groundCracks = function (x, radius, count, color) {
    var lines = [];
    for (var i = 0; i < count; i++) {
      var a = Z.rand(0.2, Math.PI - 0.2) * (i % 2 === 0 ? 1 : 1);
      var dir = i % 2 === 0 ? 1 : -1;
      var spread = (Math.sin(a) * (0.35 + Math.random() * 0.65)) * radius * dir;
      var len = radius * Z.rand(0.42, 0.96);
      var bend = Z.rand(-18, 18);
      lines.push({
        x1: x + spread * 0.1, y1: 2, x2: x + spread * 0.52 + bend, y2: Z.rand(4, 10),
        x3: x + spread, y3: Z.rand(10, 22), w: Z.rand(1.8, 4.2)
      });
    }
    this._push(this.cracks, { x: x, y: Z.GROUND, lines: lines, life: 1.5, max: 1.5, color: color || '#ffbd6e', glow: true }, 30);
  };

  Effects.prototype.update = function (dt) {
    var i, p;
    for (i = this.particles.length - 1; i >= 0; i--) {
      p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.vx *= Math.exp(-p.drag * dt);
      p.vy *= Math.exp(-p.drag * 0.32 * dt);
      p.rot += p.vr * dt;
      if (p.shape === 'smoke') { p.size += 16 * dt; p.vx *= Math.exp(-1.4 * dt); }
    }
    for (i = this.floaters.length - 1; i >= 0; i--) {
      p = this.floaters[i]; p.life -= dt;
      if (p.life <= 0) { this.floaters.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gravity * dt;
    }
    for (i = this.slashes.length - 1; i >= 0; i--) {
      p = this.slashes[i]; p.life -= dt; if (p.life <= 0) this.slashes.splice(i, 1);
    }
    for (i = this.rings.length - 1; i >= 0; i--) {
      p = this.rings[i]; p.life -= dt; if (p.life <= 0) this.rings.splice(i, 1);
    }
    for (i = this.afterimages.length - 1; i >= 0; i--) {
      p = this.afterimages[i]; p.life -= dt; if (p.life <= 0) this.afterimages.splice(i, 1);
    }
    for (i = this.cracks.length - 1; i >= 0; i--) {
      p = this.cracks[i]; p.life -= dt; if (p.life <= 0) this.cracks.splice(i, 1);
    }
  };

  Z.Effects = Effects;
})();
