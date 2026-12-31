# 性能：命中卡顿、测量协议与验收

> 状态：已批准 · **M1 完成**（2026-12-26 PERF-06 验收：最终统一组 A/B/C p95 均 16.8ms）；CH1-05/CHAR-03（2026-12-28）、CHAR-04/05 与 QLT-02（2026-12-29）复测未复现统一 16.8ms 基线，作为残余风险记录；CHAR-03/04 新增 D-wukong/D-bailong 场景；CH2-05（2026-12-31）新增 E-nezha 场景，A/E-nezha 3 轮 p95 均 16.7ms、>50ms 0、longtask 0（macOS M2，当前工作区）
> 最后更新：2026-12-31（CH2-05：新增 E-nezha 场景并复测 A/E-nezha 各 3×10s，p95 均 16.7ms、>50ms 0、longtask 0；保留 CH1-05/CHAR-03/CHAR-04/05/QLT-02 历史残余风险）
> 相关：[architecture.md](architecture.md) · [testing.md](testing.md) · [流程模板](../process/README.md) · [材料目录](../process/materials/)

## 1. 问题与范围

用户反馈：**攻击打到敌人时明显卡顿**。目标是不牺牲打击反馈（闪白/顿帧/音效/粒子）地消除真实掉帧，不是砍特效，也不是把刻意顿帧当掉帧。M1 结束前不开新角色/章节代码。

## 2. 现状：结论与残余

- **命中暴跌主因是 `hitSpark` 的粒子/环/斩光绘制**（逐粒子 `shadowBlur`、逐帧渐变的缓存/绘制），不是 JS 主循环本身，也不是 `ctx.filter`。证据：去 filter 后单独复测 p95 仍 1071ms；把 `fx.hitSpark` 临时置空后 p50 533→133ms，全部特效不画降到 50ms（详见 [PERF-02 材料](../process/materials/2026-12-25-PERF-02-filter-removal.md) 的消融表）。
- **PERF-06 最终验收（默认 balanced，最终统一组 3 次）**：**A / B / C-menu / C-battle p95 均 16.8ms**、无 >50ms 帧、longtask 0；A p50 16.7ms、命中 48；A `quality=high`（DPR2）p95 16.9ms。A 相对基线 p95 1028.29→16.8ms（−98.4%），B 900.78→16.8，C-battle 204.1→16.8 → **performance.md 3.3 验收通过，M1 收口**。
- **波动/残余**：首次统一组 A/B p95 33.4/33.5；更早重复组也有 A/B/high 33.3–33.5。测量时机器有后台负载（游戏/Edge/IDE，曾 60–73% CPU）；最终组、A 确认组与 high 对照均通过，但**不能保证每次复测都 60fps**。后续 M2 起按红线继续做性能回归。
- PERF-01~08 的**代码/测试/文档/验收全部完成**，看板均为 `done`；下一步 **M2 内容地基 → DATA-01**。所有性能声明有同机 A/B 原始数据；原始记录见 [PERF-06 验收](../process/materials/2026-12-26-PERF-06-acceptance.md)。

## 3. 测量协议

### 3.1 工具与命令

- `tests/perf.mjs`（`npm run test:perf`）：固定随机种子 20261225；每页 `localStorage.clear()`；`--runs`（默认 3）、`--scenarios`、`--measure-ms`、`--idle-ms`、`--warmup-ms`、`--headed`、`--quality=high|balanced|low`、`--out`、`--profile`、`--profile-out`。
- 输出原始 JSON（帧间隔数组、longtask、命中数、CDP 指标、环境）与可选 `.cpuprofile`；原始数据放 `docs/process/materials/YYYY-MM-DD-<task>-<topic>.json|.md`。
- 参考命令：`npm run test:perf -- --runs=3 --scenarios=A --out=docs/process/materials/<name>.json`。
- Chrome profile 临时目录在仓库 `.tmp/perf`（D 盘、运行后清理）；npm cache `D:\nodejs\node_cache`；不得写 C 盘 `%TEMP%`。
- 同机 A/B 必须同 Chrome、同窗口/DPR、同场地夹具；结果表写明环境。

### 3.2 固定场景

