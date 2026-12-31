/* 输入闭环自动通关：机器人只读取画面状态，通过触屏同一套虚拟输入 API 操作，
   不修改玩家/敌人血量、位置、伤害、冷却或波次状态，用于验证整关可在真实规则下通关。 */
import { launchBrowser, openGame, waitState, makeReporter, check, assertNoErrors, startPrologue, enterPrologueBattle, waitDialogue, skipDialogue, sleep } from './helpers.mjs';

const reporter = makeReporter();
let browser;

async function runHero(browser, heroId) {
  const opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;
  await page.evaluate((id) => ZMXY_APP.game.setHero(id), heroId);
  await startPrologue(page);
  await enterPrologueBattle(page, { settle: 0 });

  const res = await page.evaluate(() => {
    const A = window.ZMXY_APP, g = A.game, inp = A.input, Z = window.ZMXY, DT = Z.STEP, G = Z.GROUND;
    /* 关闭实时循环，仅按固定 60Hz 调用游戏 step；每个 step 前仍进入与触屏完全一致的输入 API。 */
    g.update = function () {};
    const held = { left: false, right: false };
    const setMove = (dir) => {
      const l = dir < 0, r = dir > 0;
      if (held.left !== l) { inp.setVirtual('left', l, 'bot'); held.left = l; }
      if (held.right !== r) { inp.setVirtual('right', r, 'bot'); held.right = r; }
    };
    const tap = (a) => { inp.setVirtual(a, false, 'bot'); inp.setVirtual(a, true, 'bot'); };
    const trace = [];
    let lastHp = g.player.hp;
    let frame = 0;
    const maxFrames = 60 * 260;
    for (; frame < maxFrames; frame++) {
      if (g.state !== 'playing') break;
      const p = g.player;
      if (frame % 120 === 0) trace.push({ t: +g.battleTime.toFixed(1), wave: g.director.phase, hp: Math.round(p.hp), kills: g.stats.kills, maxCombo: g.maxCombo });
      if (p.hp < lastHp) trace.push({ t: +g.battleTime.toFixed(1), hurt: Math.round(lastHp - p.hp), hp: Math.round(p.hp), wave: g.director.phase });
      lastHp = p.hp;

      const enemies = g.enemies.filter((e) => e.state !== 'dead');
      const bossAlive = g.getBoss() && g.getBoss().state !== 'dead' ? g.getBoss() : null;
      let target = bossAlive || null, best = 1e9;
      if (!target) {
        for (const e of enemies) { const d = Math.abs(e.x - p.x); if (d < best) { best = d; target = e; } }
      }
      const dirTo = target ? (target.x >= p.x ? 1 : -1) : (p.x < 560 ? 1 : -1);
      const dist = target ? Math.abs(target.x - p.x) : 0;
      let danger = false, jumpMove = false, dodgeDir = -dirTo;

      /* 与真人一样只读敌人当前状态/计时/位置，预判红光预警 */
      for (const e of enemies) {
        const ad = Math.abs(e.x - p.x);
        const facingMe = e.x > p.x ? e.face === -1 : e.face === 1;
        if (e.type === 'scout' && e.state === 'windup' && e.stateTime > 0.255 && ad < 165 && facingMe) danger = true;
        if (e.type === 'brute' && e.state === 'windup' && e.stateTime > 0.43 && ad < 190) jumpMove = true;
        if (e.type === 'brute' && e.state === 'attack' && e.stateTime < 0.16 && ad < 190) { danger = true; dodgeDir = (p.x < e.x ? -1 : 1); }
        if (e.boss) {
          const wind = e.phase === 1 ? 0.52 : e.phase === 2 ? 0.44 : 0.36;
          if (e.state === 'swipeWind' && e.stateTime > wind - 0.10 && ad < 255 && facingMe) { danger = true; dodgeDir = -dirTo; }
          else if (e.state === 'comboWind' && e.stateTime > 0.17 && ad < 245 && facingMe) { danger = true; dodgeDir = -dirTo; }
          else if (e.state === 'comboHit' && e.stateTime < 0.08 && ad < 235 && facingMe) { danger = true; dodgeDir = -dirTo; }
          if (e.state === 'slamAir') {
            const nearLanding = Math.abs(p.x - e.targetX) < 268;
            if (nearLanding && e.vy > 0 && e.y > G - 215) jumpMove = true;
            if (nearLanding && e.vy > 0 && e.y > G - 85) danger = true;
          }
          if (e.state === 'orbsWind' && e.stateTime > 0.48) jumpMove = true;
        }
      }
      for (const q of g.projectiles) {
        const rx = p.x - q.x, ry = (p.y - 55) - q.y;
        const d = Math.hypot(rx, ry);
        const closing = rx * q.vx + ry * q.vy;
        if (d < 155 && closing > 0) { danger = true; dodgeDir = -dirTo; jumpMove = false; }
      }

      if (danger && p.dodgeCooldown <= 0 && (p.onGround || p.airDodges > 0)) {
        const nextX = p.x + dodgeDir * 185;
        if (nextX < Z.LEFT + 28 || nextX > Z.RIGHT - 28) dodgeDir = -dodgeDir;
        setMove(dodgeDir); tap('dodge');
      } else if ((jumpMove || (danger && p.dodgeCooldown > 0)) && p.onGround) {
        setMove(p.x < 90 ? 1 : p.x > 1190 ? -1 : 0);
        tap('jump');
      } else if (target) {
        const standoff = target.boss ? 150 : (target.type === 'archer' ? 105 : 100);
        let move = 0;
        if (dist > standoff + 18) move = dirTo;
        else if (dist < standoff - 36) move = -dirTo;
        if (target.invuln > 0 || (target.boss && (target.state === 'roar' || target.state === 'intro'))) {
          move = dist < 250 ? -dirTo : 0;
        }
        setMove(move);
        if (target.invuln <= 0 && Math.abs(target.x - p.x) < (target.boss ? 178 : 124)) {
          const facing = target.x >= p.x ? 1 : -1;
          if (p.face === facing) {
            if (p.skillCooldown <= 0 && p.mp >= p.skill.cost && target.state !== 'slamAir' && !danger) tap('skill');
            else if (p.attackBuffer <= 0.03 && p.action !== 'skill') tap('attack');
          } else if (p.action === null) {
            setMove(facing);
          }
        }
      } else {
        setMove(dirTo);
      }

      g.step(DT);
      inp.endFrame();
      for (const a of ['jump', 'attack', 'skill', 'dodge']) inp.setVirtual(a, false, 'bot');
    }
    setMove(0);
    return {
      hero: g.heroId, frames: frame, state: g.state, time: +g.battleTime.toFixed(1), stats: g.stats,
      result: g.result ? { win: g.result.win, grade: g.result.grade, elapsed: g.result.elapsed, kills: g.result.kills, maxCombo: g.result.maxCombo, damageTaken: g.result.damageTaken, perfectDodges: g.result.perfectDodges } : null,
      records: A.storage.getStageRecord('0-1') || { clears: 0, bestCombo: 0, bestTime: null, bestGrade: '' },
      trace: trace.filter((x) => x.hurt || x.wave === 'boss').slice(0, 40)
    };
  });
  /* STORY-01：胜利后先进入战后对话；用真实跳过确认结束后才写入结算与解锁。 */
  await waitDialogue(page, 'after');
  await skipDialogue(page, { phase: 'after' });
  await waitState(page, 'victory');
  await sleep(120);
  const final = await page.evaluate(() => {
    const A = ZMXY_APP, r = A.game.result;
    return {
      state: A.game.state, ui: A.ui.current, title: document.getElementById('resultTitle').textContent,
      result: r ? { win: r.win, grade: r.grade, elapsed: r.elapsed, kills: r.kills, maxCombo: r.maxCombo, damageTaken: r.damageTaken, perfectDodges: r.perfectDodges } : null,
      records: A.storage.getStageRecord('0-1') || { clears: 0, bestCombo: 0, bestTime: null, bestGrade: '' }
    };
  });
  res.state = final.state; res.result = final.result; res.records = final.records;
  return { page, errors, res };
}

