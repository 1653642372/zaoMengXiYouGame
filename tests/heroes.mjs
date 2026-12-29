/* CHAR-01：三英雄数据/框架、切换与 HUD、选人 UI/持久化/地图/简报、移动端与焦点。 */
import { launchBrowser, openGame, waitForApp, waitState, makeReporter, check, assertNoErrors, sleep, openWorld, startPrologue } from './helpers.mjs';

const reporter = makeReporter();
let browser;

async function reloadApp(page) {
  await page.reload({ waitUntil: 'load' });
  await waitForApp(page);
  await sleep(140);
}

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;

  /* ============================================================
     1. 三英雄数据、校验、HERO_ART 注册与静态别名移除
     ============================================================ */
  await reporter.group('三英雄数据与注册：玄猿/孙悟空/小白龙 stats/四段/技能/闪避/被动，玄猿美术已注册', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY;
      const report = Z.validateContent();
      const summary = {};
      ['xuanyuan', 'wukong', 'bailong'].forEach(function (id) {
        const h = Z.HEROES[id];
        if (!h) { summary[id] = null; return; }
        summary[id] = {
          name: h.name, title: h.title, role: h.role, difficulty: h.difficulty, comboName: h.comboName,
          stats: h.stats, damage: h.attacks.map(function (a) { return a.damage; }),
          skill: { name: h.skill.name, cost: h.skill.cost, cooldown: h.skill.cooldown, damage: h.skill.damage },
          dodge: h.dodge, passive: h.passive
        };
      });
      return {
        summary: summary, report: report,
        artKeys: Object.keys(Z.HERO_ART || {}),
        xuanArt: !!(Z.HERO_ART && Z.HERO_ART.xuanyuan && typeof Z.HERO_ART.xuanyuan.draw === 'function' && typeof Z.HERO_ART.xuanyuan.portrait === 'function'),
        staticAliases: { attacks: Z.Player.ATTACKS, skill: Z.Player.SKILL, dodge: Z.Player.DODGE }
      };
    });
    check(r.report.ok === true && r.report.errors.length === 0, '三英雄注册后默认内容校验应通过', r.report);
    check(!r.report.warnings.some(function (w) { return w.indexOf('尚未注册英雄') >= 0; }), '三英雄应全部注册，不应再提示缺英雄', r.report.warnings);
    check(r.summary.xuanyuan && r.summary.wukong && r.summary.bailong, '应注册 xuanyuan/wukong/bailong 三名英雄', Object.keys(r.summary));
    check(r.summary.xuanyuan.stats.maxHp === 240 && r.summary.xuanyuan.stats.maxMp === 100 && r.summary.xuanyuan.stats.mpStart === 64 && r.summary.xuanyuan.stats.speed === 310 && r.summary.xuanyuan.stats.jumpVel === -930, '玄猿 stats 必须保持 V0.2', r.summary.xuanyuan.stats);
    check(r.summary.xuanyuan.damage.join('/') === '20/23/29/45' && r.summary.xuanyuan.skill.name === '流火棍' && r.summary.xuanyuan.dodge.name === '踏云步' && r.summary.xuanyuan.comboName === '破军四式', '玄猿数据回归基线被改动', r.summary.xuanyuan);
    check(r.summary.wukong.name === '孙悟空' && r.summary.wukong.title === '齐天大圣' && r.summary.wukong.stats.maxHp === 230 && r.summary.wukong.stats.speed === 330 && r.summary.wukong.stats.jumpVel === -960, '孙悟空 stats 错误', r.summary.wukong);
    check(r.summary.wukong.damage.join('/') === '21/24/30/50' && r.summary.wukong.skill.name === '千钧一棒' && r.summary.wukong.skill.cost === 30 && r.summary.wukong.skill.cooldown === 6 && r.summary.wukong.dodge.name === '筋斗步' && r.summary.wukong.dodge.speed === 820 && r.summary.wukong.passive.id === 'doushi' && r.summary.wukong.comboName === '如意四式', '孙悟空四段/技能/闪避/被动数据错误', r.summary.wukong);
    check(r.summary.bailong.name === '小白龙' && r.summary.bailong.title === '西海龙子' && r.summary.bailong.stats.maxHp === 205 && r.summary.bailong.stats.maxMp === 120 && r.summary.bailong.stats.mpStart === 72 && r.summary.bailong.stats.mpRegen === 2.8 && r.summary.bailong.stats.speed === 300, '小白龙 stats 错误', r.summary.bailong);
    check(r.summary.bailong.damage.join('/') === '18/21/27/43' && r.summary.bailong.skill.name === '龙吟潮生' && r.summary.bailong.skill.cost === 32 && r.summary.bailong.skill.cooldown === 7 && r.summary.bailong.dodge.name === '游龙步' && r.summary.bailong.passive.id === 'longlin' && r.summary.bailong.comboName === '游龙四式', '小白龙四段/技能/闪避/被动数据错误', r.summary.bailong);
    check(r.xuanArt && r.artKeys.indexOf('xuanyuan') !== -1, '玄猿原绘制应注册到 Z.HERO_ART.xuanyuan', r.artKeys);
    check(r.staticAliases.attacks === undefined && r.staticAliases.skill === undefined && r.staticAliases.dodge === undefined, 'CHAR-01 后 Player.ATTACKS/SKILL/DODGE 静态别名应已移除', r.staticAliases);
  });

  /* ============================================================
     2. HERO_HOOKS 分派框架（合成 hook 验证 reset/prepareHit/afterHitLanded/afterPerfectDodge/beforeTakeHit/update）
     ============================================================ */
  await reporter.group('HERO_HOOKS 框架：reset/prepareHit/afterHitLanded/afterPerfectDodge/beforeTakeHit/update 均被调用', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      const calls = [];
      const hook = {
        reset: function (pl) { calls.push('reset'); pl.heroState.test = { n: 0 }; },
        update: function (pl, dt) { calls.push('update'); if (pl.heroState.test) pl.heroState.test.n += dt; },
        prepareHit: function (pl, hit, def, opts) { calls.push('prepareHit'); hit.damage += 5; },
        afterHitLanded: function (pl, hit, enemy, res, game) { calls.push('afterHitLanded'); },
        afterPerfectDodge: function (pl, game) { calls.push('afterPerfectDodge'); },
        beforeTakeHit: function (pl, amount, opts, game) { calls.push('beforeTakeHit'); return { blocked: true }; }
      };
      Z.registerHeroHooks('xuanyuan', hook);
      g.setHero('xuanyuan');
      const hp0 = p.hp;
      p.invuln = 0; p.action = null;
      const blocked = p.takeHit(10, p.x + 20, {}, g);
      const hpAfterBlock = p.hp, invulnAfterBlock = p.invuln;
      p.invuln = 0; p.action = null; p.dodgeRewarded = false;
      p.onDodgeSuccess();
      p.heroState.test.n = 0; p.update(0.016);
      const updateN = p.heroState.test.n;
      const fake = {
        id: 99999, isAlive: function () { return true; }, invuln: 0, x: p.x + 50,
        box: { x1: p.x - 40, x2: p.x + 160, y1: p.y - 220, y2: p.y + 30 },
        takeHit: function (hit) { window.__hookHit = { damage: hit.damage, name: hit.name }; return { damage: hit.damage, died: false, bonus: false }; }
      };
      g.enemies.push(fake);
      g.playerMeleeHit(p, p.attacks[0], new Set(), {});
      g.enemies.pop();
      delete Z.HERO_HOOKS.xuanyuan;
      g.setHero('xuanyuan');
      return {
        calls: calls, hp0: hp0, hpAfterBlock: hpAfterBlock, blocked: blocked, invulnAfterBlock: invulnAfterBlock,
        updateN: updateN, hit: window.__hookHit, heroState: p.heroState
      };
    });
    check(r.calls.indexOf('reset') !== -1 && r.calls.indexOf('update') !== -1, 'reset/update hook 未被调用', r.calls);
    check(r.calls.indexOf('prepareHit') !== -1 && r.calls.indexOf('afterHitLanded') !== -1 && r.hit && r.hit.damage === 25, 'prepareHit/afterHitLanded 未生效或未调用', r);
    check(r.calls.indexOf('afterPerfectDodge') !== -1, 'afterPerfectDodge hook 未被调用', r.calls);
    check(r.calls.indexOf('beforeTakeHit') !== -1 && r.blocked === 'blocked' && r.hpAfterBlock === r.hp0 && r.invulnAfterBlock >= 0.35, 'beforeTakeHit 格挡未阻止扣血/未给短暂无敌', r);
    check(r.updateN > 0 && !r.heroState.test, 'update hook 未计时或清理后 heroState 未重置', r);
  });

  /* ============================================================
     3. 切换角色：属性/攻击表/技能/闪避/HUD 动态；战斗中不可切
     ============================================================ */
  await reporter.group('切换角色：属性/攻击表/技能/闪避/HUD 同步；战斗中不可切；玄猿回归', async () => {
    let r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      const before = { hero: g.heroId, playerHero: p.heroId, maxHp: p.maxHp, skill: p.skill.name };
      const okW = g.setHero('wukong');
      const w = {
        hero: g.heroId, playerHero: p.heroId, maxHp: p.maxHp, maxMp: p.maxMp, mpStart: p.mpStart, speed: p.speed, jumpVel: p.jumpVel,
        atk0: p.attacks[0].damage, skill: p.skill.name, cost: p.skill.cost, cd: p.skill.cooldown, dodge: p.dodge.name, passive: p.passive.name,
        slots: A.renderer.hud._abilitySlots(false, p).map(function (s) { return s.title + '|' + s.sub; })
      };
      const okB = g.setHero('bailong');
      const b = {
        hero: g.heroId, maxHp: p.maxHp, maxMp: p.maxMp, mpStart: p.mpStart, mpRegen: p.mpRegen, speed: p.speed,
        atk0: p.attacks[0].damage, skill: p.skill.name, cost: p.skill.cost, cd: p.skill.cooldown, dodge: p.dodge.name, passive: p.passive.name,
        slots: A.renderer.hud._abilitySlots(false, p).map(function (s) { return s.title + '|' + s.sub; })
      };
      const bad = g.setHero('nope');
      const back = g.setHero('xuanyuan');
      const x = { hero: g.heroId, maxHp: p.maxHp, atk0: p.attacks[0].damage, skill: p.skill.name, dodge: p.dodge.name, slots: A.renderer.hud._abilitySlots(false, p).map(function (s) { return s.title + '|' + s.sub; }) };
      return { before, okW, w, okB, b, bad, back, x };
    });
    check(r.before.hero === 'xuanyuan' && r.before.maxHp === 240 && r.before.skill === '流火棍', '默认角色应为玄猿', r.before);
    check(r.okW === true && r.w.hero === 'wukong' && r.w.playerHero === 'wukong' && r.w.maxHp === 230 && r.w.maxMp === 100 && r.w.mpStart === 64 && r.w.speed === 330 && r.w.jumpVel === -960 && r.w.atk0 === 21, '切换到孙悟空后属性/攻击表错误', r.w);
    check(r.w.skill === '千钧一棒' && r.w.cost === 30 && r.w.cd === 6 && r.w.dodge === '筋斗步' && r.w.passive === '斗势', '孙悟空技能/闪避/被动未同步', r.w);
    check(r.w.slots[0].includes('如意四式') && r.w.slots[1].includes('千钧一棒') && r.w.slots[1].includes('30灵力') && r.w.slots[2].includes('筋斗步'), 'HUD 技能槽未随孙悟空切换', r.w.slots);
    check(r.okB === true && r.b.hero === 'bailong' && r.b.maxHp === 205 && r.b.maxMp === 120 && r.b.mpStart === 72 && r.b.mpRegen === 2.8 && r.b.speed === 300 && r.b.atk0 === 18, '切换到小白龙后属性/攻击表错误', r.b);
    check(r.b.skill === '龙吟潮生' && r.b.cost === 32 && r.b.cd === 7 && r.b.dodge === '游龙步' && r.b.passive === '龙鳞', '小白龙技能/闪避/被动未同步', r.b);
    check(r.b.slots[0].includes('游龙四式') && r.b.slots[1].includes('龙吟潮生') && r.b.slots[1].includes('32灵力') && r.b.slots[2].includes('游龙步'), 'HUD 技能槽未随小白龙切换', r.b.slots);
    check(r.bad === false && r.back === true && r.x.hero === 'xuanyuan' && r.x.maxHp === 240 && r.x.atk0 === 20 && r.x.skill === '流火棍' && r.x.dodge === '踏云步', '切回玄猿后数据未恢复 V0.2 基线', r.x);
    check(r.x.slots[0].includes('破军四式') && r.x.slots[1].includes('流火棍') && r.x.slots[1].includes('28灵力') && r.x.slots[2].includes('踏云步'), 'HUD 技能槽未随玄猿恢复', r.x.slots);

    await page.evaluate(() => ZMXY_APP.game.setHero('wukong'));
    await startPrologue(page);
    await page.click('#btnEnter'); await waitState(page, 'playing');
    await page.waitForFunction(() => { const h = ZMXY_APP.renderer.hud; return h._panelHero === 'wukong' && h._abilityCacheHero === 'wukong'; }, { timeout: 1500 }).catch(() => {});
    r = await page.evaluate(() => {
      const A = ZMXY_APP, g = A.game, p = g.player, h = A.renderer.hud;
      return {
        hero: g.heroId, panelHero: h._panelHero, abilityHero: h._abilityCacheHero,
        setHeroPlaying: g.setHero('bailong'), setStagePlaying: g.setStage('0-1'),
        afterHero: g.heroId, state: g.state
      };
    });
    check(r.hero === 'wukong' && r.panelHero === 'wukong' && r.abilityHero === 'wukong', '战斗中 HUD 面板/技能槽未按孙悟空重建', r);
    check(r.setHeroPlaying === false && r.setStagePlaying === false && r.afterHero === 'wukong', '战斗中不应允许 setHero/setStage', r);
    await page.keyboard.press('Escape'); await waitState(page, 'paused'); await sleep(80);
    r = await page.evaluate(() => ({ pausedHero: ZMXY_APP.game.setHero('bailong'), hero: ZMXY_APP.game.heroId }));
    check(r.pausedHero === false && r.hero === 'wukong', '暂停中不应允许切换角色', r);
    await page.keyboard.press('Escape'); await waitState(page, 'playing');
    await page.keyboard.press('Escape'); await waitState(page, 'paused');
    await page.click('#btnPauseMenu'); await waitState(page, 'menu'); await sleep(80);
    r = await page.evaluate(() => ({ menuSet: ZMXY_APP.game.setHero('bailong'), hero: ZMXY_APP.game.heroId }));
    check(r.menuSet === true && r.hero === 'bailong', '返回菜单后应可切换角色', r);
    await page.evaluate(() => ZMXY_APP.game.setHero('xuanyuan'));
  });

  /* ============================================================
     CHAR-02 · C-WK-01/02：悟空四段、斗势叠层/上限/刷新/8s 归零、完美闪避与重置边界
     ============================================================ */
  await reporter.group('CHAR-02 斗势：悟空四段 20/23/29/49、第4段+1、完美闪避+6灵/+1层、上限3/刷新/8s归零、受伤不清零/重置清零', async () => {
    await page.evaluate(() => ZMXY_APP.game.setHero('wukong'));
    await startPrologue(page);
    await page.click('#btnEnter'); await waitState(page, 'playing');
    await page.waitForFunction(() => ZMXY_APP.game.player.heroId === 'wukong' && ZMXY_APP.game.enemies.length >= 2, { timeout: 3000 }).catch(() => {});
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      window.__heroTestUpdate = g.update;
      g.update = function () {};
      g.enemies.length = 0;
      p.x = 300; p.y = Z.GROUND; p.face = 1; p.vx = 0; p.vy = 0; p.onGround = true;
      p.action = null; p.actionTime = 0; p.invuln = 0; p.hp = p.maxHp;
      function target(defense, x) {
        const e = Z.spawnEnemy(g, 'scout', x);
        e.x = x; e.y = Z.GROUND; e.vx = 0; e.vy = 0; e.onGround = true;
        e.maxHp = 9999; e.hp = e.maxHp; e.defense = defense; e.invuln = 0;
        e.state = 'idle'; e.cooldown = 999; e.idleDuration = 999; e.armor = true; e.dropChance = 0; e.poise = 0;
        g.enemies.push(e);
        return e;
      }
      function clear() { g.enemies.length = 0; }
      function setStacks(n) { p.heroState.stacks = n; p.heroState.stackTimer = n > 0 ? 8.0 : 0; }
      function hitDef(stage) {
        p.action = null; p.actionTime = 0;
        p.startAttack(stage);
        g.playerMeleeHit(p, p.attacks[stage - 1], new Set(), { stage: stage });
      }
      const damages = [];
      for (let stage = 1; stage <= 4; stage++) {
        setStacks(0); clear();
        const e = target(1, p.x + 80);
        hitDef(stage);
        damages.push(e.maxHp - e.hp);
      }
      const after4 = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };

      setStacks(0); clear();
      const m1 = target(1, p.x + 70), m2 = target(1, p.x + 120);
      hitDef(4);
      const multi4 = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer, d1: m1.maxHp - m1.hp, d2: m2.maxHp - m2.hp };

      setStacks(0); p.mp = 40; p.dodgeRewarded = false; p.action = null; p.hp = p.maxHp; p.invuln = 0;
      p.onDodgeSuccess();
      const dodge = { mp: p.mp, stacks: p.heroState.stacks, timer: p.heroState.stackTimer };

      p.mp = 40; p.dodgeRewarded = false; p.onDodgeSuccess();
      p.dodgeRewarded = false; p.onDodgeSuccess();
      p.dodgeRewarded = false; p.onDodgeSuccess();
      const cap = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };
      const H = Z.HERO_HOOKS.wukong;
      H.update(p, 5.0);
      const mid = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };
      p.dodgeRewarded = false; p.onDodgeSuccess();
      const refreshed = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };
      H.update(p, 7.9);
      const near = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };
      H.update(p, 0.11);
      const expired = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };

      setStacks(2); p.action = null; p.hp = p.maxHp; p.invuln = 0;
      p.takeHit(10, p.x + 20, {}, g);
      const hurt = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };

      p.reset(300);
      const reset = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };
      setStacks(2); p.action = null; p.hp = 1; p.invuln = 0;
      p.takeHit(10, p.x + 20, {}, g);
      const deadAction = p.action;
      H.update(p, 0.016);
      const dead = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };
      p.reset(300);

      setStacks(3); clear(); const e3 = target(1, p.x + 80); hitDef(1);
      const threeStackHit = e3.maxHp - e3.hp;
      setStacks(1); clear(); const e1 = target(1, p.x + 80); hitDef(1);
      const oneStackHit = e1.maxHp - e1.hp;
      setStacks(3);
      let hudDrawn = false;
      try { A.renderer.hud._passive(A.renderer.ctx, g); hudDrawn = true; } catch (err) { hudDrawn = false; }
      return { damages, after4, multi4, dodge, cap, mid, refreshed, near, expired, hurt, reset, deadAction, dead, threeStackHit, oneStackHit, hudDrawn };
    });
    check(r.damages.join('/') === '20/23/29/49', 'C-WK-01：悟空四段对 1 防伤害应为 20/23/29/49', r.damages);
    check(r.after4.stacks === 1 && r.after4.timer === 8, 'C-WK-01：第 4 段命中后应斗势 1 层且计时 8 秒', r.after4);
    check(r.multi4.stacks === 1 && r.multi4.d1 === 49 && r.multi4.d2 === 49, 'C-WK-01：同一次第 4 段命中多目标最多只 +1 层，且都按命中前 0 层结算 49', r.multi4);
    check(r.dodge.mp === 46 && r.dodge.stacks === 1 && r.dodge.timer === 8, 'C-WK-02：完美闪避应 +6 灵、+1 斗势并刷新 8 秒', r.dodge);
    check(r.cap.stacks === 3 && r.mid.stacks === 3 && Math.abs(r.mid.timer - 3) < 1e-6, 'C-WK-02：斗势上限应为 3 层且计时正常递减', { cap: r.cap, mid: r.mid });
    check(r.refreshed.stacks === 3 && r.refreshed.timer === 8, 'C-WK-02：满层再次获得应刷新 8 秒', r.refreshed);
    check(r.near.stacks === 3 && r.near.timer > 0 && r.expired.stacks === 0 && r.expired.timer === 0, 'C-WK-02：8 秒后斗势应归零', { near: r.near, expired: r.expired });
    check(r.hurt.stacks === 2, '受伤不应主动清除斗势', r.hurt);
    check(r.reset.stacks === 0 && r.reset.timer === 0, '重置战斗应清除斗势', r.reset);
    check(r.deadAction === 'dead' && r.dead.stacks === 0 && r.dead.timer === 0, '角色死亡后斗势应清零', r.dead);
    check(r.oneStackHit === 21 && r.threeStackHit === 23, '斗势每层 +4% 最终伤害未生效（1 层/3 层对 1 防应 21/23）', { one: r.oneStackHit, three: r.threeStackHit });
    check(r.hudDrawn, '斗势 HUD 被动区绘制报错');
  });

  /* ============================================================
     CHAR-02 · C-WK-03：千钧一棒 3 层对 4 防 = 81；首次命中清层；未命中不消耗；同次多目标旧层数
     ============================================================ */
  await reporter.group('CHAR-02 千钧一棒：3 层对 4 防=81、首次命中清层、未命中不消耗、同次多目标按旧层数', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      g.enemies.length = 0;
      function target(defense, x) {
        const e = Z.spawnEnemy(g, 'scout', x);
        e.x = x; e.y = Z.GROUND; e.vx = 0; e.vy = 0; e.onGround = true;
        e.maxHp = 9999; e.hp = e.maxHp; e.defense = defense; e.invuln = 0;
        e.state = 'idle'; e.cooldown = 999; e.idleDuration = 999; e.armor = true; e.dropChance = 0; e.poise = 0;
        g.enemies.push(e);
        return e;
      }
      function clear() { g.enemies.length = 0; }
      function setStacks(n) { p.heroState.stacks = n; p.heroState.stackTimer = n > 0 ? 8.0 : 0; }
      function startSkill() {
        p.action = null; p.actionTime = 0; p.mp = 100; p.skillCooldown = 0; p.skillBuffer = 0; p.invuln = 0;
        p._tryStartSkill(false);
      }
      function skillHit() { g.playerMeleeHit(p, p.skill, new Set(), { skill: true }); }

      clear(); setStacks(3);
      const e = target(4, p.x + 80);
      startSkill(); skillHit();
      const single = { dmg: e.maxHp - e.hp, stacks: p.heroState.stacks, timer: p.heroState.stackTimer };

      clear(); setStacks(3);
      const a = target(4, p.x + 70), b = target(4, p.x + 120);
      startSkill(); skillHit();
      const multi = { a: a.maxHp - a.hp, b: b.maxHp - b.hp, stacks: p.heroState.stacks, timer: p.heroState.stackTimer };

      clear(); setStacks(3);
      startSkill(); skillHit();
      const miss = { stacks: p.heroState.stacks, timer: p.heroState.stackTimer };

      clear(); setStacks(0);
      const c = target(4, p.x + 80);
      startSkill(); skillHit();
      const zero = { dmg: c.maxHp - c.hp, stacks: p.heroState.stacks };

      clear(); setStacks(3);
      const d = target(4, p.x + 80);
      startSkill(); skillHit();
      const first = d.maxHp - d.hp;
      const e2 = target(4, p.x + 120);
      skillHit();
      const repeat = { dmg1: first, dmg2: e2.maxHp - e2.hp, stacks: p.heroState.stacks };

      return { single, multi, miss, zero, repeat };
    });
    check(r.single.dmg === 81 && r.single.stacks === 0 && r.single.timer === 0, 'C-WK-03：3 层千钧一棒对 4 防应 = 81，并在首次命中后清层', r.single);
    check(r.multi.a === 81 && r.multi.b === 81 && r.multi.stacks === 0, 'C-WK-03：同次技能多目标都应吃命中前 3 层并清层', r.multi);
    check(r.miss.stacks === 3 && r.miss.timer === 8, 'C-WK-03：技能未命中不应消耗斗势', r.miss);
    check(r.zero.dmg === 48 && r.zero.stacks === 0, 'C-WK-03：清层后千钧一棒对 4 防应回到 48', r.zero);
    check(r.repeat.dmg1 === 81 && r.repeat.dmg2 === 81 && r.repeat.stacks === 0, 'C-WK-03：同一技能跨帧多目标仍应按旧层数 81', r.repeat);
  });

  /* ============================================================
     CHAR-03 · 孙悟空程序化美术/音效：HERO_ART、全套状态、残影、头像、音效分支
     ============================================================ */
  await reporter.group('CHAR-03 悟空美术/音效：HERO_ART 注册、全套状态与残影绘制无错、头像像素非空、悟空专属音效与斗势提示音', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      const art = Z.HERO_ART && Z.HERO_ART.wukong;
      const out = {
        hasArt: !!(art && typeof art.draw === 'function' && typeof art.portrait === 'function'),
        hasHead: typeof Z.Actors.drawWukongHead === 'function',
        errors: [], states: [], portraitPixels: 0, calls: [], hookCalls: []
      };
      g.enemies.length = 0;
      const canvas = document.createElement('canvas');
      canvas.width = 520; canvas.height = 440;
      const ctx = canvas.getContext('2d');
      function drawState(name, patch) {
        p.x = 240; p.y = 300; p.face = 1; p.vx = 0; p.vy = 0; p.onGround = true;
        p.action = null; p.actionTime = 0; p.attackStage = 0; p.deadTime = 0; p.animTime = 1; p.runTime = .5; p.invuln = 0;
        p.heroState.stacks = 3; p.heroState.stackTimer = 8;
        if (patch) for (const k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) p[k] = patch[k];
        try { art.draw(ctx, p, {}); out.states.push(name); } catch (err) { out.errors.push(name + ': ' + err.message); }
      }
      try {
        drawState('idle');
        drawState('run', { vx: 320 });
        drawState('jump', { onGround: false, vy: -400 });
        drawState('fall', { onGround: false, vy: 400 });
        for (let s = 1; s <= 4; s++) drawState('attack' + s, { action: 'attack', attackStage: s, actionTime: (p.attacks[s - 1].hitStart + p.attacks[s - 1].hitEnd) / 2 });
        drawState('skill', { action: 'skill', actionTime: (p.skill.hitStart + p.skill.hitEnd) / 2 });
        drawState('dodge', { action: 'dodge', actionTime: .12 });
        drawState('hurt', { action: 'hurt', actionTime: .12 });
        drawState('dead', { action: 'dead', deadTime: .25 });
        p.action = 'dodge'; p.actionTime = .12; p.deadTime = 0; p.onGround = true; p.y = 300;
        try { art.draw(ctx, p, { ghost: true, alpha: .3 }); out.states.push('ghost'); } catch (err) { out.errors.push('ghost: ' + err.message); }
      } catch (err) { out.errors.push('setup: ' + err.message); }
      const pc = document.createElement('canvas'); pc.width = 128; pc.height = 128;
      const pctx = pc.getContext('2d');
      try {
        pctx.save(); pctx.translate(64, 68); pctx.scale(2, 2); art.portrait(pctx); pctx.restore();
        const data = pctx.getImageData(0, 0, 128, 128).data;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) out.portraitPixels++;
      } catch (err) { out.errors.push('portrait: ' + err.message); }

      const origPlay = g.audio.play;
      g.audio.play = function (name, opts) { out.calls.push(name); return origPlay.apply(this, arguments); };
      try {
        g.audio.play('swing', { stage: 4, heroId: 'wukong' });
        g.audio.play('hit', { heavy: true, heroId: 'wukong' });
        g.audio.play('skill', { heroId: 'wukong' });
        g.audio.play('dodge', { heroId: 'wukong' });
        g.audio.play('dodgePerfect', { heroId: 'wukong' });
        g.audio.play('doushiUp');
        g.audio.play('doushiConsume');
      } catch (err) { out.errors.push('audio: ' + err.message); }

      try {
        p.heroState.stacks = 0; p.heroState.stackTimer = 0; p.action = null; p.dodgeRewarded = false; p.invuln = 0;
        p.onDodgeSuccess();
        const t = Z.spawnEnemy(g, 'scout', p.x + 80);
        t.x = p.x + 80; t.y = Z.GROUND; t.maxHp = 9999; t.hp = 9999; t.defense = 4; t.invuln = 0; t.state = 'idle'; t.cooldown = 999; t.idleDuration = 999; t.armor = true; t.dropChance = 0; t.poise = 0;
        g.enemies.push(t);
        p.y = Z.GROUND; p.heroState.stacks = 3; p.heroState.stackTimer = 8; p.action = null; p.actionTime = 0; p.mp = 100; p.skillCooldown = 0; p.skillBuffer = 0;
        p._tryStartSkill(false);
        g.playerMeleeHit(p, p.skill, new Set(), { skill: true });
      } catch (err) { out.errors.push('hook-audio: ' + err.message); }
      g.audio.play = origPlay;
      return out;
    });
    check(r.hasArt && r.hasHead, 'CHAR-03：应注册 Z.HERO_ART.wukong.draw/portrait 与 Actors.drawWukongHead', r);
    check(r.errors.length === 0 && r.states.length === 13, 'CHAR-03：悟空全套状态/残影绘制报错或遗漏', { states: r.states, errors: r.errors });
    check(r.portraitPixels > 100, 'CHAR-03：悟空 HUD 头像绘制为空', r.portraitPixels);
    const need = ['swing', 'hit', 'skill', 'dodge', 'dodgePerfect', 'doushiUp', 'doushiConsume'];
    check(need.every(function (n) { return r.calls.indexOf(n) !== -1; }), 'CHAR-03：悟空专属/斗势音效分支未触发', r.calls);
    check(r.calls.filter(function (n) { return n === 'doushiUp'; }).length >= 2 && r.calls.filter(function (n) { return n === 'doushiConsume'; }).length >= 2, 'CHAR-03：完美闪避/技能清层应触发斗势提示音', r.calls);
  });

  await page.evaluate(() => {
    const A = window.ZMXY_APP, g = A.game;
    g.toMenu();
    if (window.__heroTestUpdate) g.update = window.__heroTestUpdate;
    delete window.__heroTestUpdate;
    g.setHero('xuanyuan');
  });

  /* ============================================================
     CHAR-04 · C-BL-01/02：小白龙四段/技能与潮湿
     ============================================================ */
  await page.evaluate(() => ZMXY_APP.game.setHero('bailong'));
  await startPrologue(page);
  await page.click('#btnEnter'); await waitState(page, 'playing');
  await page.waitForFunction(() => ZMXY_APP.game.player.heroId === 'bailong' && ZMXY_APP.game.enemies.length >= 2, { timeout: 3000 }).catch(() => {});

  await reporter.group('CHAR-04 潮湿：小白龙四段 17/20/26/42、技能耗32/冷却7、本次40不吃潮湿、后续18→19、移速×0.8/4s刷新与到期、无敌目标不挂潮湿', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      window.__heroTestUpdate = g.update;
      g.update = function () {};
      g.enemies.length = 0;
      p.x = 300; p.y = Z.GROUND; p.face = 1; p.vx = 0; p.vy = 0; p.onGround = true;
      p.action = null; p.actionTime = 0; p.invuln = 0; p.hp = p.maxHp;
      function target(defense, x) {
        const e = Z.spawnEnemy(g, 'scout', x);
        e.x = x; e.y = Z.GROUND; e.vx = 0; e.vy = 0; e.onGround = true;
        e.maxHp = 9999; e.hp = 9999; e.defense = defense; e.invuln = 0;
        e.state = 'idle'; e.cooldown = 999; e.idleDuration = 999; e.armor = true; e.dropChance = 0; e.poise = 0;
        g.enemies.push(e);
        return e;
      }
      function clear() { g.enemies.length = 0; }
      function hitDef(stage) {
        p.action = null; p.actionTime = 0;
        p.startAttack(stage);
        g.playerMeleeHit(p, p.attacks[stage - 1], new Set(), { stage: stage });
      }
      const damages = [];
      for (let stage = 1; stage <= 4; stage++) {
        clear(); const e = target(1, p.x + 80);
        hitDef(stage);
        damages.push(e.maxHp - e.hp);
      }
      clear(); const e = target(0, p.x + 80);
      p.mp = 100; p.skillCooldown = 0; p.skillBuffer = 0; p.action = null; p.actionTime = 0;
      p._tryStartSkill(false);
      const skillStart = { mp: p.mp, cd: p.skillCooldown, action: p.action };
      g.playerMeleeHit(p, p.skill, new Set(), { skill: true });
      const skill = { dmg: e.maxHp - e.hp, wet: e.wetTime };
      const before = e.hp;
      hitDef(1);
      const wetHit = before - e.hp;
      const wetMove = e.moveSpeed;
      e.wetTime = 0; const dryMove = e.moveSpeed;

      e.hp = 9999; e.wetTime = 1; p.mp = 100; p.skillCooldown = 0; p.action = null; p.actionTime = 0;
      p._tryStartSkill(false); g.playerMeleeHit(p, p.skill, new Set(), { skill: true });
      const refreshed = e.wetTime;
      e._tick(3.9); const near = e.wetTime;
      e._tick(0.2); const expired = e.wetTime;
      const dryMove2 = e.moveSpeed;

      clear(); const inv = target(0, p.x + 80); inv.invuln = 1;
      p.mp = 100; p.skillCooldown = 0; p.action = null; p.actionTime = 0;
      p._tryStartSkill(false); g.playerMeleeHit(p, p.skill, new Set(), { skill: true });
      const invulnWet = inv.wetTime;

      clear(); const vis = target(0, p.x + 80); vis.wetTime = 4;
      let renderOk = false;
      try { A.renderer.draw(0.016); renderOk = true; } catch (err) { renderOk = false; }
      return { damages, skillStart, skill, wetHit, wetMove, dryMove, refreshed, near, expired, dryMove2, invulnWet, renderOk, speed: e.speed };
    });
    check(r.damages.join('/') === '17/20/26/42', 'C-BL-01：小白龙四段对 1 防应为 17/20/26/42', r.damages);
    check(r.skillStart.mp === 68 && r.skillStart.cd === 7 && r.skillStart.action === 'skill', 'C-BL-01：龙吟潮生应耗 32 灵、冷却 7 秒', r.skillStart);
    check(r.skill.dmg === 40 && r.skill.wet === 4, 'C-BL-02：技能本次伤害应为 40 且命中后挂潮湿 4 秒', r.skill);
    check(r.wetHit === 19, 'C-BL-02：潮湿目标后续 18 伤害应变为 19', r.wetHit);
    check(Math.abs(r.wetMove - r.speed * 0.8) < 1e-6 && Math.abs(r.dryMove - r.speed) < 1e-6, 'C-BL-02：潮湿目标移速应 ×0.8', { wet: r.wetMove, dry: r.dryMove, speed: r.speed });
    check(r.refreshed === 4 && Math.abs(r.near - 0.1) < 1e-6 && r.expired === 0 && Math.abs(r.dryMove2 - r.speed) < 1e-6, 'C-BL-02：潮湿应刷新 4 秒、计时归零后解除', { refreshed: r.refreshed, near: r.near, expired: r.expired });
    check(r.invulnWet === 0, 'C-BL-02：无敌目标不应被挂潮湿', r.invulnWet);
    check(r.renderOk, 'C-BL-02：潮湿目标状态绘制报错');
  });

  /* ============================================================
     CHAR-04 · C-BL-03：龙鳞护盾、18 秒充能、重置与边界
     ============================================================ */
  await reporter.group('CHAR-04 龙鳞：开局1盾、挡伤害/致死、无 hurt/承伤、0.35s 无敌、18s 充能、闪避不掉盾、重置与循环', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      const H = Z.HERO_HOOKS.bailong;
      g.enemies.length = 0;
      p.action = null; p.hp = p.maxHp; p.invuln = 0;
      p.heroState.shield = 1; p.heroState.shieldRecharge = 0;
      const audioCalls = [];
      const origPlay = g.audio.play;
      g.audio.play = function (name, opts) { audioCalls.push(name); return origPlay.apply(this, arguments); };
      const dmg0 = g.stats.damageTaken;
      const hp0 = p.hp;
      const r1 = p.takeHit(10, p.x + 20, {}, g);
      const after1 = { res: r1, hp: p.hp, shield: p.heroState.shield, recharge: p.heroState.shieldRecharge, invuln: p.invuln, action: p.action, damageTaken: g.stats.damageTaken };
      const r2 = p.takeHit(10, p.x + 20, {}, g);
      const after2 = { res: r2, hp: p.hp, shield: p.heroState.shield, invuln: p.invuln };
      p.invuln = 0; p.action = null;
      const r3 = p.takeHit(10, p.x + 20, {}, g);
      const after3 = { res: r3, hp: p.hp, damageTaken: g.stats.damageTaken, action: p.action };

      p.hp = 1; p.invuln = 0; p.action = null; p.heroState.shield = 1; p.heroState.shieldRecharge = 0;
      const rL = p.takeHit(999, p.x + 20, {}, g);
      const lethal = { res: rL, hp: p.hp, shield: p.heroState.shield, recharge: p.heroState.shieldRecharge };

      p.heroState.shield = 0; p.heroState.shieldRecharge = 18;
      H.update(p, 17.9);
      const near = { shield: p.heroState.shield, recharge: p.heroState.shieldRecharge };
      H.update(p, 0.2);
      const full = { shield: p.heroState.shield, recharge: p.heroState.shieldRecharge };
      H.update(p, 5);
      const noAccum = { shield: p.heroState.shield, recharge: p.heroState.shieldRecharge };

      p.invuln = 0; p.action = null; p.hp = p.maxHp;
      const r4 = p.takeHit(10, p.x + 20, {}, g);
      const secondBreak = { res: r4, shield: p.heroState.shield, recharge: p.heroState.shieldRecharge };
      H.update(p, 18.1);
      const secondFull = { shield: p.heroState.shield, recharge: p.heroState.shieldRecharge };

      p.action = 'dodge'; p.actionTime = 0; p.invuln = 0; p.dodgeRewarded = false;
      p.heroState.shield = 1; p.heroState.shieldRecharge = 0; p.hp = p.maxHp;
      const rD = p.takeHit(10, p.x + 20, {}, g);
      const dodge = { res: rD, shield: p.heroState.shield, recharge: p.heroState.shieldRecharge, action: p.action };
      p.action = null;

      p.heroState.shield = 0; p.heroState.shieldRecharge = 10;
      p.reset(300);
      const reset = { shield: p.heroState.shield, recharge: p.heroState.shieldRecharge };

      let hudOk = true;
      try {
        p.heroState.shield = 1; A.renderer.hud._passive(A.renderer.ctx, g);
        p.heroState.shield = 0; p.heroState.shieldRecharge = 7; A.renderer.hud._passive(A.renderer.ctx, g);
      } catch (err) { hudOk = false; }
      g.audio.play = origPlay;
      return { dmg0, hp0, after1, after2, after3, lethal, near, full, noAccum, secondBreak, secondFull, dodge, reset, hudOk, audioCalls };
    });
    check(r.after1.res === 'blocked' && r.after1.hp === r.hp0 && r.after1.shield === 0 && r.after1.recharge === 18 && r.after1.invuln >= 0.35 && r.after1.action !== 'hurt' && r.after1.damageTaken === r.dmg0, 'C-BL-03：首击应由龙鳞完全格挡（无 hurt/承伤，0.35s 无敌，18s 充能）', r.after1);
    check(r.after2.res === 'avoid' && r.after2.shield === 0, 'C-BL-03：0.35s 无敌内后续判定不应再次掉血', r.after2);
    check(r.after3.res === 'hit' && r.after3.damageTaken === r.dmg0 + 10, 'C-BL-03：护盾破碎且无敌结束后应正常扣血并写承伤', r.after3);
    check(r.lethal.res === 'blocked' && r.lethal.hp === 1 && r.lethal.shield === 0, 'C-BL-03：龙鳞应挡住致命伤', r.lethal);
    check(r.near.shield === 0 && Math.abs(r.near.recharge - 0.1) < 1e-6 && r.full.shield === 1 && r.full.recharge === 0, 'C-BL-03：18 秒充能应归零后恢复 1 层盾', { near: r.near, full: r.full });
    check(r.noAccum.shield === 1 && r.noAccum.recharge === 0, 'C-BL-03：有盾时不应累计充能冷却', r.noAccum);
    check(r.secondBreak.res === 'blocked' && r.secondBreak.shield === 0 && r.secondBreak.recharge === 18 && r.secondFull.shield === 1, 'C-BL-03：一场战斗应可多次破盾并重新充能', { secondBreak: r.secondBreak, secondFull: r.secondFull });
    check(r.dodge.res === 'avoid' && r.dodge.shield === 1 && r.dodge.recharge === 0, 'C-BL-03：闪避无敌穿过攻击不应消耗龙鳞', r.dodge);
    check(r.reset.shield === 1 && r.reset.recharge === 0, 'C-BL-03：重置战斗应恢复 1 层满盾', r.reset);
    check(r.hudOk && r.audioCalls.indexOf('longlinBreak') !== -1 && r.audioCalls.indexOf('longlinReady') !== -1, 'C-BL-03：龙鳞 HUD 绘制/破裂与回充音效异常', { hudOk: r.hudOk, audioCalls: r.audioCalls });
  });

  /* ============================================================
     CHAR-05 · 小白龙程序化美术/音效：HERO_ART、全套状态、残影、头像、音效分支
     ============================================================ */
  await reporter.group('CHAR-05 小白龙美术/音效：HERO_ART 注册、全套状态与残影绘制无错、头像像素非空、小白龙专属音效分支', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, A = window.ZMXY_APP, g = A.game, p = g.player;
      const art = Z.HERO_ART && Z.HERO_ART.bailong;
      const out = {
        hasArt: !!(art && typeof art.draw === 'function' && typeof art.portrait === 'function'),
        hasHead: typeof Z.Actors.drawBailongHead === 'function',
        errors: [], states: [], portraitPixels: 0, calls: []
      };
      const canvas = document.createElement('canvas');
      canvas.width = 520; canvas.height = 440;
      const ctx = canvas.getContext('2d');
      function drawState(name, patch) {
        p.x = 240; p.y = 300; p.face = 1; p.vx = 0; p.vy = 0; p.onGround = true;
        p.action = null; p.actionTime = 0; p.attackStage = 0; p.deadTime = 0; p.animTime = 1; p.runTime = .5; p.invuln = 0;
        p.heroState.shield = 1; p.heroState.shieldRecharge = 0;
        if (patch) for (const k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) p[k] = patch[k];
        try { art.draw(ctx, p, {}); out.states.push(name); } catch (err) { out.errors.push(name + ': ' + err.message); }
      }
      try {
        drawState('idle');
        drawState('run', { vx: 300 });
        drawState('jump', { onGround: false, vy: -400 });
        drawState('fall', { onGround: false, vy: 400 });
        for (let s = 1; s <= 4; s++) drawState('attack' + s, { action: 'attack', attackStage: s, actionTime: (p.attacks[s - 1].hitStart + p.attacks[s - 1].hitEnd) / 2 });
        drawState('skill', { action: 'skill', actionTime: (p.skill.hitStart + p.skill.hitEnd) / 2 });
        drawState('dodge', { action: 'dodge', actionTime: .12 });
        drawState('hurt', { action: 'hurt', actionTime: .12 });
        drawState('dead', { action: 'dead', deadTime: .25 });
        p.action = 'dodge'; p.actionTime = .12; p.deadTime = 0; p.onGround = true; p.y = 300;
        try { art.draw(ctx, p, { ghost: true, alpha: .3 }); out.states.push('ghost'); } catch (err) { out.errors.push('ghost: ' + err.message); }
      } catch (err) { out.errors.push('setup: ' + err.message); }
      const pc = document.createElement('canvas'); pc.width = 128; pc.height = 128;
      const pctx = pc.getContext('2d');
      try {
        pctx.save(); pctx.translate(64, 68); pctx.scale(2, 2); art.portrait(pctx); pctx.restore();
        const data = pctx.getImageData(0, 0, 128, 128).data;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) out.portraitPixels++;
      } catch (err) { out.errors.push('portrait: ' + err.message); }

      const origPlay = g.audio.play;
      g.audio.play = function (name, opts) { out.calls.push(name); return origPlay.apply(this, arguments); };
      try {
        g.audio.play('swing', { stage: 4, heroId: 'bailong' });
        g.audio.play('hit', { heavy: true, heroId: 'bailong' });
        g.audio.play('skill', { heroId: 'bailong' });
        g.audio.play('dodge', { heroId: 'bailong' });
        g.audio.play('dodgePerfect', { heroId: 'bailong' });
        g.audio.play('longlinBreak');
        g.audio.play('longlinReady');
        g.audio.play('wetApply');
      } catch (err) { out.errors.push('audio: ' + err.message); }
      g.audio.play = origPlay;
      return out;
    });
    check(r.hasArt && r.hasHead, 'CHAR-05：应注册 Z.HERO_ART.bailong.draw/portrait 与 Actors.drawBailongHead', r);
    check(r.errors.length === 0 && r.states.length === 13, 'CHAR-05：小白龙全套状态/残影绘制报错或遗漏', { states: r.states, errors: r.errors });
    check(r.portraitPixels > 100, 'CHAR-05：小白龙 HUD 头像绘制为空', r.portraitPixels);
    const need = ['swing', 'hit', 'skill', 'dodge', 'dodgePerfect', 'longlinBreak', 'longlinReady', 'wetApply'];
    check(need.every(function (n) { return r.calls.indexOf(n) !== -1; }), 'CHAR-05：小白龙专属/龙鳞/潮湿音效分支未触发', r.calls);
  });

  await page.evaluate(() => {
    const A = window.ZMXY_APP, g = A.game;
    g.toMenu();
    if (window.__heroTestUpdate) g.update = window.__heroTestUpdate;
    delete window.__heroTestUpdate;
    g.setHero('xuanyuan');
  });

  /* ============================================================
     4. 选人 UI：主菜单/大地图入口、卡片信息、焦点/Escape、持久化、简报同步
     ============================================================ */
  await reporter.group('选人 UI：主菜单/地图入口、三张卡、键盘选择、Escape 归还焦点、刷新保持、简报同步', async () => {
    await page.evaluate(() => ZMXY_APP.game.toMenu()); await waitState(page, 'menu'); await sleep(80);
    await page.click('#btnHeroes'); await sleep(140);
    let r = await page.evaluate(() => ({
      ui: ZMXY_APP.ui.current, hidden: document.getElementById('screen-heroes').hidden,
      cards: [...document.querySelectorAll('#heroCards .hero-card')].map((c) => ({ id: c.dataset.hero, text: c.innerText.replace(/\s+/g, ' '), pressed: c.getAttribute('aria-pressed'), cls: c.className })),
      portraits: [...document.querySelectorAll('#heroCards canvas[data-hero-portrait]')].map((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return { id: c.dataset.heroPortrait, w: c.width, h: c.height, pixels: n }; }),
      focus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.hero : null,
      overflowX: document.documentElement.scrollWidth - innerWidth
    }));
    check(r.ui === 'heroes' && r.hidden === false, '主菜单角色按钮未打开选人屏', r);
    check(r.cards.length === 3 && r.cards.map((c) => c.id).join() === 'xuanyuan,wukong,bailong', '选人屏应展示三名行者', r.cards);
    check(r.portraits.some((c) => c.id === 'xuanyuan' && c.w === 84 && c.h === 84 && c.pixels > 100) && r.portraits.some((c) => c.id === 'wukong' && c.w === 84 && c.h === 84 && c.pixels > 100) && r.portraits.some((c) => c.id === 'bailong' && c.w === 84 && c.h === 84 && c.pixels > 100), '选人卡未绘制玄猿/悟空/小白龙程序化头像', r.portraits);
    check(r.cards[0].pressed === 'true' && r.cards[1].pressed === 'false' && r.cards[2].pressed === 'false' && r.cards[0].cls.includes('is-selected'), '新档默认选中玄猿', r.cards);
    check(r.cards[0].text.includes('破军四式') && r.cards[0].text.includes('流火棍') && r.cards[0].text.includes('踏云步') && r.cards[0].text.includes('巡山行者'), '玄猿卡片信息不完整', r.cards[0].text);
    check(r.cards[1].text.includes('如意四式') && r.cards[1].text.includes('千钧一棒') && r.cards[1].text.includes('斗势') && r.cards[2].text.includes('龙吟潮生') && r.cards[2].text.includes('龙鳞'), '悟空/小白龙卡片信息不完整', r.cards);
    check(r.focus === 'xuanyuan' && r.overflowX <= 1, '选人屏初始焦点应在当前行者或出现横向溢出', r);

    await page.click('#heroCards [data-hero="wukong"]'); await sleep(120);
    r = await page.evaluate(() => ({
      hero: ZMXY_APP.game.heroId, playerHero: ZMXY_APP.game.player.heroId, stored: ZMXY_APP.storage.getProgress().lastHeroId,
      pressed: [...document.querySelectorAll('#heroCards .hero-card')].map((c) => c.dataset.hero + ':' + c.getAttribute('aria-pressed')),
      focus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.hero : null
    }));
    check(r.hero === 'wukong' && r.playerHero === 'wukong' && r.stored === 'wukong', '点击悟空卡未切换并持久化', r);
    check(r.pressed.includes('wukong:true') && r.pressed.includes('xuanyuan:false') && r.focus === 'wukong', '选人后选中态/焦点错误', r);
    await page.keyboard.press('Escape'); await sleep(160);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, focus: document.activeElement.id, heroLine: document.getElementById('menuHeroLine').textContent, hero: ZMXY_APP.game.heroId }));
    check(r.ui === 'menu' && r.focus === 'btnHeroes' && r.heroLine.includes('孙悟空') && r.hero === 'wukong', '选人 Escape 未回主菜单/焦点未归还/行者行未更新', r);

    await page.focus('#btnHeroes'); await page.keyboard.press('Enter'); await sleep(140);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'heroes' && document.activeElement.dataset.hero === 'wukong'), '键盘打开选人屏应聚焦当前行者');
    await page.focus('#heroCards [data-hero="bailong"]'); await page.keyboard.press('Enter'); await sleep(120);
    check(await page.evaluate(() => ZMXY_APP.game.heroId === 'bailong' && ZMXY_APP.storage.getProgress().lastHeroId === 'bailong'), '键盘 Enter 未选择小白龙');
    await page.click('#btnHeroesBack'); await sleep(140);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'menu' && document.getElementById('menuHeroLine').textContent.includes('小白龙')), '选人返回按钮未回主菜单或未更新行者行');

    await reloadApp(page);
    r = await page.evaluate(() => ({
      hero: ZMXY_APP.game.heroId, playerHero: ZMXY_APP.game.player.heroId, maxHp: ZMXY_APP.game.player.maxHp,
      stored: ZMXY_APP.storage.getProgress().lastHeroId, heroLine: document.getElementById('menuHeroLine').textContent,
      worldHero: document.getElementById('worldHeroCard').innerText.replace(/\s+/g, ' ')
    }));
    check(r.hero === 'bailong' && r.playerHero === 'bailong' && r.maxHp === 205 && r.stored === 'bailong' && r.heroLine.includes('小白龙'), '刷新后角色选择未保持', r);
    check(r.worldHero.includes('小白龙') && r.worldHero.includes('西海龙子'), '刷新后大地图角色卡未同步小白龙', r.worldHero);

    await openWorld(page);
    await page.click('#worldHeroCard'); await sleep(160);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'heroes' && document.activeElement.dataset.hero === 'bailong'), '点击大地图角色卡未打开选人屏并聚焦当前行者');
    await page.click('#heroCards [data-hero="wukong"]'); await sleep(120);
    await page.click('#btnHeroesBack'); await sleep(160);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, hero: ZMXY_APP.game.heroId, worldHero: document.getElementById('worldHeroCard').innerText.replace(/\s+/g, ' ') }));
    check(r.ui === 'world' && r.hero === 'wukong' && r.worldHero.includes('孙悟空'), '从地图选人返回后地图角色卡未更新', r);
    await page.click('#worldNodes [data-world-chapter="prologue"]'); await sleep(220);
    await page.click('#worldDossier [data-world-enter]'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({
      heroLabel: document.getElementById('introHeroLabel').textContent, heroPerk: document.getElementById('introHeroPerk').textContent,
      title: document.getElementById('introTitle').textContent, hero: ZMXY_APP.game.heroId
    }));
    check(r.title === '落霞谷' && r.heroLabel === '孙悟空底牌' && r.heroPerk.includes('千钧一棒') && r.heroPerk.includes('筋斗步') && r.hero === 'wukong', '选人后简报角色底牌未同步', r);
    await page.keyboard.press('Escape'); await waitState(page, 'menu'); await sleep(160);
    await page.keyboard.press('Escape'); await sleep(200);
  });
  assertNoErrors(errors, '桌面角色测试页');
  await page.close();

  /* ============================================================
     5. 手机竖屏：角色按钮/卡片/选择/返回/地图角色卡/无溢出
     ============================================================ */
  const mobile = await openGame(browser, { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { clearStorage: true });
  const mp = mobile.page, mErrors = mobile.errors;
  await reporter.group('手机竖屏：选人屏三卡可触控、无横向溢出、选择持久化、地图角色卡同步', async () => {
    await mp.tap('#btnHeroes'); await sleep(180);
    let r = await mp.evaluate(() => ({
      ui: ZMXY_APP.ui.current, hidden: document.getElementById('screen-heroes').hidden,
      cards: [...document.querySelectorAll('#heroCards .hero-card')].map((c) => { const b = c.getBoundingClientRect(); return { id: c.dataset.hero, x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; }),
      overflowX: document.documentElement.scrollWidth - innerWidth,
      focus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.hero : null
    }));
    check(r.ui === 'heroes' && r.hidden === false && r.cards.length === 3, '手机角色按钮未打开三卡选人屏', r);
    check(r.cards.every((c) => c.w >= 300 && c.h >= 60 && c.x >= 0 && c.right <= 390), '手机选人卡尺寸/边界错误', r.cards);
    check(r.overflowX <= 1 && r.focus === 'xuanyuan', '手机选人屏出现横向溢出或初始焦点错误', r);
    await mp.tap('#heroCards [data-hero="wukong"]'); await sleep(160);
    r = await mp.evaluate(() => ({ hero: ZMXY_APP.game.heroId, stored: ZMXY_APP.storage.getProgress().lastHeroId, pressed: document.querySelector('#heroCards [data-hero="wukong"]').getAttribute('aria-pressed') }));
    check(r.hero === 'wukong' && r.stored === 'wukong' && r.pressed === 'true', '手机触屏选择孙悟空失败', r);
    await mp.evaluate(() => { const b = document.getElementById('btnHeroesBack'); if (b) b.scrollIntoView({ block: 'center' }); }); await sleep(80);
    await mp.tap('#btnHeroesBack'); await sleep(160);
    r = await mp.evaluate(() => ({ ui: ZMXY_APP.ui.current, line: document.getElementById('menuHeroLine').textContent }));
    check(r.ui === 'menu' && r.line.includes('孙悟空'), '手机选人返回主菜单失败或行者行未更新', r);
    await openWorld(mp, { touch: true });
    r = await mp.evaluate(() => ({ hero: document.getElementById('wmHeroCard').innerText.replace(/\s+/g, ' '), overflowX: document.documentElement.scrollWidth - innerWidth }));
    check(r.hero.includes('孙悟空') && r.hero.includes('齐天大圣') && r.overflowX <= 1, '手机大地图角色卡未同步孙悟空或出现溢出', r);
    await mp.tap('#wmHeroCard'); await sleep(180);
    check(await mp.evaluate(() => ZMXY_APP.ui.current === 'heroes' && document.activeElement.dataset.hero === 'wukong'), '手机点击大地图角色卡未打开选人屏');
    await mp.tap('#heroCards [data-hero="bailong"]'); await sleep(160);
    await mp.evaluate(() => { const b = document.getElementById('btnHeroesBack'); if (b) b.scrollIntoView({ block: 'center' }); }); await sleep(80);
    await mp.tap('#btnHeroesBack'); await sleep(180);
    r = await mp.evaluate(() => ({ ui: ZMXY_APP.ui.current, hero: ZMXY_APP.game.heroId, heroCard: document.getElementById('wmHeroCard').innerText.replace(/\s+/g, ' ') }));
    check(r.ui === 'world' && r.hero === 'bailong' && r.heroCard.includes('小白龙'), '手机从地图选小白龙返回后角色卡未更新', r);
    await mp.tap('#wmHeroCard'); await sleep(180);
    await mp.tap('#heroCards [data-hero="xuanyuan"]'); await sleep(160);
    await mp.evaluate(() => { const b = document.getElementById('btnHeroesBack'); if (b) b.scrollIntoView({ block: 'center' }); }); await sleep(80);
    await mp.tap('#btnHeroesBack'); await sleep(180);
    r = await mp.evaluate(() => ({ ui: ZMXY_APP.ui.current, hero: ZMXY_APP.game.heroId, stored: ZMXY_APP.storage.getProgress().lastHeroId, heroCard: document.getElementById('wmHeroCard').innerText.replace(/\s+/g, ' ') }));
    check(r.ui === 'world' && r.hero === 'xuanyuan' && r.stored === 'xuanyuan' && r.heroCard.includes('玄猿'), '手机从地图选回玄猿返回后角色卡未更新', r);
  });
  assertNoErrors(mErrors, '手机角色测试页');
  await mp.close();

  console.log('\n角色框架测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n角色框架测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
