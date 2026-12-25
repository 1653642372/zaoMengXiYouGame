/* 造梦西游 V0.2 — 粒子、飘字、刀光、冲击环与残影 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function Effects(game) {
    this.game = game;
    this.quality = 1;
    this.reset();
  }

  Effects.prototype.reset = function () {
    this.particles = [];
    this.particlePool = [];
    this.particleCap = Math.max(120, Math.round(520 * (this.quality || 1)));
    this.floaters = [];
    this.slashes = [];
    this.rings = [];
    this.afterimages = [];
    this.cracks = [];
  };

  /* PERF-03：画质档只缩放视觉粒子的数量与上限，不影响伤害/判定。 */
  Effects.prototype.setQuality = function (scale) {
    if (!isFinite(scale)) return;
    this.quality = Math.max(.25, Math.min(1, Number(scale)));
    this.particleCap = Math.max(120, Math.round(520 * this.quality));
  };

  Effects.prototype._push = function (arr, item, cap) {
    arr.push(item);
    var over = arr.length - cap;
    if (over > 0) {
      if (arr === this.particles) {
        for (var k = 0; k < over; k++) this.particlePool.push(arr[k]);
      }
      arr.splice(0, over);
    }
  };

  Effects.prototype.burst = function (x, y, opts) {
    opts = opts || {};
    var count = opts.count === undefined ? 10 : opts.count;
    if ((this.quality || 1) !== 1) count = Math.max(1, Math.round(count * this.quality));
    if (count <= 0) return;
    var colors = opts.colors || [opts.color || '#ffd08a'];
    var angle = opts.angle === undefined ? 0 : opts.angle;
    var spread = opts.spread === undefined ? Math.PI : opts.spread;
    var speed = opts.speed === undefined ? 260 : opts.speed;
    var minSpeed = opts.minSpeed === undefined ? speed * 0.28 : opts.minSpeed;
    for (var i = 0; i < count; i++) {
      var a = angle + Z.rand(-spread, spread);
      var sp = Z.rand(minSpeed, speed);
      var life = opts.life === undefined ? Z.rand(0.28, 0.62) : (Array.isArray(opts.life) ? Z.rand(opts.life[0], opts.life[1]) : opts.life * Z.rand(0.72, 1.12));
      var p = this.particlePool.length ? this.particlePool.pop() : {};
      p.x = x + Z.rand(-(opts.jitter || 5), opts.jitter || 5);
      p.y = y + Z.rand(-(opts.jitter || 5), opts.jitter || 5);
      p.vx = Math.cos(a) * sp + (opts.vx || 0);
      p.vy = Math.sin(a) * sp + (opts.vy || 0);
      p.life = life; p.max = life;
      p.size = (opts.size || 4) * Z.rand(0.6, 1.25);
      p.color = colors[Math.floor(Math.random() * colors.length)];
      p.gravity = opts.gravity === undefined ? 620 : opts.gravity;
      p.drag = opts.drag === undefined ? 1.8 : opts.drag;
      p.shape = opts.shape || 'dot';
      p.rot = Z.rand(0, Math.PI * 2); p.vr = Z.rand(-7, 7);
      p.glow = !!opts.glow; p.add = opts.add !== false && !!opts.glow;
      p.alpha = opts.alpha === undefined ? 1 : opts.alpha;
      this._push(this.particles, p, this.particleCap);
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
      if (p.life <= 0) {
        this.particlePool.push(p);
        var lastParticle = this.particles.pop();
        if (i < this.particles.length) this.particles[i] = lastParticle;
        continue;
      }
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

  /* PERF-02：命中/受击闪白用的预缓存高光贴图，替代逐帧 ctx.filter。
     两张 128×128 小画布只在加载时各建一次；绘制时只做一次 drawImage + lighter 叠加。 */
  Z.Flash = (function () {
    var SIZE = 128;
    var sprites = {};
    function make(kind) {
      var c = document.createElement('canvas');
      c.width = SIZE; c.height = SIZE;
      var x = c.getContext('2d');
      var gr = x.createRadialGradient(SIZE / 2, SIZE / 2, 1, SIZE / 2, SIZE / 2, SIZE / 2);
      if (kind === 'hurt') {
        gr.addColorStop(0, 'rgba(255, 250, 236, 1)');
        gr.addColorStop(.22, 'rgba(255, 178, 145, .95)');
        gr.addColorStop(.58, 'rgba(255, 104, 88, .42)');
        gr.addColorStop(1, 'rgba(255, 90, 70, 0)');
      } else {
        gr.addColorStop(0, 'rgba(255, 255, 240, 1)');
        gr.addColorStop(.22, 'rgba(255, 240, 184, .95)');
        gr.addColorStop(.58, 'rgba(255, 177, 86, .42)');
        gr.addColorStop(1, 'rgba(255, 135, 60, 0)');
      }
      x.fillStyle = gr;
      x.beginPath(); x.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2); x.fill();
      return c;
    }
    function get(kind) {
      if (!sprites[kind]) sprites[kind] = make(kind);
      return sprites[kind];
    }
    function draw(g, kind, cx, cy, w, h, strength) {
      strength = Math.max(0, Math.min(1, strength || 0));
      if (strength <= .005) return;
      var sprite = get(kind);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha *= strength;
      g.drawImage(sprite, cx - w / 2, cy - h / 2, w, h);
      g.restore();
    }
    /* 预热：把两张小贴图在加载时建好，避免第一次命中才分配画布。 */
    get('hit'); get('hurt');
    return {
      hit: function (g, e) {
        if (!e || !(e.hitFlash > 0) || e.state === 'dead') return;
        draw(g, 'hit', e.x, e.y - e.h * .52, Math.max(84, e.w * 1.85), Math.max(100, e.h * 1.35), e.hitFlash / .13);
      },
      hurt: function (g, p) {
        if (!p || !(p.hurtFlash > 0) || p.action === 'dead') return;
        draw(g, 'hurt', p.x, p.y - p.h * .52, Math.max(90, p.w * 2.0), p.h * 1.45, p.hurtFlash / .22);
      }
    };
  })();

  /* PERF-03：粒子/气晕的预缓存贴图。逐粒子 shadowBlur / 逐帧径向渐变全部改为
     一次 drawImage；streak 的 glow 只在生成 64×16 小贴图时做一次，不在绘制热路径里。 */
  Z.FxSprites = (function () {
    var cache = {};
    function make(shape, color) {
      var c = document.createElement('canvas');
      if (shape === 'streak' || shape === 'spark') {
        c.width = 64; c.height = 16;
        var x = c.getContext('2d'), cy = 8;
        x.lineCap = 'round';
        x.save();
        x.shadowColor = color; x.shadowBlur = 5; x.strokeStyle = color; x.lineWidth = 4;
        x.beginPath(); x.moveTo(8, cy); x.lineTo(56, cy); x.stroke();
        x.restore();
        x.strokeStyle = color; x.lineWidth = 3.2;
        x.beginPath(); x.moveTo(8, cy); x.lineTo(56, cy); x.stroke();
        x.strokeStyle = 'rgba(255,246,220,.82)'; x.lineWidth = 1.3;
        x.beginPath(); x.moveTo(16, cy); x.lineTo(48, cy); x.stroke();
        return c;
      }
      var S = 64;
      c.width = S; c.height = S;
      var g = c.getContext('2d');
      var gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      if (shape === 'smoke') {
        gr.addColorStop(0, color); gr.addColorStop(.6, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      } else if (shape === 'ember') {
        gr.addColorStop(0, '#fff6d5'); gr.addColorStop(.35, color); gr.addColorStop(1, 'rgba(255,100,60,0)');
      } else {
        gr.addColorStop(0, color); gr.addColorStop(.45, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      }
      g.fillStyle = gr;
      g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); g.fill();
      return c;
    }
    function get(shape, color) {
      var key = shape + '|' + color;
      if (!cache[key]) cache[key] = make(shape, color);
      return cache[key];
    }
    return { get: get };
  })();

  Z.Effects = Effects;
})();