async function main() {
  browser = await launchBrowser();
  const heroes = ['xuanyuan', 'wukong', 'bailong'];
  for (const heroId of heroes) {
    const out = await runHero(browser, heroId);
    const page = out.page, res = out.res, errors = out.errors;
    await reporter.group('输入闭环自动通关（' + heroId + '）：只发操作输入，无任何规则/数值改写', async () => {
      check(res.hero === heroId, '自动通关未使用目标角色 ' + heroId, res.hero);
      check(res.state === 'victory', heroId + ' 自动通关未在 260 秒上限内获胜', { frames: res.frames, state: res.state, stats: res.stats, trace: res.trace });
      check(res.result && res.result.win === true && res.result.kills === 6, heroId + ' 结算未记录完整 6 个敌人击杀', res.result);
      check(res.stats.hits >= 25, heroId + ' 命中次数过少，流程未充分覆盖战斗', res.stats);
      check(res.stats.skillsUsed >= 4, heroId + ' 自动通关未使用技能', res.stats);
      check(res.stats.perfectDodges >= 1, heroId + ' 自动通关未触发无敌闪避', res.stats);
      check(res.stats.damageTaken <= 100, heroId + ' 自动通关承受伤害异常偏高（可能被连续击中）', res.stats);
      check(res.stats.elapsed < 240, heroId + ' 自动通关耗时超过 4 分钟', res.stats.elapsed);
      check(res.records.clears === 1 && res.records.bestCombo === res.result.maxCombo, heroId + ' 通关战绩未写入本地存储', res.records);
      check(await page.evaluate(() => ZMXY_APP.ui.current === 'result' && document.getElementById('resultTitle').textContent === '妖王伏诛'), heroId + ' 自动通关后未显示胜利结算');
    });
    assertNoErrors(errors, '自动通关页面（' + heroId + '）');
    console.log('\n自动通关摘要（' + heroId + '）：');
    console.log(JSON.stringify({ time: res.time + 's', grade: res.result.grade, kills: res.result.kills, maxCombo: res.result.maxCombo, perfectDodges: res.result.perfectDodges, damageTaken: res.result.damageTaken, hits: res.stats.hits, skillsUsed: res.stats.skillsUsed, pickups: res.stats.pickups }, null, 2));
    await page.close();
  }
  console.log('\n三角色自动通关测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n自动通关测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
