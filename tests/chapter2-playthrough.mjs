/* 第二章输入闭环自动通关：2-1 三星坪 → 2-2 听道崖（镇洞石狮）→ 2-3 三星殿前（哪吒三阶段）；
   机器人只发 input.setVirtual，不改数值/坐标/波次。 */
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
    let danger = false, jumpMove = false, dodgeDir = -dirTo, zoneAway = 0;

    for (const e of enemies) {
      const ad = Math.abs(e.x - p.x);
      const facingMe = e.x > p.x ? e.face === -1 : e.face === 1;
      if (e.type === 'sanxing_daotong') {
        if (e.state === 'windup' && e.stateTime > 0.37 && ad < 170 && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'thrust' && e.stateTime < 0.20 && ad < 160 && facingMe) { danger = true; dodgeDir = -dirTo; }
      } else if (e.type === 'guanxing_linghe') {
        if (e.state === 'windup' && e.stateTime > 0.46 && facingMe) { danger = true; dodgeDir = -dirTo; }
      } else if (e.type === 'zhendong_shishi') {
        const wind = e.attackKind === 'slam' ? 0.72 : 0.55;
        if (e.state === 'windup' && e.stateTime > wind - 0.15 && ad < 285) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'attack' && e.stateTime < 0.16 && ad < 285) { danger = true; dodgeDir = -dirTo; }
      } else if (e.boss) {
        if (e.state === 'spearWind' && e.stateTime > 0.40 && ad < 280 && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'sashWind' && e.stateTime > 0.43 && ad < 215 && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'spearHit' && e.stateTime < 0.10 && ad < 270 && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'sashHit' && e.stateTime < 0.10 && ad < 205 && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'thrustWind' && e.stateTime > (e.moveId === 'quad' ? 0.33 : 0.38) && ad < 270 && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'thrustSeries' && ad < 270 && facingMe) { danger = true; dodgeDir = -dirTo; }
        else if (e.state === 'chargeWind' && e.stateTime > 0.47) { jumpMove = true; }
        else if (e.state === 'chargeRun') {
          const toward = (e.face > 0 && p.x >= e.x) || (e.face < 0 && p.x <= e.x);
          if (toward && ad < 240) jumpMove = true;
        }
        /* 业火红莲：预警/燃烧区域都先离开；落在圈内时优先向圈外走。 */
        const zones = (e.fireZones || []).concat((g.groundZones || []).filter((z) => z.owner === e));
        for (const z of zones) {
          if (Math.abs(p.x - z.x) < z.r + 28) {
            let leftEdge = z.x - z.r - 36, rightEdge = z.x + z.r + 36;
            zoneAway = (p.x - leftEdge <= rightEdge - p.x) ? -1 : 1;
            if (zoneAway < 0 && leftEdge < Z.LEFT + 26) zoneAway = 1;
            if (zoneAway > 0 && rightEdge > Z.RIGHT - 26) zoneAway = -1;
          }
        }
      }
    }
    for (const q of g.projectiles) {
      const rx = p.x - q.x, ry = (p.y - 55) - q.y;
      const d = Math.hypot(rx, ry), closing = rx * q.vx + ry * q.vy;
      if (d < 165 + (q.radius || 0) && closing > 0) { danger = true; dodgeDir = -dirTo; jumpMove = false; }
    }

    if (danger && !jumpMove && p.dodgeCooldown <= 0 && (p.onGround || p.airDodges > 0)) {
      let nextX = p.x + dodgeDir * 185;
      if (nextX < Z.LEFT + 28 || nextX > Z.RIGHT - 28) dodgeDir = -dodgeDir;
      setMove(dodgeDir); tap('dodge');
    } else if (danger && p.dodgeCooldown > 0) {
      setMove(dodgeDir);
      if (jumpMove && p.onGround) tap('jump');
    } else if (jumpMove && p.onGround) {
      setMove(p.x < 90 ? 1 : p.x > 1190 ? -1 : 0);
      tap('jump');
    } else if (zoneAway) {
      setMove(zoneAway);
    } else if (target) {
      const standoff = target.boss ? 150 : (target.type === 'archer' || target.type === 'linghe' ? 105 : 100);
      let move = 0;
      if (dist > standoff + 18) move = dirTo;
      else if (dist < standoff - 36) move = -dirTo;
      if (target.invuln > 0 || (target.boss && (target.state === 'roar' || target.state === 'intro' || target.state === 'chargeRun'))) move = dist < 250 ? -dirTo : 0;
      setMove(move);
      if (target.invuln <= 0 && Math.abs(target.x - p.x) < (target.boss ? 178 : 124)) {
        const facing = target.x >= p.x ? 1 : -1;
        if (p.face === facing) {
          const bossBusy = target.boss && (target.state === 'chargeRun' || target.state === 'thrustSeries');
          if (p.skillCooldown <= 0 && p.mp >= p.skill.cost && !bossBusy && !danger) tap('skill');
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
    records: { one: A.storage.getStageRecord('2-1'), two: A.storage.getStageRecord('2-2'), three: A.storage.getStageRecord('2-3') },
    trace: trace.filter((x) => x.hurt || x.phase === 'boss').slice(0, 60)
  };
}

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;
  await page.evaluate(() => {
    const A = window.ZMXY_APP;
    A.storage.submitStageResult('0-1', { win: true, elapsed: 60, maxCombo: 20, damageTaken: 0, grade: '甲' });
    A.storage.submitStageResult('1-1', { win: true, elapsed: 30, maxCombo: 12, damageTaken: 30, grade: '甲' });
    A.storage.submitStageResult('1-2', { win: true, elapsed: 28, maxCombo: 12, damageTaken: 60, grade: '乙' });
    A.storage.setLastStage('2-1');
  });
  await page.reload({ waitUntil: 'load' });
  await waitForApp(page);
  await openWorld(page);
  await page.click('#worldNodes [data-world-chapter="xianyue"]'); await sleep(220);
  await page.click('#worldDossier [data-world-primary]'); await waitState(page, 'intro'); await sleep(100);
  await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);

  const one = await page.evaluate(botBattle, 60 * 240);
  await reporter.group('第二章输入闭环：2-1 三星坪三波（道童/灵鹤，只发输入）', async () => {
    check(one.state === 'victory', '2-1 自动通关未获胜', { frames: one.frames, state: one.state, stats: one.stats, trace: one.trace });
    check(one.result && one.result.win && one.result.stageId === '2-1' && one.result.kills === 10, '2-1 应清除 10 个敌人并结算', one.result);
    check(one.result && one.result.unlockedStageId === '2-2' && one.result.nextStageId === '2-2', '2-1 首通应解锁 2-2', one.result);
    check(one.records.one && one.records.one.clears === 1 && one.records.one.bestGrade === one.result.grade, '2-1 战绩未写入', one.records.one);
  });

  await page.click('#btnNextStage'); await waitState(page, 'intro'); await sleep(100);
  await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);
  const two = await page.evaluate(botBattle, 60 * 260);
  await reporter.group('第二章输入闭环：2-2 听道崖三波（镇洞石狮精英/震地吼/石扑，只发输入）', async () => {
    check(two.state === 'victory', '2-2 自动通关未获胜', { frames: two.frames, state: two.state, stats: two.stats, trace: two.trace });
    check(two.result && two.result.win && two.result.stageId === '2-2' && two.result.kills === 10, '2-2 应清除 10 个敌人并结算', two.result);
    check(two.result && two.result.unlockedStageId === '2-3' && two.result.nextStageId === '2-3', '2-2 首通应解锁 2-3', two.result);
    check(two.records.two && two.records.two.clears === 1 && two.records.two.bestGrade === two.result.grade, '2-2 战绩未写入', two.records.two);
  });

  await page.click('#btnNextStage'); await waitState(page, 'intro'); await sleep(100);
  await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);
  const three = await page.evaluate(botBattle, 60 * 300);
  await reporter.group('第二章输入闭环：2-3 三星殿前哪吒三阶段（火尖枪/乾坤圈/风火轮/业火红莲，只发输入）', async () => {
    check(three.state === 'victory', '2-3 自动通关未获胜', { frames: three.frames, state: three.state, stats: three.stats, trace: three.trace });
    check(three.result && three.result.win && three.result.stageId === '2-3' && three.result.kills === 1, '2-3 应击败哪吒并结算', three.result);
    check(three.records.three && three.records.three.clears === 1 && three.records.three.bestGrade === three.result.grade, '2-3 战绩未写入', three.records.three);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'result' && document.getElementById('resultTitle').textContent === '哪吒伏诛'), '2-3 后未显示哪吒伏诛结算');
  });

  assertNoErrors(errors, '第二章自动通关页面');
  const summary = (s) => ({ time: s.time + 's', grade: s.result.grade, kills: s.result.kills, maxCombo: s.result.maxCombo, perfectDodges: s.result.perfectDodges, damageTaken: s.result.damageTaken, hits: s.stats.hits, skillsUsed: s.stats.skillsUsed });
  console.log('\n第二章自动通关摘要：');
  console.log(JSON.stringify({ stage1: summary(one), stage2: summary(two), stage3: summary(three) }, null, 2));
  console.log('\n第二章自动通关测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n第二章自动通关测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
