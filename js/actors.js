/* 造梦西游 V0.2 — 原创角色与妖物手绘风 Canvas 美术（玄猿篇） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  var TAU = Math.PI * 2;
  var Actors = Z.Actors = Z.Actors || {};

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function rr(g, x, y, w, h, r) { Z.roundRect(g, x, y, w, h, r); }
  function ellipse(g, x, y, rx, ry, fill, stroke, lw, rot) {
    g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
  }
  function circle(g, x, y, r, fill, stroke, lw) {
    g.beginPath(); g.arc(x, y, r, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
  }
  function poly(g, pts, fill, stroke, lw) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
  }
  function path(g, fill, stroke, lw, drawFn) {
    g.beginPath(); drawFn(g);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
  }
  function shadow(g, x, baseY, radius, strength) {
    var air = clamp((Z.GROUND - baseY) / 280, 0, .86);
    var a = (strength === undefined ? .42 : strength) * (1 - air * .5);
    g.save();
    g.fillStyle = 'rgba(5, 8, 14, ' + a + ')';
    g.beginPath(); g.ellipse(x, Z.GROUND + 3, radius * (1 - air * .42), 8 * (1 - air * .28), 0, 0, TAU); g.fill();
    g.restore();
  }
  function arcSlash(g, cx, cy, radius, a0, a1, width, color, alpha, core, glow) {
    if (alpha <= 0.01 || Math.abs(a1 - a0) < .04) return;
    g.save();
    g.lineCap = 'round';
    var anti = a1 < a0;
    if (glow !== false) g.globalCompositeOperation = 'lighter';
    g.globalAlpha = alpha * .28;
    g.strokeStyle = color; g.lineWidth = width * 1.9;
    g.beginPath(); g.arc(cx, cy, radius, a0, a1, anti); g.stroke();
    g.globalAlpha = alpha;
    g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.arc(cx, cy, radius, a0, a1, anti); g.stroke();
    if (core) {
      g.globalAlpha = Math.min(1, alpha * 1.15);
      g.strokeStyle = core; g.lineWidth = Math.max(2, width * .26);
      g.beginPath(); g.arc(cx, cy, radius, a0, a1, anti); g.stroke();
    }
    g.restore();
  }

  /* ============================================================
     玄猿
     ============================================================ */
  function playerPose(p) {
    var t = p.animTime, a = p.actionTime;
    var breathe = Math.sin(t * 2.2);
    var pose = {
      hipY: -58 + breathe * 1.6, lean: Math.sin(t * 1.1) * .015,
      headDx: 0, headDy: breathe * 1.1, headTilt: .02 * Math.sin(t * 1.6),
      frontFoot: [12, 0], backFoot: [-14, 0], kneeFront: 9, kneeBack: -8,
      frontHand: [30, -45 + breathe * 1.5], backHand: [-10, -18 + breathe * 1.2],
      elbowFront: 9, elbowBack: -8,
      staffAngle: -Math.PI / 2 + .014 * Math.sin(t * 1.5), staffGrip: [31, -45 + breathe * 1.6], twoHands: false,
      tailStream: 0, tailLift: 0, scarfPower: .75, strideAmp: 0
    };

    if (p.action === 'attack') {
      var st = p.attackStage;
      if (st === 1) {
        var hs = .085, he = .19, dur = .36;
        if (a < hs) {
          var e1 = easeOut(a / hs);
          pose.lean = lerp(0, -.10, e1); pose.hipY = lerp(-58, -55, e1);
          pose.staffAngle = lerp(-1.57, -2.42, e1); pose.staffGrip = [lerp(31, 10, e1), lerp(-45, -45, e1)];
          pose.frontFoot = [lerp(12, 16, e1), 0]; pose.backFoot = [lerp(-14, -16, e1), 0]; pose.twoHands = true;
        } else if (a <= he) {
          var e2 = easeOut((a - hs) / (he - hs));
          pose.lean = lerp(-.10, .18, e2); pose.hipY = lerp(-55, -59, e2);
          pose.staffAngle = lerp(-2.42, -.12, e2); pose.staffGrip = [lerp(10, 29, e2), lerp(-45, -43, e2)];
          pose.frontFoot = [lerp(16, 22, e2), 0]; pose.backFoot = [lerp(-16, -11, e2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.2; pose.tailStream = .3;
        } else {
          var e3 = easeInOut(clamp((a - he) / (dur - he), 0, 1));
          pose.lean = lerp(.18, .04, e3); pose.hipY = lerp(-59, -58, e3);
          pose.staffAngle = lerp(-.12, -.6, e3); pose.staffGrip = [lerp(29, 30, e3), lerp(-43, -45, e3)];
          pose.frontFoot = [lerp(22, 13, e3), 0]; pose.backFoot = [lerp(-11, -14, e3), 0]; pose.twoHands = e3 < .5;
          pose.scarfPower = lerp(1.2, .8, e3);
        }
      } else if (st === 2) {
        var hs2 = .105, he2 = .215, dur2 = .40;
        if (a < hs2) {
          var f1 = easeOut(a / hs2);
          pose.lean = lerp(0, .16, f1); pose.hipY = lerp(-58, -53, f1);
          pose.staffAngle = lerp(-1.57, .62, f1); pose.staffGrip = [lerp(31, 22, f1), lerp(-45, -29, f1)];
          pose.frontFoot = [lerp(12, 20, f1), 0]; pose.backFoot = [lerp(-14, -15, f1), 0]; pose.twoHands = true;
        } else if (a <= he2) {
          var f2 = easeOut((a - hs2) / (he2 - hs2));
          pose.lean = lerp(.16, -.14, f2); pose.hipY = lerp(-53, -59, f2);
          pose.staffAngle = lerp(.62, -1.34, f2); pose.staffGrip = [lerp(22, 28, f2), lerp(-29, -50, f2)];
          pose.frontFoot = [lerp(20, 14, f2), 0]; pose.backFoot = [lerp(-15, -13, f2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.3; pose.tailLift = .2;
        } else {
          var f3 = easeInOut(clamp((a - he2) / (dur2 - he2), 0, 1));
          pose.lean = lerp(-.14, .03, f3); pose.hipY = lerp(-59, -58, f3);
          pose.staffAngle = lerp(-1.34, -1.5, f3); pose.staffGrip = [lerp(28, 31, f3), lerp(-50, -45, f3)];
          pose.frontFoot = [lerp(14, 12, f3), 0]; pose.backFoot = [lerp(-13, -14, f3), 0]; pose.twoHands = f3 < .5;
          pose.scarfPower = lerp(1.3, .8, f3);
        }
      } else if (st === 3) {
        var hs3 = .12, he3 = .235, dur3 = .44;
        if (a < hs3) {
          var g1 = easeOut(a / hs3);
          pose.lean = lerp(0, -.13, g1); pose.hipY = lerp(-58, -54, g1);
          pose.staffAngle = lerp(-1.57, -.02, g1); pose.staffGrip = [lerp(31, 1, g1), lerp(-45, -42, g1)];
          pose.frontFoot = [lerp(12, 17, g1), 0]; pose.backFoot = [lerp(-14, -22, g1), 0]; pose.twoHands = true;
        } else if (a <= he3) {
          var g2 = easeOut((a - hs3) / (he3 - hs3));
          pose.lean = lerp(-.13, .26, g2); pose.hipY = lerp(-54, -57, g2);
          pose.staffAngle = lerp(-.02, .02, g2); pose.staffGrip = [lerp(1, 44, g2), lerp(-42, -42, g2)];
          pose.frontFoot = [lerp(17, 28, g2), 0]; pose.backFoot = [lerp(-22, -16, g2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.5; pose.tailStream = .9;
        } else {
          var g3 = easeInOut(clamp((a - he3) / (dur3 - he3), 0, 1));
          pose.lean = lerp(.26, .05, g3); pose.hipY = lerp(-57, -58, g3);
          pose.staffAngle = lerp(.02, -1.3, g3); pose.staffGrip = [lerp(44, 31, g3), lerp(-42, -45, g3)];
          pose.frontFoot = [lerp(28, 13, g3), 0]; pose.backFoot = [lerp(-16, -14, g3), 0]; pose.twoHands = g3 < .6;
          pose.scarfPower = lerp(1.5, .8, g3); pose.tailStream = lerp(.9, 0, g3);
        }
      } else if (st === 4) {
        var hs4 = .205, he4 = .32, dur4 = .62;
        if (a < hs4) {
          var h1 = easeOut(a / hs4);
          pose.lean = lerp(0, -.15, h1); pose.hipY = lerp(-58, -55, h1);
          pose.staffAngle = lerp(-1.57, -2.18, h1); pose.staffGrip = [lerp(31, 12, h1), lerp(-45, -50, h1)];
          pose.frontFoot = [lerp(12, 18, h1), 0]; pose.backFoot = [lerp(-14, -18, h1), 0]; pose.twoHands = true;
        } else if (a <= he4) {
          var h2 = easeInOut((a - hs4) / (he4 - hs4));
          pose.lean = lerp(-.15, .34, h2); pose.hipY = lerp(-55, -47, h2);
          pose.staffAngle = lerp(-2.18, .62, h2); pose.staffGrip = [lerp(12, 25, h2), lerp(-50, -14, h2)];
          pose.frontFoot = [lerp(18, 25, h2), 0]; pose.backFoot = [lerp(-18, -20, h2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.55; pose.tailStream = .8; pose.tailLift = .2;
        } else {
          var h3 = easeOut(clamp((a - he4) / (dur4 - he4), 0, 1));
          pose.lean = lerp(.34, .05, h3); pose.hipY = lerp(-47, -58, h3);
          pose.staffAngle = lerp(.62, -1.15, h3); pose.staffGrip = [lerp(25, 31, h3), lerp(-14, -44, h3)];
          pose.frontFoot = [lerp(25, 13, h3), 0]; pose.backFoot = [lerp(-20, -14, h3), 0]; pose.twoHands = h3 < .55;
          pose.scarfPower = lerp(1.55, .8, h3); pose.tailStream = lerp(.8, 0, h3);
        }
      }
    } else if (p.action === 'skill') {
      var ksdur = p.skill.duration, khs = p.skill.hitStart, khe = p.skill.hitEnd;
      if (a < khs) {
        var k1 = easeOut(a / khs);
        pose.lean = lerp(0, -.12, k1); pose.hipY = lerp(-58, -54, k1);
        pose.staffAngle = lerp(-1.57, -2.55, k1); pose.staffGrip = [lerp(31, 8, k1), lerp(-45, -44, k1)];
        pose.frontFoot = [lerp(12, 16, k1), 0]; pose.backFoot = [lerp(-14, -18, k1), 0]; pose.twoHands = true;
      } else if (a <= khe) {
        var k2 = easeOut((a - khs) / (khe - khs));
        pose.lean = lerp(-.12, .29, k2); pose.hipY = lerp(-54, -58, k2);
        pose.staffAngle = lerp(-2.55, .42, k2); pose.staffGrip = [lerp(8, 30, k2), lerp(-44, -42, k2)];
        pose.frontFoot = [lerp(16, 28, k2), 0]; pose.backFoot = [lerp(-18, -19, k2), 0]; pose.twoHands = true;
        pose.scarfPower = 1.9; pose.tailStream = 1.2; pose.tailLift = .2;
      } else {
        var k3 = easeInOut(clamp((a - khe) / (ksdur - khe), 0, 1));
        pose.lean = lerp(.29, .05, k3); pose.hipY = lerp(-58, -58, k3);
        pose.staffAngle = lerp(.42, -.75, k3); pose.staffGrip = [lerp(30, 31, k3), lerp(-42, -45, k3)];
        pose.frontFoot = [lerp(28, 13, k3), 0]; pose.backFoot = [lerp(-19, -14, k3), 0]; pose.twoHands = k3 < .5;
        pose.scarfPower = lerp(1.9, .8, k3); pose.tailStream = lerp(1.2, 0, k3);
      }
    } else if (p.action === 'dodge') {
      pose.lean = .34; pose.hipY = -48; pose.headDy = 2.5; pose.headDx = 1;
      pose.frontFoot = [27, 0]; pose.backFoot = [-24, 2];
      pose.staffAngle = -2.78; pose.staffGrip = [4, -35]; pose.frontHand = [4, -35]; pose.backHand = [-20, -37];
      pose.kneeFront = 13; pose.kneeBack = -12;
      pose.scarfPower = 2.4; pose.tailStream = 2.2; pose.tailLift = .12;
    } else if (p.action === 'hurt') {
      var hee = clamp(a / .3, 0, 1);
      pose.lean = lerp(-.34, -.12, hee); pose.hipY = lerp(-55, -57, hee);
      pose.headDx = -2; pose.headDy = 2.5; pose.headTilt = -.13 * (1 - hee);
      pose.frontFoot = [16, -5]; pose.backFoot = [-21, 0];
      pose.staffAngle = -2.15; pose.staffGrip = [18, -43]; pose.backHand = [-22, -28];
      pose.scarfPower = 1.15; pose.tailLift = .4;
    } else if (p.action === 'dead') {
      pose.lean = -.24; pose.hipY = -56; pose.headDx = -3; pose.headDy = 2.5; pose.headTilt = -.18;
      pose.frontFoot = [12, 0]; pose.backFoot = [-16, 0];
      pose.staffAngle = -.55; pose.staffGrip = [21, -28]; pose.backHand = [-18, -22];
      pose.scarfPower = .8; pose.tailStream = .4;
    } else if (!p.onGround) {
      if (p.vy < 0) {
        pose.hipY = -60; pose.lean = .15; pose.headDy = -1.5;
        pose.frontFoot = [15, -29]; pose.backFoot = [-11, -21]; pose.kneeFront = 17; pose.kneeBack = -13;
        pose.staffAngle = -2.24; pose.staffGrip = [18, -42]; pose.backHand = [-13, -27];
        pose.scarfPower = 1.5; pose.tailStream = .55; pose.tailLift = 1.0;
      } else {
        pose.hipY = -58; pose.lean = .04; pose.headDy = 0;
        pose.frontFoot = [19, -10]; pose.backFoot = [-17, 0]; pose.kneeFront = 12; pose.kneeBack = -9;
        pose.staffAngle = -2.64; pose.staffGrip = [17, -36]; pose.backHand = [-21, -34];
        pose.scarfPower = 1.8; pose.tailStream = .7; pose.tailLift = .85;
      }
    } else if (Math.abs(p.vx) > 38) {
      var phase = p.runTime * 5.9 + .45;
      var sn = Math.sin(phase), cs = Math.cos(phase);
      var amp = clamp(Math.abs(p.vx) / 310, .35, 1);
      pose.lean = .15; pose.hipY = -58 - Math.abs(sn) * 2.5 * amp;
      pose.frontFoot = [sn * 19 * amp, -Math.max(0, cs) * 24 * amp];
      pose.backFoot = [-sn * 19 * amp, -Math.max(0, -cs) * 24 * amp];
      pose.kneeFront = 9 + 9 * amp * Math.max(0, sn); pose.kneeBack = -8 - 9 * amp * Math.max(0, -sn);
      pose.staffAngle = -2.45 + .08 * sn; pose.staffGrip = [13, -39 + 2 * sn];
      pose.frontHand = [13, -39 + 2 * sn]; pose.backHand = [-6 - 4 * sn, -24 - 3 * sn];
      pose.scarfPower = 1.75; pose.tailStream = 1.3; pose.tailLift = .35;
    }
    return pose;
  }

  function drawLeg(g, hip, foot, bend, thighColor, shinColor, bootColor, scale) {
    var s = scale || 1;
    var mx = (hip[0] + foot[0]) * .5 + bend * .7;
    var my = (hip[1] + foot[1]) * .5 - 1;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#15141e'; g.lineWidth = 16.5 * s;
    g.beginPath(); g.moveTo(hip[0], hip[1]); g.quadraticCurveTo(mx, my, foot[0], foot[1] - 3); g.stroke();
    g.strokeStyle = thighColor; g.lineWidth = 11.8 * s;
    g.beginPath(); g.moveTo(hip[0], hip[1]); g.quadraticCurveTo(mx, my, lerp(hip[0], foot[0], .55), lerp(hip[1], foot[1], .55)); g.stroke();
    g.strokeStyle = shinColor; g.lineWidth = 10.6 * s;
    g.beginPath(); g.moveTo(lerp(hip[0], foot[0], .5) + bend * .2, lerp(hip[1], foot[1], .5)); g.quadraticCurveTo(lerp(mx, foot[0], .7), my + 3, foot[0], foot[1] - 3); g.stroke();
    /* 绑腿与金边 */
    var bx = lerp(lerp(hip[0], foot[0], .5) + bend * .2, foot[0], .62);
    var by = lerp(lerp(hip[1], foot[1], .5), foot[1] - 3, .62);
    g.strokeStyle = '#c7a268'; g.lineWidth = 3.2 * s; g.beginPath(); g.moveTo(bx - 5, by - 1); g.lineTo(bx + 4, by + 2); g.stroke();
    /* 靴 */
    g.save(); g.translate(foot[0], foot[1] - 4 * s);
    g.fillStyle = '#14141d'; g.strokeStyle = '#14141d'; g.lineWidth = 3.1 * s;
    g.beginPath(); g.ellipse(0, 0, 11.6 * s, 6.9 * s, 0.04, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = bootColor || '#c59e62';
    g.beginPath(); g.moveTo(-8 * s, -2.2 * s); g.quadraticCurveTo(1 * s, -7 * s, 11 * s, -2.4 * s); g.quadraticCurveTo(8 * s, 3.4 * s, -7 * s, 2.3 * s); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255, 226, 166, .6)'; g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(-6 * s, 1.4 * s); g.lineTo(8 * s, 1.2 * s); g.stroke();
    g.restore();
    g.restore();
  }

  function drawArm(g, shoulder, hand, bend, colors, forearmWrap) {
    var sx = shoulder[0], sy = shoulder[1], hx = hand[0], hy = hand[1];
    var dx = hx - sx, dy = hy - sy;
    var len = Math.max(1, Math.hypot(dx, dy));
    var nx = -dy / len, ny = dx / len;
    var mx = (sx + hx) * .5 + nx * bend, my = (sy + hy) * .5 + ny * bend;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#15141e'; g.lineWidth = colors.outline || 15;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    g.strokeStyle = colors.fur; g.lineWidth = (colors.outline || 15) - 4.2;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    /* 护腕 */
    var wx = lerp(lerp(sx, mx, .72), hx, .25), wy = lerp(lerp(sy, my, .72), hy, .25);
    g.strokeStyle = colors.wrap || '#c8a165'; g.lineWidth = (colors.outline || 15) - 3;
    g.beginPath(); g.moveTo(wx - nx * 2, wy - ny * 2); g.lineTo(wx + nx * 5, wy + ny * 5); g.stroke();
    g.strokeStyle = 'rgba(255, 229, 172, .7)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(wx - nx * 1, wy - ny * 1); g.lineTo(wx + nx * 4.5, wy + ny * 4.5); g.stroke();
    /* 手 */
    g.fillStyle = '#15141e'; g.beginPath(); g.arc(hx, hy, 6.8, 0, TAU); g.fill();
    g.fillStyle = colors.hand || '#e7c49c'; g.beginPath(); g.arc(hx, hy, 4.9, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .24)'; g.beginPath(); g.arc(hx - 1.5, hy - 1.5, 1.8, 0, TAU); g.fill();
    g.restore();
    if (forearmWrap) forearmWrap(wx, wy, nx, ny);
  }

  function drawStaff(g, grip, angle, length) {
    g.save(); g.translate(grip[0], grip[1]); g.rotate(angle);
    var top = length * .42, bottom = -length * .58;
    g.lineCap = 'round';
    g.strokeStyle = '#17141c'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(bottom, 0); g.lineTo(top, 0); g.stroke();
    g.strokeStyle = '#7b4330'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(bottom + 2, 0); g.lineTo(top - 2, 0); g.stroke();
    g.strokeStyle = 'rgba(228, 170, 105, .75)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(bottom + 6, -1.4); g.lineTo(top - 9, -1.4); g.stroke();
    var bands = [bottom + 21, -35, -25, top - 36, top - 22];
    for (var i = 0; i < bands.length; i++) {
      g.strokeStyle = i % 2 === 0 ? '#9f332c' : '#d6a45f'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(bands[i], 0); g.lineTo(bands[i] + (i % 2 === 0 ? 4 : 2.5), 0); g.stroke();
    }
    /* 两端金箍 */
    g.fillStyle = '#d7aa63'; g.strokeStyle = '#34241d'; g.lineWidth = 2;
    Z.roundRect(g, bottom - 4, -5, 15, 10, 3); g.fill(); g.stroke();
    Z.roundRect(g, top - 10, -5, 15, 10, 3); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255, 225, 164, .55)'; g.fillRect(bottom, -3, 7, 1.5); g.fillRect(top - 6, -3, 7, 1.5);
    /* 顶端的月牙环 */
    g.strokeStyle = '#e0b36a'; g.lineWidth = 3.8; g.lineCap = 'round';
    g.beginPath(); g.arc(top + 5, 0, 7.5, -Math.PI * .78, Math.PI * .78); g.stroke();
    g.strokeStyle = 'rgba(255, 232, 175, .7)'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(top + 5, 0, 7.5, -Math.PI * .6, Math.PI * .55); g.stroke();
    g.restore();
  }

  /* 玄猿头部（也供 HUD 头像调用） */
  function drawXuanHead(g) {
    g.save();
    g.lineJoin = 'round'; g.lineCap = 'round';
    /* 后耳与鬓毛 */
    ellipse(g, -21, -1, 7.5, 10, '#35272a', '#17151d', 2.5, -.35);
    ellipse(g, -21, -1, 3.6, 5.6, 'rgba(200, 132, 110, .62)', null, 0, -.35);
    path(g, '#32262a', '#17151d', 2.5, function (c) {
      c.moveTo(-20, -8); c.quadraticCurveTo(-31, -17, -22, -20); c.quadraticCurveTo(-30, -28, -13, -23);
      c.quadraticCurveTo(-14, -33, -2, -24); c.quadraticCurveTo(6, -34, 10, -22); c.closePath();
    });
    g.strokeStyle = 'rgba(213, 155, 119, .34)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-18, -18); g.quadraticCurveTo(-11, -25, -5, -24); g.stroke();
    /* 头 */
    ellipse(g, 0, 0, 19.5, 19, '#3b2b2d', '#17151d', 3);
    ellipse(g, -1, 3, 14, 15.5, '#493436', null, 0, 0);
    /* 桃心脸谱 */
    path(g, '#edcfa8', '#35241f', 2.2, function (c) {
      c.moveTo(-7, -13); c.quadraticCurveTo(6, -20, 17, -11); c.quadraticCurveTo(24, -2, 18, 7);
      c.quadraticCurveTo(15, 17, 3, 15); c.quadraticCurveTo(-8, 10, -7, -13); c.closePath();
    });
    /* 吻部与鼻 */
    ellipse(g, 14, 9, 10.5, 8.5, '#f2d7b3', '#3a2720', 2, .12);
    path(g, '#4a2c2a', null, 0, function (c) {
      c.moveTo(16, 5); c.quadraticCurveTo(22, 4, 23, 8); c.quadraticCurveTo(20, 11, 16, 8); c.closePath();
    });
    g.strokeStyle = '#4a2c2a'; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(17, 12); g.quadraticCurveTo(21, 14, 24, 11); g.stroke();
    g.beginPath(); g.moveTo(13, 15); g.quadraticCurveTo(18, 18, 22, 15); g.stroke();
    /* 眼睛与眉 */
    path(g, '#271c1e', null, 0, function (c) { c.moveTo(2, -3); c.quadraticCurveTo(8, -7.5, 15, -3.5); c.quadraticCurveTo(9, -.3, 2, -3); c.closePath(); });
    circle(g, 9.5, -3.7, 2.8, '#e8b857', '#2a1b19', 1);
    circle(g, 10.1, -3.7, 1.1, '#241719', null, 0);
    circle(g, 8.8, -4.5, .8, '#fff3c9', null, 0);
    g.strokeStyle = '#2e2020'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-1, -11); g.quadraticCurveTo(8, -14, 17, -9); g.stroke();
    g.strokeStyle = 'rgba(255, 194, 122, .55)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(2, 5); g.quadraticCurveTo(7, 8, 12, 7); g.stroke();
    /* 额头与腮边绒毛 */
    path(g, 'rgba(61, 42, 44, .85)', null, 0, function (c) { c.moveTo(-8, -12); c.lineTo(-13, -3); c.lineTo(-7, -5); c.lineTo(-11, 7); c.lineTo(-3, 6); c.closePath(); });
    /* 金箍 */
    g.strokeStyle = '#3a251c'; g.lineWidth = 7.5;
    g.beginPath(); g.moveTo(-19, -13.5); g.quadraticCurveTo(-1, -23, 19, -12); g.stroke();
    g.strokeStyle = '#cf9d56'; g.lineWidth = 4.8;
    g.beginPath(); g.moveTo(-19, -13.5); g.quadraticCurveTo(-1, -23, 19, -12); g.stroke();
    g.strokeStyle = 'rgba(255, 224, 158, .8)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-14, -17); g.quadraticCurveTo(-1, -23, 13, -16); g.stroke();
    /* 额心灵石 */
    g.save(); g.translate(4, -19); g.rotate(Math.PI / 4);
    g.fillStyle = '#74d6c5'; g.strokeStyle = '#33241c'; g.lineWidth = 2;
    rr(g, -4.2, -4.2, 8.4, 8.4, 1.5); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255, 255, 255, .58)'; g.fillRect(-2.2, -2.2, 2.4, 2.4);
    g.restore();
    g.restore();
  }
  Actors.drawXuanHead = drawXuanHead;

  function drawPlayerLocal(g, p, pose, ghost) {
    var t = p.animTime;
    var hipY = pose.hipY;
    /* 尾巴 */
    var ts = pose.tailStream, tl = pose.tailLift;
    var sway = Math.sin(t * 6) * 5;
    var tail = function (c) {
      c.moveTo(-10, hipY + 7);
      c.bezierCurveTo(-30 - ts * 8, hipY + 11, -46 - ts * 17, hipY - 2 - tl * 22, -57 - ts * 23, hipY - 21 - tl * 36 + sway);
    };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); tail(g); g.strokeStyle = '#15141d'; g.lineWidth = 14; g.stroke();
    g.beginPath(); tail(g); g.strokeStyle = '#453033'; g.lineWidth = 9.5; g.stroke();
    g.beginPath(); g.moveTo(-45 - ts * 15, hipY - 6 - tl * 23); g.quadraticCurveTo(-53 - ts * 21, hipY - 16 - tl * 31, -57 - ts * 23, hipY - 23 - tl * 37 + sway);
    g.strokeStyle = '#987457'; g.lineWidth = 4.5; g.stroke();
    g.restore();

    /* 双腿（在前臂/躯干之前） */
    drawLeg(g, [-7, hipY + 5], pose.backFoot, pose.kneeBack, '#26363f', '#31444c', '#a98552', 1);
    drawLeg(g, [6, hipY + 5], pose.frontFoot, pose.kneeFront, '#31464f', '#3d5660', '#d3ac6d', 1);

    /* 上身坐标系：原点为髋部 */
    g.save(); g.translate(0, hipY); g.rotate(pose.lean);
    var staffDx = Math.cos(pose.staffAngle), staffDy = Math.sin(pose.staffAngle);
    var handF = pose.frontHand, handB = pose.backHand;
    if (pose.twoHands) {
      handF = pose.staffGrip;
      handB = [pose.staffGrip[0] - staffDx * 25, pose.staffGrip[1] - staffDy * 25];
    }

    /* 飘带（身后） */
    var wind = pose.scarfPower;
    var wave1 = Math.sin(t * 7.8) * 5 + Math.sin(t * 12 + .6) * 2.2;
    var wave2 = Math.sin(t * 8.6 + 1.2) * 4 + Math.sin(t * 10.4) * 2;
    for (var sb = 1; sb >= 0; sb--) {
      var startY = -50 + sb * 5;
      var len1 = 26 + wind * 24 + sb * 5;
      var len2 = 42 + wind * 48 + sb * 8;
      g.save(); g.lineCap = 'round';
      g.strokeStyle = '#331b22'; g.lineWidth = 10.5 - sb * 2;
      g.beginPath(); g.moveTo(-4, startY); g.bezierCurveTo(-len1 * .5, startY + 4 + wave1, -len1, startY + 9 - wave1, -len2, startY + 2 - wave2 - sb * 8); g.stroke();
      g.strokeStyle = sb ? '#a73f35' : '#cf503d'; g.lineWidth = 6.8 - sb * 1.6;
      g.beginPath(); g.moveTo(-4, startY); g.bezierCurveTo(-len1 * .5, startY + 4 + wave1, -len1, startY + 9 - wave1, -len2, startY + 2 - wave2 - sb * 8); g.stroke();
      g.strokeStyle = 'rgba(255, 160, 105, .58)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-12, startY); g.bezierCurveTo(-len1 * .55, startY + 3 + wave1, -len1, startY + 7 - wave1, -len2 + 7, startY + 2 - wave2 - sb * 8); g.stroke();
      g.restore();
    }

    /* 远侧手臂 */
    drawArm(g, [-11, -45], handB, pose.elbowBack, { outline: 14, fur: '#36282c', wrap: '#b18a58', hand: '#cba884' });

    /* 下摆布片 */
    path(g, '#223a43', '#15151e', 2.6, function (c) {
      c.moveTo(-16, -4); c.lineTo(14, -5); c.quadraticCurveTo(23, 10, 19, 22); c.lineTo(9, 15); c.lineTo(2, 25);
      c.lineTo(-5, 14); c.lineTo(-14, 23); c.lineTo(-23, 13); c.closePath();
    });
    g.strokeStyle = 'rgba(211, 166, 104, .8)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-20, 14); g.lineTo(-14, 19); g.moveTo(16, 16); g.lineTo(20, 12); g.stroke();
    path(g, '#8c352f', null, 0, function (c) { c.moveTo(-4, -3); c.lineTo(8, -3); c.lineTo(11, 13); c.lineTo(2, 20); c.lineTo(-3, 10); c.closePath(); });
    g.strokeStyle = 'rgba(244, 188, 110, .55)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(1, 1); g.lineTo(3, 17); g.stroke();

    /* 躯干底甲 */
    var torsoGrad = g.createLinearGradient(-12, -52, 16, 0);
    torsoGrad.addColorStop(0, '#bfa985'); torsoGrad.addColorStop(.55, '#d7c29e'); torsoGrad.addColorStop(1, '#927b60');
    path(g, torsoGrad, '#18151f', 3, function (c) {
      c.moveTo(-20, -50); c.quadraticCurveTo(-25, -27, -15, -4); c.quadraticCurveTo(0, 3, 16, -4);
      c.quadraticCurveTo(25, -27, 20, -51); c.quadraticCurveTo(0, -59, -20, -50); c.closePath();
    });
    /* 胸甲层叠 */
    g.strokeStyle = 'rgba(94, 66, 45, .62)'; g.lineWidth = 2.1;
    g.beginPath(); g.moveTo(-15, -37); g.quadraticCurveTo(0, -31, 16, -37); g.stroke();
    g.beginPath(); g.moveTo(-13, -25); g.quadraticCurveTo(0, -19, 14, -25); g.stroke();
    g.beginPath(); g.moveTo(1, -53); g.lineTo(0, -11); g.strokeStyle = 'rgba(240, 200, 129, .84)'; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = 'rgba(255, 243, 211, .35)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-14, -45); g.lineTo(-7, -40); g.moveTo(11, -43); g.lineTo(15, -39); g.stroke();
    /* 斜披与扣饰 */
    g.strokeStyle = '#3c2529'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-17, -48); g.quadraticCurveTo(2, -36, 16, -18); g.stroke();
    g.strokeStyle = '#d5a65e'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-16, -49); g.quadraticCurveTo(3, -37, 17, -19); g.stroke();
    circle(g, 4, -31, 4.2, '#d6aa64', '#2c211c', 1.6);
    circle(g, 4, -31, 1.6, '#6bd3c4', null, 0);

    /* 腰带 */
    g.fillStyle = '#15151e'; Z.roundRect(g, -17, -11, 34, 10.5, 4); g.fill();
    g.fillStyle = '#593a31'; Z.roundRect(g, -16, -10, 32, 6.2, 3); g.fill();
    circle(g, 3, -5.6, 4.2, '#d4aa65', '#17151d', 1.6);
    circle(g, 3, -5.6, 1.8, '#4a3026', null, 0);
    g.strokeStyle = '#d3a968'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(10, -2); g.lineTo(12, 9); g.stroke();
    ellipse(g, 12.5, 11.5, 3.5, 4.5, '#6bcabb', '#1b2929', 1.4, .2);

    /* 仙棍 */
    drawStaff(g, pose.staffGrip, pose.staffAngle, 184);

    /* 近侧手臂 */
    drawArm(g, [15, -46], handF, pose.elbowFront, { outline: 15, fur: '#493235', wrap: '#d3a764', hand: '#e5c29b' });

    /* 近侧肩甲 */
    g.save(); g.translate(18, -49); g.rotate(-.12);
    g.fillStyle = '#17151e'; g.beginPath(); g.ellipse(0, 0, 13.5, 11.5, 0, 0, TAU); g.fill();
    g.fillStyle = '#c49b60'; g.beginPath(); g.ellipse(0, -.8, 11, 9.2, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(247, 219, 160, .55)'; g.beginPath(); g.ellipse(-2.5, -3.4, 6, 3.3, -.2, 0, TAU); g.fill();
    g.strokeStyle = '#6b4632'; g.lineWidth = 1.8; g.beginPath(); g.arc(0, -.5, 7, .2, 2.4); g.stroke();
    circle(g, 3, 3, 2.4, '#65bfb3', '#2b211c', 1.2);
    g.restore();

    /* 颈巾 */
    ellipse(g, 1, -52.5, 17, 7, '#a93d33', '#24171b', 2.2, -.06);
    g.strokeStyle = 'rgba(255, 158, 108, .55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11, -54); g.quadraticCurveTo(0, -49, 12, -53); g.stroke();

    /* 头 */
    g.save(); g.translate(8 + pose.headDx, -77 + pose.headDy); g.rotate(pose.headTilt);
    drawXuanHead(g);
    g.restore();
    g.restore();
  }

  function drawPlayerSlashFx(g, p) {
    var a = p.actionTime;
    if (p.action === 'attack') {
      var st = p.attackStage;
      if (st === 1) {
        var hs = .085, he = .19, dur = .36;
        if (a >= hs - .025 && a <= he + .09) {
          var u = clamp((a - (hs - .025)) / (he - (hs - .025)), 0, 1);
          var tip = lerp(-2.42, -.05, easeOut(u));
          var fade = clamp(1 - Math.max(0, a - he) / .1, .0, 1);
          var alpha = (.35 + .65 * Math.min(1, u * 2)) * fade;
          arcSlash(g, 9, -88, 105, -2.42, tip, 24, '#ffb962', alpha * .8, '#fff2cc');
          arcSlash(g, 9, -88, 87, -2.22, Math.min(tip, -.2), 5, '#ffdd9f', alpha * .6, null);
          /* 后段细尘 */
          g.save(); g.globalAlpha = .25 * fade; g.strokeStyle = '#ffe4b1'; g.lineWidth = 2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(94, -80 + (1 - u) * 40); g.lineTo(128, -66 + (1 - u) * 34); g.stroke(); g.restore();
        }
      } else if (st === 2) {
        var hs2 = .105, he2 = .215;
        if (a >= hs2 - .025 && a <= he2 + .085) {
          var u2 = clamp((a - (hs2 - .025)) / (he2 - (hs2 - .025)), 0, 1);
          var tip2 = lerp(.7, -1.43, easeOut(u2));
          var fade2 = clamp(1 - Math.max(0, a - he2) / .09, 0, 1);
          var alpha2 = (.35 + .65 * Math.min(1, u2 * 2)) * fade2;
          arcSlash(g, 8, -84, 110, .68, tip2, 21, '#ffd078', alpha2 * .85, '#fff5d8');
          arcSlash(g, 8, -84, 90, .46, Math.max(tip2, -.9), 4.5, '#ffeab6', alpha2 * .7, null);
        }
      } else if (st === 3) {
        var hs3 = .12, he3 = .235;
        if (a >= hs3 - .015 && a <= he3 + .095) {
          var u3 = clamp((a - (hs3 - .015)) / (he3 - (hs3 - .015)), 0, 1);
          var fade3 = clamp(1 - Math.max(0, a - he3) / .1, 0, 1);
          var len = lerp(52, 226, easeOut(u3));
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade3 * .72;
          var lg = g.createLinearGradient(26, 0, 26 + len, 0);
          lg.addColorStop(0, 'rgba(255, 226, 160, 0)'); lg.addColorStop(.35, 'rgba(255, 200, 112, .72)'); lg.addColorStop(1, 'rgba(255, 242, 210, .95)');
          g.fillStyle = lg;
          g.beginPath(); g.moveTo(34, -94); g.quadraticCurveTo(26 + len * .62, -108, 26 + len, -88); g.quadraticCurveTo(26 + len * .6, -76, 34, -78); g.closePath(); g.fill();
          g.globalAlpha = fade3 * .9; g.strokeStyle = '#fff6db'; g.lineWidth = 3; g.lineCap = 'round';
          g.beginPath(); g.moveTo(46, -87); g.lineTo(26 + len * .92, -87); g.stroke();
          g.strokeStyle = 'rgba(255, 207, 130, .6)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(30, -64); g.lineTo(26 + len * .72, -69); g.moveTo(32, -111); g.lineTo(26 + len * .7, -105); g.stroke();
          g.restore();
        }
      } else if (st === 4) {
        var hs4 = .205, he4 = .32;
        if (a >= hs4 - .02 && a <= he4 + .16) {
          var u4 = clamp((a - (hs4 - .02)) / (he4 - (hs4 - .02)), 0, 1);
          var tip4 = lerp(-2.18, .68, easeInOut(u4));
          var fade4 = clamp(1 - Math.max(0, a - he4) / .16, 0, 1);
          var alpha4 = (.4 + .6 * Math.min(1, u4 * 2.2)) * fade4;
          arcSlash(g, 10, -89, 130, -2.18, tip4, 31, '#ffaf58', alpha4 * .86, '#fff4d4');
          arcSlash(g, 10, -89, 108, -2.0, Math.min(tip4, .42), 6, '#ffe6b4', alpha4 * .8, null);
        }
      }
    } else if (p.action === 'skill') {
      var ks = p.skill;
      if (a >= ks.hitStart - .07 && a <= ks.hitEnd + .13) {
        var u5 = clamp((a - (ks.hitStart - .07)) / (ks.hitEnd - (ks.hitStart - .07)), 0, 1);
        var tip5 = lerp(-2.55, .47, easeOut(u5));
        var fade5 = clamp(1 - Math.max(0, a - ks.hitEnd) / .13, 0, 1);
        var alpha5 = (.45 + .55 * Math.min(1, u5 * 1.8)) * fade5;
        arcSlash(g, 10, -87, 142, -2.55, tip5, 37, '#ff6b43', alpha5 * .5, null);
        arcSlash(g, 10, -87, 139, -2.5, tip5, 23, '#ffb055', alpha5 * .9, '#fff1c8');
        arcSlash(g, 10, -87, 114, -2.24, Math.min(tip5, .25), 5.5, '#fff6dc', alpha5 * .85, null);
        /* 爆裂的流火 */
        g.save(); g.globalCompositeOperation = 'lighter';
        for (var fi = 0; fi < 6; fi++) {
          var fa = -2.1 + fi * .48 + Math.sin(p.animTime * 20 + fi) * .06;
          var rr2 = 146 + Math.sin(p.animTime * 15 + fi * 2) * 10;
          var fx2 = 10 + Math.cos(fa) * rr2, fy2 = -87 + Math.sin(fa) * rr2;
          g.globalAlpha = alpha5 * (.45 + .25 * Math.sin(fi * 3 + p.animTime * 14));
          ellipse(g, fx2, fy2, 10, 4.2, '#ffcf7e', null, 0, fa + .6);
        }
        g.restore();
      }
    }
  }

  function drawXuanPlayer(g, p, opts) {
    opts = opts || {};
    if (opts.ghost) {
      g.save(); g.globalAlpha *= (opts.alpha === undefined ? .32 : opts.alpha);
      g.translate(p.x, p.y);
      g.scale(p.face || 1, 1);
      var gp = playerPose(p);
      /* 残影以青蓝辉光覆染 */
      drawPlayerLocal(g, p, gp, true);
      g.restore();
      return;
    }
    shadow(g, p.x, p.y + (p.y < Z.GROUND ? 8 : 0), 33);
    g.save();
    g.translate(p.x, p.y);
    if (p.invuln > 0 && p.action !== 'dodge' && p.action !== 'hurt' && p.action !== 'dead') {
      if (Math.floor(p.animTime * 24) % 2 === 0) g.globalAlpha *= .68;
    }
    /* PERF-02：受击闪白不再用逐帧 ctx.filter，改为绘制后的缓存高光叠加（见 Z.Flash）。 */
    if (p.action === 'dead') {
      var collapse = easeOut(clamp((p.deadTime - .1) / .42, 0, 1));
      var fade = clamp(1 - (p.deadTime - .84) / .42, 0, 1);
      g.globalAlpha *= fade;
      g.translate(-3, 3);
      g.rotate(-collapse * 1.28);
    }
    if (p.action === 'dodge' && p.actionTime < .25) {
      g.globalAlpha *= .86;
    }
    g.scale(p.face, 1);
    var pose = playerPose(p);
    drawPlayerLocal(g, p, pose, false);
    if (!(p.action === 'dead' && p.deadTime > .35)) drawPlayerSlashFx(g, p);
    g.restore();
    Z.Flash.hurt(g, p);
  }

  /* CHAR-01：角色美术按 HERO_ART[heroId] 分派；玄猿原绘制注册为 xuanyuan。新角色美术在 CHAR-03/05 注册，未注册前回退玄猿绘制。 */
  if (typeof Z.registerHeroArt === 'function') {
    Z.registerHeroArt('xuanyuan', {
      draw: function (g, p, opts) { drawXuanPlayer(g, p, opts); },
      portrait: drawXuanHead
    });
  }
  Actors.drawPlayer = function (g, p, opts) {
    var art = p && p.heroId && Z.HERO_ART ? Z.HERO_ART[p.heroId] : null;
    if (art && typeof art.draw === 'function') { art.draw(g, p, opts || {}); return; }
    drawXuanPlayer(g, p, opts);
  };

  Actors._helpers = { rr: rr, ellipse: ellipse, circle: circle, poly: poly, path: path, shadow: shadow, arcSlash: arcSlash, lerp: lerp, clamp: clamp, easeOut: easeOut, easeInOut: easeInOut };
})();
