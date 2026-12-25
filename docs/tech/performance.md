# 性能：命中卡顿调查、测量协议与优化验收

> 状态：已批准 · 规划中（尚未实现 · **尚无实测数据**）
> 最后更新：2026-12-25
> 关联任务：PERF-01 ~ PERF-06、PERF-10
> 相关：[architecture.md](architecture.md)、[testing.md](testing.md)、[../process/templates/measurement.md](../process/templates/measurement.md)

## 1. 问题与范围

用户反馈：**攻击打到敌人时明显卡顿**。目标是在不牺牲打击反馈（命中闪白/顿帧/音效/粒子）的前提下，消除真实掉帧；不是把特效砍掉、也不是把顿帧误判为性能问题。

本文件分三类内容：
1. 静态代码审计与嫌疑排序（**假设，不是结论**）；
2. `tests/perf.mjs` 的测量协议与目标；
3. M1 的优化任务（PERF-02 ~ 06）与内容性能红线。

> 当前没有基准数据；下表与第 2 节的所有数字在 PERF-01 之后才可填写。不得在开发日志/README 里写“优化了 xx%”而没有原始记录。

## 2. 已核对的嫌疑点（V0.2 代码）

| # | 位置 | 观察 | 为什么可疑 | 验证/处理 |
| --- | --- | --- | --- | --- |
| 1 | `js/enemyart.js:41`、`js/bossart.js:502`、`js/actors.js:579` | 命中/受击闪白时给整只角色的绘制设 `ctx.filter = 'brightness(...)'` | Canvas 2D `filter` 需要离屏中间层与逐像素合成；命中帧率越低越被放大 | CPU profile 中看 filter/合成耗时；PERF-02 去掉逐帧 filter，改缓存高光 |
| 2 | `js/enemies.js:65-76`、`js/player.js:344`、`js/game.js:210` | `hitFlash` 只在敌人 `_tick` / 玩家 `update` 里递减，而 `hitstop>0` 时 `step()` 提前 return，`update` 不跑 | 顿帧 0.035–0.10s（Boss 死亡 0.2s）期间 `hitFlash` 不衰减 ⇒ 第 1 条的 filter 会覆盖**整段**停帧的每一帧 | PERF-02 让 hitFlash 用真实帧 dt 在提前返回前衰减/统一位置，且不重复扣减；顿帧长度不变 |
| 3 | `js/fx.js:63-84`、`js/renderer.js:350-393` | 每当命中 `hitSpark` 生成 11–20 个发光粒子 + 4–8 个余烬；Boss 死亡 burst 64 个（`game.js:322`）；`_drawParticles` 对每个粒子设 `shadowBlur=8`，smoke/ember 还逐帧 `createRadialGradient` | 每个粒子一次阴影/渐变绘制，命中密集时叠加明显；`shadowBlur` 在 Canvas 2D 很贵 | CPU profile + 逐帧统计粒子数；PERF-03 改预渲染贴图、去 shadowBlur/逐帧渐变、对象池 |
| 4 | `js/renderer.js:98,126` | `_drawCracks`、`_drawRings` 每次绘制设 `shadowBlur` | 冲击环/裂缝在命中与 Boss 招式频繁出现 | 用缓存光晕贴图或分层 alpha 描边替代（PERF-03） |
| 5 | `js/renderer.js:20-24` | 画布尺寸 `devicePixelRatio` 最高 2 ⇒ 最高 2560×1440 后备缓冲；每帧全量重绘背景/HUD/特效 | 集显/高分屏负担大，命中时更易掉帧；非唯一原因 | PERF-04 画质档控制 DPR 上限（默认均衡=1.5×）、按需缓存；用 profile 验证 |
| 6 | `js/renderer.js:110-171,249-326,350-393`、`js/backdrop.js:404-462`、`js/renderer.js:395-410` | 每帧创建多个 `createRadialGradient/createLinearGradient`；拾取物/弹道/飘字描边多次绘制；环境萤火每只每帧建渐变 | 大量小对象与绘制调用会增 GC/主线程负担；在命中场景可能不是 top1 | CPU profile 确认后排 PERF-04；改为缓存 sprite/减少重复 stroke；不要盲改 |
| 7 | `js/game.js:210-213`、`js/main.js:49-60` | 顿帧是设计上的“打击停顿”，每个命中 0.035–0.10s，重击更久 | 它本身看起来像“卡”；需与真实掉帧分开测 | 不改默认手感；PERF-05 增加 `hitstopScale` 设置（标准/减弱/关闭）供感知敏感/低端机使用 |
| 8 | `js/main.js:49-60`、`js/game.js:176-193` | rAF 主循环 `dt` 上限 0.08s，固定步长最多追 4 步 | 连续慢帧可能“越追越慢”；不是首因 | PERF-04 加 catch-up 保护/测量；不得改变正常 60fps 下的逻辑 |