| 场景 | 设置（只改测试夹具，不改渲染/逻辑） |
| --- | --- |
| A 命中密集 | 序章开战后 2 只石甲猴 `hp=maxHp=1e7`、`defense=0`、固定 x≈600/640、`state=idle`、`cooldown=999`；玩家固定 x=520、满血、`invuln=999`；每 50ms 用 `input.setVirtual('attack')` 连四段，10s |
| B Boss 高压 | 清当前波、`director.phase='boss'` 并 `_spawnBoss()`；Boss `maxHp=1e7/hp=2.5e6`（首次命中触发三阶段）；玩家无敌并跟随，持续攻击 10s |
| C-menu / C-battle | 菜单空闲 5s；进入战斗等第一波生成后无玩家输入空闲 5s（敌人 AI 正常） |
| D-wukong | 与 A 相同的命中密集夹具，先把角色设为 `wukong`；衡量悟空专属美术/四段/技能在命中场景的帧预算（CHAR-03） |
| D-bailong | 与 A 相同的命中密集夹具，先把角色设为 `bailong` 并让目标 `wetTime=999`；衡量小白龙战斗与潮湿标记绘制（CHAR-04） |
| E-nezha | 写进度解锁 2-3 并进入三星殿前；哪吒 `maxHp=1e7/hp=2.5e6`（首次命中触发第三阶段「业火红莲」），玩家固定在 Boss 身后 80px、`invuln=999` 并持续四段；覆盖三头六臂/火区/乾坤圈/风火轮/连刺的阶段 3 负载（CH2-05） |

### 3.3 验收线（参考机）

参考环境：常见 4 核桌面 CPU、集成显卡、Chrome 稳定版、1280×720、DPR2、`quality=balanced`（内部分辨率上限 1.5×）。

1. 场景 A：p95 **≤20ms**，窗口内无 >50ms 帧（`longtask` 为 0）。
2. 相对优化前基线（V0.2 默认，无 quality，DPR 上限 2，2560×1440）p95 改善 **≥25%**；另用 `quality=high`（同 DPR2）复测，确认不只来自降分辨率。
3. 旧 `npm test`、`npm run test:mobile`、`npm run test:playthrough` 全过；玄猿伤害/冷却/无敌帧/顿帧时长/粒子数量级/音效触发不变。
4. 热路径无逐帧 `ctx.filter`；粒子绘制循环无逐粒子 `shadowBlur`/`createRadialGradient`（一次性缓存贴图除外且有注释）。
5. 视觉/手感：命中闪白、重击顿帧、镜头震动、刀光粒子仍可辨；留截图/手工记录。
6. 未达目标：必须记录实测、profile 结论、下一步；不把“看起来不卡”当通过，可建议用 `quality=low`，但默认档仍应达标。

### 3.4 测量记录表（中位数，单位 ms；来自 `process/materials`）

