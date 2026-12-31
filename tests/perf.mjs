/*
 * PERF-01 性能基线工具（只读测量，不改变游戏逻辑）。
 *
 * 用法：
 *   npm run test:perf
 *   npm run test:perf -- --runs=3 --out=docs/process/materials/2026-12-25-PERF-01-baseline.json
 *   npm run test:perf -- --profile --profile-out=docs/process/materials/2026-12-25-PERF-01-baseline-A.cpuprofile
 *   npm run test:perf -- --headed --scenarios=A,B
 *   npm run test:perf -- --runs=3 --quality=high        # 指定画质档（不传则用游戏默认 balanced）
 *
 * 场景：
 *   A         命中密集：两只高血量石甲猴被夹具固定在玩家面前，持续四段连击
 *   B         Boss 高压：把赤魇妖王血量设为 25%，触发三阶段并持续对打
 *   C-menu    菜单空闲 5s
 *   C-battle  战斗空闲 5s（不进输入、不接敌）
 *   D-wukong  孙悟空命中密集：A 夹具 + 悟空程序化美术/四段（CHAR-03 角色美术回归）
 *   D-bailong 小白龙命中密集：A 夹具 + 潮湿状态标记（CHAR-04 战斗/状态绘制回归）
 *   E-nezha   第二章 Boss 高压：2-3 三星殿前哪吒血量 25% 触发业火红莲阶段，持续四段连击（CH2-05 章节 Boss 回归）
 *
 * 场景夹具只设置测试状态（血量/位置/冷却/输入）来稳定产生目标负载，
 * 不替换 render/update/step，也不修改游戏代码。基线/优化后必须同机、同浏览器、
 * 同参数对比；原始 JSON 写入 docs/process/materials/。
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { ROOT, GAME_URL, findBrowser, waitForApp, waitState, sleep, startPrologue, enterPrologueBattle } from './helpers.mjs';

const ALL_SCENARIOS = ['A', 'B', 'C-menu', 'C-battle', 'D-wukong', 'D-bailong', 'E-nezha'];
const DEFAULT_SEED = 20261225;
const VIEWPORT = { width: 1280, height: 720, deviceScaleFactor: 2, isMobile: false, hasTouch: false };
const LAUNCH_ARGS = [
  '--hide-scrollbars',
  '--autoplay-policy=no-user-gesture-required',
  '--mute-audio',
  '--no-first-run',
  '--disable-background-networking',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows'
];

function parseArgs(argv) {
  const out = { _: [] };
  for (const arg of argv) {
    if (!arg.startsWith('--')) { out._.push(arg); continue; }
    const eq = arg.indexOf('=');
    if (eq === -1) out[arg.slice(2)] = true;
    else out[arg.slice(2, eq)] = arg.slice(eq + 1);
  }
  return out;
}

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function resolvePath(p) {
  return path.isAbsolute(p) ? p : path.join(ROOT, p);
}

function round(v, digits = 2) {
  if (!Number.isFinite(v)) return null;
  const m = Math.pow(10, digits);
  return Math.round(v * m) / m;
}

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

function median(values) {
  const s = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!s.length) return null;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** 用固定种子的 mulberry32 替换 Math.random（页面初始化前）。 */
