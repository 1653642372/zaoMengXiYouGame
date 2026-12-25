# 2026-12-25 · PERF-01 · 命中卡顿性能基线（优化前）

> 任务：PERF-01（测量工具与基线） · 状态：已完成
> 后续：本材料形成后的 PERF-01 提交为 `87b1af9`，已推送 `origin/main`（GitHub）；基线采集时 JSON 里的 `git.dirty=true` 是当时尚未提交的事实记录。
> 原始数据：[2026-12-25-PERF-01-baseline.json](2026-12-25-PERF-01-baseline.json)
> CPU profile：[2026-12-25-PERF-01-baseline-A.cpuprofile](2026-12-25-PERF-01-baseline-A.cpuprofile)
> 工具：[tests/perf.mjs](../../../tests/perf.mjs)（`npm run test:perf`）；基线策略见 [performance.md](../../tech/performance.md)

## 1. 环境与构建

| 项 | 值 |
| --- | --- |
| 时间 | 2026-12-25 14:13（Asia/Shanghai；JSON `generatedAt` 2026-12-25T06:13:45Z） |
| 代码 | base commit `7d22680`（V1.0 文档提交）+ PERF-01 工作区改动（`tests/perf.mjs`、`package.json` 脚本、文档）——JSON `git.dirty=true`；**未改游戏 `js/` 代码** |
| 机器 | Windows 10.0.19045 x64，Intel i7-7700HQ（8 逻辑核），7.9 GB 内存；Chrome 157.0.8103.51（headless/new），Node v22.20.0，puppeteer-core 26.3.0 |
| 图形 | 页面 WebGL 探测：`ANGLE (Intel, Intel(R) HD Graphics 630 ..., Direct3D11 vs_5_0 ps_5_0, D3D11)` |
| 窗口/像素 | viewport 1280×720，DPR 2，canvas 2560×1440；`quality` 设置尚未实现（V0.2 默认 DPR 上限 2）；焦点 `true`、可见 `visible` |
| 启动参数 | `--hide-scrollbars --autoplay-policy=no-user-gesture-required --mute-audio --no-first-run --disable-background-networking --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows` |
| 随机性 | Math.random 替换为固定种子 mulberry32：`20261225` |
| 参数 | `--runs=3 --measure-ms=10000 --idle-ms=5000 --warmup-ms=1500 --profile` |
| 临时文件 | Chrome profile 放仓库内 D 盘 `.tmp/perf`，结束后清理（不落 C 盘） |

**复现命令（在项目根目录，D 盘）：**

```powershell
npm run test:perf -- --runs=3 --out=docs/process/materials/2026-12-25-PERF-01-baseline.json --profile --profile-out=docs/process/materials/2026-12-25-PERF-01-baseline-A.cpuprofile
```

## 2. 场景与夹具（只改测试状态，不改渲染/逻辑）

- **A 命中密集**（10s × 3 次）：进入序章战斗后，把 2 只石甲猴设为 `hp=maxHp=1e7`、固定在玩家前方 x=600/640、`defense=0`、`state=idle`、`cooldown=999`、`dropChance=0`；玩家固定 x=520、满血、`invuln=999`。每 80ms 重置位置防止被击退出判定；每 50ms 用 `input.setVirtual('attack')` 按一下（与触屏同一输入入口），持续打出四段连击。
- **B Boss 高压**（10s × 3 次）：进入战斗后清掉当前波，设置 `director.phase='boss'` 并调用 `game._spawnBoss()` 生成赤魇妖王；设 `maxHp=1e7/hp=2.5e6`（25%，首次命中触发三阶段），玩家无敌并跟随 Boss 身边，持续 50ms 一次攻击输入。
- **C-menu**（5s × 3 次）：全新页面停在主菜单，无输入。
- **C-battle**（5s × 3 次）：进入序章战斗并等第一波生成（正常 2 只赤尾妖卒），不做夹具、不发输入，计 5s。用于看“战斗空闲”的基础成本。
- 每次测量前有 1500ms 预热；rAF 帧间隔用 `requestAnimationFrame` 时间戳计算；`PerformanceObserver('longtask')` 记录测量窗口内的长任务。暂停/后台不参与。

