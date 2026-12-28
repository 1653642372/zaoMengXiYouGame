import { launchBrowser, openGame, waitForApp, waitState, makeReporter, check, assertNoErrors, sleep, startPrologue, enterPrologueBattle, waitDialogue, skipDialogue } from './helpers.mjs';

const reporter = makeReporter();
let browser;
let page1, page2, page3, page4;

const harnessSource = () => {
  const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY;
  const T = {};
  T.freeze = () => { g.update = function () {}; A.input.clear(); A.input.setEnabled(g.state === 'playing'); };
  T.step = (n = 1) => { for (let i = 0; i < n; i++) { g.step(Z.STEP); A.input.endFrame(); } };
  T.safe = (n = 1) => { for (let i = 0; i < n; i++) { if (g.state === 'playing') g.player.invuln = Math.max(g.player.invuln, 999); g.step(Z.STEP); A.input.endFrame(); } };
  T.down = (code, key) => { window.dispatchEvent(new KeyboardEvent('keydown', { code: code, key: key || code, bubbles: true, cancelable: true })); };
  T.up = (code, key) => { window.dispatchEvent(new KeyboardEvent('keyup', { code: code, key: key || code, bubbles: true, cancelable: true })); };
  T.tap = (code, key) => { T.down(code, key); T.up(code, key); T.step(1); };
  T.skipStory = () => { if (g.state === 'dialogue') { const a = document.getElementById('dlgSkipBtn'), b = document.getElementById('dlgSkipConfirm'); if (a) a.click(); if (b) b.click(); } };
  window.__T = T;
  return true;
};

