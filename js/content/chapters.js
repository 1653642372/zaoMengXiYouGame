/* 造梦西游 V1.0 — 章节/关卡数据（DATA-03：序章落霞谷适配，V0.2 波次逐项保持） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerChapter !== 'function') throw new Error('content/chapters.js 必须在 js/content/registry.js 之后加载。');

  Z.registerChapter({
    id: 'prologue', order: 0, name: '落霞谷', subtitle: '序章', themeId: 'prologue',
    intro: {
      poem: '暮色燃尽群山，妖雾封锁古道。',
      copy: '妖王赤魇盘踞谷中，三阵妖物守着入谷古道。破开前阵，逼出妖王，在暮色完全沉没之前了结此战。'
    },
    stages: [
      {
        id: '0-1', chapterId: 'prologue', index: 1, name: '落霞谷', kind: 'trial', parTime: 160,
        intro: {
          poem: '暮色燃尽群山，妖雾封锁古道。',
          copy: '妖王赤魇盘踞谷中，三阵妖物守着入谷古道。破开前阵，逼出妖王，在暮色完全沉没之前了结此战。',
          objective: '破三阵 · 讨妖王'
        },
        waves: [
          {
            banner: { title: '第一阵 · 妖卒拦路', sub: '破军四式，连按成势', style: 'gold', duration: 2.15 },
            enemies: [{ type: 'scout', x: 905 }, { type: 'scout', x: 1080 }],
            clearHeal: { hp: 18, mp: 18 },
            clearBanner: { title: '一阵已破', sub: '灵息流转 · 气血 +18 · 灵力 +18', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第二阵 · 藤甲与赤羽', sub: '力士的震地范围很广 · 跃起或闪身避开', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'scout', x: 840 }, { type: 'brute', x: 1030 }, { type: 'archer', x: 1142 }],
            clearHeal: { hp: 22, mp: 24 },
            clearBanner: { title: '一阵已破', sub: '灵息流转 · 气血 +22 · 灵力 +24', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '妖王降世', sub: '赤魇 · 镇守落霞谷', style: 'danger', duration: 2.35 },
            enemies: [{ type: 'chiyan', x: 1118 }]
          }
        ]
      }
    ]
  });
})();