**其他事实**：`Game.step` 在 hitstop 时仍会更新 banner/hint/toast/shake 等视觉计时（`game.js:203-208`）；完好的视听反馈应保留。`registerHit`（`game.js:296-333`）在每次命中会调用飘字、火花、ring、hitstop、shake、audio；这些调用本身的分配量也纳入 PERF-03 评估。

## 3. 测量协议（PERF-01 必须照做）

### 3.1 工具与命令

- 新增 `tests/perf.mjs`（复用仓库已有 devDependency `puppeteer-core`，不新增依赖）；建议 `npm run test:perf`。
- 首次 `npm install`；Chrome/Edge 路径用 `CHROME_PATH` 或 helpers 的自动查找。
- 建议命令：`npm run test:perf -- --runs=3 --headed`（headed 可走真实 GPU；CI 可 headless，但必须在记录里注明）。输出 `docs/process/materials/YYYY-MM-DD-perf-<scenario>.json`（原始）与同名 md 摘要（用模板 [../process/templates/measurement.md](../process/templates/measurement.md)）。
- 固定随机种子（在页面 init 前注入 seeded PRNG）；每次测量前 `reload` 新建页面；不并行跑其他重负载。

### 3.2 固定场景

| 场景 | 设置 | 目的 |
| --- | --- | --- |
| A 命中密集 | 开始 `0-1` 后把 2 只小妖放在玩家近前，设高血量/不攻击（仅测试夹具）、玩家不受伤；用 `input.setVirtual('attack', true)` 驱动四段连击循环 10s，期间持续命中（也测到第 4 段重击与顿帧） | M1 的核心对照 |
| B Boss 高压 | 以后（M4+）可在 Boss 二/三阶段脚本触发；M1 可先用 `_spawnBoss` 等价夹具制造重击/死亡 burst | 防内容回归 |
| C 基准 | 菜单空闲 5s / 战斗空闲 5s | 对比背景/HUD 的基础成本，不要求优化后一定更快，但不能更慢 |

- 测试夹具只能改测试状态（生命、位置、cd）与输入；**不得修改渲染/计时逻辑**。好坏成绩以同场景、同机、同浏览器版本的 A/B 对比为准。
- 至少测 3 次：报告每项的 p50/p95/p99 帧间隔、最大帧间隔、>50ms 的帧数、`longtask` 次数、脚本/渲染耗时（CDP Performance metrics 或等价）。记录 Chrome 版本、OS、CPU/GPU、是否 headed、DPR、视口。
- 用 Chrome Performance/CPU profile 至少一次，定位 `_drawParticles`/filter/滤镜/GC 占比；把 profile 摘要（top 5 函数/类）放进材料，原始 `.cpuprofile` 可存 `materials/`（大小可控再存）。
- 测量前先做一次预热（1–2s）；记录测量窗口（建议 10s 有效）。不要用单次 `requestAnimationFrame` 的瞬时值下结论。
- 对比 A/B 的 `hitstopScale=0` 与 `=1` 的差异（了解卡顿有多少是刻意顿帧 vs 渲染慢）；**默认仍为 1**。

### 3.3 验收线（参考机）

在记录的环境（≥ 常见 4 核桌面 CPU、集成显卡、Chrome 最新稳定版、1280×720、DPR 2、画质=均衡）上：

1. 场景 A 的帧间隔 **p95 ≤ 20ms**（≈50fps 以上）；窗口内 **无 >50ms 的帧**（`long task>50ms` 为 0）。
2. 与优化前基线相比，p95 至少改善 **25%**，且 `>50ms` 长帧数显著下降（至少减半到 0）。
3. 既有功能回归：`npm test`、`npm run test:mobile`、`npm run test:playthrough` 全过；玄猿伤害/冷却/顿帧/粒子数量级/音效触发不变（来回对比）。
4. 热路径 grep：`js/` 中命中绘制路径不再出现逐帧 `ctx.filter`；粒子绘制循环没有 `shadowBlur`/逐粒子 `createRadialGradient`（静态缓存的一次性初始化除外，且有注释）。
5. 视觉/手感自查：命中闪白、重击顿帧、镜头震动（若开启）仍清晰；不出现明显的粒子缺失/刀光丢失。截图/录屏或手工对照记录进材料。

