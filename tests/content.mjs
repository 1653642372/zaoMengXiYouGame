/* DATA-01：内容注册表与 Z.validateContent() 骨架测试。
 * 当前 M2 只搬序章；合法夹具只用 xuanyuan + scout + prologue/0-1，
 * 不要求最终 3 英雄 / 6 章 / 15 关阵容（full:true 才要求）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, openGame, makeReporter, check, assertNoErrors, GAME_URL, ROOT, sleep } from './helpers.mjs';

const reporter = makeReporter();
let browser, page, errors;

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 1280, height: 720, deviceScaleFactor: 1 }, { clearStorage: true });
  page = opened.page; errors = opened.errors;

  await page.evaluate(() => {
    const Z = window.ZMXY;
    function attack(i) {
      return {
        name: '测试段' + i, duration: .3, cancelAt: .22, hitStart: .07, hitEnd: .15,
        damage: 10 + i, poise: 0, reach: 100, back: 10, height: 80,
        knockX: 80, lift: 0, hitstop: .035, heavy: false, lunge: 0, slash: 'test'
      };
    }
    function hero(over) {
      const h = {
        id: 'xuanyuan', name: '玄猿', title: '巡山行者', role: '均衡 · 火系棍法', difficulty: 2,
        stats: { maxHp: 240, maxMp: 100, mpStart: 64, mpRegen: 2.4, speed: 310, jumpVel: -930 },
        attacks: [attack(0), attack(1), attack(2), attack(3)],
        skill: Object.assign(attack(9), { name: '流火棍', cost: 28, cooldown: 5 }),
        dodge: { name: '踏云步', duration: .36, invulnEnd: .22, cooldown: .75, speed: 780 },
        passive: { id: 'none', name: '无额外被动', text: '沿用共通的完美闪避回灵' }
      };
      return Object.assign(h, over || {});
    }
    function enemyDef(over) {
      const d = {
        id: 'scout', name: '赤尾妖卒', hp: 45, attack: 8, defense: 1, speed: 150, w: 40, h: 80,
        poiseMax: 0, armor: false, elite: false, boss: false, dropChance: .3,
        idleMin: .3, idleMax: .6, removalTime: 1.1, deathDuration: .9,
        classId: 'scout', artId: 'scout'
      };
      return Object.assign(d, over || {});
    }
    function theme(over) {
      const t = {
        id: 'prologue', chapterId: 'prologue',
        palette: { skyTop: '#111111', skyBottom: '#222222', ground: '#333333', accent: '#dd9955', ink: '#444444' },
        ambient: { kind: 'leaf', count: 4 }
      };
      return Object.assign(t, over || {});
    }
    function stage(over) {
      const waves = [0, 1, 2].map(function (i) {
        return { banner: { title: '第' + (i + 1) + '波', sub: '测试' }, enemies: [{ type: 'scout', x: 900 + i * 40 }] };
      });
      const st = {
        id: '0-1', chapterId: 'prologue', index: 1, name: '落霞谷', kind: 'trial', parTime: 160,
        intro: { poem: '测试', copy: '测试', objective: '清理三波' }, waves: waves
      };
      return Object.assign(st, over || {});
    }
    function chapter(over) {
      const ch = {
        id: 'prologue', order: 0, name: '落霞谷', subtitle: '序章', themeId: 'prologue',
        intro: { poem: '测试', copy: '测试' }, stages: [stage()]
      };
      return Object.assign(ch, over || {});
    }
    function registerMinimal() {
      Z.resetContent();
      Z.registerHero(hero());
      Z.registerEnemyType(enemyDef());
      Z.registerEnemyClass('scout', function Scout() {});
      Z.registerEnemyArt('scout', { draw: function () {} });
      Z.registerTheme(theme());
      Z.registerChapter(chapter());
    }
    window.__CF = { attack, hero, enemyDef, theme, stage, chapter, registerMinimal };
  });

  await reporter.group('注册表/校验器已加载：空内容默认校验 ok，只报覆盖度警告', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY;
      const report = Z.validateContent();
      return {
        apis: ['registerHero', 'registerEnemyType', 'registerEnemyClass', 'registerEnemyArt', 'registerBossArt',
          'registerChapter', 'registerTheme', 'registerHeroArt', 'registerHeroHooks', 'validateContent', 'resetContent']
          .every(function (k) { return typeof Z[k] === 'function'; }),
        keys: Object.keys(Z.CONTENT).sort(),
        report: report,
        counts: { heroes: Object.keys(Z.HEROES).length, chapters: Z.CHAPTERS.length, stages: Z.STAGES.length },
        target: { heroes: Z.CONTENT_TARGETS.heroes.length, chapters: Z.CONTENT_TARGETS.chapters.length, stages: Z.CONTENT_TARGETS.stages.length }
      };
    });
    check(r.apis, '注册表 API 不完整');
    check(['heroes', 'chapters', 'enemyDefs', 'themes', 'enemyClasses', 'enemyArt', 'bossArt', 'heroArt', 'heroHooks']
      .every(function (k) { return r.keys.indexOf(k) !== -1; }), 'Z.CONTENT 缺少 map', r.keys);
    check(r.report.ok === true && r.report.errors.length === 0, '空内容默认校验应 ok', r.report);
    check(r.report.warnings.some(function (w) { return w.indexOf('尚未注册英雄') >= 0; }), '应提示尚未注册英雄（分阶段迁移）', r.report);
    check(r.counts.heroes === 0 && r.counts.chapters === 0 && r.counts.stages === 0, '初始内容应为空', r.counts);
    check(r.target.heroes === 3 && r.target.chapters === 6 && r.target.stages === 15, '目标 id 表应为 3/6/15', r.target);
  });

  await reporter.group('最小合法内容：注册、派生索引与引用校验通过', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY; window.__CF.registerMinimal();
      const report = Z.validateContent();
      return {
        report: report,
        hero: Z.HEROES.xuanyuan && Z.HEROES.xuanyuan.name,
        enemy: Z.ENEMY_DEFS.scout && Z.ENEMY_DEFS.scout.name,
        theme: !!Z.THEMES.prologue,
        chapter: Z.CHAPTERS[0] && Z.CHAPTERS[0].id,
        stage: Z.STAGES[0] && Z.STAGES[0].id,
        byId: Z.STAGE_BY_ID['0-1'] === Z.STAGES[0],
        cls: typeof Z.ENEMY_CLASSES.scout,
        art: !!Z.ENEMY_ART.scout,
        counts: { heroes: Z.HEROES && Object.keys(Z.HEROES).length, stages: Z.STAGES.length }
      };
    });
    check(r.report.ok === true && r.report.errors.length === 0, '最小合法内容应通过默认校验', r.report);
    check(r.hero === '玄猿' && r.enemy === '赤尾妖卒' && r.theme && r.chapter === 'prologue', '注册数据/索引不正确', r);
    check(r.stage === '0-1' && r.byId && r.cls === 'function' && r.art, '派生索引或 class/art 引用不正确', r);
    check(r.report.warnings.some(function (w) { return w.indexOf('wukong') >= 0; }), '默认校验应提示尚未注册其余英雄', r.report);
  });

  await reporter.group('校验错误能定位到具体 id/字段', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, F = window.__CF, out = {};
      Z.resetContent(); Z.registerHero(F.hero()); Z.registerHero(F.hero());
      out.dup = Z.validateContent().errors;

      Z.resetContent();
      const badAtk = F.hero(); badAtk.attacks[0].hitEnd = 2;
      Z.registerHero(badAtk);
      out.range = Z.validateContent().errors;

      Z.resetContent(); Z.registerHero(F.hero());
      Z.registerEnemyClass('scout', function Scout() {}); Z.registerEnemyArt('scout', { draw: function () {} });
      Z.registerTheme(F.theme());
      Z.registerChapter(F.chapter({ stages: [F.stage({ waves: [{ enemies: [{ type: 'nope', x: 900 }] }, { enemies: [{ type: 'scout', x: 900 }] }, { enemies: [{ type: 'scout', x: 900 }] }] })] }));
      out.unknown = Z.validateContent().errors;

      Z.resetContent(); Z.registerHero(F.hero()); Z.registerEnemyType(F.enemyDef());
      Z.registerTheme(F.theme()); Z.registerChapter(F.chapter());
      out.refs = Z.validateContent().errors;

      Z.resetContent(); Z.registerHero(F.hero({ id: 'nobody' }));
      out.id = Z.validateContent().errors;
      return out;
    });
    check(r.dup.some(function (e) { return e.indexOf('heroes.xuanyuan') >= 0 && e.indexOf('重复注册') >= 0; }), '重复英雄应报 heroes.xuanyuan 重复', r.dup);
    check(r.range.some(function (e) { return e.indexOf('heroes.xuanyuan.attacks[0].hitEnd') >= 0; }), '非法 hitEnd 应报具体字段路径', r.range);
    check(r.unknown.some(function (e) { return e.indexOf('stages.0-1.waves[0].enemies[0].type') >= 0 && e.indexOf('nope') >= 0; }), '未知敌人引用应报具体波次/字段', r.unknown);
    check(r.refs.some(function (e) { return e.indexOf('enemyDefs.scout.classId') >= 0 && e.indexOf('未注册行为类') >= 0; }), '缺行为类应报 enemyDefs.scout.classId', r.refs);
    check(r.refs.some(function (e) { return e.indexOf('enemyDefs.scout.artId') >= 0 && e.indexOf('未注册美术') >= 0; }), '缺美术应报 enemyDefs.scout.artId', r.refs);
    check(r.id.some(function (e) { return e.indexOf('heroes.nobody.id') >= 0 && e.indexOf('未知英雄 id') >= 0; }), '未知英雄 id 应报具体 id', r.id);
  });

  await reporter.group('full 模式要求完整 3 英雄/6 章/15 关阵容（当前部分内容会报缺）', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY;
      Z.resetContent();
      const empty = Z.validateContent({ full: true });
      window.__CF.registerMinimal();
      const partial = Z.validateContent({ full: true });
      return { empty: empty, partial: partial };
    });
    check(r.empty.ok === false, '空内容 full 校验必须失败');
    check(r.empty.errors.some(function (e) { return e.indexOf('heroes：') >= 0 && e.indexOf('wukong') >= 0; }), 'full 应报缺少 wukong 等目标英雄', r.empty.errors);
    check(r.partial.ok === false, '只注册序章时 full 校验必须失败');
    check(r.partial.errors.some(function (e) { return e.indexOf('chapters：') >= 0 && e.indexOf('huaguoshan') >= 0; }), 'full 应报缺少目标章节', r.partial.errors);
    check(r.partial.errors.some(function (e) { return e.indexOf('heroArt.xuanyuan') >= 0; }), 'full 应要求已注册英雄美术', r.partial.errors);
  });

  await reporter.group('启动校验接线：非法内容显示 bootNotice 且不创建 Game', async () => {
    const p = await browser.newPage();
    await p.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await p.setRequestInterception(true);
    p.on('request', (req) => {
      if (req.url().endsWith('/js/content/registry.js')) {
        let src = fs.readFileSync(path.join(ROOT, 'js', 'content', 'registry.js'), 'utf8');
        src += "\n;window.ZMXY.registerHero({ id: 'bad_hero' });\n";
        req.respond({ status: 200, contentType: 'application/javascript', body: src });
      } else req.continue();
    });
    await p.goto(GAME_URL, { waitUntil: 'load' });
    await p.waitForFunction(() => { const n = document.getElementById('bootNotice'); return n && !n.hidden; }, { timeout: 5000 });
    const r = await p.evaluate(() => {
      const n = document.getElementById('bootNotice');
      return { text: n.textContent, app: !!window.ZMXY_APP, hidden: n.hidden };
    });
    check(r.hidden === false && r.text.indexOf('内容数据不完整') >= 0, '校验失败时应显示内容错误提示', r);
    check(r.text.indexOf('heroes.bad_hero') >= 0, 'bootNotice 应带出具体 id/字段', r.text);
    check(r.app === false, '校验失败时不应创建 ZMXY_APP/Game', r);
    await p.close();
  });

  assertNoErrors(errors, '内容校验页');
  console.log('\n内容校验测试通过：' + reporter.passed.length + ' 项，0 失败。');
}

try {
  await main();
} catch (err) {
  console.error('\n内容校验测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
}
