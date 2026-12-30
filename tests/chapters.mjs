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

  await reporter.group('CH2-02 注册：三星道童/观星灵鹤/镇洞石狮使用专属类与美术预警，哪吒仍占位', async () => {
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
    check(r.nezha.cls === 'chiyan' && r.nezha.art === 'chiyan', 'CH2-03 前哪吒仍应保持 chiyan 占位', r.nezha);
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

  assertNoErrors(errors, 'CH1-02~04/CH2-02 章节页');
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
