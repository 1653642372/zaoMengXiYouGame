/* 进度 v2 存储（SAVE-01/02）：新档、写入/合并、最后角色/关卡、旧档迁移、损坏/未知版本/fuzz、清档、存储不可用、结算幂等。 */
import { launchBrowser, openGame, waitForApp, waitState, makeReporter, check, assertNoErrors, sleep, openWorld, startPrologue, GAME_URL } from './helpers.mjs';

const reporter = makeReporter();
let browser;

function isDefaultProgress(p) {
  return !!p && p.version === 2 && p.lastHeroId === 'xuanyuan' && p.lastStageId === '0-1' &&
    p.stages && typeof p.stages === 'object' && !Array.isArray(p.stages) && Object.keys(p.stages).length === 0;
}

async function reloadApp(page) {
  await page.reload({ waitUntil: 'load' });
  await waitForApp(page);
  await sleep(120);
}

/* 模拟浏览器禁用 localStorage：Storage 原型方法全部抛错，游戏应降级为内存会话。 */
async function openBlockedStoragePage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.stack));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
  await page.evaluateOnNewDocument(() => {
    const fail = function () { throw new DOMException('storage disabled', 'SecurityError'); };
    ['getItem', 'setItem', 'removeItem', 'clear', 'key'].forEach((m) => {
      try { Object.defineProperty(Storage.prototype, m, { configurable: true, writable: true, value: fail }); } catch (e) { /* 忽略 */ }
    });
  });
  await page.goto(GAME_URL, { waitUntil: 'load' });
  await waitForApp(page);
  return { page, errors };
}

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;

  /* ============================================================
     1. 新档与解锁链（第 8 节 1）
     ============================================================ */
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
      const out = { before, unlockedBefore, unlockedAfter, next, info: { firstClear: info.firstClear, unlockedStageId: info.unlockedStageId, unlockedChapterId: info.unlockedChapterId, nextStageId: info.nextStageId, saved: info.saved, locked: info.locked } };
      Z.STAGES.length = 0; origStages.forEach(function (x) { Z.STAGES.push(x); });
      Object.keys(Z.STAGE_BY_ID).forEach(function (k) { delete Z.STAGE_BY_ID[k]; });
      Object.assign(Z.STAGE_BY_ID, origMap);
      Z.CHAPTERS.length = 0; origChapters.forEach(function (x) { Z.CHAPTERS.push(x); });
      return out;
    });
    check(r.before.version === 2 && r.before.lastHeroId === 'xuanyuan' && r.before.lastStageId === '0-1' && JSON.stringify(r.before.stages) === '{}', '新档默认进度错误', r.before);
    check(r.unlockedBefore.first === true && r.unlockedBefore.next === false && r.unlockedBefore.later === false, '新档应只有 0-1 解锁', r.unlockedBefore);
    check(r.info.firstClear === true && r.info.unlockedStageId === '1-1' && r.info.unlockedChapterId === 'huaguoshan' && r.info.nextStageId === '1-1', '0-1 首通应解锁 1-1/第一章', r.info);
    check(r.info.saved === true && r.info.locked === false, '正常首通应标记已保存且未锁定', r.info);
    check(r.unlockedAfter.first && r.unlockedAfter.next && r.unlockedAfter.later === false && r.next === '1-1', '解锁链顺序错误', r);
  });

  /* ============================================================
     2. 写入/读取/合并（第 8 节 8）
     ============================================================ */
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
        first: { firstClear: first.firstClear, newBestTime: first.newBestTime, newBestCombo: first.newBestCombo, newBestGrade: first.newBestGrade, saved: first.saved, locked: first.locked },
        worse: { firstClear: worse.firstClear, newBestTime: worse.newBestTime, newBestCombo: worse.newBestCombo, newBestGrade: worse.newBestGrade },
        better: { firstClear: better.firstClear, newBestTime: better.newBestTime, newBestCombo: better.newBestCombo, newBestGrade: better.newBestGrade },
        afterFirst: afterFirst, afterWorse: afterWorse, afterBetter: afterBetter,
        afterMutate: afterMutate, afterRecMutate: s.getStageRecord('0-1'), stored: stored,
        records: s.getRecords(), missing: s.getStageRecord('9-9')
      };
    });
    check(r.first.firstClear && r.first.newBestTime && r.first.newBestCombo && r.first.newBestGrade && r.first.saved === true && r.first.locked === false, '首次胜利应标记首通与全部最佳', r.first);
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

  /* ============================================================
     3. lastHeroId / lastStageId / getResumeStage（第 8 节 11）
     ============================================================ */
  await reporter.group('lastHeroId/lastStageId：合法校验、刷新持久化、存储未知值回落、未解锁关回退', async () => {
    const r = await page.evaluate(() => {
      const s = ZMXY_APP.storage;
      s.resetProgress();
      const goodHero = s.setLastHero('wukong'), badHero = s.setLastHero('nope');
      const goodStage = s.setLastStage('0-1'), badStage = s.setLastStage('9-9');
      return { goodHero, badHero, goodStage, badStage, progress: s.getProgress() };
    });
    check(r.goodHero === true && r.goodStage === true && r.badHero === false && r.badStage === false, 'lastHero/lastStage 合法校验错误', r);
    check(r.progress.lastHeroId === 'wukong' && r.progress.lastStageId === '0-1', 'lastHero/lastStage 未写入', r.progress);
    await reloadApp(page);
    const after = await page.evaluate(() => ZMXY_APP.storage.getProgress());
    check(after.lastHeroId === 'wukong' && after.lastStageId === '0-1', 'lastHero/lastStage 刷新后未保留', after);

    const edge = await page.evaluate(() => {
      const Z = window.ZMXY;
      const origStages = Z.STAGES.slice(), origMap = Object.assign({}, Z.STAGE_BY_ID);
      const s11 = { id: '1-1', chapterId: 'huaguoshan', index: 1, name: '水帘洞外', kind: 'mob', parTime: 100, waves: [] };
      const s12 = { id: '1-2', chapterId: 'huaguoshan', index: 2, name: '花果山巅', kind: 'boss', parTime: 160, waves: [] };
      Z.STAGES.push(s11, s12); Z.STAGE_BY_ID['1-1'] = s11; Z.STAGE_BY_ID['1-2'] = s12;
      try {
        localStorage.setItem('zmxy.progress.v2', JSON.stringify({ version: 2, lastHeroId: 'nope', lastStageId: '9-9', stages: {} }));
        const s = new Z.Storage();
        const cleaned = s.getProgress();
        const lockedStageSet = s.setLastStage('1-1');
        const resumeLocked = s.getResumeStage();
        const win = s.submitStageResult('0-1', { win: true, elapsed: 80, maxCombo: 12, grade: '甲' });
        const resumeUnlocked = s.getResumeStage();
        const laterStageSet = s.setLastStage('1-2');
        const resumeLater = s.getResumeStage();
        return { cleaned, lockedStageSet, resumeLocked, winSaved: win.saved, resumeUnlocked, laterStageSet, resumeLater, progress: s.getProgress() };
      } finally {
        Z.STAGES.length = 0; origStages.forEach(function (x) { Z.STAGES.push(x); });
        Object.keys(Z.STAGE_BY_ID).forEach(function (k) { delete Z.STAGE_BY_ID[k]; });
        Object.assign(Z.STAGE_BY_ID, origMap);
        localStorage.clear();
      }
    });
    check(edge.cleaned.lastHeroId === 'xuanyuan' && edge.cleaned.lastStageId === '0-1', '存储中的未知角色/关卡未回落默认', edge.cleaned);
    check(edge.lockedStageSet === true && edge.resumeLocked === '0-1', 'lastStageId 指向未解锁关时应回退到第一个已解锁关', edge);
    check(edge.winSaved === true && edge.resumeUnlocked === '1-1', '已解锁的 lastStageId 应作为续玩关', edge);
    check(edge.laterStageSet === true && edge.resumeLater === '0-1', 'lastStageId 指向未解锁关 1-2 时应回退', edge);
  });

  /* ============================================================
     4. 旧 records.v1 只读迁移 + 旧设置补默认（第 8 节 2）
     ============================================================ */
  await reporter.group('旧 records.v1 只读迁移 + 旧设置补默认（不覆盖旧键）', async () => {
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('zmxy.records.v1', JSON.stringify({ clears: 3, bestCombo: 40, bestTime: 48.1, bestGrade: '乙' }));
      localStorage.setItem('zmxy.settings.v1', JSON.stringify({ sound: false, shake: false }));
    });
    await reloadApp(page);
    let r = await page.evaluate(() => {
      const s = ZMXY_APP.storage;
      return { progress: s.getProgress(), records: s.getRecords(), oldStillThere: !!localStorage.getItem('zmxy.records.v1'), v2: JSON.parse(localStorage.getItem('zmxy.progress.v2')), settings: s.getSettings(), locked: s.isProgressLocked() };
    });
    check(r.progress.stages['0-1'] && r.progress.stages['0-1'].clears === 3 && r.progress.stages['0-1'].bestCombo === 40 && r.progress.stages['0-1'].bestTime === 48.1 && r.progress.stages['0-1'].bestGrade === '乙', '旧战绩未迁入 0-1 v2 记录', r.progress);
    check(r.records.clears === 3 && r.oldStillThere === true && r.v2 && r.v2.version === 2 && r.v2.stages['0-1'].clears === 3, '旧键应保留且 v2 已写入', r);
    check(r.settings.sound === false && r.settings.shake === false && r.settings.quality === 'balanced' && r.settings.hitstopScale === 1, '旧设置缺少新字段时未补默认', r.settings);
    check(r.locked === false, '正常迁移不应锁定进度', r);
    await reloadApp(page);
    r = await page.evaluate(() => ZMXY_APP.storage.getProgress());
    check(r.stages['0-1'].clears === 3, '刷新不应重复迁移旧战绩', r);
  });

  /* ============================================================
     5. 迁移边界（第 8 节 2/3/4 + 损坏旧档）
     ============================================================ */
  await reporter.group('旧档迁移边界：clears=0、新键已存在不复活、损坏旧档不写、非法字段清洗、损坏新键回退旧档', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY;
      const origStages = Z.STAGES.slice(), origMap = Object.assign({}, Z.STAGE_BY_ID);
      const s11 = { id: '1-1', chapterId: 'huaguoshan', index: 1, name: '水帘洞外', kind: 'mob', parTime: 100, waves: [] };
      Z.STAGES.push(s11); Z.STAGE_BY_ID['1-1'] = s11;
      const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
      const out = {};
      try {
        localStorage.clear();
        localStorage.setItem('zmxy.records.v1', JSON.stringify({ clears: 0, bestCombo: 5, bestTime: 40, bestGrade: '甲' }));
        let s = new Z.Storage();
        out.zero = { progress: s.getProgress(), unlocked11: s.isStageUnlocked('1-1'), v2: read('zmxy.progress.v2'), old: read('zmxy.records.v1') };

        const emptyV2 = JSON.stringify({ version: 2, lastHeroId: 'xuanyuan', lastStageId: '0-1', stages: {} });
        localStorage.clear();
        localStorage.setItem('zmxy.progress.v2', emptyV2);
        localStorage.setItem('zmxy.records.v1', JSON.stringify({ clears: 3, bestCombo: 40, bestTime: 48.1, bestGrade: '乙' }));
        s = new Z.Storage();
        out.emptyV2 = { progress: s.getProgress(), unlocked11: s.isStageUnlocked('1-1'), v2: read('zmxy.progress.v2') };

        const ownV2 = JSON.stringify({ version: 2, lastHeroId: 'xuanyuan', lastStageId: '0-1', stages: { '0-1': { clears: 1, bestGrade: '丙', bestTime: 90, bestCombo: 4 } } });
        localStorage.clear();
        localStorage.setItem('zmxy.progress.v2', ownV2);
        localStorage.setItem('zmxy.records.v1', JSON.stringify({ clears: 3, bestCombo: 40, bestTime: 48.1, bestGrade: '乙' }));
        s = new Z.Storage();
        out.ownV2 = { progress: s.getProgress(), v2: read('zmxy.progress.v2') };

        localStorage.clear();
        localStorage.setItem('zmxy.records.v1', '{bad');
        s = new Z.Storage();
        out.badLegacy = { progress: s.getProgress(), locked: s.isProgressLocked(), v2: read('zmxy.progress.v2'), old: read('zmxy.records.v1') };

        localStorage.clear();
        localStorage.setItem('zmxy.records.v1', '[1,2]');
        s = new Z.Storage();
        out.arrayLegacy = { progress: s.getProgress(), v2: read('zmxy.progress.v2') };

        localStorage.clear();
        localStorage.setItem('zmxy.records.v1', '{"clears":2,"bestCombo":3.7,"bestTime":1e999,"bestGrade":"S"}');
        s = new Z.Storage();
        out.dirtyLegacy = { progress: s.getProgress(), v2: JSON.parse(read('zmxy.progress.v2')) };

        localStorage.clear();
        localStorage.setItem('zmxy.progress.v2', '{bad');
        localStorage.setItem('zmxy.records.v1', JSON.stringify({ clears: 3, bestCombo: 40, bestTime: 48.1, bestGrade: '乙' }));
        s = new Z.Storage();
        out.corruptV2Legacy = { progress: s.getProgress(), v2: JSON.parse(read('zmxy.progress.v2')), old: read('zmxy.records.v1'), locked: s.isProgressLocked() };
      } finally {
        Z.STAGES.length = 0; origStages.forEach(function (x) { Z.STAGES.push(x); });
        Object.keys(Z.STAGE_BY_ID).forEach(function (k) { delete Z.STAGE_BY_ID[k]; });
        Object.assign(Z.STAGE_BY_ID, origMap);
        localStorage.clear();
      }
      return out;
    });
    check(isDefaultProgress(r.zero.progress) && r.zero.unlocked11 === false, '旧档 clears=0 不应解锁 1-1', r.zero);
    check(r.zero.old !== null && r.zero.v2 !== null && JSON.parse(r.zero.v2).version === 2 && Object.keys(JSON.parse(r.zero.v2).stages).length === 0, '旧档 clears=0 应创建空 v2 并保留旧键', r.zero);
    check(isDefaultProgress(r.emptyV2.progress) && r.emptyV2.unlocked11 === false && r.emptyV2.v2 === JSON.stringify({ version: 2, lastHeroId: 'xuanyuan', lastStageId: '0-1', stages: {} }), 'v2 已存在（空）时不应从旧档复活战绩', r.emptyV2);
    check(r.ownV2.progress.stages['0-1'].clears === 1 && r.ownV2.progress.stages['0-1'].bestGrade === '丙' && r.ownV2.v2.indexOf('"clears":1') >= 0, 'v2 已存在时不应合并旧档或改写原值', r.ownV2);
    check(isDefaultProgress(r.badLegacy.progress) && r.badLegacy.locked === false && r.badLegacy.v2 === null && r.badLegacy.old === '{bad', '损坏旧档不应迁移/写新键/抛错', r.badLegacy);
    check(isDefaultProgress(r.arrayLegacy.progress) && r.arrayLegacy.v2 === null, '非对象旧档不应迁移', r.arrayLegacy);
    check(r.dirtyLegacy.progress.stages['0-1'].clears === 2 && r.dirtyLegacy.progress.stages['0-1'].bestCombo === 3 && r.dirtyLegacy.progress.stages['0-1'].bestTime === null && r.dirtyLegacy.progress.stages['0-1'].bestGrade === '', '旧档非法字段未清洗', r.dirtyLegacy);
    check(r.dirtyLegacy.v2.version === 2 && r.dirtyLegacy.v2.stages['0-1'].bestTime === null && r.dirtyLegacy.v2.stages['0-1'].bestGrade === '', '清洗后的旧档未写入 v2', r.dirtyLegacy.v2);
    check(r.corruptV2Legacy.progress.stages['0-1'] && r.corruptV2Legacy.progress.stages['0-1'].clears === 3 && r.corruptV2Legacy.v2.stages['0-1'].clears === 3 && r.corruptV2Legacy.old !== null && r.corruptV2Legacy.locked === false, '损坏的新键应回退到可解析旧档并写回 v2', r.corruptV2Legacy);
  });

  /* ============================================================
     6. 损坏/未知版本/原型键/fuzz（第 8 节 5/6）
     ============================================================ */
  await reporter.group('损坏/未知版本/原型键/fuzz：逐字段清洗、未知版本锁定不覆盖、清档可恢复、无原型污染', async () => {
    const r = await page.evaluate(() => {
      const Z = window.ZMXY;
      const origStages = Z.STAGES.slice(), origMap = Object.assign({}, Z.STAGE_BY_ID);
      const synth = ['1-1', '2-1', '3-1', '4-1', '5-1'].map((id) => ({ id, chapterId: 'huaguoshan', index: 1, name: id, kind: 'mob', parTime: 100, waves: [] }));
      synth.forEach((x) => { Z.STAGES.push(x); Z.STAGE_BY_ID[x.id] = x; });
      const read = (k) => localStorage.getItem(k);
      const load = (raw) => { localStorage.clear(); if (raw !== null) localStorage.setItem('zmxy.progress.v2', raw); return new Z.Storage(); };
      const out = {};
      try {
        out.invalid = ['{bad', '', 'null', '[]', '"x"', '123', 'true'].map((raw) => {
          const s = load(raw);
          return { raw, progress: s.getProgress(), locked: s.isProgressLocked() };
        });

        let s = load(JSON.stringify({ lastHeroId: 'wukong', lastStageId: '0-1', stages: { '0-1': { clears: 2, bestGrade: '乙', bestTime: 50, bestCombo: 9 }, '9-9': { clears: 1 } } }));
        out.missingVersion = { progress: s.getProgress(), locked: s.isProgressLocked() };

        s = load(JSON.stringify({ version: 2, lastHeroId: 'nope', lastStageId: '9-9', stages: {
          '0-1': { clears: 2, bestGrade: '甲', bestTime: 0, bestCombo: -1 },
          '9-9': { clears: 5 },
          '1-1': { clears: 2.9, bestGrade: '乙', bestTime: 88.5, bestCombo: 12.8 },
          '2-1': { clears: 0, bestGrade: 'S', bestTime: 'x', bestCombo: 0 },
          '3-1': { clears: '7', bestCombo: '9', bestTime: -5, bestGrade: 5 },
          '4-1': null,
          '5-1': []
        } }));
        out.clean = { progress: s.getProgress(), locked: s.isProgressLocked() };

        const protoRaw = '{"version":2,"lastHeroId":"__proto__","lastStageId":"constructor","stages":{"__proto__":{"clears":9},"constructor":{"clears":9},"toString":{"clears":9},"0-1":{"clears":2,"bestGrade":"甲","bestTime":40,"bestCombo":8}}}';
        s = load(protoRaw);
        const pp = s.getProgress();
        out.proto = { progress: pp, keys: Object.keys(pp.stages), protoOk: Object.getPrototypeOf(pp.stages) === Object.prototype, polluted: ({}).clears !== undefined, locked: s.isProgressLocked() };

        out.unknown = [
          { version: 3, stages: { '0-1': { clears: 5 } } },
          { version: 1, stages: { '0-1': { clears: 2 } } },
          { version: '2', stages: { '0-1': { clears: 2 } } },
          { version: null, stages: { '0-1': { clears: 2 } } }
        ].map((obj) => {
          const raw = JSON.stringify(obj);
          const st = load(raw);
          const before = { progress: st.getProgress(), locked: st.isProgressLocked(), raw: read('zmxy.progress.v2') };
          const setHero = st.setLastHero('wukong');
          const setStage = st.setLastStage('0-1');
          const info = st.submitStageResult('0-1', { win: true, elapsed: 40, maxCombo: 20, grade: '甲' });
          const after = { raw: read('zmxy.progress.v2'), progress: st.getProgress() };
          const reset = st.resetProgress();
          const rawAfterReset = read('zmxy.progress.v2');
          const recovered = st.submitStageResult('0-1', { win: true, elapsed: 40, maxCombo: 20, grade: '甲' });
          return {
            version: obj.version, before, setHero, setStage,
            info: { saved: info.saved, locked: info.locked, firstClear: info.firstClear, clears: info.progress.stages['0-1'] ? info.progress.stages['0-1'].clears : 0 },
            after, reset,
            recovered: { saved: recovered.saved, locked: recovered.locked, clears: recovered.progress.stages['0-1'].clears },
            rawAfterReset
          };
        });

        /* 伪随机 fuzz：80 组随机/恶意原始值，任何输入都不应抛错或产生非法进度。 */
        const issues = [];
        let seed = 123456789;
        const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
        const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
        const stageKeys = ['0-1', '9-9', '1-1', 'constructor', ''];
        const raws = [];
        for (let i = 0; i < 80; i++) {
          const mode = i % 4;
          let raw;
          if (mode === 0) {
            const stages = {};
            for (let k = 0; k < 3; k++) {
              stages[pick(stageKeys)] = pick([
                null, 1, 'x', [],
                { clears: pick([-3, -0.5, 0, 1, 2.9, '7', null, 1e12, Infinity, NaN]), bestGrade: pick(['', '甲', '乙', '丙', 'S', null, 2]), bestTime: pick([null, 0, -1, 0.5, 10, 1e9, 'x']), bestCombo: pick([-1, 0, 2.7, '9', null]) }
              ]);
            }
            raw = JSON.stringify({ version: 2, lastHeroId: pick(['xuanyuan', 'wukong', 'bailong', 'nope', null, 1, '__proto__']), lastStageId: pick(stageKeys), stages });
          } else if (mode === 1) {
            raw = JSON.stringify(pick([null, [], 'x', 42, true, {}, { version: 2 }, { version: 3 }, { version: '2' }, { stages: {} }]));
          } else if (mode === 2) {
            raw = pick(['{bad', '', 'null', '[]', '"x"', '123', 'true']);
          } else {
            raw = JSON.stringify({ version: 2, lastHeroId: 'wukong', lastStageId: '0-1', stages: { '0-1': { clears: i, bestGrade: '甲', bestTime: 50 + i, bestCombo: i } } });
          }
          raws.push(raw);
        }
        for (const raw of raws) {
          try {
            const st = load(raw);
            const p = st.getProgress();
            if (!p || p.version !== 2 || typeof p.lastHeroId !== 'string' || typeof p.lastStageId !== 'string' || !p.stages || Array.isArray(p.stages)) issues.push({ raw, why: 'shape', p });
            if (['xuanyuan', 'wukong', 'bailong'].indexOf(p.lastHeroId) === -1) issues.push({ raw, why: 'hero', p });
            if (!Z.STAGE_BY_ID[p.lastStageId]) issues.push({ raw, why: 'stage', p });
            if (typeof st.isStageUnlocked('0-1') !== 'boolean' || typeof st.getResumeStage() !== 'string') issues.push({ raw, why: 'api' });
            if (st.isProgressLocked()) {
              if (p.stages && Object.keys(p.stages).length !== 0) issues.push({ raw, why: 'locked-not-default', p });
              if (st.setLastHero('wukong') !== false) issues.push({ raw, why: 'locked-write' });
              if (read('zmxy.progress.v2') !== raw) issues.push({ raw, why: 'locked-overwrite' });
            } else {
              const info = st.submitStageResult('0-1', { win: true, elapsed: 50, maxCombo: 10, grade: '甲' });
              if (!info || info.saved !== true || info.progress.stages['0-1'].clears < 1) issues.push({ raw, why: 'submit', info });
              const saved = JSON.parse(read('zmxy.progress.v2'));
              if (saved.version !== 2) issues.push({ raw, why: 'write-version', saved });
            }
          } catch (err) { issues.push({ raw, error: String((err && err.stack) || err) }); }
        }
        out.fuzz = { issues, count: raws.length, polluted: ({}).clears !== undefined };
      } finally {
        Z.STAGES.length = 0; origStages.forEach(function (x) { Z.STAGES.push(x); });
        Object.keys(Z.STAGE_BY_ID).forEach(function (k) { delete Z.STAGE_BY_ID[k]; });
        Object.assign(Z.STAGE_BY_ID, origMap);
        localStorage.clear();
      }
      return out;
    });

    check(r.invalid.every((x) => isDefaultProgress(x.progress) && x.locked === false), '无效 JSON/非对象应按全新进度且不锁定', r.invalid);
    check(r.missingVersion.locked === false && r.missingVersion.progress.lastHeroId === 'wukong' && r.missingVersion.progress.stages['0-1'] && r.missingVersion.progress.stages['0-1'].clears === 2 && !r.missingVersion.progress.stages['9-9'], '缺少 version 时应保留合法字段并丢弃未知关卡', r.missingVersion);
    const cp = r.clean.progress;
    check(r.clean.locked === false && cp.lastHeroId === 'xuanyuan' && cp.lastStageId === '0-1', '清洗后 lastHero/lastStage 回落错误', cp);
    check(cp.stages['0-1'].clears === 2 && cp.stages['0-1'].bestGrade === '甲' && cp.stages['0-1'].bestTime === null && cp.stages['0-1'].bestCombo === 0, '0-1 记录逐字段清洗错误', cp.stages['0-1']);
    check(cp.stages['1-1'] && cp.stages['1-1'].clears === 2 && cp.stages['1-1'].bestGrade === '乙' && cp.stages['1-1'].bestTime === 88.5 && cp.stages['1-1'].bestCombo === 12, '合法记录应保留并取整', cp.stages['1-1']);
    check(!cp.stages['9-9'] && !cp.stages['2-1'] && !cp.stages['3-1'] && !cp.stages['4-1'] && !cp.stages['5-1'], '未知/全空/非法记录应被丢弃', cp.stages);
    check(r.proto.locked === false && r.proto.keys.length === 1 && r.proto.keys[0] === '0-1' && r.proto.protoOk === true && r.proto.polluted === false, '原型键不应被接受或污染对象', r.proto);
    check(r.proto.progress.lastHeroId === 'xuanyuan' && r.proto.progress.lastStageId === '0-1' && r.proto.progress.stages['0-1'].clears === 2, '原型键存档的合法记录未保留', r.proto.progress);
    for (const u of r.unknown) {
      check(u.before.locked === true && isDefaultProgress(u.before.progress) && u.before.raw === JSON.stringify(u.version === undefined ? null : { version: u.version, stages: { '0-1': { clears: u.version === 3 ? 5 : 2 } } }), '未知版本应锁定并忽略字段', u);
      check(u.setHero === false && u.setStage === false, '未知版本下不应写入 lastHero/lastStage', u);
      check(u.info.saved === false && u.info.locked === true && u.info.firstClear === false && u.info.clears === 0, '未知版本下 submit 不应记账', u);
      check(u.after.raw === u.before.raw && isDefaultProgress(u.after.progress), '未知版本原值不应被覆盖', u);
      check(isDefaultProgress(u.reset) && u.rawAfterReset === null, '清档应删除未知版本并解锁', u);
      check(u.recovered.saved === true && u.recovered.locked === false && u.recovered.clears === 1, '清档后应可重新保存', u);
    }
    check(r.fuzz.count === 80 && r.fuzz.issues.length === 0 && r.fuzz.polluted === false, 'fuzz 发现异常或原型污染', r.fuzz);
  });

  /* 后续浏览器流程从干净页面开始。 */
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await reloadApp(page);

  /* ============================================================
     7. 失败不写进度；暂停/设置/返回一致；切后台自动暂停；重复 finish 幂等（第 8 节 9/12）
     ============================================================ */
  await reporter.group('失败不写进度；暂停/设置/返回一致；切后台自动暂停；重复 finish 不重复记账', async () => {
    await startPrologue(page);
    await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);

    await page.keyboard.press('Escape'); await waitState(page, 'paused'); await sleep(80);
    await page.click('#btnPauseSettings'); await sleep(100);
    let r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state }));
    check(r.ui === 'settings' && r.state === 'paused', '暂停内设置界面状态错误', r);
    await page.click('#btnSettingsBack'); await sleep(100);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state, focus: document.activeElement.id }));
    check(r.ui === 'pause' && r.state === 'paused' && r.focus === 'btnResume', '设置关闭未回到暂停界面', r);
    await page.click('#btnResume'); await waitState(page, 'playing'); await sleep(60);

    await page.keyboard.press('Escape'); await waitState(page, 'paused'); await sleep(60);
    await page.click('#btnPauseMenu'); await waitState(page, 'menu'); await sleep(80);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state }));
    check(r.ui === 'menu' && r.state === 'menu', '暂停返回山门失败', r);
    await openWorld(page);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state, worldHidden: document.getElementById('screen-world').hidden, prologue: document.querySelector('#worldNodes [data-world-chapter="prologue"]').className, progress: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' ') }));
    check(r.ui === 'world' && r.state === 'menu' && r.worldHidden === false && r.prologue.includes('is-unlocked') && r.progress.includes('已启 1'), '返回后重进大地图状态不一致', r);
    await page.click('.world-back'); await sleep(220);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'menu' && ZMXY_APP.game.state === 'menu'), '大地图返回主菜单失败');

    await startPrologue(page);
    await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(60);

    await page.evaluate(() => {
      window.__forceHidden = true;
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__forceHidden });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitState(page, 'paused'); await sleep(80);
    r = await page.evaluate(() => ({ state: ZMXY_APP.game.state, ui: ZMXY_APP.ui.current }));
    check(r.state === 'paused' && r.ui === 'pause', '页面切后台未自动暂停', r);
    await page.evaluate(() => { window.__forceHidden = false; document.dispatchEvent(new Event('visibilitychange')); });
    await sleep(80);
    r = await page.evaluate(() => ({ state: ZMXY_APP.game.state, ui: ZMXY_APP.ui.current }));
    check(r.state === 'paused' && r.ui === 'pause', '切回页面不应自动恢复战斗', r);
    await page.click('#btnResume'); await waitState(page, 'playing'); await sleep(60);

    await page.evaluate(() => ZMXY_APP.game.finish(true));
    await waitState(page, 'victory'); await sleep(100);
    r = await page.evaluate(() => {
      const A = ZMXY_APP;
      return { state: A.game.state, ui: A.ui.current, saved: A.game.result.saved, locked: A.game.result.locked, firstClear: A.game.result.firstClear, clears: (A.storage.getStageRecord('0-1') || { clears: 0 }).clears, progress: A.storage.getProgress() };
    });
    check(r.state === 'victory' && r.ui === 'result' && r.saved === true && r.locked === false && r.firstClear === true && r.clears === 1 && r.progress.stages['0-1'].clears === 1, '首次 finish 未正确写入进度', r);

    await page.evaluate(() => {
      const A = ZMXY_APP;
      A.game.finish(true); A.game.finish(true);
      window.__forceHidden = true;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await sleep(100);
    r = await page.evaluate(() => ({ state: ZMXY_APP.game.state, clears: (ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears, record: document.getElementById('resultRecord').textContent }));
    check(r.state === 'victory' && r.clears === 1, '重复 finish/切后台导致重复记账', r);
    await page.evaluate(() => { window.__forceHidden = false; document.dispatchEvent(new Event('visibilitychange')); });

    await page.click('#btnRetry'); await waitState(page, 'playing'); await sleep(80);
    await page.evaluate(() => ZMXY_APP.game.finish(false));
    await waitState(page, 'defeat'); await sleep(80);
    r = await page.evaluate(() => {
      const A = ZMXY_APP;
      return { state: A.game.state, ui: A.ui.current, win: A.game.result.win, clears: (A.storage.getStageRecord('0-1') || { clears: 0 }).clears, saved: A.game.result.saved, locked: A.game.result.locked };
    });
    check(r.state === 'defeat' && r.ui === 'result' && r.win === false && r.clears === 1 && r.saved !== true, '失败不应写进度', r);
    await page.click('#btnRetry'); await waitState(page, 'playing'); await sleep(60);
    check(await page.evaluate(() => ZMXY_APP.game.state === 'playing'), '失败后重新挑战失败');
    await page.evaluate(() => { try { delete document.hidden; delete window.__forceHidden; } catch (e) {} });
  });

  /* ============================================================
     8. 清档（第 8 节 10）
     ============================================================ */
  await reporter.group('清档：删 progress/backup/旧 records，保留设置，重置内存与最后角色关卡，刷新不复活', async () => {
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('zmxy.settings.v1', JSON.stringify({ sound: false, shake: false, quality: 'low', hitstopScale: 0.5 }));
      localStorage.setItem('zmxy.records.v1', JSON.stringify({ clears: 3, bestCombo: 40, bestTime: 48.1, bestGrade: '乙' }));
      localStorage.setItem('zmxy.progress.v2', JSON.stringify({ version: 2, lastHeroId: 'wukong', lastStageId: '0-1', stages: { '0-1': { clears: 3, bestGrade: '乙', bestTime: 48.1, bestCombo: 40 } } }));
      localStorage.setItem('zmxy.progress.v2.backup', '{"version":3,"future":true}');
    });
    await reloadApp(page);
    let r = await page.evaluate(() => {
      const s = ZMXY_APP.storage;
      const before = { progress: s.getProgress(), settings: s.getSettings() };
      const reset = s.resetProgress();
      return {
        before, reset, progress: s.getProgress(), settings: s.getSettings(),
        keys: { p: localStorage.getItem('zmxy.progress.v2'), b: localStorage.getItem('zmxy.progress.v2.backup'), r: localStorage.getItem('zmxy.records.v1'), s: localStorage.getItem('zmxy.settings.v1') },
        record: s.getStageRecord('0-1'), unlocked: s.isStageUnlocked('0-1')
      };
    });
    check(r.before.progress.stages['0-1'].clears === 3 && r.before.progress.lastHeroId === 'wukong', '清档前种子进度错误', r.before);
    check(isDefaultProgress(r.reset) && isDefaultProgress(r.progress), 'resetProgress 未回落默认进度', r);
    check(r.keys.p === null && r.keys.b === null && r.keys.r === null, '清档未删除进度/备份/旧 records 键', r.keys);
    check(r.keys.s !== null && r.settings.sound === false && r.settings.quality === 'low' && r.settings.hitstopScale === 0.5, '清档不应重置设置', r);
    check(r.record === null && r.unlocked === true, '清档后旧记录/解锁状态错误', r);

    await reloadApp(page);
    r = await page.evaluate(() => ({
      progress: ZMXY_APP.storage.getProgress(), settings: ZMXY_APP.storage.getSettings(),
      keys: { p: localStorage.getItem('zmxy.progress.v2'), r: localStorage.getItem('zmxy.records.v1'), b: localStorage.getItem('zmxy.progress.v2.backup') }
    }));
    check(isDefaultProgress(r.progress), '清档后刷新进度又恢复', r);
    check(r.keys.p === null && r.keys.r === null && r.keys.b === null, '清档后刷新旧键复活', r.keys);
    check(r.settings.sound === false && r.settings.quality === 'low', '清档后设置丢失', r.settings);

    /* 兼容层专项：旧 submitWin/getRecords/clearRecords 仍指向 0-1 记录/resetProgress。 */
    r = await page.evaluate(() => {
      const s = ZMXY_APP.storage;
      s.submitWin({ elapsed: 60, maxCombo: 10, grade: '乙' });
      const had = s.getRecords().clears;
      const out = s.clearRecords();
      return { had, out, clears: s.getRecords().clears, key: localStorage.getItem('zmxy.progress.v2') };
    });
    check(r.had === 1 && r.out.clears === 0 && r.clears === 0 && r.key === null, 'clearRecords 兼容层未清除进度', r);
  });

  /* ============================================================
     9. 未知版本 UI 提示 + 清档恢复（第 8 节 6）
     ============================================================ */
  await reporter.group('未知版本：不加载/不覆盖并提示，清档后可恢复保存', async () => {
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('zmxy.settings.v1', JSON.stringify({ sound: false, shake: true, quality: 'high', hitstopScale: 0 }));
      localStorage.setItem('zmxy.progress.v2', JSON.stringify({ version: 3, lastHeroId: 'wukong', lastStageId: '0-1', stages: { '0-1': { clears: 5, bestGrade: '甲', bestTime: 30, bestCombo: 99 } }, future: true }));
    });
    await reloadApp(page);
    const raw3 = await page.evaluate(() => localStorage.getItem('zmxy.progress.v2'));
    let r = await page.evaluate(() => ({ locked: ZMXY_APP.storage.isProgressLocked(), progress: ZMXY_APP.storage.getProgress(), settings: ZMXY_APP.storage.getSettings() }));
    check(r.locked === true && isDefaultProgress(r.progress), '未知版本应锁定并使用全新内存进度', r);
    check(r.settings.sound === false && r.settings.quality === 'high' && r.settings.hitstopScale === 0, '未知版本不应影响设置读取', r.settings);

    await page.click('#btnSettings'); await sleep(100);
    r = await page.evaluate(() => ({
      status: document.getElementById('settingsSaveStatus').textContent,
      btn: document.getElementById('btnClearRecord').textContent,
      disabled: document.getElementById('btnClearRecord').disabled,
      dot: document.querySelector('#screen-settings .save-dot').classList.contains('is-offline'),
      raw: localStorage.getItem('zmxy.progress.v2')
    }));
    check(r.status.includes('存档版本不兼容') && r.status.includes('本次进度不保存'), '设置页缺少未知版本提示', r);
    check(r.btn.includes('清除本地进度') && r.disabled === false && r.dot === true, '未知版本下清档入口不可用或状态错误', r);
    check(r.raw === raw3, '打开设置不应改写未知版本原值', r.raw);
    await page.click('#btnSettingsBack'); await sleep(80);

    await startPrologue(page);
    await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(60);
    await page.evaluate(() => ZMXY_APP.game.finish(true)); await waitState(page, 'victory'); await sleep(100);
    r = await page.evaluate(() => {
      const A = ZMXY_APP;
      return { record: document.getElementById('resultRecord').textContent, locked: A.game.result.locked, saved: A.game.result.saved, clears: (A.storage.getStageRecord('0-1') || { clears: 0 }).clears, raw: localStorage.getItem('zmxy.progress.v2'), progress: A.storage.getProgress() };
    });
    check(r.record.includes('存档版本不兼容') && r.locked === true && r.saved === false, '未知版本结算缺少不保存提示', r);
    check(r.raw === raw3 && r.clears === 0 && isDefaultProgress(r.progress), '未知版本下结算不应写入/覆盖进度', r);

    await page.click('#btnResultMenu'); await page.waitForFunction(() => ZMXY_APP.ui.current === 'world'); await sleep(80);
    await page.click('.world-back'); await waitState(page, 'menu'); await sleep(80);
    await page.click('#btnSettings'); await sleep(100);
    await page.click('#btnClearRecord'); await sleep(60);
    r = await page.evaluate(() => ({ label: document.getElementById('btnClearRecord').textContent, clears: (ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears, locked: ZMXY_APP.storage.isProgressLocked(), raw: localStorage.getItem('zmxy.progress.v2') }));
    check(r.label.includes('再次点击') && r.clears === 0 && r.locked === true && r.raw === raw3, '未知版本首次清档点击不应直接删除', r);
    await page.click('#btnClearRecord'); await sleep(100);
    r = await page.evaluate(() => ({
      label: document.getElementById('btnClearRecord').textContent,
      status: document.getElementById('settingsSaveStatus').textContent,
      locked: ZMXY_APP.storage.isProgressLocked(),
      raw: localStorage.getItem('zmxy.progress.v2'), backup: localStorage.getItem('zmxy.progress.v2.backup'), records: localStorage.getItem('zmxy.records.v1'),
      settings: ZMXY_APP.storage.getSettings(), soundKey: localStorage.getItem('zmxy.settings.v1')
    }));
    check(r.locked === false && r.raw === null && r.backup === null && r.records === null, '清档后未知版本键未删除/未解锁', r);
    check(r.label.includes('已清除') && r.status.includes('本地进度已清除'), '清档后缺少反馈文案', r);
    check(r.settings.sound === false && r.settings.quality === 'high' && r.settings.hitstopScale === 0 && r.soundKey !== null, '清档不应重置设置', r);
    await page.click('#btnSettingsBack'); await sleep(80);
    r = await page.evaluate(() => {
      const A = ZMXY_APP;
      const info = A.storage.submitStageResult('0-1', { win: true, elapsed: 60, maxCombo: 10, grade: '甲' });
      return { saved: info.saved, locked: info.locked, clears: info.progress.stages['0-1'].clears, raw: JSON.parse(localStorage.getItem('zmxy.progress.v2')) };
    });
    check(r.saved === true && r.locked === false && r.clears === 1 && r.raw.version === 2 && r.raw.stages['0-1'].clears === 1, '清档后无法恢复保存', r);
    await reloadApp(page);
    r = await page.evaluate(() => ZMXY_APP.storage.getProgress());
    check(r.stages['0-1'] && r.stages['0-1'].clears === 1, '清档恢复后的新进度刷新未保留', r);
  });

  /* ============================================================
     10. 存储不可用 + 写入失败（第 8 节 7）
     ============================================================ */
  await reporter.group('存储不可用：可启动/可玩、内存会话有效、提示不可用、刷新丢失', async () => {
    const blocked = await openBlockedStoragePage(browser);
    try {
      const bp = blocked.page;
      let r = await bp.evaluate(() => { const A = ZMXY_APP; return { available: A.storage.available, state: A.game.state, progress: A.storage.getProgress() }; });
      check(r.available === false && r.state === 'menu' && isDefaultProgress(r.progress), '存储不可用时应能启动并回落默认进度', r);
      r = await bp.evaluate(() => {
        const s = ZMXY_APP.storage;
        const setHero = s.setLastHero('wukong');
        const setStage = s.setLastStage('0-1');
        return { setHero, setStage, progress: s.getProgress(), unlocked: s.isStageUnlocked('0-1'), resume: s.getResumeStage() };
      });
      check(r.setHero === false && r.setStage === false && r.progress.lastHeroId === 'wukong' && r.progress.lastStageId === '0-1' && r.unlocked === true && r.resume === '0-1', '存储不可用时内存会话状态错误', r);

      await bp.click('#btnSettings'); await sleep(100);
      r = await bp.evaluate(() => ({ status: document.getElementById('settingsSaveStatus').textContent, disabled: document.getElementById('btnClearRecord').disabled, btn: document.getElementById('btnClearRecord').textContent }));
      check(r.status.includes('浏览器禁用了本地存储') && r.disabled === true && r.btn.includes('不可用'), '存储不可用时设置页提示错误', r);
      await bp.click('#btnSettingsBack'); await sleep(80);

      await startPrologue(bp);
      await bp.click('#btnEnter'); await waitState(bp, 'playing'); await sleep(60);
      await bp.evaluate(() => ZMXY_APP.game.finish(true)); await waitState(bp, 'victory'); await sleep(100);
      r = await bp.evaluate(() => ({ record: document.getElementById('resultRecord').textContent, saved: ZMXY_APP.game.result.saved, clears: (ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears, progress: ZMXY_APP.storage.getProgress() }));
      check(r.record.includes('浏览器禁用了本地存储') && r.saved === false && r.clears === 1 && r.progress.stages['0-1'].clears === 1, '存储不可用结算提示/内存战绩错误', r);

      await reloadApp(bp);
      r = await bp.evaluate(() => ({ available: ZMXY_APP.storage.available, progress: ZMXY_APP.storage.getProgress() }));
      check(r.available === false && isDefaultProgress(r.progress), '存储不可用刷新后应回到默认进度', r);
      assertNoErrors(blocked.errors, '存储不可用页');
    } finally {
      await blocked.page.close();
    }
  });

  await reporter.group('写入失败：内存保留进度并提示，恢复后可继续合并写入', async () => {
    await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    await reloadApp(page);
    await startPrologue(page);
    await page.click('#btnEnter'); await waitState(page, 'playing');
    await page.waitForFunction(() => ZMXY_APP.game.battleTime > 0.05, { timeout: 3000 });
    await page.evaluate(() => {
      window.__origSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === 'zmxy.progress.v2') throw new DOMException('quota', 'QuotaExceededError');
        return window.__origSetItem.call(this, k, v);
      };
    });
    await page.evaluate(() => ZMXY_APP.game.finish(true)); await waitState(page, 'victory'); await sleep(100);
    let r = await page.evaluate(() => {
      const A = ZMXY_APP;
      return { saved: A.game.result.saved, locked: A.game.result.locked, clears: (A.storage.getStageRecord('0-1') || { clears: 0 }).clears, record: document.getElementById('resultRecord').textContent, raw: localStorage.getItem('zmxy.progress.v2'), mem: A.storage.getStageRecord('0-1') };
    });
    const rawAfterFail = r.raw ? JSON.parse(r.raw) : null;
    check(r.saved === false && r.locked === false && r.clears === 1 && r.record.includes('未能写入本地存档') && (!rawAfterFail || !rawAfterFail.stages['0-1']) && r.mem && r.mem.clears === 1, '写入失败结算/内存状态错误', r);
    const firstBestTime = r.mem.bestTime;
    check(typeof firstBestTime === 'number' && firstBestTime > 0, '写入失败时内存未保留最快用时', r.mem);

    r = await page.evaluate(() => {
      Storage.prototype.setItem = window.__origSetItem;
      delete window.__origSetItem;
      const s = ZMXY_APP.storage;
      const second = s.submitStageResult('0-1', { win: true, elapsed: 45, maxCombo: 12, grade: '甲' });
      return { saved: second.saved, clears: second.progress.stages['0-1'].clears, bestTime: second.progress.stages['0-1'].bestTime, bestCombo: second.progress.stages['0-1'].bestCombo, raw: JSON.parse(localStorage.getItem('zmxy.progress.v2')) };
    });
    check(r.saved === true && r.clears === 2 && r.bestTime === firstBestTime && r.bestCombo === 12 && r.raw.stages['0-1'].clears === 2, '写入恢复后未合并内存进度', r);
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
