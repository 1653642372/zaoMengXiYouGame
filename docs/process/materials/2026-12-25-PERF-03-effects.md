# 2026-12-25 · PERF-03 · 粒子/环/裂缝贴图化与池化

> 任务：PERF-03 · 状态：实现完成并验证；**性能目标仍未达**（残余留给 PERF-04/06）
> 原始数据：[2026-12-25-PERF-03-A-high.json](2026-12-25-PERF-03-A-high.json)
> 关联：[2026-12-25-PERF-02-filter-removal.md](2026-12-25-PERF-02-filter-removal.md)（含定位用消融表）、[performance.md](../../tech/performance.md) 3.4

## 1. 改动

- `js/fx.js`
  - 新增 `Z.FxSprites`：按 `shape|color` 缓存并复用 64×64（streak 64×16）小贴图；ember / smoke / glow / streak 的径向渐变或模糊光晕在贴图生成时一次做好，逐帧只 `drawImage`。
  - 粒子对象池 `particlePool` + 固定上限 `particleCap`；过期粒子回收复用；`burst` 从池中取对象，避免每次命中创建大量对象。
  - `Effects.prototype.setQuality(scale)`（初版钩子，PERF-04 接入画质设置）：只缩放视觉粒子的数量（`ceil(count*quality)`）与上限（min 120, `520*quality`），不影响伤害/判定/命中数逻辑。
- `js/renderer.js`
  - `_drawParticles` 全量改写为贴图绘制；移除逐粒子 `shadowBlur`、smoke/ember 的逐帧 `createRadialGradient` 与逐粒子 save/shadow 设置（仍保留每次粒子必要的 save/restore 与 alpha/composite 重置）。
  - `_drawRings` / `_drawCracks` 去掉 `shadowBlur`，改用一层更宽的半透明描边模拟光晕。
  - 条纹/火花通过预缓存 streak 贴图绘制；shard/leaf/feather 仍为轻量矢量路径；带 `glow` 的其他形状用缓存 glow 贴图作背后光晕。
- 未改任何伤害/冷却/无敌帧/判定/命中数或输入逻辑。
- 当时尚未引入 `quality` 设置，所以本次复测用后来加入的 `--quality=high` 还原“旧默认 DPR 上限 2 / 粒子系数 1”，与 PERF-01 基线、PERF-02 复测**同设置**（以隔离 PERF-03 的改动）。

## 2. 结果（A 命中，10s × 3，DPR2 / quality=high）

命令：`npm run test:perf -- --runs=3 --scenarios=A --quality=high --out=docs/process/materials/2026-12-25-PERF-03-A-high.json`
环境同基线（Win10 / i7-7700HQ / Chrome 157 headless / Intel HD 630 ANGLE / 1280×720 / DPR2 / seed 20261225）。

| run | 帧数（rAF） | p50 ms | p95 ms | p99 ms | max ms | >50ms 帧 | longtask | hits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 284 | 33.3 | 50 | 50.1 | 66.7 | 13 | 0 | 48 |
| 2 | 278 | 33.4 | 50.1 | 50.1 | 50.3 | 15 | 0 | 48 |
| 3 | 244 | 33.4 | 50.1 | 50.2 | 83.4 | 41 | 0 | 46 |
| **中位** | — | **33.4** | **50.1** | **50.1** | — | **15** | **0** | **48** |

对比：

| 指标 | PERF-01 基线 | PERF-02（去 filter） | PERF-03（去粒子阴影/渐变） |
| --- | --- | --- | --- |
| p50 | 858.45ms | 583.3ms | **33.4ms** |
| p95 | 1028.29ms | 1070.75ms | **50.1ms** |
| p99 | 1072.38ms | 1080.95ms | **50.1ms** |
| >50ms 帧占比（中位） | 100%（3 次均 100%） | 100% | **5.4%**（4.6 / 5.4 / 16.9） |
| longtask（中位） | 3 | 2 | **0** |
| 命中数/窗口（中位） | 4 | 4 | **48** |

- **p50 相对基线 −96.1%，p95 −95.1%，p99 −95.3%；命中数从 4→48**（帧率恢复后模拟正常推进）。帧间隔 >50ms 的占比从 100% 降到中位 5.4%，主线程 longtask 中位 3→0。
- **但 p95=50.1ms 仍未达到 20ms 目标**，约 30fps 的节奏仍有约 5–17% 帧 >50ms。这说明 PERF-03 解决了“命中瞬间暴跌到 1–2fps”的主因，基础战斗每帧成本仍待 PERF-04 处理。
- 备注：本文件只测 A 场景；B/C 的 PERF-03 复测没有单独保存，C-battle 在 PERF-04（默认均衡）中记录。

## 3. 视觉与回归

- `npm run test:all`（PERF-04 完成后最终确认）：桌面 **18/18**、移动 **6/6**、输入闭环 **1/1**（49.8s、甲、承伤 10）。
- PERF-02 测试验证闪白仍由 `Z.Flash` 绘制；PERF-04 测试验证画质与 DPR。粒子视觉未逐像素对比（PERF-06 可补截图）；未报告 console error。
- 纯视觉变更（粒子形状/亮度可能有轻微差异），不触及规则。若后续视觉评审要求完全一致，可调贴图参数，不回退到逐帧 shadowBlur。

## 4. 结论与下一步

- PERF-03 的主要结论有数据支撑：**命中后的 500ms 级卡顿主要来自 `hitSpark` 生成的粒子/环/斩光（逐粒子 shadowBlur/渐变）**；PERF-02 的去 filter 虽然正确但单独无效（见其结果/消融表）。
- 目标未达，不宣称 M1 完成。下一步 `PERF-04`：画质/DPR 上限、主循环 catch-up、背景/环境缓存；再 `PERF-05/06`。若 PERF-04 后 p95 仍 >20ms，按 M1 退出条款记录残余并继续优化（可能方向：HUD/角色绘制批次或 GPU trace）。