| 日期 | 阶段 | 场景/画质 | p50 | p95 | p99 | >50ms 帧 | longtask | 命中 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 | 基线（V0.2 默认，DPR2） | A 命中 | 858.45 | 1028.29 | 1072.38 | 12 | 3 | 4 |
| 2026-12-25 | 基线 | C-battle | 50 | 204.1 | 780.07 | 19 | 0 | 0 |
| 2026-12-25 | 基线 | C-menu | 16.9 | 33.4 | 33.59 | 0 | 0 | 0 |
| 2026-12-25 | PERF-02 去 filter（DPR2） | A 命中 | 583.3 | 1070.75 | 1080.95 | 16 | 2 | 4 |
| 2026-12-25 | PERF-03 粒子贴图化（quality=high，DPR2） | A 命中 | **33.4** | **50.1** | 50.1 | 15 | 0 | 48 |
| 2026-12-25 | PERF-04 默认 balanced | A 命中 | 33.4 | 50.1 | 56.43 | 19 | 0 | 48 |
| 2026-12-25 | PERF-04 默认 balanced | C-battle | 33.4 | 50.1 | 50.1 | 9 | 0 | 0 |
| 2026-12-26 | PERF-07 首轮（默认 balanced） | A 命中 | 17.0 | 49.9 | 50.1 | 6 | 0 | 48 |
| 2026-12-26 | PERF-07 复测（默认 balanced） | A 命中 | **16.7** | **33.3** | 33.4 | 0 | 0 | 48 |
| 2026-12-26 | PERF-07（默认 balanced） | C-battle | **16.9** | 33.5 | 47.87 | 2 | 0 | 0 |
| 2026-12-26 | PERF-08 A 最终组（默认 balanced） | A 命中 | **16.7** | **16.8** | 33.4 | 0 | 0 | 48 |
| 2026-12-26 | PERF-08 A 波动组（默认 balanced） | A 命中 | 16.7 | 33.3 | 33.4 | 0 | 0 | 48 |
| 2026-12-26 | PERF-08 A（quality=high） | A 命中 | 16.7 | 33.4 | 33.5 | 2 | 0 | 48 |
| 2026-12-26 | PERF-08 C-battle（默认 balanced） | C-battle | **16.7** | **16.8** | 16.8 | 0 | 0 | 0 |
| 2026-12-26 | PERF-08 B（默认 balanced） | B Boss | 16.7 | 33.4 | 33.5 | 0 | 0 | 23 |
| 2026-12-26 | PERF-06 最终统一组（balanced） | A 命中 | **16.7** | **16.8** | 33.4 | 0 | 0 | 48 |
| 2026-12-26 | PERF-06 最终统一组（balanced） | B Boss | **16.7** | **16.8** | 33.4 | 0 | 0 | 22 |
| 2026-12-26 | PERF-06 最终统一组（balanced） | C-menu | **16.7** | **16.8** | 16.8 | 0 | 0 | 0 |
| 2026-12-26 | PERF-06 最终统一组（balanced） | C-battle | **16.7** | **16.8** | 16.8 | 0 | 0 | 0 |
| 2026-12-26 | PERF-06 A 确认组（balanced） | A 命中 | 16.7 | 16.8 | 18.04 | 0 | 0 | 48 |
| 2026-12-26 | PERF-06 A（quality=high） | A 命中 | 16.7 | **16.9** | 33.4 | 0 | 0 | 48 |
| 2026-12-26 | PERF-06 首次统一组（balanced，波动） | A 命中 | 16.7 | 33.4 | 33.5 | 1 | 0 | 48 |
| 2026-12-28 | CH1-05 首次 3×（CH1-04 后，balanced） | A 命中 | 33.3 | 49.33 | 50.39 | 11 | 0 | 48 |
| 2026-12-28 | CH1-05 首次 3×（CH1-04 后，balanced） | B Boss | 16.7 | 33.5 | 50.16 | 8 | 1 | 23 |
| 2026-12-28 | CH1-05 首次 3×（CH1-04 后，balanced） | C-menu | 16.7 | 30.2 | 33.54 | 0 | 0 | 0 |
| 2026-12-28 | CH1-05 首次 3×（CH1-04 后，balanced） | C-battle | 16.7 | 33.29 | 33.5 | 0 | 0 | 0 |
| 2026-12-28 | CH1-05 A/B 复测 3×（CH1-04 后，balanced） | A 命中 | 16.7 | 33.4 | 33.55 | 0 | 1 | 48 |
| 2026-12-28 | CH1-05 A/B 复测 3×（CH1-04 后，balanced） | B Boss | 16.7 | 33.4 | 33.5 | 0 | 0 | 23 |
| 2026-12-28 | CHAR-03 首轮 3×（A/B/D-wukong，balanced） | A 命中 | 33.4 | 50.2 | 51.32 | 44 | 0 | 46 |
| 2026-12-28 | CHAR-03 首轮 3×（A/B/D-wukong，balanced） | B Boss | 33.4 | 50.2 | 72.11 | 43 | 3 | 21 |
| 2026-12-28 | CHAR-03 首轮 3×（A/B/D-wukong，balanced） | D-wukong | 16.7 | 33.5 | 33.8 | 1 | 0 | 52 |
| 2026-12-28 | CHAR-03 同窗口复测 3×（A/D-wukong，balanced） | A 命中 | 33.2 | 50.0 | 50.26 | 15 | 0 | 48 |
| 2026-12-28 | CHAR-03 同窗口复测 3×（A/D-wukong，balanced） | D-wukong | 16.7 | 33.4 | 50.02 | 5 | 0 | 52 |
| 2026-12-29 | CHAR-04 3×（A/D-bailong，balanced） | A 命中 | 16.7 | 33.5 | 50.0 | 3 | 0 | 48 |
| 2026-12-29 | CHAR-04 3×（A/D-bailong，balanced） | D-bailong | 16.7 | 16.8 | 33.3 | 0 | 0 | 48 |
| 2026-12-29 | CHAR-05 3×（A/D-bailong 真实美术，balanced） | A 命中 | 16.7 | 33.4 | 33.6 | 1 | 0 | 48 |
| 2026-12-29 | CHAR-05 3×（A/D-bailong 真实美术，balanced） | D-bailong | 16.7 | 16.8 | 16.8 | 0 | 0 | 48 |
| 2026-12-29 | QLT-02 统一复测 3×（balanced） | A 命中 | 33.3 | 49.9 | 50.35 | 12 | 0 | 48 |
| 2026-12-29 | QLT-02 统一复测 3×（balanced） | B Boss | 33.3 | 50.1 | 58.93 | 20 | 1 | 22 |
| 2026-12-29 | QLT-02 统一复测 3×（balanced） | D-wukong | 33.3 | 50.0 | 50.2 | 12 | 0 | 52 |
| 2026-12-29 | QLT-02 统一复测 3×（balanced） | D-bailong | 16.7 | 33.4 | 33.6 | 2 | 0 | 48 |
| 2026-12-28 | STORY-01 回归（旧基线：合入 CHAR-02 前，macOS M2，1 轮） | A 命中 | 16.7 | 16.71 | 16.8 | 0 | 0 | 48 |
| 2026-12-28 | STORY-01 回归（旧基线：合入 CHAR-02 前，macOS M2，1 轮） | C-battle | 16.7 | 16.8 | 16.8 | 0 | 0 | 0 |
| 2026-12-31 | CH2-05 A 3×（macOS M2，balanced） | A 命中 | 16.7 | **16.7** | 16.8 | 0 | 0 | 48 |
| 2026-12-31 | CH2-05 E-nezha 3×（macOS M2，balanced） | E-nezha | 16.7 | **16.7** | 16.8 | 0 | 0 | 22 |

