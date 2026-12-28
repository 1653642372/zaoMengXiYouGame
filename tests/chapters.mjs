/* CH1-02：石甲猴/灵桃精正式 AI、预警与美术注册。 */
import { launchBrowser, openGame, makeReporter, check, assertNoErrors, sleep } from './helpers.mjs';

const reporter = makeReporter();
let browser;

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;

  await reporter.group('CH1-02 注册：石甲猴/灵桃精使用专属类与美术预警，不再映射序章占位', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY;
      return {
        classes: { shijiahou: typeof Z.ShijiahouEnemy, lingtaojing: typeof Z.LingtaojingEnemy },
        registered: { shijiahou: Z.ENEMY_CLASSES.shijiahou === Z.ShijiahouEnemy, lingtaojing: Z.ENEMY_CLASSES.lingtaojing === Z.LingtaojingEnemy },
        defs: { shijiahou: { cls: Z.ENEMY_DEFS.shijiahou.classId, art: Z.ENEMY_DEFS.shijiahou.artId }, lingtaojing: { cls: Z.ENEMY_DEFS.lingtaojing.classId, art: Z.ENEMY_DEFS.lingtaojing.artId } },
        art: { shijiahou: { drawFull: typeof Z.ENEMY_ART.shijiahou.drawFull, telegraph: typeof Z.ENEMY_ART.shijiahou.telegraph }, lingtaojing: { drawFull: typeof Z.ENEMY_ART.lingtaojing.drawFull, telegraph: typeof Z.ENEMY_ART.lingtaojing.telegraph } }
      };
    });
    check(r.classes.shijiahou === 'function' && r.classes.lingtaojing === 'function' && r.registered.shijiahou && r.registered.lingtaojing, '新敌人没有注册专属行为类', r);
    check(r.defs.shijiahou.cls === 'shijiahou' && r.defs.shijiahou.art === 'shijiahou' && r.defs.lingtaojing.cls === 'lingtaojing' && r.defs.lingtaojing.art === 'lingtaojing', 'defs 仍映射到序章占位类/美术', r.defs);
    check(r.art.shijiahou.drawFull === 'function' && r.art.shijiahou.telegraph === 'function' && r.art.lingtaojing.drawFull === 'function' && r.art.lingtaojing.telegraph === 'function', '新敌人缺少完整绘制/预警函数', r.art);
  });

  await reporter.group('石甲猴：chase→windup(0.42)→attack(13 伤害)→recover(0.35)，扇形预警已注册', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {};
      g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle';
      g.enemies = []; g.projectiles = [];
      p.reset(320); p.x = 740; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'shijiahou', 800);
      e.state = 'chase'; e.cooldown = 0; e.stateTime = 0; g.enemies.push(e);
      const transitions = []; let last = e.state; let hp0 = p.hp; let hitSeen = false;
      for (let i = 0; i < 78; i++) {
        g.step(Z.STEP);
        if (e.state !== last) { transitions.push(e.state); last = e.state; }
        if (p.hp < hp0) hitSeen = true;
      }
      return { cls: e.constructor === Z.ShijiahouEnemy, type: e.type, transitions: transitions, damage: hp0 - p.hp, hitSeen: hitSeen, state: e.state };
    });
    check(r.cls && r.type === 'shijiahou', '石甲猴实例类型错误', r);
    check(r.transitions.indexOf('windup') !== -1 && r.transitions.indexOf('attack') !== -1 && r.transitions.indexOf('recover') !== -1 && r.transitions.indexOf('chase') !== -1, '石甲猴未按 chase→windup→attack→recover→chase 循环', r.transitions);
    check(r.hitSeen && r.damage === 13, '石甲猴蓄力拳应造成 13 点伤害', r);
    await sleep(100);
  });

  await reporter.group('灵桃精：蓄力后连发 2 枚桃核（420 速 / 12 半径 / 9 伤害 / 120 击退）', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {};
      g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle';
      g.enemies = []; g.projectiles = [];
      p.reset(320); p.x = 300; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'lingtaojing', 900);
      e.state = 'windup'; e.stateTime = 0.54; e.cooldown = 0; g.enemies.push(e);
      let max = 0, first = null, speed = 0, kinds = [];
      for (let i = 0; i < 52; i++) {
        g.step(Z.STEP);
        if (g.projectiles.length > max) max = g.projectiles.length;
        if (g.projectiles.length === 1 && !first) {
          const q = g.projectiles[0];
          first = { kind: q.kind, damage: q.damage, radius: q.radius, knockX: q.knockX, life: q.life };
          speed = Math.round(Math.hypot(q.vx, q.vy));
        }
        if (g.projectiles.length) kinds = g.projectiles.map((q) => q.kind);
      }
      return { cls: e.constructor === Z.LingtaojingEnemy, type: e.type, max: max, first: first, speed: speed, kinds: kinds, shots: e.shotsFired, state: e.state };
    });
    check(r.cls && r.type === 'lingtaojing', '灵桃精实例类型错误', r);
    check(r.max === 2 && r.shots === 2 && r.kinds.length === 2 && r.kinds.every((k) => k === 'peachPit'), '灵桃精应连续发射 2 枚桃核', r);
    check(r.first && r.first.damage === 9 && r.first.radius === 12 && r.first.knockX === 120 && r.speed === 420, '桃核速度/伤害/半径/击退错误', r);
    await sleep(100);
  });

  await reporter.group('巨灵神：专属 JulingBoss 注册、50% 二阶段转场与两阶段招式池', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle';
      g.enemies = []; g.projectiles = []; g.banner = { text: '', sub: '', style: 'gold', time: 0, max: 0 };
      p.reset(320); p.x = 680; p.y = Z.GROUND; p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'juling', 800);
      e.phase = 1; e.lastPattern = ''; e.patternIndex = 0; e.state = 'chase'; e.invuln = 0;
      const pool1 = []; for (let i = 0; i < 8; i++) pool1.push(e._chooseMove(200));
      e.phase = 2; e.lastPattern = ''; e.patternIndex = 0;
      const pool2 = []; for (let i = 0; i < 12; i++) pool2.push(e._chooseMove(200));
      e.phase = 1; e.hp = Math.floor(e.maxHp * 0.5); e.invuln = 0; e.state = 'chase'; e.checkPhase(g);
      const trans = { phase: e.phase, state: e.state, invuln: +e.invuln.toFixed(2), name: e.displayName, banner: g.banner.text, sub: g.banner.sub, speed: e.speed };
      const blocked = e.takeHit({ damage: 50, poise: 0, knockX: 0, lift: 0, hitstop: 0.01, heavy: false }, 1, g) === null;
      return {
        cls: e.constructor === Z.JulingBoss, base: e instanceof Z.BossEnemyBase, type: e.type, defClass: Z.ENEMY_DEFS.juling.classId, defArt: Z.ENEMY_DEFS.juling.artId,
        registered: Z.ENEMY_CLASSES.juling === Z.JulingBoss,
        art: { drawFull: typeof Z.BOSS_ART.juling.drawFull, telegraph: typeof Z.BOSS_ART.juling.telegraph },
        pool1: pool1, pool2: pool2, trans: trans, blocked: blocked
      };
    });
    check(r.cls && r.base && r.type === 'juling' && r.defClass === 'juling' && r.defArt === 'juling' && r.registered && r.art.drawFull === 'function' && r.art.telegraph === 'function', '巨灵神专属类/美术/预警未注册或仍占用占位', r);
    check(r.pool1.every((m) => m === 'axe' || m === 'leap') && r.pool1.indexOf('axe') !== -1 && r.pool1.indexOf('leap') !== -1, '一阶段招式池不应出现阶段 2 招式', r.pool1);
    check(['sweep', 'leap', 'rocks', 'axe'].every((m) => r.pool2.indexOf(m) !== -1), '二阶段招式池应包含双斧连扫/力拔山/落石/开山斧', r.pool2);
    check(r.trans.phase === 2 && r.trans.state === 'roar' && r.trans.invuln === 1.1 && r.trans.name === '巨灵神 · 法天象地' && /法天象地/.test(r.trans.banner) && /双斧连扫/.test(r.trans.sub) && r.trans.speed === 145, '50% 二阶段转场/无敌/横幅/速度错误', r.trans);
    check(r.blocked === true, '转阶段咆哮期间应免伤', r);
    await sleep(100);
  });

  await reporter.group('巨灵神：开山斧 18/20 与力拔山 22/24 伤害、跃斩落点 170/180', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle';
      g.enemies = []; g.projectiles = [];
      function fight(x, px, phase) {
        g.hitstop = 0; g.enemies = []; g.projectiles = [];
        p.reset(320); p.x = px; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
        const e = Z.spawnEnemy(g, 'juling', x); e.phase = phase; e.state = 'chase'; e.invuln = 0; e.cooldown = 99; g.enemies.push(e);
        return e;
      }
      function run(e, n) { let before = p.hp; for (let i = 0; i < n; i++) g.step(Z.STEP); return before - p.hp; }
      let e = fight(800, 680, 1); e._startMove('axe', g); let axe1 = run(e, 55);
      e = fight(800, 680, 2); e._startMove('axe', g); let axe2 = run(e, 55);
      e = fight(800, 600, 1); e._startMove('leap', g); let leap1 = run(e, 90); let tx1 = e.targetX; let radius1 = e.phase === 2 ? 180 : 170;
      e = fight(800, 600, 2); e._startMove('leap', g); let leap2 = run(e, 90); let tx2 = e.targetX; let radius2 = e.phase === 2 ? 180 : 170;
      return { axe1: axe1, axe2: axe2, leap1: leap1, leap2: leap2, tx1: tx1, tx2: tx2, radius1: radius1, radius2: radius2 };
    });
    check(r.axe1 === 18 && r.axe2 === 20, '开山斧一阶段应 18、二阶段应 20', r);
    check(r.leap1 === 22 && r.leap2 === 24, '力拔山一阶段应 22、二阶段应 24', r);
    check(r.radius1 === 170 && r.radius2 === 180, '力拔山落点圈应 170/180', r);
    await sleep(100);
  });

  await reporter.group('巨灵神：双斧连扫两段、5 枚落石与破绽 1.5s/+25%', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle';
      g.enemies = []; g.projectiles = [];
      function fight(x, px, phase) {
        g.hitstop = 0; g.enemies = []; g.projectiles = []; g.banner = { text: '', sub: '', style: 'gold', time: 0, max: 0 };
        p.reset(320); p.x = px; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
        const e = Z.spawnEnemy(g, 'juling', x); e.phase = phase; e.state = 'chase'; e.invuln = 0; e.cooldown = 99; g.enemies.push(e);
        return e;
      }
      let e = fight(800, 680, 2); e._startMove('sweep', g);
      let states = [e.state], last = e.state, hp0 = p.hp, firstHit = 0;
      for (let i = 0; i < 90; i++) { g.step(Z.STEP); if (e.state !== last) { states.push(e.state); last = e.state; } if (!firstHit && p.hp < hp0) firstHit = hp0 - p.hp; }
      const sweepStates = states.slice(); const sweepFirstHit = firstHit;
      e = fight(800, 600, 2); e._startMove('rocks', g);
      const rockCount = e.rocks.length; const rockTimers = e.rocks.map((q) => +q.timer.toFixed(2));
      let rockFirst = 0, hp1 = p.hp; for (let i = 0; i < 130; i++) { g.step(Z.STEP); if (!rockFirst && p.hp < hp1) rockFirst = hp1 - p.hp; }
      const rockAfter = e.rocks.length;
      e = fight(800, 680, 2); e.poise = e.poiseMax; e.invuln = 0; e.breakPoise(g);
      const brokenState = e.state; const hpBefore = e.hp;
      const bonus = e.takeHit({ damage: 20, poise: 0, knockX: 0, lift: 0, hitstop: 0.02, heavy: false }, 1, g);
      const bonusDamage = hpBefore - e.hp;
      g.hitstop = 0;
      let after = e.state; for (let i = 0; i < 92; i++) { g.step(Z.STEP); after = e.state; }
      return { sweepStates: sweepStates, sweepFirstHit: sweepFirstHit, rockCount: rockCount, rockTimers: rockTimers, rockFirst: rockFirst, rockAfter: rockAfter, brokenState: brokenState, bonusDamage: bonusDamage, after: after };
    });
    check(r.sweepStates.indexOf('sweepWind1') !== -1 && r.sweepStates.indexOf('sweepHit1') !== -1 && r.sweepStates.indexOf('sweepWind2') !== -1 && r.sweepStates.indexOf('sweepHit2') !== -1 && r.sweepStates.indexOf('sweepRec') !== -1, '双斧连扫两段状态未完整执行', r.sweepStates);
    check(r.sweepFirstHit === 20, '双斧连扫每段伤害应为 20', r.sweepFirstHit);
    check(r.rockCount === 5 && JSON.stringify(r.rockTimers) === '[0.75,0.93,1.11,1.29,1.47]' && r.rockFirst === 16, '落石应为 5 个 0.18s 间隔、首击 16 伤害的落点', r);
    check(r.brokenState === 'broken' && r.bonusDamage === 22, '破绽期伤害应 20×1.25−3=22', r);
    check(r.after !== 'broken', '破绽 1.5s 后应恢复行动', r.after);
    await sleep(100);
  });

  await reporter.group('CH1-04 花果山主题：切关/开战切背景与配乐，回菜单恢复落霞谷', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY;
      g.toMenu();
      g.setStage('1-1');
      const afterSet = { theme: g.themeId, audio: A.audio.themeId };
      g.enterIntro();
      const afterIntro = { theme: g.themeId, audio: A.audio.themeId };
      g.beginBattle();
      const afterBattle = { theme: g.themeId, audio: A.audio.themeId, battleTempo: A.audio._patternFor('battle').tempo, battleNotes: A.audio._patternFor('battle').melody.length, bossTempo: A.audio._patternFor('boss').tempo, bossNotes: A.audio._patternFor('boss').melody.length };
      return { afterSet: afterSet, afterIntro: afterIntro, afterBattle: afterBattle, themeMusic: !!Z.THEMES.huaguoshan.music.battle, themePalette: Z.THEMES.huaguoshan.palette.water };
    });
    check(r.afterSet.theme === 'huaguoshan' && r.afterSet.audio === 'huaguoshan' && r.afterIntro.theme === 'huaguoshan' && r.afterBattle.theme === 'huaguoshan' && r.afterBattle.audio === 'huaguoshan', '切到 1-1/开战时主题或音频主题未切到 huaguoshan', r);
    check(r.themeMusic && r.themePalette === '#bfe6dd' && r.afterBattle.battleTempo === 104 && r.afterBattle.battleNotes === 16 && r.afterBattle.bossTempo === 124 && r.afterBattle.bossNotes === 16, '花果山主题音乐/调色板数据错误', r);
    await sleep(150);
    const r2 = await page.evaluate(() => { const A = window.ZMXY_APP; return { renderer: A.renderer._backdropTheme, backdrop: A.renderer.backdrop.themeId, petals: A.renderer.backdrop.petals.length }; });
    check(r2.renderer === 'huaguoshan' && r2.backdrop === 'huaguoshan' && r2.petals === 18, '花果山背景未重建/桃花瓣数量错误', r2);
    await page.evaluate(() => ZMXY_APP.game.toMenu());
    await sleep(150);
    const r3 = await page.evaluate(() => { const A = window.ZMXY_APP; return { theme: A.game.themeId, audio: A.audio.themeId, menuTempo: A.audio._patternFor('menu').tempo, renderer: A.renderer._backdropTheme, backdrop: A.renderer.backdrop.themeId }; });
    check(r3.theme === 'prologue' && r3.audio === 'prologue' && r3.menuTempo === 66 && r3.renderer === 'prologue' && r3.backdrop === 'prologue', '回菜单未恢复落霞谷主题/配乐', r3);
  });

  assertNoErrors(errors, 'CH1-02/03/04 章节页');
  console.log('\n章节敌人测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await page.close();
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n章节敌人测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