若参考机达不到目标：必须记录原因、CPU profile、下一步，不得悄悄把验收改成“看起来不卡”。可以考虑启用画质=流畅的降级建议，但**默认画质仍应满足目标**。

### 3.4 测量记录表（PERF-01 填写）

| 日期 | commit | 环境（OS/CPU/GPU/Chrome/headed/DPR） | 场景 | p50 ms | p95 ms | p99 ms | >50ms 帧数 / longtask | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 待 PERF-01 | — | — | A 命中 | — | — | — | — | **尚未测量** |
| 待 PERF-01 | — | — | A 命中 hitstopScale=0 | — | — | — | — | 仅对照 |
| 待 PERF-06 | — | — | A 优化后 | — | — | — | — |  |

## 4. M1 优化任务

### PERF-01 基线

- 写 `tests/perf.mjs` + seeded fixtures + 输出 JSON；跑 3 次基线并归档；在 `development-log.md` 写第一条性能记录；把结果写回本文件第 3.4 节；给出 CPU profile top 列表。**先测再改。**
- 若 profile 显示首要耗时不是第 2 节所列，调整后续顺序并在日志中记录（不要为了照表执行而忽略实测）。

### PERF-02 命中闪白去滤镜（P0）

- 删除 `enemyart.js`、`bossart.js`、`actors.js` 的逐帧 `ctx.filter='brightness(...)'`。
- 新的命中反馈建议：在角色普通绘制完成后，用 `globalCompositeOperation='lighter'` 叠加一个**预缓存**的暖白高光贴图（小尺寸 canvas，按角色体型缩放，alpha 跟着 `hitFlash` 衰减）；受击（玩家）可叠暖红高光。要让闪白仍然可读、持续约原来 0.13s 的观感。
- `hitFlash`/`hurtFlash` 的衰减统一放到非冻结的视觉时间（见第 2 节第 2 条），确保 hitstop 内也会淡出且只递减一次；顿帧时长/伤害/击退保持不变。
- 验收：同场景 A 复测明显改善；命中闪白肉眼可见；smoke 的伤害/硬直/冷却断言全过。

### PERF-03 粒子/刀光/环/裂缝贴图化（P0）

- 建立 `Z.FxSprites`（或等价）预缓存：按 `shape × color × size bucket` 生成小 canvas（比如 64×64）的径向/烟雾贴图；`_drawParticles` 只做 `drawImage` + transform/alpha，不再逐粒子 `save/restore`、`shadowBlur`、`createRadialGradient`。
- `_drawRings`/`_drawCracks` 的 `shadowBlur` 改为缓存光晕 sprite 或两三层 alpha 描边；不要每帧建大渐变。
- 粒子对象池/回收入口（数组复用、快速移除、优先级预算）；按 `quality` 的粒子系数缩放数量；设定每场景活跃粒子上限并记录（初版 520→按画质 0.5–1.0×；不改变技能判定）。
- 验收：profile 中粒子/阴影相关耗时显著下降；A 场景达标；视觉对照无缺失。

### PERF-04 画质档、DPR、帧预算与缓存（P1）

- 设置增加 `quality`（见 [../design/progression-save.md](../design/progression-save.md) 4.2 / [data-schema.md](data-schema.md) 6）：

| quality | 可渲染 DPR 上限 | 粒子/装饰系数（初版） | 说明 |
| --- | --- | --- | --- |
| `high` 高清 | 2 | 1.0 | 接近当前观感 |
| `balanced` 均衡（默认） | 1.5 | 0.8 | 默认目标档，参考机验收 |
| `low` 流畅 | 1.0 | 0.5 | 低端机/用户选择 |

- `Renderer.resize()` 用 `min(devicePixelRatio, cap)`；切换画质不需要刷新页面（重建 bg 缓存/或下一次 resize 应用）；CSS 拉伸到原尺寸，字号/布局不受影响。
- 缓存不变的内容：背景静态层已有 `bgCanvas`；把 `drawAmbient` 中每帧重复的长生命周期渐变/精灵改为预缓存；对 HUD 不必要的变化部分按 profile 再决定。
- 减少明显每帧分配：拾取物/弹道/萤火等渐变改缓存 sprite 或按需惰性初始化；`_drawFloaters` 多次 strokeText 可按 profile 决定是否缓存文字贴图；不强制所有都做，必须有 profile 依据。
- 主循环：避免慢帧下追帧滚雪球（上限/丢弃策略），正常 60fps 行为不变；`hitstop` 时仍正常绘制。把测量结果写入文档。
- 验收：参考机达标；三档切换和持久化生效；`file://` 与手机尺寸正常。

