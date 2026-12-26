/* 造梦西游 V0.2 — 落霞谷主·赤魇妖王：三阶段首领美术 */
(function () {
  'use strict';
  var Z = window.ZMXY;
  var A = Z.Actors;
  var H = A._helpers;
  var ellipse = H.ellipse, circle = H.circle, poly = H.poly, path = H.path, rr = H.rr, shadow = H.shadow, arcSlash = H.arcSlash;
  var lerp = H.lerp, clamp = H.clamp, easeOut = H.easeOut, easeInOut = H.easeInOut;
  var thickLimb = A.thickLimb, feather = A.feather;
  var TAU = Math.PI * 2;
  var WEAPON_LEN = 290;

  function palette(phase) {
    if (phase === 3) return { armor: '#613444', armorDark: '#221620', armorLight: '#81505a', crimson: '#b63433', trim: '#e4bb69', flame: '#ffd476', flame2: '#ff8a4d', flameDark: '#9d3035', eye: '#fff0b0', glow: 'rgba(255, 179, 91, ' };
    if (phase === 2) return { armor: '#583144', armorDark: '#1e1628', armorLight: '#794353', crimson: '#9e2938', trim: '#d7a25b', flame: '#ff9960', flame2: '#eb5c46', flameDark: '#8f2b3b', eye: '#ffe492', glow: 'rgba(255, 142, 86, ' };
    return { armor: '#4e2d3e', armorDark: '#1c1526', armorLight: '#6c3a4d', crimson: '#892a39', trim: '#c7995a', flame: '#ff9f63', flame2: '#d95043', flameDark: '#7e2b3b', eye: '#ffd77a', glow: 'rgba(255, 140, 87, ' };
  }

  function bossPose(e, t) {
    var s = e.state, st = e.stateTime, seed = e.seed;
    var p = {
      hipY: -78 + Math.sin(t * 1.8 + seed) * 1.4, lean: .03 + Math.sin(t * 1.3 + seed) * .012,
      headDx: 0, headDy: Math.sin(t * 2 + seed) * 1.2, headTilt: 0,
      staffAngle: -1.17 + .025 * Math.sin(t * 1.6 + seed), grip: [48, -42 + Math.sin(t * 1.8 + seed) * 1.4],
      twoHands: false, freeHand: [-48, -23 + Math.sin(t * 1.8 + seed + 1) * 1.4],
      frontFoot: [26, 0], backFoot: [-34, 0], jaw: .07, eyes: 1, orb: 0, air: false
    };
    if (s === 'intro') {
      if (st < .43) {
        p.air = true; p.hipY = -75; p.lean = .05; p.staffAngle = -1.94; p.grip = [29, -63]; p.twoHands = true;
        p.frontFoot = [22, -23]; p.backFoot = [-32, -14]; p.jaw = .28; p.freeHand = [-43, -30];
      } else {
        p.hipY = -69; p.lean = -.04; p.staffAngle = -1.33; p.grip = [52, -46]; p.freeHand = [-53, -37]; p.jaw = .52; p.headDy = -2;
      }
    } else if (s === 'chase') {
      var ph = t * 4.7 + seed, sn = Math.sin(ph), cs = Math.cos(ph);
      p.hipY = -78 - Math.abs(sn) * 2.2; p.lean = .05 + .02 * sn;
      p.frontFoot = [25 + 9 * sn, -Math.max(0, cs) * 13]; p.backFoot = [-31 - 9 * sn, -Math.max(0, -cs) * 11];
      p.staffAngle = -1.17 + .03 * sn; p.grip = [48, -42 + 1.8 * sn]; p.freeHand = [-48 + 5 * sn, -24];
    } else if (s === 'swipeWind') {
      var wind = e.phase === 1 ? .52 : e.phase === 2 ? .44 : .36;
      var u = easeOut(clamp(st / wind, 0, 1));
      p.hipY = lerp(-78, -71, u); p.lean = lerp(.03, -.15, u); p.staffAngle = lerp(-1.17, -2.28, u);
      p.grip = [lerp(48, 24, u), lerp(-42, -76, u)]; p.twoHands = true; p.frontFoot = [28, 0]; p.backFoot = [-36, 0];
      p.jaw = .10 + .18 * u; p.headDy = -2 * u;
    } else if (s === 'swipeHit') {
      var v = easeOut(clamp(st / .22, 0, 1));
      p.hipY = lerp(-71, -76, v); p.lean = lerp(-.15, .31, v); p.staffAngle = lerp(-2.28, .58, v);
      p.grip = [lerp(24, 45, v), lerp(-76, -39, v)]; p.twoHands = true; p.frontFoot = [33, 0]; p.backFoot = [-30, 0]; p.jaw = .55;
    } else if (s === 'swipeRec' || s === 'comboRec') {
      var dur = s === 'swipeRec' ? .62 : .55;
      var w = easeOut(clamp(st / dur, 0, 1));
      p.hipY = lerp(-76, -78, w); p.lean = lerp(.31, .03, w); p.staffAngle = lerp(.58, -1.17, w);
      p.grip = [lerp(45, 48, w), lerp(-39, -42, w)]; p.twoHands = w < .58; p.frontFoot = [29, 0]; p.backFoot = [-33, 0];
      p.jaw = lerp(.55, .07, w);
    } else if (s === 'orbsWind') {
      var o = easeOut(clamp(st / .62, 0, 1));
      p.lean = lerp(.03, -.06, o); p.staffAngle = -1.34; p.grip = [46, -41]; p.twoHands = false;
      p.freeHand = [lerp(-48, 57, o), lerp(-23, -77, o)]; p.jaw = .1 + .25 * o; p.headDy = -1.5 * o; p.orb = o;
    } else if (s === 'orbsRec') {
      var o2 = easeInOut(clamp(st / .58, 0, 1));
      p.freeHand = [lerp(57, -48, o2), lerp(-77, -23, o2)]; p.jaw = lerp(.35, .07, o2); p.staffAngle = lerp(-1.34, -1.17, o2);
      p.orb = 0; p.lean = lerp(-.06, .03, o2);
    } else if (s === 'slamCrouch') {
      var c = easeOut(clamp(st / .28, 0, 1));
      p.hipY = lerp(-78, -61, c); p.lean = lerp(.03, -.08, c); p.staffAngle = lerp(-1.17, -1.98, c);
      p.grip = [lerp(48, 27, c), lerp(-42, -73, c)]; p.twoHands = true; p.frontFoot = [31, 0]; p.backFoot = [-36, 0]; p.jaw = .15 + .15 * c;
    } else if (s === 'slamAir') {
      p.air = true; p.hipY = -75; p.lean = .05; p.staffAngle = -1.98; p.grip = [27, -72]; p.twoHands = true;
      p.frontFoot = [24, -22]; p.backFoot = [-31, -14]; p.jaw = .45;
    } else if (s === 'slamRec') {
      var l = easeOut(clamp(st / .76, 0, 1));
      p.hipY = lerp(-61, -78, l); p.lean = lerp(.27, .03, l); p.staffAngle = lerp(.68, -1.17, l);
      p.grip = [lerp(44, 48, l), lerp(-25, -42, l)]; p.twoHands = l < .62; p.frontFoot = [lerp(34, 26, l), 0]; p.backFoot = [lerp(-37, -34, l), 0];
      p.jaw = lerp(.5, .07, l);
    } else if (s === 'comboWind') {
      var cw = easeOut(clamp(st / .28, 0, 1));
      p.hipY = lerp(-78, -72, cw); p.lean = lerp(.03, -.11, cw); p.staffAngle = lerp(-1.17, -2.12, cw);
      p.grip = [lerp(48, 28, cw), lerp(-42, -72, cw)]; p.twoHands = true; p.frontFoot = [29, 0]; p.backFoot = [-34, 0]; p.jaw = .25;
    } else if (s === 'comboHit') {
      var ch = easeOut(clamp(st / .16, 0, 1));
      p.hipY = lerp(-72, -77, ch); p.lean = lerp(-.11, .28, ch); p.staffAngle = lerp(-2.12, .5, ch);
      p.grip = [lerp(28, 45, ch), lerp(-72, -41, ch)]; p.twoHands = true; p.frontFoot = [32, 0]; p.backFoot = [-31, 0]; p.jaw = .52;
    } else if (s === 'roar') {
      var rr2 = easeOut(clamp(st / .25, 0, 1));
      p.hipY = -79; p.lean = -.08 * rr2; p.staffAngle = -1.42; p.grip = [52, -39]; p.twoHands = false;
      p.freeHand = [-55, lerp(-23, -69, rr2)]; p.jaw = 1; p.headDy = -2.5 * rr2; p.headTilt = -.05 * rr2;
    } else if (s === 'broken') {
      var bk = easeOut(clamp(st / .25, 0, 1));
      p.hipY = -54; p.lean = .16 * bk; p.headDy = 7 * bk; p.headTilt = .27 * bk;
      p.staffAngle = -1.28; p.grip = [56, -22]; p.twoHands = false; p.freeHand = [33, 44]; p.frontFoot = [31, 0]; p.backFoot = [-37, 0];
      p.jaw = .3; p.eyes = .2;
    } else if (s === 'dead') {
      p.hipY = -55; p.lean = .27; p.headDy = 6; p.headTilt = .3; p.staffAngle = .15; p.grip = [35, -9];
      p.twoHands = false; p.freeHand = [-34, 23]; p.frontFoot = [30, 0]; p.backFoot = [-36, 0]; p.jaw = .5; p.eyes = 0;
    }
    return p;
  }

  function flameTongue(g, cx, cy, angle, len, width, color, sway) {
    var dx = Math.cos(angle), dy = Math.sin(angle), nx = -dy, ny = dx;
    var tx = cx + dx * len + nx * sway, ty = cy + dy * len + ny * sway;
    var bx = cx + dx * 6, by = cy + dy * 6;
    g.fillStyle = color;
    g.beginPath(); g.moveTo(bx + nx * width, by + ny * width);
    g.quadraticCurveTo(cx + dx * len * .56 + nx * (width + sway), cy + dy * len * .56 + ny * (width + sway), tx, ty);
    g.quadraticCurveTo(cx + dx * len * .48 - nx * width * .56, cy + dy * len * .48 - ny * width * .56, bx - nx * width, by - ny * width);
    g.closePath(); g.fill();
  }

  function drawBossHead(g, pal, e, p, t) {
    /* 火焰鬃毛 */
    var sway = Math.sin(t * 7 + e.seed) * 4;
    var count = 10;
    for (var pass = 0; pass < 3; pass++) {
      var color = pass === 0 ? pal.flameDark : pass === 1 ? pal.flame2 : pal.flame;
      var lenBase = pass === 0 ? 42 : pass === 1 ? 31 : 20;
      var spread = pass === 0 ? 19 : pass === 1 ? 14 : 9;
      for (var i = 0; i < count; i++) {
        var a = -2.72 + i * (5.44 / (count - 1));
        var len = lenBase + ((i * 7) % 13) + (e.phase - 1) * 3 + Math.sin(t * 6 + i * 1.3) * 4;
        flameTongue(g, Math.cos(a) * 12, Math.sin(a) * 9 - 2, a, len + 14, spread, color, sway * .65);
      }
    }
    /* 双角 */
    var horn = g.createLinearGradient(-40, -70, 20, -15);
    horn.addColorStop(0, '#1a1621'); horn.addColorStop(.65, '#473a39'); horn.addColorStop(1, '#947b5e');
    path(g, horn, '#0e0d15', 3.4, function (c) {
      c.moveTo(-25, -14); c.bezierCurveTo(-34, -29, -42, -46, -45, -70); c.bezierCurveTo(-32, -56, -19, -45, -5, -27); c.closePath();
    });
    path(g, horn, '#0e0d15', 3.4, function (c) {
      c.moveTo(4, -24); c.bezierCurveTo(9, -40, 22, -56, 42, -68); c.bezierCurveTo(33, -49, 27, -33, 24, -17); c.closePath();
    });
    g.strokeStyle = 'rgba(238, 181, 110, .48)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-35, -57); g.lineTo(-27, -47); g.moveTo(-31, -43); g.lineTo(-21, -35); g.moveTo(17, -49); g.lineTo(28, -52); g.moveTo(21, -37); g.lineTo(31, -40); g.stroke();
    g.fillStyle = pal.trim; g.strokeStyle = '#1a1317'; g.lineWidth = 2.2;
    g.beginPath(); g.ellipse(-13, -30, 15, 5.5, -.75, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(14, -25, 15, 5.5, .62, 0, TAU); g.fill(); g.stroke();
    /* 狮面 */
    var faceG = g.createLinearGradient(-20, -30, 24, 28);
    faceG.addColorStop(0, '#51303a'); faceG.addColorStop(.6, '#35222d'); faceG.addColorStop(1, '#231823');
    path(g, faceG, '#100e16', 3.8, function (c) {
      c.moveTo(-28, -4); c.quadraticCurveTo(-29, -26, -4, -29); c.quadraticCurveTo(19, -32, 29, -13);
      c.quadraticCurveTo(35, 3, 25, 16); c.quadraticCurveTo(11, 29, -10, 22); c.quadraticCurveTo(-27, 15, -28, -4); c.closePath();
    });
    /* 颊边鬃毛 */
    for (var cfi = 0; cfi < 4; cfi++) {
      var ang = 2.16 + cfi * .31;
      feather(g, Math.cos(ang) * 20 - 3, Math.sin(ang) * 17, Math.cos(ang) * 42 - 3, Math.sin(ang) * 38, 6.5, cfi % 2 ? pal.crimson : '#3c2430', '#100e15', 2.2);
    }
    /* 口鼻 */
    ellipse(g, 18, 8, 18, 13, '#623641', '#17111a', 2.8, .08);
    var jawDrop = p.jaw * 10;
    ellipse(g, 16, 15 + jawDrop * .55, 16, 8.5, '#180f19', '#17111a', 2.6, .05);
    ellipse(g, 17, 17 + jawDrop, 16.5, 8, '#54303b', '#15101a', 2.8, .04);
    /* 牙 */
    g.fillStyle = '#efe1bf'; g.strokeStyle = '#21171b'; g.lineWidth = 1.5;
    for (var ti = 0; ti < 4; ti++) {
      var tx2 = 5 + ti * 8;
      g.beginPath(); g.moveTo(tx2 - 3, 12 + jawDrop); g.lineTo(tx2, 18 + jawDrop); g.lineTo(tx2 + 3, 12 + jawDrop); g.closePath(); g.fill(); g.stroke();
    }
    g.beginPath(); g.moveTo(7, 12); g.lineTo(10.5, 22); g.lineTo(14, 12); g.closePath(); g.fill(); g.stroke();
    /* 鼻 */
    path(g, '#191219', '#110d13', 2, function (c) { c.moveTo(23, 1); c.quadraticCurveTo(34, 3, 34, 8); c.quadraticCurveTo(28, 12, 23, 8); c.closePath(); });
    /* 双目 */
    var eyeA = clamp(p.eyes, 0, 1.2);
    for (var ey = 0; ey < 2; ey++) {
      var ex = ey === 0 ? -9 : 17, eyy = ey === 0 ? -5 : -7;
      g.save(); g.translate(ex, eyy); g.rotate(ey === 0 ? .14 : -.18);
      g.globalAlpha = eyeA;
      path(g, pal.eye, '#2c171d', 2, function (c) { c.moveTo(-10, 1); c.quadraticCurveTo(-1, -9, 10, -2); c.quadraticCurveTo(1, 4, -10, 1); c.closePath(); });
      ellipse(g, 1, -2, 2.2, 4.5, '#21131a', null, 0, .1);
      circle(g, -2, -4, 1.2, 'rgba(255,255,255,.75)', null, 0);
      g.restore();
    }
    /* 眉甲 */
    var browG = g.createLinearGradient(-20, -18, 26, -8);
    browG.addColorStop(0, pal.armorLight); browG.addColorStop(1, pal.crimson);
    path(g, browG, '#110d15', 2.8, function (c) { c.moveTo(-22, -12); c.quadraticCurveTo(-8, -21, 4, -12); c.lineTo(1, -6); c.quadraticCurveTo(-9, -11, -20, -6); c.closePath(); });
    path(g, browG, '#110d15', 2.8, function (c) { c.moveTo(9, -14); c.quadraticCurveTo(23, -23, 35, -14); c.lineTo(31, -7); c.quadraticCurveTo(22, -13, 11, -7); c.closePath(); });
    g.strokeStyle = 'rgba(242, 196, 123, .66)'; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(-19, -12); g.quadraticCurveTo(-7, -18, 2, -12); g.moveTo(12, -14); g.quadraticCurveTo(24, -20, 32, -14); g.stroke();
    /* 额心妖目 */
    g.save(); g.translate(4, -20); g.rotate(Math.PI / 4);
    g.fillStyle = pal.eye; g.strokeStyle = '#1b1118'; g.lineWidth = 2.4;
    Z.roundRect(g, -4.5, -4.5, 9, 9, 1.8); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-2.2, -2.2, 2.4, 2.4);
    g.restore();
    /* 面甲裂纹（三阶段） */
    if (e.phase >= 2) {
      g.strokeStyle = pal.glow + (.45 + .3 * Math.sin(t * 6)) + ')'; g.lineWidth = 2.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-22, 2); g.lineTo(-15, 8); g.lineTo(-19, 15); g.moveTo(25, -2); g.lineTo(28, 4); g.lineTo(23, 8); g.stroke();
    }
  }

  function drawBossArm(g, shoulder, hand, pal, far, bend) {
    var sx = shoulder[0], sy = shoulder[1], hx = hand[0], hy = hand[1];
    var dx = hx - sx, dy = hy - sy, len = Math.max(1, Math.hypot(dx, dy));
    var nx = -dy / len, ny = dx / len;
    var mx = (sx + hx) * .5 + nx * bend, my = (sy + hy) * .5 + ny * bend;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#0e0c15'; g.lineWidth = far ? 32 : 36;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    g.strokeStyle = far ? '#33232f' : '#47303d'; g.lineWidth = far ? 24 : 28;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    /* 臂甲 */
    g.strokeStyle = far ? '#55404a' : pal.armorLight; g.lineWidth = far ? 21 : 24;
    g.beginPath(); g.moveTo(lerp(sx, mx, .44), lerp(sy, my, .44)); g.quadraticCurveTo(mx, my, lerp(mx, hx, .28), lerp(my, hy, .28)); g.stroke();
    g.strokeStyle = pal.trim; g.lineWidth = 4;
    var bx = lerp(lerp(sx, mx, .66), hx, .14), by = lerp(lerp(sy, my, .66), hy, .14);
    g.beginPath(); g.moveTo(bx - nx * 11, by - ny * 11); g.lineTo(bx + nx * 11, by + ny * 11); g.stroke();
    g.strokeStyle = 'rgba(255, 218, 160, .3)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(lerp(sx, mx, .48) - nx * 7, lerp(sy, my, .48) - ny * 7); g.lineTo(mx - nx * 8, my - ny * 8); g.stroke();
    /* 魔爪 */
    g.translate(hx, hy);
    var handA = Math.atan2(dy, dx);
    g.fillStyle = '#8d4342'; g.strokeStyle = '#0e0c14'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(0, 0, 15, 13, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = pal.trim; g.beginPath(); g.ellipse(-3, 1, 8, 9, 0, 0, TAU); g.fill();
    g.fillStyle = '#e4d3b1'; g.strokeStyle = '#17111a'; g.lineWidth = 1.8;
    for (var k = -1; k <= 1; k++) {
      g.save(); g.rotate(handA + k * .34);
      g.beginPath(); g.moveTo(8, -4); g.quadraticCurveTo(23, -6, 27, 3 + k * 2); g.quadraticCurveTo(18, 5, 8, 4); g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
    g.restore();
  }

  function drawBossLeg(g, hip, foot, bend, pal, far, air) {
    var mx = (hip[0] + foot[0]) * .5 + bend * .8, my = (hip[1] + foot[1]) * .5 - 2;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#0e0d16'; g.lineWidth = 46;
    g.beginPath(); g.moveTo(hip[0], hip[1]); g.quadraticCurveTo(mx, my, foot[0], foot[1] - 12); g.stroke();
    g.strokeStyle = far ? '#2a202d' : '#3b2a3a'; g.lineWidth = 35;
    g.beginPath(); g.moveTo(hip[0], hip[1]); g.quadraticCurveTo(mx, my, lerp(mx, foot[0], .56), lerp(my, foot[1] - 12, .56)); g.stroke();
    g.strokeStyle = far ? pal.armorDark : pal.armor; g.lineWidth = 30;
    g.beginPath(); g.moveTo(lerp(hip[0], mx, .72), lerp(hip[1], my, .72)); g.quadraticCurveTo(mx, my, lerp(mx, foot[0], .35), lerp(my, foot[1] - 12, .35)); g.stroke();
    /* 腿甲片 */
    g.strokeStyle = pal.trim; g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(lerp(hip[0], mx, .66) - 14, lerp(hip[1], my, .66) + 2); g.lineTo(lerp(hip[0], mx, .66) + 15, lerp(hip[1], my, .66) - 2); g.stroke();
    /* 护膝 */
    var kx = .25 * hip[0] + .5 * mx + .25 * foot[0], ky = .25 * hip[1] + .5 * my + .25 * (foot[1] - 12);
    g.save(); g.translate(kx, ky); g.rotate(bend > 0 ? .35 : -.3);
    g.fillStyle = far ? '#503744' : pal.armorLight;
    g.strokeStyle = '#0f0d16'; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(-16, -5); g.lineTo(-3, -14); g.lineTo(15, -8); g.lineTo(18, 6); g.lineTo(3, 13); g.lineTo(-13, 8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = pal.crimson; g.beginPath(); g.moveTo(-8, -5); g.lineTo(1, -9); g.lineTo(9, 0); g.lineTo(-2, 7); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255, 222, 169, .42)'; g.beginPath(); g.moveTo(-10, -3); g.lineTo(-2, -8); g.lineTo(2, -5); g.lineTo(-4, 0); g.closePath(); g.fill();
    g.restore();
    /* 重甲战靴 */
    g.translate(foot[0], foot[1] - 9);
    g.fillStyle = far ? '#201a26' : '#2c2130'; g.strokeStyle = '#0e0c15'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-21, -12); g.quadraticCurveTo(0, -23, 22, -13); g.quadraticCurveTo(44, -8, 42, 9); g.lineTo(24, 14); g.lineTo(-20, 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = pal.armor; g.beginPath(); g.moveTo(-13, -14); g.quadraticCurveTo(4, -21, 22, -13); g.lineTo(20, 0); g.lineTo(-10, 0); g.closePath(); g.fill();
    g.fillStyle = pal.trim; g.beginPath(); g.moveTo(15, -6); g.lineTo(39, 2); g.lineTo(35, 8); g.lineTo(13, 2); g.closePath(); g.fill();
    g.fillStyle = '#e2d4b4'; g.beginPath(); g.moveTo(34, 7); g.lineTo(46, 13); g.lineTo(33, 13); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = pal.flame2; g.beginPath(); g.moveTo(-7, 1); g.lineTo(8, 2); g.lineTo(5, 8); g.lineTo(-8, 6); g.closePath(); g.fill();
    g.restore();
  }

  function drawGlaive(g, grip, angle, pal, e, glowPower, t) {
    g.save(); g.translate(grip[0], grip[1]); g.rotate(angle);
    var L = WEAPON_LEN, top = L * .33, bottom = -L * .43;
    g.lineCap = 'round';
    g.strokeStyle = '#0f0d16'; g.lineWidth = 15;
    g.beginPath(); g.moveTo(bottom, 0); g.lineTo(top + 5, 0); g.stroke();
    g.strokeStyle = '#55323c'; g.lineWidth = 9.5;
    g.beginPath(); g.moveTo(bottom + 3, 0); g.lineTo(top, 0); g.stroke();
    g.strokeStyle = 'rgba(229, 159, 107, .7)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(bottom + 10, -2.4); g.lineTo(top - 10, -2.4); g.stroke();
    /* 杆上的金箍与缠布 */
    var bands = [bottom + 10, bottom + 32, -58, -42, -28, 42, top - 8];
    for (var i = 0; i < bands.length; i++) {
      g.fillStyle = i % 2 === 0 ? pal.trim : pal.crimson; g.strokeStyle = '#100d15'; g.lineWidth = 2;
      Z.roundRect(g, bands[i] - 5, -9, 10, 18, 2.5); g.fill(); g.stroke();
    }
    /* 枪尾红缨 */
    var tsw = Math.sin(t * 7 + e.seed) * 5;
    g.strokeStyle = '#b13b38'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bottom - 4, 0); g.quadraticCurveTo(bottom - 22, 9 + tsw, bottom - 36, 24 + tsw * 2); g.stroke();
    g.strokeStyle = '#e47554'; g.lineWidth = 2.3;
    g.beginPath(); g.moveTo(bottom, 2); g.quadraticCurveTo(bottom - 16, 10 + tsw, bottom - 31, 19 + tsw); g.stroke();
    /* 巨刃 */
    var bladeGrad = g.createLinearGradient(66, -38, 130, 28);
    if (e.phase === 3) { bladeGrad.addColorStop(0, '#a43a3d'); bladeGrad.addColorStop(.45, '#e26d4e'); bladeGrad.addColorStop(1, '#8a2938'); }
    else if (e.phase === 2) { bladeGrad.addColorStop(0, '#7b2c3c'); bladeGrad.addColorStop(.5, '#ca5748'); bladeGrad.addColorStop(1, '#5f2334'); }
    else { bladeGrad.addColorStop(0, '#6d293a'); bladeGrad.addColorStop(.5, '#ad463e'); bladeGrad.addColorStop(1, '#4b1e2e'); }
    g.save();
    path(g, bladeGrad, '#100d16', 4.2, function (c) {
      c.moveTo(top - 10, -10); c.lineTo(top + 20, -35); c.quadraticCurveTo(top + 60, -48, top + 86, -31);
      c.lineTo(top + 104, 0); c.quadraticCurveTo(top + 62, 17, top + 34, 24); c.lineTo(top - 8, 14); c.closePath();
    });
    /* 刃脊与锋光 */
    g.strokeStyle = 'rgba(21, 13, 22, .7)'; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(top - 6, -2); g.lineTo(top + 82, -4); g.stroke();
    g.strokeStyle = pal.flame; g.lineWidth = 3.1;
    g.beginPath(); g.moveTo(top + 15, -32); g.quadraticCurveTo(top + 62, -43, top + 86, -30); g.lineTo(top + 103, 0); g.stroke();
    g.strokeStyle = 'rgba(255, 238, 200, .58)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(top + 34, -36); g.quadraticCurveTo(top + 62, -40, top + 81, -30); g.stroke();
    g.fillStyle = 'rgba(22, 14, 23, .55)'; g.beginPath(); g.ellipse(top + 38, -6, 12, 4.5, -.15, 0, TAU); g.fill();
    if (e.phase >= 2) {
      g.strokeStyle = pal.glow + (.45 + .22 * Math.sin(t * 6)) + ')'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(top + 20, 3); g.lineTo(top + 44, -8); g.lineTo(top + 60, 4); g.lineTo(top + 82, -4); g.stroke();
    }
    g.restore();
    /* 护手 */
    g.fillStyle = pal.trim; g.strokeStyle = '#110e15'; g.lineWidth = 3;
    path(g, pal.trim, '#110e15', 3, function (c) { c.moveTo(top - 24, -20); c.quadraticCurveTo(top - 5, -27, top + 10, -13); c.lineTo(top + 8, 13); c.quadraticCurveTo(top - 8, 23, top - 24, 20); c.quadraticCurveTo(top - 12, 0, top - 24, -20); c.closePath(); });
    g.strokeStyle = 'rgba(255, 230, 177, .5)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(top - 14, -13); g.quadraticCurveTo(top - 5, -17, top + 2, -11); g.stroke();
    g.restore();
  }

  function drawBossLocal(g, e, t) {
    var pal = palette(e.phase);
    var p = bossPose(e, t);
    var hipY = p.hipY;
    var wave = Math.sin(t * 3.2 + e.seed) * 10;

    /* ==== 燃烧披风 ==== */
    g.save();
    var cape = g.createLinearGradient(-122, hipY - 90, -22, hipY + 42);
    cape.addColorStop(0, e.phase === 3 ? '#7e262e' : '#5c2030'); cape.addColorStop(.52, '#341828'); cape.addColorStop(1, '#1a1120');
    path(g, cape, '#0e0c15', 3.6, function (c) {
      c.moveTo(-26, hipY - 83); c.bezierCurveTo(-70 - wave * .5, hipY - 83, -103 - wave, hipY - 54, -123 - wave * .7, hipY - 8);
      c.lineTo(-96 - wave * .55, hipY - 17); c.lineTo(-88 - wave * .35, hipY + 21); c.lineTo(-66 - wave * .3, hipY + 2);
      c.lineTo(-52 - wave * .2, hipY + 32); c.lineTo(-35, hipY + 11); c.lineTo(-24, hipY + 24); c.closePath();
    });
    g.strokeStyle = pal.glow + '.46)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-36, hipY - 70); g.bezierCurveTo(-71 - wave * .5, hipY - 68, -95 - wave, hipY - 44, -114 - wave * .7, hipY - 14); g.stroke();
    g.strokeStyle = 'rgba(255, 222, 166, .18)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-47, hipY - 58); g.quadraticCurveTo(-72, hipY - 34, -79 - wave * .3, hipY - 2); g.stroke();
    if (e.phase >= 2) {
      for (var cf = 0; cf < 4; cf++) {
        var fa = 2.50 + cf * .16;
        flameTongue(g, -98 - cf * 6 - wave * .45, hipY - 20 + cf * 11, fa + Math.PI, 24 + (cf % 2) * 9, 6, cf % 2 ? pal.flame2 : pal.flame, wave * .25);
      }
    }
    g.restore();

    /* ==== 火焰尾 ==== */
    g.save(); g.lineCap = 'round';
    var tailSway = Math.sin(t * 3.9 + e.seed) * 12;
    g.strokeStyle = '#130f19'; g.lineWidth = 22;
    g.beginPath(); g.moveTo(-18, hipY + 3); g.bezierCurveTo(-52, hipY - 4, -82, hipY - 18 + tailSway * .5, -99, hipY - 46 + tailSway); g.stroke();
    g.strokeStyle = '#5e2434'; g.lineWidth = 14;
    g.beginPath(); g.moveTo(-18, hipY + 3); g.bezierCurveTo(-52, hipY - 4, -82, hipY - 18 + tailSway * .5, -99, hipY - 46 + tailSway); g.stroke();
    g.strokeStyle = pal.flame2; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-76, hipY - 19 + tailSway * .45); g.quadraticCurveTo(-94, hipY - 33 + tailSway, -101, hipY - 50 + tailSway); g.stroke();
    flameTongue(g, -99, hipY - 48 + tailSway, -1.25, 28, 9, pal.flame2, tailSway * .3);
    flameTongue(g, -99, hipY - 48 + tailSway, -1.45, 19, 5.5, pal.flame, tailSway * .2);
    g.restore();

    /* ==== 双腿 ==== */
    drawBossLeg(g, [-19, hipY + 4], p.backFoot, -16, pal, true, p.air);
    drawBossLeg(g, [19, hipY + 4], p.frontFoot, 16, pal, false, p.air);

    /* ==== 上身（以髋部为原点） ==== */
    g.save(); g.translate(0, hipY); g.rotate(p.lean);
    var sdx = Math.cos(p.staffAngle), sdy = Math.sin(p.staffAngle);
    var handB = p.twoHands ? [p.grip[0] - sdx * 36, p.grip[1] - sdy * 36] : p.freeHand;

    /* 远侧臂 */
    drawBossArm(g, [-36, -71], handB, pal, true, -22);

    /* 躯干 */
    var bodyG = g.createLinearGradient(-36, -92, 36, 2);
    bodyG.addColorStop(0, pal.armorLight); bodyG.addColorStop(.36, pal.armor); bodyG.addColorStop(1, pal.armorDark);
    path(g, bodyG, '#0e0c15', 4.6, function (c) {
      c.moveTo(-32, -83); c.quadraticCurveTo(-53, -76, -48, -53); c.lineTo(-29, -7); c.quadraticCurveTo(0, 8, 31, -7);
      c.lineTo(49, -53); c.quadraticCurveTo(52, -77, 35, -84); c.quadraticCurveTo(0, -98, -32, -83); c.closePath();
    });
    /* 胸甲与腹甲 */
    var chestG = g.createLinearGradient(-28, -90, 26, -25);
    chestG.addColorStop(0, pal.armorLight); chestG.addColorStop(.5, pal.armor); chestG.addColorStop(1, pal.armorDark);
    path(g, chestG, '#100d16', 3.2, function (c) {
      c.moveTo(-29, -80); c.quadraticCurveTo(-2, -94, 32, -80); c.lineTo(36, -55); c.quadraticCurveTo(5, -40, -31, -55); c.closePath();
    });
    g.strokeStyle = 'rgba(13, 10, 19, .58)'; g.lineWidth = 2.8;
    g.beginPath(); g.moveTo(-30, -66); g.quadraticCurveTo(-4, -52, 34, -66); g.moveTo(-2, -86); g.lineTo(-1, -12); g.stroke();
    g.beginPath(); g.moveTo(-26, -38); g.quadraticCurveTo(0, -28, 27, -39); g.moveTo(-25, -25); g.quadraticCurveTo(0, -16, 25, -26); g.stroke();
    /* 胸甲金边 */
    g.strokeStyle = pal.trim; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-24, -79); g.quadraticCurveTo(-5, -88, 25, -80); g.moveTo(-28, -55); g.quadraticCurveTo(1, -42, 34, -56); g.moveTo(2, -84); g.lineTo(2, -16); g.stroke();
    /* 胸口裂纹与核心 */
    if (e.phase >= 2) {
      g.strokeStyle = pal.glow + (.5 + .24 * Math.sin(t * 6)) + ')'; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(-25, -73); g.lineTo(-17, -64); g.lineTo(-21, -57); g.lineTo(-10, -47); g.lineTo(-15, -39);
      g.moveTo(25, -68); g.lineTo(18, -61); g.lineTo(23, -52); g.lineTo(13, -45); g.stroke();
    }
    /* 腰带与兽面扣 */
    g.fillStyle = '#120f19'; Z.roundRect(g, -31, -17, 62, 15, 5); g.fill();
    g.fillStyle = '#3e2a32'; Z.roundRect(g, -29, -15, 58, 9, 4); g.fill();
    g.strokeStyle = pal.trim; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-28, -15.5); g.lineTo(28, -15.5); g.stroke();
    g.save(); g.translate(2, -5); g.fillStyle = pal.trim; g.strokeStyle = '#130f17'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-12, -8); g.lineTo(0, -14); g.lineTo(12, -8); g.lineTo(10, 6); g.lineTo(0, 11); g.lineTo(-10, 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2b1b25'; g.beginPath(); g.moveTo(-6, -4); g.lineTo(0, -8); g.lineTo(6, -4); g.lineTo(4, 4); g.lineTo(0, 6); g.lineTo(-4, 4); g.closePath(); g.fill();
    g.fillStyle = pal.eye; g.fillRect(-4, -3, 2.2, 2.2); g.fillRect(2, -3, 2.2, 2.2);
    g.restore();
    /* 毛领 */
    path(g, '#2e1b29', '#0f0c15', 3, function (c) { c.moveTo(-27, -80); c.quadraticCurveTo(-11, -67, 2, -78); c.quadraticCurveTo(15, -65, 33, -81); c.lineTo(26, -92); c.lineTo(11, -84); c.lineTo(1, -93); c.lineTo(-11, -84); c.closePath(); });
    /* 远肩 */
    path(g, pal.armorDark, '#0e0c15', 3.4, function (c) { c.moveTo(-31, -82); c.quadraticCurveTo(-51, -92, -61, -75); c.lineTo(-52, -57); c.lineTo(-34, -63); c.closePath(); });
    g.fillStyle = pal.crimson; g.beginPath(); g.moveTo(-59, -77); g.lineTo(-70, -95); g.lineTo(-52, -83); g.closePath(); g.fill(); g.strokeStyle = '#0e0c15'; g.lineWidth = 2; g.stroke();

    /* 头 */
    g.save(); g.translate(10 + p.headDx, -108 + p.headDy); g.rotate(p.headTilt);
    drawBossHead(g, pal, e, p, t);
    g.restore();

    /* 掌心妖火（焚珠蓄力） */
    if (p.orb > .02) {
      g.save(); g.translate(p.freeHand[0] + 2, p.freeHand[1] - 5);
      g.globalCompositeOperation = 'lighter';
      var og = g.createRadialGradient(0, 0, 2, 0, 0, 28 + 38 * p.orb);
      og.addColorStop(0, 'rgba(255, 243, 207, ' + (.62 + .3 * p.orb) + ')'); og.addColorStop(.35, 'rgba(255, 155, 86, ' + (.44 + .25 * p.orb) + ')'); og.addColorStop(1, 'rgba(255, 100, 70, 0)');
      g.fillStyle = og; g.beginPath(); g.arc(0, 0, 28 + 38 * p.orb, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
      for (var oi = 0; oi < 3; oi++) {
        var oa = t * (2.8 + oi * .6) + oi * 2.1;
        var ox = Math.cos(oa) * (15 + oi * 4), oy = Math.sin(oa * 1.4) * 12;
        circle(g, ox, oy, 4.5 - oi, oi === 0 ? '#ffe3a0' : '#ff9a5e', '#a13d34', 1.5);
      }
      if (p.orb > .5) circle(g, 0, 0, 13 + 6 * Math.sin(t * 14), 'rgba(255, 225, 158, ' + (.35 + .4 * p.orb) + ')', '#d16243', 2);
      g.restore();
    }

    /* 巨刃 */
    var glowPower = (e.state === 'swipeWind' || e.state === 'swipeHit' || e.state === 'comboWind' || e.state === 'comboHit' || e.state === 'slamCrouch' || e.state === 'slamAir' || e.state === 'roar') ? 1 : e.phase >= 2 ? .35 : 0;
    drawGlaive(g, p.grip, p.staffAngle, pal, e, glowPower, t);

    /* 近侧臂 */
    drawBossArm(g, [38, -71], p.grip, pal, false, 24);

    /* 近肩甲 */
    var shG = g.createLinearGradient(22, -98, 65, -58);
    shG.addColorStop(0, pal.armorLight); shG.addColorStop(1, pal.armor);
    path(g, shG, '#0d0c15', 4, function (c) {
      c.moveTo(21, -81); c.quadraticCurveTo(29, -102, 52, -95); c.quadraticCurveTo(70, -86, 56, -65); c.quadraticCurveTo(41, -53, 25, -64); c.closePath();
    });
    g.strokeStyle = pal.trim; g.lineWidth = 3; g.beginPath(); g.moveTo(28, -84); g.quadraticCurveTo(38, -97, 52, -91); g.stroke();
    g.fillStyle = pal.crimson; g.beginPath(); g.moveTo(46, -94); g.lineTo(58, -123); g.lineTo(62, -88); g.closePath(); g.fill();
    g.strokeStyle = '#0e0c15'; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = pal.trim; g.beginPath(); g.moveTo(31, -87); g.lineTo(38, -102); g.lineTo(43, -88); g.closePath(); g.fill();
    circle(g, 42, -73, 7.5, 'rgba(255, 195, 114, .38)', pal.trim, 2);

    /* 挥击刀光 */
    if (e.state === 'swipeHit') {
      var su = easeOut(clamp(e.stateTime / .22, 0, 1));
      var fade = clamp(1 - Math.max(0, e.stateTime - .16) / .1, 0, 1);
      arcSlash(g, 5, -29, 183, -2.28, lerp(-2.28, .62, su), 33, pal.flame, fade * .82, '#fff1ce');
      arcSlash(g, 5, -29, 154, -2.08, Math.min(lerp(-2.08, .46, su), .35), 6.5, '#ffe4ad', fade * .72, null);
    } else if (e.state === 'comboHit') {
      var cu = easeOut(clamp(e.stateTime / .16, 0, 1));
      var cfade = clamp(1 - Math.max(0, e.stateTime - .11) / .08, 0, 1);
      arcSlash(g, 5, -29, 168, -2.12, lerp(-2.12, .55, cu), 27, pal.flame, cfade * .82, '#fff2d1');
    }

    /* 跪地破绽：环绕的金色碎星 */
    if (e.state === 'broken') {
      g.save(); g.translate(10, -121); g.globalCompositeOperation = 'lighter';
      for (var bi = 0; bi < 3; bi++) {
        var ba = t * 2.2 + bi * 2.094;
        g.save(); g.translate(Math.cos(ba) * 38, Math.sin(ba) * 11 - 5); g.rotate(t * 1.8 + bi);
        g.fillStyle = 'rgba(255, 224, 149, .9)';
        g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 0); g.lineTo(0, 7); g.lineTo(-5, 0); g.closePath(); g.fill();
        g.restore();
      }
      g.restore();
    }
    g.restore();
  }

  function drawBossAura(g, e, t) {
    if (e.state === 'dead') return;
    if (e.phase < 2 && e.state !== 'roar') return;
    var pal = palette(e.phase);
    var pul = .5 + .5 * Math.sin(t * 3.8 + e.seed);
    g.save(); g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(e.x, e.y - 106, 30, e.x, e.y - 106, 235);
    gr.addColorStop(0, pal.glow + (.10 + .05 * pul) + ')'); gr.addColorStop(.45, pal.glow + (.045 + .025 * pul) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(e.x, e.y - 106, 235, 0, TAU); g.fill();
    g.restore();
  }

  A.drawBoss = function (g, e, t) {
    shadow(g, e.x, e.y, 74, .58);
    drawBossAura(g, e, t);
    g.save();
    g.translate(e.x, e.y);
    if (e.state === 'dead') {
      var c = easeOut(clamp((e.stateTime - .06) / .52, 0, 1));
      var fade = clamp(1 - (e.stateTime - 1.02) / .54, 0, 1);
      g.globalAlpha *= fade;
      g.translate(-8, 3);
      g.rotate(-c * 1.18);
    } else {
      /* PERF-02：命中闪白不再用逐帧 ctx.filter，改为绘制后的缓存高光叠加（见 Z.Flash）。 */
      if (e.invuln > 0 && (e.state === 'roar' || e.state === 'intro')) {
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255, 204, 125, ' + (.24 + .2 * Math.sin(t * 12)) + ')'; g.lineWidth = 3;
        g.beginPath(); g.arc(0, -108, 103 + 5 * Math.sin(t * 8), 0, TAU); g.stroke(); g.restore();
      }
    }
    g.scale(e.face, 1);
    drawBossLocal(g, e, t);
    g.restore();
    Z.Flash.hit(g, e);
  };

  /* 预警几何统一画在这里，Boss 的大型预警也由本文件负责 */
  A.drawBossTelegraph = function (g, e, t) {
    if (e.state === 'dead') return;
    var pal = palette(e.phase);
    var prog = 0, wind = 1;
    if (e.state === 'swipeWind') {
      wind = e.phase === 1 ? .52 : e.phase === 2 ? .44 : .36;
      prog = clamp(e.stateTime / wind, 0, 1);
      drawWedge(g, e, 210, 100, .77, prog, pal.flame2, .32, e.y - 104, t);
    } else if (e.state === 'comboWind') {
      prog = clamp(e.stateTime / .28, 0, 1);
      drawWedge(g, e, 194, 98, .74, prog, pal.flame, .31, e.y - 104, t);
    } else if (e.state === 'slamCrouch') {
      prog = clamp(e.stateTime / .28, 0, 1);
      var tx = clamp(e.game.player.x + clamp(e.game.player.vx * .22, -90, 90), 210, 1070);
      drawDangerCircle(g, tx, 230, prog, pal.flame2, t, true);
    } else if (e.state === 'slamAir') {
      drawDangerCircle(g, e.targetX, 230, .95, pal.flame, t, true);
    } else if (e.state === 'orbsWind') {
      prog = clamp(e.stateTime / .62, 0, 1);
      drawOrbRays(g, e, pal, prog, t);
    }
  };

  function drawWedge(g, e, radius, halfAngle, tilt, prog, color, maxAlpha, cy, t) {
    var alpha = .04 + prog * maxAlpha;
    var pulse = prog > .78 ? .55 + .45 * Math.sin(t * 38) : 1;
    g.save();
    g.translate(e.x + e.face * 18, cy);
    g.scale(e.face, 1);
    g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(0, 0, 10, 0, 0, radius);
    gr.addColorStop(0, 'rgba(255, 120, 75, ' + (alpha * .15) + ')'); gr.addColorStop(.72, 'rgba(255, 117, 75, ' + alpha + ')'); gr.addColorStop(1, 'rgba(255, 160, 95, ' + (alpha * 1.2 * pulse) + ')');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, radius, -halfAngle - tilt, halfAngle - tilt); g.closePath(); g.fill();
    g.globalAlpha = .45 + .35 * prog;
    g.strokeStyle = color; g.lineWidth = 2.5; g.setLineDash([12, 10]); g.lineDashOffset = -t * 46;
    g.beginPath(); g.arc(0, 0, radius, -halfAngle - tilt, halfAngle - tilt); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255, 225, 171, ' + (.25 + .35 * prog) + ')'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(-halfAngle - tilt) * radius, Math.sin(-halfAngle - tilt) * radius); g.moveTo(0, 0); g.lineTo(Math.cos(halfAngle - tilt) * radius, Math.sin(halfAngle - tilt) * radius); g.stroke();
    g.restore();
  }

  function drawDangerCircle(g, x, radius, prog, color, t, strong) {
    g.save(); g.translate(x, Z.GROUND + 4);
    g.scale(1, .285);
    var alpha = .07 + prog * (strong ? .22 : .15);
    var pulse = prog > .7 ? .6 + .4 * Math.sin(t * 28) : 1;
    g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(0, 0, radius * .15, 0, 0, radius);
    gr.addColorStop(0, 'rgba(255, 124, 77, ' + (alpha * .25) + ')'); gr.addColorStop(.7, 'rgba(255, 131, 77, ' + alpha + ')'); gr.addColorStop(1, 'rgba(255, 200, 122, ' + (alpha * 1.2 * pulse) + ')');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, radius, 0, TAU); g.fill();
    g.globalAlpha = .55 + .3 * prog;
    g.strokeStyle = color; g.lineWidth = 9; g.setLineDash([26, 18]); g.lineDashOffset = -t * 44;
    g.beginPath(); g.arc(0, 0, radius, 0, TAU); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255, 240, 203, ' + (.25 + .35 * prog) + ')'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, radius * (.25 + .70 * prog), 0, TAU); g.stroke();
    g.rotate(t * .7);
    g.strokeStyle = 'rgba(255, 220, 154, .5)'; g.lineWidth = 4;
    for (var k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(radius * .84, 0); g.lineTo(radius * .94, 0); g.stroke(); g.beginPath(); g.moveTo(radius * .89, -radius * .025); g.lineTo(radius * .89, radius * .025); g.stroke(); }
    g.restore();
  }

  function drawOrbRays(g, e, pal, prog, t) {
    var p = e.game.player;
    var ox = e.x + e.face * 38, oy = e.y - 148 - 30;
    /* 手掌抬到约 root y-152 处；从它发放射线 */
    var tx = p.x, ty = p.y - p.h * .55;
    var base = Math.atan2(ty - oy, tx - ox);
    var count = e.phase >= 3 ? 5 : 3, step = e.phase >= 3 ? .185 : .22;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < count; i++) {
      var a = base + (i - (count - 1) / 2) * step;
      var alpha = .12 + prog * .42;
      g.strokeStyle = 'rgba(255, 139, 86, ' + alpha + ')'; g.lineWidth = 2.2; g.setLineDash([9, 9]); g.lineDashOffset = -t * 35;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(a) * 900, oy + Math.sin(a) * 900); g.stroke();
    }
    g.setLineDash([]);
    g.strokeStyle = 'rgba(255, 219, 154, .42)'; g.lineWidth = 1.4;
    g.beginPath(); g.arc(ox, oy, 26 + 26 * prog, 0, TAU); g.stroke();
    g.restore();
  }

  A.bossPose = bossPose;
  A.bossPalette = palette;
  /* DATA-03 过渡：注册现有赤魇绘制函数，供内容校验 artId 引用；后续 Boss 基类拆分沿用。 */
  if (typeof Z.registerBossArt === 'function') {
    Z.registerBossArt('chiyan', { draw: drawBossLocal, telegraph: A.drawBossTelegraph, aura: drawBossAura });
  }
})();
