/* 造梦西游 V1.0 — 英雄数据（DATA-02：先搬玄猿，V0.2 基线不变） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerHero !== 'function') throw new Error('content/heroes.js 必须在 js/content/registry.js 之后加载。');

  Z.registerHero({
    id: 'xuanyuan', name: '玄猿', title: '巡山行者', role: '均衡 · 火系棍法', difficulty: 2,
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
})();
