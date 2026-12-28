import { launchBrowser, openGame, waitState, makeReporter, check, assertNoErrors, sleep, waitDialogue, skipDialogue } from './helpers.mjs';

const reporter = makeReporter();
let browser, page, errors, client;

async function buttonCenter(selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
  }, selector);
}
async function touchStart(selector, id) {
  const b = await buttonCenter(selector);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x, y: b.y, id: id, radiusX: 6, radiusY: 6, force: 1 }] });
}
async function touchEnd() {
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
async function touchTap(selector, id, holdMs) {
  // 至少按住 90ms：无头浏览器帧间隔较长时，过短的触控会落在两帧之间而未被游戏采样。
  await touchStart(selector, id || 1); await sleep(Math.max(holdMs || 32, 90)); await touchEnd();
}

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { clearStorage: true });
  page = opened.page; errors = opened.errors;
  client = await page.createCDPSession();

  await reporter.group('手机竖屏主菜单：触屏模式、控件可点击、弹层时隐藏操作栏', async () => {
    const r = await page.evaluate(() => ({
      touchMode: ZMXY_APP.game.touchMode, coarse: matchMedia('(pointer: coarse)').matches,
      coarseHoverNone: matchMedia('(hover: none)').matches,
      ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state,
      dockDisplay: getComputedStyle(document.getElementById('touchDock')).display,
      modal: document.getElementById('stageShell').classList.contains('is-modal'),
      startRect: document.getElementById('btnStart').getBoundingClientRect().toJSON(),
      stageShellH: document.getElementById('stageShell').getBoundingClientRect().height, innerH: innerHeight,
      vw: innerWidth, vh: innerHeight
    }));
    check(r.touchMode === true && r.coarse === true, '手机触屏模式未启用', r);
    check(r.ui === 'menu' && r.state === 'menu', '手机初始界面错误', r);
    check(r.dockDisplay === 'none', '弹层显示时不应露出触屏按钮', r);
    check(r.startRect.width > 250 && r.startRect.height >= 44 && r.startRect.bottom <= r.vh, '主菜单开始按钮不可见或过小', r);
  });

  await reporter.group('手机指南/设置：全屏可滚动，关闭返回，不出现横向溢出', async () => {
    await page.tap('#btnGuide'); await sleep(180);
    let r = await page.evaluate(() => ({
      ui: ZMXY_APP.ui.current, guideHidden: document.getElementById('screen-guide').hidden,
      dock: getComputedStyle(document.getElementById('touchDock')).display,
      scrollH: document.getElementById('screen-guide').scrollHeight, clientH: document.getElementById('screen-guide').clientHeight,
      bodyOverflowX: document.documentElement.scrollWidth - innerWidth,
      closeTop: document.getElementById('btnGuideBackX').getBoundingClientRect().top
    }));
    check(r.ui === 'guide' && !r.guideHidden && r.dock === 'none', '手机指南未全屏打开或电路仍显示操作栏', r);
    check(r.scrollH > r.clientH && r.closeTop >= 0, '长指南应可滚动且关闭按钮在视口内', r);
    check(r.bodyOverflowX <= 1, '指南出现横向滚动溢出', r);
    await page.evaluate(() => { const el = document.getElementById('btnGuideBack'); el.scrollIntoView({ block: 'center' }); });
    await sleep(80); await page.tap('#btnGuideBack'); await sleep(180);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'menu'), '手机指南返回主菜单失败');
    await page.tap('#btnSettings'); await sleep(160);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, rowW: document.querySelector('#screen-settings .setting-row').getBoundingClientRect().width, bodyOverflowX: document.documentElement.scrollWidth - innerWidth, save: document.getElementById('settingsSaveStatus').textContent }));
    check(r.ui === 'settings' && r.rowW < 390 && r.bodyOverflowX <= 1, '手机设置布局溢出', r);
    await page.keyboard.press('Escape'); await sleep(160);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'menu'), '手机设置 Escape 返回失败');
  });

  await reporter.group('地图进入战斗：竖屏章节卡→序章浮窗→简报→画布、信息板与六个触控按钮', async () => {
    await page.tap('#btnStart'); await page.waitForFunction(() => ZMXY_APP.ui.current === 'world'); await sleep(200);
    const map = await page.evaluate(() => ({ mobile: getComputedStyle(document.getElementById('worldMobile')).display, cards: document.querySelectorAll('.wm-card').length, overflowX: document.documentElement.scrollWidth - innerWidth }));
    check(map.mobile === 'flex' && map.cards === 6 && map.overflowX <= 1, '手机大地图未显示六章章节卡或出现横向溢出', map);
    await page.tap('.wm-card[data-world-chapter="prologue"]'); await sleep(200);
    check(await page.evaluate(() => !document.getElementById('wmSheet').hidden), '手机点选序章后未弹出章节浮窗');
    await page.tap('#wmSheet [data-world-enter]'); await waitState(page, 'intro'); await sleep(160);
    let r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, dock: getComputedStyle(document.getElementById('touchDock')).display, guide: !document.getElementById('screen-intro').hidden }));
    check(r.ui === 'intro' && r.dock === 'none' && r.guide, '手机简报界面状态错误', r);
    await page.evaluate(() => document.getElementById('btnEnter').scrollIntoView({ block: 'center' }));
    await sleep(80); await page.tap('#btnEnter'); await waitDialogue(page, 'before');
    await skipDialogue(page, { touch: true, phase: 'before' }); await waitState(page, 'playing'); await sleep(180);
    r = await page.evaluate(() => {
      const stage = document.getElementById('stage').getBoundingClientRect();
      const dock = document.getElementById('touchDock');
      const hud = document.getElementById('portraitHud').getBoundingClientRect();
      const buttons = Array.from(document.querySelectorAll('.touch-btn')).map((b) => ({ action: b.dataset.action, r: b.getBoundingClientRect().toJSON() }));
      return {
        state: ZMXY_APP.game.state, ui: ZMXY_APP.ui.current,
        overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'),
        stage: stage.toJSON(), dock: getComputedStyle(dock).display, hud: getComputedStyle(document.getElementById('portraitHud')).display,
        hudRect: hud.toJSON(), buttons, pauseHidden: document.getElementById('pauseBtn').hidden,
        landscapeHud: null
      };
    });
    check(r.state === 'playing' && r.ui === 'playing' && r.overlayHidden, '手机未能进入战斗', r);
    check(Math.abs(r.stage.width - 390) < 1 && Math.abs(r.stage.height - 219.375) < 1.2, '竖屏画布未按 16:9 自适应', r.stage);
    check(r.dock === 'flex' && r.hud === 'block' && r.pauseHidden === false, '竖屏操作区或信息板未显示', r);
    check(r.buttons.length === 6 && r.buttons.every((b) => b.r.width >= 60 && b.r.height >= 60 && b.r.left >= 0 && b.r.right <= 390 && b.r.bottom <= 844), '六个触控按钮缺失或超出屏幕', r.buttons);
    const topButton = Math.min.apply(null, r.buttons.map((b) => b.r.top));
    check(r.hudRect.top >= r.stage.bottom && r.hudRect.bottom < topButton, '竖屏信息板与触控按钮/画布重叠', { hud: r.hudRect, topButton, stageBottom: r.stage.bottom });
    check(r.hudRect.width > 300 && r.hudRect.height > 100, '竖屏信息板尺寸异常', r.hudRect);
    await page.waitForFunction(() => ZMXY_APP.game.enemies.length >= 2);
    // 固定两只妖卒用于纯触控输入验证，避免它们打断跳跃/技能测量
    await page.evaluate(() => { const g = ZMXY_APP.game; g.enemies.forEach((e) => { e.x = 1050; e.state = 'idle'; e.idleDuration = 999; e.cooldown = 999; e.vx = 0; }); g.player.x = 390; g.player.vx = 0; g.player.action = null; });
  });

  await reporter.group('真实触控：按住右移、连按击四段、跃、术、闪', async () => {
    // 1) 按住右移：按住期间等待实际位移超过阈值（不依赖固定墙钟/rAF 调度速度），再抬手。
    const x0 = await page.evaluate(() => ZMXY_APP.game.player.x);
    await touchStart('.touch-btn[data-action="right"]', 11);
    let moved = true;
    try {
      await page.waitForFunction((start) => ZMXY_APP.game.player.x > start + 55, { timeout: 2500 }, x0);
    } catch (err) {
      moved = false;
    } finally {
      await touchEnd();
    }
    await sleep(80);
    const m = await page.evaluate(() => ({ x: ZMXY_APP.game.player.x, pressed: document.querySelector('.touch-btn[data-action="right"]').classList.contains('is-pressed') }));
    check(moved && m.x > x0 + 55, '触摸按住右移无效', { x0, x: m.x });
    check(m.pressed === false, '抬手后按钮仍保持按下状态');
    // 2) 连按「击」；记录 startAttack 次数验证四段输入确实进入玩家
    await page.evaluate(() => {
      const g = ZMXY_APP.game, p = g.player;
      g.enemies.forEach((e) => { e.x = 1080; });
      p.x = 420; p.vx = 0; p.face = 1; p.action = null; p.attackStage = 0; p.comboGrace = 0; p.attackBuffer = 0;
      window.__attackStarts = 0;
      const orig = p.startAttack.bind(p);
      p.startAttack = function (stage) { window.__attackStarts++; return orig(stage); };
    });
    for (let i = 0; i < 4; i++) {
      await touchTap('.touch-btn[data-action="attack"]', 12 + i, 90);
      if (i === 0) {
        await page.waitForFunction(() => window.__attackStarts >= 1, { timeout: 1500 }).catch(() => {});
      }
      await sleep(190);
    }
    await sleep(120);
    let r = await page.evaluate(() => ({ starts: window.__attackStarts, stage: ZMXY_APP.game.player.attackStage, action: ZMXY_APP.game.player.action, pressed: document.querySelector('.touch-btn[data-action="attack"]').classList.contains('is-pressed') }));
    check(r.starts >= 2, '触摸连按普攻未触发多段起手', r);
    check(r.pressed === false, '普攻抬手后按钮卡在按下态', r);
    await sleep(900); // 等攻击收招
    await page.waitForFunction(() => ZMXY_APP.game.player.action === null, { timeout: 1500 }).catch(() => {});
    // 3) 跳跃：先把可能干扰触控计时的敌人/飞行物移开，只验证跳跃输入本身
    await page.evaluate(() => { const g = ZMXY_APP.game; g.projectiles = []; g.enemies.forEach((e) => { e.x = 1150; e.cooldown = 999; e.state = 'idle'; e.idleDuration = 999; e.vx = 0; }); });
    const yBefore = await page.evaluate(() => { const p = ZMXY_APP.game.player; p.action = null; p.actionTime = 0; p.invuln = 999; p.attackBuffer = 0; p.skillBuffer = 0; p.dodgeBuffer = 0; p.jumpBuffer = 0; p.attackStage = 0; p.comboGrace = 0; return p.y; });
    await touchTap('.touch-btn[data-action="jump"]', 20, 30);
    await page.waitForFunction(() => !ZMXY_APP.game.player.onGround, { timeout: 1500 }).catch(() => {});
    r = await page.evaluate(() => ({ y: ZMXY_APP.game.player.y, onGround: ZMXY_APP.game.player.onGround }));
    check(r.onGround === false && r.y < yBefore - 15, '触摸跳跃未离地', { yBefore, r });
    await sleep(820);
    // 4) 技能：把一只小妖放在正前方，验证冷却/耗蓝/命中
    await page.evaluate(() => { const g = ZMXY_APP.game, p = g.player; const e = g.enemies[0]; p.x = 540; p.vx = 0; p.face = 1; p.action = null; p.actionTime = 0; p.onGround = true; p.y = ZMXY.GROUND; e.x = 660; e.y = ZMXY.GROUND; e.hp = e.maxHp; e.state = 'chase'; e.cooldown = 999; e.invuln = 0; p.skillCooldown = 0; p.mp = 100; p.invuln = 0; });
    await touchTap('.touch-btn[data-action="skill"]', 21, 30);
    await page.waitForFunction(() => { const p = ZMXY_APP.game.player; return p.skillCooldown > 0 && p.mp < 78; }, { timeout: 1500 }).catch(() => {});
    r = await page.evaluate(() => { const g = ZMXY_APP.game, p = g.player; return { cd: p.skillCooldown, mp: p.mp, action: p.action, ehp: g.enemies[0].hp }; });
    check(r.cd > 4.4 && r.mp < 78, '触摸技能未扣蓝或未进入冷却', r);
    await sleep(550);
    r = await page.evaluate(() => ({ ehp: ZMXY_APP.game.enemies[0].hp, action: ZMXY_APP.game.player.action }));
    check(r.ehp < 78, '触摸释放流火棍未命中前方小妖', r);
    // 5) 闪避
    await page.evaluate(() => { const g = ZMXY_APP.game, p = g.player; p.x = 470; p.y = ZMXY.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.action = null; p.actionTime = 0; p.face = 1; p.dodgeCooldown = 0; p.invuln = 0; g.enemies.forEach((e) => { e.x = 1080; e.cooldown = 999; }); });
    const dx0 = await page.evaluate(() => ZMXY_APP.game.player.x);
    await touchTap('.touch-btn[data-action="dodge"]', 22, 26);
    await page.waitForFunction((x) => ZMXY_APP.game.player.x > x + 15, { timeout: 1500 }, dx0).catch(() => {});
    r = await page.evaluate(() => ({ action: ZMXY_APP.game.player.action, x: ZMXY_APP.game.player.x, cd: ZMXY_APP.game.player.dodgeCooldown }));
    check((r.action === 'dodge' || r.cd > 0) && r.x > dx0 + 15, '触摸闪避未启动或未位移', { dx0, r });
    await sleep(300);
    // 清理函数包装，恢复原型
    await page.evaluate(() => { const p = ZMXY_APP.game.player; delete p.startAttack; window.__attackStarts = 0; });
  });

  await reporter.group('手机暂停/继续：暂停浮层遮住触屏区，继续后回到战斗', async () => {
    await touchTap('#pauseBtn', 30, 28); await waitState(page, 'paused'); await sleep(160);
    let r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, dock: getComputedStyle(document.getElementById('touchDock')).display, overlayFixed: getComputedStyle(document.getElementById('overlay')).position, overlayH: document.getElementById('overlay').getBoundingClientRect().height, innerH: innerHeight, focus: document.activeElement.id }));
    check(r.ui === 'pause' && r.dock === 'none', '手机暂停未显示或触屏区仍露出', r);
    check(r.overlayFixed === 'fixed' && Math.abs(r.overlayH - r.innerH) < 1 && r.focus === 'btnResume', '手机暂停浮层未占满视口或焦点错误', r);
    await page.tap('#btnResume'); await waitState(page, 'playing'); await sleep(150);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, dock: getComputedStyle(document.getElementById('touchDock')).display, hidden: document.getElementById('overlay').classList.contains('is-hidden') }));
    check(r.ui === 'playing' && r.dock === 'flex' && r.hidden, '触摸继续后未回到战斗', r);
  });

  await reporter.group('手机横屏：画布居中留边、触控浮层可用、隐藏竖屏信息板', async () => {
    await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await sleep(420);
    const r = await page.evaluate(() => {
      const stage = document.getElementById('stage').getBoundingClientRect();
      const dock = document.getElementById('touchDock');
      const buttons = Array.from(document.querySelectorAll('.touch-btn')).map((b) => ({ action: b.dataset.action, r: b.getBoundingClientRect().toJSON() }));
      return {
        state: ZMXY_APP.game.state, stage: stage.toJSON(), innerW: innerWidth, innerH: innerHeight,
        dockPosition: getComputedStyle(dock).position, dockRect: dock.getBoundingClientRect().toJSON(), hud: getComputedStyle(document.getElementById('portraitHud')).display,
        buttons, pause: document.getElementById('pauseBtn').getBoundingClientRect().toJSON()
      };
    });
    check(Math.abs(r.stage.width / r.stage.height - 16 / 9) < 0.02 && r.stage.height >= 388, '横屏画布未保持 16:9 或未利用高度', r.stage);
    check(Math.abs(r.stage.left - (r.innerW - r.stage.width) / 2) < 1.5, '横屏画布未水平居中', r.stage);
    check(r.dockPosition === 'absolute' && r.dockRect.width === r.innerW && r.dockRect.height === r.innerH, '横屏触控浮层未铺满视口', r.dockRect);
    check(r.hud === 'none', '横屏应隐藏竖屏信息板');
    check(r.buttons.length === 6 && r.buttons.every((b) => b.r.width >= 44 && b.r.height >= 44 && b.r.left >= 0 && b.r.right <= r.innerW && b.r.top >= 0 && b.r.bottom <= r.innerH), '横屏触控按钮过小或越界', r.buttons);
    check(r.pause.width >= 38 && r.pause.right <= r.stage.right && r.pause.top >= 0, '横屏暂停按钮越界', r.pause);
    // 横屏真实触摸：向左走，再点暂停、继续
    const x0 = await page.evaluate(() => ZMXY_APP.game.player.x);
    await touchStart('.touch-btn[data-action="left"]', 40); await sleep(320); await touchEnd(); await sleep(60);
    const x1 = await page.evaluate(() => ZMXY_APP.game.player.x);
    check(x1 < x0 - 25, '横屏触摸按住左移无效', { x0, x1 });
    await touchTap('#pauseBtn', 41, 28); await waitState(page, 'paused'); await sleep(140);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'pause' && getComputedStyle(document.getElementById('touchDock')).display === 'none'), '横屏暂停按钮无效或触屏区未隐藏');
    await page.evaluate(() => document.getElementById('btnResume').click()); await waitState(page, 'playing'); await sleep(100);
    // 切回竖屏，确认信息板与触控区重新出现且无卡键
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(380);
    const back = await page.evaluate(() => ({ dock: getComputedStyle(document.getElementById('touchDock')).display, hud: getComputedStyle(document.getElementById('portraitHud')).display, pressed: document.querySelectorAll('.touch-btn.is-pressed').length, stageW: document.getElementById('stage').getBoundingClientRect().width, state: ZMXY_APP.game.state }));
    check(back.dock === 'flex' && back.hud === 'block' && back.pressed === 0 && Math.abs(back.stageW - 390) < 1 && back.state === 'playing', '切回竖屏后布局或输入状态异常', back);
  });

  assertNoErrors(errors, '移动端页面');
  console.log('\n移动端测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n移动端测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