function installSeededRandom(seed) {
  let state = seed >>> 0;
  Math.random = function () {
    state += 0x6D2B79F5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ *
 * 场景夹具（在页面里执行）。所有夹具幂等、只影响测试状态。
 * ------------------------------------------------------------------ */

function fixtureA(wet) {
  const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
  p.x = 520; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true;
  p.hp = p.maxHp; p.mp = p.maxMp; p.invuln = 999; p.face = 1;
  const xs = [600, 640];
  const enemies = g.enemies.filter((e) => !e.boss);
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    e.maxHp = 1e7; e.hp = 1e7; e.defense = 0;
    e.x = xs[i % xs.length]; e.y = Z.GROUND; e.vx = 0; e.vy = 0; e.onGround = true;
    e.state = 'idle'; e.stateTime = 0; e.idleDuration = 999; e.cooldown = 999;
    e.invuln = 0; e.hitFlash = 0; e.dropChance = 0; e.wetTime = wet ? 999 : 0;
  }
  window.__perfCleanup = function () {
    clearInterval(window.__perfPin);
    clearInterval(window.__perfFeed);
  };
  window.__perfPin = setInterval(function () {
    if (g.state !== 'playing') return;
    const pp = g.player;
    pp.x = 520; pp.vx = 0; pp.y = Z.GROUND; pp.vy = 0; pp.onGround = true;
    pp.hp = pp.maxHp; pp.invuln = 999;
    for (let i = 0; i < g.enemies.length; i++) {
      const e = g.enemies[i];
      if (e.state === 'dead') continue;
      e.x = xs[i % xs.length]; e.y = Z.GROUND; e.vx = 0; e.vy = 0; e.onGround = true;
      e.state = 'idle'; e.stateTime = 0; e.idleDuration = 999; e.cooldown = 999;
      e.wetTime = wet ? 999 : 0;
    }
  }, 80);
  window.__perfFeed = setInterval(function () {
    if (g.state !== 'playing') return;
    A.input.setVirtual('attack', false, 'perf');
    A.input.setVirtual('attack', true, 'perf');
  }, 50);
}

function fixtureB() {
  const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
  g.enemies.length = 0;
  const stage = Z.STAGE_BY_ID[g.stageId] || Z.STAGE_BY_ID['0-1'];
  const bossIndex = stage.waves.findIndex((w) => w.enemies.some((en) => Z.ENEMY_DEFS[en.type].boss));
  g.director.waveIndex = bossIndex;
  g.director.phase = 'boss';
  g.director.waveSpawned = true;
  g.director.delay = 0;
  g.director.bossId = null;
  g._spawnWave(stage.waves[bossIndex], bossIndex);
  const boss = g.getBoss();
  boss.maxHp = 1e7;
  boss.hp = boss.maxHp * 0.25; /* 首次命中触发 30% 以下的三阶段 */
  boss.x = 760; boss.y = Z.GROUND; boss.vx = 0; boss.vy = 0;
  p.x = 680; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true;
  p.hp = p.maxHp; p.mp = p.maxMp; p.invuln = 999; p.face = 1;
  window.__perfCleanup = function () {
    clearInterval(window.__perfPin);
    clearInterval(window.__perfFeed);
  };
  window.__perfPin = setInterval(function () {
    if (g.state !== 'playing') return;
    const pp = g.player, b = g.getBoss();
    pp.y = Z.GROUND; pp.vy = 0; pp.onGround = true;
    pp.hp = pp.maxHp; pp.invuln = 999;
    if (b && b.state !== 'dead') {
      pp.x = Math.max(100, Math.min(1100, b.x - 80));
      pp.vx = 0;
    }
  }, 80);
  window.__perfFeed = setInterval(function () {
    if (g.state !== 'playing') return;
    A.input.setVirtual('attack', false, 'perf');
    A.input.setVirtual('attack', true, 'perf');
  }, 50);
}

function fixtureNezha() {
  const A = window.ZMXY_APP, g = A.game, Z = window.ZMXY, p = g.player;
  const boss = g.getBoss();
  if (!boss) throw new Error('E-nezha: 2-3 Boss 未生成');
  boss.maxHp = 1e7;
  boss.hp = boss.maxHp * 0.25; /* 首次命中直接进入第三阶段「业火红莲」 */
  boss.x = 760; boss.y = Z.GROUND; boss.vx = 0; boss.vy = 0;
  p.x = 680; p.y = Z.GROUND; p.vx = 0; p.vy = 0; p.onGround = true;
  p.hp = p.maxHp; p.mp = p.maxMp; p.invuln = 999; p.face = 1;
  window.__perfCleanup = function () {
    clearInterval(window.__perfPin);
    clearInterval(window.__perfFeed);
  };
  window.__perfPin = setInterval(function () {
    if (g.state !== 'playing') return;
    const pp = g.player, b = g.getBoss();
    pp.y = Z.GROUND; pp.vy = 0; pp.onGround = true;
    pp.hp = pp.maxHp; pp.invuln = 999;
    if (b && b.state !== 'dead') {
      pp.x = Math.max(100, Math.min(1100, b.x - 80));
      pp.vx = 0; pp.face = 1;
    }
  }, 80);
  window.__perfFeed = setInterval(function () {
    if (g.state !== 'playing') return;
    A.input.setVirtual('attack', false, 'perf');
    A.input.setVirtual('attack', true, 'perf');
  }, 50);
}

/* ------------------------------------------------------------------ *
 * 浏览器/页面
 * ------------------------------------------------------------------ */

async function openPerfPage(browser, seed) {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORT);
  const errors = [];
  page.on('pageerror', (err) => errors.push('PAGEERROR: ' + (err && err.stack ? err.stack : String(err))));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
  const client = await page.createCDPSession();
  await client.send('Performance.enable');
  await page.evaluateOnNewDocument(installSeededRandom, seed);
  await page.goto(GAME_URL, { waitUntil: 'load' });
  await waitForApp(page);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.reload({ waitUntil: 'load' });
  await waitForApp(page);
  await page.bringToFront();
  await sleep(250);
  const info = await page.evaluate(() => {
    let webgl = null;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl');
      if (gl) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        webgl = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      }
    } catch (err) { webgl = null; }
    return {
      userAgent: navigator.userAgent, hardwareConcurrency: navigator.hardwareConcurrency || null,
      deviceMemory: navigator.deviceMemory || null, dpr: window.devicePixelRatio,
      viewport: { w: window.innerWidth, h: window.innerHeight },
      canvas: (function () { const c = document.getElementById('game'); return c ? { w: c.width, h: c.height } : null; })(),
      visibility: document.visibilityState, hasFocus: document.hasFocus(), webgl: webgl
    };
  });
  return { page, client, errors, info };
}