## 3. 结果（优化前基线；同一台机器）

帧间隔单位 ms；p50/p95/p99 用线性插值。`>50ms` 是帧间隔计数；`longtasks` 是 PerformanceObserver 的 >50ms 长任务数量；`hits` 是该测量窗口内的命中数（低速时模拟推进极少）。

### A 命中密集（10s/次）

| run | 帧数(rAF) | p50 | p95 | p99 | max | >50ms 帧 | longtasks | hits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 14 | 650.2 | 1013.3 | 1069.46 | 1083.5 | 13 | 2 | 4 |
| 2 | 13 | 858.45 | 1028.29 | 1072.38 | 1083.4 | 12 | 3 | 4 |
| 3 | 10 | 1133.4 | 1460.06 | 1465.37 | 1466.7 | 9 | 6 | 2 |
| **中位数** | — | **858.45** | **1028.29** | **1072.38** | — | **12** | **3** | **4** |

### B Boss 高压（10s/次）

| run | 帧数(rAF) | p50 | p95 | p99 | max | >50ms 帧 | longtasks | hits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 27 | 241.7 | 779 | 799.95 | 800 | 25 | 3 | 1 |
| 2 | 29 | 200.1 | 900.78 | 1036.62 | 1050.2 | 26 | 3 | 1 |
| 3 | 29 | 200 | 905.08 | 1220.67 | 1333.1 | 27 | 1 | 1 |
| **中位数** | — | **200.1** | **900.78** | **1036.62** | — | **26** | **3** | **1** |

### C-menu（5s/次）

| run | 帧数(rAF) | p50 | p95 | p99 | max | >50ms 帧 | longtasks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 215 | 16.9 | 33.4 | 33.59 | 33.7 | 0 | 0 |
| 2 | 221 | 16.8 | 33.4 | 33.58 | 49.8 | 0 | 0 |
| 3 | 214 | 16.9 | 33.5 | 33.69 | 50.1 | 1 | 0 |
| **中位数** | — | **16.9** | **33.4** | **33.59** | — | **0** | **0** |

### C-battle（5s/次，无玩家输入、无夹具；敌人 AI 正常）

| run | 帧数(rAF) | p50 | p95 | p99 | max | >50ms 帧 | longtasks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 56 | 50 | 243.46 | 778.93 | 950 | 21 | 0 |
| 2 | 57 | 50 | 204.1 | 823.4 | 933.4 | 18 | 0 |
| 3 | 50 | 50 | 158.28 | 780.07 | 883.3 | 19 | 0 |
| **中位数** | — | **50** | **204.1** | **780.07** | — | **19** | **0** |

### 结论（基线）

- **命中一出现，帧率断崖**：A 场景中位帧间隔 **858ms（约 1.2fps）**、p95 1028ms；B 场景 p95 **901ms**。这是静态代码审计之后首次用数据确认“命中卡顿”在本机非常严重。
- **战斗空闲也不满帧**：C-battle p50=50ms（约 20fps），即便没有命中也没有输入；菜单（C-menu）p50 16.9ms（约 59fps）。所以 M1 不能只修命中路径，**普通战斗渲染本身（DPR2/背景/HUD/基础每帧成本）也要查**。命中后再叠加到 1–2fps 是更严重的第二层问题。
- `longtasks` 只统计主线程 >50ms 任务，A 仅 2–6 个，远少于被拖慢的帧数——说明这些超长帧的**等待主要不在 JS 主线程**。见下节 profile。
- 基线只是读取现状，没有做任何优化；上面的所有目标（p95≤20ms、无>50ms、≥25% 改善）**均未达标**。按 M1 计划要先做 PERF-02~05 再复测，不能把基线当验收通过。

