/* 第二章移动端：0-1/1-1/1-2 已通后，手机竖屏从章节卡进入 2-1，画布/信息板/六个触控按钮可见，首波三星道童可生成。 */
import { launchBrowser, openGame, waitForApp, waitState, makeReporter, check, assertNoErrors, sleep } from './helpers.mjs';

const reporter = makeReporter();
let browser;

async function main() {
  browser = await launchBrowser();
  const opened = await openGame(browser, { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { clearStorage: true });
  const page = opened.page, errors = opened.errors;
  await page.evaluate(() => {
    const A = window.ZMXY_APP;
    A.storage.submitStageResult('0-1', { win: true, elapsed: 60, maxCombo: 20, damageTaken: 0, grade: '甲' });
    A.storage.submitStageResult('1-1', { win: true, elapsed: 30, maxCombo: 12, damageTaken: 30, grade: '甲' });
    A.storage.submitStageResult('1-2', { win: true, elapsed: 28, maxCombo: 12, damageTaken: 60, grade: '乙' });
    A.storage.setLastStage('2-1');
  });
  await page.reload({ waitUntil: 'load' }); await waitForApp(page); await sleep(140);

  await reporter.group('第二章手机竖屏：章节卡→2-1 三星坪简报→战斗、画布/信息板/六个触控按钮与首波三星道童', async () => {
    await page.tap('#btnStart'); await page.waitForFunction(() => ZMXY_APP.ui.current === 'world'); await sleep(200);
    await page.tap('.wm-card[data-world-chapter="xianyue"]'); await sleep(220);
    const intro = await page.evaluate(() => ({ sheet: !document.getElementById('wmSheet').hidden, text: document.getElementById('wmSheet').innerText.replace(/\s+/g, ' '), enter: !!document.querySelector('#wmSheet [data-world-enter]') }));
    check(intro.sheet && intro.enter && intro.text.includes('可挑战') && intro.text.includes('2-1'), '手机第二章浮窗未显示可挑战入口', intro);
    await page.tap('#wmSheet [data-world-enter]'); await waitState(page, 'intro'); await sleep(160);
    let r = await page.evaluate(() => ({ ui: ZMXY_APP.ui.current, stage: ZMXY_APP.game.stageId, title: document.getElementById('introTitle').textContent, theme: ZMXY_APP.game.themeId, dock: getComputedStyle(document.getElementById('touchDock')).display }));
    check(r.ui === 'intro' && r.stage === '2-1' && r.title === '三星坪' && r.theme === 'xianyue' && r.dock === 'none', '手机 2-1 简报/主题/操作栏状态错误', r);
    await page.evaluate(() => document.getElementById('btnEnter').scrollIntoView({ block: 'center' })); await sleep(80);
    await page.tap('#btnEnter'); await waitState(page, 'playing'); await sleep(200);
    r = await page.evaluate(() => {
      const stage = document.getElementById('stage').getBoundingClientRect();
      const dock = getComputedStyle(document.getElementById('touchDock')).display;
      const buttons = Array.from(document.querySelectorAll('.touch-btn')).map((b) => b.getBoundingClientRect().toJSON());
      return { state: ZMXY_APP.game.state, ui: ZMXY_APP.ui.current, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'), stage: stage.toJSON(), dock: dock, buttons: buttons, hud: getComputedStyle(document.getElementById('portraitHud')).display };
    });
    check(r.state === 'playing' && r.ui === 'playing' && r.overlayHidden, '手机未能进入 2-1 战斗', r);
    check(Math.abs(r.stage.width - 390) < 1 && Math.abs(r.stage.height - 219.375) < 1.2 && r.dock === 'flex' && r.hud === 'block', '手机 2-1 画布/信息板/触控区未显示', r);
    check(r.buttons.length === 6 && r.buttons.every((b) => b.width >= 60 && b.height >= 60 && b.left >= 0 && b.right <= 390 && b.bottom <= 844), '手机 2-1 六个触控按钮缺失或越界', r.buttons);
    await page.waitForFunction(() => ZMXY_APP.game.enemies.filter((e) => e.state !== 'dead').length === 2, { timeout: 2500 }).catch(() => {});
    const e = await page.evaluate(() => ZMXY_APP.game.enemies.filter((e) => e.state !== 'dead').map((e) => ({ type: e.type, cls: e.constructor === ZMXY.SanxingDaotongEnemy })));
    check(e.length === 2 && e.every((x) => x.type === 'sanxing_daotong' && x.cls), '手机 2-1 首波未生成两只三星道童', e);
  });

  assertNoErrors(errors, '第二章手机端页面');
  console.log('\n第二章手机端测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n第二章手机端测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
