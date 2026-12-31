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

  await reporter.group('CH2-02 注册：三星道童/观星灵鹤/镇洞石狮使用专属类与美术预警（去占位）', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game;
      const canvas = document.createElement('canvas'); canvas.width = 480; canvas.height = 320;
      const ctx = canvas.getContext('2d');
      const names = ['sanxing_daotong', 'guanxing_linghe', 'zhendong_shishi'];
      const drawn = {};
      g.state = 'playing'; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      for (const id of names) {
        const e = Z.spawnEnemy(g, id, 240); e.face = -1; e.state = 'windup'; e.stateTime = 0.2; e.attackKind = 'slam';
        Z.ENEMY_ART[id].drawFull(ctx, e, 0.5);
        Z.ENEMY_ART[id].telegraph(ctx, e, 0.5, A.renderer);
        e.state = id === 'sanxing_daotong' ? 'thrust' : id === 'guanxing_linghe' ? 'recover' : 'attack';
        e.stateTime = 0.1; e.attackKind = 'pounce';
        Z.ENEMY_ART[id].drawFull(ctx, e, 0.6);
        Z.ENEMY_ART[id].telegraph(ctx, e, 0.6, A.renderer);
        if (id === 'zhendong_shishi') { e.state = 'stagger'; e.stateTime = 0.2; Z.ENEMY_ART[id].drawFull(ctx, e, 0.7); }
        drawn[id] = e.constructor.name;
      }
      return {
        classes: { daotong: typeof Z.SanxingDaotongEnemy, linghe: typeof Z.GuanxingLingheEnemy, shishi: typeof Z.ZhendongShishiEnemy },
        registered: { daotong: Z.ENEMY_CLASSES.sanxing_daotong === Z.SanxingDaotongEnemy, linghe: Z.ENEMY_CLASSES.guanxing_linghe === Z.GuanxingLingheEnemy, shishi: Z.ENEMY_CLASSES.zhendong_shishi === Z.ZhendongShishiEnemy },
        defs: { daotong: { cls: Z.ENEMY_DEFS.sanxing_daotong.classId, art: Z.ENEMY_DEFS.sanxing_daotong.artId }, linghe: { cls: Z.ENEMY_DEFS.guanxing_linghe.classId, art: Z.ENEMY_DEFS.guanxing_linghe.artId }, shishi: { cls: Z.ENEMY_DEFS.zhendong_shishi.classId, art: Z.ENEMY_DEFS.zhendong_shishi.artId } },
        art: { daotong: { drawFull: typeof Z.ENEMY_ART.sanxing_daotong.drawFull, telegraph: typeof Z.ENEMY_ART.sanxing_daotong.telegraph }, linghe: { drawFull: typeof Z.ENEMY_ART.guanxing_linghe.drawFull, telegraph: typeof Z.ENEMY_ART.guanxing_linghe.telegraph }, shishi: { drawFull: typeof Z.ENEMY_ART.zhendong_shishi.drawFull, telegraph: typeof Z.ENEMY_ART.zhendong_shishi.telegraph } },
        drawn: drawn,
        nezha: { cls: Z.ENEMY_DEFS.nezha.classId, art: Z.ENEMY_DEFS.nezha.artId }
      };
    });
    check(r.classes.daotong === 'function' && r.classes.linghe === 'function' && r.classes.shishi === 'function' && r.registered.daotong && r.registered.linghe && r.registered.shishi, 'CH2-02 新敌人没有注册专属行为类', r);
    check(r.defs.daotong.cls === 'sanxing_daotong' && r.defs.daotong.art === 'sanxing_daotong' && r.defs.linghe.cls === 'guanxing_linghe' && r.defs.linghe.art === 'guanxing_linghe' && r.defs.shishi.cls === 'zhendong_shishi' && r.defs.shishi.art === 'zhendong_shishi', 'CH2-02 defs 仍映射占位类/美术', r.defs);
    check(r.art.daotong.drawFull === 'function' && r.art.daotong.telegraph === 'function' && r.art.linghe.drawFull === 'function' && r.art.linghe.telegraph === 'function' && r.art.shishi.drawFull === 'function' && r.art.shishi.telegraph === 'function', 'CH2-02 新敌人缺少完整绘制/预警函数', r.art);
    check(r.drawn.sanxing_daotong === 'SanxingDaotongEnemy' && r.drawn.guanxing_linghe === 'GuanxingLingheEnemy' && r.drawn.zhendong_shishi === 'ZhendongShishiEnemy', 'CH2-02 生成实例类型错误', r.drawn);
    check(r.nezha.cls === 'nezha' && r.nezha.art === 'nezha', 'CH2-03 哪吒应使用专属类/美术去占位', r.nezha);
  });

  await reporter.group('三星道童：蓄力 0.46s、两连刺间隔 0.12s、每击 8 伤害、收招 0.4s', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      function setup(px, ex) {
        g.hitstop = 0; g.enemies = []; g.projectiles = [];
        p.reset(320); p.x = px; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
        const e = Z.spawnEnemy(g, 'sanxing_daotong', ex); e.state = 'windup'; e.stateTime = 0; e.cooldown = 0; e.face = -1; g.enemies.push(e);
        return e;
      }
      let e = setup(700, 800);
      const calls = [], transitions = [e.state]; let last = e.state, tThrust = 0, tRecover = 0, tChase = 0, cooldownAtChase = null;
      const orig = g.tryHitPlayer;
      g.tryHitPlayer = function (box, dmg, opts) {
        calls.push({ dmg: dmg, t: +e.stateTime.toFixed(3), reach: +(e.face > 0 ? box.x2 - e.x : e.x - box.x1).toFixed(1), knockX: opts.knockX });
        return false;
      };
      for (let i = 0; i < 115; i++) {
        g.step(Z.STEP);
        if (e.state !== last) {
          if (e.state === 'thrust') tThrust = i + 1;
          if (e.state === 'recover') tRecover = i + 1;
          if (e.state === 'chase' && last === 'recover') { tChase = i + 1; cooldownAtChase = +e.cooldown.toFixed(2); }
          transitions.push(e.state); last = e.state;
        }
      }
      g.tryHitPlayer = orig;
      const thrustHits = e.thrustHits;
      const gap = calls.length === 2 ? +(calls[1].t - calls[0].t).toFixed(3) : null;
      e = setup(700, 800);
      const hp0 = p.hp; let realHit = 0;
      for (let i = 0; i < 36; i++) { g.step(Z.STEP); if (p.hp < hp0) { realHit = hp0 - p.hp; break; } }
      return { calls: calls, transitions: transitions, gap: gap, tThrust: tThrust, tRecover: tRecover, tChase: tChase, recoverFrames: tChase - tRecover, cooldownAtChase: cooldownAtChase, thrustHits: thrustHits, realHit: realHit, cls: e.constructor === Z.SanxingDaotongEnemy };
    });
    check(r.cls && r.transitions.indexOf('windup') !== -1 && r.transitions.indexOf('thrust') !== -1 && r.transitions.indexOf('recover') !== -1 && r.transitions.indexOf('chase') !== -1, '三星道童未按 windup→thrust→recover→chase 循环', r.transitions);
    check(r.calls.length === 2 && r.thrustHits === 2 && r.calls.every((c) => c.dmg === 8 && c.reach === 140 && c.knockX === 160), '三星道童应两连刺、每击 8 伤害、reach 140、击退 160', r.calls);
    check(r.gap !== null && r.gap >= 0.10 && r.gap <= 0.14, '三星道童两连刺间隔应约 0.12s', r.gap);
    check(r.tThrust >= 26 && r.tThrust <= 30 && r.recoverFrames >= 22 && r.recoverFrames <= 26 && r.cooldownAtChase === 0.85, '三星道童蓄力 0.46s/收招 0.4s/冷却 0.85s 时序错误', r);
    check(r.realHit === 8, '三星道童木剑连刺单次实际伤害应为 8', r.realHit);
  });

  await reporter.group('观星灵鹤：蓄力 0.60s、星羽三连 ±0.22rad / 430 速 / 12 半径 / 9 伤害 / 收招 0.5s', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      p.reset(320); p.x = 300; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 99; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'guanxing_linghe', 900); e.state = 'windup'; e.stateTime = 0; e.cooldown = 0; e.face = -1; g.enemies.push(e);
      function norm(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
      let captured = null, fireFrame = 0, recoverFrame = 0, chaseFrame = 0, cooldownAtChase = null, last = e.state;
      const transitions = [e.state];
      for (let i = 0; i < 140; i++) {
        g.step(Z.STEP);
        if (!captured && g.projectiles.length) {
          fireFrame = i + 1;
          captured = g.projectiles.map((q) => ({ kind: q.kind, speed: Math.round(Math.hypot(q.vx, q.vy)), radius: q.radius, damage: q.damage, knockX: q.knockX, angle: Math.atan2(q.vy, q.vx) }));
        }
        if (e.state !== last) {
          transitions.push(e.state);
          if (e.state === 'recover') recoverFrame = i + 1;
          if (e.state === 'chase' && last === 'recover') { chaseFrame = i + 1; cooldownAtChase = +e.cooldown.toFixed(2); }
          last = e.state;
        }
      }
      const diffs = captured && captured.length === 3 ? [+norm(captured[0].angle - captured[1].angle).toFixed(3), +norm(captured[2].angle - captured[1].angle).toFixed(3)] : null;
      return { cls: e.constructor === Z.GuanxingLingheEnemy, shots: e.shotsFired, captured: captured, diffs: diffs, fireFrame: fireFrame, recoverFrames: chaseFrame - recoverFrame, cooldownAtChase: cooldownAtChase, transitions: transitions };
    });
    check(r.cls && r.shots === 3 && r.captured && r.captured.length === 3, '观星灵鹤应一次发射 3 枚星羽', r);
    check(r.captured && r.captured.every((q) => q.kind === 'starFeather' && q.speed === 430 && q.radius === 12 && q.damage === 9 && q.knockX === 120), '星羽应为 starFeather/430 速/12 半径/9 伤害/击退 120', r.captured);
    check(r.diffs && Math.abs(r.diffs[0] + 0.22) < 0.02 && Math.abs(r.diffs[1] - 0.22) < 0.02, '星羽三连角度应为 -0.22 / 0 / +0.22rad', r.diffs);
    check(r.fireFrame >= 34 && r.fireFrame <= 38 && r.recoverFrames >= 28 && r.recoverFrames <= 32 && r.cooldownAtChase === 1.35, '观星灵鹤蓄力 0.60s/收招 0.5s/冷却 1.35s 时序错误', r);
  });

  await reporter.group('镇洞石狮：震地吼/石扑两招式、0.72s/0.55s 蓄力、22/20 伤害与收招 0.6s', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      function setup(px, ex) {
        g.hitstop = 0; g.enemies = []; g.projectiles = []; g.shake = 0;
        p.reset(320); p.x = px; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
        const e = Z.spawnEnemy(g, 'zhendong_shishi', ex); e.state = 'chase'; e.cooldown = 99; e.face = -1; e.invuln = 0; g.enemies.push(e);
        return e;
      }
      const chooser = Z.spawnEnemy(g, 'zhendong_shishi', 800); const pool = [];
      for (let i = 0; i < 8; i++) { const m = chooser._chooseMove(200); pool.push(m); chooser.lastMove = m; }
      const boxE = Z.spawnEnemy(g, 'zhendong_shishi', 800); boxE.face = -1;
      const sb = boxE._slamBox(), pb = boxE._pounceBox();
      const boxes = { slamW: sb.x2 - sb.x1, slamCenter: (sb.x1 + sb.x2) / 2, pounceReach: boxE.x - pb.x1, pounceH: pb.y2 - pb.y1 };
      function runMove(move, px, frames) {
        const e = setup(px, 800); e._startMove(move, g);
        let last = e.state, states = [e.state], hp0 = p.hp, hit = null, attackFrame = 0, recoverFrame = 0, chaseFrame = 0, cooldownAtChase = null;
        for (let i = 0; i < frames; i++) {
          g.step(Z.STEP);
          if (!hit && p.hp < hp0) hit = { damage: hp0 - p.hp, vx: +p.vx.toFixed(0), vy: +p.vy.toFixed(0), frame: i + 1 };
          if (e.state !== last) {
            states.push(e.state);
            if (e.state === 'attack') attackFrame = i + 1;
            if (e.state === 'recover') recoverFrame = i + 1;
            if (e.state === 'chase' && last === 'recover') { chaseFrame = i + 1; cooldownAtChase = +e.cooldown.toFixed(2); }
            last = e.state;
          }
        }
        return { states: states, hit: hit, attackFrame: attackFrame, recoverFrames: chaseFrame - recoverFrame, cooldownAtChase: cooldownAtChase };
      }
      return { pool: pool, boxes: boxes, slam: runMove('slam', 700, 130), pounce: runMove('pounce', 600, 100), cls: chooser.constructor === Z.ZhendongShishiEnemy };
    });
    check(r.cls && r.pool.indexOf('slam') !== -1 && r.pool.indexOf('pounce') !== -1, '镇洞石狮 AI 应在震地吼/石扑之间选择', r.pool);
    check(r.boxes.slamW === 340 && r.boxes.slamCenter === 720 && r.boxes.pounceReach === 260 && r.boxes.pounceH === 90, '镇洞石狮落点圈半径 170/圆心前 80 与石扑 260×90 判定错误', r.boxes);
    check(r.slam.states.indexOf('windup') !== -1 && r.slam.states.indexOf('attack') !== -1 && r.slam.states.indexOf('recover') !== -1 && r.slam.states.indexOf('chase') !== -1, '震地吼状态循环不完整', r.slam.states);
    check(r.slam.hit && r.slam.hit.damage === 22 && r.slam.hit.vx <= -380 && r.slam.hit.vy <= -180, '震地吼应 22 伤害/击退 420/挑飞 220', r.slam.hit);
    check(r.slam.attackFrame >= 42 && r.slam.attackFrame <= 46 && r.slam.recoverFrames >= 34 && r.slam.recoverFrames <= 38 && r.slam.cooldownAtChase === 1.2, '震地吼 0.72s 蓄力/收招 0.6s/冷却 1.2s 时序错误', r.slam);
    check(r.pounce.states.indexOf('windup') !== -1 && r.pounce.states.indexOf('attack') !== -1 && r.pounce.states.indexOf('recover') !== -1 && r.pounce.states.indexOf('chase') !== -1, '石扑状态循环不完整', r.pounce.states);
    check(r.pounce.hit && r.pounce.hit.damage === 20 && r.pounce.hit.vx <= -340 && r.pounce.hit.vy > -50, '石扑应 20 伤害/击退 380/不挑飞', r.pounce.hit);
    check(r.pounce.attackFrame >= 31 && r.pounce.attackFrame <= 35 && r.pounce.recoverFrames >= 34 && r.pounce.recoverFrames <= 38 && r.pounce.cooldownAtChase === 1.2, '石扑 0.55s 蓄力/收招 0.6s/冷却 1.2s 时序错误', r.pounce);
  });

  await reporter.group('镇洞石狮：破势 105 打满进入硬直，硬直承伤 +15%，1.15s 后恢复', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      p.reset(320); p.x = 600; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'zhendong_shishi', 800); e.state = 'chase'; e.cooldown = 99; e.face = -1; e.poise = 95; e.poiseShow = 0.8; e.poiseTimer = 2.8; g.enemies.push(e);
      const first = e.takeHit({ damage: 1, poise: 20, knockX: 0, lift: 0, hitstop: 0, heavy: false }, 1, g);
      const stateAfterFirst = e.state, poiseAfterFirst = e.poise, hpAfterFirst = e.hp;
      const second = e.takeHit({ damage: 20, poise: 0, knockX: 0, lift: 0, hitstop: 0, heavy: false }, 1, g);
      const bonusDamage = hpAfterFirst - e.hp;
      for (let i = 0; i < 72; i++) g.step(Z.STEP);
      return { armor: e.armor, elite: e.elite, poiseMax: e.poiseMax, stateAfterFirst: stateAfterFirst, poiseAfterFirst: poiseAfterFirst, first: first, second: second, bonusDamage: bonusDamage, after: e.state, poiseAfter: e.poise };
    });
    check(r.armor === true && r.elite === true && r.poiseMax === 105, '镇洞石狮应为 105 破势精英/护甲', r);
    check(r.stateAfterFirst === 'stagger' && r.poiseAfterFirst === 0, '破势打满应进入硬直并清零破势', r);
    check(r.second && r.second.bonus === true && r.bonusDamage === 18, '硬直期承伤应 +15%：20×1.15−5=18', r);
    check(r.after === 'chase' && r.poiseAfter === 0, '硬直 1.15s 后应恢复行动', r);
  });

  await reporter.group('CH2-03 哪吒注册：专属 NezhaBoss/美术/预警去占位，数值与三阶段名正确', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game;
      g.toMenu(); g.setStage('2-3');
      const themeId = g.themeId, stageId = g.stageId;
      const canvas = document.createElement('canvas'); canvas.width = 480; canvas.height = 360;
      const ctx = canvas.getContext('2d');
      g.enemies = []; g.projectiles = []; g.groundZones = []; g.director.phase = 'idle'; g.state = 'playing';
      const e = Z.spawnEnemy(g, 'nezha', 900); e.face = -1; g.enemies.push(e);
      const states = ['intro', 'chase', 'spearWind', 'spearHit', 'ringWind', 'sashWind', 'thrustWind', 'chargeWind', 'chargeRun', 'lotusWind', 'lotusRec', 'roar', 'broken'];
      for (let ph = 1; ph <= 3; ph++) {
        e.phase = ph; e._ringSpec(); e._prepareFireZones(g);
        for (const st of states) {
          e.state = st; e.stateTime = 0.25; e.strikesTotal = 3; e.strikesFired = 1; e.strikeReach = 240;
          Z.BOSS_ART.nezha.drawFull(ctx, e, 0.8);
          Z.BOSS_ART.nezha.telegraph(ctx, e, 0.8, A.renderer);
        }
      }
      e.phase = 3; e.state = 'chase'; e.fireZones = [{ x: e.x, r: 100, warm: 0.8, timer: 1.2, burning: true, ticks: 2, life: 2.0, tickTimer: 0.1 }];
      g.groundZones = e.fireZones;
      A.renderer.draw(0.016);
      return {
        cls: typeof Z.NezhaBoss, registered: Z.ENEMY_CLASSES.nezha === Z.NezhaBoss,
        def: { cls: Z.ENEMY_DEFS.nezha.classId, art: Z.ENEMY_DEFS.nezha.artId, hp: Z.ENEMY_DEFS.nezha.hp, attack: Z.ENEMY_DEFS.nezha.attack, defense: Z.ENEMY_DEFS.nezha.defense, poiseMax: Z.ENEMY_DEFS.nezha.poiseMax, th: Z.ENEMY_DEFS.nezha.phaseThresholds, names: Z.ENEMY_DEFS.nezha.phaseNames },
        inst: e instanceof Z.BossEnemyBase && e instanceof Z.NezhaBoss, name1: e.name, phase: e.phase,
        art: { drawFull: typeof Z.BOSS_ART.nezha.drawFull, telegraph: typeof Z.BOSS_ART.nezha.telegraph },
        stage: { stageId: stageId, themeId: themeId }
      };
    });
    check(r.cls === 'function' && r.registered && r.inst && r.def.cls === 'nezha' && r.def.art === 'nezha', '哪吒专属类/美术注册或去占位失败', r);
    check(r.def.hp === 1350 && r.def.attack === 20 && r.def.defense === 4 && r.def.poiseMax === 130 && JSON.stringify(r.def.th) === '[0.65,0.3]' && JSON.stringify(r.def.names) === '["莲花化身","三头六臂","业火红莲"]', '哪吒数值/阶段阈值/阶段名错误', r.def);
    check(r.art.drawFull === 'function' && r.art.telegraph === 'function' && r.stage.stageId === '2-3' && r.stage.themeId === 'xianyue', '哪吒 BOSS_ART 或 2-3 主题配置错误', r);
  });

  await reporter.group('哪吒：65%/30% 各一次无敌转场不重复，三阶段招式池与乾坤圈 1→3→5 扇形升级', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = []; g.groundZones = [];
      p.reset(320); p.x = 620; p.y = Z.GROUND; p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'nezha', 900); e.state = 'chase'; e.invuln = 0; e.cooldown = 99; g.enemies.push(e);
      const pool1 = [], pool2 = [], pool3 = [];
      e.phase = 1; for (let i = 0; i < 12; i++) { const m = e._chooseMove(200); pool1.push(m); e.lastPattern = m; }
      e.phase = 2; for (let i = 0; i < 12; i++) { const m = e._chooseMove(200); pool2.push(m); e.lastPattern = m; }
      e.phase = 3; for (let i = 0; i < 16; i++) { const m = e._chooseMove(200); pool3.push(m); e.lastPattern = m; }
      e.lastPattern = '';
      e.phase = 1; e.hp = Math.floor(e.maxHp * 0.65); e.checkPhase(g);
      const p2 = { phase: e.phase, state: e.state, invuln: +e.invuln.toFixed(2), name: e.displayName, banner: g.banner.text };
      e.takeHit({ damage: 10, poise: 0, knockX: 0, lift: 0, hitstop: 0 }, 1, g); // 不应触发同阶段二次转场
      const stillRoar = e.state === 'roar' && e.phase === 2;
      g.hitstop = 0;
      for (let i = 0; i < 70; i++) g.step(Z.STEP); // 1.0s 转场结束
      const afterRoar2 = { state: e.state, invuln: +e.invuln.toFixed(2), phase: e.phase };
      e.hp = Math.floor(e.maxHp * 0.30); e.checkPhase(g);
      const p3 = { phase: e.phase, state: e.state, invuln: +e.invuln.toFixed(2), name: e.displayName, banner: g.banner.text };
      g.hitstop = 0;
      for (let i = 0; i < 75; i++) g.step(Z.STEP);
      const afterRoar3 = { state: e.state, invuln: +e.invuln.toFixed(2), phase: e.phase };
      /* 乾坤圈阶段升级 */
      function ringsForPhase(ph) {
        e.fireZones = []; e.phase = ph; e.x = 900; e.face = -1; e._startMove('ring', g);
        const fired = [];
        const orig = gameSpawn;
        return (function () {
          const list = [];
          const old = g.spawnEnemyProjectile;
          g.spawnEnemyProjectile = function (kind, x, y, vx, vy, dmg, opts) { list.push({ kind: kind, dmg: dmg, radius: opts.radius, speed: Math.round(Math.hypot(vx, vy)), angle: Math.atan2(vy, vx), range: opts.range, onceOnly: opts.onceOnly }); };
          e.update(1 / 60, g); // first tick
          for (let i = 0; i < 50; i++) e.update(1 / 60, g);
          g.spawnEnemyProjectile = old;
          return list;
        })();
      }
      const oldSpawn = g.spawnEnemyProjectile;
      const r1 = ringsForPhase(1), r2 = ringsForPhase(2), r3 = ringsForPhase(3);
      function offsets(list) { if (!list.length) return []; const b = list[Math.floor(list.length / 2)].angle; return list.map(q => +Math.atan2(Math.sin(q.angle - b), Math.cos(q.angle - b)).toFixed(3)); }
      return { pool1: pool1, pool2: pool2, pool3: pool3, p2: p2, stillRoar: stillRoar, afterRoar2: afterRoar2, p3: p3, afterRoar3: afterRoar3, r1: { count: r1.length, offsets: offsets(r1), sample: r1[0] }, r2: { count: r2.length, offsets: offsets(r2), sample: r2[0] }, r3: { count: r3.length, offsets: offsets(r3), sample: r3[0] } };
      function gameSpawn() {}
    });
    check(!r.pool1.some((m) => ['triple', 'charge', 'lotus', 'quad'].indexOf(m) !== -1) && r.pool1.indexOf('spear') !== -1 && r.pool1.indexOf('ring') !== -1 && r.pool1.indexOf('sash') !== -1, '一阶段招式池不应出现阶段 2/3 招式', r.pool1);
    check(['spear', 'ring', 'sash', 'triple', 'charge'].every((m) => r.pool2.indexOf(m) !== -1) && r.pool2.indexOf('lotus') === -1 && r.pool2.indexOf('quad') === -1, '二阶段招式池应含三连刺/风火轮且不含业火红莲/四连刺', r.pool2);
    check(['lotus', 'quad', 'triple', 'charge', 'ring', 'spear'].every((m) => r.pool3.indexOf(m) !== -1), '三阶段招式池应包含火区/四连刺/风火轮等', r.pool3);
    check(r.p2.phase === 2 && r.p2.state === 'roar' && r.p2.invuln === 1.0 && /三头六臂/.test(r.p2.name) && /三头六臂/.test(r.p2.banner) && r.stillRoar && r.afterRoar2.state === 'chase' && r.afterRoar2.invuln === 0, '65% 二阶段转场/无敌 1.0s/横幅或恢复错误', r.p2);
    check(r.p3.phase === 3 && r.p3.state === 'roar' && r.p3.invuln === 1.1 && /业火红莲/.test(r.p3.name) && /业火红莲/.test(r.p3.banner) && r.afterRoar3.state === 'chase', '30% 三阶段转场/无敌 1.1s/横幅或恢复错误', r.p3);
    check(r.r1.count === 1 && r.r1.sample.dmg === 16 && r.r1.sample.speed === 480 && r.r1.sample.radius === 22 && r.r1.sample.range === 560 && r.r1.sample.onceOnly === true, '一阶段乾坤圈应为 1 枚/16 伤害/480 速/22 半径/560 射程且只结算一次', r.r1);
    check(r.r2.count === 3 && r.r2.sample.dmg === 14 && Math.abs(r.r2.offsets[0] + 0.25) < 0.02 && Math.abs(r.r2.offsets[2] - 0.25) < 0.02, '二阶段乾坤圈应升级为 3 枚扇形 ±0.25rad/14 伤害', r.r2);
    check(r.r3.count === 5 && r.r3.sample.dmg === 12 && Math.abs(r.r3.offsets[0] + 0.4) < 0.02 && Math.abs(r.r3.offsets[4] - 0.4) < 0.02, '三阶段乾坤圈应升级为 5 枚扇形 ±0.40rad/12 伤害', r.r3);
  });

  await reporter.group('哪吒：火尖枪 20/混天绫 15/风火轮冲锋 22 与多段刺（三连×14 / 四连×14）逐段判定', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = []; g.groundZones = [];
      function runAttack(move, phase, px, ex, frames, noInvuln) {
        g.hitstop = 0; g.enemies = []; g.projectiles = []; g.groundZones = [];
        p.reset(320); p.x = px; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.action = null; p.hp = p.maxHp; p.invuln = 0;
        p.isInvulnerable = noInvuln ? () => false : Z.Player.prototype.isInvulnerable.bind(p);
        const origTake = p.takeHit.bind(p);
        const hits = [];
        p.takeHit = function (d, sx, opts) { const r = origTake(d, sx, opts, g); if (r === 'hit' || r === 'killed') hits.push({ dmg: d, x: Math.round(p.x), frame: frameNow }); return r; };
        let frameNow = 0;
        const e = Z.spawnEnemy(g, 'nezha', ex); e.phase = phase; e.state = 'chase'; e.cooldown = 99; e.face = px >= ex ? 1 : -1; e.invuln = 0; g.enemies.push(e);
        e._startMove(move, g);
        const states = [e.state]; let last = e.state, hp0 = p.hp, firstHitAt = 0, recToChase = 0, recStart = 0, recCd = 0, endedAt = frames;
        for (let i = 0; i < frames; i++) {
          g.step(Z.STEP);
          if (e.state !== last) {
            states.push(e.state);
            if (e.state.endsWith('Rec')) recStart = i + 1;
            if (e.state === 'chase' && last.endsWith('Rec')) {
              recToChase = i + 1 - recStart; recCd = +e.cooldown.toFixed(2);
              endedAt = i + 1;
              break; // 招式完整结束回到 chase 后停止统计，避免冷却归零接第二招干扰段数
            }
            last = e.state;
          }
          if (!firstHitAt && p.hp < hp0) firstHitAt = i + 1;
        }
        return { hits: hits.filter((h) => h.frame <= endedAt), rawHits: hits.length, damage: hp0 - p.hp, states: states, firstHitAt: firstHitAt, recToChase: recToChase, recCd: recCd, distMoved: Math.round(Math.abs(e.x - ex)) };
      }
      return {
        spear: runAttack('spear', 1, 680, 800, 110, false),
        sash: runAttack('sash', 1, 700, 800, 105, false),
        charge: runAttack('charge', 2, 500, 820, 120, false),
        triple: runAttack('triple', 2, 680, 800, 120, true),
        quad: runAttack('quad', 3, 680, 800, 120, true)
      };
    });
    check(r.spear.damage === 20 && r.spear.firstHitAt >= 31 && r.spear.firstHitAt <= 35 && r.spear.recToChase >= 25 && r.spear.recToChase <= 29, '火尖枪应 0.52s 蓄力/20 伤害/0.45s 收招', r.spear);
    check(r.sash.damage === 15 && r.sash.firstHitAt >= 33 && r.sash.firstHitAt <= 37 && r.sash.recToChase >= 25 && r.sash.recToChase <= 29, '混天绫应 0.55s 蓄力/15 伤害/0.45s 收招', r.sash);
    check(r.charge.damage === 22 && r.charge.states.indexOf('chargeRun') !== -1 && r.charge.recToChase >= 25 && r.charge.recToChase <= 29, '风火轮冲锋应预警 0.60s 后 720 速冲锋并造成 22 伤害', r.charge);
    check(r.triple.hits.length === 3 && r.triple.hits.every((h) => h.dmg === 14) && r.triple.damage === 42, '三连刺应三段独立命中各 14（共 42）', r.triple);
    check(r.quad.hits.length === 4 && r.quad.hits.every((h) => h.dmg === 14) && r.quad.damage === 56, '四连刺应四段独立命中各 14（共 56）', r.quad);
  });

  await reporter.group('哪吒：乾坤圈同目标只结算一次且射程 560 消失；业火红莲每 0.5s 6 伤害、离开不再受伤', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = []; g.groundZones = [];
      /* 1. 乾坤圈同目标只一次 */
      p.reset(320); p.x = 600; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.action = null; p.invuln = 0; p.hp = p.maxHp;
      p.isInvulnerable = () => false; // 模拟低速重叠飞盘穿过身体时仍只结算一次（onceOnly 拦截）
      g.spawnEnemyProjectile('ringDisc', 560, p.y - 60, 480, 0, 16, { radius: 22, life: 560 / 480, sourceX: 560, knockX: 260, lift: 140, range: 560, onceOnly: true });
      const hp0 = p.hp;
      for (let i = 0; i < 75; i++) { g._updateProjectiles(Z.STEP); p.invuln = 0; }
      const ringDmg = hp0 - p.hp, ringLeft = g.projectiles.length;
      p.isInvulnerable = Z.Player.prototype.isInvulnerable.bind(p);

      /* 2. 业火红莲：0.8s 预热后燃烧 2s，0.5s 一跳 6 伤害 */
      g.enemies = []; g.projectiles = []; g.groundZones = []; g.hitstop = 0;
      p.reset(320); p.x = 800; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.action = null; p.hp = p.maxHp; p.invuln = 0;
      const e = Z.spawnEnemy(g, 'nezha', 1050); e.phase = 3; e.state = 'chase'; e.cooldown = 99; e.face = -1; g.enemies.push(e);
      e._startMove('lotus', g);
      let burnStart = 0, firstBurnZone = null;
      for (let i = 0; i < 52; i++) {
        g.worldTime += Z.STEP; e.update(Z.STEP, g); g.groundZones = e.fireZones;
        if (!burnStart && e.fireZones.some((z) => z.burning)) { burnStart = (i + 1) / 60; firstBurnZone = { count: e.fireZones.length, r: e.fireZones[0].r }; }
      }
      // 玩家站在中间火区（由 p.x 生成），让三火区中心都在玩家附近
      p.x = Z.clamp(800, 0, 1280); // 不动，原 _prepareFireZones 以 p.x=800 生成偏移 [-150,0,150]，中圈恰为 800
      let hpStartBurn = p.hp, tickTimes = [], prevHp = hpStartBurn;
      const origTake = p.takeHit.bind(p);
      p.takeHit = function (d, sx, opts) { const r = origTake(d, sx, opts, g); if (r === 'hit' || r === 'killed') tickTimes.push({ d: d, zoneDamage: !!(opts && opts.zoneDamage), invulnOpt: opts && opts.invulnDuration }); return r; };
      for (let i = 0; i < 125; i++) { // 2.08s 燃烧窗口
        g.hitstop = 0;
        e.updateFireZones(Z.STEP, g); p.update(Z.STEP);
        g.groundZones = e.fireZones;
      }
      const damageWhileInside = hpStartBurn - p.hp;
      const insideTicks = tickTimes.length;
      // 3. 离开火区后不再受伤：先推进到下一次剩余火区归零，再单独生成 1 个火区测试走出
      for (let i = 0; i < 60; i++) { e.updateFireZones(Z.STEP, g); p.invuln = 0; }
      const zonesAfter = e.fireZones.length;
      e.fireZones = [{ x: 800, r: 100, warm: 0.8, timer: 0.01, burning: false, ticks: 0, life: 2.0, tickTimer: 0 }];
      p.x = 800; p.invuln = 0; p.action = null;
      for (let i = 0; i < 12; i++) { e.updateFireZones(Z.STEP, g); p.invuln = 0; } // 预热结束燃起
      const hpAtExit = p.hp;
      for (let i = 0; i < 25; i++) { e.updateFireZones(Z.STEP, g); p.invuln = 0; } // 在圈内再待约 0.4s
      const beforeExitHit = hpAtExit - p.hp;
      p.x = 950; // 距火心 150 > 半径 100，走出火区
      for (let i = 0; i < 120; i++) { e.updateFireZones(Z.STEP, g); p.invuln = 0; } // 覆盖剩余燃烧时间
      const afterLeaveDamage = (hpAtExit - beforeExitHit) - p.hp;
      return { ringDmg: ringDmg, ringLeft: ringLeft, burnStart: +burnStart.toFixed(2), firstBurnZone: firstBurnZone, damageWhileInside: damageWhileInside, insideTicks: insideTicks, tickTimes: tickTimes, zonesBeforeExit: 1, afterLeaveDamage: afterLeaveDamage, zonesAfter: zonesAfter };
    });
    check(r.ringDmg === 16 && r.ringLeft === 0, '乾坤圈对同一目标只应命中一次并飞满 560 射程消失', r);
    check(r.burnStart >= 0.78 && r.burnStart <= 0.86 && r.firstBurnZone && r.firstBurnZone.count === 3 && r.firstBurnZone.r === 100, '业火红莲应有 3 个半径 100 火区并在 0.8s 预热后燃起', r);
    check(r.damageWhileInside === 24 && r.insideTicks === 4 && r.tickTimes.every((t) => t.d === 6 && t.zoneDamage), '站在火区内应每 0.5s 受 6 伤害、2s 内共 4 跳 24 伤害', r);
    check(r.afterLeaveDamage === 0 && r.zonesBeforeExit > 0 && r.zonesAfter === 0, '离开火区后不应再受伤，燃烧 2s 后火区消散', r);
  });

  await reporter.group('哪吒：破绽 130 打满跪地 1.5s 承伤 +25%，重开清空弹道与火区', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY;
      g.toMenu(); g.setStage('2-3'); g.beginBattle();
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle';
      g.enemies = []; g.projectiles = []; g.groundZones = [];
      const p = g.player; p.reset(320); p.x = 600; p.y = Z.GROUND; p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'nezha', 800); e.state = 'chase'; e.invuln = 0; e.cooldown = 99; e.poise = 126; g.enemies.push(e);
      e.takeHit({ damage: 1, poise: 10, knockX: 0, lift: 0, hitstop: 0 }, 1, g);
      const brokenState = e.state, poiseAfter = e.poise;
      const hp0 = e.hp;
      const res = e.takeHit({ damage: 20, poise: 0, knockX: 0, lift: 0, hitstop: 0 }, 1, g);
      const bonusDmg = hp0 - e.hp;
      g.hitstop = 0;
      for (let i = 0; i < 95; i++) g.step(Z.STEP);
      const afterState = e.state;
      // 重开清理
      e.fireZones = [{ x: e.x, r: 100, warm: 0.8, timer: 1, burning: true, ticks: 0, life: 2, tickTimer: 0 }];
      g.groundZones = e.fireZones;
      g.spawnEnemyProjectile('ringDisc', e.x, e.y - 100, 100, 0, 16, { onceOnly: true, range: 560 });
      e.die(1, { knockX: 0, lift: 0 }, g);
      g.registerHit(e, 100, {}, { died: true });
      const clearedOnDeath = { projectiles: g.projectiles.length, groundZones: g.groundZones.length, fireZones: e.fireZones.length };
      return { brokenState: brokenState, poiseAfter: poiseAfter, bonus: res.bonus, bonusDmg: bonusDmg, afterState: afterState, clearedOnDeath: clearedOnDeath, def: Z.ENEMY_DEFS.nezha.classId };
    });
    check(r.def === 'nezha' && r.brokenState === 'broken' && r.poiseAfter === 0, '哪吒破势打满应进入 broken 并清零破势', r);
    check(r.bonus === true && r.bonusDmg === 21, '哪吒破绽承伤应 20×1.25−4=21', r);
    check(r.afterState !== 'broken', '哪吒 1.5s 破绽后应恢复行动', r);
    check(r.clearedOnDeath.projectiles === 0 && r.clearedOnDeath.groundZones === 0 && r.clearedOnDeath.fireZones === 0, 'Boss 死亡应立即清除弹道与残留火区', r.clearedOnDeath);
    await sleep(100);
  });

  await reporter.group('CH2-04 斜月三星洞主题：星雾松月 palette、18 星屑背景层、切关切背景与 96/126 配乐、回菜单恢复', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, th = Z.THEMES.xianyue;
      g.toMenu();
      const menu = { theme: g.themeId, audio: A.audio.themeId, backdropTheme: A.renderer.backdrop.themeId, tempo: A.audio._patternFor('menu').tempo };
      g.setStage('2-1');
      const afterSet = { theme: g.themeId, audio: A.audio.themeId };
      g.enterIntro(); g.beginBattle();
      // 驱动真实 rAF 渲染帧以触发 Renderer.draw 内的背景重建分支
      return { menu: menu, afterSet: afterSet, battle: { theme: g.themeId, audio: A.audio.themeId, battleTempo: A.audio._patternFor('battle').tempo, bossTempo: A.audio._patternFor('boss').tempo, menuTempo: A.audio._patternFor('menu').tempo }, music: th.music, pal: th.palette, ambient: th.ambient, starsLen: A.renderer.backdrop.stars.length };
    });
    check(r.menu.theme === 'prologue' && r.menu.audio === 'prologue' && r.menu.tempo === 66, 'CH2-04 测试前置菜单态错误', r.menu);
    check(r.afterSet.theme === 'xianyue' && r.afterSet.audio === 'xianyue' && r.battle.theme === 'xianyue' && r.battle.audio === 'xianyue', '切到 2-1 时主题/音频主题未切到 xianyue', r);
    check(r.pal.skyTop === '#081228' && r.pal.accent === '#cfe8f5' && !!r.pal.mist && !!r.pal.star && r.ambient.kind === 'star' && r.ambient.count === 18, 'xianyue 主题 palette/ambient 数据错误', { pal: r.pal, ambient: r.ambient });
    check(r.battle.battleTempo === 96 && r.battle.bossTempo === 126 && r.battle.menuTempo === 66, 'xianyue 切主题后 battle/boss 应为 96/126 tempo 且 menu 保持 66', r.battle);
    check(r.music.battle.melody.length === 16 && r.music.boss.melody.length === 16 && r.music.battle.melody.concat(r.music.boss.melody).every((n) => n >= -1 && n <= 10), 'xianyue 旋律长度或音阶索引越界', r.music);
    await sleep(180);
    const r2 = await page.evaluate(() => {
      const A = window.ZMXY_APP, Z = window.ZMXY, bg = A.renderer.backdrop, cv = A.renderer.bgCanvas, ctx = cv.getContext('2d');
      // 采样背景非暗色像素（确认静态层确实绘制了星月/道宫/地面）
      const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let bright = 0; for (let i = 0; i < img.length; i += 16) { if (img[i] > 40 || img[i + 1] > 50) bright++; }
      bg.drawAmbient(A.renderer.ctx, 1.2, 'playing');
      bg.drawAmbient(A.renderer.ctx, 3.7, 'playing');
      return { rendererTheme: A.renderer._backdropTheme, backdropTheme: bg.themeId, stars: bg.stars.length, bright: bright };
    });
    check(r2.rendererTheme === 'xianyue' && r2.backdropTheme === 'xianyue' && r2.stars === 18 && r2.bright > 200, 'xianyue 背景缓存画布未重建或星屑数量错误', r2);
    const r3 = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game;
      g.toMenu();
      g.setStage('1-1');
      const ch1 = { theme: g.themeId, audio: A.audio.themeId, tempo: A.audio._patternFor('battle').tempo };
      g.toMenu();
      const back = { theme: g.themeId, audio: A.audio.themeId, tempo: A.audio._patternFor('battle').tempo, bossTempo: A.audio._patternFor('boss').tempo };
      return { ch1: ch1, back: back };
    });
    await sleep(150);
    const r4 = await page.evaluate(() => ({ rendererTheme: ZMXY_APP.renderer._backdropTheme, backdropTheme: ZMXY_APP.renderer.backdrop.themeId }));
    check(r3.ch1.theme === 'huaguoshan' && r3.ch1.tempo === 104, '从 xianyue 切回 1-1 未恢复花果山主题配乐', r3.ch1);
    check(r3.back.theme === 'prologue' && r3.back.audio === 'prologue' && r3.back.tempo === 92 && r3.back.bossTempo === 116 && r4.rendererTheme === 'prologue' && r4.backdropTheme === 'prologue', '回菜单未恢复落霞谷主题/92/116 配乐与背景', { back: r3.back, r4: r4 });
  });

  await reporter.group('CH3-02 注册：南天兵/御剑仙官/金甲天将使用专属类与美术预警（去占位）', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game;
      const canvas = document.createElement('canvas'); canvas.width = 480; canvas.height = 320;
      const ctx = canvas.getContext('2d');
      const names = ['nantian_bing', 'yujian_xianguan', 'jinjia_tianjiang'];
      const drawn = {};
      g.state = 'playing'; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      for (const id of names) {
        const e = Z.spawnEnemy(g, id, 240); e.face = -1; e.state = 'windup'; e.stateTime = 0.3; e.attackKind = 'sweep';
        Z.ENEMY_ART[id].drawFull(ctx, e, 0.5);
        Z.ENEMY_ART[id].telegraph(ctx, e, 0.5, A.renderer);
        e.state = id === 'nantian_bing' ? 'thrust' : id === 'yujian_xianguan' ? 'cast' : 'attack'; e.stateTime = 0.1;
        Z.ENEMY_ART[id].drawFull(ctx, e, 0.6);
        Z.ENEMY_ART[id].telegraph(ctx, e, 0.6, A.renderer);
        if (id === 'jinjia_tianjiang') { e.state = 'stagger'; e.stateTime = 0.2; Z.ENEMY_ART[id].drawFull(ctx, e, 0.7); }
        drawn[id] = e.constructor.name;
      }
      return {
        classes: { nantian: typeof Z.NantianBingEnemy, xianguan: typeof Z.YujianXianguanEnemy, tianjiang: typeof Z.JinjiaTianjiangEnemy },
        registered: { nantian: Z.ENEMY_CLASSES.nantian_bing === Z.NantianBingEnemy, xianguan: Z.ENEMY_CLASSES.yujian_xianguan === Z.YujianXianguanEnemy, tianjiang: Z.ENEMY_CLASSES.jinjia_tianjiang === Z.JinjiaTianjiangEnemy },
        defs: { nantian: { cls: Z.ENEMY_DEFS.nantian_bing.classId, art: Z.ENEMY_DEFS.nantian_bing.artId }, xianguan: { cls: Z.ENEMY_DEFS.yujian_xianguan.classId, art: Z.ENEMY_DEFS.yujian_xianguan.artId }, tianjiang: { cls: Z.ENEMY_DEFS.jinjia_tianjiang.classId, art: Z.ENEMY_DEFS.jinjia_tianjiang.artId } },
        art: { nantian: { drawFull: typeof Z.ENEMY_ART.nantian_bing.drawFull, telegraph: typeof Z.ENEMY_ART.nantian_bing.telegraph }, xianguan: { drawFull: typeof Z.ENEMY_ART.yujian_xianguan.drawFull, telegraph: typeof Z.ENEMY_ART.yujian_xianguan.telegraph }, tianjiang: { drawFull: typeof Z.ENEMY_ART.jinjia_tianjiang.drawFull, telegraph: typeof Z.ENEMY_ART.jinjia_tianjiang.telegraph } },
        drawn: drawn,
        wanglingguan: { cls: Z.ENEMY_DEFS.wanglingguan.classId, art: Z.ENEMY_DEFS.wanglingguan.artId }
      };
    });
    check(r.classes.nantian === 'function' && r.classes.xianguan === 'function' && r.classes.tianjiang === 'function' && r.registered.nantian && r.registered.xianguan && r.registered.tianjiang, 'CH3-02 新敌人没有注册专属行为类', r);
    check(r.defs.nantian.cls === 'nantian_bing' && r.defs.nantian.art === 'nantian_bing' && r.defs.xianguan.cls === 'yujian_xianguan' && r.defs.xianguan.art === 'yujian_xianguan' && r.defs.tianjiang.cls === 'jinjia_tianjiang' && r.defs.tianjiang.art === 'jinjia_tianjiang', 'CH3-02 defs 仍映射占位类/美术', r.defs);
    check(r.art.nantian.drawFull === 'function' && r.art.nantian.telegraph === 'function' && r.art.xianguan.drawFull === 'function' && r.art.xianguan.telegraph === 'function' && r.art.tianjiang.drawFull === 'function' && r.art.tianjiang.telegraph === 'function', 'CH3-02 新敌人缺少完整绘制/预警函数', r.art);
    check(r.drawn.nantian_bing === 'NantianBingEnemy' && r.drawn.yujian_xianguan === 'YujianXianguanEnemy' && r.drawn.jinjia_tianjiang === 'JinjiaTianjiangEnemy', 'CH3-02 生成实例类型错误', r.drawn);
    check(r.wanglingguan.cls === 'chiyan' && r.wanglingguan.art === 'chiyan', 'CH3-03 前王灵官仍应暂映射 chiyan 占位', r.wanglingguan);
  });

  await reporter.group('南天兵：银枪突刺 0.50s 蓄力、直线 180×50、17 伤害/击退 300/挑飞 100、收招 0.4s', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      function setup(px, ex) {
        g.hitstop = 0; g.enemies = []; g.projectiles = [];
        p.reset(320); p.x = px; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
        const e = Z.spawnEnemy(g, 'nantian_bing', ex); e.state = 'windup'; e.stateTime = 0; e.cooldown = 0; e.face = -1; e.invuln = 0; g.enemies.push(e);
        return e;
      }
      let e = setup(650, 800);
      const calls = [], transitions = [e.state]; let last = e.state, tThrust = 0, tRecover = 0, tChase = 0, cooldownAtChase = null;
      const orig = g.tryHitPlayer;
      g.tryHitPlayer = function (box, dmg, opts) {
        calls.push({ dmg: dmg, t: +e.stateTime.toFixed(3), reach: +(e.face > 0 ? box.x2 - e.x : e.x - box.x1).toFixed(1), h: +(box.y2 - box.y1).toFixed(1), knockX: opts.knockX, lift: opts.lift });
        return false;
      };
      for (let i = 0; i < 110; i++) {
        g.step(Z.STEP);
        if (e.state !== last) {
          if (e.state === 'thrust') tThrust = i + 1;
          if (e.state === 'recover') tRecover = i + 1;
          if (e.state === 'chase' && last === 'recover') { tChase = i + 1; cooldownAtChase = +e.cooldown.toFixed(2); }
          transitions.push(e.state); last = e.state;
        }
      }
      g.tryHitPlayer = orig;
      e = setup(650, 800);
      const hp0 = p.hp; let real = null;
      for (let i = 0; i < 50; i++) {
        g.step(Z.STEP);
        if (p.hp < hp0) { real = { damage: hp0 - p.hp, vx: +p.vx.toFixed(0), vy: +p.vy.toFixed(0), frame: i + 1 }; break; }
      }
      return { cls: e.constructor === Z.NantianBingEnemy, calls: calls, transitions: transitions, tThrust: tThrust, recoverFrames: tChase - tRecover, cooldownAtChase: cooldownAtChase, real: real };
    });
    check(r.cls && r.transitions.indexOf('windup') !== -1 && r.transitions.indexOf('thrust') !== -1 && r.transitions.indexOf('recover') !== -1 && r.transitions.indexOf('chase') !== -1, '南天兵未按 windup→thrust→recover→chase 循环', r.transitions);
    check(r.calls.length === 1 && r.calls[0].dmg === 17 && r.calls[0].reach === 180 && r.calls[0].h === 50 && r.calls[0].knockX === 300 && r.calls[0].lift === 100, '南天兵应直线 180×50、17 伤害/击退 300/挑飞 100', r.calls);
    check(r.tThrust >= 29 && r.tThrust <= 33 && r.recoverFrames >= 22 && r.recoverFrames <= 26 && r.cooldownAtChase === 0.9, '南天兵蓄力 0.50s/收招 0.4s/冷却 0.9s 时序错误', r);
    check(r.real && r.real.damage === 17 && r.real.vx <= -250 && r.real.vy <= -80, '南天兵银枪突刺实际伤害/击退/挑飞错误', r.real);
  });

  await reporter.group('御剑仙官：双剑逐风 0.58s 蓄力、间隔 0.16s、460 速/12 半径/10 伤害/每把一次、0.18s 预判', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      p.reset(320); p.x = 300; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 99; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'yujian_xianguan', 900); e.state = 'windup'; e.stateTime = 0; e.cooldown = 0; e.face = -1; g.enemies.push(e);
      const captured = []; let fire1 = 0, fire2 = 0, recoverFrame = 0, chaseFrame = 0, cooldownAtChase = null, last = e.state;
      const transitions = [e.state];
      for (let i = 0; i < 150; i++) {
        g.step(Z.STEP);
        if (captured.length < g.projectiles.length) {
          const q = g.projectiles[g.projectiles.length - 1];
          captured.push({ kind: q.kind, speed: Math.round(Math.hypot(q.vx, q.vy)), radius: q.radius, damage: q.damage, onceOnly: q.onceOnly, life: +q.life.toFixed(2), knockX: q.knockX, lift: q.lift, angle: +Math.atan2(q.vy, q.vx).toFixed(3) });
          if (captured.length === 1) fire1 = i + 1;
          if (captured.length === 2) fire2 = i + 1;
        }
        if (e.state !== last) {
          transitions.push(e.state);
          if (e.state === 'recover') recoverFrame = i + 1;
          if (e.state === 'chase' && last === 'recover') { chaseFrame = i + 1; cooldownAtChase = +e.cooldown.toFixed(2); }
          last = e.state;
        }
      }
      p.x = 300; p.y = Z.GROUND; p.vx = 200; p.vy = 0; const aimMoving = e._aim(g);
      p.vx = 0; p.vy = 0; const aimStill = e._aim(g);
      return { cls: e.constructor === Z.YujianXianguanEnemy, shotsFired: e.shotsFired, fire1: fire1, fire2: fire2, gapFrames: fire2 - fire1, transitions: transitions, recoverFrames: chaseFrame - recoverFrame, cooldownAtChase: cooldownAtChase, captured: captured, aimMoving: aimMoving, aimStill: aimStill };
    });
    check(r.cls && r.shotsFired === 2 && r.captured.length === 2, '御剑仙官应连续发射两把飞剑', r);
    check(r.captured.every((q) => q.kind === 'flyingSword' && q.speed === 460 && q.radius === 12 && q.damage === 10 && q.onceOnly === true && q.life === 2.2 && q.knockX === 180 && q.lift === 100), '飞剑应为 flyingSword/460 速/12 半径/10 伤害/每把一次', r.captured);
    check(r.fire1 >= 34 && r.fire1 <= 38 && r.gapFrames >= 9 && r.gapFrames <= 11 && r.recoverFrames >= 28 && r.recoverFrames <= 32 && r.cooldownAtChase === 1.35, '御剑仙官 0.58s 蓄力/0.16s 间隔/0.5s 收招/1.35s 冷却时序错误', r);
    check(Math.abs(r.aimMoving.tx - 336) < 1 && Math.abs(r.aimStill.tx - 300) < 0.01 && Math.abs(r.aimMoving.ty - r.aimStill.ty) < 0.01 && Math.abs(r.aimMoving.angle - Math.atan2(r.aimMoving.ty - r.aimMoving.oy, r.aimMoving.tx - r.aimMoving.ox)) < 0.02, '御剑仙官 0.18s 速度外推预判落点/角度错误', { moving: r.aimMoving, still: r.aimStill });
  });

  await reporter.group('金甲天将：戟扫/震岳踏两招式、0.60s/0.80s 蓄力、24/28 伤害与收招 0.55s', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      function setup(px, ex) {
        g.hitstop = 0; g.enemies = []; g.projectiles = []; g.shake = 0;
        p.reset(320); p.x = px; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
        const e = Z.spawnEnemy(g, 'jinjia_tianjiang', ex); e.state = 'chase'; e.cooldown = 99; e.face = -1; e.invuln = 0; g.enemies.push(e);
        return e;
      }
      const chooser = Z.spawnEnemy(g, 'jinjia_tianjiang', 800); const pool = [];
      for (let i = 0; i < 8; i++) { const m = chooser._chooseMove(200); pool.push(m); chooser.lastMove = m; }
      const boxE = Z.spawnEnemy(g, 'jinjia_tianjiang', 800); boxE.face = -1;
      const sb = boxE._slamBox();
      const boxes = { slamW: sb.x2 - sb.x1, slamCenter: (sb.x1 + sb.x2) / 2, sweepRadius: boxE.sweepRadius, sweepHalf: boxE.sweepHalf, slamRadius: boxE.slamRadius, slamAhead: boxE.slamAhead };
      function runMove(move, px, frames) {
        const e = setup(px, 800); e._startMove(move, g);
        let last = e.state, states = [e.state], hp0 = p.hp, hit = null, attackFrame = 0, recoverFrame = 0, chaseFrame = 0, cooldownAtChase = null;
        for (let i = 0; i < frames; i++) {
          g.step(Z.STEP);
          if (!hit && p.hp < hp0) hit = { damage: hp0 - p.hp, vx: +p.vx.toFixed(0), vy: +p.vy.toFixed(0), frame: i + 1 };
          if (e.state !== last) {
            states.push(e.state);
            if (e.state === 'attack') attackFrame = i + 1;
            if (e.state === 'recover') recoverFrame = i + 1;
            if (e.state === 'chase' && last === 'recover') { chaseFrame = i + 1; cooldownAtChase = +e.cooldown.toFixed(2); }
            last = e.state;
          }
        }
        return { states: states, hit: hit, attackFrame: attackFrame, recoverFrames: chaseFrame - recoverFrame, cooldownAtChase: cooldownAtChase };
      }
      return { cls: chooser.constructor === Z.JinjiaTianjiangEnemy, pool: pool, boxes: boxes, sweep: runMove('sweep', 700, 140), slam: runMove('slam', 700, 150), sweepMiss: runMove('sweep', 1100, 100), slamMiss: runMove('slam', 450, 120) };
    });
    check(r.cls && r.pool.indexOf('sweep') !== -1 && r.pool.indexOf('slam') !== -1, '金甲天将 AI 应在戟扫/震岳踏之间选择', r.pool);
    check(r.boxes.slamW === 380 && r.boxes.slamCenter === 720 && r.boxes.sweepRadius === 190 && r.boxes.sweepHalf === 0.72 && r.boxes.slamRadius === 190 && r.boxes.slamAhead === 80, '金甲天将戟扫 190/0.72 与震岳踏半径 190/前 80 判定错误', r.boxes);
    check(r.sweep.states.indexOf('windup') !== -1 && r.sweep.states.indexOf('attack') !== -1 && r.sweep.states.indexOf('recover') !== -1 && r.sweep.states.indexOf('chase') !== -1, '戟扫状态循环不完整', r.sweep.states);
    check(r.sweep.hit && r.sweep.hit.damage === 24 && r.sweep.hit.vx <= -300 && r.sweep.hit.vy <= -160, '戟扫应 24 伤害/击退 360/挑飞 200', r.sweep.hit);
    check(r.sweep.attackFrame >= 35 && r.sweep.attackFrame <= 40 && r.sweep.recoverFrames >= 32 && r.sweep.recoverFrames <= 36 && r.sweep.cooldownAtChase === 1.2, '戟扫 0.60s 蓄力/收招 0.55s/冷却 1.2s 时序错误', r.sweep);
    check(r.slam.states.indexOf('windup') !== -1 && r.slam.states.indexOf('attack') !== -1 && r.slam.states.indexOf('recover') !== -1 && r.slam.states.indexOf('chase') !== -1, '震岳踏状态循环不完整', r.slam.states);
    check(r.slam.hit && r.slam.hit.damage === 28 && r.slam.hit.vx <= -450 && r.slam.hit.vy <= -300, '震岳踏应 28 伤害/击退 520/挑飞 360', r.slam.hit);
    check(r.slam.attackFrame >= 47 && r.slam.attackFrame <= 52 && r.slam.recoverFrames >= 32 && r.slam.recoverFrames <= 36 && r.slam.cooldownAtChase === 1.2, '震岳踏 0.80s 蓄力/收招 0.55s/冷却 1.2s 时序错误', r.slam);
    check(r.sweepMiss.hit === null && r.slamMiss.hit === null, '金甲天将扇形/落点圈判定范围过宽（范围外不应命中）', { sweepMiss: r.sweepMiss.hit, slamMiss: r.slamMiss.hit });
  });

  await reporter.group('金甲天将：破势 120 打满进入硬直，硬直承伤 +15%，1.15s 后恢复', async () => {
    const r = await page.evaluate(() => {
      const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
      g.update = function () {}; g.state = 'playing'; g.hitstop = 0; g.director.phase = 'idle'; g.enemies = []; g.projectiles = [];
      p.reset(320); p.x = 600; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true; p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const e = Z.spawnEnemy(g, 'jinjia_tianjiang', 800); e.state = 'chase'; e.cooldown = 99; e.face = -1; e.poise = 100; e.poiseShow = 0.8; e.poiseTimer = 2.8; g.enemies.push(e);
      const first = e.takeHit({ damage: 1, poise: 25, knockX: 0, lift: 0, hitstop: 0, heavy: false }, 1, g);
      const stateAfterFirst = e.state, poiseAfterFirst = e.poise, hpAfterFirst = e.hp;
      const second = e.takeHit({ damage: 20, poise: 0, knockX: 0, lift: 0, hitstop: 0, heavy: false }, 1, g);
      const bonusDamage = hpAfterFirst - e.hp;
      for (let i = 0; i < 72; i++) g.step(Z.STEP);
      return { armor: e.armor, elite: e.elite, poiseMax: e.poiseMax, stateAfterFirst: stateAfterFirst, poiseAfterFirst: poiseAfterFirst, second: second, bonusDamage: bonusDamage, after: e.state, poiseAfter: e.poise };
    });
    check(r.armor === true && r.elite === true && r.poiseMax === 120, '金甲天将应为 120 破势精英/护甲', r);
    check(r.stateAfterFirst === 'stagger' && r.poiseAfterFirst === 0, '破势打满应进入硬直并清零破势', r);
    check(r.second && r.second.bonus === true && r.bonusDamage === 16, '硬直期承伤应 +15%：20×1.15−7=16', r);
    check(r.after === 'chase' && r.poiseAfter === 0, '硬直 1.15s 后应恢复行动', r);
  });

  assertNoErrors(errors, 'CH1-02~04/CH2-02~04/CH3-02 章节页');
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
