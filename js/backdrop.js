/* 造梦西游 V0.2 — 落霞谷程序化国风场景与动态环境 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function Backdrop() {
    this.themeId = 'prologue';
    var rng = mulberry32(20260118);
    this.leaves = [];
    for (var i = 0; i < 16; i++) {
      this.leaves.push({
        x: rng() * 1500, y: rng() * 720, speed: 28 + rng() * 42, fall: 18 + rng() * 26,
        sway: 20 + rng() * 30, phase: rng() * 6.28, size: 3.2 + rng() * 3.4,
        hue: rng(), spin: (rng() - 0.5) * 1.8
      });
    }
    this.fireflies = [];
    for (var j = 0; j < 14; j++) {
      this.fireflies.push({ x: 180 + rng() * 940, y: 350 + rng() * 210, r: 1.2 + rng() * 1.8, phase: rng() * 6.28, speed: 0.6 + rng() * 0.8 });
    }
    this.petals = [];
    for (var k = 0; k < 18; k++) {
      this.petals.push({
        x: rng() * 1480, y: rng() * 720, speed: 22 + rng() * 34, fall: 24 + rng() * 30,
        sway: 18 + rng() * 34, phase: rng() * 6.28, size: 3.0 + rng() * 3.0,
        hue: rng(), spin: (rng() - 0.5) * 1.7
      });
    }
    /* CH2-04：xianyue 星屑环境粒子（18 枚，与 theme.ambient.count 对齐；预生成静态参数，热路径只算位置） */
    this.stars = [];
    var starCount = (Z.THEMES && Z.THEMES.xianyue && Z.THEMES.xianyue.ambient && Z.THEMES.xianyue.ambient.count) || 18;
    for (var s = 0; s < starCount; s++) {
      this.stars.push({
        x: rng() * 1320, y: rng() * 560, vx: -4 + rng() * 9, vy: 10 + rng() * 20,
        phase: rng() * 6.28, r: 1.6 + rng() * 2.4, hue: rng(), spin: (rng() - 0.5) * 1.4
      });
    }
  }

  Backdrop.prototype._roof = function (g, cx, y, halfW, h, color, edge) {
    g.save();
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(cx - halfW, y);
    g.quadraticCurveTo(cx - halfW * 0.68, y - h * 0.26, cx - halfW * 0.54, y - h * 0.72);
    g.lineTo(cx - 12, y - h);
    g.lineTo(cx + 12, y - h);
    g.lineTo(cx + halfW * 0.54, y - h * 0.72);
    g.quadraticCurveTo(cx + halfW * 0.68, y - h * 0.26, cx + halfW, y);
    g.quadraticCurveTo(cx + halfW * 0.64, y + h * 0.16, cx + halfW * 0.44, y + h * 0.20);
    g.lineTo(cx - halfW * 0.44, y + h * 0.20);
    g.quadraticCurveTo(cx - halfW * 0.64, y + h * 0.16, cx - halfW, y);
    g.closePath();
    g.fill();
    g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke();
    /* 檐脊高光 */
    g.beginPath();
    g.moveTo(cx - halfW * 0.86, y + h * 0.02);
    g.quadraticCurveTo(cx - halfW * 0.60, y - h * 0.20, cx - 12, y - h * 0.98);
    g.lineTo(cx + 12, y - h * 0.98);
    g.quadraticCurveTo(cx + halfW * 0.60, y - h * 0.20, cx + halfW * 0.86, y + h * 0.02);
    g.strokeStyle = 'rgba(246, 165, 108, .36)'; g.lineWidth = 2; g.stroke();
    g.restore();
  };

  Backdrop.prototype._pavilion = function (g, x, baseY, s) {
    g.save();
    g.translate(x, baseY);
    g.scale(s, s);
    /* 台基 */
    g.fillStyle = '#17212e';
    g.fillRect(-64, -4, 128, 24);
    g.fillStyle = 'rgba(230, 148, 98, .40)';
    g.fillRect(-66, -5, 132, 2.5);
    /* 下层柱与窗 */
    for (var i = 0; i < 4; i++) {
      g.fillStyle = '#192330';
      g.fillRect(-42 + i * 26, -66, 7, 62);
    }
    var win = g.createLinearGradient(0, -66, 0, -10);
    win.addColorStop(0, 'rgba(255, 202, 118, .64)');
    win.addColorStop(1, 'rgba(187, 88, 58, .28)');
    g.fillStyle = win;
    g.fillRect(-33, -54, 20, 34);
    g.fillRect(4, -54, 26, 34);
    g.fillStyle = '#202736';
    for (var k = 0; k < 4; k++) g.fillRect(-33 + k * 9, -54, 2, 34);
    this._roof(g, 0, -66, 65, 34, '#1a2633', 'rgba(232, 144, 100, .52)');
    /* 上层柱、窗 */
    g.fillStyle = '#1b2432';
    g.fillRect(-29, -118, 6, 34);
    g.fillRect(23, -118, 6, 34);
    var win2 = g.createLinearGradient(0, -116, 0, -86);
    win2.addColorStop(0, 'rgba(255, 221, 152, .82)');
    win2.addColorStop(1, 'rgba(223, 118, 73, .35)');
    g.fillStyle = win2;
    g.fillRect(-16, -112, 35, 22);
    g.fillStyle = '#1b2432';
    g.fillRect(-3, -112, 2, 22);
    this._roof(g, 0, -112, 48, 28, '#1a2532', 'rgba(240, 157, 105, .6)');
    /* 顶饰 */
    g.fillStyle = '#c48a5d';
    g.beginPath(); g.moveTo(0, -158); g.lineTo(5, -143); g.lineTo(0, -137); g.lineTo(-5, -143); g.closePath(); g.fill();
    g.fillStyle = 'rgba(250, 177, 108, .7)';
    g.beginPath(); g.arc(0, -140, 4, 0, Math.PI * 2); g.fill();
    /* 左侧灯火 */
    g.strokeStyle = '#202533'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-60, -58); g.lineTo(-60, -34); g.stroke();
    g.fillStyle = '#ffba70'; g.beginPath(); g.arc(-60, -31, 4.5, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  Backdrop.prototype._pine = function (g, x, y, s, flip) {
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
    g.strokeStyle = '#1a222e'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(-12, -54, 7, -118); g.stroke();
    g.lineWidth = 5;
    var branches = [[2, -62, -48, -78], [2, -82, 52, -97], [4, -100, -36, -128], [7, -118, 26, -142]];
    for (var i = 0; i < branches.length; i++) {
      var b = branches[i];
      g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo((b[0] + b[2]) * 0.5, b[1] - 8, b[2], b[3]); g.stroke();
      for (var n = 0; n < 4; n++) {
        var px = b[2] + (n - 1.5) * 12, py = b[3] - 6 + (n % 2) * 9;
        g.fillStyle = n % 2 ? '#243e44' : '#1c333b';
        g.beginPath(); g.ellipse(px, py, 22, 8, -0.2 + n * 0.1, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
  };

  Backdrop.prototype._leafBlob = function (g, cx, cy, rx, ry, rng, colors) {
    for (var i = 0; i < 46; i++) {
      var a = rng() * Math.PI * 2, rr = Math.sqrt(rng());
      var x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr;
      var w = 9 + rng() * 16, h = 3 + rng() * 6;
      g.save(); g.translate(x, y); g.rotate(rng() * Math.PI);
      g.fillStyle = colors[Math.floor(rng() * colors.length)];
      g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  };

  Backdrop.prototype._peachTree = function (g, x, baseY, s, rng) {
    g.save(); g.translate(x, baseY); g.scale(s, s);
    g.strokeStyle = '#3a2830'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 15; g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(-12, -72, 8, -154); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(2, -88); g.quadraticCurveTo(-50, -115, -78, -146); g.moveTo(5, -110); g.quadraticCurveTo(54, -135, 84, -158); g.stroke();
    g.strokeStyle = 'rgba(139, 86, 92, .55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-2, -28); g.quadraticCurveTo(-8, -80, 4, -138); g.stroke();
    this._leafBlob(g, -52, -158, 76, 50, rng, ['#f8b7b4', '#ffd1c5', '#f3949d', '#ffe6cc', '#f3a3a0']);
    this._leafBlob(g, 42, -176, 88, 58, rng, ['#ffc6bd', '#ffe2c2', '#f29ca2', '#f9b3b2']);
    this._leafBlob(g, 0, -206, 78, 52, rng, ['#ffd8c4', '#fcb8b6', '#f1909d']);
    g.restore();
  };

  Backdrop.prototype._buildHuaguoshan = function (g) {
    var W = Z.W, H = Z.H, G = Z.GROUND, rng = mulberry32(48321);
    var theme = Z.THEMES && Z.THEMES.huaguoshan, pal = (theme && theme.palette) || {};
    g.save(); g.clearRect(0, 0, W, H);
    /* 朝霞天空 */
    var sky = g.createLinearGradient(0, 0, 0, G + 40);
    sky.addColorStop(0, pal.skyTop || '#263650');
    sky.addColorStop(0.34, '#56556a');
    sky.addColorStop(0.62, '#c47a72');
    sky.addColorStop(0.82, pal.skyBottom || '#ffe0a3');
    sky.addColorStop(1, '#79574f');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    /* 朝日 */
    var sx = 930, sy = 230;
    var glow = g.createRadialGradient(sx, sy, 30, sx, sy, 400);
    glow.addColorStop(0, 'rgba(255, 236, 187, .62)');
    glow.addColorStop(0.35, 'rgba(255, 194, 133, .28)');
    glow.addColorStop(1, 'rgba(255, 130, 100, 0)');
    g.fillStyle = glow; g.fillRect(430, 0, 850, 560);
    var sun = g.createRadialGradient(sx - 24, sy - 26, 6, sx, sy, 128);
    sun.addColorStop(0, '#fff9e2'); sun.addColorStop(0.4, '#ffe4ad'); sun.addColorStop(1, '#ee9e79');
    g.fillStyle = sun; g.beginPath(); g.arc(sx, sy, 122, 0, Math.PI * 2); g.fill();
    /* 祥云 */
    g.save(); g.globalCompositeOperation = 'screen';
    for (var i = 0; i < 7; i++) {
      var cx = 100 + i * 180 + (i % 2) * 40, cy = 150 + (i % 3) * 48;
      g.fillStyle = 'rgba(255, 235, 207, ' + (0.08 + (i % 3) * 0.025) + ')';
      g.beginPath(); g.ellipse(cx, cy, 104 - i * 7, 10 + i % 3, -0.05, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 48, cy + 5, 64, 6, -0.05, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    /* 远山 */
    g.fillStyle = '#465866';
    g.beginPath(); g.moveTo(0, 470); g.quadraticCurveTo(150, 292, 272, 402); g.quadraticCurveTo(430, 245, 590, 420); g.quadraticCurveTo(740, 312, 874, 444); g.quadraticCurveTo(1040, 328, 1280, 470); g.lineTo(1280, H); g.lineTo(0, H); g.closePath(); g.fill();
    g.fillStyle = '#334852';
    g.beginPath(); g.moveTo(0, 520); g.quadraticCurveTo(120, 388, 244, 466); g.quadraticCurveTo(400, 372, 540, 478); g.quadraticCurveTo(700, 400, 850, 494); g.quadraticCurveTo(1060, 398, 1280, 510); g.lineTo(1280, H); g.lineTo(0, H); g.closePath(); g.fill();
    /* 水帘洞崖壁与瀑布 */
    g.fillStyle = '#273942';
    g.beginPath(); g.moveTo(96, 588); g.quadraticCurveTo(142, 310, 248, 238); g.quadraticCurveTo(334, 194, 438, 258); g.quadraticCurveTo(520, 320, 554, 588); g.closePath(); g.fill();
    g.fillStyle = 'rgba(89, 125, 117, .42)';
    g.beginPath(); g.moveTo(174, 588); g.quadraticCurveTo(194, 342, 286, 248); g.quadraticCurveTo(368, 218, 426, 280); g.quadraticCurveTo(390, 422, 402, 588); g.closePath(); g.fill();
    var wf = g.createLinearGradient(0, 258, 0, 640);
    wf.addColorStop(0, 'rgba(225, 248, 236, .78)');
    wf.addColorStop(0.35, 'rgba(170, 224, 220, .7)');
    wf.addColorStop(0.8, 'rgba(217, 244, 234, .62)');
    wf.addColorStop(1, 'rgba(203, 235, 224, 0)');
    g.fillStyle = wf;
    g.beginPath(); g.moveTo(318, 270); g.quadraticCurveTo(302, 390, 324, 484); g.quadraticCurveTo(288, 548, 278, 614);
    g.lineTo(372, 614); g.quadraticCurveTo(354, 542, 372, 476); g.quadraticCurveTo(356, 382, 366, 270); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(241, 255, 245, .44)'; g.lineWidth = 2.2;
    for (var q = 0; q < 10; q++) {
      var qx = 306 + q * 6.2;
      g.beginPath(); g.moveTo(qx, 286 + (q % 3) * 18); g.quadraticCurveTo(qx - 10, 424, qx + 5, 574); g.stroke();
    }
    g.fillStyle = 'rgba(181, 229, 215, .34)';
    g.beginPath(); g.ellipse(326, 614, 116, 18, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(239, 255, 241, .5)';
    g.beginPath(); g.ellipse(326, 606, 74, 9, 0, 0, Math.PI * 2); g.fill();
    /* 桃林 */
    this._peachTree(g, 128, 602, 0.96, rng);
    this._peachTree(g, 1158, 606, 1.02, rng);
    this._peachTree(g, 1068, 586, 0.7, rng);
    this._peachTree(g, 792, 586, 0.52, rng);
    /* 石阶与山道 */
    g.fillStyle = 'rgba(98, 86, 67, .72)';
    for (var st = 0; st < 6; st++) g.fillRect(486 + st * 20, 594 - st * 9, 178 - st * 14, 10);
    g.fillStyle = 'rgba(255, 232, 176, .18)';
    for (var st2 = 0; st2 < 6; st2++) g.fillRect(493 + st2 * 20, 594 - st2 * 9, 156 - st2 * 14, 2);
    /* 地面 */
    var ground = g.createLinearGradient(0, G - 14, 0, H);
    ground.addColorStop(0, '#6e6e4d'); ground.addColorStop(0.22, '#4d4937'); ground.addColorStop(1, '#1b2023');
    g.fillStyle = ground; g.fillRect(0, G - 12, W, H - G + 12);
    g.strokeStyle = 'rgba(238, 210, 137, .32)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, G - 12); g.lineTo(W, G - 12); g.stroke();
    for (var s2 = 0; s2 < 40; s2++) {
      var gx = s2 * 34 + (s2 % 3) * 7;
      g.strokeStyle = s2 % 3 ? 'rgba(183, 191, 121, .28)' : 'rgba(244, 195, 168, .22)';
      g.lineWidth = 1.6; g.beginPath(); g.moveTo(gx, G - 6); g.lineTo(gx + 4 + (s2 % 4), G - 24 - (s2 % 4) * 3); g.stroke();
    }
    g.restore();
  };

  Backdrop.prototype._drawHuaguoshanAmbient = function (g, t, state) {
    var W = Z.W;
    /* 水帘流光与薄雾 */
    g.save(); g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 5; i++) {
      var y = 300 + ((t * (28 + i * 5) + i * 78) % 330);
      g.strokeStyle = 'rgba(214, 250, 236, ' + (0.10 + (i % 2) * 0.05) + ')';
      g.lineWidth = 2.2; g.beginPath(); g.moveTo(318 + i * 5, y); g.quadraticCurveTo(306 + i * 5, y + 24, 320 + i * 5, y + 46); g.stroke();
    }
    g.fillStyle = 'rgba(226, 247, 232, .06)';
    g.beginPath(); g.ellipse(326, 596 + Math.sin(t * 0.8) * 3, 160, 20, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    /* 低空薄雾 */
    g.save(); g.globalCompositeOperation = 'screen';
    for (var c = 0; c < 4; c++) {
      var cx = ((c * 350 + t * (4 + c)) % (W + 320)) - 160;
      g.fillStyle = 'rgba(255, 238, 210, ' + (0.028 + c * 0.006) + ')';
      g.beginPath(); g.ellipse(cx, 370 + c * 44, 180 - c * 14, 12 + c * 2, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    /* 桃花瓣 */
    for (var p = 0; p < this.petals.length; p++) {
      var q = this.petals[p];
      var px = ((q.x - t * q.speed) % 1540 + 1540) % 1540 - 120 + Math.sin(t * 0.8 + q.phase) * q.sway;
      var py = ((q.y + t * q.fall) % 760 + 760) % 760 - 20 + Math.sin(t * 1.35 + q.phase) * 18;
      var alpha = 0.38 + 0.32 * Math.sin(t * 1.4 + q.phase);
      if (alpha <= 0.05) continue;
      g.save(); g.translate(px, py); g.rotate(q.phase + t * q.spin + Math.sin(t + q.phase) * 0.75);
      g.globalAlpha = alpha;
      g.fillStyle = q.hue > 0.66 ? '#ffe2cd' : q.hue > 0.33 ? '#ffc1b8' : '#f29ba3';
      g.beginPath(); g.ellipse(0, 0, q.size * 1.85, q.size * 0.68, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255, 240, 204, .42)'; g.beginPath(); g.ellipse(-q.size * .25, -q.size * .12, q.size * .7, q.size * .2, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  };

  /* ---------------- CH2-04 斜月三星洞：星雾松月静态层（只在切主题时构建一次） ---------------- */
  Backdrop.prototype._xianyueHall = function (g, cx, baseY, s) {
    g.save(); g.translate(cx, baseY); g.scale(s, s);
    /* 三层石台基 */
    g.fillStyle = '#102232'; g.fillRect(-168, -18, 336, 30);
    g.fillStyle = '#162e42'; g.fillRect(-146, -38, 292, 22);
    g.strokeStyle = 'rgba(174, 224, 244, .32)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-146, -37); g.lineTo(146, -37); g.moveTo(-168, -17); g.lineTo(168, -17); g.stroke();
    /* 下层廊柱与隔扇（青金窗灯） */
    g.fillStyle = '#0f2133';
    for (var i = 0; i < 6; i++) g.fillRect(-118 + i * 44, -96, 9, 60);
    var win = g.createLinearGradient(0, -92, 0, -40);
    win.addColorStop(0, 'rgba(214, 244, 255, .68)'); win.addColorStop(1, 'rgba(108, 180, 214, .30)');
    g.fillStyle = win; g.fillRect(-92, -88, 32, 44); g.fillRect(60, -88, 32, 44);
    g.fillStyle = 'rgba(12, 30, 46, .65)';
    for (var w = 0; w < 4; w++) { g.fillRect(-84 + w * 8, -88, 2, 44); g.fillRect(68 + w * 8, -88, 2, 44); }
    /* 第一层重檐 */
    this._roof(g, 0, -96, 158, 54, '#13293d', 'rgba(172, 226, 248, .50)');
    /* 中层 */
    g.fillStyle = '#102537'; g.fillRect(-88, -148, 8, 34); g.fillRect(80, -148, 8, 34);
    g.fillStyle = 'rgba(198, 236, 252, .42)'; g.fillRect(-72, -142, 144, 26);
    g.fillStyle = 'rgba(14, 34, 52, .7)'; for (var m = 0; m < 12; m++) g.fillRect(-72 + m * 12, -142, 2, 26);
    this._roof(g, 0, -148, 124, 44, '#12283b', 'rgba(184, 232, 250, .52)');
    /* 上层与牌匾 */
    g.fillStyle = '#0e2030'; g.fillRect(-52, -192, 6, 28); g.fillRect(46, -192, 6, 28);
    g.fillStyle = '#1b3b4e'; Z.roundRect(g, -38, -186, 76, 20, 3); g.fill();
    g.strokeStyle = 'rgba(220, 245, 255, .55)'; g.lineWidth = 1.2; g.strokeRect(-38, -186, 76, 20);
    g.fillStyle = '#e3f7ff'; g.font = '600 12px ' + (Z.FONT_SERIF || 'serif'); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('三星殿', 0, -175);
    this._roof(g, 0, -192, 92, 38, '#132c40', 'rgba(190, 236, 255, .60)');
    /* 宝顶 */
    g.fillStyle = '#b9e8fa'; g.beginPath(); g.moveTo(0, -244); g.lineTo(5, -228); g.lineTo(0, -222); g.lineTo(-5, -228); g.closePath(); g.fill();
    g.fillStyle = 'rgba(215, 244, 255, .85)'; g.beginPath(); g.arc(0, -232, 4, 0, Math.PI * 2); g.fill();
    /* 两侧灯笼 */
    for (var l = -1; l <= 1; l += 2) {
      g.strokeStyle = '#1b3a4c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(l * 132, -102); g.lineTo(l * 132, -84); g.stroke();
      g.fillStyle = '#d9f4ff'; g.beginPath(); g.ellipse(l * 132, -78, 6, 8, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };

  Backdrop.prototype._buildXianyue = function (g) {
    var W = Z.W, H = Z.H, G = Z.GROUND, rng = mulberry32(31018);
    var pal = (Z.THEMES && Z.THEMES.xianyue && Z.THEMES.xianyue.palette) || {};
    g.save(); g.clearRect(0, 0, W, H);
    /* 靛青夜色渐变天空 */
    var sky = g.createLinearGradient(0, 0, 0, G + 40);
    sky.addColorStop(0, pal.skyTop || '#081228');
    sky.addColorStop(0.42, '#132b47');
    sky.addColorStop(0.78, pal.skyBottom || '#23465e');
    sky.addColorStop(1, '#1b384b');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    /* 星河倒悬光带（静态层一次性渐变） */
    g.save();
    g.translate(W * 0.48, 210); g.rotate(-0.22);
    var gal = g.createRadialGradient(0, 0, 10, 0, 0, 620);
    gal.addColorStop(0, 'rgba(164, 224, 255, .20)');
    gal.addColorStop(0.42, 'rgba(120, 182, 232, .09)');
    gal.addColorStop(1, 'rgba(60, 110, 180, 0)');
    g.fillStyle = gal; g.beginPath(); g.ellipse(0, 0, 650, 130, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    /* 静态星野（远星点阵，不含逐帧开销） */
    for (var st = 0; st < 110; st++) {
      var sx = rng() * W, sy = rng() * 360, sr = 0.6 + rng() * 1.2;
      g.fillStyle = 'rgba(215, 239, 255, ' + (0.20 + rng() * 0.45) + ')';
      g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    }
    /* 斜月与月晕（左侧上空，避开中央横幅与提示条）：外左弧 + 内右凹弧闭合为清晰 C 形弯月 */
    var mx = 330, my = 238;
    var halo = g.createRadialGradient(mx, my, 20, mx, my, 190);
    halo.addColorStop(0, 'rgba(216, 244, 255, .26)');
    halo.addColorStop(0.45, 'rgba(160, 216, 245, .09)');
    halo.addColorStop(1, 'rgba(120, 180, 230, 0)');
    g.fillStyle = halo; g.fillRect(mx - 200, my - 200, 400, 400);
    g.save();
    g.translate(mx, my); g.rotate(-0.35);
    g.fillStyle = '#eef9ff';
    g.beginPath();
    g.moveTo(22, -38);                                  /* 上尖角 */
    g.quadraticCurveTo(-64, -46, -48, 10);              /* 左外弧 */
    g.quadraticCurveTo(-34, 48, 24, 36);                /* 至下尖角 */
    g.quadraticCurveTo(-12, -6, 22, -38);               /* 内凹弧回到上尖角 */
    g.closePath();
    g.fill();
    g.restore();
    /* 斜月旁三星连珠（呼应「斜月三星」，置于弯月右下方） */
    for (var k = 0; k < 3; k++) {
      var kx = mx + 62 + k * 24, ky = my + 18 + k * 20;
      g.save(); g.translate(kx, ky);
      g.fillStyle = '#eefbff';
      g.beginPath(); g.moveTo(0, -7); g.lineTo(2, -2); g.lineTo(7, 0); g.lineTo(2, 2); g.lineTo(0, 7); g.lineTo(-2, 2); g.lineTo(-7, 0); g.lineTo(-2, -2); g.closePath(); g.fill();
      g.restore();
    }
    /* 三层远山剪影 */
    g.fillStyle = '#142940';
    g.beginPath(); g.moveTo(0, 480); g.lineTo(150, 302); g.lineTo(260, 392); g.lineTo(410, 250); g.lineTo(560, 406); g.lineTo(735, 286); g.lineTo(900, 432); g.lineTo(1050, 314); g.lineTo(1280, 486); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    g.fillStyle = '#1b3a4d';
    g.beginPath(); g.moveTo(0, 536); g.quadraticCurveTo(160, 398, 310, 488); g.quadraticCurveTo(480, 388, 640, 504); g.quadraticCurveTo(830, 396, 980, 496); g.quadraticCurveTo(1120, 428, W, 524); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    /* 听道崖峭壁与洞门轮廓（左右两翼夹景） */
    g.fillStyle = '#0e1f2f';
    g.beginPath(); g.moveTo(0, G); g.lineTo(0, 226); g.quadraticCurveTo(86, 198, 158, 266); g.quadraticCurveTo(226, 326, 246, G); g.closePath(); g.fill();
    g.fillStyle = '#122838';
    g.beginPath(); g.moveTo(0, G); g.lineTo(0, 300); g.quadraticCurveTo(72, 286, 128, 350); g.quadraticCurveTo(170, 416, 188, G); g.closePath(); g.fill();
    /* 右侧三星殿所在主峰与道宫 */
    g.fillStyle = '#0f2434';
    g.beginPath(); g.moveTo(872, G); g.quadraticCurveTo(914, 356, 1010, 294); g.quadraticCurveTo(1116, 248, 1232, 318); g.lineTo(W, 282); g.lineTo(W, G); g.closePath(); g.fill();
    this._xianyueHall(g, 1034, 462, 0.86);
    /* 盘山石阶由道宫延伸至坪前 */
    g.fillStyle = 'rgba(90, 138, 164, .28)';
    for (var st2 = 0; st2 < 8; st2++) {
      var sx2 = 920 - st2 * 26, sy2 = 474 + st2 * 14;
      g.fillRect(sx2 - st2 * 4, sy2, 120 + st2 * 9, 7);
    }
    /* 古松群（远景细松 + 近景左右探枝松） */
    this._pine(g, 176, 592, 0.92, false);
    this._pine(g, 290, 594, 0.74, true);
    this._pine(g, 74, 600, 1.08, true);
    this._pine(g, 1206, 596, 1.0, true);
    this._pine(g, 1114, 592, 0.78, false);
    /* 地面：冷青星辉石坪（平整战斗区域，边界清晰） */
    var ground = g.createLinearGradient(0, G - 14, 0, H);
    ground.addColorStop(0, '#234052'); ground.addColorStop(0.22, pal.ground || '#162633'); ground.addColorStop(1, '#09141f');
    g.fillStyle = ground; g.fillRect(0, G - 12, W, H - G + 12);
    g.strokeStyle = 'rgba(188, 232, 250, .42)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, G - 12); g.lineTo(W, G - 12); g.stroke();
    /* 石板缝与太极八卦地纹暗示 */
    g.strokeStyle = 'rgba(156, 208, 232, .14)'; g.lineWidth = 1.2;
    for (var gx = 0; gx < W; gx += 96) { g.beginPath(); g.moveTo(gx, G - 12); g.lineTo(gx - 24, H); g.stroke(); }
    g.beginPath(); g.ellipse(W * 0.5, G + 18, 220, 15, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(W * 0.5, G + 18, 110, 7, 0, 0, Math.PI * 2); g.stroke();
    /* 两侧青石星灯（替代落霞谷火盆） */
    for (var sb = -1; sb <= 1; sb += 2) {
      var lx = sb < 0 ? 86 : W - 86;
      g.fillStyle = '#182d3d'; g.fillRect(lx - 8, G - 52, 16, 42);
      g.fillStyle = '#27485c'; g.fillRect(lx - 14, G - 60, 28, 10);
      g.strokeStyle = 'rgba(196, 238, 255, .55)'; g.strokeRect(lx - 14, G - 60, 28, 10);
      g.fillStyle = '#e4f8ff'; g.beginPath(); g.arc(lx, G - 55, 5, 0, Math.PI * 2); g.fill();
    }
    /* 两侧道观旗幡（青蓝星纹，替代「落霞/问道」红幅） */
    for (var fb = -1; fb <= 1; fb += 2) {
      var fx = fb < 0 ? 48 : W - 48;
      g.strokeStyle = '#1a3446'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, G - 12); g.lineTo(fx, G - 250); g.stroke();
      g.fillStyle = '#1b455e';
      g.beginPath(); g.moveTo(fx + fb * 4, G - 246); g.lineTo(fx + fb * 42, G - 240); g.lineTo(fx + fb * 42, G - 134); g.lineTo(fx + fb * 23, G - 144); g.lineTo(fx + fb * 4, G - 134); g.closePath(); g.fill();
      g.fillStyle = 'rgba(210, 244, 255, .8)';
      for (var st3 = 0; st3 < 3; st3++) { g.beginPath(); g.arc(fx + fb * 22, G - 218 + st3 * 26, 3.2, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
  };

  Backdrop.prototype._drawXianyueAmbient = function (g, t, state) {
    var W = Z.W;
    /* 星河呼吸微光与斜月光晕轻脉冲（无 filter/shadowBlur） */
    g.save(); g.globalCompositeOperation = 'lighter';
    var pulse = 0.5 + 0.5 * Math.sin(t * 0.7);
    g.fillStyle = 'rgba(166, 224, 255, ' + (0.018 + pulse * 0.012) + ')';
    g.beginPath(); g.arc(330, 238, 60, 0, Math.PI * 2); g.fill();
    /* 石灯冷辉（用预缓存 glow 贴图 + 青色 tint 替代，避免建渐变；直接画低透明圆盘更轻） */
    for (var s = -1; s <= 1; s += 2) {
      var lx = s < 0 ? 86 : W - 86, ly = Z.GROUND - 55;
      g.fillStyle = 'rgba(168, 232, 255, ' + (0.06 + 0.03 * Math.sin(t * 2.4 + s)) + ')';
      g.beginPath(); g.arc(lx, ly, 30 + pulse * 4, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(222, 248, 255, ' + (0.14 + 0.06 * pulse) + ')';
      g.beginPath(); g.arc(lx, ly, 12, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    /* 松间薄雾横向缓移 */
    g.save(); g.globalCompositeOperation = 'screen';
    for (var c = 0; c < 5; c++) {
      var cx = ((c * 310 + t * (6 + c * 1.5)) % (W + 360)) - 180;
      var cy = 420 + c * 38;
      g.fillStyle = 'rgba(172, 218, 236, ' + (0.025 + c * 0.004) + ')';
      g.beginPath(); g.ellipse(cx, cy, 196 - c * 14, 13 + c * 1.6, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    /* 18 枚飘落细小星屑 */
    for (var i = 0; i < this.stars.length; i++) {
      var q = this.stars[i];
      var px = ((q.x + t * q.vx) % 1380 + 1380) % 1380 - 50 + Math.sin(t * 0.8 + q.phase) * 22;
      var py = ((q.y + t * q.vy) % 680 + 680) % 680 - 40;
      var tw = 0.5 + 0.5 * Math.sin(t * 2.6 + q.phase * 2);
      g.save(); g.translate(px, py); g.rotate(q.phase + t * q.spin);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.30 + tw * 0.58;
      g.fillStyle = q.hue > 0.7 ? '#fff2c4' : q.hue > 0.3 ? '#d9f4ff' : '#a6e4ff';
      g.beginPath();
      g.moveTo(0, -q.r * 2.2); g.lineTo(q.r * 0.55, -q.r * 0.55); g.lineTo(q.r * 2.2, 0);
      g.lineTo(q.r * 0.55, q.r * 0.55); g.lineTo(0, q.r * 2.2); g.lineTo(-q.r * 0.55, q.r * 0.55);
      g.lineTo(-q.r * 2.2, 0); g.lineTo(-q.r * 0.55, -q.r * 0.55);
      g.closePath(); g.fill();
      g.restore();
    }
  };

  Backdrop.prototype.build = function (g, themeId) {
    this.themeId = themeId || 'prologue';
    if (this.themeId === 'huaguoshan') { this._buildHuaguoshan(g); return; }
    if (this.themeId === 'xianyue') { this._buildXianyue(g); return; }
    var W = Z.W, H = Z.H, G = Z.GROUND;
    var rng = mulberry32(73119);
    g.save();
    g.clearRect(0, 0, W, H);

    /* ---- 暮色天空 ---- */
    var sky = g.createLinearGradient(0, 0, 0, G + 40);
    sky.addColorStop(0, '#0b162b');
    sky.addColorStop(0.22, '#1c2b46');
    sky.addColorStop(0.42, '#493954');
    sky.addColorStop(0.57, '#874956');
    sky.addColorStop(0.69, '#c96c59');
    sky.addColorStop(0.80, '#ef9c68');
    sky.addColorStop(0.91, '#f8c286');
    sky.addColorStop(1, '#6c4051');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);

    /* 孤星 */
    for (var i = 0; i < 64; i++) {
      var sx = rng() * W, sy = rng() * 245;
      g.globalAlpha = 0.16 + rng() * 0.42 * (1 - sy / 300);
      g.fillStyle = i % 4 === 0 ? '#ffd6a1' : '#d6e0f0';
      g.beginPath(); g.arc(sx, sy, 0.45 + rng() * 1.05, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;

    /* ---- 落日 ---- */
    var sunX = 846, sunY = 298;
    var glow = g.createRadialGradient(sunX, sunY, 50, sunX, sunY, 430);
    glow.addColorStop(0, 'rgba(255, 206, 138, .56)');
    glow.addColorStop(0.30, 'rgba(255, 161, 101, .25)');
    glow.addColorStop(0.68, 'rgba(230, 108, 82, .08)');
    glow.addColorStop(1, 'rgba(180, 75, 70, 0)');
    g.fillStyle = glow; g.fillRect(300, 0, 1020, 610);
    var sun = g.createRadialGradient(sunX - 40, sunY - 46, 8, sunX, sunY, 170);
    sun.addColorStop(0, '#fff5d4');
    sun.addColorStop(0.28, '#ffe0a6');
    sun.addColorStop(0.66, '#f8a375');
    sun.addColorStop(0.9, '#dd705b');
    sun.addColorStop(1, '#b65050');
    g.fillStyle = sun;
    g.beginPath(); g.arc(sunX, sunY, 162, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255, 228, 176, .35)'; g.lineWidth = 2;
    g.beginPath(); g.arc(sunX, sunY, 164, 0, Math.PI * 2); g.stroke();
    /* 横过落日的薄云 */
    g.save();
    g.filter = 'blur(13px)';
    g.fillStyle = 'rgba(62, 44, 78, .34)';
    g.beginPath(); g.ellipse(sunX - 46, sunY + 56, 285, 17, -0.045, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(sunX + 25, sunY - 48, 220, 12, 0.035, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255, 222, 180, .25)';
    g.beginPath(); g.ellipse(sunX - 18, sunY + 92, 380, 25, -0.03, 0, Math.PI * 2); g.fill();
    g.restore();

    /* 天边飞鸟（静态底，动态部分在 drawAmbient） */
    for (var b = 0; b < 7; b++) {
      var bx = 510 + b * 34 + rng() * 24, by = 232 + Math.sin(b * 1.9) * 22 + rng() * 22;
      g.strokeStyle = 'rgba(31, 31, 54, .62)'; g.lineWidth = 1.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(bx - 7, by); g.quadraticCurveTo(bx - 3, by - 5, bx, by); g.quadraticCurveTo(bx + 3, by - 5, bx + 8, by - 1); g.stroke();
    }

    /* ---- 远山：三层墨色 ---- */
    /* 用显式成对坐标构筑群山 */
    var r1 = [[0, 505], [86, 470], [158, 481], [230, 422], [298, 448], [388, 372], [466, 424], [548, 404], [636, 458], [724, 428], [815, 462], [910, 405], [995, 438], [1082, 392], [1184, 445], [1280, 478]];
    g.fillStyle = '#6a4d63'; g.beginPath(); g.moveTo(0, 600);
    for (var a1 = 0; a1 < r1.length; a1++) g.lineTo(r1[a1][0], r1[a1][1]);
    g.lineTo(W, 600); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255, 192, 137, .17)'; g.lineWidth = 1.4;
    for (var a2 = 1; a2 < r1.length - 1; a2 += 2) {
      g.beginPath(); g.moveTo(r1[a2][0], r1[a2][1]); g.lineTo((r1[a2][0] + r1[a2 + 1][0]) * .5, (r1[a2][1] + r1[a2 + 1][1]) * .55); g.stroke();
    }
    var r2 = [[0, 552], [110, 508], [196, 523], [302, 470], [392, 503], [496, 455], [578, 505], [678, 478], [784, 522], [886, 478], [982, 508], [1080, 470], [1180, 520], [1280, 502]];
    g.fillStyle = '#4c435d'; g.beginPath(); g.moveTo(0, 600);
    for (var a3 = 0; a3 < r2.length; a3++) g.lineTo(r2[a3][0], r2[a3][1]);
    g.lineTo(W, 600); g.closePath(); g.fill();
    /* 远山上的暖色山脊 */
    g.strokeStyle = 'rgba(255, 177, 117, .16)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(496, 455); g.lineTo(530, 473); g.lineTo(560, 461); g.lineTo(598, 491); g.stroke();
    g.beginPath(); g.moveTo(1080, 470); g.lineTo(1118, 488); g.lineTo(1160, 480); g.stroke();

    /* 山谷云桥：极远的一笔 */
    g.strokeStyle = 'rgba(30, 36, 55, .72)'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(392, 506); g.quadraticCurveTo(545, 461, 692, 500); g.stroke();
    g.strokeStyle = 'rgba(255, 178, 112, .28)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(394, 500); g.quadraticCurveTo(545, 456, 690, 494); g.stroke();
    for (var p = 0; p < 5; p++) {
      var px = 431 + p * 54, py = 491 - Math.sin(p / 4 * Math.PI) * 20;
      g.fillStyle = 'rgba(255, 191, 116, .78)';
      g.beginPath(); g.arc(px, py - 10, 2.4, 0, Math.PI * 2); g.fill();
    }

    /* 谷雾 */
    g.save();
    g.filter = 'blur(22px)';
    g.fillStyle = 'rgba(242, 180, 145, .19)';
    g.beginPath(); g.ellipse(430, 530, 330, 30, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(900, 546, 410, 37, -0.02, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(52, 49, 80, .34)';
    g.beginPath(); g.ellipse(650, 574, 700, 45, 0, 0, Math.PI * 2); g.fill();
    g.restore();

    /* ---- 左侧山崖与悬空古寺 ---- */
    g.fillStyle = '#24283c';
    g.beginPath(); g.moveTo(0, 336); g.lineTo(50, 335); g.lineTo(80, 364); g.lineTo(112, 366); g.lineTo(128, 410); g.lineTo(192, 412); g.lineTo(232, 429); g.lineTo(262, 448); g.lineTo(300, 468); g.lineTo(326, 505); g.lineTo(356, 547); g.lineTo(392, 591); g.lineTo(392, G + 12); g.lineTo(0, G + 12); g.closePath(); g.fill();
    var cliff = g.createLinearGradient(0, 340, 280, 640);
    cliff.addColorStop(0, 'rgba(62, 61, 93, .48)');
    cliff.addColorStop(0.5, 'rgba(27, 34, 52, .06)');
    cliff.addColorStop(1, 'rgba(11, 17, 29, .72)');
    g.fillStyle = cliff;
    g.beginPath(); g.moveTo(0, 410); g.lineTo(128, 410); g.lineTo(192, 412); g.lineTo(232, 429); g.lineTo(262, 448); g.lineTo(300, 468); g.lineTo(326, 505); g.lineTo(356, 547); g.lineTo(392, 591); g.lineTo(392, G + 12); g.lineTo(0, G + 12); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255, 169, 112, .25)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(50, 335); g.lineTo(80, 364); g.lineTo(112, 366); g.lineTo(128, 410); g.lineTo(192, 412); g.lineTo(232, 429); g.lineTo(262, 448); g.lineTo(300, 468); g.lineTo(326, 505); g.stroke();
    /* 山体皴线 */
    g.strokeStyle = 'rgba(12, 19, 31, .38)'; g.lineWidth = 2;
    for (var c = 0; c < 6; c++) {
      g.beginPath(); g.moveTo(22 + c * 27, 436 + c * 17); g.lineTo(48 + c * 25, 488 + c * 14); g.lineTo(36 + c * 24, 548 + c * 11); g.stroke();
    }
    this._pavilion(g, 188, 413, 0.94);
    this._pine(g, 88, 370, 1.0, false);
    this._pine(g, 282, 476, 0.72, true);
    /* 悬在崖边的松枝与小灯 */
    g.strokeStyle = '#131e2c'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(76, 371); g.quadraticCurveTo(28, 378, 14, 398); g.stroke();
    g.fillStyle = 'rgba(255, 185, 102, .75)';
    g.beginPath(); g.arc(32, 404, 3.5, 0, Math.PI * 2); g.fill();

    /* ---- 右侧古树与赤叶（画框） ---- */
    g.strokeStyle = '#161b28'; g.lineCap = 'round';
    g.lineWidth = 42;
    g.beginPath(); g.moveTo(1312, 690); g.bezierCurveTo(1282, 540, 1300, 350, 1234, 242); g.stroke();
    g.lineWidth = 23;
    g.beginPath(); g.moveTo(1250, 296); g.bezierCurveTo(1176, 249, 1098, 222, 1014, 187); g.stroke();
    g.lineWidth = 15;
    g.beginPath(); g.moveTo(1222, 256); g.bezierCurveTo(1184, 185, 1150, 146, 1080, 112); g.stroke();
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(1100, 221); g.quadraticCurveTo(1054, 178, 972, 158); g.stroke();
    g.beginPath(); g.moveTo(1170, 191); g.quadraticCurveTo(1206, 141, 1262, 112); g.stroke();
    g.beginPath(); g.moveTo(1150, 175); g.quadraticCurveTo(1110, 135, 1138, 96); g.stroke();
    g.strokeStyle = 'rgba(207, 121, 83, .22)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(1300, 580); g.bezierCurveTo(1280, 460, 1288, 330, 1238, 250); g.stroke();
    var leafPalette = ['#81343a', '#9f3f3c', '#b84e3f', '#cf6347', '#dd7c51', '#6b2c3d'];
    var blobs = [[1020, 150, 104, 52], [1120, 108, 92, 46], [1202, 128, 92, 54], [1264, 72, 70, 44], [1080, 206, 56, 34], [948, 158, 48, 30], [1212, 205, 60, 42], [1140, 58, 58, 30]];
    for (var lb = 0; lb < blobs.length; lb++) this._leafBlob(g, blobs[lb][0], blobs[lb][1], blobs[lb][2], blobs[lb][3], rng, leafPalette);
    /* 高光叶片 */
    for (var hl = 0; hl < 18; hl++) {
      var hx = 950 + rng() * 330, hy = 50 + rng() * 170;
      g.save(); g.translate(hx, hy); g.rotate(-0.6 + rng() * 1.2);
      g.fillStyle = 'rgba(255, 172, 110, .42)'; g.beginPath(); g.ellipse(0, 0, 7 + rng() * 4, 2.2, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }

    /* 右下山石 */
    g.fillStyle = '#1b2432';
    g.beginPath(); g.moveTo(1070, 632); g.quadraticCurveTo(1112, 580, 1164, 583); g.quadraticCurveTo(1214, 566, 1280, 596); g.lineTo(1280, 690); g.lineTo(1070, 690); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(218, 135, 91, .22)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(1100, 615); g.quadraticCurveTo(1138, 587, 1170, 592); g.stroke();

    /* ---- 演武台地面 ---- */
    var ground = g.createLinearGradient(0, G, 0, H);
    ground.addColorStop(0, '#2a2935');
    ground.addColorStop(0.34, '#1a1b27');
    ground.addColorStop(1, '#0b0f18');
    g.fillStyle = ground; g.fillRect(0, G, W, H - G);
    /* 上层石沿 */
    g.fillStyle = '#4c3d45'; g.fillRect(0, G - 3, W, 10);
    g.fillStyle = 'rgba(255, 190, 122, .46)'; g.fillRect(0, G - 4, W, 2);
    g.fillStyle = 'rgba(10, 14, 22, .45)'; g.fillRect(0, G + 7, W, 5);
    /* 透视石板 */
    var ys = [G + 12, G + 36, G + 68];
    for (var ty = 0; ty < ys.length - 1; ty++) {
      var top = ys[ty], bot = ys[ty + 1];
      var tileW = 150 + ty * 58;
      var off = ty % 2 === 0 ? -40 : -100;
      for (var tx = off; tx < W; tx += tileW) {
        g.fillStyle = (Math.floor((tx + off) / tileW) % 2 === 0) ? 'rgba(67, 56, 64, .30)' : 'rgba(12, 16, 25, .25)';
        g.beginPath(); g.moveTo(tx + ty * 14, top); g.lineTo(tx + tileW - 8, top); g.lineTo(tx + tileW + 18, bot - 2); g.lineTo(tx - 22, bot - 2); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(224, 158, 109, .085)'; g.lineWidth = 1.2; g.stroke();
      }
      g.strokeStyle = 'rgba(211, 149, 107, .12)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, bot - 2); g.lineTo(W, bot - 2); g.stroke();
    }
    g.fillStyle = 'rgba(184, 119, 85, .11)';
    for (var cr = 0; cr < 12; cr++) {
      var cxp = rng() * W, cyp = G + 44 + rng() * 54;
      g.beginPath(); g.ellipse(cxp, cyp, 28 + rng() * 40, 2 + rng() * 2, 0, 0, Math.PI * 2); g.fill();
    }
    /* 台沿苔草 */
    for (var gr = 0; gr < 90; gr++) {
      var gx = rng() * W, gh = 3 + rng() * 9;
      g.strokeStyle = gr % 3 === 0 ? 'rgba(111, 134, 91, .55)' : 'rgba(59, 82, 68, .7)';
      g.lineWidth = 1.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(gx, G + 1); g.quadraticCurveTo(gx + (rng() - 0.5) * 9, G - gh * .5, gx + (rng() - 0.5) * 14, G - gh); g.stroke();
    }
    /* 台沿阴影 */
    var edgeShade = g.createLinearGradient(0, G - 2, 0, G + 52);
    edgeShade.addColorStop(0, 'rgba(5, 8, 14, 0)'); edgeShade.addColorStop(1, 'rgba(5, 8, 14, .34)');
    g.fillStyle = edgeShade; g.fillRect(0, G, W, 58);

    /* ---- 左右幡旗 ---- */
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = '#1c1b25'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(34, 296); g.lineTo(34, 648); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(16, 304); g.lineTo(76, 300); g.stroke();
    var cloth = g.createLinearGradient(20, 304, 64, 466);
    cloth.addColorStop(0, '#8d2d2c'); cloth.addColorStop(0.65, '#67242b'); cloth.addColorStop(1, '#45202c');
    g.fillStyle = cloth; g.beginPath(); g.moveTo(21, 310); g.lineTo(62, 307); g.lineTo(58, 439); g.lineTo(48, 432); g.lineTo(41, 465); g.lineTo(28, 433); g.lineTo(19, 444); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(237, 185, 113, .48)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = 'rgba(250, 219, 163, .68)'; g.font = '700 24px ' + Z.FONT_DISPLAY; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('落', 40, 355); g.fillText('霞', 40, 397);
    g.strokeStyle = '#1c1b25'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(1248, 300); g.lineTo(1248, 648); g.stroke();
    g.beginPath(); g.moveTo(1203, 305); g.lineTo(1262, 300); g.stroke();
    g.fillStyle = cloth; g.beginPath(); g.moveTo(1210, 310); g.lineTo(1251, 307); g.lineTo(1258, 447); g.lineTo(1244, 434); g.lineTo(1232, 466); g.lineTo(1220, 437); g.lineTo(1206, 450); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(237, 185, 113, .48)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = 'rgba(250, 219, 163, .68)';
    g.fillText('问', 1232, 356); g.fillText('道', 1234, 398);
    g.restore();

    /* ---- 左右火盆基座（火焰在动态层） ---- */
    this._brazierBase = [[92, 536], [1188, 536]];
    for (var bi = 0; bi < 2; bi++) {
      var bx2 = bi === 0 ? 92 : 1188;
      g.fillStyle = '#242431';
      g.beginPath(); g.moveTo(bx2 - 24, G + 2); g.lineTo(bx2 - 13, G - 55); g.lineTo(bx2 + 13, G - 55); g.lineTo(bx2 + 24, G + 2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(218, 154, 108, .26)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(bx2 - 18, G - 12); g.lineTo(bx2 + 18, G - 12); g.stroke();
      g.fillStyle = '#41333a'; g.beginPath(); g.ellipse(bx2, G - 56, 28, 8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2c2832'; g.beginPath(); g.moveTo(bx2 - 30, G - 57); g.quadraticCurveTo(bx2 - 28, G - 34, bx2, G - 28); g.quadraticCurveTo(bx2 + 28, G - 34, bx2 + 30, G - 57); g.closePath(); g.fill();
      g.fillStyle = 'rgba(237, 146, 83, .25)'; g.beginPath(); g.ellipse(bx2, G - 57, 27, 5, 0, 0, Math.PI * 2); g.fill();
    }

    /* 落款朱印 */
    g.save();
    g.translate(1120, 560); g.rotate(-0.035);
    g.fillStyle = 'rgba(157, 51, 40, .82)'; Z.roundRect(g, 0, 0, 44, 44, 3); g.fill();
    g.strokeStyle = 'rgba(255, 222, 170, .5)'; g.lineWidth = 1.2; Z.roundRect(g, 3.5, 3.5, 37, 37, 2); g.stroke();
    g.fillStyle = 'rgba(255, 232, 190, .86)'; g.font = '700 15px ' + Z.FONT_DISPLAY; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('落', 14, 15); g.fillText('霞', 30, 15); g.fillText('问', 14, 32); g.fillText('道', 30, 32);
    g.restore();

    /* 底部渐暗 */
    var fade = g.createLinearGradient(0, H - 105, 0, H);
    fade.addColorStop(0, 'rgba(5, 8, 14, 0)'); fade.addColorStop(1, 'rgba(5, 8, 14, .78)');
    g.fillStyle = fade; g.fillRect(0, H - 105, W, 105);

    g.restore();
  };

  Backdrop.prototype._flame = function (g, x, y, scale, t, phase) {
    g.save();
    g.translate(x, y);
    var sway = Math.sin(t * 8.2 + phase) * 5, sway2 = Math.sin(t * 12.5 + phase + 1.7) * 4;
    /* PERF-07：火盆光晕复用 FxSprites 缓存贴图，避免每帧/每火盆新建径向渐变。 */
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .32;
    g.drawImage(Z.FxSprites.get('glow', '#ffc473'), -92 * scale, -12 - 92 * scale, 184 * scale, 184 * scale);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    var draw = function (w, h, dx, col) {
      g.fillStyle = col; g.beginPath();
      g.moveTo(-w, 0);
      g.bezierCurveTo(-w * 1.15, -h * .32, -w * .28 + dx * .35, -h * .58, dx, -h);
      g.bezierCurveTo(w * .15 + dx * .6, -h * .62, w * 1.05 + dx * .3, -h * .2, w, 0);
      g.quadraticCurveTo(0, w * .6, -w, 0); g.closePath(); g.fill();
    };
    draw(25 * scale, 52 * scale, sway, 'rgba(226, 91, 54, .82)');
    draw(17 * scale, 42 * scale, sway2, 'rgba(255, 159, 84, .92)');
    draw(9 * scale, 27 * scale, sway * .7, 'rgba(255, 226, 156, .95)');
    g.restore();
  };

  Backdrop.prototype.drawAmbient = function (g, t, state) {
    if (this.themeId === 'huaguoshan') { this._drawHuaguoshanAmbient(g, t, state); return; }
    if (this.themeId === 'xianyue') { this._drawXianyueAmbient(g, t, state); return; }
    var W = Z.W;
    /* 低空薄云，缓慢从左向右 */
    g.save();
    g.globalCompositeOperation = 'screen';
    for (var i = 0; i < 4; i++) {
      var cx = ((i * 376 + t * (5 + i * 1.3)) % (W + 360)) - 180;
      var cy = 145 + i * 43;
      g.fillStyle = 'rgba(255, 224, 190, ' + (0.035 + i * 0.008) + ')';
      g.beginPath(); g.ellipse(cx, cy, 170 - i * 18, 9 + i, -0.04, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 65, cy + 5, 110, 6, -0.04, 0, Math.PI * 2); g.fill();
    }
    g.restore();

    /* 飞鸟 */
    g.save();
    g.strokeStyle = 'rgba(24, 27, 47, .62)'; g.lineWidth = 1.5; g.lineCap = 'round';
    for (var b = 0; b < 4; b++) {
      var bx = ((520 + b * 46 + t * (9 + b * 2)) % 760) + 280;
      var by = 218 + b * 11 + Math.sin(t * 0.4 + b) * 12;
      var flap = Math.sin(t * 4 + b * 1.3) * 4;
      g.beginPath(); g.moveTo(bx - 8, by - flap); g.quadraticCurveTo(bx - 3, by - 2, bx, by + 1); g.quadraticCurveTo(bx + 3, by - 3, bx + 9, by - flap - 1); g.stroke();
    }
    g.restore();

    /* 飘落的赤叶 */
    for (var l = 0; l < this.leaves.length; l++) {
      var q = this.leaves[l];
      var lx = ((q.x - t * q.speed) % 1560 + 1560) % 1560 - 120 + Math.sin(t * 0.7 + q.phase) * q.sway;
      var ly = ((q.y + t * q.fall) % 760 + 760) % 760 - 20 + Math.sin(t * 1.2 + q.phase) * 14;
      var alpha = 0.35 + 0.32 * Math.sin(t * 1.3 + q.phase);
      if (alpha <= 0.05) continue;
      g.save(); g.translate(lx, ly); g.rotate(q.phase + t * q.spin + Math.sin(t + q.phase) * 0.7);
      g.globalAlpha = alpha;
      g.fillStyle = q.hue > .66 ? '#f1a169' : q.hue > .33 ? '#c85d49' : '#983d3e';
      g.beginPath(); g.ellipse(0, 0, q.size * 1.8, q.size * 0.62, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255, 204, 145, .35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-q.size * 1.5, 0); g.lineTo(q.size * 1.6, 0); g.stroke();
      g.restore();
    }

    /* 火盆 */
    this._flame(g, 92, 541, 1.0, t, 0.3);
    this._flame(g, 1188, 541, 1.0, t, 2.1);

    /* 萤火 */
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (var f = 0; f < this.fireflies.length; f++) {
      var ff = this.fireflies[f];
      var fx = ff.x + Math.sin(t * ff.speed + ff.phase) * 30 + Math.sin(t * .27 + ff.phase) * 16;
      var fy = ff.y + Math.cos(t * ff.speed * 1.3 + ff.phase) * 16;
      var fa = 0.24 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.2 + ff.phase * 2));
      /* PERF-04：用预缓存光晕贴图 + globalAlpha 代替每只萤火每帧新建渐变。 */
      g.globalAlpha = fa;
      g.drawImage(Z.FxSprites.get('glow', '#ffe49b'), fx - 12, fy - 12, 24, 24);
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(255, 241, 196, .8)'; g.beginPath(); g.arc(fx, fy, ff.r * .45, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };

  Backdrop.prototype.drawForeground = function (g, t) {
    /* 画面下缘的暗草与轻雾，不遮挡主要战斗区 */
    var W = Z.W, H = Z.H;
    g.save();
    g.strokeStyle = 'rgba(9, 14, 21, .82)'; g.lineCap = 'round';
    for (var i = 0; i < 24; i++) {
      var side = i < 12 ? i : i - 12;
      var x = i < 12 ? 8 + side * 13 : W - 8 - side * 13;
      var h = 22 + ((i * 37) % 26) + Math.sin(t * 1.8 + i) * 3;
      g.lineWidth = 2 + (i % 3);
      g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x - 6, H - h * .55, x + (i % 2 ? 8 : -8), H - h); g.stroke();
    }
    /* PERF-08：暗角是一次性渐变层；缓存为小贴图后每帧 drawImage，避免全屏逐帧渐变填充。 */
    if (!this._vignetteCanvas) {
      var vc = document.createElement('canvas'); vc.width = 640; vc.height = 360;
      var vx = vc.getContext('2d');
      var vg = vx.createRadialGradient(320, 180, 129.6, 320, 180, 409.6);
      vg.addColorStop(0, 'rgba(3, 6, 12, 0)');
      vg.addColorStop(0.78, 'rgba(3, 6, 12, .15)');
      vg.addColorStop(1, 'rgba(3, 6, 12, .55)');
      vx.fillStyle = vg; vx.fillRect(0, 0, 640, 360);
      this._vignetteCanvas = vc;
    }
    g.drawImage(this._vignetteCanvas, 0, 0, W, H);
    g.restore();
  };

  Z.Backdrop = Backdrop;
})();
