/* 造梦西游 V0.2 — 赤尾妖卒、赤羽妖、青藤力士的手绘风动态美术 */
(function () {
  'use strict';
  var Z = window.ZMXY;
  var A = Z.Actors;
  var H = A._helpers;
  var ellipse = H.ellipse, circle = H.circle, poly = H.poly, path = H.path, rr = H.rr, shadow = H.shadow, arcSlash = H.arcSlash;
  var lerp = H.lerp, clamp = H.clamp, easeOut = H.easeOut, easeInOut = H.easeInOut;
  var TAU = Math.PI * 2;

  function feather(g, bx, by, tx, ty, w, fill, stroke, lw) {
    var dx = tx - bx, dy = ty - by;
    var len = Math.max(1, Math.hypot(dx, dy));
    var nx = -dy / len * w, ny = dx / len * w;
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + dx * .45 + nx, by + dy * .45 + ny, tx, ty);
    g.quadraticCurveTo(bx + dx * .50 - nx * .7, by + dy * .50 - ny * .7, bx, by);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
  }

  function unrotate(px, py, cx, cy, angle) {
    var dx = px - cx, dy = py - cy, c = Math.cos(angle), s = Math.sin(angle);
    return [cx + dx * c + dy * s, cy - dx * s + dy * c];
  }

  function thickLimb(g, pts, outerW, outerColor, innerW, innerColor, bend) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = outerColor; g.lineWidth = outerW;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo((pts[0][0] + pts[1][0]) * .5 + bend, (pts[0][1] + pts[1][1]) * .5, pts[1][0], pts[1][1]); g.stroke();
    g.strokeStyle = innerColor; g.lineWidth = innerW;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo((pts[0][0] + pts[1][0]) * .5 + bend, (pts[0][1] + pts[1][1]) * .5, pts[1][0], pts[1][1]); g.stroke();
    g.restore();
  }

  function enemyBegin(g, e) {
    g.save();
    g.translate(e.x, e.y);
    /* PERF-02：命中闪白不再用逐帧 ctx.filter，改为绘制后的缓存高光叠加（见 Z.Flash）。 */
    if (e.state === 'dead') {
      var c = easeOut(clamp((e.stateTime - .05) / .3, 0, 1));
      var fade = clamp(1 - (e.stateTime - e.deathDuration * .55) / (e.deathDuration * .45), 0, 1);
      g.globalAlpha *= fade;
      g.translate(e.face > 0 ? -4 : 4, 1);
      g.rotate(-c * 1.26);
    }
    g.scale(e.face, 1);
  }

  function enemyEnd(g, e) { g.restore(); drawEnemyBar(g, e); }

  function drawEnemyBar(g, e) {
    if (e.boss || e.state === 'dead') return;
    if (e.elite) {
      var top = e.y - e.h - 29;
      g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = '700 13px ' + Z.FONT_SERIF;
      g.fillStyle = '#ffe2b1';
      g.fillText('◆ ' + e.name + ' · 精英', e.x, top - 7);
      Z.bar(g, e.x - 52, top, 104, 10, e.hp / e.maxHp, '#d45e51', 'rgba(8,12,20,.82)');
      Z.bar(g, e.x - 52, top + 12, 104, 4.5, e.poise / e.poiseMax, e.poise >= e.poiseMax * .8 ? '#ffe08f' : '#cfba8c', 'rgba(8,12,20,.7)');
      g.font = '500 10px ' + Z.FONT_UI; g.textAlign = 'right'; g.fillStyle = 'rgba(255,236,203,.68)';
      g.fillText('破势 ' + Math.floor(e.poise) + '/' + e.poiseMax, e.x + 52, top + 28);
      g.restore();
    } else if (e.hp < e.maxHp || e.state === 'windup' || e.state === 'attack') {
      Z.bar(g, e.x - 28, e.y - e.h - 19, 56, 6, e.hp / e.maxHp, '#cf5d52', 'rgba(8,12,20,.76)');
    }
  }

  /* ============ 赤尾妖卒 ============ */
  function scoutPose(e, t) {
    var s = e.state, st = e.stateTime;
    var p = {
      hop: 0, lean: .05 + Math.sin(t * 2.1 + e.seed) * .02,
      frontFootX: 10, frontFootY: 0, backFootX: -10, backFootY: 0,
      bladeAngle: -1.02, bladeGrip: [22, -39], headDx: 0, headDy: Math.sin(t * 3 + e.seed) * 1.2,
      armBend: 8, tailWave: Math.sin(t * 3 + e.seed) * 4
    };
    if (s === 'chase') {
      var ph = t * 10.5 + e.seed, sn = Math.sin(ph);
      p.lean = .17; p.hop = -Math.abs(sn) * 1.8;
      p.frontFootX = 9 + 7 * sn; p.backFootX = -9 - 7 * sn;
      p.frontFootY = -Math.max(0, Math.cos(ph)) * 4.5;
      p.bladeAngle = -2.6 + .1 * sn; p.bladeGrip = [1, -42 + 2 * sn]; p.armBend = 12;
      p.tailWave = 10 + sn * 5; p.headDy = 0;
    } else if (s === 'windup') {
      var u = easeOut(clamp(st / .42, 0, 1));
      p.lean = lerp(.06, -.19, u); p.hop = -4 * u;
      p.bladeAngle = lerp(-1.02, -2.28, u); p.bladeGrip = [lerp(22, 4, u), lerp(-39, -80, u)];
      p.frontFootX = 15; p.backFootX = -14; p.headDy = -1.5 * u; p.armBend = 4 * u;
    } else if (s === 'attack') {
      var w = easeOut(clamp(st / .22, 0, 1));
      p.lean = lerp(-.19, .37, w); p.hop = -3 * (1 - w);
      p.bladeAngle = lerp(-2.28, .58, w); p.bladeGrip = [lerp(4, 37, w), lerp(-80, -46, w)];
      p.frontFootX = 20; p.backFootX = -15; p.armBend = 2; p.headDy = 1;
    } else if (s === 'recover') {
      var r = easeOut(clamp(st / .44, 0, 1));
      p.lean = lerp(.25, .06, r);
      p.bladeAngle = lerp(.58, -1.02, r); p.bladeGrip = [lerp(37, 22, r), lerp(-46, -39, r)];
      p.frontFootX = lerp(18, 10, r); p.backFootX = lerp(-13, -10, r);
    } else if (s === 'hurt') {
      var h = clamp(st / .3, 0, 1);
      p.lean = lerp(-.38, -.22, h); p.hop = -4 * (1 - h);
      p.bladeAngle = -.86; p.bladeGrip = [29, -35]; p.frontFootX = 17; p.frontFootY = -6; p.backFootX = -16; p.headDy = 3;
    } else if (s === 'dead') {
      p.lean = -.35; p.hop = -2; p.bladeAngle = -.5; p.bladeGrip = [27, -27]; p.headDy = 3;
    }
    return p;
  }

  function drawScoutMask(g) {
    g.save();
    /* 兜帽与角 */
    path(g, '#252530', '#12121a', 3, function (c) {
      c.moveTo(-19, 2); c.quadraticCurveTo(-25, -21, -4, -24); c.quadraticCurveTo(15, -27, 23, -11);
      c.quadraticCurveTo(30, 6, 19, 17); c.quadraticCurveTo(0, 28, -16, 15); c.closePath();
    });
    path(g, '#d9c9ad', '#1a171e', 2.5, function (c) {
      c.moveTo(-8, -9); c.quadraticCurveTo(-12, -28, -21, -35); c.quadraticCurveTo(-11, -30, -2, -19); c.closePath();
    });
    path(g, '#d9c9ad', '#1a171e', 2.5, function (c) {
      c.moveTo(7, -16); c.quadraticCurveTo(11, -32, 24, -37); c.quadraticCurveTo(18, -26, 16, -14); c.closePath();
    });
    /* 狐面 */
    path(g, '#e6d7bc', '#1b171c', 2.8, function (c) {
      c.moveTo(-10, -5); c.quadraticCurveTo(-4, -19, 10, -17); c.quadraticCurveTo(24, -13, 27, 0);
      c.quadraticCurveTo(28, 10, 14, 14); c.quadraticCurveTo(-2, 17, -10, 5); c.closePath();
    });
    ellipse(g, 14, 7, 11, 9, '#f4e6ce', null, 0, .05);
    /* 面纹 */
    g.strokeStyle = '#a94235'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-3, -9); g.quadraticCurveTo(6, -5, 17, -8); g.stroke();
    g.strokeStyle = 'rgba(63, 45, 38, .6)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(5, 1); g.lineTo(11, 10); g.lineTo(8, 12); g.moveTo(-4, 2); g.lineTo(-2, 9); g.stroke();
    /* 眼 */
    for (var k = 0; k < 2; k++) {
      var ex = k === 0 ? 1 : 14, ey = k === 0 ? -4 : -3;
      path(g, '#231b20', null, 0, function (c) {
        c.moveTo(ex - 5, ey + 1); c.quadraticCurveTo(ex, ey - 5, ex + 6, ey); c.quadraticCurveTo(ex, ey + 2, ex - 5, ey + 1); c.closePath();
      });
      circle(g, ex + 1, ey - 1, 2.1, '#ffb556', null, 0);
      circle(g, ex + 1.4, ey - 1, .8, '#2a1713', null, 0);
    }
    circle(g, 25, 4, 2, '#352228', null, 0);
    g.strokeStyle = '#342427'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(16, 11); g.quadraticCurveTo(19, 13, 22, 11); g.stroke();
    g.fillStyle = '#f1e2c8'; g.beginPath(); g.moveTo(12, 12); g.lineTo(15, 18); g.lineTo(17, 12); g.closePath(); g.fill();
    /* 破面裂纹 */
    g.strokeStyle = 'rgba(55, 39, 35, .55)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(21, -10); g.lineTo(18, -4); g.lineTo(22, 0); g.stroke();
    g.restore();
  }

  function drawScoutLocal(g, e) {
    var t = e.game.worldTime; /* 用世界时间，暂停时姿态仍随之冻结 */
    var p = scoutPose(e, t);
    /* 赤尾 */
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#19131b'; g.lineWidth = 15;
    g.beginPath(); g.moveTo(-9, -30); g.bezierCurveTo(-31, -26, -42, -39 - p.tailWave, -49, -60 - p.tailWave); g.stroke();
    g.strokeStyle = '#a23f33'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(-9, -30); g.bezierCurveTo(-31, -26, -42, -39 - p.tailWave, -49, -60 - p.tailWave); g.stroke();
    g.strokeStyle = '#ee8c5e'; g.lineWidth = 4.5;
    g.beginPath(); g.moveTo(-40, -47 - p.tailWave); g.quadraticCurveTo(-48, -57 - p.tailWave, -49, -64 - p.tailWave); g.stroke();
    g.restore();

    /* 腿 */
    g.save(); g.lineCap = 'round';
    thickLimb(g, [[-6, -25], [p.backFootX, p.backFootY - 4]], 12.5, '#17141c', 8.5, '#2d2b32', -4);
    thickLimb(g, [[5, -25], [p.frontFootX, p.frontFootY - 4]], 13.5, '#17141c', 9.5, '#3b3536', 5);
    ellipse(g, p.backFootX + 3, p.backFootY - 3, 10, 5.2, '#a87b4e', '#17141c', 2.2, .05);
    ellipse(g, p.frontFootX + 3, p.frontFootY - 3, 11, 5.6, '#c08f56', '#17141c', 2.2, .05);
    g.restore();

    g.translate(0, p.hop);
    g.save(); g.translate(0, -28); g.rotate(p.lean); g.translate(0, 28);
    var bg = unrotate(p.bladeGrip[0], p.bladeGrip[1], 0, -28, p.lean);
    var hx = 8 + p.headDx, hy = -77 + p.headDy;
    /* 背后短刃（在身体后侧） */
    g.save(); g.translate(bg[0], bg[1]); g.rotate(p.bladeAngle);
    var bladeGrad = g.createLinearGradient(4, -12, 65, 12);
    bladeGrad.addColorStop(0, '#e2d9c7'); bladeGrad.addColorStop(.55, '#bfc2bf'); bladeGrad.addColorStop(1, '#73767d');
    path(g, bladeGrad, '#17151c', 2.8, function (c) {
      c.moveTo(7, -6); c.lineTo(26, -10); c.quadraticCurveTo(48, -17, 67, 4); c.quadraticCurveTo(44, 5, 27, 12); c.lineTo(7, 7); c.closePath();
    });
    g.strokeStyle = 'rgba(71, 71, 80, .62)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(15, 0); g.quadraticCurveTo(36, -3, 55, 2); g.stroke();
    g.strokeStyle = 'rgba(255, 252, 232, .6)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(11, -5); g.lineTo(27, -8); g.lineTo(45, -10); g.stroke();
    path(g, '#bf864a', '#17151c', 2.4, function (c) { c.moveTo(-14, -4); c.lineTo(8, -4); c.lineTo(8, 4); c.lineTo(-14, 4); c.closePath(); });
    path(g, '#d8a45c', '#17151c', 2.2, function (c) { c.moveTo(4, -11); c.lineTo(12, -10); c.lineTo(13, 10); c.lineTo(4, 11); c.closePath(); });
    g.strokeStyle = '#7f302d'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-10, -4); g.lineTo(-10, 4); g.moveTo(-5, -4); g.lineTo(-5, 4); g.stroke();
    g.restore();

    /* 破斗篷身体 */
    var cloak = g.createLinearGradient(-15, -64, 16, -17);
    cloak.addColorStop(0, '#475a50'); cloak.addColorStop(.55, '#2b3c3b'); cloak.addColorStop(1, '#1b2730');
    path(g, cloak, '#14131b', 3.2, function (c) {
      c.moveTo(-15, -60); c.quadraticCurveTo(-23, -43, -16, -27); c.lineTo(-5, -17); c.lineTo(2, -28);
      c.lineTo(12, -16); c.lineTo(21, -29); c.quadraticCurveTo(23, -46, 15, -61); c.quadraticCurveTo(0, -71, -15, -60); c.closePath();
    });
    /* 衣褶与暖色肩披 */
    g.strokeStyle = 'rgba(9, 17, 23, .46)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-5, -55); g.quadraticCurveTo(-11, -42, -5, -25); g.moveTo(8, -55); g.quadraticCurveTo(14, -42, 10, -27); g.stroke();
    path(g, '#9f3b33', '#1b141b', 2.2, function (c) { c.moveTo(-17, -59); c.quadraticCurveTo(0, -69, 18, -58); c.lineTo(14, -44); c.lineTo(5, -51); c.lineTo(-2, -42); c.lineTo(-10, -50); c.lineTo(-17, -44); c.closePath(); });
    g.fillStyle = '#d6b271'; Z.roundRect(g, -15, -35, 34, 6.5, 3); g.fill();
    g.fillStyle = '#231d22'; Z.roundRect(g, -16, -36.5, 36, 2.6, 1); g.fill(); Z.roundRect(g, -16, -29, 36, 2.6, 1); g.fill();
    circle(g, 2, -32, 4, '#e1b66e', '#251b1b', 1.5);
    ellipse(g, 2.5, -32, 3.2, 3.5, '#6d4a35', null, 0, 0);
    /* 挂在腰间的小妖铃 */
    g.strokeStyle = '#bc965f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10, -27); g.lineTo(-12, -18); g.stroke();
    circle(g, -12, -14.5, 4, '#d3a658', '#241a1b', 1.4);
    /* 头 */
    g.save(); g.translate(hx, hy); drawScoutMask(g); g.restore();
    /* 持刃手臂 */
    thickLimb(g, [[12, -56], bg], 14.5, '#14131b', 9.8, '#743b36', p.armBend);
    g.save(); g.translate(bg[0], bg[1]); g.rotate(p.bladeAngle + 1.57);
    g.fillStyle = '#caa164'; Z.roundRect(g, -5, -8, 10, 14, 3); g.fill(); g.strokeStyle = '#19151b'; g.lineWidth = 1.8; g.stroke();
    g.restore();
    circle(g, bg[0], bg[1], 5.6, '#d7b08a', '#17141c', 1.8);
    /* 头部再盖一层兜帽边 */
    g.strokeStyle = 'rgba(211, 169, 112, .55)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(hx - 15, hy + 9); g.quadraticCurveTo(hx - 3, hy + 22, hx + 12, hy + 16); g.stroke();
    g.restore();
  }

  function drawScoutSlash(g, e) {
    var t = e.game.worldTime;
    if (e.state === 'attack') {
      var p = scoutPose(e, t);
      var a = p.bladeGrip[0];
      g.save(); g.translate(0, -28); g.rotate(p.lean); g.translate(0, 28);
      var u = easeOut(clamp(e.stateTime / .2, 0, 1));
      var fade = clamp(1 - Math.max(0, e.stateTime - .16) / .1, 0, 1);
      arcSlash(g, 12, -57, 96, -2.1, lerp(-2.1, .6, u), 17, '#ff9560', fade * .82, '#ffe3b5');
      g.restore();
    }
  }

  /* ============ 赤羽妖 ============ */
  function archerPose(e, t) {
    var s = e.state, st = e.stateTime;
    var p = { hand: [28, -59 + Math.sin(t * 2.8 + e.seed) * 2], wing: .17, lean: .02, orb: .16 + .06 * Math.sin(t * 4), headDy: 0, tailWave: Math.sin(t * 2 + e.seed) * 4 };
    if (s === 'chase') { p.hand = [28, -57 + 3 * Math.sin(t * 4 + e.seed)]; p.wing = .16 + .1 * Math.sin(t * 4 + e.seed); }
    else if (s === 'windup') {
      var u = easeOut(clamp(st / .55, 0, 1));
      p.hand = [lerp(28, 35, u), lerp(-58, -96, u)]; p.orb = lerp(.2, 1, u);
      p.wing = lerp(.17, .76, u); p.lean = lerp(.02, -.09, u); p.headDy = -1.5 * u;
    } else if (s === 'recover') {
      var r = easeInOut(clamp(st / .48, 0, 1));
      p.hand = [lerp(35, 25, r), lerp(-96, -55, r)]; p.orb = lerp(.72, 0, r);
      p.wing = lerp(.76, .2, r); p.lean = lerp(.13, .02, r);
    } else if (s === 'hurt') {
      p.hand = [11, -52]; p.wing = .04; p.orb = 0; p.lean = -.28; p.headDy = 2.5; p.tailWave = 14;
    } else if (s === 'dead') {
      p.hand = [13, -48]; p.wing = 0; p.orb = 0; p.lean = -.34; p.headDy = 3; p.tailWave = 12;
    }
    return p;
  }

  function drawArcherLocal(g, e) {
    var t = e.game.worldTime;
    var p = archerPose(e, t);
    /* 长尾羽 */
    g.save();
    for (var f = 0; f < 3; f++) {
      var sway = Math.sin(t * 3.2 + f * 1.1 + e.seed) * (6 + f * 2);
      feather(g, -8, -44, -54 - f * 7, -31 + f * 11 + sway - p.tailWave, 7.2, f === 0 ? '#692d3b' : f === 1 ? '#813640' : '#502837', '#15131c', 2.6);
      g.strokeStyle = 'rgba(244, 143, 100, .5)'; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(-18, -41 + f * 3); g.quadraticCurveTo(-34, -38 + f * 6 + sway, -49 - f * 5, -33 + f * 10 + sway - p.tailWave); g.stroke();
    }
    g.restore();
    /* 收拢的尾爪 */
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#1a151c'; g.lineWidth = 7.5;
    g.beginPath(); g.moveTo(-4, -30); g.quadraticCurveTo(-6, -21, -3, -16); g.moveTo(8, -30); g.quadraticCurveTo(10, -22, 10, -16); g.stroke();
    g.strokeStyle = '#bf995e'; g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(-4, -30); g.quadraticCurveTo(-6, -21, -3, -16); g.moveTo(8, -30); g.quadraticCurveTo(10, -22, 10, -16); g.stroke();
    g.lineWidth = 2.6; g.beginPath(); g.moveTo(-3, -16); g.lineTo(-8, -12); g.moveTo(-3, -16); g.lineTo(2, -12); g.moveTo(10, -16); g.lineTo(6, -11); g.moveTo(10, -16); g.lineTo(15, -12); g.stroke();
    g.restore();

    /* 上半身轻微前倾 */
    g.save(); g.translate(0, -32); g.rotate(p.lean); g.translate(0, 32);
    /* 后翼 */
    var wf = p.wing;
    feather(g, 1, -63, -22 - wf * 14, -83 - wf * 20, 10, '#3f2636', '#15131c', 2.6);
    feather(g, -1, -57, -35 - wf * 10, -57 - wf * 4, 9.5, '#4c2a39', '#15131c', 2.6);
    feather(g, 0, -50, -27 - wf * 5, -32 + wf * 3, 8.2, '#402738', '#15131c', 2.4);
    /* 鸦羽斗篷 */
    var cloak = g.createLinearGradient(-12, -78, 18, -29);
    cloak.addColorStop(0, '#5d2c3c'); cloak.addColorStop(.6, '#3b2434'); cloak.addColorStop(1, '#231b2a');
    path(g, cloak, '#14131b', 3, function (c) {
      c.moveTo(-13, -72); c.quadraticCurveTo(-23, -59, -14, -40); c.lineTo(-6, -27); c.lineTo(2, -35);
      c.lineTo(9, -26); c.lineTo(17, -41); c.quadraticCurveTo(22, -58, 15, -73); c.quadraticCurveTo(0, -82, -13, -72); c.closePath();
    });
    g.strokeStyle = 'rgba(226, 132, 103, .3)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-10, -66); g.quadraticCurveTo(-15, -53, -8, -38); g.moveTo(8, -67); g.quadraticCurveTo(13, -55, 10, -41); g.moveTo(0, -70); g.lineTo(0, -38); g.stroke();
    /* 金边披肩与符带 */
    path(g, '#a78654', '#17131c', 2, function (c) { c.moveTo(-14, -72); c.quadraticCurveTo(-1, -80, 15, -72); c.lineTo(12, -63); c.quadraticCurveTo(0, -70, -11, -63); c.closePath(); });
    g.fillStyle = '#c64739'; Z.roundRect(g, -6, -68, 10, 21, 2); g.fill();
    g.fillStyle = 'rgba(255, 222, 163, .75)'; g.fillRect(-2, -64, 1.5, 13);
    g.strokeStyle = 'rgba(255, 221, 160, .55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7, -68); g.lineTo(5, -68); g.moveTo(-7, -47); g.lineTo(5, -47); g.stroke();
    /* 尾羽小铃 */
    g.strokeStyle = '#c59d65'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(11, -46); g.lineTo(13, -33); g.stroke();
    circle(g, 13, -29, 4.4, '#d5ae6a', '#20171b', 1.5);
    /* 头部：兜帽、长喙白面、金瞳、红翎 */
    g.save(); g.translate(8, -84 + p.headDy); g.rotate(-.06);
    ellipse(g, 0, 0, 18, 17, '#2c2634', '#13121b', 2.8, 0);
    feather(g, 3, -12, 2, -41, 5.5, '#7d3039', '#14131b', 2.4);
    feather(g, 9, -10, 20, -34, 4.5, '#a13e3a', '#14131b', 2.2);
    feather(g, -3, -10, -12, -31, 4, '#532838', '#14131b', 2.2);
    g.strokeStyle = '#d6ad69'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(1, -13); g.lineTo(1, -23); g.stroke();
    path(g, '#e8d9bd', '#17141b', 2.5, function (c) {
      c.moveTo(-10, -5); c.quadraticCurveTo(-5, -17, 8, -14); c.quadraticCurveTo(18, -10, 21, -4); c.lineTo(40, 2);
      c.lineTo(21, 6); c.quadraticCurveTo(13, 15, 0, 10); c.quadraticCurveTo(-10, 5, -10, -5); c.closePath();
    });
    path(g, '#d5ad72', '#17141b', 2.3, function (c) { c.moveTo(19, -4); c.lineTo(41, 2); c.lineTo(20, 6); c.closePath(); });
    g.strokeStyle = 'rgba(111, 73, 46, .68)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(23, 1); g.lineTo(36, 2); g.stroke();
    g.strokeStyle = '#a53f33'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-6, -7); g.quadraticCurveTo(4, -4, 15, -7); g.stroke();
    g.fillStyle = '#23191d'; g.beginPath(); g.moveTo(-5, -1); g.quadraticCurveTo(1, -7, 8, -3); g.quadraticCurveTo(2, 1, -5, -1); g.closePath(); g.fill();
    circle(g, 2, -2.6, 2.5, '#ffc45c', null, 0); circle(g, 2.4, -2.6, 1, '#2a1713', null, 0);
    circle(g, 18, -8, 3.2, '#b44736', '#24161b', 1.3);
    ellipse(g, 2, 8, 8, 4.5, 'rgba(14, 14, 25, .3)', null, 0, 0);
    g.restore();
    /* 发光的鸦羽杖手 */
    g.save(); g.translate(p.hand[0], p.hand[1]);
    var glowA = .25 + p.orb * .7;
    g.globalCompositeOperation = 'lighter';
    var gl = g.createRadialGradient(0, 0, 1, 0, 0, 28 + 24 * p.orb);
    gl.addColorStop(0, 'rgba(255, 225, 165, ' + clamp(glowA + .2, 0, 1) + ')'); gl.addColorStop(.42, 'rgba(255, 132, 77, ' + glowA * .58 + ')'); gl.addColorStop(1, 'rgba(255, 90, 60, 0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 28 + 24 * p.orb, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    if (p.orb > .06) { circle(g, 0, 0, 4.5 + p.orb * 4, '#ffd78e', '#b14534', 1.8); circle(g, -.8, -1, 2 + p.orb * 2, '#fff5d9', null, 0); }
    for (var w = 0; w < 4; w++) {
      var ang = -1.5 + w * .55 - wf * .55;
      var fx = Math.cos(ang) * 30, fy = Math.sin(ang) * 30;
      feather(g, 8, 5, 8 + fx, 5 + fy, 5.2, w % 2 === 0 ? '#76303c' : '#953a3d', '#16131b', 2.1);
    }
    g.restore();
    /* 持杖臂/袖 */
    thickLimb(g, [[7, -63], [lerp(16, p.hand[0] - 8, .75), lerp(-65, p.hand[1], .75)]], 13, '#15131c', 8.4, '#5d2c3c', -5);
    g.restore();

    /* 蓄力法阵，在身体前面 */
    if (e.state === 'windup') {
      var wu = clamp(e.stateTime / .55, 0, 1);
      g.save(); g.translate(p.hand[0], p.hand[1]); g.rotate(t * 2.1);
      g.strokeStyle = 'rgba(255, 195, 124, ' + (.25 + .5 * wu) + ')'; g.lineWidth = 1.6; g.setLineDash([4, 6]);
      g.beginPath(); g.arc(0, 0, 21 + 9 * wu, 0, TAU); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(255, 226, 170, ' + (.3 + .5 * wu) + ')';
      for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 15 + 6 * wu); g.lineTo(0, 24 + 9 * wu); g.stroke(); g.rotate(Math.PI / 2); }
      g.restore();
    }
    /* 释放时的一道尾羽火光 */
    if (e.state === 'recover' && e.stateTime < .2) {
      var q = 1 - e.stateTime / .2;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = q * .6;
      var rg = g.createLinearGradient(28, -78, 92, -78); rg.addColorStop(0, 'rgba(255, 205, 136, .9)'); rg.addColorStop(1, 'rgba(255, 90, 60, 0)');
      g.fillStyle = rg; g.beginPath(); g.moveTo(28, -80); g.lineTo(102, -70); g.lineTo(28, -64); g.closePath(); g.fill();
      g.restore();
    }
  }

  /* ============ 青藤力士 ============ */
  function brutePose(e, t) {
    var s = e.state, st = e.stateTime, seed = e.seed;
    var p = { lean: Math.sin(t * 1.8 + seed) * .025, headTilt: 0, headDy: Math.sin(t * 2 + seed) * 1.5, frontFist: [48, -53 + Math.sin(t * 2 + seed) * 2], backFist: [-50, -58 + Math.sin(t * 2 + seed + 1) * 2], frontFootX: 26, frontFootY: 0, backFootX: -26, backFootY: 0, eye: .7, armFrontBend: 18, armBackBend: -18 };
    if (s === 'chase') {
      var ch = t * 5.2 + seed, sn = Math.sin(ch), cs = Math.cos(ch);
      p.frontFootX = 26 + 8 * sn; p.backFootX = -26 - 8 * sn; p.frontFootY = -Math.max(0, cs) * 5;
      p.frontFist[0] += 5 * sn; p.backFist[0] -= 5 * sn; p.frontFist[1] -= Math.abs(sn) * 3; p.lean = .06; p.headDy = 0;
    } else if (s === 'windup') {
      var u = easeOut(clamp(st / .74, 0, 1));
      p.lean = lerp(.04, -.14, u); p.frontFist = [lerp(48, 22, u), lerp(-53, -146, u)]; p.backFist = [lerp(-50, -25, u), lerp(-58, -139, u)];
      p.frontFootX = 30; p.backFootX = -30; p.headTilt = -.09 * u; p.eye = lerp(.7, 1, u); p.armFrontBend = lerp(18, 10, u); p.armBackBend = lerp(-18, -10, u);
    } else if (s === 'attack') {
      var w = easeOut(clamp(st / .3, 0, 1));
      p.lean = lerp(-.14, .29, w); p.frontFist = [lerp(22, 57, w), lerp(-146, -9, w)]; p.backFist = [lerp(-25, 14, w), lerp(-139, -6, w)];
      p.frontFootX = 33; p.backFootX = -33; p.headTilt = .12 * w; p.eye = 1; p.armFrontBend = 4; p.armBackBend = -4;
    } else if (s === 'recover') {
      var r = easeInOut(clamp(st / .66, 0, 1));
      p.lean = lerp(.29, 0, r); p.frontFist = [lerp(57, 48, r), lerp(-9, -53, r)]; p.backFist = [lerp(14, -50, r), lerp(-6, -58, r)];
      p.frontFootX = lerp(33, 26, r); p.backFootX = lerp(-33, -26, r); p.headTilt = lerp(.12, 0, r); p.eye = lerp(1, .7, r);
    } else if (s === 'stagger') {
      var g2 = easeOut(clamp(st / .25, 0, 1));
      p.lean = .25 * g2; p.frontFist = [lerp(48, 46, g2), lerp(-53, -3, g2)]; p.backFist = [lerp(-50, -30, g2), lerp(-58, -39, g2)];
      p.headTilt = .28 * g2; p.headDy = 6 * g2; p.eye = .22; p.frontFootX = 31; p.backFootX = -32;
    } else if (s === 'dead') {
      p.lean = .32; p.frontFist = [50, -2]; p.backFist = [-38, -8]; p.headTilt = .28; p.headDy = 6; p.eye = 0; p.frontFootX = 32; p.backFootX = -34;
    }
    return p;
  }

  function drawBruteArm(g, shoulder, fist, bend, far, eyeColor) {
    var sx = shoulder[0], sy = shoulder[1], hx = fist[0], hy = fist[1];
    var dx = hx - sx, dy = hy - sy;
    var len = Math.max(1, Math.hypot(dx, dy));
    var nx = -dy / len, ny = dx / len;
    var mx = (sx + hx) * .5 + nx * bend, my = (sy + hy) * .5 + ny * bend;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#14141d'; g.lineWidth = 38;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    g.strokeStyle = far ? '#34433e' : '#4f6052'; g.lineWidth = 29;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    g.strokeStyle = 'rgba(166, 188, 137, .42)'; g.lineWidth = 4.5;
    g.beginPath(); g.moveTo(lerp(sx, mx, .52), lerp(sy, my, .52)); g.quadraticCurveTo(mx, my, lerp(mx, hx, .68), lerp(my, hy, .68)); g.stroke();
    /* 缠臂青藤 */
    g.strokeStyle = far ? '#506b52' : '#6e8a5d'; g.lineWidth = 4.6;
    g.beginPath(); g.moveTo(lerp(sx, mx, .35), lerp(sy, my, .35)); g.quadraticCurveTo(mx + nx * 10, my + ny * 10, lerp(mx, hx, .4), lerp(my, hy, .4)); g.stroke();
    /* 拳 */
    g.translate(hx, hy);
    var fb = far ? '#3d4f47' : '#56665a';
    g.fillStyle = fb; g.strokeStyle = '#13141c'; g.lineWidth = 3.6;
    g.beginPath(); g.ellipse(0, 0, 25, 22, .08, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(163, 187, 137, .34)'; g.beginPath(); g.ellipse(-5, -8, 13, 7, -.15, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(21, 27, 27, .55)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-12, 2); g.lineTo(-2, 8); g.lineTo(2, 2); g.lineTo(11, 7); g.stroke();
    ellipse(g, -12, -16, 11, 4.5, '#718b5e', null, 0, -.25);
    ellipse(g, 7, -18, 8, 3.2, '#8ca672', null, 0, .15);
    circle(g, 11, -7, 3.5, '#ffd37e', 'rgba(255, 164, 88, .5)', 2);
    g.restore();
  }

  function drawBruteLocal(g, e) {
    var t = e.game.worldTime;
    var p = brutePose(e, t);
    var eyeColor = p.eye > .8 ? '#ffd576' : '#89ead9';
    /* 后背藤蔓 */
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#1b2b2f'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(-29, -96); g.bezierCurveTo(-68, -114, -65, -70, -58, -38 + Math.sin(t * 2 + e.seed) * 3); g.stroke();
    g.strokeStyle = '#506c53'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-29, -96); g.bezierCurveTo(-68, -114, -65, -70, -58, -38 + Math.sin(t * 2 + e.seed) * 3); g.stroke();
    feather(g, -62, -54, -73, -45, 6, '#708c5d', '#152027', 2);
    feather(g, -58, -77, -72, -76, 5.5, '#8aa76e', '#152027', 2);
    g.restore();
    /* 后臂 */
    drawBruteArm(g, [-38, -113], p.backFist, p.armBackBend, true, eyeColor);
    /* 腿 */
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    thickLimb(g, [[-19, -43], [p.backFootX, p.backFootY - 16]], 32, '#13141c', 24, '#36473f', -9);
    thickLimb(g, [[20, -43], [p.frontFootX, p.frontFootY - 16]], 34, '#13141c', 26, '#485a4c', 9);
    /* 石靴 */
    ellipse(g, p.backFootX + 5, p.backFootY - 11, 27, 15, '#344039', '#13141c', 3.6, .03);
    ellipse(g, p.frontFootX + 5, p.frontFootY - 11, 29, 16, '#4b5b4e', '#13141c', 3.6, .03);
    ellipse(g, p.frontFootX + 5, p.frontFootY - 20, 20, 5, '#6b8564', null, 0, -.03);
    ellipse(g, p.backFootX - 2, p.backFootY - 19, 15, 4.2, '#57725b', null, 0, -.05);
    g.restore();

    g.save(); g.translate(0, -40); g.rotate(p.lean); g.translate(0, 40);
    /* 树干躯干 */
    var bark = g.createLinearGradient(-38, -130, 40, -36);
    bark.addColorStop(0, '#5b6c5c'); bark.addColorStop(.54, '#3a4c43'); bark.addColorStop(1, '#202d2f');
    path(g, bark, '#11131b', 4.4, function (c) {
      c.moveTo(-40, -119); c.quadraticCurveTo(-55, -102, -45, -77); c.quadraticCurveTo(-38, -53, -27, -37);
      c.quadraticCurveTo(0, -27, 29, -38); c.quadraticCurveTo(41, -59, 47, -86); c.quadraticCurveTo(53, -108, 36, -121);
      c.quadraticCurveTo(0, -134, -40, -119); c.closePath();
    });
    /* 树皮叠片 */
    g.strokeStyle = 'rgba(15, 25, 27, .55)'; g.lineWidth = 2.8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-30, -108); g.quadraticCurveTo(-38, -88, -28, -72); g.moveTo(-18, -113); g.quadraticCurveTo(-25, -86, -17, -57); g.stroke();
    g.beginPath(); g.moveTo(33, -108); g.quadraticCurveTo(41, -86, 30, -62); g.moveTo(22, -119); g.quadraticCurveTo(30, -95, 22, -66); g.stroke();
    g.strokeStyle = 'rgba(190, 210, 165, .26)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-34, -109); g.quadraticCurveTo(-45, -90, -37, -75); g.moveTo(20, -120); g.quadraticCurveTo(37, -108, 40, -90); g.stroke();
    /* 苔藓 */
    ellipse(g, -29, -116, 18, 8, '#6e8b59', null, 0, -.25);
    ellipse(g, 33, -109, 15, 6, '#789665', null, 0, .3);
    ellipse(g, -36, -67, 12, 6, '#5e7c53', null, 0, -.2);
    ellipse(g, 36, -57, 10, 5, '#516e4f', null, 0, .2);
    /* 胸口灵核 */
    g.save(); g.translate(3, -82);
    g.globalCompositeOperation = 'lighter';
    var coreGlow = g.createRadialGradient(0, 0, 2, 0, 0, 46);
    coreGlow.addColorStop(0, eyeColor === '#ffd576' ? 'rgba(255, 195, 100, .55)' : 'rgba(117, 233, 212, .48)');
    coreGlow.addColorStop(.45, eyeColor === '#ffd576' ? 'rgba(255, 142, 84, .2)' : 'rgba(77, 188, 177, .16)');
    coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = coreGlow; g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#172629'; g.strokeStyle = '#132026'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.stroke();
    var core = g.createRadialGradient(-4, -5, 1, 0, 0, 14);
    core.addColorStop(0, '#fff5ce'); core.addColorStop(.35, eyeColor); core.addColorStop(1, '#3b887f');
    g.fillStyle = core; g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 0); g.lineTo(0, 12); g.lineTo(-9, 0); g.closePath(); g.fill();
    g.strokeStyle = '#152327'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(149, 238, 216, .72)'; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-3, 0); g.lineTo(-15, -4); g.lineTo(-22, -13); g.moveTo(4, 1); g.lineTo(15, 6); g.moveTo(0, 12); g.lineTo(0, 25); g.lineTo(-8, 34); g.moveTo(-1, -12); g.lineTo(-8, -24); g.stroke();
    g.restore();
    /* 肩膀苔藓石块 */
    path(g, '#46594e', '#11131b', 3.6, function (c) { c.moveTo(-53, -113); c.quadraticCurveTo(-61, -136, -34, -135); c.quadraticCurveTo(-17, -133, -15, -116); c.lineTo(-27, -104); c.closePath(); });
    path(g, '#51655a', '#11131b', 3.6, function (c) { c.moveTo(28, -130); c.quadraticCurveTo(50, -143, 64, -121); c.quadraticCurveTo(67, -104, 51, -100); c.lineTo(31, -110); c.closePath(); });
    ellipse(g, 44, -129, 15, 5.5, '#7e9967', null, 0, -.25);
    ellipse(g, -41, -128, 14, 5.2, '#6e8c5e', null, 0, .22);
    /* 头部：木石面具 + 藤角 */
    g.save(); g.translate(6, -127 + p.headDy); g.rotate(p.headTilt);
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#11131b'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-9, -17); g.quadraticCurveTo(-20, -34, -29, -47); g.moveTo(-20, -31); g.lineTo(-32, -31); g.moveTo(12, -17); g.quadraticCurveTo(18, -34, 27, -43); g.moveTo(21, -31); g.lineTo(34, -37); g.stroke();
    g.strokeStyle = '#687f5c'; g.lineWidth = 3.8;
    g.beginPath(); g.moveTo(-9, -17); g.quadraticCurveTo(-20, -34, -29, -47); g.moveTo(-20, -31); g.lineTo(-32, -31); g.moveTo(12, -17); g.quadraticCurveTo(18, -34, 27, -43); g.moveTo(21, -31); g.lineTo(34, -37); g.stroke();
    feather(g, -27, -45, -35, -56, 5, '#789461', '#141b1e', 2);
    feather(g, 27, -42, 38, -51, 5, '#8aa971', '#141b1e', 2);
    g.restore();
    var headG = g.createLinearGradient(-15, -18, 18, 14);
    headG.addColorStop(0, '#6b7c67'); headG.addColorStop(.6, '#44564c'); headG.addColorStop(1, '#243432');
    path(g, headG, '#11131b', 3.8, function (c) {
      c.moveTo(-19, -7); c.quadraticCurveTo(-18, -21, 1, -22); c.quadraticCurveTo(22, -21, 25, -5);
      c.quadraticCurveTo(27, 12, 11, 19); c.quadraticCurveTo(-8, 21, -18, 10); c.closePath();
    });
    ellipse(g, 4, 11, 19, 8.5, '#354840', '#11131b', 2.6, .03);
    ellipse(g, -8, -15, 10, 4.2, '#7d956a', null, 0, -.2);
    g.strokeStyle = 'rgba(16, 28, 27, .66)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-2, -21); g.lineTo(-3, -9); g.lineTo(3, -2); g.moveTo(14, -17); g.lineTo(12, -7); g.stroke();
    /* 眼窝与灵瞳 */
    for (var k = 0; k < 2; k++) {
      var ex = k === 0 ? -5 : 13, ey = k === 0 ? -5 : -4;
      ellipse(g, ex, ey, 7.8, 5.6, '#142022', '#0e171a', 1.8, .12);
      ellipse(g, ex + 1, ey, 4.6, 2.5, eyeColor, null, 0, .1);
      ellipse(g, ex + 1.5, ey, 1.1, 2.4, '#1c2c2d', null, 0, .1);
      g.strokeStyle = 'rgba(15, 23, 25, .88)'; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ex - 7, ey - 7); g.lineTo(ex + 6, ey - 4); g.stroke();
    }
    /* 石齿与苔须 */
    g.fillStyle = '#d1be98'; g.strokeStyle = '#1a1a1e'; g.lineWidth = 1.5;
    for (var tth = 0; tth < 3; tth++) { g.beginPath(); g.moveTo(-4 + tth * 8, 10); g.lineTo(-1 + tth * 8, 17); g.lineTo(2 + tth * 8, 10); g.closePath(); g.fill(); g.stroke(); }
    feather(g, -8, 15, -16, 25, 4.5, '#6f8d60', '#11161c', 1.8);
    feather(g, 14, 17, 19, 27, 4, '#84a072', '#11161c', 1.8);
    g.restore();
    /* 前臂与拳 */
    drawBruteArm(g, [37, -113], p.frontFist, p.armFrontBend, false, eyeColor);
    g.restore();

    /* 受击时的木屑（延迟由粒子系统负责，这里只补充碎裂感） */
  }

  /* ============ 分发与预警 ============ */
  A.drawEnemy = function (g, e, time) {
    if (e.boss) {
      var bossArt = Z.BOSS_ART && Z.BOSS_ART[e.artId];
      if (bossArt && typeof bossArt.drawFull === 'function') { bossArt.drawFull(g, e, time); return; }
      A.drawBoss(g, e, time); return;
    }
    var custom = Z.ENEMY_ART && Z.ENEMY_ART[e.artId];
    if (custom && typeof custom.drawFull === 'function') { custom.drawFull(g, e, time); return; }
    var art = e.artId || e.type;
    shadow(g, e.x, e.y + (art === 'archer' ? 0 : 0), art === 'brute' ? 48 : 24, .42);
    if (art === 'brute') A.drawBruteAura ? A.drawBruteAura(g, e, time) : null;
    enemyBegin(g, e);
    if (art === 'scout') drawScoutLocal(g, e);
    else if (art === 'archer') drawArcherLocal(g, e);
    else if (art === 'brute') drawBruteLocal(g, e);
    g.restore();
    Z.Flash.hit(g, e);
    if (art === 'scout') {
      g.save();
      /* 预警/挥刀弧线需要按实体朝向和位置还原 */
      g.translate(e.x, e.y); g.scale(e.face, 1);
      if (e.state === 'dead') g.globalAlpha = clamp(1 - (e.stateTime - e.deathDuration * .55) / (e.deathDuration * .45), 0, 1);
      drawScoutSlash(g, e);
      g.restore();
    }
    drawEnemyBar(g, e);
  };

  A.drawBruteAura = function (g, e, time) {
    if (e.state !== 'windup' && e.state !== 'attack') return;
    var pulse = .5 + .5 * Math.sin(time * 10);
    g.save(); g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(e.x, e.y - 40, 10, e.x, e.y - 40, 170);
    gr.addColorStop(0, 'rgba(255, 188, 102, ' + (.08 + pulse * .08) + ')'); gr.addColorStop(.5, 'rgba(127, 223, 191, ' + (.04 + pulse * .03) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(e.x, e.y - 40, 170, 0, TAU); g.fill();
    g.restore();
  };

  A.ellipse = ellipse; A.circle = circle; A.feather = feather; A.thickLimb = thickLimb; A.featherShape = feather;
  /* DATA-03 过渡：注册现有绘制函数，供内容校验 artId 引用；A.drawEnemy 的 type 分派仍保留到后续美术注册表任务。 */
  if (typeof Z.registerEnemyArt === 'function') {
    Z.registerEnemyArt('scout', { draw: drawScoutLocal, slash: drawScoutSlash });
    Z.registerEnemyArt('archer', { draw: drawArcherLocal });
    Z.registerEnemyArt('brute', { draw: drawBruteLocal, aura: A.drawBruteAura });
  }
})();
