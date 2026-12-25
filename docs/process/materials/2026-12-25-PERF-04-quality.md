# 2026-12-25 · PERF-04 · 画质档 / DPR 上限 / 帧预算 / 缓存

> 任务：PERF-04 · 状态：**实现与功能验收完成；性能验收目标未达 → 看板留 `review`，残余记录在此**
> 原始数据：[2026-12-25-PERF-04-A-balanced.json](2026-12-25-PERF-04-A-balanced.json)、[2026-12-25-PERF-04-C-battle.json](2026-12-25-PERF-04-C-battle.json)
> 关联：[performance.md](../../tech/performance.md) 3.4、[PERF-03 材料](2026-12-25-PERF-03-effects.md)、[PERF-01 基线](2026-12-25-PERF-01-baseline.md)

## 1. 改动

- `js/core.js`：新增 `Z.QUALITY`：
  - `high` 高清：`dprCap:2`, `particleScale:1`
  - `balanced` 均衡（默认）：`dprCap:1.5`, `particleScale:.8`
  - `low` 流畅：`dprCap:1`, `particleScale:.5`
  - `Storage` 设置默认/读取/写入加入 `quality`（旧设置缺失/非法回退 `balanced`；设置键仍为 `zmxy.settings.v1`）。
- `js/renderer.js`：`resize()` 按 `Z.QUALITY[...].dprCap` 限制 `devicePixelRatio`（之前固定上限 2）。
- `js/game.js`：构造时按当前画质调用 `fx.setQuality(particleScale)`；`setSetting('quality', v)` 校验、即时应用粒子系数、触发 `onQualityChange` 并持久化；`update()` 加入慢帧 catch-up 保护（`dtRaw>0.05` 时每帧最多追 2 个固定步，正常帧率仍最多 4 步；正常 60fps 行为不变）。
- `js/main.js`：`game.onQualityChange = () => renderer.resize()`。
- `index.html` / `js/ui.js` / `css/game.css`：设置页新增“画质”下拉（高清/均衡/流畅）；`UI` 绑定 change、回显设置；新样式沿用纸页配色，加 `focus-visible` 轮廓。
- `js/backdrop.js`：14 只萤火改成缓存 glow 贴图 + `globalAlpha`（不再每只每帧建径向渐变）；`drawForeground` 的角落暗角渐变缓存复用。
- `tests/perf.mjs`：新增 `--quality=high|balanced|low` 参数（在夹具前调用 `game.setSetting('quality', ...)`），运行时记录 `quality`；不传则使用游戏默认 `balanced`。
- `tests/smoke.mjs`：设置组校验均衡默认、切到流畅的粒子系数/存档/刷新保留；新增 `PERF-04` 组在 DPR2 下验证 `balanced → 1920×1080`、`high → 2560×1440`、`low → 1280×720`，以及切回均衡的即时生效/持久化。测试总数由 16 → 18（PERF-02 一组 + PERF-04 一组）。
- 说明：PERF-03 已顺带加入 `Effects.setQuality` 钩子与粒子池；本任务把它接到设置。`quality` 只影响视觉（粒子数量/分辨率），不影响伤害/判定/冷却/命中数逻辑。

## 2. 结果

### A 命中（10s × 3，默认 quality=balanced，粒子系数 .8 / DPR 上限 1.5）

命令：`npm run test:perf -- --runs=3 --scenarios=A --out=docs/process/materials/2026-12-25-PERF-04-A-balanced.json`

| run | 帧数（rAF） | p50 ms | p95 ms | p99 ms | max ms | >50ms 帧 | longtask | hits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 269 | 33.4 | 50.1 | 50.2 | 83.3 | 17 | 0 | 48 |
| 2 | 265 | 33.4 | 50.1 | 56.43 | 83.3 | 19 | 0 | 48 |
| 3 | 226 | 50 | 50.1 | 62.78 | 83.3 | 51 | 0 | 48 |
| **中位** | — | **33.4** | **50.1** | **56.43** | — | **19** | **0** | **48** |

### C-battle（5s × 3，默认 balanced）

命令：`npm run test:perf -- --runs=3 --scenarios=C-battle --idle-ms=5000 --warmup-ms=1500 --out=docs/process/materials/2026-12-25-PERF-04-C-battle.json`