- 环境（除 C-menu 外）：Windows 10 x64、i7-7700HQ 4C8T、Intel HD 630 ANGLE D3D11、Chrome 157.0.8103.51 headless、1280×720、DPR2、puppeteer-core 26.3.0、seed 20261225；基线 commit `7d22680`，PERF-02~04 基于 `404cd9f`，PERF-07 基于 `de86ce5`+工作区，PERF-08 基于 `087a02a`+工作区，PERF-06 基于 `4d121be`。PERF-08 测量期间 JetBrains `idea64` 有后台 CPU（2s 采样 78–766ms）；PERF-06 首次统一组前有游戏/Edge 等后台负载，是波动来源。
- 帧间隔 p50/p95/p99 为线性插值；基线 A 每次 `>50ms` 帧占比 100%，PERF-03/04 后中位约 5–7%。**命中数从 4→48** 说明低帧率导致的模拟停滞已消失。PERF-07 复测约 7.7% 帧 >20ms，平均约 55.7fps。
- 材料：[PERF-01 基线](../process/materials/2026-12-25-PERF-01-baseline.md) · [PERF-02](../process/materials/2026-12-25-PERF-02-filter-removal.md) · [PERF-03](../process/materials/2026-12-25-PERF-03-effects.md) · [PERF-04](../process/materials/2026-12-25-PERF-04-quality.md) · [PERF-07](../process/materials/2026-12-26-PERF-07-residual-frame-cost.md) · [PERF-08](../process/materials/2026-12-26-PERF-08-hud-background.md) · [PERF-06 验收](../process/materials/2026-12-26-PERF-06-acceptance.md)；原始 JSON/profile 同目录。
- 注意：测量噪声/机器状态会让 p50/p95 在 16.7/33.3/50ms 档之间摆动；两种轮次都要保留并写明。不要只看单次或只报 p50，必须同时看 p95、>50ms 占比、命中数和环境。
- **CH1-05 残余风险（2026-12-28）**：CH1-04 接入花果山主题后按相同协议复测，首次 3× A p95 49.33ms（>50ms 11，其中 run1 10 个 longtask）、B p95 33.5ms（>50ms 8），C-menu/C-battle p95 30.2/33.29ms；A/B 复测 3× p95 均 33.4ms、>50ms 0（A longTasks 中位 1、B 0）。**未复现 M1 的 p95 16.8ms 基线**，不声明性能改善；当前归为已记录残余风险。材料：[CH1-05](../process/materials/2026-12-28-CH1-05-testing.md)、[首次 JSON](../process/materials/2026-12-28-CH1-05-perf.json)、[A/B 复测 JSON](../process/materials/2026-12-28-CH1-05-perf-ab-retest.json)。夹具仍为 A/B/C 固定场景（序章环境），CH1-05 未新增花果山专属性能夹具。测量基于合并前 CH1-04 基线（`eb8b8c0`+CH1-05 工作区）；本地合入 `origin/main` UI-MAP-02 后仅重跑功能全量回归，未重测性能（地图在战斗时隐藏，不改战斗热路径；UI-MAP-02 自身非验收 sanity 见下）。
- **CHAR-03 性能复测（2026-12-28）**：新增 `D-wukong` 场景（`setHero('wukong')` + A 命中夹具）。首轮 A p95 50.2ms（>50ms 44）、B p95 50.2ms（>50ms 43，longtask 3）、D-wukong p95 33.5ms（>50ms 1，longtask 0，命中 52）；同窗口复测 A p95 50.0ms（>50ms 15）、D-wukong p95 33.4ms（>50ms 5，longtask 0，命中 52）。**A/B 仍未复现 M1 16.8ms 基线**；D-wukong 在本次同窗口对比中不差于 A，未发现悟空美术引入额外退化，但不据此声明整体性能改善，也不替代 QLT-02 三角色验收。材料：[CHAR-03](../process/materials/2026-12-28-CHAR-03-wukong-art-audio.md)、[首轮 JSON](../process/materials/2026-12-28-CHAR-03-wukong-perf.json)、[复测 JSON](../process/materials/2026-12-28-CHAR-03-wukong-perf-retest.json)。
- **CHAR-04 性能复测（2026-12-29）**：新增 `D-bailong` 场景（`setHero('bailong')` + A 夹具 + 目标 `wetTime=999`）。A p95 33.5ms（>50ms 3、longtask 0、命中 48）；D-bailong p95 16.8ms（>50ms 0、longtask 0、命中 48）。**D-bailong 本轮命中 16.8ms 档，但 A 仍为 33.5ms，整体未复现 M1 统一组 16.8ms 基线**；不声明整体性能改善，D-bailong 为占位模型（CHAR-05 未接专属美术）+ 潮湿标记，不替代 QLT-02 三角色验收。材料：[CHAR-04](../process/materials/2026-12-29-CHAR-04-bailong-wet-longlin.md)、[JSON](../process/materials/2026-12-29-CHAR-04-bailong-perf.json)。
- **CHAR-05 性能复测（2026-12-29）**：`D-bailong` 已使用真实小白龙美术 + 潮湿标记；A p95 33.4ms（>50ms 1、longtask 0、命中 48）；D-bailong p95 16.8ms（>50ms 0、longtask 0、命中 48）。**D-bailong 稳定 16.8ms 档，但 A 仍为 33.4ms，整体未复现 M1 统一组 16.8ms 基线**；未发现小白龙美术额外退化，不声明整体性能改善，QLT-02 再做三角色统一验收。材料：[CHAR-05](../process/materials/2026-12-29-CHAR-05-bailong-art-audio.md)、[JSON](../process/materials/2026-12-29-CHAR-05-bailong-perf.json)。
- **QLT-02 三角色统一性能复测（2026-12-29）**：A p95 49.9ms（>50ms 12）、B 50.1ms（>50ms 20、longtask 1）、D-wukong 50.0ms（>50ms 12）、D-bailong 33.4ms（>50ms 2）；D-wukong run1 出现 p95 86.09ms/longtask 23、B run3 p99 147.83ms/longtask 9、D-bailong run3 longtask 9，显示本轮机器负载明显偏高。**未达到 3.3 的 A/B p95≤20ms、无 >50ms 帧验收线；未复现 M1 16.8ms 统一基线**，整体作为残余性能风险记录，不声明性能验收通过或整体改善。角色对比未发现可复现的额外退化（D-wukong/D-bailong 与 A 同档）；`test:perf` 仍不进入 `test:all`。材料：[QLT-02](../process/materials/2026-12-29-QLT-02-three-heroes.md)、[JSON](../process/materials/2026-12-29-QLT-02-three-heroes-perf.json)。
- **STORY-01 回归（2026-12-28，旧基线，仅作历史记录）**：在合入 CHAR-02 前的 `origin/main` `056e3af` 工作区上测得（macOS arm64 Apple M2 / 16GB / Chrome 159 headless / 1280×720 DPR2 / balanced，1 轮）：A p50 16.7 / p95 16.71 / p99 16.8 / max 16.8ms（命中 48）；C-battle p50 16.7 / p95 16.8 / p99 16.8 / max 16.8ms；>50ms 帧 0、longtask 0。命令 `npm run test:perf -- --runs=1 --scenarios=A,C-battle --out=docs/process/materials/2026-12-28-STORY-01-perf.json`（[JSON](../process/materials/2026-12-28-STORY-01-perf.json)、[日志](../process/materials/2026-12-28-STORY-01-perf.log)）。镜头/氛围仅在 `game.state==='dialogue'` 生效，战斗态相机立即归位且背景画布 `style.transform=''`；`renderer.js` 对话分支不绘制敌人/HUD/粒子，未新增逐帧 `ctx.filter`/`shadowBlur`/渐变；兼容 CH1-04 花果山主题背景（resize 重套镜头）。**该数据早于 CHAR-03~05、CH2-01~04 与 2026-12-31 合并，环境为 macOS；本次合并未重跑 `test:perf`，不得据此声明当前版本的性能验收通过或推翻 CH1-05/QLT-02 残余风险。**
- **CH2-05 E-nezha 复测（2026-12-31）**：新增 `E-nezha` 夹具（写进度进入 2-3，哪吒血量 25% 首次命中触发业火红莲，玩家固定 Boss 身后 80px、无敌并持续四段 10s）。macOS 27.0.0 arm64 / Apple M2 8 核 / 16GB / Chrome 159.0.8154.113 headless / 1280×720 DPR2 / balanced / seed 20261225 / 3 轮；A：p50 16.7 / p95 16.7 / p99 16.8 / max 16.8ms、>50ms 0、longtask 0、命中 48；E-nezha：p50 16.7 / p95 16.7（3 轮 16.7/16.8/16.7）/ p99 16.8 / max 16.8ms、>50ms 0、longtask 0、命中 22。命令 `npm run test:perf -- --runs=3 --scenarios=A,E-nezha --out=docs/process/materials/2026-12-31-CH2-05-perf.json`（[JSON](../process/materials/2026-12-31-CH2-05-perf.json)、[日志](../process/materials/2026-12-31-CH2-05-perf.log)）。**本轮 A 与 E-nezha 均达 p95≤20ms、无 >50ms 帧，未见第二章 Boss/火区/弹道引入可测退化**；环境与历史 Windows 数据不同，仅作同机对照，不据此推翻 CH1-05/QLT-02 已记录残余风险；截图见 [CH2-05 材料](../process/materials/2026-12-31-CH2-05-testing.md)（标题「哪吒 · 业火红莲」+ 3 火区）。
- 非验收 sanity（2026-12-26，macOS Chrome 159 headless，UI-MAP-02 + DATA-03 合并后，1×5s）：A 命中 p50 16.7 / p95 16.8ms（命中 24），C-battle p50 16.7 / p95 16.8ms；>50ms 帧 0、longtask 0。原始 [JSON](../process/materials/2026-12-26-UI-MAP-02-perf-sanity.json)。环境与轮次口径不同，**不计入上表或性能验收**；地图在战斗时隐藏，不改战斗热路径。

