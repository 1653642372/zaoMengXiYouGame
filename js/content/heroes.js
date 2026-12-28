/* 造梦西游 V1.0 — 英雄数据（DATA-02 玄猿基线；CHAR-01 补齐三人数据，行为/美术由后续任务接入） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerHero !== 'function') throw new Error('content/heroes.js 必须在 js/content/registry.js 之后加载。');

  /* 玄猿：V0.2 回归基线，数值/时序不改。 */
  Z.registerHero({
    id: 'xuanyuan', name: '玄猿', title: '巡山行者', role: '均衡 · 火系棍法', difficulty: 2,
    comboName: '破军四式',
    stats: { maxHp: 240, maxMp: 100, mpStart: 64, mpRegen: 2.4, speed: 310, jumpVel: -930 },
    attacks: [
      { name: '横云扫', duration: 0.36, cancelAt: 0.19, hitStart: 0.085, hitEnd: 0.19, damage: 20, poise: 12, reach: 124, back: 12, height: 152, knockX: 190, lift: 0, hitstop: 0.035, heavy: false, lunge: 150, slash: 'arc' },
      { name: '挑月', duration: 0.40, cancelAt: 0.225, hitStart: 0.105, hitEnd: 0.215, damage: 23, poise: 15, reach: 134, back: 12, height: 192, knockX: 95, lift: 500, hitstop: 0.045, heavy: false, lunge: 100, slash: 'crescentUp' },
      { name: '破云', duration: 0.44, cancelAt: 0.265, hitStart: 0.12, hitEnd: 0.235, damage: 29, poise: 19, reach: 154, back: 12, height: 154, knockX: 430, lift: 120, hitstop: 0.06, heavy: true, lunge: 230, slash: 'thrust' },
      { name: '镇岳', duration: 0.62, cancelAt: 0.51, hitStart: 0.205, hitEnd: 0.32, damage: 45, poise: 35, reach: 194, back: 12, height: 188, knockX: 410, lift: 540, hitstop: 0.10, heavy: true, lunge: 65, slash: 'slam' }
    ],
    skill: {
      name: '流火棍', cost: 28, cooldown: 5.0, duration: 0.56, cancelAt: 0.56,
      hitStart: 0.10, hitEnd: 0.27, damage: 46, poise: 34, reach: 214, back: 28, height: 194,
      knockX: 380, lift: 640, hitstop: 0.085, heavy: true, lunge: 540, slash: 'skillArc'
    },
    dodge: { name: '踏云步', duration: 0.27, invulnEnd: 0.22, cooldown: 0.75, speed: 780 },
    passive: { id: 'none', name: '无额外被动', text: '沿用共通的完美闪避回灵（+6 灵力）' }
  });

  /* 孙悟空：数据先落库；斗势/技能强化与专属美术音效在 CHAR-02/03 实现。 */
  Z.registerHero({
    id: 'wukong', name: '孙悟空', title: '齐天大圣', role: '近战爆发 · 机动', difficulty: 3,
    comboName: '如意四式',
    stats: { maxHp: 230, maxMp: 100, mpStart: 64, mpRegen: 2.4, speed: 330, jumpVel: -960 },
    attacks: [
      { name: '横扫千军', duration: 0.34, cancelAt: 0.175, hitStart: 0.075, hitEnd: 0.17, damage: 21, poise: 12, reach: 132, back: 12, height: 156, knockX: 180, lift: 0, hitstop: 0.035, heavy: false, lunge: 160, slash: 'wukongArc' },
      { name: '一柱擎天', duration: 0.38, cancelAt: 0.205, hitStart: 0.095, hitEnd: 0.20, damage: 24, poise: 15, reach: 142, back: 12, height: 196, knockX: 95, lift: 520, hitstop: 0.045, heavy: false, lunge: 110, slash: 'wukongUp' },
      { name: '捣海翻江', duration: 0.42, cancelAt: 0.245, hitStart: 0.11, hitEnd: 0.22, damage: 30, poise: 20, reach: 162, back: 12, height: 160, knockX: 440, lift: 140, hitstop: 0.06, heavy: true, lunge: 245, slash: 'wukongThrust' },
      { name: '定海神针', duration: 0.60, cancelAt: 0.49, hitStart: 0.19, hitEnd: 0.31, damage: 50, poise: 38, reach: 200, back: 12, height: 192, knockX: 430, lift: 560, hitstop: 0.10, heavy: true, lunge: 70, slash: 'wukongSlam' }
    ],
    skill: {
      name: '千钧一棒', cost: 30, cooldown: 6.0, duration: 0.60, cancelAt: 0.60,
      hitStart: 0.17, hitEnd: 0.30, damage: 52, poise: 42, reach: 240, back: 10, height: 190,
      knockX: 500, lift: 560, hitstop: 0.095, heavy: true, lunge: 360, slash: 'wukongSkill'
    },
    dodge: { name: '筋斗步', duration: 0.27, invulnEnd: 0.22, cooldown: 0.75, speed: 820 },
    passive: { id: 'doushi', name: '斗势', text: '第4段命中或完美闪避叠1层（最多3层，持续8秒）；每层增伤4%，千钧一棒消耗层数并追加伤害。' }
  });

  /* 小白龙：数据先落库；潮湿/龙鳞与专属美术音效在 CHAR-04/05 实现。 */
  Z.registerHero({
    id: 'bailong', name: '小白龙', title: '西海龙子', role: '中距控场 · 生存', difficulty: 3,
    comboName: '游龙四式',
    stats: { maxHp: 205, maxMp: 120, mpStart: 72, mpRegen: 2.8, speed: 300, jumpVel: -930 },
    attacks: [
      { name: '白龙出水', duration: 0.37, cancelAt: 0.195, hitStart: 0.085, hitEnd: 0.19, damage: 18, poise: 10, reach: 150, back: 12, height: 150, knockX: 170, lift: 0, hitstop: 0.035, heavy: false, lunge: 130, slash: 'bailongArc' },
      { name: '逆鳞挑', duration: 0.41, cancelAt: 0.23, hitStart: 0.105, hitEnd: 0.215, damage: 21, poise: 14, reach: 166, back: 12, height: 196, knockX: 80, lift: 460, hitstop: 0.045, heavy: false, lunge: 95, slash: 'bailongUp' },
      { name: '穿云刺', duration: 0.45, cancelAt: 0.27, hitStart: 0.12, hitEnd: 0.24, damage: 27, poise: 18, reach: 188, back: 12, height: 156, knockX: 400, lift: 110, hitstop: 0.06, heavy: true, lunge: 215, slash: 'bailongThrust' },
      { name: '龙摆尾', duration: 0.64, cancelAt: 0.53, hitStart: 0.215, hitEnd: 0.33, damage: 43, poise: 32, reach: 220, back: 12, height: 194, knockX: 400, lift: 520, hitstop: 0.095, heavy: true, lunge: 60, slash: 'bailongSlam' }
    ],
    skill: {
      name: '龙吟潮生', cost: 32, cooldown: 7.0, duration: 0.60, cancelAt: 0.60,
      hitStart: 0.15, hitEnd: 0.31, damage: 40, poise: 30, reach: 360, back: 0, height: 190,
      knockX: 320, lift: 260, hitstop: 0.07, heavy: true, lunge: 120, slash: 'bailongSkill', applyStatus: 'wet'
    },
    dodge: { name: '游龙步', duration: 0.27, invulnEnd: 0.22, cooldown: 0.75, speed: 780 },
    passive: { id: 'longlin', name: '龙鳞', text: '每场战斗拥有1层龙鳞，抵挡一次伤害并短暂无敌；破碎后18秒充能。' }
  });
})();
