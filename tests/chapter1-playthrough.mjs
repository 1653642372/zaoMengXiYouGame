/* 第一章输入闭环自动通关：1-1 三波 → 1-2 巨灵神；机器人只发 input.setVirtual，不改数值/坐标/波次。 */
import { launchBrowser, openGame, waitForApp, waitState, makeReporter, check, assertNoErrors, sleep, openWorld } from './helpers.mjs';

const reporter = makeReporter();
let browser;

/* 在页面内按固定 60Hz 驱动真实游戏；只通过输入 API 发操作。 */
function botBattle(maxFrames) {
  const A = window.ZMXY_APP, g = A.game, inp = A.input, Z = window.ZMXY, DT = Z.STEP, G = Z.GROUND;
  g.update = function () {};
  const held = { left: false, right: false };
  const setMove = (dir) => {
    const l = dir < 0, r = dir > 0;
    if (held.left !== l) { inp.setVirtual('left', l, 'bot'); held.left = l; }
    if (held.right !== r) { inp.setVirtual('right', r, 'bot'); held.right = r; }
  };
  const tap = (a) => { inp.setVirtual(a, false, 'bot'); inp.setVirtual(a, true, 'bot'); };
  const trace = [];
  let lastHp = g.player.hp, frame = 0;
  for (; frame < maxFrames; frame++) {
    if (g.state !== 'playing') break;
    const p = g.player;
    if (frame % 180 === 0) trace.push({ t: +g.battleTime.toFixed(1), phase: g.director.phase, wave: g.director.waveIndex, hp: Math.round(p.hp), kills: g.stats.kills, maxCombo: g.maxCombo });
    if (p.hp < lastHp) trace.push({ t: +g.battleTime.toFixed(1), hurt: Math.round(lastHp - p.hp), hp: Math.round(p.hp), phase: g.director.phase, wave: g.director.waveIndex });
    lastHp = p.hp;

    const enemies = g.enemies.filter((e) => e.state !== 'dead');
    const bossAlive = g.getBoss() && g.getBoss().state !== 'dead' ? g.getBoss() : null;
    let target = bossAlive || null, best = 1e9;
    if (!target) for (const e of enemies) { const d = Math.abs(e.x - p.x); if (d < best) { best = d; target = e; } }
    const dirTo = target ? (target.x >= p.x ? 1 : -1) : (p.x < 560 ? 1 : -1);
    const dist = target ? Math.abs(target.x - p.x) : 0;
    let danger = false, jumpMove = false, dodgeDir = -dirTo;

    for (const e of enemies) {
      const ad = Math.abs(e.x - p.x);
      const facingMe = e.x > p.x ? e.face === -1 : e.face === 1;
      if (e.type === 'shijiahou' && e.state === 'windup' && e.stateTime > 0.27 && ad < 160 && facingMe) { danger = true; dodgeDir = -dirTo; }
      if (e.type === 'lingtaojing' && e.state === 'windup' && e.stateTime > 0.44 && ad < 430 && facingMe) { danger = true; dodgeDir = -dirTo; }
      if (e.boss) {
        const wind = e.state === 'axeWind' ? 0.62 : e.state === 'sweepWind1' ? 0.52 : 0.30;
        if ((e.state === 'axeWind' || e.state === 'sweepWind1' || e.state === 'sweepWind2') && e.stateTime > wind - 0.12 && ad < (e.state === 'axeWind' ? 255 : 255) && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if ((e.state === 'sweepHit1' || e.state === 'sweepHit2') && e.stateTime < 0.08 && ad < 235 && facingMe) { danger = true; dodgeDir = -dirTo; }
        if (e.state === 'leapAir') {
          const nearLanding = Math.abs(p.x - e.targetX) < (e.phase === 2 ? 255 : 245);
          if (nearLanding && e.vy > 0 && e.y > G - 225) jumpMove = true;
          if (nearLanding && e.vy > 0 && e.y > G - 95) danger = true;
        }
        if (e.state === 'rocksWind') {
          for (const r of e.rocks || []) {
            if (r.hit) continue;
            if (Math.abs(p.x - r.x) < 92 && r.timer < 0.30) { danger = true; dodgeDir = p.x < r.x ? -1 : 1; break; }
          }
        }
      }
    }
    for (const q of g.projectiles) {
      const rx = p.x - q.x, ry = (p.y - 55) - q.y;
      const d = Math.hypot(rx, ry), closing = rx * q.vx + ry * q.vy;
      if (d < 160 && closing > 0) { danger = true; dodgeDir = -dirTo; jumpMove = false; }
    }

    if (danger && p.dodgeCooldown <= 0 && (p.onGround || p.airDodges > 0)) {
      let nextX = p.x + dodgeDir * 185;
      if (nextX < Z.LEFT + 28 || nextX > Z.RIGHT - 28) dodgeDir = -dodgeDir;
      setMove(dodgeDir); tap('dodge');
    } else if ((jumpMove || (danger && p.dodgeCooldown > 0)) && p.onGround) {
      setMove(p.x < 90 ? 1 : p.x > 1190 ? -1 : 0);
      tap('jump');
    } else if (target) {
      const standoff = target.boss ? 150 : (target.type === 'archer' || target.type === 'lingtaojing') ? 105 : 100;
      let move = 0;
      if (dist > standoff + 18) move = dirTo;
      else if (dist < standoff - 36) move = -dirTo;
      if (target.invuln > 0 || (target.boss && (target.state === 'roar' || target.state === 'intro'))) move = dist < 250 ? -dirTo : 0;
      setMove(move);
      if (target.invuln <= 0 && Math.abs(target.x - p.x) < (target.boss ? 178 : 124)) {
        const facing = target.x >= p.x ? 1 : -1;
        if (p.face === facing) {
          if (p.skillCooldown <= 0 && p.mp >= p.skill.cost && target.state !== 'leapAir' && !danger) tap('skill');
          else if (p.attackBuffer <= 0.03 && p.action !== 'skill') tap('attack');
        } else if (p.action === null) setMove(facing);
      }
    } else setMove(dirTo);

    g.step(DT);
    inp.endFrame();
    for (const a of ['jump', 'attack', 'skill', 'dodge']) inp.setVirtual(a, false, 'bot');
  }
  setMove(0);
  return {
    frames: frame, state: g.state, time: +g.battleTime.toFixed(1), stats: g.stats,
    result: g.result ? { win: g.result.win, grade: g.result.grade, elapsed: g.result.elapsed, kills: g.result.kills, maxCombo: g.result.maxCombo, damageTaken: g.result.damageTaken, perfectDodges: g.result.perfectDodges, stageId: g.result.stageId, nextStageId: g.result.nextStageId, unlockedStageId: g.result.unlockedStageId } : null,
    records: { one: A.storage.getStageRecord('1-1'), two: A.storage.getStageRecord('1-2') },
    trace: trace.filter((x) => x.hurt || x.phase === 'boss').slice(0, 50)
  };
}

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;
  await page.evaluate(() => {
    const A = window.ZMXY_APP;
    A.storage.submitStageResult('0-1', { win: true, elapsed: 60, maxCombo: 20, damageTaken: 0, grade: '甲' });
    A.storage.setLastStage('1-1');
  });
  await page.reload({ waitUntil: 'load' });
  await waitForApp(page);
  await openWorld(page);
  await page.click('#worldNodes [data-world-chapter="huaguoshan"]'); await sleep(220);
  await page.click('#worldDossier [data-world-primary]'); await waitState(page, 'intro'); await sleep(100);
  await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);

  const one = await page.evaluate(botBattle, 60 * 240);
  await reporter.group('第一章输入闭环：1-1 三波 → 1-2 巨灵神（只发输入）', async () => {
    check(one.state === 'victory', '1-1 自动通关未获胜', { frames: one.frames, state: one.state, stats: one.stats, trace: one.trace });
    check(one.result && one.result.win && one.result.stageId === '1-1' && one.result.kills === 10, '1-1 应清除 10 个敌人并结算', one.result);
    check(one.result && one.result.unlockedStageId === '1-2' && one.result.nextStageId === '1-2', '1-1 首通应解锁 1-2', one.result);
    check(one.records.one && one.records.one.clears === 1 && one.records.one.bestGrade === one.result.grade, '1-1 战绩未写入', one.records);
  });

  await page.click('#btnNextStage'); await waitState(page, 'intro'); await sleep(100);
  await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);
  const two = await page.evaluate(botBattle, 60 * 240);
  await reporter.group('第一章输入闭环：1-2 巨灵神二阶段通关', async () => {
    check(two.state === 'victory', '1-2 自动通关未获胜', { frames: two.frames, state: two.state, stats: two.stats, trace: two.trace });
    check(two.result && two.result.win && two.result.stageId === '1-2' && two.result.kills === 1, '1-2 应击败巨灵神并结算', two.result);
    check(two.records.two && two.records.two.clears === 1 && two.records.two.bestGrade === two.result.grade, '1-2 战绩未写入', two.records);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'result' && document.getElementById('resultTitle').textContent === '巨灵神伏诛'), '1-2 后未显示巨灵神伏诛结算');
  });

  assertNoErrors(errors, '第一章自动通关页面');
  console.log('\n第一章自动通关摘要：');
  console.log(JSON.stringify({ stage1: { time: one.time + 's', grade: one.result.grade, kills: one.result.kills, maxCombo: one.result.maxCombo, perfectDodges: one.result.perfectDodges, damageTaken: one.result.damageTaken, hits: one.stats.hits, skillsUsed: one.stats.skillsUsed }, stage2: { time: two.time + 's', grade: two.result.grade, kills: two.result.kills, maxCombo: two.result.maxCombo, perfectDodges: two.result.perfectDodges, damageTaken: two.result.damageTaken, hits: two.stats.hits, skillsUsed: two.stats.skillsUsed } }, null, 2));
  console.log('\n第一章自动通关测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n第一章自动通关测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
