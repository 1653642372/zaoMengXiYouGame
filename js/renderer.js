/* 造梦西游 V0.2 — 场景合成、预警、弹道、特效渲染与 HUD 驱动 */
(function () {
  'use strict';
  var Z = window.ZMXY;
  var TAU = Math.PI * 2;

  function Renderer(canvas, game) {
    this.canvas = canvas;
    /* PERF-08：静态背景改由独立底层 canvas 显示，主画布每帧只清空并画动态层。 */
    this.ctx = canvas.getContext('2d');
    this.game = game;
    this.dpr = 0;
    this.bgCanvas = null;
    this.bgCtx = null;
    this.backdrop = new Z.Backdrop();
    this._backdropTheme = 'prologue';
    this.hud = new Z.Hud();
    this.resize();
  }

  Renderer.prototype.resize = function () {
    var quality = Z.QUALITY[this.game.settings.quality] || Z.QUALITY.balanced;
    var dpr = Math.max(1, Math.min(quality.dprCap, window.devicePixelRatio || 1));
    if (dpr === this.dpr && this.bgCanvas) return;
    this.dpr = dpr;
    this.canvas.width = Math.round(Z.W * dpr);
    this.canvas.height = Math.round(Z.H * dpr);
    if (this.bgCanvas && this.bgCanvas.parentNode) this.bgCanvas.parentNode.removeChild(this.bgCanvas);
    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.className = 'game-bg';
    this.bgCanvas.setAttribute('aria-hidden', 'true');
    this.bgCanvas.width = Math.round(Z.W * dpr);
    this.bgCanvas.height = Math.round(Z.H * dpr);
    this.bgCtx = this.bgCanvas.getContext('2d');
    this.bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._backdropTheme = this.game.themeId || 'prologue';
    this.backdrop.build(this.bgCtx, this._backdropTheme);
    if (this.canvas.parentNode) this.canvas.parentNode.insertBefore(this.bgCanvas, this.canvas);
    this.ctx.imageSmoothingEnabled = true;
  };

  Renderer.prototype.draw = function (dtRaw) {
    var g = this.ctx, game = this.game;
    var dt = Math.max(0, Math.min(dtRaw || 0, .05));
    var themeId = game.themeId || 'prologue';
    if (this.bgCtx && this._backdropTheme !== themeId) {
      this._backdropTheme = themeId;
      this.backdrop.build(this.bgCtx, themeId);
    }
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.filter = 'none';
    g.shadowBlur = 0;
    g.shadowColor = 'transparent';
    g.lineCap = 'butt';
    g.lineJoin = 'miter';
    g.setLineDash([]);
    g.clearRect(0, 0, Z.W, Z.H);
    this.backdrop.drawAmbient(g, game.ambientTime, game.state);

    if (game.state === 'menu' || game.state === 'intro') {
      this._drawShowcase(g, game);
    } else {
      g.save();
      if (game.state === 'playing' && game.settings.shake && game.shake > .1) {
        var t = game.ambientTime;
        var amp = Math.min(game.shake, 24);
        g.translate((Math.sin(t * 171) * .62 + Math.sin(t * 97 + 1.4) * .38) * amp, (Math.cos(t * 143) * .65 + Math.sin(t * 113 + .4) * .35) * amp * .64);
      }
      this._drawCracks(g, game);
      this._drawGroundZones(g, game);
      this._drawRings(g, game);
      this._drawTelegraphs(g, game);
      this._drawAfterimages(g, game);
      this._drawPickups(g, game);
      this._drawProjectiles(g, game);
      for (var i = 0; i < game.enemies.length; i++) {
        var en = game.enemies[i];
        Z.Actors.drawEnemy(g, en, game.worldTime);
        if ((en.wetTime || 0) > 0 && en.state !== 'dead') this._drawWetStatus(g, en, game.worldTime);
      }
      Z.Actors.drawPlayer(g, game.player);
      this._drawSlashes(g, game);
      this._drawParticles(g, game);
      this._drawFloaters(g, game);
      g.restore();
    }

    this.backdrop.drawForeground(g, game.ambientTime);

    if (game.state === 'playing' || game.state === 'paused' || game.state === 'victory' || game.state === 'defeat') {
      this._drawDangerVignette(g, game);
      this.hud.draw(g, game, dt);
    }
  };

  Renderer.prototype._drawShowcase = function (g, game) {
    var p = game.player;
    var cx = p.x;
    g.save();
    g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(cx, Z.GROUND - 40, 20, cx, Z.GROUND - 40, 300);
    gr.addColorStop(0, 'rgba(255, 191, 122, .15)'); gr.addColorStop(.5, 'rgba(255, 137, 88, .055)'); gr.addColorStop(1, 'rgba(255, 110, 70, 0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, Z.GROUND - 40, 300, 0, TAU); g.fill();
    g.restore();
    Z.Actors.drawPlayer(g, p);
  };

  Renderer.prototype._drawCracks = function (g, game) {
    var arr = game.fx.cracks;
    for (var i = 0; i < arr.length; i++) {
      var c = arr[i], k = c.life / c.max;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, k * 1.15);
      g.translate(c.x, c.y); g.lineCap = 'round'; g.lineJoin = 'round';
      for (var j = 0; j < c.lines.length; j++) {
        var l = c.lines[j];
        var lw = l.w * (0.45 + k * .55);
        /* PERF-03：用一层低 alpha 宽线模拟原来的 shadowBlur 光晕（不逐帧做模糊）。 */
        g.globalAlpha = Math.min(1, k * 1.15) * .20;
        g.strokeStyle = c.color; g.lineWidth = lw * 2.4;
        g.beginPath(); g.moveTo(l.x1, l.y1); g.lineTo(l.x2, l.y2); g.lineTo(l.x3, l.y3); g.stroke();
        g.globalAlpha = Math.min(1, k * 1.15);
        g.strokeStyle = c.color; g.lineWidth = lw;
        g.beginPath(); g.moveTo(l.x1, l.y1); g.lineTo(l.x2, l.y2); g.lineTo(l.x3, l.y3); g.stroke();
        g.strokeStyle = 'rgba(255, 244, 214, .62)'; g.lineWidth = Math.max(1, l.w * .25 * k);
        g.beginPath(); g.moveTo(l.x1, l.y1); g.lineTo(l.x2, l.y2); g.stroke();
      }
      g.restore();
    }
  };

  Renderer.prototype._drawRings = function (g, game) {
    var arr = game.fx.rings;
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i], p = 1 - r.life / r.max;
      var rad = Z.lerp(r.r0, r.r1, Z.easeOut(p));
      var alpha = Math.pow(Math.max(0, 1 - p), .62);
      g.save(); g.translate(r.x, r.y); g.scale(1, r.aspect);
      if (r.add) g.globalCompositeOperation = 'lighter';
      g.globalAlpha = alpha;
      if (r.fill) {
        g.globalAlpha = alpha * .13;
        g.fillStyle = r.color;
        g.beginPath(); g.arc(0, 0, Math.max(1, rad), 0, TAU); g.fill();
      }
      /* PERF-03：先用更宽的半透明线模拟光晕，替代逐帧 shadowBlur。 */
      g.globalAlpha = alpha * .22;
      g.strokeStyle = r.color; g.lineWidth = r.width * (1.4 + .8 * (1 - p)); g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, Math.max(1, rad), 0, TAU); g.stroke();
      g.globalAlpha = alpha;
      g.strokeStyle = r.color; g.lineWidth = r.width * (.45 + .55 * (1 - p)); g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, Math.max(1, rad), 0, TAU); g.stroke();
      g.globalAlpha = alpha * .6; g.strokeStyle = '#fff3d6'; g.lineWidth = Math.max(1, r.width * .24);
      g.beginPath(); g.arc(0, 0, Math.max(1, rad), -2.5 + p * 2, -.7 + p * 2); g.stroke();
      g.restore();
    }
  };

  Renderer.prototype._drawWedge = function (g, e, radius, halfAngle, tilt, progress, color, maxAlpha, cy, time) {
    var alpha = .035 + progress * maxAlpha;
    var pulse = progress > .78 ? .55 + .45 * Math.sin(time * 38) : 1;
    g.save(); g.translate(e.x + e.face * 18, cy); g.scale(e.face, 1);
    g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(0, 0, 10, 0, 0, radius);
    gr.addColorStop(0, 'rgba(255, 121, 78, ' + (alpha * .12) + ')');
    gr.addColorStop(.72, 'rgba(255, 124, 78, ' + alpha + ')');
    gr.addColorStop(1, 'rgba(255, 172, 104, ' + (alpha * 1.15 * pulse) + ')');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, radius, -halfAngle - tilt, halfAngle - tilt); g.closePath(); g.fill();
    g.globalAlpha = .42 + progress * .38;
    g.strokeStyle = color; g.lineWidth = 2.2; g.setLineDash([10, 9]); g.lineDashOffset = -time * 48;
    g.beginPath(); g.arc(0, 0, radius, -halfAngle - tilt, halfAngle - tilt); g.stroke();
    g.setLineDash([]);
    g.strokeStyle = 'rgba(255, 230, 182, ' + (.22 + progress * .38) + ')'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(-halfAngle - tilt) * radius, Math.sin(-halfAngle - tilt) * radius);
    g.moveTo(0, 0); g.lineTo(Math.cos(halfAngle - tilt) * radius, Math.sin(halfAngle - tilt) * radius); g.stroke();
    g.restore();
  };

  Renderer.prototype._drawGroundWarning = function (g, x, radius, progress, color, time, strong, aspect) {
    g.save(); g.translate(x, Z.GROUND + 4); g.scale(1, aspect || .28);
    var alpha = .06 + progress * (strong ? .21 : .14);
    var pulse = progress > .7 ? .6 + .4 * Math.sin(time * 28) : 1;
    g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(0, 0, radius * .15, 0, 0, radius);
    gr.addColorStop(0, 'rgba(255, 127, 78, ' + (alpha * .22) + ')');
    gr.addColorStop(.72, 'rgba(255, 128, 78, ' + alpha + ')');
    gr.addColorStop(1, 'rgba(255, 194, 118, ' + (alpha * 1.15 * pulse) + ')');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, radius, 0, TAU); g.fill();
    g.globalAlpha = .5 + .32 * progress;
    g.strokeStyle = color; g.lineWidth = 8; g.setLineDash([22, 15]); g.lineDashOffset = -time * 44;
    g.beginPath(); g.arc(0, 0, radius, 0, TAU); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255, 239, 203, ' + (.22 + progress * .36) + ')'; g.lineWidth = 2.6;
    g.beginPath(); g.arc(0, 0, radius * (.25 + .70 * progress), 0, TAU); g.stroke();
    g.restore();
  };

  Renderer.prototype._warnIcon = function (g, e, time) {
    if (e.state !== 'windup' && e.state !== 'slamCrouch' && e.state !== 'swipeWind' && e.state !== 'comboWind' && e.state !== 'orbsWind') return;
    if (e.boss) return; /* Boss 以大型预警为主，避免头顶堆叠 */
    var art = e.artId || e.type;
    var x = e.x, y = e.y - (art === 'archer' ? 0 : 0) - e.h - 35 + Math.sin(time * 10 + e.seed) * 3;
    var r = 11 + Math.sin(time * 17) * 1.5;
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
    g.fillStyle = 'rgba(34, 18, 20, .82)'; g.strokeStyle = 'rgba(255, 170, 102, .92)'; g.lineWidth = 2.2;
    Z.roundRect(g, -r, -r, r * 2, r * 2, 3); g.fill(); g.stroke();
    g.rotate(-Math.PI / 4);
    g.fillStyle = '#ffe1ae'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 15px ' + Z.FONT_UI; g.fillText('!', 0, 1);
    g.restore();
  };

  Renderer.prototype._drawTelegraphs = function (g, game) {
    var time = game.worldTime;
    var arr = game.enemies;
    for (var i = 0; i < arr.length; i++) {
      var e = arr[i];
      if (e.state === 'dead') continue;
      if (e.boss) {
        var bossArt = Z.BOSS_ART && Z.BOSS_ART[e.artId];
        if (bossArt && typeof bossArt.telegraph === 'function') { bossArt.telegraph(g, e, time, this); continue; }
        if (Z.Actors.drawBossTelegraph) Z.Actors.drawBossTelegraph(g, e, time);
        continue;
      }
      var customArt = Z.ENEMY_ART && Z.ENEMY_ART[e.artId];
      if (customArt && typeof customArt.telegraph === 'function') { customArt.telegraph(g, e, time, this); continue; }
      var art = e.artId || e.type;
      if (art === 'scout') {
        if (e.state === 'windup') {
          var p = Z.clamp(e.stateTime / .42, 0, 1);
          this._drawWedge(g, e, 135, .67, .03, p, '#ff9b64', .24, e.y - 54, time);
          this._warnIcon(g, e, time);
        }
      } else if (art === 'brute') {
        if (e.state === 'windup') {
          var bp = Z.clamp(e.stateTime / .74, 0, 1);
          var bx = e.x + e.face * 26;
          this._drawGroundWarning(g, bx, 158, bp, '#bce2ba', time, true, .27);
          this._warnIcon(g, e, time);
        }
      } else if (art === 'archer') {
        if (e.state === 'windup') {
          var ap = Z.clamp(e.stateTime / .55, 0, 1);
          var pl = game.player;
          var ox = e.x + e.face * 34, oy = e.y - 70;
          var tx = pl.x + pl.vx * .22, ty = pl.y - pl.h * .55;
          var dx = tx - ox, dy = ty - oy, len = Math.max(1, Math.hypot(dx, dy));
          var nx = dx / len, ny = dy / len;
          var reach = 740;
          g.save();
          g.globalCompositeOperation = 'lighter';
          var lg = g.createLinearGradient(ox, oy, ox + nx * reach, oy + ny * reach);
          lg.addColorStop(0, 'rgba(255, 211, 148, ' + (.3 + ap * .5) + ')');
          lg.addColorStop(.55, 'rgba(255, 132, 86, ' + (.12 + ap * .24) + ')');
          lg.addColorStop(1, 'rgba(255, 120, 85, 0)');
          g.strokeStyle = lg; g.lineWidth = 2 + ap * 2.2; g.setLineDash([11, 13]); g.lineDashOffset = -time * 64;
          g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + nx * reach, oy + ny * reach); g.stroke();
          g.setLineDash([]);
          g.fillStyle = 'rgba(255, 220, 168, ' + (.35 + ap * .5) + ')';
          g.save(); g.translate(ox + nx * 380, oy + ny * 380); g.rotate(Math.atan2(ny, nx));
          g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, -6); g.lineTo(-3, 0); g.lineTo(-7, 6); g.closePath(); g.fill(); g.restore();
          g.strokeStyle = 'rgba(255, 218, 154, ' + (.45 + .3 * ap) + ')'; g.lineWidth = 2.2;
          g.beginPath(); g.arc(ox, oy, 16 + ap * 16, 0, TAU); g.stroke();
          g.beginPath(); g.arc(ox, oy, 8 + ap * 6, 0, TAU); g.stroke();
          g.restore();
          this._warnIcon(g, e, time);
        }
      }
    }
  };

  /* CH2-03：业火红莲地面火区（预警期虚线圈，燃烧期火莲纹；不使用 shadowBlur/ctx.filter）。 */
  Renderer.prototype._drawGroundZones = function (g, game) {
    var zones = game.groundZones || [];
    var time = game.worldTime;
    for (var i = 0; i < zones.length; i++) {
      var z = zones[i];
      g.save(); g.translate(z.x, Z.GROUND + 2); g.scale(1, 0.28);
      if (!z.burning) {
        var p = clamp01(1 - z.timer / (z.warm || 0.8));
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = 'rgba(255, 98, 74, ' + (0.06 + p * 0.15) + ')';
        g.beginPath(); g.arc(0, 0, z.r, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255, 186, 128, ' + (0.45 + p * 0.4) + ')'; g.lineWidth = 7;
        g.setLineDash([18, 14]); g.lineDashOffset = -time * 36;
        g.beginPath(); g.arc(0, 0, z.r, 0, TAU); g.stroke(); g.setLineDash([]);
        g.strokeStyle = 'rgba(255, 236, 196, ' + (0.2 + p * 0.4) + ')'; g.lineWidth = 3;
        g.beginPath(); g.arc(0, 0, z.r * (0.3 + 0.6 * p), 0, TAU); g.stroke();
      } else {
        var lifeP = clamp01(z.timer / (z.life || 2.0));
        g.globalCompositeOperation = 'lighter';
        var fade = Math.min(1, lifeP * 3);
        g.fillStyle = 'rgba(232, 55, 44, ' + (0.20 * fade) + ')';
        g.beginPath(); g.arc(0, 0, z.r, 0, TAU); g.fill();
        for (var k = 0; k < 8; k++) {
          var a = k * Math.PI / 4 + time * 0.6;
          g.save(); g.rotate(a);
          g.fillStyle = k % 2 ? 'rgba(255, 126, 74, ' + (0.42 * fade) + ')' : 'rgba(255, 82, 70, ' + (0.46 * fade) + ')';
          g.beginPath(); g.ellipse(z.r * 0.46, 0, z.r * 0.44, z.r * 0.22, 0, 0, TAU); g.fill();
          g.restore();
        }
        g.strokeStyle = 'rgba(255, 206, 132, ' + (0.6 * fade) + ')'; g.lineWidth = 5;
        g.beginPath(); g.arc(0, 0, z.r, 0, TAU); g.stroke();
        g.fillStyle = 'rgba(255, 236, 170, ' + (0.45 * fade) + ')';
        g.beginPath(); g.arc(0, 0, z.r * 0.28, 0, TAU); g.fill();
      }
      g.restore();
    }
  };
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  /* CHAR-04：潮湿目标脚下低频水纹 + 头顶小水滴，不建渐变/不使用滤镜。 */
  Renderer.prototype._drawWetStatus = function (g, e, time) {
    var alpha = Math.min(1, (e.wetTime || 0) / .5);
    var pulse = .5 + .5 * Math.sin(time * 2.1 + e.id);
    g.save();
    g.globalAlpha = alpha;
    g.strokeStyle = 'rgba(159, 232, 242, ' + (.32 + pulse * .18) + ')';
    g.lineWidth = 2;
    g.beginPath(); g.ellipse(e.x, Z.GROUND + 2, 30 + pulse * 4, 7.5, 0, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(201, 244, 250, ' + (.16 + pulse * .12) + ')';
    g.beginPath(); g.ellipse(e.x, Z.GROUND + 2, 20 + pulse * 3, 4.8, 0, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(159, 232, 242, ' + (.55 + pulse * .25) + ')';
    var bx = e.x + e.w * .28, by = e.y - e.h - 12 - pulse * 2;
    for (var i = 0; i < 3; i++) {
      var dx = (i - 1) * 7, dy = i === 1 ? 0 : 4;
      g.beginPath(); g.moveTo(bx + dx, by + dy - 5);
      g.quadraticCurveTo(bx + dx + 4, by + dy + 1, bx + dx, by + dy + 4);
      g.quadraticCurveTo(bx + dx - 4, by + dy + 1, bx + dx, by + dy - 5);
      g.fill();
    }
    g.restore();
  };

  Renderer.prototype._drawAfterimages = function (g, game) {
    var arr = game.fx.afterimages;
    for (var i = 0; i < arr.length; i++) {
      var a = arr[i];
      if (a.kind === 'player') Z.Actors.drawPlayer(g, a.snap, { ghost: true, alpha: .34 * (a.life / a.max) });
    }
  };

  Renderer.prototype._drawPickups = function (g, game) {
    var arr = game.pickups;
    for (var i = 0; i < arr.length; i++) {
      var q = arr[i];
      var bob = Math.sin(q.age * 4 + q.spin) * 4;
      var alpha = Z.clamp(q.life / 1.4, 0, 1);
      g.save(); g.translate(q.x, q.y + bob); g.globalAlpha = alpha;
      g.globalCompositeOperation = 'lighter';
      var gr = g.createRadialGradient(0, 0, 2, 0, 0, 36);
      gr.addColorStop(0, 'rgba(196, 246, 181, .72)'); gr.addColorStop(.38, 'rgba(107, 214, 173, .27)'); gr.addColorStop(1, 'rgba(87, 180, 152, 0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(195, 245, 197, .46)'; g.lineWidth = 1.6; g.setLineDash([4, 5]); g.lineDashOffset = -q.spin * 9;
      g.beginPath(); g.ellipse(0, 0, 19, 8, -.35, 0, TAU); g.stroke(); g.setLineDash([]);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#1a322f'; g.strokeStyle = '#0e1b1e'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.stroke();
      g.save(); g.rotate(q.spin * .45);
      g.fillStyle = '#a9efc1'; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-1, -8, 10, 0); g.quadraticCurveTo(1, 8, -8, 0); g.closePath(); g.fill();
      g.strokeStyle = '#376b5e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, 0); g.lineTo(9, 0); g.stroke();
      g.restore();
      g.fillStyle = 'rgba(255, 249, 209, .86)'; g.beginPath(); g.arc(-3, -4, 2.4, 0, TAU); g.fill();
      g.restore();
    }
  };

  Renderer.prototype._drawProjectiles = function (g, game) {
    var arr = game.projectiles;
    for (var i = 0; i < arr.length; i++) {
      var q = arr[i];
      if (q.kind === 'fireOrb') {
        g.save(); g.translate(q.x, q.y);
        /* 尾焰 */
        g.save(); g.rotate(q.rot); g.globalCompositeOperation = 'lighter';
        var tg = g.createLinearGradient(-86, 0, 10, 0);
        tg.addColorStop(0, 'rgba(255, 100, 62, 0)'); tg.addColorStop(.55, 'rgba(255, 143, 80, .25)'); tg.addColorStop(1, 'rgba(255, 211, 142, .6)');
        g.fillStyle = tg; g.beginPath(); g.moveTo(-92, 0); g.quadraticCurveTo(-32, -24, 10, -12); g.lineTo(10, 12); g.quadraticCurveTo(-30, 22, -92, 0); g.closePath(); g.fill();
        g.restore();
        /* 外焰 */
        g.globalCompositeOperation = 'lighter';
        for (var k = 0; k < 5; k++) {
          var a = q.age * (7 + k * .3) + k * 1.3;
          g.save(); g.rotate(a); g.globalAlpha = .55 + .25 * Math.sin(q.age * 19 + k);
          g.fillStyle = k % 2 ? '#ff8e53' : '#ffc36f';
          g.beginPath(); g.moveTo(10, -8); g.quadraticCurveTo(38 + 6 * Math.sin(q.age * 12 + k), -13, 44, 0); g.quadraticCurveTo(32, 12, 10, 8); g.closePath(); g.fill();
          g.restore();
        }
        g.globalCompositeOperation = 'lighter';
        var glow = g.createRadialGradient(0, 0, 3, 0, 0, q.phase >= 3 ? 62 : 52);
        glow.addColorStop(0, 'rgba(255, 231, 172, .68)'); glow.addColorStop(.35, 'rgba(255, 140, 79, .28)'); glow.addColorStop(1, 'rgba(255, 90, 60, 0)');
        g.fillStyle = glow; g.beginPath(); g.arc(0, 0, q.phase >= 3 ? 62 : 52, 0, TAU); g.fill();
        g.globalCompositeOperation = 'source-over';
        var core = g.createRadialGradient(-5, -6, 1, 0, 0, 19);
        core.addColorStop(0, '#fff7da'); core.addColorStop(.35, '#ffd07a'); core.addColorStop(.78, '#ef6b48'); core.addColorStop(1, '#9d2d39');
        g.fillStyle = core; g.strokeStyle = '#431a25'; g.lineWidth = 2.2;
        g.beginPath(); g.arc(0, 0, q.phase >= 3 ? 19 : 16.5, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255, 246, 215, .86)'; g.beginPath(); g.arc(-5, -6, 4.2, 0, TAU); g.fill();
        g.restore();
      } else if (q.kind === 'peachPit') {
        g.save(); g.translate(q.x, q.y); g.rotate(q.rot);
        g.strokeStyle = 'rgba(255, 189, 151, .34)'; g.lineWidth = 7; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-22, 0); g.lineTo(-5, 0); g.stroke();
        Z.Actors._helpers.circle(g, 0, 0, 11, '#f4b28e', '#60343a', 2.2);
        Z.Actors._helpers.circle(g, 0, 0, 6.6, '#8b5a45', '#60343a', 1.3);
        Z.Actors._helpers.ellipse(g, -2, -2, 2.4, 1.3, '#ffd5b5', null, 0, -0.5);
        g.restore();
      } else if (q.kind === 'ringDisc') {
        g.save(); g.translate(q.x, q.y);
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = 'rgba(255, 152, 96, .18)';
        g.beginPath(); g.arc(0, 0, q.radius * 1.55, 0, TAU); g.fill();
        g.globalCompositeOperation = 'source-over';
        g.rotate(q.age * 18);
        g.strokeStyle = '#5a2625'; g.lineWidth = 9;
        g.beginPath(); g.arc(0, 0, q.radius * 0.68, 0, TAU); g.stroke();
        g.strokeStyle = '#f5c968'; g.lineWidth = 5.5;
        g.beginPath(); g.arc(0, 0, q.radius * 0.68, 0, TAU); g.stroke();
        g.strokeStyle = '#fff1b8'; g.lineWidth = 1.8;
        g.beginPath(); g.arc(0, 0, q.radius * 0.78, 0.2, 2.4); g.stroke();
        for (var rd = 0; rd < 4; rd++) {
          g.save(); g.rotate(rd * Math.PI / 2);
          g.fillStyle = '#ff6252'; g.strokeStyle = '#5a2625'; g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(q.radius * 0.45, 0); g.lineTo(q.radius * 1.08, -5); g.lineTo(q.radius * 1.08, 5); g.closePath(); g.fill(); g.stroke();
          g.restore();
        }
        g.restore();
      } else if (q.kind === 'starFeather') {
        g.save(); g.translate(q.x, q.y); g.rotate(q.rot);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = 'rgba(158, 236, 255, .28)'; g.lineWidth = 7; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-28, 0); g.lineTo(-8, 0); g.stroke();
        g.fillStyle = 'rgba(191, 242, 255, .16)';
        g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill();
        g.globalCompositeOperation = 'source-over';
        var sfg = g.createLinearGradient(-22, 0, 26, 0);
        sfg.addColorStop(0, '#4d8fa9'); sfg.addColorStop(.5, '#bfeeff'); sfg.addColorStop(1, '#fff6cc');
        g.fillStyle = sfg; g.strokeStyle = '#1d3d51'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-4, -10, 16, -6); g.lineTo(26, 0); g.lineTo(16, 6); g.quadraticCurveTo(-4, 10, -22, 0); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255, 255, 255, .72)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(-14, 0); g.lineTo(20, 0); g.stroke();
        g.strokeStyle = 'rgba(38, 82, 102, .55)'; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(-2, -1); g.lineTo(9, -5); g.moveTo(0, 2); g.lineTo(11, 5); g.stroke();
        g.fillStyle = 'rgba(255, 248, 201, .9)';
        g.beginPath();
        for (var sf = 0; sf < 8; sf++) {
          var sfa = -Math.PI / 2 + sf * Math.PI / 4, sfr = sf % 2 ? 2 : 5.4;
          if (sf === 0) g.moveTo(15 + Math.cos(sfa) * sfr, -1 + Math.sin(sfa) * sfr);
          else g.lineTo(15 + Math.cos(sfa) * sfr, -1 + Math.sin(sfa) * sfr);
        }
        g.closePath(); g.fill();
        g.restore();
      } else {
        /* 翎火 */
        g.save(); g.translate(q.x, q.y); g.rotate(q.rot);
        g.globalCompositeOperation = 'lighter';
        var fg = g.createLinearGradient(-76, 0, 18, 0);
        fg.addColorStop(0, 'rgba(255, 120, 80, 0)'); fg.addColorStop(.58, 'rgba(255, 150, 91, .25)'); fg.addColorStop(1, 'rgba(255, 223, 159, .52)');
        g.fillStyle = fg; g.beginPath(); g.moveTo(-88, 0); g.quadraticCurveTo(-34, -8, 8, -8); g.lineTo(21, 0); g.lineTo(8, 8); g.quadraticCurveTo(-34, 8, -88, 0); g.closePath(); g.fill();
        var fl = g.createRadialGradient(0, 0, 2, 0, 0, 34);
        fl.addColorStop(0, 'rgba(255, 228, 170, .5)'); fl.addColorStop(1, 'rgba(255, 122, 80, 0)');
        g.fillStyle = fl; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill();
        g.globalCompositeOperation = 'source-over';
        var fg2 = g.createLinearGradient(-22, 0, 24, 0);
        fg2.addColorStop(0, '#a44338'); fg2.addColorStop(.45, '#ffc17a'); fg2.addColorStop(1, '#fff2d0');
        g.fillStyle = fg2; g.strokeStyle = '#361b23'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(-6, -10, 16, -6); g.lineTo(26, 0); g.lineTo(16, 6); g.quadraticCurveTo(-6, 9, -24, 0); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255, 240, 200, .68)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-15, 0); g.lineTo(19, 0); g.stroke();
        g.strokeStyle = 'rgba(80, 32, 33, .55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-6, -1); g.lineTo(9, -5); g.moveTo(-4, 2); g.lineTo(11, 4); g.stroke();
        g.restore();
      }
    }
  };

  Renderer.prototype._drawSlashes = function (g, game) {
    var arr = game.fx.slashes;
    for (var i = 0; i < arr.length; i++) {
      var s = arr[i], p = 1 - s.life / s.max;
      if (s.kind === 'arc' || s.kind === 'sparkArc') {
        g.save(); g.translate(s.x, s.y); g.scale(s.face, 1);
        var tip = Z.lerp(s.startAngle, s.endAngle, Z.easeOut(p));
        var alpha = Math.pow(Math.max(0, 1 - p), .62);
        var anti = tip < s.startAngle;
        g.lineCap = 'round';
        if (s.glow) g.globalCompositeOperation = 'lighter';
        g.globalAlpha = alpha * .3; g.strokeStyle = s.color; g.lineWidth = s.width * 1.8;
        g.beginPath(); g.arc(0, 0, s.radius, s.startAngle, tip, anti); g.stroke();
        g.globalAlpha = alpha * .85; g.strokeStyle = s.color; g.lineWidth = s.width;
        g.beginPath(); g.arc(0, 0, s.radius, s.startAngle, tip, anti); g.stroke();
        g.globalAlpha = Math.min(1, alpha + .1); g.strokeStyle = s.core; g.lineWidth = Math.max(2, s.width * .25);
        g.beginPath(); g.arc(0, 0, s.radius, s.startAngle, tip, anti); g.stroke();
        g.restore();
      }
    }
  };

  Renderer.prototype._drawParticles = function (g, game) {
    var arr = game.fx.particles;
    var sprites = Z.FxSprites;
    for (var i = 0; i < arr.length; i++) {
      var p = arr[i];
      var life = Math.max(0, p.life / p.max);
      var a = p.alpha * (p.shape === 'smoke' ? Math.min(1, life * 1.5) : life);
      if (a <= .01) continue;
      g.save();
      g.globalAlpha = a;
      if (p.add) g.globalCompositeOperation = 'lighter';
      g.translate(p.x, p.y);
      if (p.shape === 'streak' || p.shape === 'spark') {
        g.rotate(p.rot);
        var len = p.size * (p.shape === 'streak' ? 3.2 : 1.8) * (.55 + life * .6);
        var thick = Math.max(1, p.size * (p.shape === 'streak' ? .62 : .46));
        var drawLen = Math.max(4, len * 1.18);
        g.drawImage(sprites.get('streak', p.color), -drawLen * .5, -Math.max(3, thick * 1.9), drawLen, Math.max(6, thick * 3.8));
      } else if (p.shape === 'smoke') {
        g.globalAlpha = a * .55;
        g.drawImage(sprites.get('smoke', p.color), -p.size, -p.size, p.size * 2, p.size * 2);
      } else if (p.shape === 'ember') {
        var er = p.size * (.5 + life * .55);
        g.drawImage(sprites.get('ember', p.color), -er * 2.1, -er * 2.1, er * 4.2, er * 4.2);
      } else {
        if (p.glow) {
          g.globalAlpha = a * .55;
          g.drawImage(sprites.get('glow', p.color), -p.size * 2.2, -p.size * 2.2, p.size * 4.4, p.size * 4.4);
          g.globalAlpha = a;
        }
        g.rotate(p.rot);
        if (p.shape === 'shard') {
          g.fillStyle = p.color; g.strokeStyle = 'rgba(20, 17, 24, .55)'; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(-p.size, -p.size * .45); g.lineTo(p.size * .8, -p.size * .2); g.lineTo(p.size * .5, p.size * .6); g.lineTo(-p.size * .7, p.size * .35); g.closePath(); g.fill(); g.stroke();
        } else if (p.shape === 'leaf' || p.shape === 'feather') {
          g.fillStyle = p.color;
          g.beginPath(); g.moveTo(-p.size * 1.8, 0); g.quadraticCurveTo(0, -p.size * .85, p.size * 1.9, 0); g.quadraticCurveTo(0, p.size * .75, -p.size * 1.8, 0); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(255, 235, 200, .45)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-p.size * 1.5, 0); g.lineTo(p.size * 1.6, 0); g.stroke();
        } else {
          g.fillStyle = p.color; g.beginPath(); g.ellipse(0, 0, p.size * .65, p.size * .5, 0, 0, TAU); g.fill();
        }
      }
      g.restore();
    }
  };

  Renderer.prototype._drawFloaters = function (g, game) {
    var arr = game.fx.floaters;
    for (var i = 0; i < arr.length; i++) {
      var f = arr[i], p = 1 - f.life / f.max;
      var alpha = Z.clamp(f.life / f.max / .38, 0, 1);
      var pop = p < .16 ? 1 + (1 - p / .16) * .1 : 1;
      g.save(); g.translate(f.x, f.y); g.scale(pop, pop); g.globalAlpha = alpha;
      g.font = (f.weight || 800) + ' ' + f.size + 'px ' + Z.FONT_DISPLAY;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.strokeStyle = 'rgba(25, 15, 17, .82)'; g.lineWidth = f.heavy ? 6 : 4.5;
      g.strokeText(f.text, 0, 0);
      g.fillStyle = f.color; g.fillText(f.text, 0, 0);
      if (f.heavy) { g.strokeStyle = 'rgba(255, 245, 214, .6)'; g.lineWidth = 1; g.strokeText(f.text, 0, 0); }
      g.restore();
    }
  };

  Renderer.prototype._drawDangerVignette = function (g, game) {
    var p = game.player;
    var low = p.action !== 'dead' && p.hp / p.maxHp < .28;
    var a = Z.clamp(game.hurtVignette * .50 + (low ? .085 + .045 * Math.sin(game.ambientTime * 5.2) : 0), 0, .65);
    if (a <= .01) return;
    g.save();
    var gr = g.createRadialGradient(640, 360, 250, 640, 360, 790);
    gr.addColorStop(0, 'rgba(120, 18, 26, 0)');
    gr.addColorStop(.68, 'rgba(137, 22, 28, ' + (a * .3) + ')');
    gr.addColorStop(1, 'rgba(149, 20, 28, ' + a + ')');
    g.fillStyle = gr; g.fillRect(0, 0, Z.W, Z.H);
    g.restore();
  };

  Z.Renderer = Renderer;
})();
