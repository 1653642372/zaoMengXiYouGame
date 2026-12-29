/* 造梦西游 V1.0 — 小白龙程序化美术（CHAR-05：全套状态、残影、HUD 头像/选人卡） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  var A = Z.Actors;
  if (!A || !A._helpers || typeof Z.registerHeroArt !== 'function') {
    throw new Error('js/heroart-bailong.js 必须在 actors.js 之后加载。');
  }
  var H = A._helpers;
  var TAU = Math.PI * 2;
  var lerp = H.lerp, clamp = H.clamp, easeOut = H.easeOut, easeInOut = H.easeInOut;
  var rr = H.rr, ellipse = H.ellipse, circle = H.circle, path = H.path, shadow = H.shadow, arcSlash = H.arcSlash;

  var C = {
    outline: '#0f202b', skin: '#f4e8df', skinShade: '#d8c3b8', hair: '#e9f8ff', hairShade: '#b4d8e6',
    horn: '#9fe8f2', hornDark: '#58b7c9', robe: '#e2f5fb', robeShade: '#a8d6e4',
    blue: '#1c4f7a', blueLight: '#2f6d9a', cyan: '#5ed7e8', cyanLight: '#b7f4f8',
    silver: '#c7dbe4', silverDark: '#7f9fae', gold: '#e6d39a', red: '#b94a4a'
  };

  /* ============================================================
     姿态：待机、跑动、起跳/下落、四段、技能、闪避、受击、倒地
     ============================================================ */
  function bailongPose(p) {
    var t = p.animTime, a = p.actionTime;
    var breathe = Math.sin(t * 2.2);
    var pose = {
      hipY: -58 + breathe * 1.6, lean: Math.sin(t * 1.1) * .015,
      headDx: 0, headDy: breathe * 1.1, headTilt: .02 * Math.sin(t * 1.5),
      frontFoot: [12, 0], backFoot: [-14, 0], kneeFront: 9, kneeBack: -8,
      frontHand: [30, -45 + breathe * 1.5], backHand: [-10, -18 + breathe * 1.2],
      elbowFront: 9, elbowBack: -8,
      staffAngle: -Math.PI / 2 + .014 * Math.sin(t * 1.4), staffGrip: [31, -45 + breathe * 1.6], twoHands: false,
      tailStream: 0, tailLift: 0, scarfPower: .78, strideAmp: 0
    };

    if (p.action === 'attack') {
      var st = p.attackStage;
      if (st === 1) {
        var hs = .085, he = .19, dur = .37;
        if (a < hs) {
          var e1 = easeOut(a / hs);
          pose.lean = lerp(0, -.12, e1); pose.hipY = lerp(-58, -55, e1);
          pose.staffAngle = lerp(-1.57, -2.32, e1); pose.staffGrip = [lerp(31, 10, e1), lerp(-45, -45, e1)];
          pose.frontFoot = [lerp(12, 16, e1), 0]; pose.backFoot = [lerp(-14, -17, e1), 0]; pose.twoHands = true;
        } else if (a <= he) {
          var e2 = easeOut((a - hs) / (he - hs));
          pose.lean = lerp(-.12, .18, e2); pose.hipY = lerp(-55, -59, e2);
          pose.staffAngle = lerp(-2.32, -.06, e2); pose.staffGrip = [lerp(10, 30, e2), lerp(-45, -43, e2)];
          pose.frontFoot = [lerp(16, 23, e2), 0]; pose.backFoot = [lerp(-17, -11, e2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.3; pose.tailStream = .3;
        } else {
          var e3 = easeInOut(clamp((a - he) / (dur - he), 0, 1));
          pose.lean = lerp(.18, .04, e3); pose.hipY = lerp(-59, -58, e3);
          pose.staffAngle = lerp(-.06, -.62, e3); pose.staffGrip = [lerp(30, 31, e3), lerp(-43, -45, e3)];
          pose.frontFoot = [lerp(23, 13, e3), 0]; pose.backFoot = [lerp(-11, -14, e3), 0]; pose.twoHands = e3 < .5;
          pose.scarfPower = lerp(1.3, .8, e3);
        }
      } else if (st === 2) {
        var hs2 = .105, he2 = .215, dur2 = .41;
        if (a < hs2) {
          var f1 = easeOut(a / hs2);
          pose.lean = lerp(0, .16, f1); pose.hipY = lerp(-58, -53, f1);
          pose.staffAngle = lerp(-1.57, .66, f1); pose.staffGrip = [lerp(31, 22, f1), lerp(-45, -28, f1)];
          pose.frontFoot = [lerp(12, 20, f1), 0]; pose.backFoot = [lerp(-14, -15, f1), 0]; pose.twoHands = true;
        } else if (a <= he2) {
          var f2 = easeOut((a - hs2) / (he2 - hs2));
          pose.lean = lerp(.16, -.14, f2); pose.hipY = lerp(-53, -59, f2);
          pose.staffAngle = lerp(.66, -1.36, f2); pose.staffGrip = [lerp(22, 28, f2), lerp(-28, -51, f2)];
          pose.frontFoot = [lerp(20, 14, f2), 0]; pose.backFoot = [lerp(-15, -13, f2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.4; pose.tailLift = .2;
        } else {
          var f3 = easeInOut(clamp((a - he2) / (dur2 - he2), 0, 1));
          pose.lean = lerp(-.14, .03, f3); pose.hipY = lerp(-59, -58, f3);
          pose.staffAngle = lerp(-1.36, -1.5, f3); pose.staffGrip = [lerp(28, 31, f3), lerp(-51, -45, f3)];
          pose.frontFoot = [lerp(14, 12, f3), 0]; pose.backFoot = [lerp(-13, -14, f3), 0]; pose.twoHands = f3 < .5;
          pose.scarfPower = lerp(1.4, .8, f3);
        }
      } else if (st === 3) {
        var hs3 = .12, he3 = .24, dur3 = .45;
        if (a < hs3) {
          var g1 = easeOut(a / hs3);
          pose.lean = lerp(0, -.14, g1); pose.hipY = lerp(-58, -54, g1);
          pose.staffAngle = lerp(-1.57, -.02, g1); pose.staffGrip = [lerp(31, 1, g1), lerp(-45, -42, g1)];
          pose.frontFoot = [lerp(12, 18, g1), 0]; pose.backFoot = [lerp(-14, -23, g1), 0]; pose.twoHands = true;
        } else if (a <= he3) {
          var g2 = easeOut((a - hs3) / (he3 - hs3));
          pose.lean = lerp(-.14, .28, g2); pose.hipY = lerp(-54, -57, g2);
          pose.staffAngle = lerp(-.02, .02, g2); pose.staffGrip = [lerp(1, 47, g2), lerp(-42, -42, g2)];
          pose.frontFoot = [lerp(18, 29, g2), 0]; pose.backFoot = [lerp(-23, -16, g2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.6; pose.tailStream = .9;
        } else {
          var g3 = easeInOut(clamp((a - he3) / (dur3 - he3), 0, 1));
          pose.lean = lerp(.28, .05, g3); pose.hipY = lerp(-57, -58, g3);
          pose.staffAngle = lerp(.02, -1.3, g3); pose.staffGrip = [lerp(47, 31, g3), lerp(-42, -45, g3)];
          pose.frontFoot = [lerp(29, 13, g3), 0]; pose.backFoot = [lerp(-16, -14, g3), 0]; pose.twoHands = g3 < .6;
          pose.scarfPower = lerp(1.6, .8, g3); pose.tailStream = lerp(.9, 0, g3);
        }
      } else if (st === 4) {
        var hs4 = .215, he4 = .33, dur4 = .64;
        if (a < hs4) {
          var h1 = easeOut(a / hs4);
          pose.lean = lerp(0, -.16, h1); pose.hipY = lerp(-58, -55, h1);
          pose.staffAngle = lerp(-1.57, -2.22, h1); pose.staffGrip = [lerp(31, 11, h1), lerp(-45, -50, h1)];
          pose.frontFoot = [lerp(12, 19, h1), 0]; pose.backFoot = [lerp(-14, -19, h1), 0]; pose.twoHands = true;
        } else if (a <= he4) {
          var h2 = easeInOut((a - hs4) / (he4 - hs4));
          pose.lean = lerp(-.16, .36, h2); pose.hipY = lerp(-55, -46, h2);
          pose.staffAngle = lerp(-2.22, .66, h2); pose.staffGrip = [lerp(11, 26, h2), lerp(-50, -13, h2)];
          pose.frontFoot = [lerp(19, 27, h2), 0]; pose.backFoot = [lerp(-19, -21, h2), 0]; pose.twoHands = true;
          pose.scarfPower = 1.7; pose.tailStream = .85; pose.tailLift = .22;
        } else {
          var h3 = easeOut(clamp((a - he4) / (dur4 - he4), 0, 1));
          pose.lean = lerp(.36, .05, h3); pose.hipY = lerp(-46, -58, h3);
          pose.staffAngle = lerp(.66, -1.14, h3); pose.staffGrip = [lerp(26, 31, h3), lerp(-13, -44, h3)];
          pose.frontFoot = [lerp(27, 13, h3), 0]; pose.backFoot = [lerp(-21, -14, h3), 0]; pose.twoHands = h3 < .55;
          pose.scarfPower = lerp(1.7, .8, h3); pose.tailStream = lerp(.85, 0, h3);
        }
      }
    } else if (p.action === 'skill') {
      var ksdur = p.skill.duration, khs = p.skill.hitStart, khe = p.skill.hitEnd;
      if (a < khs) {
        var k1 = easeOut(a / khs);
        pose.lean = lerp(0, -.15, k1); pose.hipY = lerp(-58, -53, k1);
        pose.staffAngle = lerp(-1.57, -2.55, k1); pose.staffGrip = [lerp(31, 7, k1), lerp(-45, -44, k1)];
        pose.frontFoot = [lerp(12, 17, k1), 0]; pose.backFoot = [lerp(-14, -19, k1), 0]; pose.twoHands = true;
        pose.scarfPower = lerp(.78, 1.35, k1);
      } else if (a <= khe) {
        var k2 = easeOut((a - khs) / (khe - khs));
        pose.lean = lerp(-.15, .30, k2); pose.hipY = lerp(-53, -58, k2);
        pose.staffAngle = lerp(-2.55, .48, k2); pose.staffGrip = [lerp(7, 31, k2), lerp(-44, -42, k2)];
        pose.frontFoot = [lerp(17, 29, k2), 0]; pose.backFoot = [lerp(-19, -20, k2), 0]; pose.twoHands = true;
        pose.scarfPower = 2.1; pose.tailStream = 1.3; pose.tailLift = .22;
      } else {
        var k3 = easeInOut(clamp((a - khe) / (ksdur - khe), 0, 1));
        pose.lean = lerp(.30, .05, k3); pose.hipY = lerp(-58, -58, k3);
        pose.staffAngle = lerp(.48, -.74, k3); pose.staffGrip = [lerp(31, 31, k3), lerp(-42, -45, k3)];
        pose.frontFoot = [lerp(29, 13, k3), 0]; pose.backFoot = [lerp(-20, -14, k3), 0]; pose.twoHands = k3 < .5;
        pose.scarfPower = lerp(2.1, .8, k3); pose.tailStream = lerp(1.3, 0, k3);
      }
    } else if (p.action === 'dodge') {
      pose.lean = .34; pose.hipY = -48; pose.headDy = 2.5; pose.headDx = 1;
      pose.frontFoot = [27, 0]; pose.backFoot = [-24, 2];
      pose.staffAngle = -2.78; pose.staffGrip = [4, -35]; pose.frontHand = [4, -35]; pose.backHand = [-20, -37];
      pose.kneeFront = 13; pose.kneeBack = -12;
      pose.scarfPower = 2.45; pose.tailStream = 2.25; pose.tailLift = .12;
    } else if (p.action === 'hurt') {
      var hee = clamp(a / .3, 0, 1);
      pose.lean = lerp(-.34, -.12, hee); pose.hipY = lerp(-55, -57, hee);
      pose.headDx = -2; pose.headDy = 2.5; pose.headTilt = -.13 * (1 - hee);
      pose.frontFoot = [16, -5]; pose.backFoot = [-21, 0];
      pose.staffAngle = -2.15; pose.staffGrip = [18, -43]; pose.backHand = [-22, -28];
      pose.scarfPower = 1.18; pose.tailLift = .4;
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
        pose.scarfPower = 1.8; pose.tailStream = .7; pose.tailLift = .85;
      }
    } else if (Math.abs(p.vx) > 38) {
      var phase = p.runTime * 5.8 + .45;
      var sn = Math.sin(phase), cs = Math.cos(phase);
      var amp = clamp(Math.abs(p.vx) / 300, .35, 1);
      pose.lean = .15; pose.hipY = -58 - Math.abs(sn) * 2.5 * amp;
      pose.frontFoot = [sn * 19 * amp, -Math.max(0, cs) * 24 * amp];
      pose.backFoot = [-sn * 19 * amp, -Math.max(0, -cs) * 24 * amp];
      pose.kneeFront = 9 + 9 * amp * Math.max(0, sn); pose.kneeBack = -8 - 9 * amp * Math.max(0, -sn);
      pose.staffAngle = -2.45 + .08 * sn; pose.staffGrip = [13, -39 + 2 * sn];
      pose.frontHand = [13, -39 + 2 * sn]; pose.backHand = [-6 - 4 * sn, -24 - 3 * sn];
      pose.scarfPower = 1.8; pose.tailStream = 1.3; pose.tailLift = .35;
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
    g.strokeStyle = C.cyan; g.lineWidth = 3.2; g.beginPath(); g.moveTo(bx - 5, by - 1); g.lineTo(bx + 4, by + 2); g.stroke();
    g.save(); g.translate(foot[0], foot[1] - 4);
    g.fillStyle = C.outline; g.beginPath(); g.ellipse(0, 0, 11.6, 6.9, 0.04, 0, TAU); g.fill();
    g.fillStyle = boot;
    g.beginPath(); g.moveTo(-8, -2.2); g.quadraticCurveTo(1, -7, 11, -2.4); g.quadraticCurveTo(8, 3.4, -7, 2.3); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(233, 248, 255, .72)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6, 1.4); g.lineTo(8, 1.2); g.stroke();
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
    g.strokeStyle = colors.sleeve; g.lineWidth = (colors.outline || 15) - 4.2;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    var wx = lerp(lerp(sx, mx, .72), hx, .25), wy = lerp(lerp(sy, my, .72), hy, .25);
    g.strokeStyle = colors.wrap || C.cyan; g.lineWidth = (colors.outline || 15) - 3;
    g.beginPath(); g.moveTo(wx - nx * 2, wy - ny * 2); g.lineTo(wx + nx * 5, wy + ny * 5); g.stroke();
    g.strokeStyle = 'rgba(233, 248, 255, .8)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(wx - nx * 1, wy - ny * 1); g.lineTo(wx + nx * 4.5, wy + ny * 4.5); g.stroke();
    g.fillStyle = C.outline; g.beginPath(); g.arc(hx, hy, 6.8, 0, TAU); g.fill();
    g.fillStyle = colors.hand || C.skin; g.beginPath(); g.arc(hx, hy, 4.9, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .3)'; g.beginPath(); g.arc(hx - 1.5, hy - 1.5, 1.8, 0, TAU); g.fill();
    g.restore();
  }

  /* 龙吟长枪：银蓝枪杆、青白叶形枪头与月白缨穗。 */
  function drawDragonSpear(g, grip, angle, length) {
    g.save(); g.translate(grip[0], grip[1]); g.rotate(angle);
    var top = length * .42, bottom = -length * .58;
    g.lineCap = 'round';
    g.strokeStyle = C.outline; g.lineWidth = 8.8;
    g.beginPath(); g.moveTo(bottom, 0); g.lineTo(top, 0); g.stroke();
    g.strokeStyle = C.blue; g.lineWidth = 5.2;
    g.beginPath(); g.moveTo(bottom + 2, 0); g.lineTo(top - 2, 0); g.stroke();
    g.strokeStyle = 'rgba(183, 244, 248, .72)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(bottom + 7, -1.4); g.lineTo(top - 10, -1.4); g.stroke();
    var bands = [bottom + 18, -32, -18, top - 32, top - 16];
    for (var i = 0; i < bands.length; i++) {
      g.strokeStyle = i % 2 === 0 ? C.cyan : C.silver; g.lineWidth = 6.5;
      g.beginPath(); g.moveTo(bands[i], 0); g.lineTo(bands[i] + (i % 2 === 0 ? 4 : 2.5), 0); g.stroke();
    }
    g.fillStyle = C.silver; g.strokeStyle = C.outline; g.lineWidth = 2;
    rr(g, bottom - 5, -5.5, 14, 11, 3); g.fill(); g.stroke();
    /* 枪头 */
    g.fillStyle = C.cyanLight; g.strokeStyle = C.outline; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(top + 38, 0); g.quadraticCurveTo(top + 18, -10, top - 4, -6); g.lineTo(top - 9, 0); g.lineTo(top - 4, 6); g.quadraticCurveTo(top + 18, 10, top + 38, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, .82)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(top + 2, 0); g.lineTo(top + 30, 0); g.stroke();
    g.strokeStyle = C.cyan; g.lineWidth = 2; g.beginPath(); g.moveTo(top - 2, -4); g.quadraticCurveTo(top + 12, -4, top + 20, -1); g.stroke();
    /* 缨穗 */
    g.strokeStyle = C.cyan; g.lineWidth = 4;
    g.beginPath(); g.moveTo(top - 12, 2); g.quadraticCurveTo(top - 24, 12, top - 30, 25); g.stroke();
    g.strokeStyle = C.hair; g.lineWidth = 2;
    g.beginPath(); g.moveTo(top - 12, 0); g.quadraticCurveTo(top - 22, 9, top - 27, 21); g.stroke();
    g.restore();
  }

  /* 小白龙头部：月白长发、青蓝龙角、额心龙鳞印；同时供 HUD/选人卡头像调用。 */
  function drawBailongHead(g, t, compact) {
    t = t || 0;
    var sway = Math.sin(t * 3.8) * 2.2;
    var compactMode = !!compact;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';

    /* 长发（身后） */
    var hairLen = compactMode ? 22 : 48;
    for (var hi = 1; hi >= 0; hi--) {
      g.strokeStyle = C.outline; g.lineWidth = (compactMode ? 7 : 10) - hi * 2;
      g.beginPath(); g.moveTo(-10 - hi * 2, -8 + hi * 4);
      g.bezierCurveTo(-24 - hi * 5, -6 + sway, -30 - hairLen * .6, 8 + hi * 4 - sway, -24 - hairLen, 18 + hi * 8 + sway * .5); g.stroke();
      g.strokeStyle = hi ? C.hairShade : C.hair; g.lineWidth = (compactMode ? 4.2 : 6.2) - hi * 1.4;
      g.beginPath(); g.moveTo(-10 - hi * 2, -8 + hi * 4);
      g.bezierCurveTo(-24 - hi * 5, -6 + sway, -30 - hairLen * .6, 8 + hi * 4 - sway, -24 - hairLen, 18 + hi * 8 + sway * .5); g.stroke();
    }

    /* 龙角 */
    function horn(x0, y0, cx, cy, x1, y1) {
      g.strokeStyle = C.outline; g.lineWidth = 7.5;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
      g.strokeStyle = C.horn; g.lineWidth = 4.2;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
      g.strokeStyle = 'rgba(255, 255, 255, .78)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy - 1, x1, y1); g.stroke();
      circle(g, x1, y1, 2.6, C.cyanLight, C.outline, 1.2);
    }
    if (compactMode) {
      horn(-10, -14, -20, -28, -27 + sway * .4, -35);
      horn(5, -15, 14, -30, 17 + sway * .4, -38);
    } else {
      horn(-11, -14, -26, -38, -39 + sway * .5, -52);
      horn(6, -15, 24, -42, 31 + sway * .5, -58);
    }

    /* 后发与鬓发 */
    path(g, C.hairShade, C.outline, 2.4, function (c) {
      c.moveTo(-19, -8); c.quadraticCurveTo(-26, -24, -8, -23); c.quadraticCurveTo(6, -27, 17, -15);
      c.quadraticCurveTo(21, -2, 16, 10); c.quadraticCurveTo(2, 20, -14, 12); c.closePath();
    });
    /* 头与脸 */
    ellipse(g, 0, 0, 19, 19.2, C.skin, C.outline, 2.8);
    path(g, C.skinShade, null, 0, function (c) {
      c.moveTo(-17, -2); c.quadraticCurveTo(-22, -20, -5, -20); c.quadraticCurveTo(10, -23, 18, -10);
      c.quadraticCurveTo(10, -15, -2, -12); c.quadraticCurveTo(-11, -9, -17, -2); c.closePath();
    });
    /* 刘海 */
    path(g, C.hair, C.outline, 2, function (c) {
      c.moveTo(-18, -11); c.quadraticCurveTo(-14, -24, 2, -21); c.quadraticCurveTo(16, -22, 20, -11);
      c.quadraticCurveTo(9, -16, 2, -9); c.quadraticCurveTo(-5, -15, -12, -9); c.closePath();
    });
    g.strokeStyle = 'rgba(255, 255, 255, .78)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-10, -17); g.quadraticCurveTo(0, -22, 12, -17); g.stroke();

    /* 眼睛（青蓝）与眉 */
    path(g, '#16242c', null, 0, function (c) { c.moveTo(1, -2.5); c.quadraticCurveTo(8, -6.5, 15, -2.8); c.quadraticCurveTo(9, 0, 1, -2.5); c.closePath(); });
    circle(g, 9.4, -3.1, 2.7, C.cyan, '#14232b', 1);
    circle(g, 9.9, -3.1, 1.1, '#0f202b', null, 0);
    circle(g, 8.6, -3.9, .8, '#ffffff', null, 0);
    g.strokeStyle = '#315266'; g.lineWidth = 2.8;
    g.beginPath(); g.moveTo(-1, -10); g.quadraticCurveTo(8, -13, 17, -8.5); g.stroke();
    /* 鼻、唇 */
    g.strokeStyle = C.skinShade; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(16, 5); g.quadraticCurveTo(18, 8, 16, 10); g.stroke();
    g.strokeStyle = '#8b5b5b'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(12, 13); g.quadraticCurveTo(16, 15, 20, 13); g.stroke();
    /* 额心龙鳞印 */
    g.save(); g.translate(6, -14); g.rotate(Math.PI / 4);
    g.fillStyle = C.cyan; g.strokeStyle = C.outline; g.lineWidth = 1.4;
    rr(g, -2.6, -2.6, 5.2, 5.2, 1.2); g.fill(); g.stroke();
    g.restore();
    g.restore();
  }

  function drawBailongLocal(g, p, pose, ghost) {
    var t = p.animTime;
    var hipY = pose.hipY;
    /* 水色披帛（身后） */
    var wind = pose.scarfPower;
    var wave1 = Math.sin(t * 8.2) * 5 + Math.sin(t * 12.4 + .6) * 2.2;
    var wave2 = Math.sin(t * 9.0 + 1.2) * 4 + Math.sin(t * 11.2) * 2;
    for (var sb = 1; sb >= 0; sb--) {
      var startY = -50 + sb * 5;
      var len1 = 30 + wind * 26 + sb * 5;
      var len2 = 50 + wind * 52 + sb * 8;
      g.save(); g.lineCap = 'round';
      g.strokeStyle = C.outline; g.lineWidth = 10.5 - sb * 2;
      g.beginPath(); g.moveTo(-4, startY); g.bezierCurveTo(-len1 * .5, startY + 4 + wave1, -len1, startY + 9 - wave1, -len2, startY + 2 - wave2 - sb * 8); g.stroke();
      g.strokeStyle = sb ? C.blueLight : C.cyan; g.lineWidth = 6.8 - sb * 1.6;
      g.beginPath(); g.moveTo(-4, startY); g.bezierCurveTo(-len1 * .5, startY + 4 + wave1, -len1, startY + 9 - wave1, -len2, startY + 2 - wave2 - sb * 8); g.stroke();
      g.strokeStyle = 'rgba(233, 248, 255, .72)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-12, startY); g.bezierCurveTo(-len1 * .55, startY + 3 + wave1, -len1, startY + 7 - wave1, -len2 + 7, startY + 2 - wave2 - sb * 8); g.stroke();
      g.restore();
    }

    /* 双腿：深蓝裤、银蓝护胫 */
    drawLeg(g, [-7, hipY + 5], pose.backFoot, pose.kneeBack, '#1d4668', '#8fb9c9', C.blueLight);
    drawLeg(g, [6, hipY + 5], pose.frontFoot, pose.kneeFront, '#285a80', '#b7dbe6', C.silver);

    g.save(); g.translate(0, hipY); g.rotate(pose.lean);
    var staffDx = Math.cos(pose.staffAngle), staffDy = Math.sin(pose.staffAngle);
    var handF = pose.frontHand, handB = pose.backHand;
    if (pose.twoHands) {
      handF = pose.staffGrip;
      handB = [pose.staffGrip[0] - staffDx * 25, pose.staffGrip[1] - staffDy * 25];
    }

    /* 远侧手臂 */
    drawArm(g, [-11, -45], handB, pose.elbowBack, { outline: 14, sleeve: C.robeShade, wrap: C.blue, hand: C.skinShade });

    /* 下摆 */
    path(g, C.blue, C.outline, 2.6, function (c) {
      c.moveTo(-16, -4); c.lineTo(14, -5); c.quadraticCurveTo(23, 10, 19, 22); c.lineTo(9, 15); c.lineTo(2, 25);
      c.lineTo(-5, 14); c.lineTo(-14, 23); c.lineTo(-23, 13); c.closePath();
    });
    g.strokeStyle = 'rgba(183, 244, 248, .86)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-20, 14); g.lineTo(-14, 19); g.moveTo(16, 16); g.lineTo(20, 12); g.stroke();
    path(g, C.cyan, null, 0, function (c) { c.moveTo(-4, -3); c.lineTo(8, -3); c.lineTo(11, 13); c.lineTo(2, 20); c.lineTo(-3, 10); c.closePath(); });
    g.strokeStyle = 'rgba(255, 255, 255, .65)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(1, 1); g.lineTo(3, 17); g.stroke();

    /* 躯干：月白长袍 + 银蓝胸甲 + 青蓝腰带 */
    path(g, C.robe, C.outline, 3, function (c) {
      c.moveTo(-20, -50); c.quadraticCurveTo(-25, -27, -15, -4); c.quadraticCurveTo(0, 3, 16, -4);
      c.quadraticCurveTo(25, -27, 20, -51); c.quadraticCurveTo(0, -59, -20, -50); c.closePath();
    });
    path(g, C.silver, C.outline, 2.2, function (c) {
      c.moveTo(-15, -47); c.quadraticCurveTo(0, -54, 15, -46); c.lineTo(13, -25);
      c.quadraticCurveTo(0, -18, -12, -25); c.closePath();
    });
    g.strokeStyle = 'rgba(255, 255, 255, .7)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-11, -44); g.quadraticCurveTo(0, -49, 11, -43); g.stroke();
    g.strokeStyle = C.cyan; g.lineWidth = 5.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-17, -49); g.quadraticCurveTo(2, -37, 16, -18); g.stroke();
    g.strokeStyle = 'rgba(233, 248, 255, .85)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-16, -50); g.quadraticCurveTo(3, -38, 17, -19); g.stroke();
    circle(g, 4, -31, 4.2, C.cyanLight, C.outline, 1.6);
    circle(g, 4, -31, 1.6, C.blue, null, 0);

    /* 腰带 */
    g.fillStyle = C.outline; rr(g, -17, -11, 34, 10.5, 4); g.fill();
    g.fillStyle = C.blue; rr(g, -16, -10, 32, 6.2, 3); g.fill();
    circle(g, 3, -5.6, 4.2, C.cyanLight, C.outline, 1.6);
    circle(g, 3, -5.6, 1.8, C.blue, null, 0);
    g.strokeStyle = C.cyan; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(10, -2); g.lineTo(12, 9); g.stroke();
    ellipse(g, 12.5, 11.5, 3.5, 4.5, C.cyanLight, C.outline, 1.4, .2);

    /* 龙吟长枪 */
    drawDragonSpear(g, pose.staffGrip, pose.staffAngle, 196);

    /* 近侧手臂 */
    drawArm(g, [15, -46], handF, pose.elbowFront, { outline: 15, sleeve: C.robe, wrap: C.cyan, hand: C.skin });

    /* 近侧肩甲 */
    g.save(); g.translate(18, -49); g.rotate(-.12);
    g.fillStyle = C.outline; g.beginPath(); g.ellipse(0, 0, 13.5, 11.5, 0, 0, TAU); g.fill();
    g.fillStyle = C.silver; g.beginPath(); g.ellipse(0, -.8, 11, 9.2, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .72)'; g.beginPath(); g.ellipse(-2.5, -3.4, 6, 3.3, -.2, 0, TAU); g.fill();
    g.strokeStyle = C.blue; g.lineWidth = 1.8; g.beginPath(); g.arc(0, -.5, 7, .2, 2.4); g.stroke();
    circle(g, 3, 3, 2.4, C.cyan, C.outline, 1.2);
    g.restore();

    /* 领口 */
    ellipse(g, 1, -52.5, 17, 7, C.blue, C.outline, 2.2, -.06);
    g.strokeStyle = 'rgba(183, 244, 248, .7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11, -54); g.quadraticCurveTo(0, -49, 12, -53); g.stroke();

    /* 头 */
    g.save(); g.translate(8 + pose.headDx, -77 + pose.headDy); g.rotate(pose.headTilt);
    drawBailongHead(g, t, false);
    g.restore();
    g.restore();
  }

  /* 小白龙枪影：青蓝/月白水波与枪尖寒光，技能有潮生大浪。 */
  function drawBailongSlashFx(g, p) {
    var a = p.actionTime;
    if (p.action === 'attack') {
      var st = p.attackStage;
      if (st === 1) {
        var hs = .085, he = .19;
        if (a >= hs - .025 && a <= he + .09) {
          var u = clamp((a - (hs - .025)) / (he - (hs - .025)), 0, 1);
          var tip = lerp(-2.32, -.05, easeOut(u));
          var fade = clamp(1 - Math.max(0, a - he) / .1, 0, 1);
          var alpha = (.36 + .64 * Math.min(1, u * 2)) * fade;
          arcSlash(g, 9, -88, 108, -2.32, tip, 24, C.cyan, alpha * .7, '#e9f8ff');
          arcSlash(g, 9, -88, 88, -2.12, Math.min(tip, -.2), 5, '#ffffff', alpha * .65, null);
        }
      } else if (st === 2) {
        var hs2 = .105, he2 = .215;
        if (a >= hs2 - .025 && a <= he2 + .085) {
          var u2 = clamp((a - (hs2 - .025)) / (he2 - (hs2 - .025)), 0, 1);
          var tip2 = lerp(.66, -1.36, easeOut(u2));
          var fade2 = clamp(1 - Math.max(0, a - he2) / .09, 0, 1);
          var alpha2 = (.36 + .64 * Math.min(1, u2 * 2)) * fade2;
          arcSlash(g, 8, -84, 112, .66, tip2, 22, C.cyan, alpha2 * .75, '#e9f8ff');
          arcSlash(g, 8, -84, 90, .44, Math.max(tip2, -.9), 4.5, '#ffffff', alpha2 * .7, null);
        }
      } else if (st === 3) {
        var hs3 = .12, he3 = .24;
        if (a >= hs3 - .015 && a <= he3 + .095) {
          var u3 = clamp((a - (hs3 - .015)) / (he3 - (hs3 - .015)), 0, 1);
          var fade3 = clamp(1 - Math.max(0, a - he3) / .1, 0, 1);
          var len = lerp(58, 238, easeOut(u3));
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade3 * .72;
          g.fillStyle = C.cyan;
          g.beginPath(); g.moveTo(32, -98); g.quadraticCurveTo(26 + len * .62, -110, 26 + len, -90); g.quadraticCurveTo(26 + len * .6, -77, 32, -80); g.closePath(); g.fill();
          g.globalAlpha = fade3 * .9; g.strokeStyle = '#e9f8ff'; g.lineWidth = 3; g.lineCap = 'round';
          g.beginPath(); g.moveTo(48, -89); g.lineTo(26 + len * .92, -89); g.stroke();
          g.strokeStyle = 'rgba(183, 244, 248, .72)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(32, -68); g.lineTo(26 + len * .72, -73); g.moveTo(34, -111); g.lineTo(26 + len * .7, -105); g.stroke();
          g.restore();
        }
      } else if (st === 4) {
        var hs4 = .215, he4 = .33;
        if (a >= hs4 - .02 && a <= he4 + .16) {
          var u4 = clamp((a - (hs4 - .02)) / (he4 - (hs4 - .02)), 0, 1);
          var tip4 = lerp(-2.22, .68, easeInOut(u4));
          var fade4 = clamp(1 - Math.max(0, a - he4) / .16, 0, 1);
          var alpha4 = (.4 + .6 * Math.min(1, u4 * 2.2)) * fade4;
          arcSlash(g, 10, -89, 132, -2.22, tip4, 30, C.cyan, alpha4 * .82, '#f2fdff');
          arcSlash(g, 10, -89, 108, -1.96, Math.min(tip4, .42), 6, '#ffffff', alpha4 * .85, null);
        }
      }
    } else if (p.action === 'skill') {
      var ks = p.skill;
      if (a >= ks.hitStart - .07 && a <= ks.hitEnd + .16) {
        var u5 = clamp((a - (ks.hitStart - .07)) / (ks.hitEnd - (ks.hitStart - .07)), 0, 1);
        var tip5 = lerp(-2.55, .50, easeOut(u5));
        var fade5 = clamp(1 - Math.max(0, a - ks.hitEnd) / .16, 0, 1);
        var alpha5 = (.46 + .54 * Math.min(1, u5 * 1.8)) * fade5;
        arcSlash(g, 10, -87, 148, -2.55, tip5, 42, C.blueLight, alpha5 * .45, null);
        arcSlash(g, 10, -87, 143, -2.52, tip5, 29, C.cyan, alpha5 * .9, '#f2fdff');
        arcSlash(g, 10, -87, 118, -2.2, Math.min(tip5, .25), 6, '#ffffff', alpha5 * .9, null);
        /* 潮生水浪与飞沫 */
        g.save(); g.globalCompositeOperation = 'lighter';
        for (var wi = 0; wi < 7; wi++) {
          var wa = -2.05 + wi * .44 + Math.sin(p.animTime * 16 + wi) * .06;
          var wr = 150 + Math.sin(p.animTime * 12 + wi * 2) * 10;
          var wx = 10 + Math.cos(wa) * wr, wy = -87 + Math.sin(wa) * wr;
          g.globalAlpha = alpha5 * (.42 + .22 * Math.sin(wi * 3 + p.animTime * 12));
          ellipse(g, wx, wy, 11, 4.2, C.cyanLight, null, 0, wa + .6);
        }
        g.globalAlpha = alpha5 * .55; g.fillStyle = C.cyan;
        g.beginPath(); g.ellipse(26, -58, 86, 15, 0, 0, TAU); g.fill();
        g.globalAlpha = alpha5 * .55; g.strokeStyle = '#f2fdff'; g.lineWidth = 3;
        g.beginPath(); g.ellipse(26, -58, 92, 18, 0, 0, TAU); g.stroke();
        g.restore();
      }
    }
  }

  function drawBailong(g, p, opts) {
    opts = opts || {};
    if (opts.ghost) {
      g.save(); g.globalAlpha *= (opts.alpha === undefined ? .32 : opts.alpha);
      g.translate(p.x, p.y);
      g.scale(p.face || 1, 1);
      drawBailongLocal(g, p, bailongPose(p), true);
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
    if (p.action === 'dodge' && p.actionTime < .25) g.globalAlpha *= .86;
    g.scale(p.face, 1);
    drawBailongLocal(g, p, bailongPose(p), false);
    if (!(p.action === 'dead' && p.deadTime > .35)) drawBailongSlashFx(g, p);
    g.restore();
    Z.Flash.hurt(g, p);
  }

  function drawBailongPortrait(g) {
    g.save();
    drawBailongHead(g, 0, true);
    g.restore();
  }

  A.drawBailongHead = drawBailongHead;
  Z.registerHeroArt('bailong', {
    draw: drawBailong,
    portrait: drawBailongPortrait,
    card: drawBailongPortrait
  });
})();
