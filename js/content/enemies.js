/* 造梦西游 V1.0 — 序章敌人数据（DATA-03；行为类/美术在运行时注册） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerEnemyType !== 'function') throw new Error('content/enemies.js 必须在 js/content/registry.js 之后加载。');

  Z.registerEnemyType({ id: 'scout', name: '赤尾妖卒', hp: 78, attack: 12, defense: 1, speed: 168, w: 48, h: 96, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.28, idleMax: 0.52, dropChance: 0.36, removalTime: 1.12, deathDuration: 0.9, classId: 'scout', artId: 'scout' });
  Z.registerEnemyType({ id: 'archer', name: '赤羽妖', hp: 62, attack: 10, defense: 0, speed: 124, w: 46, h: 98, poiseMax: 0, armor: false, elite: false, boss: false, idleMin: 0.36, idleMax: 0.62, dropChance: 0.38, removalTime: 1.18, deathDuration: 0.95, classId: 'archer', artId: 'archer' });
  Z.registerEnemyType({ id: 'brute', name: '青藤力士', hp: 238, attack: 20, defense: 4, speed: 84, w: 86, h: 142, poiseMax: 95, armor: true, elite: true, boss: false, idleMin: 0.40, idleMax: 0.64, dropChance: 0.82, removalTime: 1.25, deathDuration: 1.05, classId: 'brute', artId: 'brute' });
  Z.registerEnemyType({ id: 'chiyan', name: '赤魇妖王', hp: 1080, attack: 20, defense: 4, speed: 142, w: 118, h: 198, poiseMax: 125, armor: true, elite: false, boss: true, idleMin: 0.2, idleMax: 0.2, dropChance: 0, removalTime: 2.6, deathDuration: 1.6, phaseThresholds: [0.60, 0.30], phaseNames: ['赤魇', '焚渊', '烬灭'], classId: 'chiyan', artId: 'chiyan' });
})();
