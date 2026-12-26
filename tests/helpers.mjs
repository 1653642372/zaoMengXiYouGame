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
