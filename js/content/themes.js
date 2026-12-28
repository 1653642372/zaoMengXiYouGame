/* 造梦西游 V1.0 — 主题数据（DATA-03：序章落霞谷适配；画面仍走现有 Backdrop） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerTheme !== 'function') throw new Error('content/themes.js 必须在 js/content/registry.js 之后加载。');

  Z.registerTheme({
    id: 'prologue', chapterId: 'prologue',
    palette: { skyTop: '#1a1f35', skyBottom: '#e38b68', ground: '#3d2a28', accent: '#e6b76f', ink: '#101725' },
    ambient: { kind: 'leaf', count: 16 }
  });
})();