### PERF-05 顿帧强度选项（P1）

- 设置 `hitstopScale`：`1` 标准（默认）/`0.5` 减弱 /`0` 关闭；只乘到 `hitstop` 时长（含命中与击杀），不改变伤害、冷却、无敌帧、预警时长、击退。
- UI：设置页三选一；现有镜头震动保持。测试：0 时没有模拟冻结，1 时仍保留；切换后立即生效并刷新后保持。
- 文档/帮助可提示「顿帧是打击感的一部分，不是掉帧」。

### PERF-06 对照回归与文档

- 用同一场景/机器/浏览器重跑 A/B/C、3 次；把 p95 等数值填入 3.4；放原始 JSON/profile 摘要；更新开发日志。
- 跑全部旧测试 + 新 content/progression（如已存在）；人工复核命中反馈与画面；确认 60fps 下无新增卡顿。
- 只有在数据支撑时才宣布达标；未达标写明残余瓶颈与下一步。

## 5. 内容性能红线（所有新角色/敌人/Boss/主题）

1. **热路径禁止**：逐帧 `ctx.filter`、逐粒子 `shadowBlur`、逐帧大渐变/大离屏画布、在 `renderer.draw` 里临时 `createElement('canvas')` 或频繁 new 大数组。需要发光 → 预缓存 sprite（`Z.FxSprites`/`Z.Fx` 缓存）。
2. 粒子必须走 `fx.burst/addRing/...` 的现有池入口或同类受控入口；遵守 cap；按 `quality` 系数缩放；不要新增 `setInterval`/独立 rAF。
3. 新敌人/Boss 的预警最多用少量形状绘制；形状静态参数缓存；避免每个敌人每帧产生闭包/大数组。绘制顺序沿用现有 `_drawTelegraphs` 的可读性。
4. 新主题背景预渲染到背景层；动态氛围粒子数量 ≤ 24 量级（可调）；不把大图逐帧重画。
5. 每个新章节/角色里程碑至少做一次性能复测（可只跑场景 A + 一个代表 Boss 场景），记录在里程碑材料；若比上版明显退化必须处理或写 ADR。
6. 发布前（M9）全量复核；`grep -n "ctx.filter\|shadowBlur" js/` 的变化要能在评审中解释（允许的一次性缓存绘制要注释说明）。

## 6. 文档/工具落地

- 新增 `tests/perf.mjs`；`package.json` 加 `"test:perf": "node tests/perf.mjs"`（具体脚本在 M1 落地）。`npm run test:all` **不默认**跑 perf（硬件相关、耗时长）；测试文档写清怎么跑、结果存哪里。
- 基准/复测材料：`docs/process/materials/YYYY-MM-DD-perf-<scenario>.md` + 同名 `.json`；摘要必须含环境、命令、p50/95/99、长帧、CPU profile top、结论、下一步。
- 模板：[../process/templates/measurement.md](../process/templates/measurement.md)；记录表：[development-log.md](../process/development-log.md)。

## 7. 风险与反模式

- **先量再改**：没有 profile 就把所有问题归因 `filter` 是赌博；如果实测显示 GC/文字/背景占主因，按结果调整任务顺序。
- **不要砍 feedback**：不能以“删除命中特效/音效”冒充优化；命中反馈是设计支柱。用缓存/贴图/分辨率/画质档解决。
- **不要把顿帧删了**：默认 `hitstopScale=1` 保持原手感；提供选项即可。
- **不要只测 headless**：无 GPU/软件渲染的结果只作对比参考，不能代表真机体验；记录差异，必要时 headed/真机补测。
- **不要用平均值隐藏问题**：p95/p99 与 >50ms 帧数是主指标；平均值好不代表不卡。
- **测量噪音**：页面切后台 rAF 会降频，必须保证窗口处于前台；多次取中位数；记录是否插电/节能模式。

## 8. 变更记录

- 2026-12-25：创建性能文档，记录静态审计证据、测量协议与 M1 任务/目标；基线尚未测量。