async function startBattle(page) {
  await startPrologue(page);
  await enterPrologueBattle(page, { settle: 0 });
}

async function waitForWave(page) {
  await page.waitForFunction(() => {
    const g = window.ZMXY_APP && window.ZMXY_APP.game;
    return g && g.state === 'playing' && g.enemies && g.enemies.length >= 2;
  }, { timeout: 8000 });
}

async function prepareScenario(page, scenario) {
  if (scenario === 'C-menu') { await sleep(250); return; }
  if (scenario === 'E-nezha') {
    /* 第二章 Boss 场景：先写进度解锁 2-3，再走真实简报→开战，最后套用 Nezha 夹具。 */
    await page.evaluate(() => {
      const A = window.ZMXY_APP;
      A.storage.submitStageResult('0-1', { win: true, elapsed: 60, maxCombo: 20, damageTaken: 0, grade: '甲' });
      A.storage.submitStageResult('1-1', { win: true, elapsed: 30, maxCombo: 12, damageTaken: 30, grade: '甲' });
      A.storage.submitStageResult('1-2', { win: true, elapsed: 28, maxCombo: 12, damageTaken: 60, grade: '乙' });
      A.storage.setLastStage('2-3');
    });
    await page.reload({ waitUntil: 'load' });
    await waitForApp(page);
    await page.evaluate(() => {
      const A = window.ZMXY_APP;
      A.game.setStage('2-3');
      A.game.enterIntro();
    });
    await sleep(160);
    await page.click('#btnEnter');
    await waitState(page, 'playing');
    await page.waitForFunction(() => {
      const g = window.ZMXY_APP && window.ZMXY_APP.game;
      const b = g && g.getBoss();
      return !!(b && b.state !== 'dead');
    }, { timeout: 8000 });
    await page.evaluate(fixtureNezha);
    return;
  }
  if (scenario === 'D-wukong') {
    await page.evaluate(() => window.ZMXY_APP.game.setHero('wukong'));
  } else if (scenario === 'D-bailong') {
    await page.evaluate(() => window.ZMXY_APP.game.setHero('bailong'));
  }
  await startBattle(page);
  if (scenario === 'C-battle') { await waitForWave(page); return; }
  await waitForWave(page);
  if (scenario === 'A' || scenario === 'D-wukong' || scenario === 'D-bailong') {
    await page.evaluate(fixtureA, scenario === 'D-bailong');
  } else if (scenario === 'B') {
    await page.evaluate(fixtureB);
  } else {
    throw new Error('unknown scenario: ' + scenario);
  }
}

async function cdpMetrics(client) {
  const { metrics } = await client.send('Performance.getMetrics');
  const out = {};
  for (const m of metrics) out[m.name] = m.value;
  return out;
}

const CDP_METRIC_KEYS = [
  'TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration',
  'LayoutCount', 'RecalcStyleCount', 'JSHeapUsedSize', 'Nodes'
];

/**
 * 开始采集 → 等待 durationMs → 停止采集 → 返回原始帧间隔与长任务。
 * 可选同时做 CPU profile（只给独立的 profile 运行，不混入 3 次帧统计）。
 */