## 4. M1 任务与结果

| ID | 状态 | 名称 / 结果摘要 |
| --- | --- | --- |
| PERF-01 | done | 基线工具 + 3 次基线 + CPU profile；见 3.4 |
| PERF-02 | done | 去 3 处逐帧 `ctx.filter`，`Z.Flash` 缓存高光贴图；`hitFlash/hurtFlash` 在 `hitstop` 内按 dt 衰减；单独无显著改善（p95 1070.75ms） |
| PERF-03 | done | `Z.FxSprites` 缓存粒子/光晕/条纹贴图、粒子池/上限/质量系数；环/裂缝用宽线光晕；A p95→50.1ms、longtask 0、命中 48；**仍超 20ms** |
| PERF-04 | done | 质量档 `high/balanced/low`（DPR 上限 2/1.5/1、粒子系数 1/.8/.5，默认 balanced）、设置页下拉与持久化、DPR resize、慢帧最多追 2 步、萤火/暗角缓存、`perf --quality`；功能+18 项 smoke 过关；p95 50.1ms 仍未达 |
| PERF-05 | done | `hitstopScale`（1 标准/0.5 减弱/0 关闭）；只乘 hitstop 时长，不改伤害/冷却/无敌帧；设置持久化 + 测试 + 文档。2026-12-26 完成，smoke 19/19；见 [材料](../process/materials/2026-12-26-PERF-05-hitstop.md) |
| PERF-07 | done | 去 HUD/敌/Boss 剩余逐帧 `shadowBlur`（关卡标题/Boss 名/冷却数字/横幅副标题/精英名/赤尾刀光/赤魇双眼/巨刃），火盆渐变改 `FxSprites` 缓存贴图；A 复测 p50 16.7ms、p95 33.3ms（首轮 p95 49.9）；C-battle p50 16.9/p95 33.5；low 无额外帮助；**仍超 20ms** |
| PERF-08 | done | HUD 静态层 2× 缓存（玩家面板/技能槽）、静态背景独立底层 canvas（主画布只 clearRect）、暗角改 640×360 缓存贴图；最终 A p50 16.7/p95 16.8、C-battle 16.7/16.8、无 >50ms；波动组 A 33.3、B 33.4、high 33.4 |
| PERF-06 | done | 统一复测/全量回归/手工对照/归档通过：最终统一组 A/B/C-menu/C-battle p95 16.8、>50ms 0、longtask 0；A high 16.9；旧测试 19/19、6/6、1/1；手工命中截图/数值见 [验收材料](../process/materials/2026-12-26-PERF-06-acceptance.md) |

