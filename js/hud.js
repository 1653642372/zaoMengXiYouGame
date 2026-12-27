/* 造梦西游 V0.2 — 战斗 HUD、Boss 血条、技能冷却、连击与横幅 */
(function () {
  'use strict';
  var Z = window.ZMXY;
  var TAU = Math.PI * 2;
  var GOLD = '#e7ba78';
  var CN_NUMS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  function cnNum(n) { return CN_NUMS[n] || String(n); }
  var HERO_PALETTE = {
    xuanyuan: { bg0: '#684255', bg1: '#283044', bg2: '#101725', glow: 'rgba(255, 179, 106, .40)', accent: '#fae1b7', tag: '#dcb47e' },
    wukong: { bg0: '#7a4a2a', bg1: '#3a2a20', bg2: '#15110f', glow: 'rgba(255, 198, 90, .42)', accent: '#ffe3a3', tag: '#e7c07a' },
    bailong: { bg0: '#2e5a78', bg1: '#1f334c', bg2: '#0d1726', glow: 'rgba(94, 215, 232, .38)', accent: '#e9f8ff', tag: '#9edbe8' }
  };

  function Hud() {
    this.bossId = null;
    this.bossTrail = 0;
  }

  function font(g, weight, size, family) {
    g.font = weight + ' ' + size + 'px ' + (family || Z.FONT_SERIF);
  }
  function txt(g, s, x, y, opts) {
    opts = opts || {};
    g.font = (opts.weight || 600) + ' ' + (opts.size || 14) + 'px ' + (opts.family || Z.FONT_SERIF);
    g.textAlign = opts.align || 'left';
    g.textBaseline = opts.baseline || 'alphabetic';
    if (opts.stroke) { g.strokeStyle = opts.stroke; g.lineWidth = opts.strokeW || 4; g.lineJoin = 'round'; g.strokeText(s, x, y); }
    g.fillStyle = opts.color || '#f5e3c2';
    g.fillText(s, x, y);
  }
  function circle(g, x, y, r, fill, stroke, lw) {
    g.beginPath(); g.arc(x, y, r, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
  }
  function diamond(g, x, y, r, fill, stroke) {
    g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); }
  }

  /* PERF-08：头像面板的底图/头像/名号是静态的，按 2× 预渲染一次；每帧只贴图 + 画血条/数值。 */
  Hud.prototype._playerPanelBase = function (g, hero) {
    hero = hero || { id: 'xuanyuan', name: '玄猿', title: '巡山行者' };
    var pal = HERO_PALETTE[hero.id] || HERO_PALETTE.xuanyuan;
    g.save();
    Z.roundRect(g, 18, 20, 364, 114, 11);
    g.fillStyle = 'rgba(8, 13, 22, .70)'; g.fill();
    g.strokeStyle = 'rgba(232, 186, 120, .28)'; g.lineWidth = 1.2; g.stroke();
    /* 内角饰线 */
    g.strokeStyle = 'rgba(232, 186, 120, .18)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(103, 27); g.lineTo(372, 27); g.moveTo(103, 127); g.lineTo(356, 127); g.stroke();

    /* 头像：圆框写意半身 */
    var cx = 64, cy = 67, pr = 32;
    g.save();
    g.beginPath(); g.arc(cx, cy, pr, 0, TAU); g.clip();
    var bg = g.createLinearGradient(cx, cy - pr, cx, cy + pr);
    bg.addColorStop(0, pal.bg0); bg.addColorStop(.52, pal.bg1); bg.addColorStop(1, pal.bg2);
    g.fillStyle = bg; g.fillRect(cx - pr, cy - pr, pr * 2, pr * 2);
    g.fillStyle = pal.glow; g.beginPath(); g.arc(cx + 15, cy - 10, 21, 0, TAU); g.fill();
    g.fillStyle = 'rgba(19, 25, 42, .78)'; g.beginPath(); g.moveTo(cx - 33, cy + 26); g.lineTo(cx - 24, cy + 11); g.lineTo(cx + 21, cy + 11); g.lineTo(cx + 33, cy + 31); g.closePath(); g.fill();
    g.translate(cx, cy + 4); g.scale(.92, .92);
    var art = Z.HERO_ART && Z.HERO_ART[hero.id];
    if (art && typeof art.portrait === 'function') art.portrait(g);
    else Z.Actors.drawXuanHead(g);
    g.restore();
    g.strokeStyle = '#1b171f'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, pr, 0, TAU); g.stroke();
    g.strokeStyle = '#d7a862'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, pr + 1.5, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255, 225, 173, .46)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, pr + 4.5, -2.4, -.9); g.stroke();

    /* 名号 */
    font(g, 800, 25, Z.FONT_DISPLAY); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = pal.accent; g.fillText(hero.name || '玄猿', 108, 49);
    var nameW = g.measureText(hero.name || '玄猿').width;
    var badgeX = 108 + nameW + 12;
    font(g, 600, 11, Z.FONT_SERIF);
    var titleW = g.measureText(hero.title || '').width;
    var badgeW = Math.max(56, titleW + 18);
    Z.roundRect(g, badgeX, 31, badgeW, 21, 6); g.fillStyle = 'rgba(215, 165, 101, .13)'; g.fill();
    g.strokeStyle = 'rgba(215, 165, 101, .4)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = pal.tag; g.fillText(hero.title || '', badgeX + 9, 46);
    g.restore();
  };

  Hud.prototype._playerPanel = function (g, game) {
    var p = game.player;
    var hero = p.heroDef || (Z.HEROES && Z.HEROES[p.heroId]) || { id: 'xuanyuan', name: '玄猿', title: '巡山行者' };
    var heroKey = hero.id || 'xuanyuan';
    if (!this._panelCache || this._panelHero !== heroKey) {
      var S = 2, c = document.createElement('canvas');
      c.width = 364 * S; c.height = 114 * S;
      var x = c.getContext('2d');
      x.setTransform(S, 0, 0, S, -18 * S, -20 * S);
      this._playerPanelBase(x, hero);
      this._panelCache = c;
      this._panelHero = heroKey;
    }
    g.drawImage(this._panelCache, 18, 20, 364, 114);
    g.save();

    /* 气血 */
    var hpR = Z.clamp(p.hp / p.maxHp, 0, 1);
    font(g, 600, 11.5, Z.FONT_SERIF); g.fillStyle = hpR < .28 ? '#ffad9e' : '#d6b998'; g.fillText('气血', 108, 67);
    g.textAlign = 'right'; g.fillStyle = hpR < .28 ? '#ffb8ac' : '#f5e4ca';
    g.fillText(Math.ceil(p.hp) + ' / ' + p.maxHp, 364, 67);
    Z.roundRect(g, 108, 72, 256, 15, 7.5); g.fillStyle = 'rgba(22, 17, 25, .9)'; g.fill();
    g.save(); Z.roundRect(g, 108, 72, 256, 15, 7.5); g.clip();
    var hpG = g.createLinearGradient(108, 0, 364, 0);
    hpG.addColorStop(0, hpR < .28 ? '#c93f3e' : '#b63b3c'); hpG.addColorStop(.55, '#dd5e4b'); hpG.addColorStop(1, '#f29366');
    g.fillStyle = hpG; g.fillRect(108, 72, 256 * hpR, 15);
    g.fillStyle = 'rgba(255, 240, 214, .22)'; g.fillRect(108, 73, 256 * hpR, 4);
    g.fillStyle = 'rgba(31, 13, 19, .28)'; g.fillRect(108, 82, 256 * hpR, 5);
    g.restore();
    g.strokeStyle = 'rgba(255, 214, 166, .34)'; g.lineWidth = 1.2; Z.roundRect(g, 108, 72, 256, 15, 7.5); g.stroke();
    g.fillStyle = '#fbe2be'; g.beginPath(); g.arc(109 + 256 * hpR, 79.5, 4.6, 0, TAU); g.fill();
    g.strokeStyle = '#3b2325'; g.lineWidth = 1.5; g.stroke();

    /* 灵力 */
    var mpR = Z.clamp(p.mp / p.maxMp, 0, 1);
    font(g, 600, 10.5, Z.FONT_SERIF); g.textAlign = 'left'; g.fillStyle = '#a8d8d0'; g.fillText('灵力', 108, 100);
    g.textAlign = 'right'; g.fillStyle = '#d9f5ef'; g.fillText(Math.floor(p.mp) + ' / ' + p.maxMp, 340, 100);
    Z.roundRect(g, 108, 104, 232, 9, 4.5); g.fillStyle = 'rgba(15, 23, 32, .92)'; g.fill();
    g.save(); Z.roundRect(g, 108, 104, 232, 9, 4.5); g.clip();
    var mpG = g.createLinearGradient(108, 0, 340, 0);
    mpG.addColorStop(0, '#347b86'); mpG.addColorStop(1, '#7dd9c8');
    g.fillStyle = mpG; g.fillRect(108, 104, 232 * mpR, 9);
    g.fillStyle = 'rgba(232, 255, 249, .28)'; g.fillRect(108, 105, 232 * mpR, 2.5);
    g.restore();
    g.strokeStyle = 'rgba(150, 224, 208, .28)'; g.lineWidth = 1; Z.roundRect(g, 108, 104, 232, 9, 4.5); g.stroke();
    g.restore();
  };

  Hud.prototype._stageLabel = function (game) {
    var d = game.director, stage = Z.STAGE_BY_ID[d.stageId];
    var total = stage && stage.waves ? stage.waves.length : 3;
    var n = d.waveIndex + 1;
    if (d.phase === 'wave') return { label: '第' + cnNum(n) + '阵 / 共' + cnNum(total) + '阵', step: n };
    if (d.phase === 'intermission') {
      var next = stage && stage.waves ? stage.waves[d.waveIndex + 1] : null;
      var nextBoss = false;
      if (next) for (var j = 0; j < next.enemies.length; j++) {
        var def = Z.ENEMY_DEFS[next.enemies[j].type];
        if (def && def.boss) nextBoss = true;
      }
      return { label: nextBoss ? '妖王将至' : '第' + cnNum(n + 1) + '阵将至', step: n };
    }
    if (d.phase === 'boss') return { label: '第' + cnNum(n) + '阵 · 妖王亲临', step: n };
    if (d.phase === 'clear') return { label: '试炼完成', step: total };
    return { label: (stage && stage.name ? stage.name : '落霞谷') + '试炼', step: 0 };
  };

  Hud.prototype._stageHeader = function (g, game) {
    if (game.getBoss() || game.director.phase === 'boss' || game.director.phase === 'clear') return;
    var info = this._stageLabel(game);
    var stage = Z.STAGE_BY_ID[game.director.stageId];
    var chapter = stage && Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[stage.chapterId];
    var title = chapter && chapter.name
      ? (chapter.name + ' · ' + (stage.name && stage.name !== chapter.name ? stage.name : '试炼'))
      : ((stage && stage.name) || '落霞谷') + ' · 试炼';
    g.save();
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    font(g, 700, 21, Z.FONT_DISPLAY); g.fillStyle = '#f4d7a4';
    g.fillText(title, 640, 38);
    font(g, 600, 11, Z.FONT_SERIF); g.fillStyle = 'rgba(242, 218, 179, .76)'; g.fillText(info.label, 640, 57);
    for (var i = 0; i < 3; i++) {
      var dx = 640 + (i - 1) * 19;
      var active = i < info.step;
      var pulse = i === info.step && (info.step === 0 || info.step < 3) && game.director.phase === 'intermission';
      diamond(g, dx, 70, 3.6, active ? '#e6b76f' : 'rgba(231, 186, 120, .17)', active ? '#ffe3ae' : 'rgba(231, 186, 120, .32)');
    }
    g.restore();
  };

  Hud.prototype._bossBar = function (g, game, dt) {
    var boss = game.getBoss();
    if (!boss) { this.bossId = null; return; }
    if (this.bossId !== boss.id) { this.bossId = boss.id; this.bossTrail = boss.hp; }
    if (this.bossTrail < boss.hp) this.bossTrail = boss.hp;
    else this.bossTrail = Math.max(boss.hp, this.bossTrail - boss.maxHp * .24 * dt);
    var fade = 1;
    if (boss.state === 'dead') fade = Z.clamp(1 - (boss.stateTime - .2) / .8, 0, 1);
    if (fade <= 0.01) return;
    g.save(); g.globalAlpha = fade;
    var x = 402, w = 476, y = 46, h = 15;
    var name = boss.displayName;
    font(g, 800, 24, Z.FONT_DISPLAY); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#ffe3b6'; g.fillText(name, 640, 36);
    /* 两侧小饰 */
    g.strokeStyle = 'rgba(231, 186, 120, .58)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 50, 32); g.moveTo(x + w - 50, 32); g.lineTo(x + w, 32); g.stroke();
    diamond(g, x, 32, 4, '#d7463f', '#ffc78e'); diamond(g, x + w, 32, 4, '#d7463f', '#ffc78e');
    /* 底与残影 */
    Z.roundRect(g, x, y, w, h, 6); g.fillStyle = 'rgba(14, 11, 20, .86)'; g.fill();
    g.save(); Z.roundRect(g, x, y, w, h, 6); g.clip();
    g.fillStyle = 'rgba(250, 213, 157, .78)'; g.fillRect(x, y, w * Z.clamp(this.bossTrail / boss.maxHp, 0, 1), h);
    var gb = g.createLinearGradient(x, 0, x + w, 0);
    if (boss.phase === 3) { gb.addColorStop(0, '#bf3030'); gb.addColorStop(.55, '#f05b42'); gb.addColorStop(1, '#ffc16f'); }
    else if (boss.phase === 2) { gb.addColorStop(0, '#9d2837'); gb.addColorStop(.58, '#de4d45'); gb.addColorStop(1, '#f69b68'); }
    else { gb.addColorStop(0, '#7e283a'); gb.addColorStop(.6, '#c94445'); gb.addColorStop(1, '#e98261'); }
    g.fillStyle = gb; g.fillRect(x, y, w * Z.clamp(boss.hp / boss.maxHp, 0, 1), h);
    g.fillStyle = 'rgba(255, 240, 216, .26)'; g.fillRect(x, y + 1, w * Z.clamp(boss.hp / boss.maxHp, 0, 1), 4);
    g.fillStyle = 'rgba(30, 11, 20, .24)'; g.fillRect(x, y + h - 5, w * Z.clamp(boss.hp / boss.maxHp, 0, 1), 5);
    g.restore();
    g.strokeStyle = 'rgba(255, 216, 164, .46)'; g.lineWidth = 1.3; Z.roundRect(g, x, y, w, h, 6); g.stroke();
    /* 阶段刻线 60% / 30% */
    for (var k = 0; k < 2; k++) {
      var mx = x + w * (k === 0 ? .6 : .3);
      g.strokeStyle = 'rgba(22, 12, 21, .72)'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx, y + 1); g.lineTo(mx, y + h - 1); g.stroke();
      g.strokeStyle = 'rgba(255, 222, 167, .68)'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx, y + 1); g.lineTo(mx, y + h - 1); g.stroke();
    }
    /* 破绽韧性条 */
    var py = y + h + 6;
    Z.roundRect(g, x, py, w, 4.5, 2.2); g.fillStyle = 'rgba(13, 12, 20, .75)'; g.fill();
    var pRatio = Z.clamp(boss.poise / boss.poiseMax, 0, 1);
    if (pRatio > 0) {
      g.save(); Z.roundRect(g, x, py, w, 4.5, 2.2); g.clip();
      g.fillStyle = boss.phase === 3 ? '#ffe09a' : '#f4c477'; g.fillRect(x, py, w * pRatio, 4.5); g.restore();
    }
    font(g, 600, 10, Z.FONT_SERIF); g.textAlign = 'right'; g.fillStyle = 'rgba(243, 207, 153, .76)';
    g.fillText(boss.state === 'broken' ? '破绽已现 · 伤害提升 25%' : '破绽', x + w, py + 16);
    font(g, 600, 10, Z.FONT_SERIF); g.textAlign = 'left'; g.fillStyle = 'rgba(243, 207, 153, .66)';
    g.fillText(boss.state === 'broken' ? '全力输出' : '第 ' + boss.phase + ' 阶段', x, py + 16);
    g.restore();
  };

  Hud.prototype._combo = function (g, game) {
    if (game.combo < 2) return;
    var pop = Z.easeOut(Z.clamp(game.comboPulse, 0, 1));
    g.save();
    g.translate(1246, 135); g.scale(1 + pop * .14, 1 + pop * .14); g.translate(-1246, -135);
    font(g, 700, 15, Z.FONT_SERIF); g.textAlign = 'right'; g.textBaseline = 'alphabetic';
    g.fillStyle = 'rgba(255, 224, 179, .8)'; g.fillText('连击', 1246, 95);
    font(g, 900, 53 + pop * 5, Z.FONT_DISPLAY); g.textAlign = 'right';
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(35, 15, 16, .88)'; g.lineWidth = 6;
    g.strokeText(String(game.combo), 1246, 140);
    var lg = g.createLinearGradient(0, 100, 0, 144);
    lg.addColorStop(0, '#fff0c0'); lg.addColorStop(.55, '#ffc678'); lg.addColorStop(1, '#f07a4f');
    g.fillStyle = lg; g.fillText(String(game.combo), 1246, 140);
    g.restore();
    /* 连击时限条 */
    g.save();
    Z.roundRect(g, 1112, 149, 134, 3.5, 1.8); g.fillStyle = 'rgba(10, 14, 22, .68)'; g.fill();
    g.save(); Z.roundRect(g, 1112, 149, 134, 3.5, 1.8); g.clip();
    g.fillStyle = 'rgba(255, 191, 112, .86)'; g.fillRect(1112, 149, 134 * Z.clamp(game.comboTimer / 2.35, 0, 1), 3.5); g.restore();
    g.restore();
  };

  function iconAttack(g) {
    g.save(); g.lineCap = 'round';
    g.strokeStyle = 'rgba(255, 179, 105, .32)'; g.lineWidth = 9; g.beginPath(); g.arc(-2, 1, 16, -2.2, .55); g.stroke();
    g.strokeStyle = '#ffc57c'; g.lineWidth = 3.6; g.beginPath(); g.arc(-2, 1, 16, -2.2, .55); g.stroke();
    g.strokeStyle = '#ecd6b0'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-14, 15); g.lineTo(14, -14); g.stroke();
    g.fillStyle = '#d8a65e'; g.save(); g.translate(14, -14); g.rotate(-.76); Z.roundRect(g, -5, -3, 10, 6, 2); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255, 239, 201, .72)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-11, 12); g.lineTo(8, -8); g.stroke();
    g.restore();
  }
  function iconSkill(g) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    var rg = g.createRadialGradient(0, 2, 1, 0, 2, 22);
    rg.addColorStop(0, 'rgba(255, 182, 89, .5)'); rg.addColorStop(1, 'rgba(255, 93, 55, 0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 2, 22, 0, TAU); g.fill();
    g.restore();
    g.save();
    var path1 = function (c) { c.moveTo(-5, 16); c.bezierCurveTo(-22, 6, -10, -7, 2, -19); c.bezierCurveTo(-1, -7, 10, -4, 8, 8); c.bezierCurveTo(7, 14, 1, 17, -5, 16); c.closePath(); };
    g.beginPath(); path1(g); g.fillStyle = '#ec6b45'; g.fill();
    g.beginPath(); path1(g); g.strokeStyle = '#ffbd6e'; g.lineWidth = 1.7; g.stroke();
    g.beginPath(); g.moveTo(7, 15); g.bezierCurveTo(21, 8, 15, -3, 13, -11); g.bezierCurveTo(24, 0, 22, 11, 12, 17); g.closePath(); g.fillStyle = '#f4a85c'; g.fill();
    g.beginPath(); g.moveTo(-3, 13); g.bezierCurveTo(-11, 5, -4, 0, 2, -6); g.bezierCurveTo(4, 2, 7, 10, 1, 14); g.closePath(); g.fillStyle = '#ffe4a7'; g.fill();
    g.restore();
  }
  function iconDodge(g) {
    g.save(); g.lineCap = 'round';
    g.strokeStyle = 'rgba(122, 224, 208, .24)'; g.lineWidth = 8;
    g.beginPath(); g.arc(0, 2, 15, .2, 2.3); g.stroke();
    g.strokeStyle = '#8de6d8'; g.lineWidth = 2.8;
    g.beginPath(); g.arc(0, 2, 15, .2, 2.3); g.stroke();
    g.beginPath(); g.moveTo(-14, -4); g.lineTo(8, -4); g.moveTo(-18, 3); g.lineTo(4, 3); g.moveTo(-10, 10); g.lineTo(10, 10); g.stroke();
    g.strokeStyle = 'rgba(211, 255, 247, .75)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-9, -8); g.lineTo(10, -8); g.moveTo(-4, 16); g.lineTo(13, 16); g.stroke();
    circle(g, 4, -1, 3.2, '#d5fbf4', '#1c5051', 1.4);
    g.restore();
  }

  Hud.prototype._abilitySlots = function (touch, player) {
    var hero = player ? (player.heroDef || (Z.HEROES && Z.HEROES[player.heroId])) : null;
    var skill = (player && player.skill) || (hero && hero.skill) || {};
    var dodge = (player && player.dodge) || (hero && hero.dodge) || {};
    var attackName = (hero && hero.comboName) || (hero && hero.attacks && hero.attacks[0] && hero.attacks[0].name) || '四段连击';
    var cdText = String(Math.round((skill.cooldown === undefined ? 5 : skill.cooldown) * 10) / 10).replace(/\.0$/, '');
    var dcdText = String(Math.round((dodge.cooldown === undefined ? 0.75 : dodge.cooldown) * 100) / 100);
    return [
      { title: attackName, sub: '四段连击', key: touch ? '击' : 'J', icon: iconAttack, kind: 'attack' },
      { title: skill.name || '技能', sub: (skill.cost || 0) + '灵力 · ' + (touch ? '冷' : '') + cdText + '秒', key: touch ? '术' : 'K', icon: iconSkill, kind: 'skill' },
      { title: dodge.name || '闪避', sub: '无敌 · ' + dcdText + '秒', key: touch ? '闪' : 'Shift', icon: iconDodge, kind: 'dodge' }
    ];
  };

  /* PERF-08：技能栏的底图/图标/标题/键帽是静态的（仅触屏/键盘两种），按 2× 缓存；动态的冷却/连段/提示每帧画。 */
  Hud.prototype._abilityBase = function (g, x, s) {
    var y0 = 644, sw = 128, sh = 64;
    g.save();
    Z.roundRect(g, x, y0, sw, sh, 9);
    var bg = g.createLinearGradient(0, y0, 0, y0 + sh);
    bg.addColorStop(0, 'rgba(20, 27, 40, .89)'); bg.addColorStop(1, 'rgba(7, 11, 19, .88)');
    g.fillStyle = bg; g.fill();
    var accent = s.kind === 'skill' ? '255, 177, 103' : s.kind === 'dodge' ? '120, 220, 206' : '231, 186, 120';
    g.strokeStyle = 'rgba(' + accent + ', .36)'; g.lineWidth = 1.2; g.stroke();
    Z.roundRect(g, x + 8, y0 + 9, 46, 46, 8); g.fillStyle = 'rgba(255, 238, 208, .055)'; g.fill();
    g.strokeStyle = 'rgba(' + accent + ', .16)'; g.lineWidth = 1; g.stroke();
    g.save(); g.translate(x + 33, y0 + 35); s.icon(g); g.restore();
    font(g, 700, 13.5, Z.FONT_SERIF); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#f4dfbd'; g.fillText(s.title, x + 61, y0 + 24);
    var kw = s.key.length > 1 ? 31 : 20;
    Z.roundRect(g, x + 8, y0 + 6, kw, 18, 4); g.fillStyle = 'rgba(12, 18, 28, .88)'; g.fill();
    g.strokeStyle = 'rgba(239, 206, 156, .5)'; g.lineWidth = 1; g.stroke();
    font(g, 700, s.key.length > 1 ? 8 : 10, Z.FONT_UI); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f8e6c5'; g.fillText(s.key, x + 8 + kw / 2, y0 + 15.5);
    g.restore();
  };

  Hud.prototype._ensureAbilityCache = function (touch, player) {
    var heroKey = (player && player.heroId) || 'xuanyuan';
    if (this._abilityCache && this._abilityCacheTouch === touch && this._abilityCacheHero === heroKey) return;
    var S = 2, sw = 128, gap = 9, total = sw * 3 + gap * 2, x0 = (1280 - total) / 2, y0 = 644, h = 64;
    var c = document.createElement('canvas'); c.width = total * S; c.height = h * S;
    var x = c.getContext('2d'); x.setTransform(S, 0, 0, S, -x0 * S, -y0 * S);
    var slots = this._abilitySlots(touch, player);
    for (var i = 0; i < slots.length; i++) this._abilityBase(x, x0 + i * (sw + gap), slots[i]);
    this._abilityCache = c; this._abilityCacheTouch = touch; this._abilityCacheHero = heroKey;
  };

  Hud.prototype._abilities = function (g, game) {
    var p = game.player, touch = game.touchMode;
    var sw = 128, sh = 64, gap = 9, total = sw * 3 + gap * 2, x0 = (1280 - total) / 2, y0 = 644;
    this._ensureAbilityCache(touch, p);
    g.drawImage(this._abilityCache, x0, y0, total, sh);
    var slots = this._abilitySlots(touch, p);
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i], x = x0 + i * (sw + gap);
      g.save();
      var warn = s.kind === 'skill' && p.skillCooldown <= 0 && p.mp < p.skill.cost;
      font(g, 500, 10, Z.FONT_SERIF); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.fillStyle = warn ? '#ff9e8b' : 'rgba(220, 204, 180, .64)';
      g.fillText(warn ? '灵力不足' : s.sub, x + 61, y0 + 40);
      /* 普攻四段指示 */
      if (s.kind === 'attack') {
        var activeStage = (p.action === 'attack' || p.comboGrace > 0) ? p.attackStage : 0;
        for (var j = 0; j < 4; j++) {
          var px = x + 61 + j * 13;
          Z.roundRect(g, px, y0 + 49, 9, 4, 2);
          g.fillStyle = j < activeStage ? (j === activeStage - 1 ? '#ffd28b' : '#dc9e5d') : 'rgba(235, 205, 162, .17)'; g.fill();
        }
        if (p.comboGrace > 0 && p.attackStage > 0 && p.attackStage < 4) {
          font(g, 500, 9, Z.FONT_UI); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(244, 205, 153, .65)';
          g.fillText('接 ' + (p.attackStage + 1), x + sw - 8, y0 + 54);
        }
      }
      /* 冷却遮罩 */
      var cd = 0, maxCd = 1;
      if (s.kind === 'skill') { cd = p.skillCooldown; maxCd = p.skill.cooldown; }
      if (s.kind === 'dodge') { cd = p.dodgeCooldown; maxCd = p.dodge.cooldown; }
      if (cd > 0.01) {
        var accent = s.kind === 'skill' ? '255, 177, 103' : s.kind === 'dodge' ? '120, 220, 206' : '231, 186, 120';
        g.save(); Z.roundRect(g, x, y0, sw, sh, 9); g.clip();
        var ratio = Z.clamp(cd / maxCd, 0, 1);
        var hh = sh * ratio;
        g.fillStyle = 'rgba(4, 7, 13, .64)'; g.fillRect(x, y0, sw, hh);
        g.fillStyle = 'rgba(' + accent + ', .23)'; g.fillRect(x, y0 + hh - 1.5, sw, 1.5);
        g.restore();
        font(g, 700, 19, Z.FONT_UI); g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#fff0d5';
        g.fillText(cd.toFixed(1), x + 32, y0 + 35);
        font(g, 600, 9.5, Z.FONT_SERIF); g.fillStyle = 'rgba(255, 228, 190, .7)';
        g.fillText('调息', x + 32, y0 + 51);
      }
      g.restore();
    }
  };

  Hud.prototype._hint = function (g, game) {
    var h = game.hint;
    if (h.time <= 0 || !h.text) return;
    var fade = Math.min(1, h.time / .4, (h.max - h.time) / .25);
    if (fade <= 0) return;
    g.save(); g.globalAlpha = fade;
    font(g, 500, 13, Z.FONT_SERIF);
    var tw = g.measureText(h.text).width;
    var w = Math.min(760, tw + 40), x = (1280 - w) / 2, y = 91;
    Z.roundRect(g, x, y, w, 28, 14); g.fillStyle = 'rgba(8, 13, 22, .72)'; g.fill();
    g.strokeStyle = 'rgba(231, 186, 120, .26)'; g.lineWidth = 1; g.stroke();
    diamond(g, x + 16, y + 14, 3.2, '#e8b56e', null);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f1dfc1'; g.fillText(h.text, 640, y + 14.5);
    g.restore();
  };

  /* CHAR-01：被动区按 heroId 与 heroState 绘制；玄猿无额外被动不显示。斗势/龙鳞的状态由后续 hook 初始化。 */
  Hud.prototype._passive = function (g, game) {
    var p = game.player;
    var hero = p.heroDef || (Z.HEROES && Z.HEROES[p.heroId]) || {};
    var passive = hero.passive || p.passive;
    if (!passive || !passive.id || passive.id === 'none') return;
    var st = p.heroState || {};
    var has = function (k) { return Object.prototype.hasOwnProperty.call(st, k); };
    var x = 20, y = 142;
    g.save();
    Z.roundRect(g, x, y, 188, 30, 8);
    g.fillStyle = 'rgba(8, 13, 22, .62)'; g.fill();
    g.strokeStyle = 'rgba(231, 186, 120, .26)'; g.lineWidth = 1; g.stroke();
    font(g, 700, 11, Z.FONT_SERIF); g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#e8c58e'; g.fillText('被动 · ' + passive.name, x + 10, y + 15.5);
    if (passive.id === 'doushi' && has('stacks')) {
      var stacks = Z.clamp(st.stacks || 0, 0, 3);
      for (var i = 0; i < 3; i++) diamond(g, x + 118 + i * 16, y + 15.5, 4.6, i < stacks ? '#ffd27b' : 'rgba(235, 205, 162, .18)', i < stacks ? '#ffe9b5' : 'rgba(235, 205, 162, .35)');
      if (st.stackTimer > 0) {
        g.fillStyle = 'rgba(255, 210, 123, .85)';
        g.fillRect(x + 106, y + 25, 68 * Z.clamp(st.stackTimer / 8, 0, 1), 2);
      }
    } else if (passive.id === 'longlin' && has('shield')) {
      var hasShield = st.shield > 0;
      diamond(g, x + 126, y + 15.5, 5, hasShield ? '#9fe8f2' : 'rgba(159, 232, 242, .16)', hasShield ? '#e9f8ff' : 'rgba(159, 232, 242, .4)');
      font(g, 600, 9.5, Z.FONT_SERIF); g.textAlign = 'left';
      g.fillStyle = hasShield ? '#c9f4fa' : 'rgba(201, 244, 250, .7)';
      g.fillText(hasShield ? '护盾' : (st.shieldRecharge ? Math.max(0, st.shieldRecharge).toFixed(1) + 's' : '充能'), x + 137, y + 16);
    }
    g.restore();
  };

  Hud.prototype._toast = function (g, game) {
    var ti = game.toastInfo;
    if (ti.time <= 0 || !ti.text) return;
    var fade = Math.min(1, ti.time / .3, (ti.max - ti.time) / .12);
    if (fade <= 0) return;
    g.save(); g.globalAlpha = fade;
    font(g, 600, 14, Z.FONT_SERIF);
    var tw = g.measureText(ti.text).width, w = tw + 40, x = (1280 - w) / 2;
    Z.roundRect(g, x, 129, w, 29, 8);
    g.fillStyle = ti.style === 'good' ? 'rgba(13, 29, 28, .86)' : 'rgba(31, 19, 18, .86)'; g.fill();
    g.strokeStyle = ti.style === 'good' ? 'rgba(130, 220, 192, .45)' : 'rgba(239, 174, 102, .45)'; g.lineWidth = 1; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ti.style === 'good' ? '#b5efd8' : '#ffd8a1';
    g.fillText(ti.text, 640, 143.5);
    g.restore();
  };

  Hud.prototype._banner = function (g, game) {
    var b = game.banner;
    if (b.time <= 0 || !b.text) return;
    var elapsed = b.max - b.time;
    var a = Z.clamp(Math.min(elapsed / .28, b.time / .42), 0, 1);
    if (a <= 0) return;
    var style = b.style || 'gold';
    var col = style === 'danger' ? '#ffd1ac' : style === 'jade' ? '#c5efd8' : '#ffe4b1';
    var line = style === 'danger' ? 'rgba(255, 134, 100, .58)' : style === 'jade' ? 'rgba(137, 221, 190, .5)' : 'rgba(231, 186, 120, .55)';
    g.save(); g.globalAlpha = a;
    var y = 190;
    var band = g.createLinearGradient(260, 0, 1020, 0);
    band.addColorStop(0, 'rgba(7, 11, 18, 0)'); band.addColorStop(.22, 'rgba(7, 11, 18, .66)'); band.addColorStop(.5, 'rgba(7, 11, 18, .78)'); band.addColorStop(.78, 'rgba(7, 11, 18, .66)'); band.addColorStop(1, 'rgba(7, 11, 18, 0)');
    g.fillStyle = band; g.fillRect(250, y - 42, 780, 99);
    var lg = g.createLinearGradient(270, 0, 1010, 0);
    lg.addColorStop(0, 'rgba(231, 186, 120, 0)'); lg.addColorStop(.5, line); lg.addColorStop(1, 'rgba(231, 186, 120, 0)');
    g.strokeStyle = lg; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(270, y - 42); g.lineTo(1010, y - 42); g.moveTo(270, y + 57); g.lineTo(1010, y + 57); g.stroke();
    diamond(g, 640, y - 42, 5, 'rgba(13, 17, 26, .95)', line);
    diamond(g, 640, y + 57, 5, 'rgba(13, 17, 26, .95)', line);
    font(g, 900, b.text.length > 8 ? 39 : 46, Z.FONT_DISPLAY); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(15, 10, 16, .74)'; g.lineWidth = 6;
    g.strokeText(b.text, 640, y + 2);
    var tg = g.createLinearGradient(0, y - 26, 0, y + 25);
    tg.addColorStop(0, '#fff4d5'); tg.addColorStop(.5, col); tg.addColorStop(1, style === 'danger' ? '#e57657' : style === 'jade' ? '#7bc8ad' : '#d08e55');
    g.fillStyle = tg; g.fillText(b.text, 640, y + 2);
    if (b.sub) {
      font(g, 500, 14.5, Z.FONT_SERIF); g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(244, 226, 202, .86)';
      g.fillText(b.sub, 640, y + 40);
    }
    g.restore();
  };

  Hud.prototype.draw = function (g, game, dt) {
    if (game.state === 'menu' || game.state === 'intro') return;
    if (game.state === 'victory' || game.state === 'defeat') {
      /* 结算面板覆盖后，HUD 只保留淡淡的底，不再抢视线 */
    }
    this._playerPanel(g, game);
    this._passive(g, game);
    this._stageHeader(g, game);
    this._bossBar(g, game, dt || 0);
    this._combo(g, game);
    this._abilities(g, game);
    this._hint(g, game);
    this._toast(g, game);
    this._banner(g, game);
  };

  Z.Hud = Hud;
})();