async function collectRun(page, client, durationMs, withProfile) {
  const before = await cdpMetrics(client);
  await page.evaluate(() => {
    const g = window.ZMXY_APP.game;
    const p = window.__perf = {
      frames: [], longTasks: [], active: true, started: performance.now(),
      hitsStart: g.stats ? (g.stats.hits || 0) : 0, longTaskSupported: false
    };
    p.raf = function (ts) {
      if (!p.active) return;
      p.frames.push(ts);
      requestAnimationFrame(p.raf);
    };
    requestAnimationFrame(p.raf);
    if (window.PerformanceObserver) {
      try {
        p.longTaskSupported = !PerformanceObserver.supportedEntryTypes || PerformanceObserver.supportedEntryTypes.indexOf('longtask') !== -1;
        p.observer = new PerformanceObserver(function (list) {
          const entries = list.getEntries();
          for (let i = 0; i < entries.length; i++) {
            p.longTasks.push({ startTime: entries[i].startTime, duration: entries[i].duration });
          }
        });
        p.observer.observe({ entryTypes: ['longtask'] });
      } catch (err) { p.longTaskSupported = false; }
    }
  });

  if (withProfile) {
    await client.send('Profiler.enable');
    await client.send('Profiler.start');
  }
  await sleep(durationMs);
  const raw = await page.evaluate(() => {
    const p = window.__perf, g = window.ZMXY_APP.game;
    p.active = false;
    if (p.observer) { try { p.observer.disconnect(); } catch (e) { /* ignore */ } }
    const deltas = [];
    for (let i = 1; i < p.frames.length; i++) deltas.push(p.frames[i] - p.frames[i - 1]);
    return {
      startedAt: p.started, endedAt: performance.now(), frameCount: p.frames.length,
      frameDeltas: deltas, longTasks: p.longTasks, longTaskSupported: p.longTaskSupported,
      hitsStart: p.hitsStart, hitsEnd: g.stats.hits, hits: g.stats.hits - p.hitsStart,
      gameState: g.state, battleTime: Math.round(g.battleTime * 1000) / 1000,
      quality: g.settings.quality
    };
  });
  let profile = null;
  if (withProfile) {
    const out = await client.send('Profiler.stop');
    profile = out.profile;
    await client.send('Profiler.disable');
  }
  const after = await cdpMetrics(client);
  const cdpDelta = {};
  for (const key of CDP_METRIC_KEYS) {
    if (typeof before[key] === 'number' && typeof after[key] === 'number') {
      cdpDelta[key] = round(after[key] - before[key], key === 'JSHeapUsedSize' ? 0 : 4);
    }
  }
  return { raw, profile, cdp: { delta: cdpDelta, before, after } };
}

function summarize(raw) {
  const ds = raw.frameDeltas.slice().sort((a, b) => a - b);
  const n = ds.length;
  const sum = ds.reduce((a, b) => a + b, 0);
  const mean = n ? sum / n : null;
  const longDurations = raw.longTasks.map((x) => x.duration);
  return {
    frameCount: raw.frameCount, intervalSamples: n,
    p50: round(percentile(ds, 0.5)), p95: round(percentile(ds, 0.95)), p99: round(percentile(ds, 0.99)),
    meanMs: round(mean), maxMs: ds.length ? round(ds[ds.length - 1]) : null,
    fpsMean: mean ? round(1000 / mean, 1) : null,
    over16_7ms: ds.filter((d) => d > 16.7).length,
    over25ms: ds.filter((d) => d > 25).length,
    over33ms: ds.filter((d) => d > 33).length,
    over50ms: ds.filter((d) => d > 50).length,
    longTasks: raw.longTasks.length,
    longTaskTotalMs: round(longDurations.reduce((a, b) => a + b, 0)),
    longTaskMaxMs: longDurations.length ? round(Math.max.apply(null, longDurations)) : 0,
    longTaskSupported: !!raw.longTaskSupported
  };
}

function aggregate(runs) {
  const keys = ['p50', 'p95', 'p99', 'meanMs', 'maxMs', 'fpsMean', 'over25ms', 'over33ms', 'over50ms', 'longTasks', 'longTaskTotalMs'];
  const out = {};
  for (const key of keys) {
    const values = runs.map((r) => r.summary[key]).filter((v) => typeof v === 'number' && Number.isFinite(v));
    if (!values.length) continue;
    out[key] = { median: round(median(values)), min: round(Math.min.apply(null, values)), max: round(Math.max.apply(null, values)) };
  }
  out.hitsMedian = round(median(runs.map((r) => r.hits)));
  return out;
}

