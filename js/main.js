/* 造梦西游 V0.2 — 启动、主循环与全局错误兜底 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function showBootError(title, detail) {
    var box = document.getElementById('bootNotice');
    if (!box) return;
    box.hidden = false;
    box.textContent = '';
    var strong = document.createElement('strong');
    strong.textContent = title;
    var span = document.createElement('span');
    span.textContent = detail || '请刷新页面后重试。推荐使用最新版 Chrome 或 Edge。';
    box.appendChild(strong); box.appendChild(document.createElement('br')); box.appendChild(span);
  }

  function boot() {
    try {
      if (!Z || !Z.Game || !Z.Renderer || !Z.UI || !Z.WorldMap) throw new Error('游戏模块未完整加载，请确认 js 文件夹与 index.html 位于同一目录。');
      var canvas = document.getElementById('game');
      if (!canvas || !canvas.getContext) throw new Error('当前浏览器不支持 Canvas 2D，请使用新版 Chrome 或 Edge。');
      if (typeof Z.validateContent !== 'function') throw new Error('内容注册表未加载，请确认 js/content/registry.js 存在。');
      var contentReport = Z.validateContent();
      if (!contentReport.ok) {
        if (window.console && console.error) console.error('[造梦西游] 内容校验失败', contentReport.errors);
        throw new Error('内容数据不完整：' + contentReport.errors.slice(0, 8).join('；') + (contentReport.errors.length > 8 ? '；…' : ''));
      }

      var storage = new Z.Storage();
      var audio = new Z.SoundSystem(storage.getSettings().sound);
      var input = new Z.Input();
      var game = new Z.Game({ input: input, audio: audio, storage: storage });
      var renderer = new Z.Renderer(canvas, game);
      game.onQualityChange = function () { renderer.resize(); };
      var ui = new Z.UI(game, storage, audio);

      /* 暴露给本地调试与自动化冒烟测试；不参与游戏逻辑。 */
      window.ZMXY_APP = { game: game, renderer: renderer, ui: ui, storage: storage, audio: audio, input: input };

      var stage = document.getElementById('stage');
      if (stage) stage.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      window.addEventListener('resize', function () {
        renderer.resize();
        ui.syncTouchMode();
      });
      window.addEventListener('orientationchange', function () {
        setTimeout(function () { renderer.resize(); ui.syncTouchMode(); }, 180);
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden && game.state === 'playing') game.pause();
        last = 0;
      });

      var last = 0;
      function frame(now) {
        if (!last) last = now;
        var dt = (now - last) / 1000;
        last = now;
        if (dt < 0) dt = 0;
        if (dt > .08) dt = .08;
        var steps = game.update(dt);
        renderer.draw(dt);
        ui.tick(now);
        audio.updateMusic();
        /* 只有真正执行了模拟步才清理本帧输入；否则（高刷新率/慢帧）保留 pressed 到下一步消费。 */
        if (steps > 0) input.endFrame();
        window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
    } catch (err) {
      if (window.console && console.error) console.error('[造梦西游] 启动失败', err);
      showBootError('未能启动游戏', (err && err.message ? err.message + '。' : '') + '请使用新版 Chrome 或 Edge 打开 index.html。');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