## 4. CPU profile 摘要（额外一次 A 场景，因为低帧率不计入 3 次帧统计）

- 采集 10.36s，5125 个样本；原始 profile 见 [链接](2026-12-25-PERF-01-baseline-A.cpuprofile)。
- Top（self time / 占比）：

| 函数 | self ms | 占比 |
| --- | --- | --- |
| `(idle)` | 9402.93 | 90.79% |
| `(program)` | 478.48 | 4.62% |
| `stroke` | 84.01 | 0.81% |
| `strokeText` | 63.67 | 0.61% |
| `fill` | 55.78 | 0.54% |
| `Input.setVirtual@js/input.js:85` | 22.47 | 0.22% |
| `font@js/hud.js:13` | 17.11 | 0.17% |
| `Renderer._drawParticles@js/renderer.js:350` | 15.89 | 0.15% |
| `save` | 14.77 | 0.14% |
| `createRadialGradient` | 12.88 | 0.12% |
| `Backdrop.drawAmbient@js/backdrop.js:404` | 12.08 | 0.12% |
| `Game.step@js/game.js:195` | 10.28 | 0.10% |
| `createOscillator` | 10.2 | 0.10% |
| `Renderer.draw@js/renderer.js:34` | 8.27 | 0.08% |

- CDP `TaskDuration / ScriptDuration`（10s 窗口）：A run1 0.5725s / 0.322s；run2 0.6092s / 0.3258s；run3 0.8266s / 0.4359s；profile 10.36s 窗口 1.0524s / 0.4793s。主线程大部分时间空闲。
- **解释（暂定）**：JS 主线程不是瓶颈，90.79% idle 与仅 2–6 个主线程 longtask 指向**离主线程的绘制/栅格/GPU/compositor/呈现等待**。Tile 中的 `ctx.filter` 命中闪白与 Canvas `shadowBlur`/大分辨率每帧绘制仍可能是主要成本（它们可能发生在 GPU/raster 侧，CPU JS profile 看不到），但**这份 profile 本身不能证明**。PERF-02 应把“去掉 filter 后的同场景复测”作为受控实验；必要时再用 Chrome tracing（cc/gpu 类别）或更换平台设置确认。不要在文档/日志里把猜测写成已证实根因。
- 其它可见的小项：`stroke`/`strokeText`/`fill` 合计 ~203ms、`createRadialGradient` 12.88ms、粒子绘制 15.89ms——不是当前 500–1400ms 帧间隔的量级，先修主嫌疑。

## 5. 局限与下一步

- 这是**本机 headless** 的基线（Windows + Chrome 157 + Intel HD 630 ANGLE）。真实 GPU、不同设备、headed 模式会有差异；只能作为同机 A/B 对照的起点，不能泛化成所有玩家数值。C-battle 没有玩家攻击但敌人 AI 会正常行动（“hits” 只统计玩家命中，这里为 0）。
- 测量窗口偶有超时（如 B run3 实际 11.04s、B run2 10.02s），原始 JSON 的 `measuredMs` 为准；p50/p95/p99 仍按各自窗口内的全部帧间隔计算。
- 窗口内命中数很少（A 2–4 次、B 1 次），因为模拟推进被超长帧拖慢；优化后命中数会显著增加、负载会变化，因此必须用同一夹具重测，不能仅比较“p95 数字变小”而忽略 hits 变化。原始 JSON 保留 frameDeltas 与 hits。
- 下一步：**PERF-02**（去命中逐帧 filter + hitFlash 在 hitstop 内按视觉时间衰减）→ 同机 A/B 复测；再看是否需要给 Canvas 绘制做 GPU tracing。C-battle 的 50ms 提示 PERF-04 的画质/DPR/缓存也是 M1 必做项，不要只停留在命中路径。
- 记录表已回填 [performance.md](../../tech/performance.md) 3.4；status/log 已同步。下一次测量应写到新的日期/任务文件，不能覆盖本基线。
