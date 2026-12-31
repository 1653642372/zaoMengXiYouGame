/* UI-MAP-01 大地图先行切片：六章一屏、情报层级、主菜单导航、键盘/触屏与手机竖横屏。 */
import { launchBrowser, openGame, waitForApp, waitState, makeReporter, check, assertNoErrors, sleep, openWorld, startPrologue, enterPrologueBattle, finishPrologue } from './helpers.mjs';

const reporter = makeReporter();
let browser;

async function seedRecord(page, clears) {
  await page.evaluate((n) => {
    const s = ZMXY_APP.storage;
    s.resetProgress();
    for (let i = 0; i < n; i++) s.submitStageResult('0-1', { win: true, elapsed: 47.8, maxCombo: 34, damageTaken: 0, grade: '甲' });
  }, clears);
  await page.reload({ waitUntil: 'load' });
  await waitForApp(page);
  await sleep(140);
}

function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }

async function main() {
  browser = await launchBrowser();

  /* ============================================================
     1. 新档总览：六章一屏、五段道路、六块主题地貌、初始只开序章
     ============================================================ */
  let opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  let page = opened.page;
  const errors1 = opened.errors;
  await openWorld(page);

  await reporter.group('新档大地图：六章一屏、道路首尾相连、地貌与进度正确', async () => {
    const r = await page.evaluate(() => {
      const stage = document.getElementById('stage').getBoundingClientRect();
      const nodes = [...document.querySelectorAll('#worldNodes .world-node')];
      const tags = nodes.map((n) => {
        const tag = n.querySelector('.world-tag').getBoundingClientRect();
        const seal = n.querySelector('.world-seal').getBoundingClientRect();
        return { id: n.dataset.worldChapter, x: tag.x, y: tag.y, w: tag.width, h: tag.height, sx: seal.x, sy: seal.y, sw: seal.width, sh: seal.height, cls: n.className };
      });
      const overlaps = [];
      for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
        const a = tags[i], b = tags[j];
        if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) overlaps.push([a.id, b.id]);
      }
      const chapters = window.ZMXY.WORLD_CHAPTERS;
      const beds = [...document.querySelectorAll('#wmRoads .wm-road-bed')];
      const ends = beds.map((p) => { const L = p.getTotalLength(); return [p.getPointAtLength(0), p.getPointAtLength(L)]; });
      const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      const roadLinked = ends.length === 5 && ends.every((e, i) => d(e[0], { x: chapters[i].x, y: chapters[i].y }) < 42 && d(e[1], { x: chapters[i + 1].x, y: chapters[i + 1].y }) < 42);
      const xianyue = document.querySelector('#worldArt [data-zone="xianyue"]');
      return {
        ui: window.ZMXY_APP.ui.current, state: window.ZMXY_APP.game.state,
        worldHidden: document.getElementById('screen-world').hidden, desktop: getComputedStyle(document.getElementById('worldDesktop')).display,
        mobile: getComputedStyle(document.getElementById('worldMobile')).display,
        pips: [...document.querySelectorAll('#worldPips i')].map((i) => i.className),
        progress: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' '),
        nodes: tags, overlaps, roadCount: beds.length, roadLinked,
        zones: [...document.querySelectorAll('#worldArt [data-zone]')].map((g) => g.dataset.zone),
        artShapes: document.querySelectorAll('#worldArt path, #worldArt ellipse, #worldArt circle, #worldArt rect, #worldArt use').length,
        xianShapes: xianyue ? xianyue.querySelectorAll('path, ellipse, circle, rect, use').length : 0,
        artText: document.getElementById('worldArt').textContent,
        focus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.worldChapter : null,
        dossierHidden: document.getElementById('worldDossier').hidden, sheetHidden: document.getElementById('wmSheet').hidden,
        scroll: [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight],
        stage: { x: stage.x, y: stage.y, w: stage.width, h: stage.height },
        aria: nodes.map((n) => n.getAttribute('aria-label'))
      };
    });
    check(r.ui === 'world' && r.state === 'menu' && r.worldHidden === false, '主菜单启程未打开大地图', r);
    check(r.desktop !== 'none' && r.mobile === 'none', '桌面应显示完整地图而非手机布局', r);
    check(r.nodes.length === 6 && r.nodes.every((n) => n.id) && r.overlaps.length === 0, '六章印记未完整显示或相互重叠', r.overlaps);
    check(r.nodes.every((n) => n.sx >= r.stage.x - 1 && n.sy >= r.stage.y - 1 && n.sx + n.sw <= r.stage.x + r.stage.w + 1 && n.sy + n.sh <= r.stage.y + r.stage.h + 1), '章节印记超出舞台', r.nodes);
    check(r.nodes.every((n) => !n.id || true) && r.nodes.filter((n) => n.cls.includes('is-unlocked')).map((n) => n.id).join() === 'prologue', '新档应只解锁序章', r.nodes.map((n) => n.cls));
    check(r.nodes.filter((n) => n.cls.includes('is-locked')).length === 5, '新档应有五章未解锁');
    check(norm(r.progress).includes('已启 1 / 6 章') && r.pips.filter((c) => c.includes('is-on')).length === 1, '新档进度计数错误', { progress: r.progress, pips: r.pips });
    check(r.roadCount === 5 && r.roadLinked, '五段道路未把六章首尾串起', { roadCount: r.roadCount, endsLinked: r.roadLinked });
    check(r.zones.length === 6 && ['prologue', 'huaguoshan', 'xianyue', 'tianting', 'lingshan', 'yuxugong'].every((id) => r.zones.includes(id)), '六章地貌分组不完整', r.zones);
    check(r.artShapes >= 600 && r.xianShapes >= 180, '地图/三星洞细节数量不足', { artShapes: r.artShapes, xianShapes: r.xianShapes });
    check(r.artText.includes('斜月三星') && r.artText.includes('听道崖'), '三星洞的匾额/听道崖细节缺失');
    check(r.focus === 'prologue', '打开大地图后焦点应落在当前可挑战的序章印记', r.focus);
    check(r.dossierHidden && r.sheetHidden, '总览不应默认展示浮窗');
    check(r.scroll[0] <= r.scroll[1] + 1 && r.scroll[2] <= r.scroll[3] + 1, '桌面大地图出现页面溢出', r.scroll);
    check(r.aria.length === 6 && r.aria.filter((a) => a.includes('未解锁')).length === 5 && r.aria.filter((a) => a.includes('已解锁')).length === 1, '章节印记读屏标签状态错误', r.aria);
  });

  await reporter.group('键盘：序章浮窗可由 Enter 打开并直达旧简报；Escape 逐层返回', async () => {
    check(await page.evaluate(() => document.activeElement && document.activeElement.dataset.worldChapter === 'prologue'), '初始焦点不在序章印记');
    await page.keyboard.press('Enter'); await sleep(260);
    let r = await page.evaluate(() => ({
      panel: document.getElementById('worldMap').dataset.panel, chapter: document.getElementById('worldDossier').dataset.chapter,
      hidden: document.getElementById('worldDossier').hidden, sealed: document.querySelectorAll('#worldDossier .world-sealed-note').length,
      intel: document.querySelectorAll('#worldDossier .world-intel:not(.is-sealed)').length,
      primary: document.querySelector('#worldDossier [data-world-enter]') ? { disabled: document.querySelector('#worldDossier [data-world-enter]').disabled } : null,
      focus: document.activeElement && document.activeElement.hasAttribute('data-world-enter'),
      text: document.getElementById('worldDossier').innerText.replace(/\s+/g, ' '), holes: document.getElementById('worldDossier').querySelectorAll('.world-intel').length
    }));
    check(r.panel === 'open' && r.chapter === 'prologue' && r.hidden === false && r.sealed === 0 && r.intel === 3, '序章情报未完整展开', r);
    check(r.focus === true && r.primary && r.primary.disabled === false, '序章浮窗应聚焦可用的「踏入」按钮', r);
    check(r.text.includes('旧志') && r.text.includes('地貌') && r.text.includes('人物') && r.text.includes('0-1') && r.text.includes('落霞谷'), '序章情报/关卡信息缺失', r.text.slice(0, 200));
    await page.keyboard.press('Escape'); await sleep(240);
    r = await page.evaluate(() => ({ panel: document.getElementById('worldMap').dataset.panel, ui: ZMXY_APP.ui.current, focus: document.activeElement && document.activeElement.dataset.worldChapter, hidden: document.getElementById('worldDossier').hidden }));
    check(r.panel === 'closed' && r.ui === 'world' && r.hidden && r.focus === 'prologue', 'Escape 应先关浮窗并把焦点还给序章印记', r);
    await page.keyboard.press('Tab'); await sleep(60);
    check(await page.evaluate(() => document.activeElement && document.activeElement.dataset.worldChapter === 'huaguoshan'), 'Tab 未移动到下一个章节印记');
    await page.keyboard.press('Enter'); await sleep(240);
    r = await page.evaluate(() => ({ chapter: document.getElementById('worldDossier').dataset.chapter, focus: document.activeElement && document.activeElement.hasAttribute('data-world-close'), sealed: document.querySelectorAll('#worldDossier .world-sealed-note').length }));
    check(r.chapter === 'huaguoshan' && r.sealed === 3 && r.focus === true, '键盘打开未解锁章节后应遮蔽情报并聚焦关闭按钮', r);
    await page.keyboard.press('Escape'); await sleep(200);
    check(await page.evaluate(() => document.activeElement && document.activeElement.dataset.worldChapter === 'huaguoshan' && ZMXY_APP.ui.current === 'world'), '关闭未解锁浮窗后焦点应回到花果山印记');
    await page.keyboard.press('Escape'); await sleep(220);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, menuHidden: document.getElementById('screen-menu').hidden, focus: document.activeElement && document.activeElement.id }));
    check(r.ui === 'menu' && r.menuHidden === false && r.focus === 'btnStart', '地图层 Escape 应返回主菜单按钮', r);
    await openWorld(page);
    await page.keyboard.press('Enter'); await sleep(240);
    await page.keyboard.press('Enter'); await waitState(page, 'intro'); await sleep(140);
    r = await page.evaluate(() => ({ state: ZMXY_APP.game.state, ui: ZMXY_APP.ui.current, introHidden: document.getElementById('screen-intro').hidden, focus: document.activeElement && document.activeElement.id, worldHidden: document.getElementById('screen-world').hidden }));
    check(r.state === 'intro' && r.ui === 'intro' && !r.introHidden && r.focus === 'btnEnter' && r.worldHidden, '序章浮窗的进入按钮未到达旧简报', r);
    await page.keyboard.press('Escape'); await waitState(page, 'menu'); await sleep(140);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, worldHidden: document.getElementById('screen-world').hidden, focus: document.activeElement && document.activeElement.dataset.worldChapter }));
    check(r.ui === 'world' && r.worldHidden === false && r.focus === 'prologue', '简报 Escape 应返回大地图并聚焦当前章节', r);
    await page.keyboard.press('Escape'); await sleep(240);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, menuHidden: document.getElementById('screen-menu').hidden, focus: document.activeElement && document.activeElement.id }));
    check(r.ui === 'menu' && r.menuHidden === false && r.focus === 'btnStart', '大地图 Escape 应返回主菜单', r);
  });

  await reporter.group('未解锁章节：问号遮蔽、解锁条件、不可进入；关闭/返回可恢复', async () => {
    await openWorld(page);
    await page.click('#worldNodes [data-world-chapter="xianyue"]'); await sleep(260);
    const r = await page.evaluate(() => {
      const d = document.getElementById('worldDossier');
      const dr = d.getBoundingClientRect();
      const nodes = [...document.querySelectorAll('#worldNodes .world-node')].map((n) => Math.max(n.querySelector('.world-tag').getBoundingClientRect().bottom, n.querySelector('.world-seal').getBoundingClientRect().bottom));
      const b = d.querySelector('[data-world-primary]');
      return {
        chapter: d.dataset.chapter, intel: d.querySelectorAll('.world-intel:not(.is-sealed)').length, sealed: d.querySelectorAll('.world-intel.is-sealed').length,
        notes: [...d.querySelectorAll('.world-sealed-note')].map((x) => x.textContent.trim()), lock: d.querySelector('.world-lock-hint') ? d.querySelector('.world-lock-hint').innerText.replace(/\s+/g, ' ') : '',
        text: d.innerText.replace(/\s+/g, ' '), primary: b ? { disabled: b.disabled, enter: b.hasAttribute('data-world-enter') } : null,
        nodesAbove: nodes.every((n) => n <= dr.top + 1), panel: dr.toJSON(),
        contentOut: (() => { const ib = d.querySelector('.world-dossier-inner').getBoundingClientRect(); return [...d.querySelectorAll('.world-intel, .world-dossier-lead, .world-stages-row, .world-dossier-cta, .world-dossier-close')].some((e) => { const x = e.getBoundingClientRect(); return x.left < ib.left - 1 || x.right > ib.right + 1 || x.top < ib.top - 1 || x.bottom > ib.bottom + 1; }); })(),
        focusClose: document.activeElement && document.activeElement.hasAttribute('data-world-close'),
        sheetDisplay: getComputedStyle(document.getElementById('wmSheet')).display, panelState: document.getElementById('worldMap').dataset.panel
      };
    });
    check(r.chapter === 'xianyue' && r.intel === 0 && r.sealed === 3, '未解锁章节应封存三类情报', r);
    check(r.notes.length === 3 && r.notes.every((x) => x.includes('？')), '未解锁情报应使用问号遮蔽', r.notes);
    check(r.text.includes('未解锁') && r.text.includes('通关「花果山巅」后解封') && r.text.includes('斜月三星洞'), '未解锁浮窗缺少状态/解锁条件/章名', r.text.slice(0, 220));
    check(r.primary && r.primary.disabled === true && r.primary.enter === false, '未解锁章节的主按钮应禁用且不可进入', r.primary);
    check(r.nodesAbove, '浮窗打开时仍有章节印记被遮挡', r.panel);
    check(r.contentOut === false, '未解锁浮窗内容溢出面板', r.contentOut);
    check(r.focusClose && r.panelState === 'open' && r.sheetDisplay === 'none', '未解锁浮窗的初始焦点/打开状态错误', r);
    await page.click('#worldDossier [data-world-close]'); await sleep(230);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'world' && document.getElementById('worldMap').dataset.panel === 'closed' && document.activeElement.dataset.worldChapter === 'xianyue'), '关闭按钮未关闭浮窗并还焦点');
    await page.click('.world-back'); await sleep(220);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'menu' && document.activeElement.id === 'btnStart'), '返回山门按钮未返回主菜单');
  });
  assertNoErrors(errors1, '新档桌面');
  await page.close();

  /* ============================================================
     2. 已有序章战绩：序章已通、第一章解锁，情报更多；未实现关卡诚实禁用
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page = opened.page;
  const errors2 = opened.errors;
  await seedRecord(page, 1);
  await openWorld(page);

  await reporter.group('序章通关后：第一章解锁为可挑战，1-1 可进入 1-2 未解锁，刷新保持', async () => {
    let r = await page.evaluate(() => ({
      progress: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' '),
      pips: [...document.querySelectorAll('#worldPips i')].map((x) => x.className),
      states: Object.fromEntries([...document.querySelectorAll('#worldNodes .world-node')].map((n) => [n.dataset.worldChapter, n.className.replace('world-node ', '')])),
      text: document.getElementById('worldDossier').hidden
    }));
    check(r.progress === '已启 2 / 6 章' && r.pips.filter((x) => x.includes('is-done')).length === 1 && r.pips.filter((x) => x.includes('is-on')).length === 1, '通关后进度应为 2/6、一枚已通一枚已启', r);
    check(r.states.prologue.includes('is-done') && r.states.huaguoshan.includes('is-unlocked') && r.states.xianyue.includes('is-locked'), '通关后章节状态错误', r.states);
    await page.click('#worldNodes [data-world-chapter="huaguoshan"]'); await sleep(260);
    r = await page.evaluate(() => {
      const d = document.getElementById('worldDossier'), b = d.querySelector('[data-world-primary]');
      return {
        intel: d.querySelectorAll('.world-intel:not(.is-sealed)').length, sealed: d.querySelectorAll('.world-intel.is-sealed').length,
        lock: d.querySelectorAll('.world-lock-hint').length, chips: [...d.querySelectorAll('.world-stage-chip')].map((x) => x.innerText.replace(/\s+/g, ' ')),
        text: d.innerText.replace(/\s+/g, ' '), primary: b ? { disabled: b.disabled, enter: b.hasAttribute('data-world-enter'), text: b.innerText.replace(/\s+/g, ' ') } : null,
        contentOut: (() => { const ib = d.querySelector('.world-dossier-inner').getBoundingClientRect(); return [...d.querySelectorAll('.world-intel, .world-dossier-lead, .world-stages-row, .world-dossier-cta, .world-dossier-close')].some((e) => { const x = e.getBoundingClientRect(); return x.left < ib.left - 1 || x.right > ib.right + 1 || x.top < ib.top - 1 || x.bottom > ib.bottom + 1; }); })(), focus: document.activeElement && document.activeElement.hasAttribute('data-world-close'),
        primaryFocus: !!(b && document.activeElement === b)
      };
    });
    check(r.intel === 3 && r.sealed === 0 && r.lock === 0, '已解锁章节应显示完整三类情报', r);
    check(r.chips.length === 2 && r.chips[0].includes('1-1') && r.chips[0].includes('水帘洞外') && r.chips[0].includes('可挑战') && r.chips[1].includes('1-2') && r.chips[1].includes('花果山巅') && r.chips[1].includes('未解锁'), '花果山关卡可挑战/未解锁标签错误', r.chips);
    check(r.text.includes('可挑战') && r.text.includes('东胜神洲') && r.text.includes('巨灵神') && !r.text.includes('试炼筹备中'), '已解锁章节文案不完整', r.text.slice(0, 260));
    check(r.primary && r.primary.disabled === false && r.primary.enter === true && r.primary.text.includes('踏入水帘洞外'), '第一章 1-1 应可进入且主按钮文案正确', r.primary);
    check(r.contentOut === false && (r.focus === true || r.primaryFocus === true), '花果山浮窗内容溢出或焦点错误', r);
    await page.click('#worldDossier [data-world-primary]'); await waitState(page, 'intro'); await sleep(120);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'intro' && ZMXY_APP.game.stageId === '1-1' && document.getElementById('introTitle').textContent === '水帘洞外'), '第一章可挑战但未进入 1-1 简报');
    await page.click('#btnEnter'); await waitState(page, 'playing');
    await page.waitForFunction(() => ZMXY_APP.game.enemies.filter((e) => e.state !== 'dead').length === 2, { timeout: 2000 }).catch(() => {});
    r = await page.evaluate(() => ({ state: ZMXY_APP.game.state, stage: ZMXY_APP.game.stageId, types: ZMXY_APP.game.enemies.filter((e) => e.state !== 'dead').map((e) => e.type) }));
    check(r.state === 'playing' && r.stage === '1-1' && r.types.length === 2 && r.types.every((t) => t === 'shijiahou'), '1-1 应能进入战斗并生成第一波石甲猴', r);
    await page.reload({ waitUntil: 'load' }); await waitForApp(page); await sleep(140);
    await openWorld(page);
    r = await page.evaluate(() => ({ progress: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' '), ch1: document.querySelector('#worldNodes [data-world-chapter="huaguoshan"]').className }));
    check(r.progress === '已启 2 / 6 章' && r.ch1.includes('is-unlocked'), '刷新后大地图未按已有战绩恢复解锁状态', r);
  });
  assertNoErrors(errors2, '解锁桌面');
  await page.close();

  /* ============================================================
     3. 手机竖屏：地图缩略全览 + 六张章节卡 + 底部浮卷 + 真实触屏
     ============================================================ */
  opened = await openGame(browser, { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { clearStorage: true });
  page = opened.page;
  const errors3 = opened.errors;
  await openWorld(page, { touch: true });

  await reporter.group('手机竖屏：六张章节卡一屏可见、无横向溢出、浮卷可开关', async () => {
    let r = await page.evaluate(() => ({
      desktop: getComputedStyle(document.getElementById('worldDesktop')).display, mobile: getComputedStyle(document.getElementById('worldMobile')).display,
      cards: [...document.querySelectorAll('.wm-card')].map((c) => { const b = c.getBoundingClientRect(); return { id: c.dataset.worldChapter, x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom, cls: c.className }; }),
      mapBox: (() => { const b = document.getElementById('wmArt').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })(),
      overflowX: document.documentElement.scrollWidth - innerWidth, focus: document.activeElement && document.activeElement.dataset.worldChapter, sheetHidden: document.getElementById('wmSheet').hidden,
      heroCard: document.getElementById('wmHeroCard').innerText.replace(/\s+/g, ' ')
    }));
    check(r.desktop === 'none' && r.mobile === 'flex', '390×844 应使用竖屏章节布局', r);
    check(r.cards.length === 6 && r.cards.every((c) => c.h >= 50 && c.w >= 150 && c.x >= 0 && c.right <= 390 && c.y >= 0 && c.bottom <= 844), '六张章节卡未在一屏内完整可见或触控过小', r.cards);
    check(r.cards.filter((c) => c.cls.includes('is-unlocked')).length === 1 && r.cards.find((c) => c.id === 'prologue').cls.includes('is-unlocked'), '手机新档章节卡状态错误');
    check(Math.abs(r.mapBox[2] - 390) < 1.5 && Math.abs(r.mapBox[3] - 219.375) < 2.5, '手机地图缩略未按 16:9 占满宽度', r.mapBox);
    check(r.overflowX <= 1 && r.sheetHidden && r.focus === 'prologue', '手机竖屏总览出现横向溢出、浮卷未隐藏或初始焦点错误', r);
    check(r.heroCard.includes('玄猿') && r.heroCard.includes('巡山行者'), '手机大地图缺少当前行者角色卡', r.heroCard);

    await page.tap('.wm-card[data-world-chapter="xianyue"]'); await sleep(300);
    r = await page.evaluate(() => {
      const s = document.getElementById('wmSheet'), b = s.getBoundingClientRect(), close = s.querySelector('[data-world-close]').getBoundingClientRect(), primary = s.querySelector('[data-world-primary]');
      return { hidden: s.hidden, panel: document.getElementById('worldMap').dataset.panel, box: [b.x, b.y, b.width, b.height], close: [close.width, close.height], sealed: s.querySelectorAll('.world-sealed-note').length, disabled: primary.disabled, scroll: [s.scrollWidth, s.clientWidth], focusClose: document.activeElement.hasAttribute('data-world-close'), text: s.innerText.replace(/\s+/g, ' ').slice(0, 160) };
    });
    check(!r.hidden && r.panel === 'open' && r.box[1] >= 0 && r.box[1] + r.box[3] <= 844 && r.box[0] >= 0 && r.box[0] + r.box[2] <= 390, '手机竖屏章节浮卷超出视口', r);
    check(r.close[0] >= 44 && r.close[1] >= 44 && r.focusClose && r.sealed === 3 && r.disabled === true, '手机浮卷关闭按钮过小、焦点/遮蔽/禁用态错误', r);
    check(r.scroll[0] <= r.scroll[1] + 1, '手机浮卷出现横向滚动', r);
    await page.tap('#wmSheet [data-world-close]'); await sleep(240);
    r = await page.evaluate(() => ({ hidden: document.getElementById('wmSheet').hidden, panel: document.getElementById('worldMap').dataset.panel, focus: document.activeElement.dataset.worldChapter }));
    check(r.hidden && r.panel === 'closed' && r.focus === 'xianyue', '手机关闭浮卷后状态/焦点错误', r);

    await page.tap('.wm-card[data-world-chapter="prologue"]'); await sleep(280);
    await page.tap('#wmSheet [data-world-enter]'); await waitState(page, 'intro'); await sleep(180);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state, intro: !document.getElementById('screen-intro').hidden, sheetHidden: document.getElementById('wmSheet').hidden }));
    check(r.ui === 'intro' && r.state === 'intro' && r.intro && r.sheetHidden, '手机竖屏从序章浮卷未进入旧简报', r);
    await page.keyboard.press('Escape'); await waitState(page, 'menu'); await sleep(140);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, worldHidden: document.getElementById('screen-world').hidden, focus: document.activeElement && document.activeElement.dataset.worldChapter }));
    check(r.ui === 'world' && r.worldHidden === false && r.focus === 'prologue', '手机简报 Escape 未返回大地图并聚焦当前章节', r);
    await page.keyboard.press('Escape'); await sleep(220);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'menu' && document.activeElement.id === 'btnStart'), '手机大地图 Escape 未返回主菜单');
  });
  assertNoErrors(errors3, '手机竖屏');
  await page.close();

  /* ============================================================
     4. 手机横屏：地图按 16:9 适配；返回按钮 ≥44px；浮卷不缩放、可触屏进入序章
     ============================================================ */
  opened = await openGame(browser, { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { clearStorage: true });
  page = opened.page;
  const errors4 = opened.errors;
  await openWorld(page, { touch: true });

  await reporter.group('手机横屏：地图适配不溢出，返回/浮卷保持 >=44px 触控尺寸', async () => {
    let r = await page.evaluate(() => {
      const cq = document.getElementById('worldCq').getBoundingClientRect();
      const tb = document.getElementById('worldDesktop').querySelector('.world-touch-back');
      const tr = tb.getBoundingClientRect();
      const back = document.querySelector('.world-back');
      const nodes = [...document.querySelectorAll('#worldNodes .world-node')];
      return {
        desktop: getComputedStyle(document.getElementById('worldDesktop')).display, mobile: getComputedStyle(document.getElementById('worldMobile')).display,
        cq: [cq.x, cq.y, cq.width, cq.height], touchBack: { display: getComputedStyle(tb).display, w: tr.width, h: tr.height, x: tr.x, y: tr.y }, win: [innerWidth, innerHeight],
        scaledBack: getComputedStyle(back).display, nodes: nodes.map((n) => n.dataset.worldChapter),
        touchBackCount: document.querySelectorAll('.world-touch-back').length, overflowX: document.documentElement.scrollWidth - innerWidth, overflowY: document.documentElement.scrollHeight - innerHeight,
        hiddenSheet: document.getElementById('wmSheet').hidden
      };
    });
    check(r.desktop !== 'none' && r.mobile === 'none', '手机横屏应使用完整地图布局', r);
    check(r.cq[1] >= -1 && r.cq[1] + r.cq[3] <= 391 && r.cq[0] >= -1 && r.cq[0] + r.cq[2] <= 845, '手机横屏地图超出视口', r.cq);
    check(r.touchBack.display !== 'none' && r.touchBack.h >= 44 && r.touchBack.w >= 70 && r.touchBack.x >= 0 && r.touchBack.y >= 0, '横屏返回按钮未达 44px 触控尺寸或不可见', r.touchBack);
    check(r.scaledBack === 'none' && r.nodes.length === 6 && r.overflowX <= 1 && r.overflowY <= 1 && r.hiddenSheet, '横屏缩放返回按钮未隐藏/章节节点/溢出状态错误', r);

    await page.tap('#worldNodes [data-world-chapter="prologue"]'); await sleep(320);
    r = await page.evaluate(() => {
      const s = document.getElementById('wmSheet'), b = s.getBoundingClientRect(), close = s.querySelector('[data-world-close]').getBoundingClientRect(), enter = s.querySelector('[data-world-enter]').getBoundingClientRect();
      const d = document.getElementById('worldDossier');
      return { hidden: s.hidden, display: getComputedStyle(s).display, box: [b.x, b.y, b.width, b.height], close: [close.width, close.height], enter: [enter.width, enter.height], enterTop: enter.top, enterBottom: enter.bottom, win: [innerWidth, innerHeight], sheetFocus: document.activeElement.hasAttribute('data-world-enter'), deskDossierDisplay: getComputedStyle(d).display, deskDossierClass: d.className };
    });
    check(!r.hidden && r.display === 'block' && r.box[0] >= 0 && r.box[0] + r.box[2] <= 844 && r.box[1] >= 0 && r.box[1] + r.box[3] <= 390, '横屏章节浮卷未适配为视口内底部浮卷', r);
    check(r.close[0] >= 44 && r.close[1] >= 44 && r.enter[0] >= 100 && r.enter[1] >= 44 && r.sheetFocus, '横屏浮卷关闭/进入按钮过小或未聚焦', r);
    check(r.deskDossierDisplay === 'none', '横屏不应同时显示缩放版旧浮卷', r);
    await page.tap('#wmSheet [data-world-close]'); await sleep(260);
    r = await page.evaluate(() => ({ hidden: document.getElementById('wmSheet').hidden, panel: document.getElementById('worldMap').dataset.panel, focus: document.activeElement.dataset.worldChapter }));
    check(r.hidden && r.panel === 'closed' && r.focus === 'prologue', '横屏关闭浮卷后状态/焦点错误', r);
    await page.tap('.world-touch-back'); await sleep(240);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'menu' && document.activeElement.id === 'btnStart'), '横屏返回按钮未返回主菜单');
    await openWorld(page, { touch: true });
    await page.tap('#worldNodes [data-world-chapter="prologue"]'); await sleep(300);
    await page.tap('#wmSheet [data-world-enter]'); await waitState(page, 'intro'); await sleep(160);
    check(await page.evaluate(() => ZMXY_APP.ui.current === 'intro' && ZMXY_APP.game.state === 'intro' && document.getElementById('wmSheet').hidden), '横屏浮卷未能进入旧简报');
  });
  assertNoErrors(errors4, '手机横屏');
  await page.close();

  /* ============================================================
     5. UI-01 动态简报/角色卡：关卡/章节/英雄数据驱动，简报返回大地图
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page = opened.page;
  const errors5 = opened.errors;
  await openWorld(page);

  await reporter.group('UI-01 角色卡与动态简报：数据驱动文案、当前行者、返回大地图', async () => {
    let r = await page.evaluate(() => ({
      hero: document.getElementById('worldHeroCard').innerText.replace(/\s+/g, ' '),
      heroLabel: document.getElementById('worldHeroCard').getAttribute('aria-label')
    }));
    check(r.hero.includes('玄猿') && r.hero.includes('巡山行者') && r.hero.includes('均衡'), '桌面大地图缺少当前行者角色卡', r);
    check(r.heroLabel === '当前行者：玄猿', '角色卡读屏标签错误', r.heroLabel);
    await page.click('#worldNodes [data-world-chapter="prologue"]'); await sleep(240);
    await page.click('#worldDossier [data-world-enter]'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({
      ui: ZMXY_APP.ui.current, stageId: ZMXY_APP.game.stageId,
      title: document.getElementById('introTitle').textContent,
      kicker: document.getElementById('introKicker').textContent,
      poem: document.getElementById('introPoem').textContent,
      copy: document.getElementById('introCopy').textContent,
      objective: document.getElementById('introObjective').textContent,
      boss: document.getElementById('introBoss').textContent,
      heroLabel: document.getElementById('introHeroLabel').textContent,
      heroPerk: document.getElementById('introHeroPerk').textContent,
      enter: document.getElementById('introEnterStrong').textContent,
      focus: document.activeElement && document.activeElement.id
    }));
    check(r.ui === 'intro' && r.stageId === '0-1' && r.focus === 'btnEnter', '序章简报状态/焦点错误', r);
    check(r.title === '落霞谷' && r.kicker.includes('序章') && r.kicker.includes('第一战'), '简报标题/副题未由章节/关卡数据生成', r);
    check(r.poem.includes('暮色燃尽群山') && r.copy.includes('妖王赤魇') && r.objective === '破三阵 · 讨妖王', '简报诗句/描述/目标未取自 stage.intro 数据', r);
    check(r.boss === '赤魇妖王' && r.heroLabel === '玄猿底牌' && r.heroPerk.includes('流火棍') && r.heroPerk.includes('踏云步'), '简报首领/角色信息未由数据生成', r);
    check(r.enter.includes('迎战') && r.enter.includes('落霞谷'), '简报主按钮未使用关卡名', r);
    await page.click('#btnIntroBack'); await sleep(240);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state, worldHidden: document.getElementById('screen-world').hidden, focus: document.activeElement && document.activeElement.dataset.worldChapter }));
    check(r.ui === 'world' && r.state === 'menu' && r.worldHidden === false && r.focus === 'prologue', '简报返回未回到大地图并聚焦当前章节', r);
  });
  assertNoErrors(errors5, 'UI-01 动态简报');
  await page.close();

  /* ============================================================
 6. UI-01 下一关/跨章解锁/结算返回大地图：真实 CH1-01 花果山 1-1/1-2 验证 v2 解锁链
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page = opened.page;
  const errors6 = opened.errors;
  await page.evaluate(() => {
    const Z = window.ZMXY;
    if (!Z.CHAPTER_BY_ID.huaguoshan || !Z.STAGE_BY_ID['1-1'] || !Z.STAGE_BY_ID['1-2']) throw new Error('CH1-01 花果山未注册');
  });
  await openWorld(page);

  await reporter.group('CH1-01 + UI-01 下一关与跨章解锁：0-1 首通解锁第一章，1-1→1-2 同章下一关，结算返回大地图', async () => {
    let r = await page.evaluate(() => ({ hua: document.querySelector('#worldNodes [data-world-chapter="huaguoshan"]').className, prog: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' ') }));
    check(r.hua.includes('is-locked') && r.prog.includes('已启 1 / 6 章'), '未通序章时第一章应保持锁定', r);
    await page.click('#worldNodes [data-world-chapter="prologue"]'); await sleep(220);
    await page.click('#worldDossier [data-world-enter]'); await waitState(page, 'intro'); await sleep(100);
    await enterPrologueBattle(page);
    await finishPrologue(page, { settle: 120 });
    r = await page.evaluate(() => {
      const A = ZMXY_APP, res = A.game.result, btn = document.getElementById('btnNextStage');
      return {
        ui: A.ui.current, focus: document.activeElement && document.activeElement.id, nextHidden: btn.hidden,
        nextText: btn.innerText.replace(/\s+/g, ' '), retryGhost: document.getElementById('btnRetry').classList.contains('btn-ghost'),
        record: document.getElementById('resultRecord').textContent,
        nextStageId: res.nextStageId, unlockedStageId: res.unlockedStageId, unlockedChapterId: res.unlockedChapterId,
        resultStage: res.stageId, progress: A.storage.getProgress()
      };
    });
    check(r.ui === 'result' && r.nextHidden === false && r.focus === 'btnNextStage', '首通后应显示并聚焦下一关按钮', r);
    check(r.nextStageId === '1-1' && r.unlockedStageId === '1-1' && r.unlockedChapterId === 'huaguoshan', '0-1 首通未解锁 1-1/第一章', r);
    check(r.nextText.includes('解锁第一章 · 花果山') && r.nextText.includes('下一关 · 1-1 水帘洞外'), '跨章下一关按钮文案错误', r.nextText);
    check(r.record.includes('解锁第一章') && r.retryGhost === true, '首通纪录/按钮主次未更新', r);
    check(r.progress.stages['0-1'].clears === 1 && r.progress.stages['1-1'] === undefined, '首通进度不应提前写入 1-1', r.progress);

    await page.click('#btnNextStage'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({
      ui: ZMXY_APP.ui.current, stageId: ZMXY_APP.game.stageId, title: document.getElementById('introTitle').textContent,
      objective: document.getElementById('introObjective').textContent, boss: document.getElementById('introBoss').textContent,
      poem: document.getElementById('introPoem').textContent, focus: document.activeElement && document.activeElement.id
    }));
    check(r.ui === 'intro' && r.stageId === '1-1' && r.title === '水帘洞外' && r.objective === '清理三波妖物' && r.boss === '—' && r.poem.includes('桃熟千年') && r.focus === 'btnEnter', '下一关未进入 1-1 动态简报', r);

    await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);
    await page.evaluate(() => ZMXY_APP.game.finish(true)); await waitState(page, 'victory'); await sleep(120);
    r = await page.evaluate(() => {
      const A = ZMXY_APP, res = A.game.result, btn = document.getElementById('btnNextStage');
      return {
        nextHidden: btn.hidden, nextText: btn.innerText.replace(/\s+/g, ' '), focus: document.activeElement && document.activeElement.id,
        unlockedStageId: res.unlockedStageId, unlockedChapterId: res.unlockedChapterId, nextStageId: res.nextStageId,
        title: document.getElementById('resultTitle').textContent, kicker: document.getElementById('resultKicker').textContent,
        record: document.getElementById('resultRecord').textContent, stats: document.getElementById('resultStats').innerText
      };
    });
    check(r.nextHidden === false && r.nextText.includes('下一关 · 花果山巅') && !r.nextText.includes('解锁第一章'), '同章下一关按钮文案错误', r);
    check(r.focus === 'btnNextStage' && r.unlockedStageId === '1-2' && r.unlockedChapterId === null && r.nextStageId === '1-2', '1-1 首通未解锁 1-2', r);
    check(r.title === '试炼已定' && r.kicker.includes('花果山 · 玄猿 · 战报') && r.record.includes('首次通关水帘洞外') && r.record.includes('解锁花果山巅') && r.stats.includes('/ 1'), '非序章胜利结算未使用关卡/角色数据或未显示解锁', r);

    await page.click('#btnNextStage'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({ stageId: ZMXY_APP.game.stageId, title: document.getElementById('introTitle').textContent, objective: document.getElementById('introObjective').textContent }));
    check(r.stageId === '1-2' && r.title === '花果山巅' && r.objective === '击败巨灵神', '1-2 动态简报错误', r);
    await page.keyboard.press('Escape'); await waitState(page, 'menu'); await sleep(220);
    r = await page.evaluate(() => {
      const d = document.getElementById('worldDossier');
      const hua = document.querySelector('#worldNodes [data-world-chapter="huaguoshan"]');
      return { ui: ZMXY_APP.ui.current, hua: hua.className, focus: document.activeElement && document.activeElement.dataset.worldChapter, prog: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' ') };
    });
    check(r.ui === 'world' && r.hua.includes('is-unlocked') && r.focus === 'huaguoshan' && r.prog.includes('已启 2 / 6 章'), '通关后返回大地图的状态/焦点/进度错误', r);
    await page.click('#worldNodes [data-world-chapter="huaguoshan"]'); await sleep(240);
    r = await page.evaluate(() => ({
      chips: [...document.querySelectorAll('#worldDossier .world-stage-chip')].map((x) => ({ text: x.innerText.replace(/\s+/g, ' '), cls: x.className, disabled: x.disabled, stage: x.dataset.worldStage })),
      primary: document.querySelector('#worldDossier [data-world-enter]') ? document.querySelector('#worldDossier [data-world-enter]').dataset.worldStage : null,
      text: document.getElementById('worldDossier').innerText.replace(/\s+/g, ' ')
    }));
    check(r.chips.length === 2 && r.chips[0].text.includes('1-1') && r.chips[0].text.includes('已通') && r.chips[0].text.includes('甲') && r.chips[0].cls.includes('is-done'), '1-1 已通记录/最佳成绩未显示', r.chips[0]);
    check(r.chips[1].text.includes('1-2') && r.chips[1].text.includes('可挑战') && r.chips[1].cls.includes('is-current') && r.chips[1].stage === '1-2', '1-2 解锁后可挑战状态错误', r.chips[1]);
    check(r.primary === '1-2' && r.text.includes('花果山') && r.text.includes('可挑战'), '大地图未以 v2 进度显示第一章可挑战', r);

    await page.click('#worldDossier [data-world-enter]'); await waitState(page, 'intro'); await sleep(100);
    await page.click('#btnEnter'); await waitState(page, 'playing'); await sleep(80);
    await page.evaluate(() => ZMXY_APP.game.finish(false)); await waitState(page, 'defeat'); await sleep(120);
    r = await page.evaluate(() => ({ title: document.getElementById('resultTitle').textContent, ribbon: document.getElementById('resultRibbon').textContent, menuText: document.getElementById('btnResultMenu').textContent, nextHidden: document.getElementById('btnNextStage').hidden, focus: document.activeElement && document.activeElement.id }));
    check(r.title === '道心未折' && r.ribbon.includes('暂别花果山') && r.menuText.includes('返回大地图') && r.nextHidden === true && r.focus === 'btnRetry', '非序章失败结算/按钮状态错误', r);
    await page.click('#btnResultMenu'); await sleep(260);
    r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, state: ZMXY_APP.game.state, worldHidden: document.getElementById('screen-world').hidden, focus: document.activeElement && document.activeElement.dataset.worldChapter }));
    check(r.ui === 'world' && r.state === 'menu' && r.worldHidden === false && r.focus === 'huaguoshan', '结算返回大地图失败', r);
  });
  assertNoErrors(errors6, 'UI-01 下一关');
  await page.close();

  /* ============================================================
 7. CH2-01 第二章数据/解锁/进关：1-2 首通解锁斜月三星洞，2-1 可进入
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page = opened.page;
  const errors7 = opened.errors;
  await page.evaluate(() => {
    const Z = window.ZMXY;
    if (!Z.CHAPTER_BY_ID.xianyue || !Z.STAGE_BY_ID['2-1'] || !Z.STAGE_BY_ID['2-2'] || !Z.STAGE_BY_ID['2-3']) throw new Error('CH2-01 斜月三星洞未注册');
    const s = ZMXY_APP.storage;
    s.resetProgress();
    s.submitStageResult('0-1', { win: true, elapsed: 47.8, maxCombo: 34, damageTaken: 0, grade: '甲' });
    s.submitStageResult('1-1', { win: true, elapsed: 30.1, maxCombo: 12, damageTaken: 20, grade: '甲' });
    s.submitStageResult('1-2', { win: true, elapsed: 27.0, maxCombo: 13, damageTaken: 40, grade: '乙' });
  });
  await page.reload({ waitUntil: 'load' }); await waitForApp(page); await sleep(140);
  await openWorld(page);

  await reporter.group('CH2-01/CH2-02 + UI-01 跨章解锁：1-2 首通解锁第二章，2-1 可进入、2-2/2-3 未解锁', async () => {
    let r = await page.evaluate(() => ({
      progress: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' '),
      states: Object.fromEntries([...document.querySelectorAll('#worldNodes .world-node')].map((n) => [n.dataset.worldChapter, n.className.replace('world-node ', '')]))
    }));
    check(r.progress === '已启 3 / 6 章' && r.states.prologue.includes('is-done') && r.states.huaguoshan.includes('is-done') && r.states.xianyue.includes('is-unlocked') && r.states.tianting.includes('is-locked'), '通关 1-2 后第二章应解锁且后续章仍锁定', r);
    await page.click('#worldNodes [data-world-chapter="xianyue"]'); await sleep(260);
    r = await page.evaluate(() => {
      const d = document.getElementById('worldDossier');
      return {
        chips: [...d.querySelectorAll('.world-stage-chip')].map((x) => ({ text: x.innerText.replace(/\s+/g, ' '), cls: x.className, disabled: x.disabled, stage: x.dataset.worldStage })),
        primary: d.querySelector('[data-world-enter]') ? d.querySelector('[data-world-enter]').dataset.worldStage : null,
        text: d.innerText.replace(/\s+/g, ' ')
      };
    });
    check(r.chips.length === 3 && r.chips[0].text.includes('2-1') && r.chips[0].text.includes('三星坪') && r.chips[0].text.includes('可挑战') && r.chips[1].text.includes('2-2') && r.chips[1].text.includes('听道崖') && r.chips[1].text.includes('未解锁') && r.chips[2].text.includes('2-3') && r.chips[2].text.includes('三星殿前') && r.chips[2].text.includes('未解锁'), '第二章三关可挑战/未解锁标签错误', r.chips);
    check(r.primary === '2-1' && r.text.includes('斜月三星洞') && r.text.includes('可挑战') && !r.text.includes('试炼筹备中'), '第二章解锁后主按钮/文案错误', r);
    await page.click('#worldDossier [data-world-enter]'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({
      stageId: ZMXY_APP.game.stageId, themeId: ZMXY_APP.game.themeId,
      title: document.getElementById('introTitle').textContent, objective: document.getElementById('introObjective').textContent,
      poem: document.getElementById('introPoem').textContent, focus: document.activeElement && document.activeElement.id
    }));
    check(r.stageId === '2-1' && r.themeId === 'xianyue' && r.title === '三星坪' && r.objective === '清理三波妖物' && r.poem.includes('三星坪上') && r.focus === 'btnEnter', '2-1 三星坪动态简报错误', r);
    await page.click('#btnEnter'); await waitState(page, 'playing');
    await page.waitForFunction(() => ZMXY_APP.game.enemies.length >= 2, { timeout: 3000 }).catch(() => {});
    r = await page.evaluate(() => ({
      state: ZMXY_APP.game.state, stage: ZMXY_APP.game.stageId,
      types: ZMXY_APP.game.enemies.map((e) => e.type),
      cls: ZMXY_APP.game.enemies.map((e) => e.constructor && e.constructor.name)
    }));
    check(r.state === 'playing' && r.stage === '2-1' && r.types.length === 2 && r.types.every((t) => t === 'sanxing_daotong') && r.cls.every((n) => n === 'SanxingDaotongEnemy'), '2-1 应能进入战斗并生成两只三星道童专属类', r);
    await page.evaluate(() => ZMXY_APP.game.finish(true)); await waitState(page, 'victory'); await sleep(120);
    r = await page.evaluate(() => {
      const res = ZMXY_APP.game.result, btn = document.getElementById('btnNextStage');
      return { nextHidden: btn.hidden, nextText: btn.innerText.replace(/\s+/g, ' '), nextStageId: res.nextStageId, unlockedStageId: res.unlockedStageId, title: document.getElementById('resultTitle').textContent, kicker: document.getElementById('resultKicker').textContent };
    });
    check(r.nextHidden === false && r.nextStageId === '2-2' && r.unlockedStageId === '2-2' && r.nextText.includes('下一关 · 听道崖') && r.title === '试炼已定' && r.kicker.includes('斜月三星洞'), '2-1 通关后未解锁/指向 2-2 听道崖', r);
    await page.click('#btnNextStage'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({ stageId: ZMXY_APP.game.stageId, title: document.getElementById('introTitle').textContent, objective: document.getElementById('introObjective').textContent }));
    check(r.stageId === '2-2' && r.title === '听道崖' && r.objective === '击败镇洞石狮', '2-2 听道崖动态简报错误', r);
  });
  assertNoErrors(errors7, 'CH2-01 第二章解锁');
  await page.close();

  /* ============================================================
 8. CH3-01 第三章数据/解锁/进关：2-3 首通解锁天庭，3-1 可进入
     ============================================================ */
  opened = await openGame(browser, { width: 1440, height: 900, deviceScaleFactor: 1 }, { clearStorage: true });
  page = opened.page;
  const errors8 = opened.errors;
  await page.evaluate(() => {
    const Z = window.ZMXY;
    if (!Z.CHAPTER_BY_ID.tianting || !Z.STAGE_BY_ID['3-1'] || !Z.STAGE_BY_ID['3-2'] || !Z.STAGE_BY_ID['3-3']) throw new Error('CH3-01 天庭未注册');
    const s = ZMXY_APP.storage;
    s.resetProgress();
    s.submitStageResult('0-1', { win: true, elapsed: 47.8, maxCombo: 34, damageTaken: 0, grade: '甲' });
    s.submitStageResult('1-1', { win: true, elapsed: 30.1, maxCombo: 12, damageTaken: 20, grade: '甲' });
    s.submitStageResult('1-2', { win: true, elapsed: 27.0, maxCombo: 13, damageTaken: 40, grade: '乙' });
    s.submitStageResult('2-1', { win: true, elapsed: 32.0, maxCombo: 15, damageTaken: 10, grade: '甲' });
    s.submitStageResult('2-2', { win: true, elapsed: 60.0, maxCombo: 18, damageTaken: 50, grade: '甲' });
    s.submitStageResult('2-3', { win: true, elapsed: 45.0, maxCombo: 28, damageTaken: 60, grade: '甲' });
  });
  await page.reload({ waitUntil: 'load' }); await waitForApp(page); await sleep(140);
  await openWorld(page);

  await reporter.group('CH3-01 + UI-01 跨章解锁：2-3 首通解锁第三章，3-1 可进入、3-2/3-3 未解锁', async () => {
    let r = await page.evaluate(() => ({
      progress: document.getElementById('worldProgressText').innerText.replace(/\s+/g, ' '),
      states: Object.fromEntries([...document.querySelectorAll('#worldNodes .world-node')].map((n) => [n.dataset.worldChapter, n.className.replace('world-node ', '')]))
    }));
    check(r.progress === '已启 4 / 6 章' && r.states.prologue.includes('is-done') && r.states.huaguoshan.includes('is-done') && r.states.xianyue.includes('is-done') && r.states.tianting.includes('is-unlocked') && r.states.lingshan.includes('is-locked'), '通关 2-3 后第三章应解锁且后续章仍锁定', r);
    await page.click('#worldNodes [data-world-chapter="tianting"]'); await sleep(260);
    r = await page.evaluate(() => {
      const d = document.getElementById('worldDossier');
      return {
        chips: [...d.querySelectorAll('.world-stage-chip')].map((x) => ({ text: x.innerText.replace(/\s+/g, ' '), cls: x.className, disabled: x.disabled, stage: x.dataset.worldStage })),
        primary: d.querySelector('[data-world-enter]') ? d.querySelector('[data-world-enter]').dataset.worldStage : null,
        text: d.innerText.replace(/\s+/g, ' ')
      };
    });
    check(r.chips.length === 3 && r.chips[0].text.includes('3-1') && r.chips[0].text.includes('南天门') && r.chips[0].text.includes('可挑战') && r.chips[1].text.includes('3-2') && r.chips[1].text.includes('通明殿') && r.chips[1].text.includes('未解锁') && r.chips[2].text.includes('3-3') && r.chips[2].text.includes('灵霄殿外') && r.chips[2].text.includes('未解锁'), '第三章三关可挑战/未解锁标签错误', r.chips);
    check(r.primary === '3-1' && r.text.includes('天庭') && r.text.includes('可挑战') && !r.text.includes('试炼筹备中'), '第三章解锁后主按钮/文案错误', r);
    await page.click('#worldDossier [data-world-enter]'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({
      stageId: ZMXY_APP.game.stageId, themeId: ZMXY_APP.game.themeId,
      title: document.getElementById('introTitle').textContent, objective: document.getElementById('introObjective').textContent,
      poem: document.getElementById('introPoem').textContent, focus: document.activeElement && document.activeElement.id
    }));
    check(r.stageId === '3-1' && r.themeId === 'tianting' && r.title === '南天门' && r.objective === '清理三波妖物' && r.poem.includes('南天门外') && r.focus === 'btnEnter', '3-1 南天门动态简报错误', r);
    await page.click('#btnEnter'); await waitState(page, 'playing');
    await page.waitForFunction(() => ZMXY_APP.game.enemies.length >= 2, { timeout: 3000 }).catch(() => {});
    r = await page.evaluate(() => ({
      state: ZMXY_APP.game.state, stage: ZMXY_APP.game.stageId,
      types: ZMXY_APP.game.enemies.map((e) => e.type),
      cls: ZMXY_APP.game.enemies.map((e) => e.constructor && e.constructor.name)
    }));
    check(r.state === 'playing' && r.stage === '3-1' && r.types.length === 2 && r.types.every((t) => t === 'nantian_bing') && r.cls.every((n) => n === 'NantianBingEnemy'), '3-1 应能进入战斗并生成两只专属 NantianBingEnemy', r);
    await page.evaluate(() => ZMXY_APP.game.finish(true)); await waitState(page, 'victory'); await sleep(120);
    r = await page.evaluate(() => {
      const res = ZMXY_APP.game.result, btn = document.getElementById('btnNextStage');
      return { nextHidden: btn.hidden, nextText: btn.innerText.replace(/\s+/g, ' '), nextStageId: res.nextStageId, unlockedStageId: res.unlockedStageId, title: document.getElementById('resultTitle').textContent, kicker: document.getElementById('resultKicker').textContent };
    });
    check(r.nextHidden === false && r.nextStageId === '3-2' && r.unlockedStageId === '3-2' && r.nextText.includes('下一关 · 通明殿') && r.title === '试炼已定' && r.kicker.includes('天庭'), '3-1 通关后未解锁/指向 3-2 通明殿', r);
    await page.click('#btnNextStage'); await waitState(page, 'intro'); await sleep(120);
    r = await page.evaluate(() => ({ stageId: ZMXY_APP.game.stageId, title: document.getElementById('introTitle').textContent, objective: document.getElementById('introObjective').textContent }));
    check(r.stageId === '3-2' && r.title === '通明殿' && r.objective === '击败金甲天将', '3-2 通明殿动态简报错误', r);
  });
  assertNoErrors(errors8, 'CH3-01 第三章解锁');
  await page.close();

  console.log('\n大地图测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n大地图测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
