/* 造梦西游 V1.0 — 主题数据（DATA-03 序章适配；CH1-01 花果山占位，画面仍走现有 Backdrop） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerTheme !== 'function') throw new Error('content/themes.js 必须在 js/content/registry.js 之后加载。');

  Z.registerTheme({
    id: 'prologue', chapterId: 'prologue',
    palette: { skyTop: '#1a1f35', skyBottom: '#e38b68', ground: '#3d2a28', accent: '#e6b76f', ink: '#101725' },
    ambient: { kind: 'leaf', count: 16 }
  });
  Z.registerTheme({
    id: 'huaguoshan', chapterId: 'huaguoshan',
    palette: { skyTop: '#263650', skyBottom: '#ffe0a3', ground: '#58452f', accent: '#f4d58a', ink: '#291c16', ridge: '#3d4c52', water: '#bfe6dd', petal: '#ffc5bf', blossom: '#ffe0c0' },
    ambient: { kind: 'petal', count: 18 },
    music: {
      battle: { tempo: 104, melody: [7, 9, 8, 7, 5, -1, 7, 8, 10, 9, 8, 7, 5, -1, 4, 5], bass: [0, 0, 4, 3, 0, 0, 2, 3] },
      boss: { tempo: 124, melody: [8, 10, 9, 8, 7, 8, 10, 9, 8, 7, 5, 7, 8, 9, 10, 9], bass: [0, 3, 0, 4, 0, 3, 4, 3] }
    }
  });
  /* CH2-04 正式主题：星雾松月靛青夜色、斜月星河、三星洞三重檐道宫与 18 星屑，独立 battle/boss 配乐。 */
  Z.registerTheme({
    id: 'xianyue', chapterId: 'xianyue',
    palette: { skyTop: '#081228', skyBottom: '#23465e', ground: '#162633', accent: '#cfe8f5', ink: '#07101c', ridge: '#162d44', mist: '#9fc6d8', star: '#d7efff', pine: '#1c3a3a' },
    ambient: { kind: 'star', count: 18 },
    music: {
      battle: { tempo: 96, melody: [5, -1, 4, 5, 7, -1, 6, 5, 4, 2, -1, 4, 5, -1, 4, 2], bass: [0, 0, 4, 3] },
      boss: { tempo: 126, melody: [7, 8, 7, 5, 7, -1, 10, 9, 8, 7, 5, 6, 5, 4, 5, -1], bass: [0, 3, 0, 4] }
    }
  });
  /* CH3-01 主题占位：金云玉柱/朝日光晕/云海意象，画面与配乐在 CH3-04 前仍回退序章（Backdrop/Audio 未注册主题分支）。 */
  Z.registerTheme({
    id: 'tianting', chapterId: 'tianting',
    palette: { skyTop: '#18264a', skyBottom: '#f0c97a', ground: '#4a3a2c', accent: '#ffd36e', ink: '#1d140e', ridge: '#4b4560', cloud: '#f6e7c2', jade: '#7fd6d0' },
    ambient: { kind: 'feather', count: 18 }
  });
})();
