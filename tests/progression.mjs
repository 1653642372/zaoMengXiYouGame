/* 进度 v2 存储 API（SAVE-01）：新档、写入/合并、深拷贝、最后角色/关卡、旧档读取迁移与设置旧数据默认。 */
import { launchBrowser, openGame, waitForApp, makeReporter, check, assertNoErrors, sleep } from './helpers.mjs';

const reporter = makeReporter();
let browser;

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;

  await reporter.group('新档与解锁链：默认进度、0-1 解锁、通关后 1-1/1-2 顺序开放', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY, s = ZMXY_APP.storage;
      const before = s.getProgress();
      const origStages = Z.STAGES.slice(), origMap = Object.assign({}, Z.STAGE_BY_ID), origChapters = Z.CHAPTERS.slice();
      const s11 = { id: '1-1', chapterId: 'huaguoshan', index: 1, name: '水帘洞外', kind: 'mob', parTime: 100, waves: [] };
      const s12 = { id: '1-2', chapterId: 'huaguoshan', index: 2, name: '花果山巅', kind: 'boss', parTime: 160, waves: [] };
      Z.STAGES.push(s11, s12); Z.STAGE_BY_ID['1-1'] = s11; Z.STAGE_BY_ID['1-2'] = s12;
      const unlockedBefore = { first: s.isStageUnlocked('0-1'), next: s.isStageUnlocked('1-1'), later: s.isStageUnlocked('1-2') };
      const info = s.submitStageResult('0-1', { win: true, elapsed: 90, maxCombo: 10, damageTaken: 0, grade: '乙' });
      const unlockedAfter = { first: s.isStageUnlocked('0-1'), next: s.isStageUnlocked('1-1'), later: s.isStageUnlocked('1-2') };
      const next = s.getNextStage('0-1');
      const out = { before, unlockedBefore, unlockedAfter, next, info: { firstClear: info.firstClear, unlockedStageId: info.unlockedStageId, unlockedChapterId: info.unlockedChapterId, nextStageId: info.nextStageId } };
      Z.STAGES.length = 0; origStages.forEach(function (x) { Z.STAGES.push(x); });
      Object.keys(Z.STAGE_BY_ID).forEach(function (k) { delete Z.STAGE_BY_ID[k]; });
      Object.assign(Z.STAGE_BY_ID, origMap);
      Z.CHAPTERS.length = 0; origChapters.forEach(function (x) { Z.CHAPTERS.push(x); });
      return out;
    });
    check(r.before.version === 2 && r.before.lastHeroId === 'xuanyuan' && r.before.lastStageId === '0-1' && JSON.stringify(r.before.stages) === '{}', '新档默认进度错误', r.before);
    check(r.unlockedBefore.first === true && r.unlockedBefore.next === false && r.unlockedBefore.later === false, '新档应只有 0-1 解锁', r.unlockedBefore);
    check(r.info.firstClear === true && r.info.unlockedStageId === '1-1' && r.info.unlockedChapterId === 'huaguoshan' && r.info.nextStageId === '1-1', '0-1 首通应解锁 1-1/第一章', r.info);
    check(r.unlockedAfter.first && r.unlockedAfter.next && r.unlockedAfter.later === false && r.next === '1-1', '解锁链顺序错误', r);
    check(r.info.unlockedStageId === '1-1' && r.info.unlockedChapterId === 'huaguoshan', '首通解锁返回值错误', r.info);
  });

  await reporter.group('写入/读取/合并：连续胜利累计 clears，最佳值只升不降，返回深拷贝', async () => {
    const r = await page.evaluate(() => {
      const s = ZMXY_APP.storage;
      s.resetProgress();
      const first = s.submitStageResult('0-1', { win: true, elapsed: 100, maxCombo: 10, damageTaken: 0, grade: '乙' });
      const afterFirst = s.getStageRecord('0-1');
      const worse = s.submitStageResult('0-1', { win: true, elapsed: 120, maxCombo: 5, damageTaken: 0, grade: '丙' });
      const afterWorse = s.getStageRecord('0-1');
      const better = s.submitStageResult('0-1', { win: true, elapsed: 80, maxCombo: 20, damageTaken: 0, grade: '甲' });
      const afterBetter = s.getStageRecord('0-1');
      const copy = s.getProgress();
      copy.stages['0-1'].clears = 999; copy.lastHeroId = 'wukong'; copy.stages['0-1'].bestGrade = '丙';
      const afterMutate = s.getProgress();
      const recCopy = s.getStageRecord('0-1'); recCopy.clears = 777;
      const stored = JSON.parse(localStorage.getItem('zmxy.progress.v2'));
      return {
        first: { firstClear: first.firstClear, newBestTime: first.newBestTime, newBestCombo: first.newBestCombo, newBestGrade: first.newBestGrade },
        worse: { firstClear: worse.firstClear, newBestTime: worse.newBestTime, newBestCombo: worse.newBestCombo, newBestGrade: worse.newBestGrade },
        better: { firstClear: better.firstClear, newBestTime: better.newBestTime, newBestCombo: better.newBestCombo, newBestGrade: better.newBestGrade },
        afterFirst: afterFirst, afterWorse: afterWorse, afterBetter: afterBetter,
        afterMutate: afterMutate, afterRecMutate: s.getStageRecord('0-1'), stored: stored,
        records: s.getRecords(), missing: s.getStageRecord('9-9')
      };
    });
    check(r.first.firstClear && r.first.newBestTime && r.first.newBestCombo && r.first.newBestGrade, '首次胜利应标记首通与全部最佳', r.first);
    check(r.afterFirst.clears === 1 && r.afterFirst.bestTime === 100 && r.afterFirst.bestCombo === 10 && r.afterFirst.bestGrade === '乙', '首次写入记录错误', r.afterFirst);
    check(r.worse.firstClear === false && r.worse.newBestTime === false && r.worse.newBestCombo === false && r.worse.newBestGrade === false, '更差成绩不应刷新最佳', r.worse);
    check(r.afterWorse.clears === 2 && r.afterWorse.bestTime === 100 && r.afterWorse.bestCombo === 10 && r.afterWorse.bestGrade === '乙', '更差成绩覆盖了最佳值', r.afterWorse);
    check(r.better.firstClear === false && r.better.newBestTime && r.better.newBestCombo && r.better.newBestGrade, '更好成绩未标记刷新', r.better);
    check(r.afterBetter.clears === 3 && r.afterBetter.bestTime === 80 && r.afterBetter.bestCombo === 20 && r.afterBetter.bestGrade === '甲', '更好成绩合并错误', r.afterBetter);
    check(r.afterMutate.stages['0-1'].clears === 3 && r.afterMutate.lastHeroId === 'xuanyuan' && r.afterMutate.stages['0-1'].bestGrade === '甲', 'getProgress 未返回深拷贝', r.afterMutate);
    check(r.afterRecMutate.clears === 3, 'getStageRecord 未返回深拷贝', r.afterRecMutate);
    check(r.stored.version === 2 && r.stored.stages['0-1'].clears === 3 && r.stored.stages['0-1'].bestGrade === '甲', 'localStorage 未写入清洗后的 v2 进度', r.stored);
    check(r.records.clears === 3 && r.records.bestTime === 80 && r.records.bestCombo === 20 && r.records.bestGrade === '甲', '旧 getRecords 适配层未指向 0-1 记录', r.records);
    check(r.missing === null, '未知 stage 记录应返回 null', r.missing);
  });

  await reporter.group('lastHeroId/lastStageId：合法校验、刷新持久化', async () => {
    const r = await page.evaluate(() => {
      const s = ZMXY_APP.storage;
      s.resetProgress();
      const goodHero = s.setLastHero('wukong'), badHero = s.setLastHero('nope');
      const goodStage = s.setLastStage('0-1'), badStage = s.setLastStage('9-9');
      return { goodHero, badHero, goodStage, badStage, progress: s.getProgress() };
    });
    check(r.goodHero === true && r.goodStage === true && r.badHero === false && r.badStage === false, 'lastHero/lastStage 合法校验错误', r);
    check(r.progress.lastHeroId === 'wukong' && r.progress.lastStageId === '0-1', 'lastHero/lastStage 未写入', r.progress);
    await page.reload({ waitUntil: 'load' });
    await waitForApp(page);
    await sleep(100);
    const after = await page.evaluate(() => ZMXY_APP.storage.getProgress());
    check(after.lastHeroId === 'wukong' && after.lastStageId === '0-1', 'lastHero/lastStage 刷新后未保留', after);
  });

  await reporter.group('旧 records.v1 只读迁移 + 旧设置补默认（不覆盖旧键）', async () => {
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('zmxy.records.v1', JSON.stringify({ clears: 3, bestCombo: 40, bestTime: 48.1, bestGrade: '乙' }));
      localStorage.setItem('zmxy.settings.v1', JSON.stringify({ sound: false, shake: false }));
    });
    await page.reload({ waitUntil: 'load' });
    await waitForApp(page);
    await sleep(120);
    let r = await page.evaluate(() => {
      const s = ZMXY_APP.storage;
      return { progress: s.getProgress(), records: s.getRecords(), oldStillThere: !!localStorage.getItem('zmxy.records.v1'), v2: JSON.parse(localStorage.getItem('zmxy.progress.v2')), settings: s.getSettings() };
    });
    check(r.progress.stages['0-1'] && r.progress.stages['0-1'].clears === 3 && r.progress.stages['0-1'].bestCombo === 40 && r.progress.stages['0-1'].bestTime === 48.1 && r.progress.stages['0-1'].bestGrade === '乙', '旧战绩未迁入 0-1 v2 记录', r.progress);
    check(r.records.clears === 3 && r.oldStillThere === true && r.v2 && r.v2.version === 2 && r.v2.stages['0-1'].clears === 3, '旧键应保留且 v2 已写入', r);
    check(r.settings.sound === false && r.settings.shake === false && r.settings.quality === 'balanced' && r.settings.hitstopScale === 1, '旧设置缺少新字段时未补默认', r.settings);
    await page.reload({ waitUntil: 'load' });
    await waitForApp(page);
    await sleep(100);
    r = await page.evaluate(() => ZMXY_APP.storage.getProgress());
    check(r.stages['0-1'].clears === 3, '刷新不应重复迁移旧战绩', r);
  });

  assertNoErrors(errors, '进度存储页');
  console.log('\n进度存储测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await page.close();
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n进度存储测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
