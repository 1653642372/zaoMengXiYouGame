import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GAME_URL = pathToFileURL(path.join(ROOT, 'index.html')).href;
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  throw new Error('未找到 Chrome 或 Edge。可通过环境变量 CHROME_PATH 指定浏览器可执行文件。');
}

export async function launchBrowser() {
  return puppeteer.launch({
    executablePath: findBrowser(),
    headless: 'new',
    args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--no-first-run', '--disable-background-networking'],
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1 }
  });
}

export async function openGame(browser, viewport, opts = {}) {
  const page = await browser.newPage();
  await page.setViewport(Object.assign({ width: 1440, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false }, viewport || {}));
  const errors = [];
  page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.stack));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
  await page.goto(GAME_URL, { waitUntil: 'load' });
  await waitForApp(page);
  if (opts.clearStorage) {
    await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    await page.reload({ waitUntil: 'load' });
    await waitForApp(page);
  }
  return { page, errors };
}

export async function waitForApp(page) {
  await page.waitForFunction(() => !!(window.ZMXY_APP && window.ZMXY_APP.game && window.ZMXY_APP.ui));
}

export async function waitState(page, state, timeout = 6000) {
  await page.waitForFunction((s) => window.ZMXY_APP.game.state === s, { timeout }, state);
}

/** 从主菜单按钮打开「山河问心图」；touch 为 true 时用真实触屏点按（手机用例）。 */
export async function openWorld(page, opts = {}) {
  if (opts.touch) await page.tap('#btnStart');
  else await page.click('#btnStart');
  await page.waitForFunction(() => window.ZMXY_APP.ui.current === 'world');
  await sleep(140);
}

/** 主菜单 → 山河问心图 → 序章浮窗 → 踏入落霞谷 → 旧简报。旧用例只换导航路径，不跳过任何界面。 */
export async function startPrologue(page, opts = {}) {
  await openWorld(page, opts);
  if (opts.touch) await page.tap('.wm-card[data-world-chapter="prologue"]');
  else await page.click('#worldNodes [data-world-chapter="prologue"]');
  await page.waitForFunction(() => window.ZMXY_APP.ui.world && window.ZMXY_APP.ui.world.currentId === 'prologue');
  await sleep(opts.touch ? 120 : 60);
  if (opts.touch) await page.tap('#wmSheet [data-world-enter]');
  else await page.click('#worldDossier [data-world-enter]');
  await waitState(page, 'intro');
}

/** 等待当前对话段进入可交互状态。 */
export async function waitDialogue(page, phase, timeout = 6000) {
  await page.waitForFunction((ph) => {
    const A = window.ZMXY_APP;
    const d = A && A.ui && A.ui.dialogue;
    return A.game.state === 'dialogue' && d && d.active && (!ph || d.phase === ph);
  }, { timeout }, phase || null);
}

/** 通过真实的「跳过剧情」入口 + 确认结束当前对话段；opts.touch 使用真实触摸点按。 */
export async function skipDialogue(page, opts = {}) {
  const phase = opts.phase || null;
  await waitDialogue(page, phase);
  if (opts.touch) {
    await page.tap('#dlgSkipBtn');
    await page.waitForFunction(() => !document.getElementById('dlgConfirm').hidden);
    await page.tap('#dlgSkipConfirm');
  } else {
    await page.click('#dlgSkipBtn');
    await page.waitForFunction(() => !document.getElementById('dlgConfirm').hidden);
    await page.click('#dlgSkipConfirm');
  }
  await page.waitForFunction(() => window.ZMXY_APP.game.state !== 'dialogue', { timeout: 6000 });
}

/** 从序章简报进入关卡：默认走跳过确认（会先进入真实战前对话）；opts.skip=false 时停在对话中。 */
export async function enterPrologueBattle(page, opts = {}) {
  if (opts.touch) await page.tap('#btnEnter');
  else await page.click('#btnEnter');
  await waitDialogue(page, 'before');
  if (opts.skip === false) return;
  await skipDialogue(page, Object.assign({}, opts, { phase: 'before' }));
  await waitState(page, 'playing');
  await sleep(opts.settle === undefined ? 100 : opts.settle);
}

/** 让序章战斗立刻胜利并处理战后对话，到达 victory 结算（仍走真实跳过确认）。 */
export async function finishPrologue(page, opts = {}) {
  await page.evaluate(() => window.ZMXY_APP.game.finish(true));
  await waitDialogue(page, 'after');
  await skipDialogue(page, Object.assign({}, opts, { phase: 'after' }));
  await waitState(page, 'victory');
  await sleep(opts.settle === undefined ? 100 : opts.settle);
}

export function makeReporter() {
  const passed = [];
  const failures = [];
  return {
    passed, failures,
    async group(name, fn) {
      try {
        await fn();
        passed.push(name);
        console.log('  \u2713 ' + name);
      } catch (err) {
        failures.push({ name, error: err });
        console.error('  \u2717 ' + name + '\n      ' + (err && err.message ? err.message : String(err)));
        throw err;
      }
    }
  };
}

export function check(cond, msg, extra) {
  if (!cond) throw new Error(msg + (extra === undefined ? '' : ' | ' + JSON.stringify(extra)));
}

export function assertNoErrors(errors, where) {
  if (errors.length) throw new Error((where || '页面') + '出现控制台/运行时错误：\n' + errors.join('\n'));
}