async function main() {
  browser = await launchBrowser();

  /* ============================================================
     1. 桌面界面、键盘导航、设置持久化与战绩清除
     ============================================================ */
  let opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page1 = opened.page; const errors1 = opened.errors;

  await reporter.group('首次启动：主菜单完整显示，无启动错误', async () => {
    const s = await page1.evaluate(() => ({
      state: ZMXY_APP.game.state, ui: ZMXY_APP.ui.current,
      menuHidden: document.getElementById('screen-menu').hidden,
      worldHidden: document.getElementById('screen-world').hidden,
      introHidden: document.getElementById('screen-intro').hidden,
      guideHidden: document.getElementById('screen-guide').hidden,
      settingsHidden: document.getElementById('screen-settings').hidden,
      pauseHidden: document.getElementById('screen-pause').hidden,
      resultHidden: document.getElementById('screen-result').hidden,
      bootHidden: document.getElementById('bootNotice').hidden,
      pauseBtnHidden: document.getElementById('pauseBtn').hidden,
      canvasW: document.getElementById('game').width, canvasH: document.getElementById('game').height,
      title: document.title, record: document.getElementById('menuRecord').innerText
    }));
    check(s.state === 'menu' && s.ui === 'menu', '初始应处于主菜单', s);
    check(s.menuHidden === false, '主菜单应可见');
    check(s.introHidden && s.worldHidden && s.guideHidden && s.settingsHidden && s.pauseHidden && s.resultHidden, '其他弹层应隐藏');
    check(s.bootHidden === true, '启动错误提示不应显示');
    check(s.pauseBtnHidden === true, '菜单中不应显示暂停按钮');
    check(s.canvasW >= 1280 && s.canvasH >= 720, 'Canvas 内部分辨率不足');
    check(s.title.includes('造梦西游'), '页面标题不正确');
    check(s.record.includes('尚无通关记录'), '初始战绩提示不正确');
    check(await page1.evaluate(() => getComputedStyle(document.getElementById('touchDock')).display === 'none'), '桌面端不应显示触屏操作栏');
  });

  await reporter.group('战斗指南：打开、聚焦与 Escape 返回', async () => {
    await page1.click('#btnGuide'); await sleep(120);
    check(await page1.evaluate(() => ZMXY_APP.ui.current === 'guide' && !document.getElementById('screen-guide').hidden && document.getElementById('screen-menu').hidden), '指南未正确打开');
    await page1.keyboard.press('Escape'); await sleep(120);
    const r = await page1.evaluate(() => ({ ui: ZMXY_APP.ui.current, menuHidden: document.getElementById('screen-menu').hidden, focus: document.activeElement && document.activeElement.id }));
    check(r.ui === 'menu' && r.menuHidden === false, 'Escape 后未返回主菜单', r);
    check(r.focus === 'btnGuide', '返回后焦点应回到战斗指南按钮', r);
  });

  await reporter.group('设置：音效/震动开关即改即存，刷新后保留', async () => {
    await page1.click('#btnSettings'); await sleep(120);
    check(await page1.evaluate(() => ZMXY_APP.ui.current === 'settings'), '设置未打开');
    await page1.click('#screen-settings .setting-row:nth-child(1)'); await sleep(60);
    await page1.click('#screen-settings .setting-row:nth-child(2)'); await sleep(60);
    let q = await page1.evaluate(() => ({ q: ZMXY_APP.game.settings.quality, fx: ZMXY_APP.game.fx.quality, sel: document.getElementById('optQuality').value }));
    check(q.q === 'balanced' && q.sel === 'balanced' && Math.abs(q.fx - .8) < 1e-6, '默认画质应为均衡（粒子系数 .8）', q);
    let h = await page1.evaluate(() => ({ h: ZMXY_APP.game.settings.hitstopScale, stored: ZMXY_APP.storage.getSettings().hitstopScale, sel: document.getElementById('optHitstop').value }));
    check(h.h === 1 && h.stored === 1 && h.sel === '1', '默认顿帧强度应为标准 1', h);
    await page1.select('#optHitstop', '0'); await sleep(80);
    h = await page1.evaluate(() => ({ h: ZMXY_APP.game.settings.hitstopScale, stored: ZMXY_APP.storage.getSettings().hitstopScale, sel: document.getElementById('optHitstop').value }));
    check(h.h === 0 && h.stored === 0 && h.sel === '0', '顿帧强度关闭未生效/未保存', h);
    await page1.select('#optQuality', 'low'); await sleep(80);
    q = await page1.evaluate(() => ({ q: ZMXY_APP.game.settings.quality, stored: ZMXY_APP.storage.getSettings().quality, fx: ZMXY_APP.game.fx.quality, sel: document.getElementById('optQuality').value }));
    check(q.q === 'low' && q.stored === 'low' && Math.abs(q.fx - .5) < 1e-6 && q.sel === 'low', '画质切换到流畅未生效/未保存', q);
    let s = await page1.evaluate(() => ({ s: ZMXY_APP.game.settings, stored: ZMXY_APP.storage.getSettings(), audioEnabled: ZMXY_APP.audio.enabled, save: document.getElementById('settingsSaveStatus').textContent }));
    check(s.s.sound === false && s.stored.sound === false && s.audioEnabled === false, '关闭音效未生效/未写入存档', s);
    check(s.s.shake === false && s.stored.shake === false, '关闭镜头震动未生效/未写入存档', s);
    check(s.save.includes('本地存档可用'), '存档状态提示不正确', s);
    await page1.click('#screen-settings .setting-row:nth-child(1)'); await sleep(40);
    await page1.click('#screen-settings .setting-row:nth-child(2)'); await sleep(40);
    await page1.click('#btnSettingsBack'); await sleep(120);
    check(await page1.evaluate(() => ZMXY_APP.ui.current === 'menu'), '设置返回未回到主菜单');
    await page1.reload({ waitUntil: 'load' }); await waitForApp(page1); await sleep(120);
    s = await page1.evaluate(() => ({ s: ZMXY_APP.game.settings, stored: ZMXY_APP.storage.getSettings(), opt1: document.getElementById('optSound').checked, opt2: document.getElementById('optShake').checked, optQ: document.getElementById('optQuality').value, optH: document.getElementById('optHitstop').value, ui: ZMXY_APP.ui.current }));
    check(s.s.sound === true && s.s.shake === true && s.stored.sound === true && s.stored.shake === true, '刷新后设置未保留', s);
    check(s.s.quality === 'low' && s.stored.quality === 'low' && s.optQ === 'low', '刷新后画质设置未保留', s);
    check(s.s.hitstopScale === 0 && s.stored.hitstopScale === 0 && s.optH === '0', '刷新后顿帧强度设置未保留', s);
    check(s.opt1 === true && s.opt2 === true && s.ui === 'menu', '刷新后设置控件或界面状态错误', s);
    await page1.click('#btnSettings'); await sleep(80);
    await page1.select('#optQuality', 'balanced'); await sleep(60);
    await page1.select('#optHitstop', '1'); await sleep(60);
    await page1.click('#btnSettingsBack'); await sleep(60);
  });

  await reporter.group('本地战绩：两段确认清除，菜单同步刷新', async () => {
    await page1.evaluate(() => { const A = ZMXY_APP; A.storage.submitStageResult('0-1', { win: true, maxCombo: 18, elapsed: 101.2, grade: '乙' }); A.ui.refreshRecord(); });
    check((await page1.evaluate(() => document.getElementById('menuRecord').innerText)).includes('已通关 1 次'), '主菜单未展示已有战绩');
    await page1.click('#btnSettings'); await sleep(100);
    await page1.click('#btnClearRecord'); await sleep(40);
    let r = await page1.evaluate(() => ({ clears: (ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears, label: document.getElementById('btnClearRecord').textContent }));
    check(r.clears === 1, '首次点击不应直接清除战绩', r);
    check(r.label.includes('再次点击'), '首次点击后应提示再次确认', r);
    await page1.click('#btnClearRecord'); await sleep(40);
    r = await page1.evaluate(() => ({ clears: (ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears, label: document.getElementById('btnClearRecord').textContent, record: document.getElementById('menuRecord').innerText }));
    check(r.clears === 0, '第二次点击后战绩未清除', r);
    check(r.label.includes('已清除'), '清除后的按钮反馈缺失', r);
    check(r.record.includes('尚无通关记录'), '清除后主菜单战绩文案未刷新', r);
    await page1.click('#btnSettingsBack'); await sleep(80);
  });
  assertNoErrors(errors1, '页面1');

  /* ============================================================
     2. 键盘开始流程、移动、跳跃、四段连击、技能冷却、无敌闪避
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page2 = opened.page; const errors2 = opened.errors;

  await reporter.group('Enter/Escape：简报确认、原生按钮聚焦、取消返回', async () => {
    await startPrologue(page2);
    let r = await page2.evaluate(() => ({ ui: ZMXY_APP.ui.current, introHidden: document.getElementById('screen-intro').hidden, focus: document.activeElement.id }));
    check(r.ui === 'intro' && !r.introHidden, '进入简报失败', r);
    check(r.focus === 'btnEnter', '简报应聚焦到开始战斗按钮', r);
    await page2.keyboard.press('Escape'); await waitState(page2, 'menu'); await sleep(120);
    r = await page2.evaluate(() => ({ ui: ZMXY_APP.ui.current, worldHidden: document.getElementById('screen-world').hidden, focus: document.activeElement && document.activeElement.dataset.worldChapter }));
    check(r.ui === 'world' && r.worldHidden === false && r.focus === 'prologue', '简报 Escape 应返回大地图并聚焦当前章节', r);
    await page2.click('.world-back'); await sleep(220);
    check(await page2.evaluate(() => ZMXY_APP.ui.current === 'menu' && document.activeElement.id === 'btnStart'), '大地图返回主菜单失败');
    await startPrologue(page2);
    await page2.keyboard.press('Enter'); await waitDialogue(page2, 'before');
    await skipDialogue(page2, { phase: 'before' }); await waitState(page2, 'playing'); await sleep(60);
    r = await page2.evaluate(() => ({ ui: ZMXY_APP.ui.current, hidden: document.getElementById('overlay').classList.contains('is-hidden'), pauseHidden: document.getElementById('pauseBtn').hidden, input: ZMXY_APP.input.enabled }));
    check(r.ui === 'playing' && r.hidden && r.pauseHidden === false && r.input, '按 Enter 未正确进入战斗', r);
    await page2.evaluate(harnessSource);
    await page2.evaluate(() => window.__T.freeze());
  });

  await reporter.group('移动与跳跃：A/D、方向键、空格/W、落地', async () => {
    const r = await page2.evaluate(() => {
      const A = ZMXY_APP, g = A.game, Z = ZMXY, T = window.__T, p = g.player;
      T.step(55);
      g.enemies.forEach((e) => { e.x = 1100; e.state = 'idle'; e.idleDuration = 999; e.cooldown = 999; e.vx = 0; e.vy = 0; e.y = Z.GROUND; e.face = -1; });
      p.x = 260; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.face = 1; p.action = null; p.actionTime = 0; p.onGround = true; p.invuln = 0; p.dodgeCooldown = 0; p.skillCooldown = 0; p.hp = p.maxHp; p.mp = 70;
      const x0 = p.x;
      T.down('KeyD', 'd'); T.step(30); T.up('KeyD', 'd'); const x1 = p.x;
      T.step(30); const x2 = p.x;
      T.down('ArrowLeft', 'ArrowLeft'); T.step(15); T.up('ArrowLeft', 'ArrowLeft'); const x3 = p.x;
      T.down('Space', ' '); T.step(6); const airSpace = !p.onGround, ySpace = p.y; T.up('Space', ' '); T.step(80); const landSpace = p.onGround;
      T.down('KeyW', 'w'); T.step(4); const airW = !p.onGround; T.up('KeyW', 'w'); T.step(80);
      return { x0, x1, x2, x3, airSpace, ySpace, landSpace, airW, ground: Z.GROUND, landedW: p.onGround };
    });
    check(r.x1 - r.x0 > 80, '按 D 未能向右移动', r);
    check(r.x2 - r.x1 < 22, '松开方向键后未及时停住', r);
    check(r.x3 < r.x2 - 30, '左方向键未生效', r);
    check(r.airSpace === true && r.ySpace < r.ground - 35, '空格跳跃未离地', r);
    check(r.landSpace === true, '跳跃后未受重力落地', r);
    check(r.airW === true && r.landedW === true, 'W 跳跃或再次落地失败', r);
  });

  await reporter.group('破军四式：四段伤害与连段命中 [19, 22, 28, 44]', async () => {
    const r = await page2.evaluate(() => {
      const A = ZMXY_APP, g = A.game, Z = ZMXY, T = window.__T, p = g.player;
      const e = g.enemies[0];
      g.enemies = [e]; e.x = 560; e.y = Z.GROUND; e.vx = 0; e.vy = 0; e.face = -1; e.hp = 78; e.maxHp = 78; e.state = 'chase'; e.cooldown = 999; e.invuln = 0; e.hitFlash = 0; e.onGround = true;
      p.x = 440; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.face = 1; p.action = null; p.actionTime = 0; p.onGround = true; p.attackBuffer = 0; p.skillBuffer = 0; p.dodgeBuffer = 0; p.jumpBuffer = 0; p.comboGrace = 0; p.attackStage = 0; p.attackHitIds.clear(); p.hp = p.maxHp; p.invuln = 0; p.dodgeCooldown = 0; p.skillCooldown = 0;
      g.combo = 0; g.maxCombo = 0; g.stats.hits = 0; g.stats.damageDealt = 0;
      const hits = []; const orig = g.registerHit.bind(g);
      g.registerHit = function (en, dmg, hit, meta) { hits.push(dmg); return orig(en, dmg, hit, meta); };
      for (let f = 0; f < 150; f++) { if (f % 8 === 0 && p.attackStage < 4) T.tap('KeyJ', 'j'); T.step(1); }
      g.registerHit = orig;
      return { hits, ehp: e.hp, estate: e.state, combo: g.combo, maxCombo: g.maxCombo, px: Math.round(p.x), ex: Math.round(e.x), hitsStat: g.stats.hits };
    });
    check(JSON.stringify(r.hits) === JSON.stringify([19, 22, 28, 44]), '四段伤害序列不符合预期', r);
    check(r.ehp === 0 && r.estate === 'dead', '赤尾妖卒应被四连击击败', r);
    check(r.maxCombo === 4 && r.combo === 4, '连击计数错误', r);
  });

  await reporter.group('流火棍：消耗 28 灵力、5 秒冷却、命中 45 与拒绝提示', async () => {
    const r = await page2.evaluate(() => {
      const A = ZMXY_APP, g = A.game, Z = ZMXY, T = window.__T, p = g.player;
      g.enemies = []; const e = Z.spawnEnemy(g, 'scout', 600); e.state = 'chase'; e.cooldown = 999; g.enemies.push(e);
      p.x = 470; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.face = 1; p.action = null; p.actionTime = 0; p.onGround = true; p.attackStage = 0; p.comboGrace = 0; p.skillCooldown = 0; p.mp = 100; p.invuln = 0; p.dodgeCooldown = 0; p.attackBuffer = 0; p.skillBuffer = 0;
      T.tap('KeyK', 'k');
      const start = { action: p.action, mp: p.mp, cd: p.skillCooldown };
      T.step(54);
      const after = { action: p.action, ehp: e.hp, cd: p.skillCooldown, mp: p.mp };
      const ehpBefore = e.hp, mpBefore = p.mp;
      T.tap('KeyK', 'k');
      const second = { action: p.action, mp: p.mp, toast: g.toastInfo.text };
      T.step(10); const ehpAfterSecond = e.hp;
      p.skillCooldown = 0; p.mp = 20; p.skillCooldown = 0;
      T.tap('KeyK', 'k');
      const noMp = { action: p.action, mp: p.mp, toast: g.toastInfo.text };
      return { start, after, ehpBefore, mpBefore, second, ehpAfterSecond, noMp };
    });
    check(r.start.action === 'skill' && r.start.mp < 73 && r.start.cd === 5, '技能起手消耗/冷却错误', r);
    check(r.after.action === null && r.after.ehp === 33, '流火棍命中伤害或收招错误', r);
    check(r.after.cd > 3.8 && r.after.cd < 4.3, '技能冷却未按 5 秒推进', r);
    check(r.second.action !== 'skill' && r.second.toast.includes('调息中'), '冷却中再次按 K 应被拒绝并提示', r);
    check(r.ehpAfterSecond === r.ehpBefore, '冷却期间技能不应再次造成伤害', r);
    check(r.noMp.action !== 'skill' && r.noMp.toast.includes('灵力不足'), '灵力不足时未拒绝并提示', r);
  });

  await reporter.group('踏云步：前 0.22 秒无敌、成功闪避计数、冷却存在', async () => {
    const r = await page2.evaluate(() => {
      const A = ZMXY_APP, g = A.game, Z = ZMXY, T = window.__T, p = g.player;
      g.enemies = []; g.projectiles = [];
      p.x = 500; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.face = 1; p.action = null; p.actionTime = 0; p.onGround = true; p.hp = 240; p.invuln = 0; p.dodgeCooldown = 0; p.skillCooldown = 0; p.mp = 70; p.dodgeBuffer = 0; p.attackBuffer = 0; p.skillBuffer = 0; p.attackStage = 0; p.comboGrace = 0;
      g.stats.perfectDodges = 0;
      T.tap('ShiftLeft', 'Shift');
      const start = { action: p.action, inv: p.isDodgeInvulnerable(), mp: p.mp, x: p.x };
      const hp0 = p.hp, mp0 = p.mp;
      const avoided = g.tryHitPlayer({ x1: p.x - 48, x2: p.x + 48, y1: p.y - 145, y2: p.y + 12 }, 30, { sourceX: 850, knockX: 200, lift: 100 });
      const during = { avoided, hp: p.hp, dodges: g.stats.perfectDodges, mp: p.mp, action: p.action };
      T.step(20);
      const ended = { action: p.action, cd: p.dodgeCooldown, x: p.x };
      p.invuln = 0; T.step(1);
      const hpBeforeHit = p.hp;
      const landed = g.tryHitPlayer({ x1: p.x - 48, x2: p.x + 48, y1: p.y - 145, y2: p.y + 12 }, 20, { sourceX: 850, knockX: 40, lift: 0 });
      return { start, hp0, mp0, during, ended, landed, hpAfterHit: p.hp, hpBeforeHit };
    });
    check(r.start.action === 'dodge' && r.start.inv === true, '闪避起手未进入无敌', r);
    check(r.during.avoided === false && r.during.hp === r.hp0, '无敌帧期间仍然受伤', r);
    check(r.during.dodges === 1 && r.during.mp >= r.mp0 + 5.9, '成功闪避未计数或未回复灵力', r);
    check(r.ended.action !== 'dodge' && r.ended.cd > 0.15, '闪避收招或冷却错误', r);
    check(r.landed === true && r.hpAfterHit === r.hpBeforeHit - 20, '无敌帧结束后应恢复受击判定', r);
  });
  assertNoErrors(errors2, '页面2');
  await page2.close();

  /* ============================================================
     3. 完整流程：两波小妖 → 三阶段妖王 → 结算 → 本地战绩 → 重开
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page3 = opened.page; const errors3 = opened.errors;
  await startPrologue(page3);
  await enterPrologueBattle(page3, { settle: 0 });
  await page3.evaluate(harnessSource);
  await page3.evaluate(() => window.__T.freeze());

  const flow = await page3.evaluate(() => {
    const A = ZMXY_APP, g = A.game, Z = ZMXY, T = window.__T, p = g.player;
    const out = {};
    const killAll = () => {
      g.enemies.filter((e) => e.state !== 'dead').forEach((e) => e.takeHit({ damage: 9999, poise: 999, knockX: 400, lift: 450, hitstop: 0.03, heavy: true, isSkill: true }, 1, g));
      T.safe(2);
    };
    T.safe(50);
    out.wave1Phase = g.director.phase; out.wave1Index = g.director.waveIndex;
    out.wave1Types = g.enemies.filter((e) => e.state !== 'dead').map((e) => e.type);
    killAll(); T.safe(75); T.safe(45);
    out.wave2Phase = g.director.phase;
    out.wave2Index = g.director.waveIndex;
    out.wave2Types = g.enemies.filter((e) => e.state !== 'dead').map((e) => e.type);
    killAll(); T.safe(5); T.safe(100); T.safe(50);
    out.bossPhase = g.director.phase;
    out.bossIndex = g.director.waveIndex;
    out.directorStage = { stageId: g.director.stageId, chapterId: g.director.chapterId };
    let boss = g.getBoss();
    out.bossStart = boss ? { hp: boss.hp, state: boss.state, phase: boss.phase } : null;
    out.bossName = boss ? boss.displayName : null;
    out.bossClass = boss ? { chiyan: boss.constructor === Z.ChiyanBoss, base: boss instanceof Z.BossEnemyBase, enemy: boss instanceof Z.Enemy } : null;
    T.safe(108);
    boss = g.getBoss();
    // 固定到可测的追逐帧；玩家仍保持测试无敌，Boss AI/受击逻辑均未替换
    boss._setState('chase'); boss.cooldown = 99; boss.invuln = 0;
    boss.x = 820; p.x = 600;
    let desired = Math.floor(boss.maxHp * 0.56);
    let dmg = boss.hp - desired + boss.defense;
    let res = boss.takeHit({ damage: dmg, poise: 0, knockX: 0, lift: 0, hitstop: 0.03, heavy: false }, 1, g);
    out.phase2 = { hp: boss.hp, ratio: +(boss.hp / boss.maxHp).toFixed(2), phase: boss.phase, state: boss.state, name: boss.displayName, banner: g.banner.text, died: res.died };
    const hpRoar = boss.hp;
    const immune = boss.takeHit({ damage: 50, poise: 50, knockX: 0, lift: 0, hitstop: 0.01, heavy: false }, 1, g);
    out.immuneDuringRoar = { result: immune === null, hpSame: boss.hp === hpRoar };
    T.safe(90);
    boss = g.getBoss(); boss._setState('chase'); boss.cooldown = 99; boss.invuln = 0; boss.x = 850; p.x = 540; boss.face = -1;
    boss._startPattern('orbs', g); T.safe(44);
    out.phase2Orbs = { count: g.projectiles.filter((q) => q.kind === 'fireOrb').length, state: boss.state };
    g.projectiles = [];
    boss._setState('chase'); boss.cooldown = 99; boss.x = 820; p.x = 610; T.safe(10);
    desired = Math.floor(boss.maxHp * 0.25);
    dmg = boss.hp - desired + boss.defense;
    res = boss.takeHit({ damage: dmg, poise: 0, knockX: 0, lift: 0, hitstop: 0.03, heavy: false }, 1, g);
    out.phase3 = { hp: boss.hp, ratio: +(boss.hp / boss.maxHp).toFixed(2), phase: boss.phase, state: boss.state, name: boss.displayName, banner: g.banner.text, died: res.died };
    T.safe(90);
    boss = g.getBoss(); boss._setState('chase'); boss.cooldown = 99; boss.invuln = 0; boss.x = 770; p.x = 600; boss.face = -1;
    boss._startPattern('combo', g);
    const seen = new Set();
    for (let i = 0; i < 75; i++) { T.safe(1); seen.add(boss.state); }
    out.comboStates = Array.from(seen);
    T.safe(85);
    boss = g.getBoss(); boss._setState('chase'); boss.cooldown = 99; boss.invuln = 0; boss.poise = 0; boss.x = 760; p.x = 600;
    for (let i = 0; i < 12 && boss.state !== 'broken'; i++) { boss.takeHit({ damage: 5, poise: 45, knockX: 30, lift: 0, hitstop: 0.01, heavy: false }, 1, g); T.safe(1); }
    out.broken = { state: boss.state, poise: boss.poise, hp: boss.hp };
    const bonus = boss.takeHit({ damage: 20, poise: 0, knockX: 30, lift: 0, hitstop: 0.03, heavy: false }, 1, g);
    out.bonusHit = bonus;
    boss.takeHit({ damage: 9999, poise: 0, knockX: 0, lift: 0, hitstop: 0.03, heavy: true, isSkill: true }, -1, g);
    out.bossDead = { state: boss.state, hp: boss.hp, kills: g.stats.kills, projectiles: g.projectiles.length };
    T.safe(2); out.clearPhase = g.director.phase; T.safe(120);
    out.storyState = g.state;
    T.skipStory();
    out.finalPhase = g.director.phase;
    out.end = {
      state: g.state, ui: A.ui.current,
      result: g.result ? { win: g.result.win, grade: g.result.grade, kills: g.result.kills, maxCombo: g.result.maxCombo, newRecord: g.result.newRecord, records: g.result.records, phase: g.result.phase } : null
    };
    out.ui = {
      title: document.getElementById('resultTitle').textContent,
      stats: document.getElementById('resultStats').innerText,
      record: document.getElementById('resultRecord').textContent,
      sealHidden: document.getElementById('resultSeal').hidden,
      overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'),
      resultHidden: document.getElementById('screen-result').hidden,
      focus: document.activeElement && document.activeElement.id
    };
    return out;
  });

  await reporter.group('波次编排：两妖卒 → 妖卒/力士/赤羽妖 → 妖王', async () => {
    check(flow.wave1Phase === 'wave' && flow.wave1Index === 0, '第一阵应使用 director.phase=wave / waveIndex=0', flow);
    check(JSON.stringify(flow.wave1Types) === JSON.stringify(['scout', 'scout']), '第一阵敌人配置错误', flow.wave1Types);
    check(flow.wave2Phase === 'wave' && flow.wave2Index === 1 && JSON.stringify(flow.wave2Types) === JSON.stringify(['scout', 'brute', 'archer']), '第二阵敌人配置错误', flow);
    check(flow.bossPhase === 'boss' && flow.bossIndex === 2 && flow.bossStart && flow.bossStart.state === 'intro' && flow.bossStart.hp === 1080, 'Boss 入场或数值错误', flow.bossStart);
    check(flow.bossName === '赤魇妖王' && flow.bossClass && flow.bossClass.chiyan && flow.bossClass.base && flow.bossClass.enemy, 'Boss 应使用 ChiyanBoss / BossEnemyBase 且一阶段名称不变', flow.bossClass);
    check(flow.finalPhase === 'clear' && flow.directorStage.stageId === '0-1' && flow.directorStage.chapterId === 'prologue', '清场阶段/关卡来源错误', flow);
  });

  await reporter.group('赤魇妖王：二阶段焚渊、焚珠齐射、三阶段烬灭、三连斩与跪地破绽', async () => {
    check(flow.phase2.phase === 2 && flow.phase2.state === 'roar' && flow.phase2.name === '赤魇妖王 · 焚渊' && /焚渊/.test(flow.phase2.banner), '60% 血线未触发二阶段', flow.phase2);
    check(flow.immuneDuringRoar.result === true && flow.immuneDuringRoar.hpSame === true, '转阶段咆哮期间应免伤', flow.immuneDuringRoar);
    check(flow.phase2Orbs.count === 3 && flow.phase2Orbs.state === 'orbsRec', '二阶段焚珠数量/状态错误', flow.phase2Orbs);
    check(flow.phase3.phase === 3 && flow.phase3.state === 'roar' && flow.phase3.name === '赤魇妖王 · 烬灭' && /烬灭/.test(flow.phase3.banner), '30% 血线未触发三阶段', flow.phase3);
    check(flow.comboStates.includes('comboWind') && flow.comboStates.includes('comboHit'), '三阶段未出现三连斩状态', flow.comboStates);
    check(flow.broken.state === 'broken' && flow.broken.poise === 0, '连续削韧未打出跪地破绽', flow.broken);
    check(flow.bonusHit && flow.bonusHit.bonus === true && flow.bonusHit.damage === 21, '破绽期伤害应为 20×1.25−4=21', flow.bonusHit);
    check(flow.bossDead.state === 'dead' && flow.bossDead.hp === 0 && flow.bossDead.kills === 6 && flow.bossDead.projectiles === 0, 'Boss 击杀结算或清弹失败', flow.bossDead);
  });

  await reporter.group('通关结算：战报、甲评、首通写入本地战绩并解锁下一关', async () => {
    check(flow.end.state === 'victory' && flow.end.ui === 'result', '清关后未进入胜利结算', flow.end);
    check(flow.end.result && flow.end.result.win === true && flow.end.result.kills === 6 && flow.end.result.grade === '甲', '结算数据不完整', flow.end.result);
    check(flow.end.result.newRecord === true && flow.end.result.records.clears === 1 && flow.end.result.records.bestCombo === flow.end.result.maxCombo, '本地战绩未写入', flow.end.result);
    check(flow.ui.title === '妖王伏诛' && flow.ui.sealHidden === false && flow.ui.resultHidden === false && flow.ui.overlayHidden === false, '结算界面状态错误', flow.ui);
    check(flow.ui.stats.includes('用时') && flow.ui.stats.includes('最高连击') && flow.ui.stats.includes('击败妖物') && flow.ui.stats.includes('踏云闪避'), '战报五项数据缺失', flow.ui.stats);
    check(flow.ui.record.includes('新纪录') && flow.ui.record.includes('首次通关'), '首通纪录提示缺失', flow.ui.record);
    check(flow.ui.focus === 'btnNextStage', '首通解锁 1-1 后结算界面应聚焦下一关按钮', flow.ui.focus);
  });

  await reporter.group('结算与暂停按钮：再战、重开、返回山门', async () => {
    await page3.click('#btnRetry'); await waitDialogue(page3, 'before');
    await skipDialogue(page3, { phase: 'before' }); await waitState(page3, 'playing'); await sleep(80);
    let r = await page3.evaluate(() => ({ state: ZMXY_APP.game.state, ui: ZMXY_APP.ui.current, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'), kills: ZMXY_APP.game.stats.kills, hp: ZMXY_APP.game.player.hp, enemies: ZMXY_APP.game.enemies.length, bt: ZMXY_APP.game.battleTime }));
    check(r.state === 'playing' && r.ui === 'playing' && r.overlayHidden && r.kills === 0 && r.hp === 240 && r.enemies === 0, '再战未重置完整战斗状态', r);
    await page3.click('#pauseBtn'); await waitState(page3, 'paused');
    check(await page3.evaluate(() => ZMXY_APP.ui.current === 'pause'), '暂停按钮未打开暂停界面');
    await page3.click('#btnPauseRestart'); await waitDialogue(page3, 'before');
    await skipDialogue(page3, { phase: 'before' }); await waitState(page3, 'playing'); await sleep(60);
    r = await page3.evaluate(() => ({ ui: ZMXY_APP.ui.current, bt: ZMXY_APP.game.battleTime, kills: ZMXY_APP.game.stats.kills, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden') }));
    check(r.ui === 'playing' && r.bt < 0.3 && r.kills === 0 && r.overlayHidden, '暂停中的重新开始未重置战局', r);
    await page3.click('#pauseBtn'); await waitState(page3, 'paused');
    await page3.click('#btnPauseMenu'); await waitState(page3, 'menu'); await sleep(60);
    r = await page3.evaluate(() => ({ ui: ZMXY_APP.ui.current, menuHidden: document.getElementById('screen-menu').hidden, record: document.getElementById('menuRecord').innerText, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden') }));
    check(r.ui === 'menu' && !r.menuHidden && !r.overlayHidden, '返回山门失败', r);
    check(r.record.includes('已通关 1 次'), '返回主菜单后战绩未同步显示', r);
  });
  assertNoErrors(errors3, '页面3');
  await page3.close();

  /* ============================================================
     4. 真实计时下的暂停/Esc/P、暂停内设置、玩家失败与重新挑战
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page4 = opened.page; const errors4 = opened.errors;

  await reporter.group('实时战斗：真实键盘移动；Esc 暂停冻结时间、P 恢复', async () => {
    await startPrologue(page4);
    await enterPrologueBattle(page4, { settle: 120 });
    const x0 = await page4.evaluate(() => ZMXY_APP.game.player.x);
    await page4.keyboard.down('d'); await sleep(360); await page4.keyboard.up('d'); await sleep(60);
    const x1 = await page4.evaluate(() => ZMXY_APP.game.player.x);
    check(x1 > x0 + 35, '真实键盘按住 D 未使角色移动', { x0, x1 });
    await page4.keyboard.press('Escape'); await waitState(page4, 'paused'); await sleep(80);
    const a = await page4.evaluate(() => ({ t: ZMXY_APP.game.battleTime, ui: ZMXY_APP.ui.current, input: ZMXY_APP.input.enabled, focus: document.activeElement.id, summary: document.getElementById('pauseSummary').textContent }));
    await sleep(380);
    const b = await page4.evaluate(() => ZMXY_APP.game.battleTime);
    check(Math.abs(b - a.t) < 0.02, '暂停期间战斗时间仍在推进', { a: a.t, b });
    check(a.ui === 'pause' && a.input === false && a.focus === 'btnResume' && a.summary.includes('第一阵'), '暂停界面信息/焦点错误', a);
    await page4.keyboard.press('p'); await waitState(page4, 'playing');
    await page4.waitForFunction((t) => ZMXY_APP.game.battleTime > t + 0.25, { timeout: 1500 }, a.t).catch(() => {});
    const c = await page4.evaluate(() => ({ t: ZMXY_APP.game.battleTime, ui: ZMXY_APP.ui.current, hidden: document.getElementById('overlay').classList.contains('is-hidden'), input: ZMXY_APP.input.enabled }));
    check(c.t > a.t + 0.25 && c.ui === 'playing' && c.hidden && c.input, '按 P 未能恢复战斗', c);
  });

  await reporter.group('暂停内设置与继续：Esc 返回暂停而不是直接丢失暂停态', async () => {
    await page4.keyboard.press('p'); await waitState(page4, 'paused');
    await page4.click('#btnPauseSettings'); await sleep(100);
    let r = await page4.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state }));
    check(r.ui === 'settings' && r.state === 'paused', '暂停内的设置界面状态错误', r);
    await page4.keyboard.press('Escape'); await sleep(100);
    r = await page4.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state, focus: document.activeElement.id }));
    check(r.ui === 'pause' && r.state === 'paused' && r.focus === 'btnResume', '设置 Escape 应返回暂停界面', r);
    await page4.keyboard.press('Escape'); await waitState(page4, 'playing');
    await page4.click('#pauseBtn'); await waitState(page4, 'paused');
    await page4.click('#btnPauseRestart'); await waitDialogue(page4, 'before');
    await skipDialogue(page4, { phase: 'before' }); await waitState(page4, 'playing'); await sleep(120);
    r = await page4.evaluate(() => ({ bt: ZMXY_APP.game.battleTime, kills: ZMXY_APP.game.stats.kills, hp: ZMXY_APP.game.player.hp, ui: ZMXY_APP.ui.current }));
    check(r.bt < 0.6 && r.kills === 0 && r.hp === 240 && r.ui === 'playing', '暂停界面的重新开始失败', r);
  });

  await reporter.group('角色力竭：完整死亡动画后进入失败结算并可重新挑战', async () => {
    await page4.evaluate(harnessSource);
    await page4.evaluate(() => window.__T.freeze());
    const r = await page4.evaluate(() => {
      const A = ZMXY_APP, g = A.game, Z = ZMXY, T = window.__T, p = g.player;
      p.invuln = 0; p.action = null; p.hp = 20;
      p.takeHit(99, p.x + 100, { knockX: 240, lift: 150 }, g);
      const justDead = { action: p.action, deadTime: p.deadTime, gameState: g.state };
      for (let i = 0; i < 85; i++) { g.step(Z.STEP); A.input.endFrame(); }
      return {
        justDead, state: g.state, ui: A.ui.current,
        result: g.result ? { win: g.result.win, kills: g.result.kills, phase: g.result.phase, grade: g.result.grade } : null,
        title: document.getElementById('resultTitle').textContent,
        sealHidden: document.getElementById('resultSeal').hidden,
        ribbon: document.getElementById('resultRibbon').textContent,
        tip: document.getElementById('resultTip').textContent,
        record: document.getElementById('resultRecord').textContent,
        retryLabel: document.querySelector('#btnRetry .btn-label strong').textContent,
        focus: document.activeElement.id,
        clears: (A.storage.getStageRecord('0-1') || { clears: 0 }).clears
      };
    });
    check(r.justDead.action === 'dead' && r.justDead.gameState === 'playing', '致命伤害后应立即进入死亡动作', r.justDead);
    check(r.state === 'defeat' && r.ui === 'result' && r.result && r.result.win === false, '死亡动画结束后未进入失败结算', r);
    check(r.title === '道心未折' && r.sealHidden === true && r.ribbon === '暂别落霞', '失败结算界面内容错误', r);
    check(r.tip.length > 10 && r.record.length > 10 && r.retryLabel === '重新挑战' && r.focus === 'btnRetry', '失败结算提示或按钮状态错误', r);
    check(r.result.grade === '' && r.clears === 0, '失败不应写入通关纪录或评级', r);
    await page4.click('#btnRetry'); await waitDialogue(page4, 'before');
    await skipDialogue(page4, { phase: 'before' }); await waitState(page4, 'playing'); await sleep(80);
    const after = await page4.evaluate(() => ({ state: ZMXY_APP.game.state, hp: ZMXY_APP.game.player.hp, action: ZMXY_APP.game.player.action, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'), kills: ZMXY_APP.game.stats.kills }));
    check(after.state === 'playing' && after.hp === 240 && after.action === null && after.overlayHidden && after.kills === 0, '失败后的重新挑战未恢复满血新战局', after);
  });
  assertNoErrors(errors4, '页面4');
  await page4.close();

  /* ============================================================
     5. PERF-02：命中闪白不使用逐帧 ctx.filter；hitFlash/hurtFlash 在 hitstop 内按视觉时间衰减
     ============================================================ */
  const opened5 = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page5 = opened5.page, errors5 = opened5.errors;

  await reporter.group('PERF-02：命中闪白去滤镜，hitFlash 在顿帧内按视觉时间衰减', async () => {
    await startPrologue(page5);
    await enterPrologueBattle(page5, { settle: 0 });
    await page5.evaluate(harnessSource);
    await page5.evaluate(() => window.__T.freeze());
    const r = await page5.evaluate(() => {
      const A = ZMXY_APP, g = A.game, Z = ZMXY, T = window.__T, p = g.player;
      for (let i = 0; i < 60 && g.enemies.length < 2; i++) T.step(1);
      const e = g.enemies[0];
      if (!e) return { enemyCount: g.enemies.length };
      e.x = p.x + 80; e.y = Z.GROUND; e.vx = 0; e.vy = 0; e.onGround = true;
      e.state = 'idle'; e.idleDuration = 999; e.cooldown = 999; e.hp = e.maxHp = 9999;
      p.x = 250; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 1;
      e.hitFlash = 0.13; p.hurtFlash = 0.22;
      let filterSets = 0, filterSpy = false;
      const proto = CanvasRenderingContext2D.prototype;
      const desc = Object.getOwnPropertyDescriptor(proto, 'filter');
      if (desc && desc.set && desc.configurable) {
        filterSpy = true;
        Object.defineProperty(proto, 'filter', { configurable: true, enumerable: desc.enumerable, get: desc.get, set: function (v) { if (v && v !== 'none') filterSets++; desc.set.call(this, v); } });
      }
      let drawError = null;
      try { A.renderer.draw(0); } catch (err) { drawError = String(err && err.message || err); }
      if (filterSpy) Object.defineProperty(proto, 'filter', desc);
      g.hitstop = 0.05; e.hitFlash = 0.13; p.hurtFlash = 0.22;
      const before = { hit: e.hitFlash, hurt: p.hurtFlash, hitstop: g.hitstop };
      T.step(1);
      const mid = { hit: e.hitFlash, hurt: p.hurtFlash, hitstop: g.hitstop };
      T.step(3);
      return {
        enemyCount: g.enemies.length, filterSpy, filterSets, drawError,
        flashApi: typeof Z.Flash === 'object' && typeof Z.Flash.hit === 'function',
        before, mid, after: { hit: e.hitFlash, hurt: p.hurtFlash, hitstop: g.hitstop }
      };
    });
    check(r.enemyCount >= 2, 'PERF-02 测试未能生成敌人', r);
    check(r.flashApi === true, 'Z.Flash 高光绘制未加载', r);
    check(r.drawError === null, '含命中闪白的 renderer.draw 报错', r);
    check(r.filterSpy === true ? r.filterSets === 0 : true, '命中绘制仍设置了非 none 的 ctx.filter', r);
    check(r.mid.hitstop > 0 && r.mid.hit < r.before.hit - 0.01, 'hitFlash 未在 hitstop 期间衰减', r);
    check(r.mid.hurt < r.before.hurt - 0.01, 'hurtFlash 未在 hitstop 期间衰减', r);
    check(r.after.hit < r.before.hit - 0.04 && r.after.hurt < r.before.hurt - 0.04, 'hitstop 结束后闪白衰减总量不足（疑似重复/漏减）', r);
    check(r.after.hitstop === 0, 'hitstop 未在预期步数内结束', r);
  });

  await reporter.group('PERF-04：画质档切换即时改变渲染分辨率并保存', async () => {
    await page5.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2, isMobile: false, hasTouch: false });
    await sleep(80);
    const r = await page5.evaluate(() => {
      const A = ZMXY_APP, g = A.game, canvas = document.getElementById('game');
      const snap = () => ({ w: canvas.width, h: canvas.height, q: g.settings.quality, fx: g.fx.quality });
      A.renderer.resize();
      const out = { dpr: window.devicePixelRatio, balanced: snap() };
      g.setSetting('quality', 'high'); out.high = snap();
      g.setSetting('quality', 'low'); out.low = snap();
      g.setSetting('quality', 'balanced'); out.back = snap();
      out.stored = A.storage.getSettings().quality;
      return out;
    });
    check(r.dpr === 2, '设备 DPR 未达到测试前提 2', r);
    check(r.balanced.w === 1920 && r.balanced.h === 1080 && Math.abs(r.balanced.fx - .8) < 1e-6, '均衡画质应为 DPR 上限 1.5 / 粒子 .8', r.balanced);
    check(r.high.w === 2560 && r.high.h === 1440 && r.high.fx === 1, '高清画质应为 DPR 上限 2 / 粒子 1', r.high);
    check(r.low.w === 1280 && r.low.h === 720 && Math.abs(r.low.fx - .5) < 1e-6, '流畅画质应为 DPR 上限 1 / 粒子 .5', r.low);
    check(r.back.w === 1920 && r.back.q === 'balanced' && r.stored === 'balanced', '画质切换回均衡未即时生效/未保存', r);
  });

  await reporter.group('PERF-05：顿帧强度只缩放 hitstop，0 关闭 / .5 减半 / 1 还原', async () => {
    const r = await page5.evaluate(() => {
      const A = ZMXY_APP, g = A.game, Z = ZMXY, e = g.enemies[0], p = g.player;
      e.hp = e.maxHp = 9999; e.state = 'idle'; e.idleDuration = 999; e.cooldown = 999;
      const baseHit = { damage: 10, hitstop: .1, heavy: true, poise: 0, knockX: 0, lift: 0 };
      const hitOnce = () => { g.hitstop = 0; g.registerHit(e, 10, baseHit, { died: false, bonus: false }); return g.hitstop; };
      const set1 = g.setSetting('hitstopScale', 1); const full = hitOnce();
      const setHalf = g.setSetting('hitstopScale', .5); const half = hitOnce();
      const setOff = g.setSetting('hitstopScale', 0); const off = hitOnce();
      g.setSetting('hitstopScale', 1); g.hitstop = .1; g.setSetting('hitstopScale', .5);
      const liveRescaled = g.hitstop; g.setSetting('hitstopScale', 0);
      const anim0 = p.animTime; g.step(Z.STEP); A.input.endFrame();
      const animOff = p.animTime - anim0;
      g.setSetting('hitstopScale', 1);
      g.hitstop = .1; const anim1 = p.animTime; g.step(Z.STEP); A.input.endFrame();
      const frozenAnim = p.animTime - anim1, frozenHitstop = g.hitstop;
      p.skillCooldown = 2; g.setSetting('hitstopScale', 0); const cdAfter = p.skillCooldown;
      g.setSetting('hitstopScale', 1);
      const invalid = g.setSetting('hitstopScale', .7);
      return {
        set1, setHalf, setOff, full, half, off, liveRescaled, animOff, frozenAnim, frozenHitstop, cdAfter,
        invalid, setting: g.settings.hitstopScale, stored: A.storage.getSettings().hitstopScale
      };
    });
    check(r.set1 && r.setHalf && r.setOff, '顿帧强度合法值设置失败', r);
    check(Math.abs(r.full - .1) < 1e-9 && Math.abs(r.half - .05) < 1e-9 && r.off === 0, 'hitstopScale 未按 1/.5/0 缩放', r);
    check(Math.abs(r.liveRescaled - .05) < 1e-9, '暂停中修改顿帧强度未即时缩放已有 hitstop', r);
    check(r.animOff > 0, '顿帧关闭后 step 仍被冻结', r);
    check(r.frozenAnim === 0 && r.frozenHitstop > 0 && r.frozenHitstop < .1, '标准顿帧应冻结动作并递减 hitstop', r);
    check(r.cdAfter === 2, '修改顿帧强度不应改变技能冷却', r);
    check(r.invalid === false && r.setting === 1 && r.stored === 1, '非法顿帧强度应被拒绝且保持标准', r);
  });
  assertNoErrors(errors5, '页面5');
  await page5.close();

  console.log('\n桌面端冒烟测试通过：' + reporter.passed.length + ' 项，0 失败。');
}

try {
  await main();
} catch (err) {
  console.error('\n冒烟测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
}
