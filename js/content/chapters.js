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

  /* 第一章 · 花果山（CH1-01 数据/文案切片；敌人行为、专属美术与主题画面在 CH1-02~04 前暂用现有占位映射） */
  Z.registerChapter({
    id: 'huaguoshan', order: 1, name: '花果山', subtitle: '齐天旧梦', themeId: 'huaguoshan',
    intro: {
      poem: '桃熟千年，水帘未卷，旧梦却先醒了。',
      copy: '花果山桃林深处，巨灵神奉旨镇山，守着一场不肯醒的齐天旧梦。穿水帘、上巅顶，让他看清眼前的路。'
    },
    stages: [
      {
        id: '1-1', chapterId: 'huaguoshan', index: 1, name: '水帘洞外', kind: 'mob', parTime: 100,
        intro: {
          poem: '桃熟千年，水帘未卷，旧梦却先醒了。',
          copy: '石甲猴守着水帘外的石阶，灵桃精藏在桃枝间。拨开桃林，沿石阶向山巅去。',
          objective: '清理三波妖物'
        },
        waves: [
          {
            banner: { title: '第一波 · 石甲猴', sub: '拳风沉猛，看准蓄力再进身', style: 'gold', duration: 2.15 },
            enemies: [{ type: 'shijiahou', x: 840 }, { type: 'shijiahou', x: 1000 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第一波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第二波 · 桃林伏击', sub: '桃核连发两枚，先贴近灵桃精', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'shijiahou', x: 820 }, { type: 'shijiahou', x: 960 }, { type: 'lingtaojing', x: 1120 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第二波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第三波 · 水帘洞前', sub: '石甲猴与灵桃精合围，优先清掉远程', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'shijiahou', x: 780 }, { type: 'shijiahou', x: 900 }, { type: 'shijiahou', x: 1020 }, { type: 'lingtaojing', x: 1100 }, { type: 'lingtaojing', x: 1160 }]
          }
        ]
      },
      {
        id: '1-2', chapterId: 'huaguoshan', index: 2, name: '花果山巅', kind: 'boss', parTime: 160,
        intro: {
          poem: '水帘尽处，山巅落日正红。',
          copy: '巨灵神奉旨镇山，守着一场不肯醒的齐天旧梦。站在落日里，看清眼前的路。',
          objective: '击败巨灵神'
        },
        waves: [
          {
            banner: { title: '花果山巅 · 巨灵神', sub: '开山 · 法天象地', style: 'danger', duration: 2.35 },
            enemies: [{ type: 'juling', x: 1118 }]
          }
        ]
      }
    ]
  });
})();