function summarizeProfile(profile) {
  const nodes = new Map();
  for (const node of profile.nodes || []) nodes.set(node.id, node);
  const byKey = new Map();
  const samples = profile.samples || [], deltas = profile.timeDeltas || [];
  let totalUs = 0;
  for (let i = 0; i < samples.length; i++) {
    const node = nodes.get(samples[i]);
    if (!node || !deltas[i]) continue;
    const cf = node.callFrame || {};
    const url = String(cf.url || '');
    const short = url ? url.split('/').slice(-2).join('/') : '';
    const key = (cf.functionName || '(anonymous)') + (short ? '@' + short + ':' + ((cf.lineNumber || 0) + 1) : '');
    byKey.set(key, (byKey.get(key) || 0) + deltas[i]);
    totalUs += deltas[i];
  }
  const totalMs = (profile.endTime - profile.startTime) / 1000;
  const top = Array.from(byKey.entries())
    .map(([key, us]) => ({ fn: key, selfMs: round(us / 1000), pct: totalUs ? round(us / totalUs * 100) : null }))
    .sort((a, b) => b.selfMs - a.selfMs)
    .slice(0, 20);
  return { totalMs: round(totalMs), sampledMs: round(totalUs / 1000), samples: samples.length, top };
}

function gitInfo() {
  try {
    return {
      commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(),
      dirty: execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).trim().length > 0
    };
  } catch (err) { return null; }
}

function printRun(scenario, run) {
  const s = run.summary;
  console.log('  ' + scenario + ' run ' + run.index + ': ' +
    'p50=' + s.p50 + 'ms p95=' + s.p95 + 'ms p99=' + s.p99 + 'ms max=' + s.maxMs + 'ms ' +
    '>50ms=' + s.over50ms + ' longtasks=' + s.longTasks + ' hits=' + run.hits + ' ' +
    '(' + round(run.measuredMs) + 'ms / ' + s.frameCount + ' rAF)');
}