- 质量档定义（`Z.QUALITY`）：`high` 高清 2×/1.0；`balanced` 均衡 1.5×/0.8（默认）；`low` 流畅 1×/0.5。切档即时 `renderer.resize()` 并更新粒子系数；仅影响视觉。
- 下一步：**M2 内容地基 → DATA-01**（注册表 + 内容校验 + 测试骨架）；M1 数据/脚本/验收已归档，后续内容里程碑按本文件红线做性能回归。

## 5. 内容性能红线（所有新角色/敌人/Boss/主题）

1. 热路径禁止逐帧 `ctx.filter`、逐粒子 `shadowBlur`、逐帧大渐变/大离屏画布；**HUD/角色/敌人/背景的逐帧绘制也不再用 `shadowBlur`**（用静态贴图/纯色/alpha 层次）；发光用预缓存贴图（`Z.Flash`/`Z.FxSprites`）。
2. 粒子走 `fx.burst/...` 的池与上限，按 `quality` 系数缩放；不另开 rAF/setInterval。
3. 预警/主题背景用少量形状+缓存层；新主题动态氛围粒子 ≤ 约 24 的量级；不要每帧重画大图。**HUD 的静态面板/图标与全屏暗角应缓存成贴图**，静态背景用独立层，避免每帧重画渐变/大图。
4. 每个新章节/角色里程碑至少一次性能复测（A + 代表 Boss）；明显退化要处理或写 ADR。
5. 性能评审看原始 JSON/profile、相同环境、相同夹具；未记录不算。工具/脚本更新需同时更新本文件与材料引用。