| run | 帧数（rAF） | p50 ms | p95 ms | p99 ms | max ms | >50ms 帧 | longtask |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 134 | 33.4 | 50.1 | 66.7 | 116.7 | 10 | 0 |
| 2 | 137 | 33.35 | 50.1 | 50.1 | 66.7 | 9 | 0 |
| 3 | 138 | 33.4 | 50 | 50.1 | 66.7 | 4 | 0 |
| **中位** | — | **33.4** | **50.1** | **50.1** | — | **9** | **0** |

### 对比（同机同场景）

| 场景/指标 | PERF-01 基线 | PERF-02（去 filter） | PERF-03（high，DPR2） | PERF-04（balanced，默认） |
| --- | --- | --- | --- | --- |
| A p50 | 858.45ms | 583.3ms | 33.4ms | **33.4ms** |
| A p95 | 1028.29ms | 1070.75ms | 50.1ms | **50.1ms** |
| A longtask 中位 | 3 | 2 | 0 | **0** |
| A 命中数中位 | 4 | 4 | 48 | **48** |
| C-battle p50 | 50ms | — | — | **33.4ms** |
| C-battle p95 | 204.1ms | — | — | **50.1ms** |
| C-battle >50ms 中位 | 19 | — | — | **9** |

- **相对基线**：A p50 −96.1%、p95 −95.1%、longtask 0、命中数恢复至 48；C-battle p50 −33%、p95 −75%。
- **画质档对比**：A 场景 `quality=high`（PERF-03 数据）与默认 `balanced`（本文件）中位 p95 都是 50.1ms、p50 都是 33.4ms（high 的另一次短探曾见 50ms p50）。本轮测量下降低 DPR 上限/粒子系数**没有带来可辨认的进一步改善**；瓶颈更像在非像素填充侧（每帧 draw call/合成/呈现节奏）或测试机 headless 的 30Hz 节流。该结论不排除真机差异，需 PERF-06 再测。
- **验收结论**：功能正确（画质切换、持久化、DPR、粒子系数、旧设置兼容、测试通过）；但 **p95=50.1ms 未达到 [performance.md](../../tech/performance.md) 3.3 的 ≤20ms 目标**，且基础 C-battle 只有约 30fps。**PERF-04 在 status 保留 `review`，不能宣称 M1 完成。** 残余工作：继续优化 HUD/角色绘制/背景的每帧成本，或进一步用 GPU trace 确认；纳入 PERF-05/06 之后决策。

## 3. 回归验证

- `npm run test:all`（最终代码）通过：**桌面 18/18、移动端 6/6、输入闭环通关 1/1**（49.8s，甲，最高连击 34，承伤 10，技能 8）。
- smoke 新组覆盖：default balanced / low / high 的 DPR 与粒子系数、存储、刷新回显；PERF-02 闪白/衰减组仍通过。
- 手动/截图：设置页面下拉可选、刷新保持；画质切换即时重设 canvas 并重建背景（无异常）。`npm run test:perf` 的页面错误列表为空。
- 复现命令：

```powershell
npm run test:perf -- --runs=3 --scenarios=A --quality=high --out=docs/process/materials/2026-12-25-PERF-03-A-high.json
npm run test:perf -- --runs=3 --scenarios=A --out=docs/process/materials/2026-12-25-PERF-04-A-balanced.json
npm run test:perf -- --runs=3 --scenarios=C-battle --idle-ms=5000 --warmup-ms=1500 --out=docs/process/materials/2026-12-25-PERF-04-C-battle.json
```

## 4. 下一步

- `PERF-05`：顿帧强度设置 `hitstopScale`（标准/减弱/关闭）。
- `PERF-06`：复测/回归汇总，决定 M1 是否可以带残余发布；若继续追 p95≤20，优先级是 C-battle 的 ~30fps 基础渲染（HUD/角色/背景 draw call，GPU trace）。
- 技术备忘：判断不能只看 `p50`（30fps 的 p50=33.4ms 看起来“尚可”，但 p95 仍 50ms）；要同时看 p95、>50ms 占比与命中数，避免因帧率不同导致 hits 不同而误比较。
