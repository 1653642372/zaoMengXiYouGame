/* 造梦西游 V1.0 — 孙悟空程序化美术（CHAR-03：全套状态、残影、HUD 头像/选人卡） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  var A = Z.Actors;
  if (!A || !A._helpers || typeof Z.registerHeroArt !== 'function') {
    throw new Error('js/heroart-wukong.js 必须在 actors.js 之后加载。');
  }
  var H = A._helpers;
  var TAU = Math.PI * 2;
  var lerp = H.lerp, clamp = H.clamp, easeOut = H.easeOut, easeInOut = H.easeInOut;
  var rr = H.rr, ellipse = H.ellipse, circle = H.circle, path = H.path, shadow = H.shadow, arcSlash = H.arcSlash;

  var C = {
    outline: '#1b1215', fur: '#c98a3c', furDark: '#8f5729', furLight: '#e8b566',
    cream: '#f4d79d', creamLight: '#fff1c9', creamDark: '#d8b174',
    gold: '#f0bd4f', goldLight: '#ffe7a3', goldDark: '#b67a2c',
    red: '#c83e32', redDark: '#812621', redLight: '#e86245',
    boot: '#e0b25c', bootDark: '#8d5528'
  };

  /* ============================================================
     姿态：待机、跑动、起跳/下落、四段、技能、闪避、受击、倒地
     ============================================================ */
  function wukongPose(p) {
    var t = p.animTime, a = p.actionTime;
    var breathe = Math.sin(t * 2.4);
    var pose = {
      hipY: -58 + breathe * 1.6, lean: Math.sin(t * 1.2) * .015,
      headDx: 0, headDy: breathe * 1.1, headTilt: .02 * Math.sin(t * 1.7),
      frontFoot: [12, 0], backFoot: [-14, 0], kneeFront: 9, kneeBack: -8,
      frontHand: [30, -45 + breathe * 1.5], backHand: [-10, -18 + breathe * 1.2],
      elbowFront: 9, elbowBack: -8,
      staffAngle: -Math.PI / 2 + .014 * Math.sin(t * 1.5), staffGrip: [31, -45 + breathe * 1.6], twoHands: false,
      tailStream: 0, tailLift: 0, scarfPower: .78, strideAmp: 0
    };

    if (p.action === 'attack') {
      var st = p.attackStage;
      if (st === 1) {
        var hs = .075, he = .17, dur = .34;
        if (a < hs) {
          var e1 = easeOut(a / hs);
          pose.lean = lerp(0, -.12, e1); pose.hipY = lerp(-58, -55, e1);
          pose.staffAngle = lerp(-1.57, -2.36, e1); pose.staffGrip = [lerp(31, 9, e1), lerp(-45, -45, e1)];
          pose.frontFoot = [lerp(12, 16, e1), 0]; pose.backFoot = [lerp(-14, -17, e1), 0]; pose.twoHands = true;
        } else if (a <= he) {
          var e2 = easeOut((a - hs) / (he - hs));
          pose.lean = lerp(-.12, .20, e2); pose.hipY = lerp(-55, -59, e2);
          pose.staffAngle = lerp(-2.36, -.04, e2); pose.staffGrip = [lerp(9, 30, e2), lerp(-45, -43, e2)];
          pose.frontFoot = [lerp(16, 23, e2), 0]; pose.backFoot = [lerp(-17, -11, e2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.35; pose.tailStream = .35;
        } else {
          var e3 = easeInOut(clamp((a - he) / (dur - he), 0, 1));
          pose.lean = lerp(.20, .04, e3); pose.hipY = lerp(-59, -58, e3);
          pose.staffAngle = lerp(-.04, -.62, e3); pose.staffGrip = [lerp(30, 31, e3), lerp(-43, -45, e3)];
          pose.frontFoot = [lerp(23, 13, e3), 0]; pose.backFoot = [lerp(-11, -14, e3), 0]; pose.twoHands = e3 < .5;
          pose.scarfPower = lerp(1.35, .82, e3);
        }
      } else if (st === 2) {
        var hs2 = .095, he2 = .20, dur2 = .38;
        if (a < hs2) {
          var f1 = easeOut(a / hs2);
          pose.lean = lerp(0, .18, f1); pose.hipY = lerp(-58, -53, f1);
          pose.staffAngle = lerp(-1.57, .68, f1); pose.staffGrip = [lerp(31, 21, f1), lerp(-45, -28, f1)];
          pose.frontFoot = [lerp(12, 21, f1), 0]; pose.backFoot = [lerp(-14, -16, f1), 0]; pose.twoHands = true;
        } else if (a <= he2) {
          var f2 = easeOut((a - hs2) / (he2 - hs2));
          pose.lean = lerp(.18, -.16, f2); pose.hipY = lerp(-53, -60, f2);
          pose.staffAngle = lerp(.68, -1.42, f2); pose.staffGrip = [lerp(21, 28, f2), lerp(-28, -52, f2)];
          pose.frontFoot = [lerp(21, 14, f2), 0]; pose.backFoot = [lerp(-16, -13, f2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.45; pose.tailLift = .22;
        } else {
          var f3 = easeInOut(clamp((a - he2) / (dur2 - he2), 0, 1));
          pose.lean = lerp(-.16, .03, f3); pose.hipY = lerp(-60, -58, f3);
          pose.staffAngle = lerp(-1.42, -1.52, f3); pose.staffGrip = [lerp(28, 31, f3), lerp(-52, -45, f3)];
          pose.frontFoot = [lerp(14, 12, f3), 0]; pose.backFoot = [lerp(-13, -14, f3), 0]; pose.twoHands = f3 < .5;
          pose.scarfPower = lerp(1.45, .82, f3);
        }
      } else if (st === 3) {
        var hs3 = .11, he3 = .22, dur3 = .42;
        if (a < hs3) {
          var g1 = easeOut(a / hs3);
          pose.lean = lerp(0, -.15, g1); pose.hipY = lerp(-58, -54, g1);
          pose.staffAngle = lerp(-1.57, -.02, g1); pose.staffGrip = [lerp(31, 1, g1), lerp(-45, -42, g1)];
          pose.frontFoot = [lerp(12, 18, g1), 0]; pose.backFoot = [lerp(-14, -23, g1), 0]; pose.twoHands = true;
        } else if (a <= he3) {
          var g2 = easeOut((a - hs3) / (he3 - hs3));
          pose.lean = lerp(-.15, .30, g2); pose.hipY = lerp(-54, -57, g2);
          pose.staffAngle = lerp(-.02, .02, g2); pose.staffGrip = [lerp(1, 47, g2), lerp(-42, -42, g2)];
          pose.frontFoot = [lerp(18, 30, g2), 0]; pose.backFoot = [lerp(-23, -16, g2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.65; pose.tailStream = 1.0;
        } else {
          var g3 = easeInOut(clamp((a - he3) / (dur3 - he3), 0, 1));
          pose.lean = lerp(.30, .05, g3); pose.hipY = lerp(-57, -58, g3);
          pose.staffAngle = lerp(.02, -1.28, g3); pose.staffGrip = [lerp(47, 31, g3), lerp(-42, -45, g3)];
          pose.frontFoot = [lerp(30, 13, g3), 0]; pose.backFoot = [lerp(-16, -14, g3), 0]; pose.twoHands = g3 < .6;
          pose.scarfPower = lerp(1.65, .82, g3); pose.tailStream = lerp(1.0, 0, g3);
        }
      } else if (st === 4) {
        var hs4 = .19, he4 = .31, dur4 = .60;
        if (a < hs4) {
          var h1 = easeOut(a / hs4);
          pose.lean = lerp(0, -.17, h1); pose.hipY = lerp(-58, -55, h1);
          pose.staffAngle = lerp(-1.57, -2.28, h1); pose.staffGrip = [lerp(31, 11, h1), lerp(-45, -51, h1)];
          pose.frontFoot = [lerp(12, 19, h1), 0]; pose.backFoot = [lerp(-14, -19, h1), 0]; pose.twoHands = true;
        } else if (a <= he4) {
          var h2 = easeInOut((a - hs4) / (he4 - hs4));
          pose.lean = lerp(-.17, .38, h2); pose.hipY = lerp(-55, -46, h2);
          pose.staffAngle = lerp(-2.28, .68, h2); pose.staffGrip = [lerp(11, 26, h2), lerp(-51, -13, h2)];
          pose.frontFoot = [lerp(19, 27, h2), 0]; pose.backFoot = [lerp(-19, -21, h2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.75; pose.tailStream = .9; pose.tailLift = .22;
        } else {
          var h3 = easeOut(clamp((a - he4) / (dur4 - he4), 0, 1));
          pose.lean = lerp(.38, .05, h3); pose.hipY = lerp(-46, -58, h3);
          pose.staffAngle = lerp(.68, -1.14, h3); pose.staffGrip = [lerp(26, 31, h3), lerp(-13, -44, h3)];
          pose.frontFoot = [lerp(27, 13, h3), 0]; pose.backFoot = [lerp(-21, -14, h3), 0]; pose.twoHands = h3 < .55;
          pose.scarfPower = lerp(1.75, .82, h3); pose.tailStream = lerp(.9, 0, h3);
        }
      }
    } else if (p.action === 'skill') {
      var ksdur = p.skill.duration, khs = p.skill.hitStart, khe = p.skill.hitEnd;
      if (a < khs) {
        var k1 = easeOut(a / khs);
        pose.lean = lerp(0, -.16, k1); pose.hipY = lerp(-58, -53, k1);
        pose.staffAngle = lerp(-1.57, -2.62, k1); pose.staffGrip = [lerp(31, 7, k1), lerp(-45, -44, k1)];
        pose.frontFoot = [lerp(12, 17, k1), 0]; pose.backFoot = [lerp(-14, -19, k1), 0]; pose.twoHands = true;
        pose.scarfPower = lerp(.78, 1.35, k1);
      } else if (a <= khe) {
        var k2 = easeOut((a - khs) / (khe - khs));
        pose.lean = lerp(-.16, .34, k2); pose.hipY = lerp(-53, -58, k2);
        pose.staffAngle = lerp(-2.62, .50, k2); pose.staffGrip = [lerp(7, 31, k2), lerp(-44, -42, k2)];
        pose.frontFoot = [lerp(17, 29, k2), 0]; pose.backFoot = [lerp(-19, -20, k2), 0]; pose.twoHands = true;
        pose.scarfPower = 2.15; pose.tailStream = 1.35; pose.tailLift = .22;
      } else {
        var k3 = easeInOut(clamp((a - khe) / (ksdur - khe), 0, 1));
        pose.lean = lerp(.34, .05, k3); pose.hipY = lerp(-58, -58, k3);
        pose.staffAngle = lerp(.50, -.74, k3); pose.staffGrip = [lerp(31, 31, k3), lerp(-42, -45, k3)];
        pose.frontFoot = [lerp(29, 13, k3), 0]; pose.backFoot = [lerp(-20, -14, k3), 0]; pose.twoHands = k3 < .5;
        pose.scarfPower = lerp(2.15, .82, k3); pose.tailStream = lerp(1.35, 0, k3);
      }
    } else if (p.action === 'dodge') {
      pose.lean = .36; pose.hipY = -48; pose.headDy = 2.5; pose.headDx = 1;
      pose.frontFoot = [27, 0]; pose.backFoot = [-24, 2];
      pose.staffAngle = -2.78; pose.staffGrip = [4, -35]; pose.frontHand = [4, -35]; pose.backHand = [-20, -37];
      pose.kneeFront = 13; pose.kneeBack = -12;
      pose.scarfPower = 2.5; pose.tailStream = 2.3; pose.tailLift = .12;
    } else if (p.action === 'hurt') {
      var hee = clamp(a / .3, 0, 1);
      pose.lean = lerp(-.34, -.12, hee); pose.hipY = lerp(-55, -57, hee);
      pose.headDx = -2; pose.headDy = 2.5; pose.headTilt = -.13 * (1 - hee);
      pose.frontFoot = [16, -5]; pose.backFoot = [-21, 0];
      pose.staffAngle = -2.15; pose.staffGrip = [18, -43]; pose.backHand = [-22, -28];
      pose.scarfPower = 1.2; pose.tailLift = .4;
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
        pose.scarfPower = 1.55; pose.tailStream = .55; pose.tailLift = 1.0;
      } else {
        pose.hipY = -58; pose.lean = .04; pose.headDy = 0;
        pose.frontFoot = [19, -10]; pose.backFoot = [-17, 0]; pose.kneeFront = 12; pose.kneeBack = -9;
        pose.staffAngle = -2.64; pose.staffGrip = [17, -36]; pose.backHand = [-21, -34];
        pose.scarfPower = 1.85; pose.tailStream = .7; pose.tailLift = .85;
      }
    } else if (Math.abs(p.vx) > 38) {
      var phase = p.runTime * 6.2 + .45;
      var sn = Math.sin(phase), cs = Math.cos(phase);
      var amp = clamp(Math.abs(p.vx) / 330, .35, 1);
      pose.lean = .16; pose.hipY = -58 - Math.abs(sn) * 2.5 * amp;
      pose.frontFoot = [sn * 19 * amp, -Math.max(0, cs) * 24 * amp];
      pose.backFoot = [-sn * 19 * amp, -Math.max(0, -cs) * 24 * amp];
      pose.kneeFront = 9 + 9 * amp * Math.max(0, sn); pose.kneeBack = -8 - 9 * amp * Math.max(0, -sn);
      pose.staffAngle = -2.45 + .08 * sn; pose.staffGrip = [13, -39 + 2 * sn];
      pose.frontHand = [13, -39 + 2 * sn]; pose.backHand = [-6 - 4 * sn, -24 - 3 * sn];
      pose.scarfPower = 1.85; pose.tailStream = 1.35; pose.tailLift = .35;
    }
    return pose;
  }

  function drawLeg(g, hip, foot, bend, thigh, shin, boot) {
    var mx = (hip[0] + foot[0]) * .5 + bend * .7;
    var my = (hip[1] + foot[1]) * .5 - 1;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = C.outline; g.lineWidth = 16.5;
    g.beginPath(); g.moveTo(hip[0], hip[1]); g.quadraticCurveTo(mx, my, foot[0], foot[1] - 3); g.stroke();
    g.strokeStyle = thigh; g.lineWidth = 11.8;
    g.beginPath(); g.moveTo(hip[0], hip[1]); g.quadraticCurveTo(mx, my, lerp(hip[0], foot[0], .55), lerp(hip[1], foot[1], .55)); g.stroke();
    g.strokeStyle = shin; g.lineWidth = 10.6;
    g.beginPath(); g.moveTo(lerp(hip[0], foot[0], .5) + bend * .2, lerp(hip[1], foot[1], .5)); g.quadraticCurveTo(lerp(mx, foot[0], .7), my + 3, foot[0], foot[1] - 3); g.stroke();
    var bx = lerp(lerp(hip[0], foot[0], .5) + bend * .2, foot[0], .62);
    var by = lerp(lerp(hip[1], foot[1], .5), foot[1] - 3, .62);
    g.strokeStyle = C.gold; g.lineWidth = 3.2; g.beginPath(); g.moveTo(bx - 5, by - 1); g.lineTo(bx + 4, by + 2); g.stroke();
    g.save(); g.translate(foot[0], foot[1] - 4);
    g.fillStyle = C.outline; g.beginPath(); g.ellipse(0, 0, 11.6, 6.9, 0.04, 0, TAU); g.fill();
    g.fillStyle = boot;
    g.beginPath(); g.moveTo(-8, -2.2); g.quadraticCurveTo(1, -7, 11, -2.4); g.quadraticCurveTo(8, 3.4, -7, 2.3); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255, 241, 201, .62)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6, 1.4); g.lineTo(8, 1.2); g.stroke();
    g.restore(); g.restore();
  }

  function drawArm(g, shoulder, hand, bend, colors) {
    var sx = shoulder[0], sy = shoulder[1], hx = hand[0], hy = hand[1];
    var dx = hx - sx, dy = hy - sy;
    var len = Math.max(1, Math.hypot(dx, dy));
    var nx = -dy / len, ny = dx / len;
    var mx = (sx + hx) * .5 + nx * bend, my = (sy + hy) * .5 + ny * bend;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = C.outline; g.lineWidth = colors.outline || 15;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    g.strokeStyle = colors.fur; g.lineWidth = (colors.outline || 15) - 4.2;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    var wx = lerp(lerp(sx, mx, .72), hx, .25), wy = lerp(lerp(sy, my, .72), hy, .25);
    g.strokeStyle = colors.wrap || C.red; g.lineWidth = (colors.outline || 15) - 3;
    g.beginPath(); g.moveTo(wx - nx * 2, wy - ny * 2); g.lineTo(wx + nx * 5, wy + ny * 5); g.stroke();
    g.strokeStyle = 'rgba(255, 226, 157, .78)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(wx - nx * 1, wy - ny * 1); g.lineTo(wx + nx * 4.5, wy + ny * 4.5); g.stroke();
    g.fillStyle = C.outline; g.beginPath(); g.arc(hx, hy, 6.8, 0, TAU); g.fill();
    g.fillStyle = colors.hand || '#f0c98e'; g.beginPath(); g.arc(hx, hy, 4.9, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .25)'; g.beginPath(); g.arc(hx - 1.5, hy - 1.5, 1.8, 0, TAU); g.fill();
    g.restore();
  }

  /* 如意金箍棒：朱红棒身、两端金箍与云纹端头，区别于玄猿的木棍。 */
  function drawRuyiStaff(g, grip, angle, length) {
    g.save(); g.translate(grip[0], grip[1]); g.rotate(angle);
    var top = length * .42, bottom = -length * .58;
    g.lineCap = 'round';
    g.strokeStyle = C.outline; g.lineWidth = 9.5;
    g.beginPath(); g.moveTo(bottom, 0); g.lineTo(top, 0); g.stroke();
    g.strokeStyle = '#8f2f27'; g.lineWidth = 5.8;
    g.beginPath(); g.moveTo(bottom + 2, 0); g.lineTo(top - 2, 0); g.stroke();
    g.strokeStyle = 'rgba(255, 205, 112, .62)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(bottom + 7, -1.4); g.lineTo(top - 10, -1.4); g.stroke();
    var bands = [bottom + 18, -32, -18, top - 34, top - 18];
    for (var i = 0; i < bands.length; i++) {
      g.strokeStyle = i % 2 === 0 ? C.gold : C.redLight; g.lineWidth = 7;
      g.beginPath(); g.moveTo(bands[i], 0); g.lineTo(bands[i] + (i % 2 === 0 ? 4 : 2.5), 0); g.stroke();
    }
    g.fillStyle = C.gold; g.strokeStyle = C.outline; g.lineWidth = 2;
    rr(g, bottom - 6, -6, 16, 12, 3); g.fill(); g.stroke();
    rr(g, top - 10, -6, 16, 12, 3); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255, 247, 205, .72)'; g.fillRect(bottom - 2, -3, 8, 1.6); g.fillRect(top - 6, -3, 8, 1.6);
    /* 端头小云纹 */
    g.strokeStyle = C.goldDark; g.lineWidth = 1.5;
    g.beginPath(); g.arc(top - 2, 0, 3.2, -.9, 1.5); g.stroke();
    g.beginPath(); g.arc(bottom + 2, 0, 3.2, 2.2, 4.6); g.stroke();
    g.restore();
  }

  /* 孙悟空头部：金毛、桃心脸谱、金箍与凤翅翎羽；同时供 HUD 头像/选人卡调用。 */
  function drawWukongHead(g, t, compact) {
    t = t || 0;
    var sway = Math.sin(t * 4.2) * 2.4;
    var compactMode = !!compact;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';

    /* 凤翅翎羽（先画在头后） */
    function feather(x0, y0, cx, cy, x1, y1, w) {
      g.strokeStyle = C.outline; g.lineWidth = w + 3;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
      g.strokeStyle = C.red; g.lineWidth = w;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
      g.strokeStyle = 'rgba(255, 211, 104, .9)'; g.lineWidth = Math.max(1.2, w * .34);
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy - 1, x1, y1); g.stroke();
      circle(g, x1, y1, w * .58, C.gold, C.outline, 1.4);
    }
    if (compactMode) {
      feather(-8, -14, -22 + sway * .4, -30, -34 + sway, -42, 2.8);
      feather(-2, -15, -12 + sway * .4, -36, -22 + sway, -51, 2.8);
    } else {
      feather(-8, -14, -28 + sway * .6, -40, -50 + sway, -66, 4.2);
      feather(-2, -15, -15 + sway * .6, -46, -27 + sway, -86, 4.2);
    }

    /* 后耳 */
    ellipse(g, -20, -1, 7.4, 9.6, C.furDark, C.outline, 2.4, -.35);
    ellipse(g, -20, -1, 3.4, 5.2, 'rgba(255, 202, 150, .55)', null, 0, -.35);
    ellipse(g, 18, -2, 6.2, 8.8, C.furDark, C.outline, 2.2, .25);

    /* 头部金毛 */
    ellipse(g, 0, 0, 20, 19, C.fur, C.outline, 3);
    path(g, C.furDark, null, 0, function (c) {
      c.moveTo(-19, -7); c.quadraticCurveTo(-24, -24, -7, -21); c.quadraticCurveTo(-5, -29, 6, -22);
      c.quadraticCurveTo(14, -27, 18, -16); c.quadraticCurveTo(4, -22, -9, -15); c.closePath();
    });
    g.strokeStyle = 'rgba(255, 221, 150, .35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-17, -15); g.quadraticCurveTo(-9, -23, -2, -22); g.stroke();

    /* 桃心脸谱 */
    path(g, C.cream, '#3a2118', 2.2, function (c) {
      c.moveTo(-7, -12); c.quadraticCurveTo(6, -19, 17, -10); c.quadraticCurveTo(25, -2, 18, 8);
      c.quadraticCurveTo(15, 17, 3, 15); c.quadraticCurveTo(-8, 10, -7, -12); c.closePath();
    });
    ellipse(g, 13, 8, 10.6, 8.5, C.creamLight, '#3a2118', 2, .12);
    /* 鼻与嘴 */
    path(g, '#4a2c24', null, 0, function (c) {
      c.moveTo(15, 4); c.quadraticCurveTo(22, 3, 23, 7); c.quadraticCurveTo(20, 10, 15, 7); c.closePath();
    });
    g.strokeStyle = '#4a2c24'; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(16, 11); g.quadraticCurveTo(20, 13, 24, 10); g.stroke();
    g.beginPath(); g.moveTo(12, 14); g.quadraticCurveTo(17, 17, 21, 14); g.stroke();
    /* 眼睛与眉 */
    path(g, '#2a1818', null, 0, function (c) { c.moveTo(1, -3); c.quadraticCurveTo(8, -7.5, 15, -3.5); c.quadraticCurveTo(9, -.3, 1, -3); c.closePath(); });
    circle(g, 9.2, -3.7, 2.8, '#ffd05a', '#2a1818', 1);
    circle(g, 9.8, -3.7, 1.1, '#241719', null, 0);
    circle(g, 8.5, -4.5, .8, '#fff6d6', null, 0);
    g.strokeStyle = '#7d221d'; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(-2, -11); g.quadraticCurveTo(8, -15, 18, -9); g.stroke();
    /* 腮边绒毛 */
    path(g, 'rgba(143, 87, 41, .9)', null, 0, function (c) { c.moveTo(-9, -11); c.lineTo(-14, -1); c.lineTo(-8, -4); c.lineTo(-12, 8); c.lineTo(-3, 6); c.closePath(); });

    /* 金箍：双道金边 + 中央红宝石 */
    g.strokeStyle = C.outline; g.lineWidth = 7.6;
    g.beginPath(); g.moveTo(-20, -13.5); g.quadraticCurveTo(-1, -24, 19, -12); g.stroke();
    g.strokeStyle = C.gold; g.lineWidth = 4.8;
    g.beginPath(); g.moveTo(-20, -13.5); g.quadraticCurveTo(-1, -24, 19, -12); g.stroke();
    g.strokeStyle = 'rgba(255, 248, 214, .88)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-14, -17.5); g.quadraticCurveTo(-1, -24, 13, -16.5); g.stroke();
    g.save(); g.translate(4, -19); g.rotate(Math.PI / 4);
    g.fillStyle = C.gold; g.strokeStyle = C.outline; g.lineWidth = 2;
    rr(g, -5.2, -5.2, 10.4, 10.4, 2); g.fill(); g.stroke();
    g.fillStyle = C.red; rr(g, -2.6, -2.6, 5.2, 5.2, 1); g.fill();
    g.fillStyle = 'rgba(255, 240, 190, .7)'; g.fillRect(-1.8, -1.8, 1.6, 1.6);
    g.restore();
    /* 金箍两侧小卷云 */
    g.strokeStyle = C.goldLight; g.lineWidth = 2;
    g.beginPath(); g.arc(-9, -18, 3.2, 2.2, 5.6); g.stroke();
    g.beginPath(); g.arc(15, -16, 2.8, 2.2, 5.4); g.stroke();
    g.restore();
  }

  function drawWukongLocal(g, p, pose, ghost) {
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
    g.beginPath(); tail(g); g.strokeStyle = C.outline; g.lineWidth = 14; g.stroke();
    g.beginPath(); tail(g); g.strokeStyle = C.furDark; g.lineWidth = 9.5; g.stroke();
    g.beginPath(); tail(g); g.strokeStyle = C.furLight; g.lineWidth = 4.4; g.stroke();
    g.restore();

    /* 双腿：赤红裤、金护胫、金靴 */
    drawLeg(g, [-7, hipY + 5], pose.backFoot, pose.kneeBack, '#6f2824', '#c48a38', C.bootDark);
    drawLeg(g, [6, hipY + 5], pose.frontFoot, pose.kneeFront, '#8c322b', '#e0ac4c', C.boot);

    g.save(); g.translate(0, hipY); g.rotate(pose.lean);
    var staffDx = Math.cos(pose.staffAngle), staffDy = Math.sin(pose.staffAngle);
    var handF = pose.frontHand, handB = pose.backHand;
    if (pose.twoHands) {
      handF = pose.staffGrip;
      handB = [pose.staffGrip[0] - staffDx * 25, pose.staffGrip[1] - staffDy * 25];
    }

    /* 红披巾（身后） */
    var wind = pose.scarfPower;
    var wave1 = Math.sin(t * 8.4) * 5 + Math.sin(t * 13 + .6) * 2.2;
    var wave2 = Math.sin(t * 9.2 + 1.2) * 4 + Math.sin(t * 11.4) * 2;
    for (var sb = 1; sb >= 0; sb--) {
      var startY = -50 + sb * 5;
      var len1 = 28 + wind * 26 + sb * 5;
      var len2 = 46 + wind * 52 + sb * 8;
      g.save(); g.lineCap = 'round';
      g.strokeStyle = C.outline; g.lineWidth = 10.5 - sb * 2;
      g.beginPath(); g.moveTo(-4, startY); g.bezierCurveTo(-len1 * .5, startY + 4 + wave1, -len1, startY + 9 - wave1, -len2, startY + 2 - wave2 - sb * 8); g.stroke();
      g.strokeStyle = sb ? C.redDark : C.red; g.lineWidth = 6.8 - sb * 1.6;
      g.beginPath(); g.moveTo(-4, startY); g.bezierCurveTo(-len1 * .5, startY + 4 + wave1, -len1, startY + 9 - wave1, -len2, startY + 2 - wave2 - sb * 8); g.stroke();
      g.strokeStyle = 'rgba(255, 214, 128, .62)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-12, startY); g.bezierCurveTo(-len1 * .55, startY + 3 + wave1, -len1, startY + 7 - wave1, -len2 + 7, startY + 2 - wave2 - sb * 8); g.stroke();
      g.restore();
    }

    /* 远侧手臂 */
    drawArm(g, [-11, -45], handB, pose.elbowBack, { outline: 14, fur: C.furDark, wrap: C.redDark, hand: C.creamDark });

    /* 下摆战裙 */
    path(g, '#7c2824', C.outline, 2.6, function (c) {
      c.moveTo(-16, -4); c.lineTo(14, -5); c.quadraticCurveTo(23, 10, 19, 22); c.lineTo(9, 15); c.lineTo(2, 25);
      c.lineTo(-5, 14); c.lineTo(-14, 23); c.lineTo(-23, 13); c.closePath();
    });
    g.strokeStyle = 'rgba(240, 189, 79, .9)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-20, 14); g.lineTo(-14, 19); g.moveTo(16, 16); g.lineTo(20, 12); g.stroke();
    path(g, C.gold, null, 0, function (c) { c.moveTo(-4, -3); c.lineTo(8, -3); c.lineTo(11, 13); c.lineTo(2, 20); c.lineTo(-3, 10); c.closePath(); });
    g.strokeStyle = 'rgba(255, 247, 205, .65)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(1, 1); g.lineTo(3, 17); g.stroke();

    /* 躯干：米白底甲 + 金色胸甲 + 红绶带 */
    path(g, '#e7c98a', C.outline, 3, function (c) {
      c.moveTo(-20, -50); c.quadraticCurveTo(-25, -27, -15, -4); c.quadraticCurveTo(0, 3, 16, -4);
      c.quadraticCurveTo(25, -27, 20, -51); c.quadraticCurveTo(0, -59, -20, -50); c.closePath();
    });
    path(g, C.gold, C.outline, 2.2, function (c) {
      c.moveTo(-15, -47); c.quadraticCurveTo(0, -54, 15, -46); c.lineTo(13, -25);
      c.quadraticCurveTo(0, -18, -12, -25); c.closePath();
    });
    g.strokeStyle = 'rgba(255, 247, 205, .55)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-11, -44); g.quadraticCurveTo(0, -49, 11, -43); g.stroke();
    g.strokeStyle = C.red; g.lineWidth = 5.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-17, -49); g.quadraticCurveTo(2, -37, 16, -18); g.stroke();
    g.strokeStyle = C.goldLight; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-16, -50); g.quadraticCurveTo(3, -38, 17, -19); g.stroke();
    circle(g, 4, -31, 4.2, C.goldLight, C.outline, 1.6);
    circle(g, 4, -31, 1.6, C.red, null, 0);

    /* 腰带与金扣 */
    g.fillStyle = C.outline; rr(g, -17, -11, 34, 10.5, 4); g.fill();
    g.fillStyle = C.goldDark; rr(g, -16, -10, 32, 6.2, 3); g.fill();
    circle(g, 3, -5.6, 4.2, C.gold, C.outline, 1.6);
    circle(g, 3, -5.6, 1.8, C.red, null, 0);
    g.strokeStyle = C.gold; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(10, -2); g.lineTo(12, 9); g.stroke();
    ellipse(g, 12.5, 11.5, 3.5, 4.5, C.goldLight, C.outline, 1.4, .2);

    /* 如意金箍棒 */
    drawRuyiStaff(g, pose.staffGrip, pose.staffAngle, 196);

    /* 近侧手臂 */
    drawArm(g, [15, -46], handF, pose.elbowFront, { outline: 15, fur: C.fur, wrap: C.red, hand: C.creamLight });

    /* 近侧肩甲 */
    g.save(); g.translate(18, -49); g.rotate(-.12);
    g.fillStyle = C.outline; g.beginPath(); g.ellipse(0, 0, 13.5, 11.5, 0, 0, TAU); g.fill();
    g.fillStyle = C.gold; g.beginPath(); g.ellipse(0, -.8, 11, 9.2, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255, 247, 205, .62)'; g.beginPath(); g.ellipse(-2.5, -3.4, 6, 3.3, -.2, 0, TAU); g.fill();
    g.strokeStyle = C.redDark; g.lineWidth = 1.8; g.beginPath(); g.arc(0, -.5, 7, .2, 2.4); g.stroke();
    circle(g, 3, 3, 2.4, C.red, C.outline, 1.2);
    g.restore();

    /* 颈巾 */
    ellipse(g, 1, -52.5, 17, 7, C.red, C.outline, 2.2, -.06);
    g.strokeStyle = 'rgba(255, 214, 128, .65)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11, -54); g.quadraticCurveTo(0, -49, 12, -53); g.stroke();

    /* 头 */
    g.save(); g.translate(8 + pose.headDx, -77 + pose.headDy); g.rotate(pose.headTilt);
    drawWukongHead(g, t, false);
    g.restore();
    g.restore();
  }

  /* 悟空专属棍影：金白主色 + 朱红外缘，技能有更强的下砸光束。 */
  function drawWukongSlashFx(g, p) {
    var a = p.actionTime;
    if (p.action === 'attack') {
      var st = p.attackStage;
      if (st === 1) {
        var hs = .075, he = .17;
        if (a >= hs - .025 && a <= he + .09) {
          var u = clamp((a - (hs - .025)) / (he - (hs - .025)), 0, 1);
          var tip = lerp(-2.36, -.04, easeOut(u));
          var fade = clamp(1 - Math.max(0, a - he) / .1, 0, 1);
          var alpha = (.38 + .62 * Math.min(1, u * 2)) * fade;
          arcSlash(g, 9, -88, 108, -2.36, tip, 26, C.redLight, alpha * .55, null);
          arcSlash(g, 9, -88, 104, -2.34, tip, 20, '#ffc65a', alpha * .9, '#fff4cf');
          arcSlash(g, 9, -88, 86, -2.14, Math.min(tip, -.2), 5, '#fff0c2', alpha * .65, null);
        }
      } else if (st === 2) {
        var hs2 = .095, he2 = .20;
        if (a >= hs2 - .025 && a <= he2 + .085) {
          var u2 = clamp((a - (hs2 - .025)) / (he2 - (hs2 - .025)), 0, 1);
          var tip2 = lerp(.7, -1.44, easeOut(u2));
          var fade2 = clamp(1 - Math.max(0, a - he2) / .09, 0, 1);
          var alpha2 = (.38 + .62 * Math.min(1, u2 * 2)) * fade2;
          arcSlash(g, 8, -84, 112, .7, tip2, 24, C.redLight, alpha2 * .55, null);
          arcSlash(g, 8, -84, 108, .68, tip2, 19, '#ffd166', alpha2 * .9, '#fff8dc');
          arcSlash(g, 8, -84, 88, .46, Math.max(tip2, -.9), 4.5, '#fff3c9', alpha2 * .7, null);
        }
      } else if (st === 3) {
        var hs3 = .11, he3 = .22;
        if (a >= hs3 - .015 && a <= he3 + .095) {
          var u3 = clamp((a - (hs3 - .015)) / (he3 - (hs3 - .015)), 0, 1);
          var fade3 = clamp(1 - Math.max(0, a - he3) / .1, 0, 1);
          var len = lerp(54, 232, easeOut(u3));
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade3 * .78;
          g.fillStyle = C.redLight;
          g.beginPath(); g.moveTo(32, -101); g.quadraticCurveTo(26 + len * .62, -115, 26 + len, -92); g.quadraticCurveTo(26 + len * .6, -78, 32, -82); g.closePath(); g.fill();
          g.globalAlpha = fade3 * .88; g.fillStyle = '#ffd166';
          g.beginPath(); g.moveTo(38, -96); g.quadraticCurveTo(26 + len * .62, -105, 26 + len, -89); g.quadraticCurveTo(26 + len * .6, -82, 38, -85); g.closePath(); g.fill();
          g.globalAlpha = fade3 * .95; g.strokeStyle = '#fff8dc'; g.lineWidth = 3; g.lineCap = 'round';
          g.beginPath(); g.moveTo(48, -90); g.lineTo(26 + len * .92, -90); g.stroke();
          g.strokeStyle = 'rgba(255, 205, 112, .65)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(32, -70); g.lineTo(26 + len * .72, -75); g.moveTo(34, -113); g.lineTo(26 + len * .7, -107); g.stroke();
          g.restore();
        }
      } else if (st === 4) {
        var hs4 = .19, he4 = .31;
        if (a >= hs4 - .02 && a <= he4 + .16) {
          var u4 = clamp((a - (hs4 - .02)) / (he4 - (hs4 - .02)), 0, 1);
          var tip4 = lerp(-2.28, .70, easeInOut(u4));
          var fade4 = clamp(1 - Math.max(0, a - he4) / .16, 0, 1);
          var alpha4 = (.42 + .58 * Math.min(1, u4 * 2.2)) * fade4;
          arcSlash(g, 10, -89, 134, -2.28, tip4, 34, C.red, alpha4 * .5, null);
          arcSlash(g, 10, -89, 131, -2.26, tip4, 27, '#ffc65a', alpha4 * .92, '#fff4cf');
          arcSlash(g, 10, -89, 108, -2.0, Math.min(tip4, .42), 6, '#fff6dc', alpha4 * .85, null);
        }
      }
    } else if (p.action === 'skill') {
      var ks = p.skill;
      if (a >= ks.hitStart - .07 && a <= ks.hitEnd + .16) {
        var u5 = clamp((a - (ks.hitStart - .07)) / (ks.hitEnd - (ks.hitStart - .07)), 0, 1);
        var tip5 = lerp(-2.62, .54, easeOut(u5));
        var fade5 = clamp(1 - Math.max(0, a - ks.hitEnd) / .16, 0, 1);
        var alpha5 = (.48 + .52 * Math.min(1, u5 * 1.8)) * fade5;
        arcSlash(g, 10, -87, 148, -2.62, tip5, 44, C.red, alpha5 * .42, null);
        arcSlash(g, 10, -87, 143, -2.58, tip5, 30, '#ffc65a', alpha5 * .94, '#fff6dc');
        arcSlash(g, 10, -87, 118, -2.26, Math.min(tip5, .25), 6, '#fff9e3', alpha5 * .9, null);
        /* 千钧下砸：金白光柱 */
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha5 * .62;
        g.fillStyle = '#ffc65a';
        g.beginPath(); g.moveTo(4, -205); g.lineTo(24, -205); g.lineTo(34, -22); g.lineTo(-6, -22); g.closePath(); g.fill();
        g.globalAlpha = alpha5 * .82; g.fillStyle = '#fff6dc';
        g.beginPath(); g.moveTo(10, -196); g.lineTo(18, -196); g.lineTo(24, -28); g.lineTo(4, -28); g.closePath(); g.fill();
        /* 金色流火 */
        for (var fi = 0; fi < 7; fi++) {
          var fa = -2.1 + fi * .44 + Math.sin(p.animTime * 20 + fi) * .06;
          var rr2 = 152 + Math.sin(p.animTime * 15 + fi * 2) * 10;
          var fx2 = 10 + Math.cos(fa) * rr2, fy2 = -87 + Math.sin(fa) * rr2;
          g.globalAlpha = alpha5 * (.4 + .25 * Math.sin(fi * 3 + p.animTime * 14));
          ellipse(g, fx2, fy2, 10, 4.2, '#ffe08a', null, 0, fa + .6);
        }
        g.restore();
      }
    }
  }

  function drawWukong(g, p, opts) {
    opts = opts || {};
    if (opts.ghost) {
      g.save(); g.globalAlpha *= (opts.alpha === undefined ? .32 : opts.alpha);
      g.translate(p.x, p.y);
      g.scale(p.face || 1, 1);
      drawWukongLocal(g, p, wukongPose(p), true);
      g.restore();
      return;
    }
    shadow(g, p.x, p.y + (p.y < Z.GROUND ? 8 : 0), 33);
    g.save();
    g.translate(p.x, p.y);
    if (p.invuln > 0 && p.action !== 'dodge' && p.action !== 'hurt' && p.action !== 'dead') {
      if (Math.floor(p.animTime * 24) % 2 === 0) g.globalAlpha *= .68;
    }
    if (p.action === 'dead') {
      var collapse = easeOut(clamp((p.deadTime - .1) / .42, 0, 1));
      var fade = clamp(1 - (p.deadTime - .84) / .42, 0, 1);
      g.globalAlpha *= fade;
      g.translate(-3, 3);
      g.rotate(-collapse * 1.28);
    }
    if (p.action === 'dodge' && p.actionTime < .25) g.globalAlpha *= .88;
    g.scale(p.face, 1);
    drawWukongLocal(g, p, wukongPose(p), false);
    if (!(p.action === 'dead' && p.deadTime > .35)) drawWukongSlashFx(g, p);
    g.restore();
    Z.Flash.hurt(g, p);
  }

  function drawWukongPortrait(g) {
    g.save();
    drawWukongHead(g, 0, true);
    g.restore();
  }

  A.drawWukongHead = drawWukongHead;
  Z.registerHeroArt('wukong', {
    draw: drawWukong,
    portrait: drawWukongPortrait,
    card: drawWukongPortrait
  });
})();
