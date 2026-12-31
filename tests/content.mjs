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

  await reporter.group('注册表/校验器已加载：初始 DATA-02~04/CH1-01/CH2-01~04/CH3-01 内容默认校验 ok，其余只报覆盖度警告', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY;
      const report = Z.validateContent();
      return {
        apis: ['registerHero', 'registerEnemyType', 'registerEnemyClass', 'registerEnemyArt', 'registerBossArt',
          'registerChapter', 'registerTheme', 'registerHeroArt', 'registerHeroHooks', 'validateContent', 'resetContent']
          .every(function (k) { return typeof Z[k] === 'function'; }),
        keys: Object.keys(Z.CONTENT).sort(),
        report: report,
        counts: { heroes: Object.keys(Z.HEROES).length, chapters: Z.CHAPTERS.length, stages: Z.STAGES.length, enemies: Object.keys(Z.ENEMY_DEFS).length, themes: Object.keys(Z.THEMES).length },
        hero: Z.HEROES.xuanyuan && Z.HEROES.xuanyuan.name,
        ch1: Z.CHAPTER_BY_ID.huaguoshan && {
          order: Z.CHAPTER_BY_ID.huaguoshan.order, subtitle: Z.CHAPTER_BY_ID.huaguoshan.subtitle, theme: Z.CHAPTER_BY_ID.huaguoshan.themeId,
          stages: Z.CHAPTER_BY_ID.huaguoshan.stages.map(function (s) {
            return { id: s.id, name: s.name, kind: s.kind, parTime: s.parTime, waves: s.waves.map(function (w) { return w.enemies.map(function (e) { return e.type; }); }) };
          })
        },
        ch1Enemies: { shijiahou: Z.ENEMY_DEFS.shijiahou && { hp: Z.ENEMY_DEFS.shijiahou.hp, attack: Z.ENEMY_DEFS.shijiahou.attack, defense: Z.ENEMY_DEFS.shijiahou.defense }, lingtaojing: Z.ENEMY_DEFS.lingtaojing && { hp: Z.ENEMY_DEFS.lingtaojing.hp, attack: Z.ENEMY_DEFS.lingtaojing.attack }, juling: Z.ENEMY_DEFS.juling && { hp: Z.ENEMY_DEFS.juling.hp, boss: Z.ENEMY_DEFS.juling.boss, phaseThresholds: Z.ENEMY_DEFS.juling.phaseThresholds, phaseNames: Z.ENEMY_DEFS.juling.phaseNames } },
        ch2: Z.CHAPTER_BY_ID.xianyue && {
          order: Z.CHAPTER_BY_ID.xianyue.order, subtitle: Z.CHAPTER_BY_ID.xianyue.subtitle, theme: Z.CHAPTER_BY_ID.xianyue.themeId,
          stages: Z.CHAPTER_BY_ID.xianyue.stages.map(function (s) {
            return { id: s.id, name: s.name, kind: s.kind, parTime: s.parTime, waves: s.waves.map(function (w) { return w.enemies.map(function (e) { return e.type; }); }) };
          })
        },
        ch2Enemies: {
          sanxing_daotong: Z.ENEMY_DEFS.sanxing_daotong && { hp: Z.ENEMY_DEFS.sanxing_daotong.hp, attack: Z.ENEMY_DEFS.sanxing_daotong.attack, defense: Z.ENEMY_DEFS.sanxing_daotong.defense, speed: Z.ENEMY_DEFS.sanxing_daotong.speed, w: Z.ENEMY_DEFS.sanxing_daotong.w, h: Z.ENEMY_DEFS.sanxing_daotong.h, poiseMax: Z.ENEMY_DEFS.sanxing_daotong.poiseMax, classId: Z.ENEMY_DEFS.sanxing_daotong.classId, artId: Z.ENEMY_DEFS.sanxing_daotong.artId },
          guanxing_linghe: Z.ENEMY_DEFS.guanxing_linghe && { hp: Z.ENEMY_DEFS.guanxing_linghe.hp, attack: Z.ENEMY_DEFS.guanxing_linghe.attack, defense: Z.ENEMY_DEFS.guanxing_linghe.defense, speed: Z.ENEMY_DEFS.guanxing_linghe.speed, w: Z.ENEMY_DEFS.guanxing_linghe.w, h: Z.ENEMY_DEFS.guanxing_linghe.h, classId: Z.ENEMY_DEFS.guanxing_linghe.classId, artId: Z.ENEMY_DEFS.guanxing_linghe.artId },
          zhendong_shishi: Z.ENEMY_DEFS.zhendong_shishi && { hp: Z.ENEMY_DEFS.zhendong_shishi.hp, attack: Z.ENEMY_DEFS.zhendong_shishi.attack, defense: Z.ENEMY_DEFS.zhendong_shishi.defense, speed: Z.ENEMY_DEFS.zhendong_shishi.speed, w: Z.ENEMY_DEFS.zhendong_shishi.w, h: Z.ENEMY_DEFS.zhendong_shishi.h, poiseMax: Z.ENEMY_DEFS.zhendong_shishi.poiseMax, armor: Z.ENEMY_DEFS.zhendong_shishi.armor, elite: Z.ENEMY_DEFS.zhendong_shishi.elite, classId: Z.ENEMY_DEFS.zhendong_shishi.classId, artId: Z.ENEMY_DEFS.zhendong_shishi.artId },
          nezha: Z.ENEMY_DEFS.nezha && { hp: Z.ENEMY_DEFS.nezha.hp, attack: Z.ENEMY_DEFS.nezha.attack, defense: Z.ENEMY_DEFS.nezha.defense, speed: Z.ENEMY_DEFS.nezha.speed, w: Z.ENEMY_DEFS.nezha.w, h: Z.ENEMY_DEFS.nezha.h, poiseMax: Z.ENEMY_DEFS.nezha.poiseMax, boss: Z.ENEMY_DEFS.nezha.boss, phaseThresholds: Z.ENEMY_DEFS.nezha.phaseThresholds, phaseNames: Z.ENEMY_DEFS.nezha.phaseNames, classId: Z.ENEMY_DEFS.nezha.classId, artId: Z.ENEMY_DEFS.nezha.artId }
        },
        xianyueTheme: Z.THEMES.xianyue && { skyTop: Z.THEMES.xianyue.palette.skyTop, accent: Z.THEMES.xianyue.palette.accent, ambient: Z.THEMES.xianyue.ambient, battleTempo: Z.THEMES.xianyue.music && Z.THEMES.xianyue.music.battle.tempo, bossTempo: Z.THEMES.xianyue.music && Z.THEMES.xianyue.music.boss.tempo },
        ch3: Z.CHAPTER_BY_ID.tianting && {
          order: Z.CHAPTER_BY_ID.tianting.order, subtitle: Z.CHAPTER_BY_ID.tianting.subtitle, theme: Z.CHAPTER_BY_ID.tianting.themeId,
          stages: Z.CHAPTER_BY_ID.tianting.stages.map(function (s) {
            return { id: s.id, name: s.name, kind: s.kind, parTime: s.parTime, waves: s.waves.map(function (w) { return w.enemies.map(function (e) { return e.type; }); }) };
          })
        },
        ch3Enemies: {
          nantian_bing: Z.ENEMY_DEFS.nantian_bing && { hp: Z.ENEMY_DEFS.nantian_bing.hp, attack: Z.ENEMY_DEFS.nantian_bing.attack, defense: Z.ENEMY_DEFS.nantian_bing.defense, speed: Z.ENEMY_DEFS.nantian_bing.speed, w: Z.ENEMY_DEFS.nantian_bing.w, h: Z.ENEMY_DEFS.nantian_bing.h, poiseMax: Z.ENEMY_DEFS.nantian_bing.poiseMax, classId: Z.ENEMY_DEFS.nantian_bing.classId, artId: Z.ENEMY_DEFS.nantian_bing.artId },
          yujian_xianguan: Z.ENEMY_DEFS.yujian_xianguan && { hp: Z.ENEMY_DEFS.yujian_xianguan.hp, attack: Z.ENEMY_DEFS.yujian_xianguan.attack, defense: Z.ENEMY_DEFS.yujian_xianguan.defense, speed: Z.ENEMY_DEFS.yujian_xianguan.speed, w: Z.ENEMY_DEFS.yujian_xianguan.w, h: Z.ENEMY_DEFS.yujian_xianguan.h, poiseMax: Z.ENEMY_DEFS.yujian_xianguan.poiseMax, classId: Z.ENEMY_DEFS.yujian_xianguan.classId, artId: Z.ENEMY_DEFS.yujian_xianguan.artId },
          jinjia_tianjiang: Z.ENEMY_DEFS.jinjia_tianjiang && { hp: Z.ENEMY_DEFS.jinjia_tianjiang.hp, attack: Z.ENEMY_DEFS.jinjia_tianjiang.attack, defense: Z.ENEMY_DEFS.jinjia_tianjiang.defense, speed: Z.ENEMY_DEFS.jinjia_tianjiang.speed, w: Z.ENEMY_DEFS.jinjia_tianjiang.w, h: Z.ENEMY_DEFS.jinjia_tianjiang.h, poiseMax: Z.ENEMY_DEFS.jinjia_tianjiang.poiseMax, armor: Z.ENEMY_DEFS.jinjia_tianjiang.armor, elite: Z.ENEMY_DEFS.jinjia_tianjiang.elite, classId: Z.ENEMY_DEFS.jinjia_tianjiang.classId, artId: Z.ENEMY_DEFS.jinjia_tianjiang.artId },
          wanglingguan: Z.ENEMY_DEFS.wanglingguan && { hp: Z.ENEMY_DEFS.wanglingguan.hp, attack: Z.ENEMY_DEFS.wanglingguan.attack, defense: Z.ENEMY_DEFS.wanglingguan.defense, speed: Z.ENEMY_DEFS.wanglingguan.speed, w: Z.ENEMY_DEFS.wanglingguan.w, h: Z.ENEMY_DEFS.wanglingguan.h, poiseMax: Z.ENEMY_DEFS.wanglingguan.poiseMax, boss: Z.ENEMY_DEFS.wanglingguan.boss, phaseThresholds: Z.ENEMY_DEFS.wanglingguan.phaseThresholds, phaseNames: Z.ENEMY_DEFS.wanglingguan.phaseNames, classId: Z.ENEMY_DEFS.wanglingguan.classId, artId: Z.ENEMY_DEFS.wanglingguan.artId }
        },
        tiantingTheme: Z.THEMES.tianting && { skyTop: Z.THEMES.tianting.palette.skyTop, accent: Z.THEMES.tianting.palette.accent, ambient: Z.THEMES.tianting.ambient, hasMusic: !!Z.THEMES.tianting.music },
        target: { heroes: Z.CONTENT_TARGETS.heroes.length, chapters: Z.CONTENT_TARGETS.chapters.length, stages: Z.CONTENT_TARGETS.stages.length }
      };
    });
    check(r.apis, '注册表 API 不完整');
    check(['heroes', 'chapters', 'enemyDefs', 'themes', 'enemyClasses', 'enemyArt', 'bossArt', 'heroArt', 'heroHooks']
      .every(function (k) { return r.keys.indexOf(k) !== -1; }), 'Z.CONTENT 缺少 map', r.keys);
    check(r.report.ok === true && r.report.errors.length === 0, '初始内容默认校验应 ok', r.report);
    check(r.report.warnings.some(function (w) { return w.indexOf('尚未注册章节') >= 0 && w.indexOf('lingshan') >= 0 && w.indexOf('tianting') === -1 && w.indexOf('huaguoshan') === -1 && w.indexOf('xianyue') === -1; }), '应提示尚未注册其余章节（lingshan/yuxugong；tianting 已注册）', r.report);
    check(!r.report.warnings.some(function (w) { return w.indexOf('尚未注册英雄') >= 0; }), '三名英雄已由 CHAR-01 注册，不应再提示缺英雄', r.report);
    check(r.counts.heroes === 3 && r.counts.chapters === 4 && r.counts.stages === 9 && r.counts.enemies === 15 && r.counts.themes === 4 && r.hero === '玄猿', '初始应已注册三名英雄、序章、CH1-01 花果山、CH2-01~04 斜月三星洞与 CH3-01 天庭内容', r);
    check(r.ch1 && r.ch1.order === 1 && r.ch1.subtitle === '齐天旧梦' && r.ch1.theme === 'huaguoshan' && r.ch1.stages.length === 2, 'CH1-01 花果山章节元数据错误', r.ch1);
    check(r.ch1.stages[0].id === '1-1' && r.ch1.stages[0].name === '水帘洞外' && r.ch1.stages[0].kind === 'mob' && r.ch1.stages[0].parTime === 100 && r.ch1.stages[0].waves.length === 3 && r.ch1.stages[1].id === '1-2' && r.ch1.stages[1].name === '花果山巅' && r.ch1.stages[1].kind === 'boss' && r.ch1.stages[1].parTime === 160 && r.ch1.stages[1].waves.length === 1, 'CH1-01 两张关卡/波次数错误', r.ch1.stages);
    check(JSON.stringify(r.ch1.stages[0].waves) === '[["shijiahou","shijiahou"],["shijiahou","shijiahou","lingtaojing"],["shijiahou","shijiahou","shijiahou","lingtaojing","lingtaojing"]]' && JSON.stringify(r.ch1.stages[1].waves) === '[["juling"]]', 'CH1-01 波次敌人构成错误', r.ch1.stages);
    check(r.ch1Enemies.shijiahou.hp === 92 && r.ch1Enemies.shijiahou.attack === 13 && r.ch1Enemies.shijiahou.defense === 2 && r.ch1Enemies.lingtaojing.hp === 56 && r.ch1Enemies.lingtaojing.attack === 9 && r.ch1Enemies.juling.hp === 900 && r.ch1Enemies.juling.boss === true && JSON.stringify(r.ch1Enemies.juling.phaseThresholds) === '[0.5]' && JSON.stringify(r.ch1Enemies.juling.phaseNames) === '["开山","法天象地"]', 'CH1-01 敌人/巨灵神数据错误', r.ch1Enemies);
    check(r.ch2 && r.ch2.order === 2 && r.ch2.subtitle === '三星问心' && r.ch2.theme === 'xianyue' && r.ch2.stages.length === 3, 'CH2-01 斜月三星洞章节元数据错误', r.ch2);
    check(r.ch2.stages[0].id === '2-1' && r.ch2.stages[0].name === '三星坪' && r.ch2.stages[0].kind === 'mob' && r.ch2.stages[0].parTime === 100 && r.ch2.stages[0].waves.length === 3 && r.ch2.stages[1].id === '2-2' && r.ch2.stages[1].name === '听道崖' && r.ch2.stages[1].kind === 'elite' && r.ch2.stages[1].parTime === 130 && r.ch2.stages[1].waves.length === 3 && r.ch2.stages[2].id === '2-3' && r.ch2.stages[2].name === '三星殿前' && r.ch2.stages[2].kind === 'boss' && r.ch2.stages[2].parTime === 160 && r.ch2.stages[2].waves.length === 1, 'CH2-01 三张关卡/波次/parTime 错误', r.ch2.stages);
    check(JSON.stringify(r.ch2.stages[0].waves) === '[["sanxing_daotong","sanxing_daotong"],["sanxing_daotong","sanxing_daotong","guanxing_linghe"],["sanxing_daotong","sanxing_daotong","sanxing_daotong","guanxing_linghe","guanxing_linghe"]]' && JSON.stringify(r.ch2.stages[1].waves) === '[["sanxing_daotong","sanxing_daotong","guanxing_linghe"],["sanxing_daotong","sanxing_daotong","guanxing_linghe","guanxing_linghe"],["zhendong_shishi","sanxing_daotong","guanxing_linghe"]]' && JSON.stringify(r.ch2.stages[2].waves) === '[["nezha"]]', 'CH2-01 波次敌人构成错误', r.ch2.stages);
    check(r.ch2Enemies.sanxing_daotong.hp === 108 && r.ch2Enemies.sanxing_daotong.attack === 15 && r.ch2Enemies.sanxing_daotong.defense === 2 && r.ch2Enemies.sanxing_daotong.speed === 176 && r.ch2Enemies.sanxing_daotong.w === 48 && r.ch2Enemies.sanxing_daotong.h === 100 && r.ch2Enemies.guanxing_linghe.hp === 68 && r.ch2Enemies.guanxing_linghe.attack === 11 && r.ch2Enemies.guanxing_linghe.defense === 0 && r.ch2Enemies.guanxing_linghe.speed === 136, 'CH2-01 三星道童/观星灵鹤数值错误', r.ch2Enemies);
    check(r.ch2Enemies.zhendong_shishi.hp === 320 && r.ch2Enemies.zhendong_shishi.attack === 24 && r.ch2Enemies.zhendong_shishi.defense === 5 && r.ch2Enemies.zhendong_shishi.speed === 90 && r.ch2Enemies.zhendong_shishi.w === 92 && r.ch2Enemies.zhendong_shishi.h === 148 && r.ch2Enemies.zhendong_shishi.poiseMax === 105 && r.ch2Enemies.zhendong_shishi.armor === true && r.ch2Enemies.zhendong_shishi.elite === true, 'CH2-01 镇洞石狮数值错误', r.ch2Enemies.zhendong_shishi);
    check(r.ch2Enemies.sanxing_daotong.classId === 'sanxing_daotong' && r.ch2Enemies.sanxing_daotong.artId === 'sanxing_daotong' && r.ch2Enemies.guanxing_linghe.classId === 'guanxing_linghe' && r.ch2Enemies.guanxing_linghe.artId === 'guanxing_linghe' && r.ch2Enemies.zhendong_shishi.classId === 'zhendong_shishi' && r.ch2Enemies.zhendong_shishi.artId === 'zhendong_shishi', 'CH2-02/CH2-03 四敌人应全部使用专属行为类/美术，不再映射占位', r.ch2Enemies);
    check(r.ch2Enemies.nezha.classId === 'nezha' && r.ch2Enemies.nezha.artId === 'nezha', 'CH2-03 哪吒应改用专属行为类与美术，不再映射 chiyan 占位', r.ch2Enemies.nezha);
    check(r.ch2Enemies.nezha.hp === 1350 && r.ch2Enemies.nezha.attack === 20 && r.ch2Enemies.nezha.defense === 4 && r.ch2Enemies.nezha.speed === 150 && r.ch2Enemies.nezha.w === 112 && r.ch2Enemies.nezha.h === 176 && r.ch2Enemies.nezha.poiseMax === 130 && r.ch2Enemies.nezha.boss === true && JSON.stringify(r.ch2Enemies.nezha.phaseThresholds) === '[0.65,0.3]' && JSON.stringify(r.ch2Enemies.nezha.phaseNames) === '["莲花化身","三头六臂","业火红莲"]', 'CH2-01 哪吒 Boss 数值/阶段错误', r.ch2Enemies.nezha);
    check(r.xianyueTheme && r.xianyueTheme.skyTop === '#081228' && r.xianyueTheme.accent === '#cfe8f5' && r.xianyueTheme.ambient.kind === 'star' && r.xianyueTheme.ambient.count === 18 && r.xianyueTheme.battleTempo === 96 && r.xianyueTheme.bossTempo === 126, 'CH2-04 xianyue 正式主题 palette/ambient/music 数据错误', r.xianyueTheme);
    check(r.ch3 && r.ch3.order === 3 && r.ch3.subtitle === '南天问法' && r.ch3.theme === 'tianting' && r.ch3.stages.length === 3, 'CH3-01 天庭章节元数据错误', r.ch3);
    check(r.ch3.stages[0].id === '3-1' && r.ch3.stages[0].name === '南天门' && r.ch3.stages[0].kind === 'mob' && r.ch3.stages[0].parTime === 100 && r.ch3.stages[0].waves.length === 3 && r.ch3.stages[1].id === '3-2' && r.ch3.stages[1].name === '通明殿' && r.ch3.stages[1].kind === 'elite' && r.ch3.stages[1].parTime === 130 && r.ch3.stages[1].waves.length === 3 && r.ch3.stages[2].id === '3-3' && r.ch3.stages[2].name === '灵霄殿外' && r.ch3.stages[2].kind === 'boss' && r.ch3.stages[2].parTime === 160 && r.ch3.stages[2].waves.length === 1, 'CH3-01 三张关卡/波次/parTime 错误', r.ch3.stages);
    check(JSON.stringify(r.ch3.stages[0].waves) === '[["nantian_bing","nantian_bing"],["nantian_bing","nantian_bing","yujian_xianguan"],["nantian_bing","nantian_bing","nantian_bing","yujian_xianguan","yujian_xianguan"]]' && JSON.stringify(r.ch3.stages[1].waves) === '[["nantian_bing","nantian_bing","yujian_xianguan"],["nantian_bing","nantian_bing","yujian_xianguan","yujian_xianguan"],["jinjia_tianjiang","nantian_bing","yujian_xianguan"]]' && JSON.stringify(r.ch3.stages[2].waves) === '[["wanglingguan"]]', 'CH3-01 波次敌人构成错误', r.ch3.stages);
    check(r.ch3Enemies.nantian_bing.hp === 128 && r.ch3Enemies.nantian_bing.attack === 17 && r.ch3Enemies.nantian_bing.defense === 3 && r.ch3Enemies.nantian_bing.speed === 166 && r.ch3Enemies.nantian_bing.w === 50 && r.ch3Enemies.nantian_bing.h === 104 && r.ch3Enemies.nantian_bing.poiseMax === 0, 'CH3-01 南天兵数值错误', r.ch3Enemies.nantian_bing);
    check(r.ch3Enemies.yujian_xianguan.hp === 84 && r.ch3Enemies.yujian_xianguan.attack === 14 && r.ch3Enemies.yujian_xianguan.defense === 1 && r.ch3Enemies.yujian_xianguan.speed === 125 && r.ch3Enemies.yujian_xianguan.w === 46 && r.ch3Enemies.yujian_xianguan.h === 98 && r.ch3Enemies.yujian_xianguan.poiseMax === 0, 'CH3-01 御剑仙官数值错误', r.ch3Enemies.yujian_xianguan);
    check(r.ch3Enemies.jinjia_tianjiang.hp === 400 && r.ch3Enemies.jinjia_tianjiang.attack === 28 && r.ch3Enemies.jinjia_tianjiang.defense === 7 && r.ch3Enemies.jinjia_tianjiang.speed === 96 && r.ch3Enemies.jinjia_tianjiang.w === 90 && r.ch3Enemies.jinjia_tianjiang.h === 150 && r.ch3Enemies.jinjia_tianjiang.poiseMax === 120 && r.ch3Enemies.jinjia_tianjiang.armor === true && r.ch3Enemies.jinjia_tianjiang.elite === true, 'CH3-01 金甲天将数值/精英标记错误', r.ch3Enemies.jinjia_tianjiang);
    check(r.ch3Enemies.wanglingguan.hp === 1500 && r.ch3Enemies.wanglingguan.attack === 22 && r.ch3Enemies.wanglingguan.defense === 5 && r.ch3Enemies.wanglingguan.speed === 155 && r.ch3Enemies.wanglingguan.w === 110 && r.ch3Enemies.wanglingguan.h === 184 && r.ch3Enemies.wanglingguan.poiseMax === 145 && r.ch3Enemies.wanglingguan.boss === true && JSON.stringify(r.ch3Enemies.wanglingguan.phaseThresholds) === '[0.6,0.3]' && JSON.stringify(r.ch3Enemies.wanglingguan.phaseNames) === '["金鞭镇门","三目神光","火轮雷罚"]', 'CH3-01 王灵官 Boss 数值/阶段错误', r.ch3Enemies.wanglingguan);
    check(r.ch3Enemies.nantian_bing.classId === 'nantian_bing' && r.ch3Enemies.nantian_bing.artId === 'nantian_bing' && r.ch3Enemies.yujian_xianguan.classId === 'yujian_xianguan' && r.ch3Enemies.yujian_xianguan.artId === 'yujian_xianguan' && r.ch3Enemies.jinjia_tianjiang.classId === 'jinjia_tianjiang' && r.ch3Enemies.jinjia_tianjiang.artId === 'jinjia_tianjiang' && r.ch3Enemies.wanglingguan.classId === 'chiyan' && r.ch3Enemies.wanglingguan.artId === 'chiyan', 'CH3-02 南天兵/御剑仙官/金甲天将应使用专属类/美术去占位；王灵官仍暂映射 chiyan（CH3-03 正式化）', r.ch3Enemies);
    check(r.tiantingTheme && r.tiantingTheme.skyTop === '#18264a' && r.tiantingTheme.accent === '#ffd36e' && r.tiantingTheme.ambient.kind === 'feather' && r.tiantingTheme.ambient.count === 18 && r.tiantingTheme.hasMusic === false, 'CH3-01 tianting 主题占位 palette/ambient 错误（配乐待 CH3-04）', r.tiantingTheme);
    check(r.target.heroes === 3 && r.target.chapters === 6 && r.target.stages === 15, '目标 id 表应为 3/6/15', r.target);
  });

  await reporter.group('DATA-02/CHAR-01：玄猿数据注册、Player 读取 hero def、静态别名已移除', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, h = Z.HEROES.xuanyuan, p = A.game.player;
      return {
        stats: h.stats,
        attacks: h.attacks.map(function (a) { return { damage: a.damage, duration: a.duration, back: a.back, hitstop: a.hitstop }; }),
        skill: { name: h.skill.name, cost: h.skill.cost, cooldown: h.skill.cooldown, duration: h.skill.duration, damage: h.skill.damage, back: h.skill.back },
        dodge: h.dodge,
        gameHeroId: A.game.heroId, heroId: p.heroId, heroDef: p.heroDef === h,
        attacksRef: p.attacks === h.attacks, skillRef: p.skill === h.skill, dodgeRef: p.dodge === h.dodge,
        maxHp: p.maxHp, maxMp: p.maxMp, mp: p.mp, mpStart: p.mpStart, mpRegen: p.mpRegen, speed: p.speed, jumpVel: p.jumpVel,
        staticAliases: { attacks: Z.Player.ATTACKS, skill: Z.Player.SKILL, dodge: Z.Player.DODGE }
      };
    });
    check(r.stats.maxHp === 240 && r.stats.maxMp === 100 && r.stats.mpStart === 64 && r.stats.mpRegen === 2.4 && r.stats.speed === 310 && r.stats.jumpVel === -930, '玄猿 stats 必须与 V0.2 完全一致', r.stats);
    check(r.attacks.map(function (a) { return a.damage; }).join('/') === '20/23/29/45', '玄猿四段 damage 必须保持 V0.2', r.attacks);
    check(r.attacks[0].duration === 0.36 && r.attacks[3].duration === 0.62 && r.attacks[0].back === 12 && r.attacks[3].hitstop === 0.10, '玄猿四段时序/判定框字段不一致', r.attacks);
    check(r.skill.name === '流火棍' && r.skill.cost === 28 && r.skill.cooldown === 5 && r.skill.duration === 0.56 && r.skill.damage === 46 && r.skill.back === 28, '流火棍数据必须保持 V0.2', r.skill);
    check(r.dodge.name === '踏云步' && r.dodge.duration === 0.27 && r.dodge.invulnEnd === 0.22 && r.dodge.cooldown === 0.75 && r.dodge.speed === 780, '踏云步数据必须保持 V0.2', r.dodge);
    check(r.gameHeroId === 'xuanyuan' && r.heroId === 'xuanyuan' && r.heroDef, 'Game/Player 应读取玄猿 hero def', r);
    check(r.attacksRef && r.skillRef && r.dodgeRef, 'Player 应直接读取 hero def 的 attacks/skill/dodge', r);
    check(r.maxHp === 240 && r.maxMp === 100 && r.mp === 64 && r.mpStart === 64 && r.mpRegen === 2.4 && r.speed === 310 && r.jumpVel === -930, 'Player 属性应来自 hero stats', r);
    check(r.staticAliases.attacks === undefined && r.staticAliases.skill === undefined && r.staticAliases.dodge === undefined, 'CHAR-01 后 Player.ATTACKS/SKILL/DODGE 静态别名应已移除', r.staticAliases);
  });

  await reporter.group('DATA-03/04：序章章节/波次数据、chiyan id 与 BossEnemyBase/ChiyanBoss', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, st = Z.STAGE_BY_ID['0-1'];
      let synthetic = null;
      if (typeof Z.BossEnemyBase === 'function' && typeof Z.Enemy === 'function') {
        const game = {
          nextEntityId: function () { return 1; }, worldTime: 0, phaseEvents: [], brokenEvents: [],
          onBossPhase: function (b, phase) { game.phaseEvents.push(phase); },
          onBossBroken: function (b) { game.brokenEvents.push(b.id); }
        };
        class TestBoss extends Z.BossEnemyBase {}
        const def = { id: 'testboss', name: '测试Boss', hp: 100, attack: 1, defense: 0, speed: 100, w: 80, h: 100, poiseMax: 50, armor: true, elite: false, boss: true, idleMin: 1, idleMax: 1, dropChance: 0, removalTime: 1, deathDuration: 1, phaseThresholds: [0.65, 0.3], phaseNames: ['一', '二', '三'] };
        const tb = new TestBoss(game, def, 600);
        tb.hp = 60; tb.checkPhase(game);
        const p2 = { phase: tb.phase, state: tb.state, invuln: tb.invuln, name: tb.displayName, events: game.phaseEvents.slice() };
        tb.hp = 20; tb.checkPhase(game);
        const p3 = { phase: tb.phase, name: tb.displayName, events: game.phaseEvents.slice() };
        tb.breakPoise(game);
        synthetic = { p2: p2, p3: p3, broken: { state: tb.state, invuln: tb.invuln, events: game.brokenEvents.slice() } };
      }
      return {
        chapter: Z.CHAPTERS[0] && { id: Z.CHAPTERS[0].id, order: Z.CHAPTERS[0].order, themeId: Z.CHAPTERS[0].themeId },
        theme: !!Z.THEMES.prologue,
        stage: st && {
          id: st.id, chapterId: st.chapterId, kind: st.kind, parTime: st.parTime,
          waves: st.waves.map(function (w) {
            return { types: w.enemies.map(function (e) { return e.type; }), xs: w.enemies.map(function (e) { return e.x; }),
              heal: w.clearHeal || null, banner: w.banner && w.banner.title, clearBanner: w.clearBanner && w.clearBanner.title };
          })
        },
        chiyan: Z.ENEMY_DEFS.chiyan && { boss: Z.ENEMY_DEFS.chiyan.boss, hp: Z.ENEMY_DEFS.chiyan.hp, phaseThresholds: Z.ENEMY_DEFS.chiyan.phaseThresholds, phaseNames: Z.ENEMY_DEFS.chiyan.phaseNames },
        chiyanClass: typeof Z.ENEMY_CLASSES.chiyan, chiyanArt: !!Z.BOSS_ART.chiyan,
        bossBase: typeof Z.BossEnemyBase, chiyanBoss: typeof Z.ChiyanBoss,
        chiyanIsBoss: Z.ENEMY_CLASSES.chiyan === Z.ChiyanBoss,
        chiyanExtendsBase: typeof Z.ChiyanBoss === 'function' && typeof Z.BossEnemyBase === 'function' && Z.ChiyanBoss.prototype instanceof Z.BossEnemyBase,
        baseExtendsEnemy: typeof Z.BossEnemyBase === 'function' && typeof Z.Enemy === 'function' && Z.BossEnemyBase.prototype instanceof Z.Enemy,
        bossAlias: Z.BossEnemy === Z.ChiyanBoss,
        synthetic: synthetic,
        bossTypeOld: !!Z.ENEMY_DEFS.boss
      };
    });
    check(r.chapter && r.chapter.id === 'prologue' && r.chapter.order === 0 && r.chapter.themeId === 'prologue' && r.theme, '序章章节/主题数据错误', r.chapter);
    check(r.stage && r.stage.id === '0-1' && r.stage.chapterId === 'prologue' && r.stage.kind === 'trial' && r.stage.parTime === 160, '0-1 关卡元数据错误', r.stage);
    check(JSON.stringify(r.stage.waves[0].types) === '["scout","scout"]' && JSON.stringify(r.stage.waves[0].xs) === '[905,1080]', '第一阵数据未保持 V0.2', r.stage.waves[0]);
    check(JSON.stringify(r.stage.waves[1].types) === '["scout","brute","archer"]' && JSON.stringify(r.stage.waves[1].xs) === '[840,1030,1142]', '第二阵数据未保持 V0.2', r.stage.waves[1]);
    check(JSON.stringify(r.stage.waves[2].types) === '["chiyan"]' && r.stage.waves[2].xs[0] === 1118, 'Boss 波应使用 chiyan@1118', r.stage.waves[2]);
    check(r.stage.waves[0].heal.hp === 18 && r.stage.waves[0].heal.mp === 18 && r.stage.waves[1].heal.hp === 22 && r.stage.waves[1].heal.mp === 24 && !r.stage.waves[2].heal, '序章回息数据错误', r.stage.waves);
    check(r.stage.waves[0].banner === '第一阵 · 妖卒拦路' && r.stage.waves[1].banner === '第二阵 · 藤甲与赤羽' && r.stage.waves[2].banner === '妖王降世' && r.stage.waves[1].clearBanner === '一阵已破', '序章横幅数据错误', r.stage.waves);
    check(r.chiyan && r.chiyan.boss && r.chiyan.hp === 1080 && JSON.stringify(r.chiyan.phaseThresholds) === '[0.6,0.3]' && JSON.stringify(r.chiyan.phaseNames) === '["赤魇","焚渊","烬灭"]', 'chiyan 数据错误', r.chiyan);
    check(r.chiyanClass === 'function' && r.chiyanArt && r.bossTypeOld === false, 'chiyan 行为类/美术缺失或旧 boss id 仍存在', r);
    check(r.bossBase === 'function' && r.chiyanBoss === 'function' && r.chiyanIsBoss && r.chiyanExtendsBase && r.baseExtendsEnemy && r.bossAlias, 'Boss 基类/ChiyanBoss 继承与注册错误', r);
    check(r.synthetic && r.synthetic.p2.phase === 2 && r.synthetic.p2.state === 'roar' && r.synthetic.p2.invuln === 1.22 && r.synthetic.p2.name === '测试Boss · 二' && r.synthetic.p2.events.join(',') === '2' && r.synthetic.p3.phase === 3 && r.synthetic.p3.name === '测试Boss · 三' && r.synthetic.p3.events.join(',') === '2,3', 'BossEnemyBase 阶段阈值/转场名称应可由新 Boss 继承', r.synthetic);
    check(r.synthetic && r.synthetic.broken.state === 'broken' && r.synthetic.broken.invuln === 0 && r.synthetic.broken.events.length === 1, 'BossEnemyBase 破绽应可继承', r.synthetic);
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
