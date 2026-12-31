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

  /* 第二章 · 斜月三星洞（CH2-01 数据/文案切片；敌人行为/美术与主题画面在 CH2-02~04 前暂用现有占位映射） */
  Z.registerChapter({
    id: 'xianyue', order: 2, name: '斜月三星洞', subtitle: '三星问心', themeId: 'xianyue',
    intro: {
      poem: '斜月三星，洞中无岁月；问心一棒，照见来时路。',
      copy: '菩提祖师的道场星雾缭绕，三关问心。哪吒三太子镇守三星殿前，火尖枪下没有虚招，只有你能否接住的当下。'
    },
    stages: [
      {
        id: '2-1', chapterId: 'xianyue', index: 1, name: '三星坪', kind: 'mob', parTime: 100,
        intro: {
          poem: '三星坪上星屑落，松影深处听道声。',
          copy: '三星道童持木剑守坪，观星灵鹤在松影间盘旋。穿过星雾，向听道崖去。',
          objective: '清理三波妖物'
        },
        waves: [
          {
            banner: { title: '第一波 · 三星道童', sub: '木剑连刺，看准蓄力再进身', style: 'gold', duration: 2.15 },
            enemies: [{ type: 'sanxing_daotong', x: 840 }, { type: 'sanxing_daotong', x: 1000 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第一波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第二波 · 星羽掠空', sub: '观星灵鹤会连发三枚星羽，先贴近它', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'sanxing_daotong', x: 820 }, { type: 'sanxing_daotong', x: 960 }, { type: 'guanxing_linghe', x: 1120 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第二波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第三波 · 三星坪合围', sub: '道童与灵鹤齐出，优先清掉远程', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'sanxing_daotong', x: 780 }, { type: 'sanxing_daotong', x: 900 }, { type: 'sanxing_daotong', x: 1020 }, { type: 'guanxing_linghe', x: 1100 }, { type: 'guanxing_linghe', x: 1160 }]
          }
        ]
      },
      {
        id: '2-2', chapterId: 'xianyue', index: 2, name: '听道崖', kind: 'elite', parTime: 130,
        intro: {
          poem: '听道崖前松风静，一石镇洞百年心。',
          copy: '镇洞石狮守在听道崖，石扑与震地吼封住去路。破其护甲，才能踏上三星殿前。',
          objective: '击败镇洞石狮'
        },
        waves: [
          {
            banner: { title: '第一波 · 听道崖前', sub: '道童与灵鹤引路，先破近身再避星羽', style: 'gold', duration: 2.15 },
            enemies: [{ type: 'sanxing_daotong', x: 820 }, { type: 'sanxing_daotong', x: 960 }, { type: 'guanxing_linghe', x: 1120 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第一波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第二波 · 松影星羽', sub: '两只灵鹤会交错连发，贴近后逐一击破', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'sanxing_daotong', x: 800 }, { type: 'sanxing_daotong', x: 940 }, { type: 'guanxing_linghe', x: 1080 }, { type: 'guanxing_linghe', x: 1160 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第二波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第三波 · 镇洞石狮', sub: '石狮护甲厚重，破势打满才能创造破绽', style: 'danger', duration: 2.35 },
            enemies: [{ type: 'zhendong_shishi', x: 900 }, { type: 'sanxing_daotong', x: 1040 }, { type: 'guanxing_linghe', x: 1140 }]
          }
        ]
      },
      {
        id: '2-3', chapterId: 'xianyue', index: 3, name: '三星殿前', kind: 'boss', parTime: 160,
        intro: {
          poem: '三星殿前星河流转，火尖枪下只问当下。',
          copy: '哪吒三太子镇守三星殿前，火尖枪下没有虚招，只有你能否接住的当下。',
          objective: '击败哪吒'
        },
        waves: [
          {
            banner: { title: '三星殿前 · 哪吒', sub: '莲花化身 · 三头六臂 · 业火红莲', style: 'danger', duration: 2.35 },
            enemies: [{ type: 'nezha', x: 1118 }]
          }
        ]
      }
    ]
  });

  /* 第三章 · 天庭（CH3-01 数据/文案切片；敌人行为/美术、王灵官正式 Boss 与主题画面在 CH3-02~04 前暂用现有占位映射） */
  Z.registerChapter({
    id: 'tianting', order: 3, name: '天庭', subtitle: '南天问法', themeId: 'tianting',
    intro: {
      poem: '金阙千重，云路无尘；一鞭落处，问法何人。',
      copy: '南天门的金云被执念染红。过通明殿，至灵霄殿外，雷火中王灵官横鞭而立，考校来者可有问天的胆气。'
    },
    stages: [
      {
        id: '3-1', chapterId: 'tianting', index: 1, name: '南天门', kind: 'mob', parTime: 100,
        intro: {
          poem: '南天门外金云起，玉柱千重锁旧关。',
          copy: '南天兵持银枪守门，御剑仙官御双剑掠阵。踏过金云，向通明殿去。',
          objective: '清理三波妖物'
        },
        waves: [
          {
            banner: { title: '第一波 · 南天兵', sub: '银枪突刺，看准蓄力再进身', style: 'gold', duration: 2.15 },
            enemies: [{ type: 'nantian_bing', x: 840 }, { type: 'nantian_bing', x: 1000 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第一波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第二波 · 飞剑逐风', sub: '御剑仙官双剑先后发出，贴近或侧移', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'nantian_bing', x: 820 }, { type: 'nantian_bing', x: 960 }, { type: 'yujian_xianguan', x: 1120 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第二波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第三波 · 金云合围', sub: '南天兵与仙官齐出，优先清掉远程', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'nantian_bing', x: 780 }, { type: 'nantian_bing', x: 900 }, { type: 'nantian_bing', x: 1020 }, { type: 'yujian_xianguan', x: 1100 }, { type: 'yujian_xianguan', x: 1160 }]
          }
        ]
      },
      {
        id: '3-2', chapterId: 'tianting', index: 2, name: '通明殿', kind: 'elite', parTime: 130,
        intro: {
          poem: '通明殿上雷声隐，金甲天将镇重门。',
          copy: '金甲天将横戟守在通明殿，戟扫与震岳踏封住前路。破其护甲，才能踏上灵霄殿外。',
          objective: '击败金甲天将'
        },
        waves: [
          {
            banner: { title: '第一波 · 通明殿前', sub: '南天兵与仙官列阵，先破近身再避飞剑', style: 'gold', duration: 2.15 },
            enemies: [{ type: 'nantian_bing', x: 820 }, { type: 'nantian_bing', x: 960 }, { type: 'yujian_xianguan', x: 1120 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第一波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第二波 · 仙官列阵', sub: '两名御剑仙官交错出剑，贴近后逐一击破', style: 'gold', duration: 2.35 },
            enemies: [{ type: 'nantian_bing', x: 800 }, { type: 'nantian_bing', x: 940 }, { type: 'yujian_xianguan', x: 1080 }, { type: 'yujian_xianguan', x: 1160 }],
            clearHeal: { hp: 16, mp: 16 },
            clearBanner: { title: '第二波已破', sub: '灵息流转 · 气血 +16 · 灵力 +16', style: 'jade', duration: 1.9 }
          },
          {
            banner: { title: '第三波 · 金甲天将', sub: '金甲天将护甲厚重，破势打满才能创造破绽', style: 'danger', duration: 2.35 },
            enemies: [{ type: 'jinjia_tianjiang', x: 900 }, { type: 'nantian_bing', x: 1040 }, { type: 'yujian_xianguan', x: 1140 }]
          }
        ]
      },
      {
        id: '3-3', chapterId: 'tianting', index: 3, name: '灵霄殿外', kind: 'boss', parTime: 160,
        intro: {
          poem: '灵霄殿外雷火动，一鞭问法几人还。',
          copy: '王灵官横鞭镇守灵霄殿外，金鞭雷火之下只问来者可有问天的胆气。',
          objective: '击败王灵官'
        },
        waves: [
          {
            banner: { title: '灵霄殿外 · 王灵官', sub: '金鞭镇门 · 三目神光 · 火轮雷罚', style: 'danger', duration: 2.35 },
            enemies: [{ type: 'wanglingguan', x: 1118 }]
          }
        ]
      }
    ]
  });
})();
