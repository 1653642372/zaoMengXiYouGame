/* 造梦西游 V1.0 — 序章与第一章敌人数据（DATA-03/CH1-01；第一章暂用现有行为类/美术占位） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerEnemyType !== 'function') throw new Error('content/enemies.js 必须在 js/content/registry.js 之后加载。');

  Z.registerEnemyType({ id: 'scout', name: '赤尾妖卒', hp: 78, attack: 12, defense: 1, speed: 168, w: 48, h: 96, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.28, idleMax: 0.52, dropChance: 0.36, removalTime: 1.12, deathDuration: 0.9, classId: 'scout', artId: 'scout' });
  Z.registerEnemyType({ id: 'archer', name: '赤羽妖', hp: 62, attack: 10, defense: 0, speed: 124, w: 46, h: 98, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.36, idleMax: 0.62, dropChance: 0.38, removalTime: 1.18, deathDuration: 0.95, classId: 'archer', artId: 'archer' });
  Z.registerEnemyType({ id: 'brute', name: '青藤力士', hp: 238, attack: 20, defense: 4, speed: 84, w: 86, h: 142, poiseMax: 95, armor: true, elite: true, boss: false, idleMin: 0.40, idleMax: 0.64, dropChance: 0.82, removalTime: 1.25, deathDuration: 1.05, classId: 'brute', artId: 'brute' });
  Z.registerEnemyType({ id: 'chiyan', name: '赤魇妖王', hp: 1080, attack: 20, defense: 4, speed: 142, w: 118, h: 198, poiseMax: 125, armor: true, elite: false, boss: true, idleMin: 0.2, idleMax: 0.2, dropChance: 0, removalTime: 2.6, deathDuration: 1.6, phaseThresholds: [0.60, 0.30], phaseNames: ['赤魇', '焚渊', '烬灭'], phaseHints: { 2: '焚珠腾空，妖王的攻势更急了。留意落点，善用踏云步。', 3: '烬火尽出！三连斩与跃斩会更加频繁，稳住连击节奏。' }, classId: 'chiyan', artId: 'chiyan' });
  /* CH1-01 最小可进关切片：数值按第一章设计落库；行为类/美术在 CH1-02/03 前暂映射到现有序章类（不改变已注册序章 id）。 */
  Z.registerEnemyType({ id: 'shijiahou', name: '石甲猴', hp: 92, attack: 13, defense: 2, speed: 150, w: 52, h: 100, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.32, idleMax: 0.56, dropChance: 0.34, removalTime: 1.12, deathDuration: 0.9, classId: 'shijiahou', artId: 'shijiahou' });
  Z.registerEnemyType({ id: 'lingtaojing', name: '灵桃精', hp: 56, attack: 9, defense: 0, speed: 130, w: 46, h: 96, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.36, idleMax: 0.62, dropChance: 0.34, removalTime: 1.18, deathDuration: 0.95, classId: 'lingtaojing', artId: 'lingtaojing' });
  Z.registerEnemyType({ id: 'juling', name: '巨灵神', hp: 900, attack: 18, defense: 3, speed: 126, w: 118, h: 190, poiseMax: 110, armor: true, elite: false, boss: true, idleMin: 0.2, idleMax: 0.2, dropChance: 0, removalTime: 2.6, deathDuration: 1.6, phaseThresholds: [0.50], phaseNames: ['开山', '法天象地'], phaseHints: { 2: '巨灵神体型暴涨，双斧连扫与落石将现。' }, classId: 'juling', artId: 'juling' });
})();
