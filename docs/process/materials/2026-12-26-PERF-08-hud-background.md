# 2026-12-26 · PERF-08 · HUD 静态缓存 + 背景独立层 + 暗角贴图：A/C-battle 最终组达标，B/波动仍待 PERF-06 确认

> 任务：PERF-08（继续 PERF-07 的残余优化） · 状态：实现/回归完成；最终组 A 达标但重复组有波动、B 仍 33.4ms → **review**
> 原始数据：[A（最终组）](2026-12-26-PERF-08-A.json)、[A（波动组）](2026-12-26-PERF-08-A-variance.json)、[A（quality=high）](2026-12-26-PERF-08-A-high.json)、[C-battle](2026-12-26-PERF-08-C-battle.json)、[B](2026-12-26-PERF-08-B.json)
> 截图：[HUD 静态缓存后的实机画面](2026-12-26-PERF-08-hud.png)
> 关联：[PERF-07 材料](2026-12-26-PERF-07-residual-frame-cost.md)、[performance.md](../../tech/performance.md)、[development-log.md](../development-log.md)

## 1. 做了什么（仅渲染层，不改玩法/数值/输入）

1. **HUD 静态部分预渲染（2× 缓存）**，`js/hud.js`：
   - `_playerPanel` 拆成 `_playerPanelBase`（面板底、饰线、头像、名号、称号）与每帧动态部分（气血/灵力标签、数值、血条、灵力条）。`_panelCache` 只在首次绘制生成。
   - `_abilities` 拆成 `_abilitySlots`、`_abilityBase`、`_ensureAbilityCache`；每个技能槽的背景/边框/图标/标题/键帽预渲染到 `_abilityCache`（按 `touchMode` 缓存，触屏/键盘各一份）；冷却遮罩、冷却数字、四段指示、灵力不足/副标题仍每帧画。
2. **静态背景拆到独立底层 canvas**，`js/renderer.js`、`css/game.css`：
   - `bgCanvas` 变成 DOM 里的 `<canvas class="game-bg" aria-hidden="true">`，插在 `#game` 之前；`#game` 改为透明上下文，每帧 `clearRect`，不再每帧 `drawImage(bgCanvas)`。resize 时移除旧底层、重建并插回；`.game-bg` 与 `#game` 同样绝对定位铺满、`pointer-events:none`。
   - 背景内容仍由原 `Backdrop.build` 程序化绘制；视觉与之前截图一致（见截图）。
3. **暗角改缓存贴图**，`js/backdrop.js`：`drawForeground` 的每帧全屏径向渐变填充改为一次性生成 640×360 `_vignetteCanvas`，每帧 `drawImage(..., 0,0,W,H)`；草叶仍按原逻辑摆动。
4. 未改 `tests/`、数值、伤害、冷却、无敌帧、输入、依赖或文件结构约定。

## 2. 实测（Win10 / i7-7700HQ / Chrome 157 headless / 1280×720 / DPR2 / 默认 balanced，除特别注明）

| 组 | 设置 | p50 中位 | p95 中位 | p99 中位 | >50ms 中位 | longtask | 命中 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERF-08 A 最终组（`...-A.json`） | 3×10s，balanced | **16.7** | **16.8** | 33.4 | 0 | 0 | 48 |
| PERF-08 A 波动组（`...-A-variance.json`） | 3×10s，balanced | 16.7 | 33.3 | 33.4 | 0 | 0 | 48 |
| PERF-08 A（`...-A-high.json`） | 3×10s，quality=high | 16.7 | 33.4 | 33.5 | 2 | 0 | 48 |
| PERF-08 C-battle（`...-C-battle.json`） | 3×5s，balanced | **16.7** | **16.8** | 16.8 | 0 | 0 | 0 |
| PERF-08 B（`...-B.json`） | 3×10s，balanced | 16.7 | 33.4 | 33.5 | 0 | 0 | 23 |

- **最终 A 组**：三次 run p50 均 16.7；p95 为 16.8 / 33.3 / 16.8（组内中位 **16.8**）；无 >50ms 帧、longtask 0、命中 48。达到 [performance.md](../../tech/performance.md) 3.3 对 A 的 p95≤20ms 门槛（相对基线 p95 1028.29ms 改善约 98.4%）。C-battle 三次 p50/p95 均 16.7/16.8，不再 30fps。
- **未稳定**：同一代码的另一次 3 次 A 组中位 p95=33.3ms；PERF-07 后也有 33.3–49.9ms 的组。A 的 3.3 门槛在最终组通过，但不能说每次复测都通过。
- **B 仍超**：Boss 场景 p50 16.7、p95 33.4（比 PERF-04 的 204.1ms 大幅改善，但高于 20ms 门槛）。quality=high 的 A p95 也 33.4（仍比基线 1028ms 好很多，说明改善不只来自分辨率）。
- 机器背景：本轮期间 JetBrains `idea64` 有后台 CPU（2s 采样曾 344–766ms），可能扰动帧间隔；每组 p95 都是 3 次中位，仍存在组间波动。
- 测试：`npm run test:all` 最终通过 **19/19、6/6、1/1**（47.9s、甲、最高连击 31、承伤 15、命中 63、技能 8）。期间 mobile 的“真实触控：技能”曾失败一次（技能未触发），原样重跑 6/6 通过；smoke 的实时暂停断言在更早一轮也出现过一次时序波动。两者均为加载/时序敏感，需 PERF-06 决定是否加余量。

## 3. 结论与下一步

- 本轮把 HUD 静态层、静态背景、全屏暗角从“每帧重画”改为“缓存/独立层”，并在最终干净组达到 A 的 p95≤20ms 门槛；C-battle 到 60fps 中位。
- **但重复组仍有 p95 33.3–33.4、B 33.4、high 33.4**，所以 **PERF-08 留 `review`**，不宣称 M1 完成。下一步做 **PERF-06**：统一复测（A/B/C + high、至少多组 3 次）、全量回归、手工闪白/顿帧/音效对照、处理测量/时序波动、归档并决定 M1 是否收口。