## 6. 材料与工具

- `tests/perf.mjs` 是唯一性能测量工具（参数见脚本头注释）；`npm run test:all` 不包含 perf（硬件相关）。
- 每次测量落 `docs/process/materials/YYYY-MM-DD-<task>-<topic>.md+json`（可+`.cpuprofile`）；模板见 [process/README.md 第 6 节](../process/README.md)。
- 历史原始数据保留，不覆盖；失败/中止记录也要写。

## 7. 常见误区

- **先量再改**：先看 profile/消融，不要预设 filter 是根因。
- **别删打击感**：不能删命中闪白/音效/顿帧冒充优化。
- **别只测 headless**：记录模式；headed/真机补测并注明。
- **别用平均隐藏问题**：p95/p99、>50ms 占比与命中数都要看；窗口至少 10s，3 次取中位。
- **测量噪音**：页面切后台 rAF 会降频；记录 DPR/画质/电源状态；尽量同机同版本。

## 8. 变更记录

- 2026-12-25：创建；PERF-01 基线/协议；PERF-02 去 filter+衰减；PERF-03 粒子贴图化；PERF-04 质量/DPR/缓存；三项因 p95 50.1ms 未达 → review；A p95 1028→50.1ms、longtask 0、命中 4→48。
- 2026-12-26：DOC-06 精简：合并重复叙述/任务过程，保留测量表、验收线、红线与材料链接；模板并入 [process/README.md](../process/README.md)。
- 2026-12-26：PERF-05 完成——`hitstopScale` 1/.5/0、设置页、存储、即时缩放、smoke 19 项；仅缩放 hitstop，不影响伤害/冷却/无敌帧；默认 1 故基线不变。残余 30fps 仍在，下一步 PERF-06。
- 2026-12-26：PERF-07——去 HUD/敌/Boss 剩余逐帧 `shadowBlur`、火盆光晕缓存贴图；A 复测 p50 16.7/p95 33.3（首轮 17.0/49.9）；C-battle 16.9/33.5；low 无帮助；仍未达 20ms → review，下一步继续 HUD/角色/背景每帧成本优化。
- 2026-12-26：PERF-08——HUD 静态层 2× 缓存、静态背景独立底层 canvas、暗角贴图；最终 A 3×10s p50 16.7/p95 16.8、C-battle 16.7/16.8、无 >50ms；波动组 A 33.3、B 33.4、high 33.4 → review，下一步 PERF-06 统一复测/归档。
- 2026-12-26：PERF-06 验收——最终统一组 A/B/C-menu/C-battle p95 16.8ms、无 >50ms、longtask 0；A high 16.9；A 相对基线 1028.29→16.8（−98.4%）；旧测试 19/19、6/6、1/1；手工证据归档 → 3.3 通过，M1 收口；下一 M2 DATA-01。
- 2026-12-28：CH1-05 第一章后复测——首次 A/B p95 49.33/33.5、C-menu/C-battle 30.2/33.29；A/B 复测 p95 均 33.4、>50ms 0；未复现 16.8 基线，作为残余风险记录（未声明改善）；下一步 CHAR-02。
- 2026-12-28：CHAR-03 悟空美术/音效后复测——A/B p95 50.2/50.2、D-wukong 33.5；同窗口复测 A 50.0、D-wukong 33.4（>50ms 5、longtask 0、命中 52）；未复现 16.8 基线，未发现悟空美术额外退化；新增 D-wukong 场景；下一步 CHAR-04。
- 2026-12-29：CHAR-04 小白龙潮湿/龙鳞后复测——A p95 33.5、D-bailong p95 16.8（>50ms 0、longtask 0、命中 48）；A 仍未复现统一 16.8 基线；新增 D-bailong 场景；下一步 CHAR-05。
- 2026-12-29：CHAR-05 小白龙真实美术后复测——A p95 33.4、D-bailong p95 16.8（>50ms 0、longtask 0、命中 48）；A 仍未复现统一 16.8 基线，未发现小白龙美术额外退化；下一步 QLT-02。
- 2026-12-29：QLT-02 三角色统一复测——A p95 49.9、B 50.1、D-wukong 50.0、D-bailong 33.4；机器负载偏高、未达 M1 验收线，作为残余风险记录；下一步 CH2-01。
- 2026-12-31：合入 STORY-01 与 `origin/main` `07b016e`（CHAR-03~05、QLT-02、CH2-01~04）；本次只跑 `test:all`（19/7/11/14/11/18/9/6/1/3/2），**未重跑 `test:perf`**；STORY-01 旧基线 1 轮（A p95 16.71、C-battle p95 16.8）仅作历史记录，当前残余风险仍以 CH1-05/QLT-02 为准。
- 2026-12-31：CH3-02 南天兵/御剑仙官/金甲天将正式 AI/美术与 `flyingSword` 弹道（扁平绘制，无逐帧 filter/shadowBlur/渐变）；本轮未重跑 `test:perf`，第三章统一性能验收留 CH3-05；历史残余风险保留。
- 2026-12-31：CH2-05 新增 `E-nezha` 场景（2-3 哪吒阶段 3：业火红莲/三头六臂/乾坤圈/风火轮/连刺）；A/E-nezha 各 3×10s，p95 均 16.7ms、>50ms 0、longtask 0、命中 48/22；历史残余风险保留。