/* ------------------------------------------------------------------ *
 * main
 * ------------------------------------------------------------------ */

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const scenarioList = String(args.scenarios || args.scenario || ALL_SCENARIOS.join(','))
    .split(',').map((s) => s.trim()).filter(Boolean);
  for (const s of scenarioList) if (!ALL_SCENARIOS.includes(s)) throw new Error('未知场景：' + s + '（可用：' + ALL_SCENARIOS.join(', ') + '）');
  const runs = Math.max(1, Math.floor(num(args.runs, 3)));
  const measureMs = Math.max(1000, num(args['measure-ms'], 10000));
  const idleMs = Math.max(1000, num(args['idle-ms'], 5000));
  const warmupMs = Math.max(0, num(args['warmup-ms'], 1500));
  const seed = (num(args.seed, DEFAULT_SEED) >>> 0);
  const headed = !!args.headed;
  const wantProfile = !!args.profile;
  const quality = args.quality ? String(args.quality) : null;
  if (quality && ['high', 'balanced', 'low'].indexOf(quality) === -1) throw new Error('未知画质：' + quality + '（可用：high, balanced, low）');
  const outPath = args.out ? resolvePath(String(args.out)) : null;
  const profileOut = args['profile-out'] ? resolvePath(String(args['profile-out']))
    : (wantProfile && outPath ? outPath.replace(/\.json$/i, '') + '-A.cpuprofile' : null);

  // 依赖、缓存与临时 profile 不落 C 盘：全部放在仓库下的 D 盘 .tmp 中，结束时清理。
  const tempRoot = path.join(ROOT, '.tmp', 'perf');
  fs.mkdirSync(tempRoot, { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(tempRoot, 'profile-'));
  const browser = await puppeteer.launch({
    executablePath: findBrowser(),
    headless: headed ? false : 'new',
    args: LAUNCH_ARGS,
    defaultViewport: VIEWPORT,
    userDataDir
  });

  const result = {
    tool: 'tests/perf.mjs', format: 1, generatedAt: new Date().toISOString(),
    note: 'Baseline fixture measurement; game logic untouched. Compare same machine/browser/args only.',
    environment: {
      os: process.platform + ' ' + os.release() + ' ' + process.arch,
      cpu: (os.cpus()[0] && os.cpus()[0].model) || '',
      cpuCount: os.cpus().length,
      totalMemoryGB: round(os.totalmem() / 1024 / 1024 / 1024, 1),
      node: process.version,
      chrome: await browser.version(),
      puppeteer: JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/puppeteer-core/package.json'), 'utf8')).version,
      mode: headed ? 'headed' : 'headless',
      flags: LAUNCH_ARGS,
      viewport: VIEWPORT,
      git: gitInfo(),
      page: null
    },
    config: { scenarios: scenarioList, runs, measureMs, idleMs, warmupMs, seed, profile: wantProfile, quality: quality || 'default(balanced)' },
    scenarios: {}, profile: null, errors: []
  };

  for (const scenario of scenarioList) {
    const durationMs = scenario.indexOf('C-') === 0 ? idleMs : measureMs;
    const bucket = { durationMs, runs: [], aggregate: null };
    result.scenarios[scenario] = bucket;
    console.log('\n== ' + scenario + '（' + durationMs + 'ms × ' + runs + '）==');
    for (let i = 0; i < runs; i++) {
      const opened = await openPerfPage(browser, seed);
      const { page, client, errors, info } = opened;
      try {
        if (!result.environment.page) result.environment.page = info;
        if (quality) await page.evaluate((q) => window.ZMXY_APP.game.setSetting('quality', q), quality);
        await prepareScenario(page, scenario);
        await sleep(warmupMs);
        const measured = await collectRun(page, client, durationMs, false);
        const run = {
          index: i + 1, measuredMs: round(measured.raw.endedAt - measured.raw.startedAt),
          hits: measured.raw.hits, hitsStart: measured.raw.hitsStart, hitsEnd: measured.raw.hitsEnd,
          gameState: measured.raw.gameState, battleTime: measured.raw.battleTime,
          quality: measured.raw.quality,
          frameDeltas: measured.raw.frameDeltas.map((d) => round(d, 3)),
          longTasks: measured.raw.longTasks.map((t) => ({ duration: round(t.duration), startTime: round(t.startTime, 1) })),
          summary: summarize(measured.raw), cdp: measured.cdp.delta
        };
        bucket.runs.push(run);
        // 清理夹具；页面马上关闭
        await page.evaluate(() => { if (window.__perfCleanup) window.__perfCleanup(); }).catch(() => {});
        printRun(scenario, run);
      } finally {
        if (errors.length) result.errors.push.apply(result.errors, errors.map((e) => scenario + ': ' + e));
        await page.close().catch(() => {});
      }
    }
    bucket.aggregate = aggregate(bucket.runs);
    const a = bucket.aggregate;
    console.log('  aggregate median: p50=' + a.p50.median + 'ms p95=' + a.p95.median + 'ms p99=' + a.p99.median +
      'ms >50ms=' + a.over50ms.median + ' longtasks=' + a.longTasks.median + ' hits=' + a.hitsMedian);
  }

  if (wantProfile) {
    console.log('\n== CPU profile: scenario A（额外一次，不计入 3 次帧统计）==');
    const opened = await openPerfPage(browser, seed);
    const { page, client, errors, info } = opened;
    try {
      if (quality) await page.evaluate((q) => window.ZMXY_APP.game.setSetting('quality', q), quality);
      await prepareScenario(page, 'A');
      await sleep(warmupMs);
      const measured = await collectRun(page, client, measureMs, true);
      const profileSummary = summarizeProfile(measured.profile);
      result.profile = {
        scenario: 'A', measuredMs: round(measured.raw.endedAt - measured.raw.startedAt),
        summary: summarize(measured.raw), cdp: measured.cdp.delta,
        profileSummary: profileSummary, profileOut: profileOut ? path.relative(ROOT, profileOut) : null
      };
      if (profileOut) {
        fs.mkdirSync(path.dirname(profileOut), { recursive: true });
        fs.writeFileSync(profileOut, JSON.stringify(measured.profile));
      }
      console.log('  profile totalMs=' + profileSummary.totalMs + ' samples=' + profileSummary.samples);
      for (const t of profileSummary.top) console.log('   ' + String(t.pct).padStart(5) + '% ' + t.selfMs + 'ms ' + t.fn);
      await page.evaluate(() => { if (window.__perfCleanup) window.__perfCleanup(); }).catch(() => {});
    } finally {
      if (errors.length) result.errors.push.apply(result.errors, errors.map((e) => 'profileA: ' + e));
      await page.close().catch(() => {});
    }
  }

  await browser.close();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (err) { /* 临时 profile 清理失败不影响测量 */ }

  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
    console.log('\n已写入：' + path.relative(ROOT, outPath));
  } else {
    console.log('\n（未写文件；加 --out=<path.json> 保存原始数据）');
  }
  if (result.errors.length) {
    console.error('\n页面错误：\n' + result.errors.join('\n'));
    process.exitCode = 1;
  }
}

main().catch((err) => { console.error(err && err.stack ? err.stack : err); process.exit(1); });
