# 2026-12-26 · PERF-07 · 残余基础战斗每帧成本：移除剩余逐帧 shadowBlur + 火盆光晕缓存

> 任务：PERF-07（残余优化，新增任务） · 状态：实现/回归完成；**验收目标仍未达 → review**
> 原始数据：[A（首轮）](2026-12-26-PERF-07-A.json)、[A（复测）](2026-12-26-PERF-07-A-rerun.json)、[C-battle](2026-12-26-PERF-07-C-battle.json)、[A low](2026-12-26-PERF-07-A-low.json)、[C-battle low](2026-12-26-PERF-07-C-battle-low.json)、[A profile](2026-12-26-PERF-07-A.cpuprofile)
> 关联：[performance.md](../../tech/performance.md)、[PERF-04](2026-12-25-PERF-04-quality.md)、[development-log.md](../development-log.md)

## 1. 背景与改动

PERF-04 后残余：默认 balanced 的 A p95 50.1ms、C-battle p50 33.4ms。C-battle 消融与 profile 指向若干小成本叠加，单靠去 filter/粒子已不够。本次针对剩余逐帧模糊和 backdrop 渐变：

- `js/hud.js`：删除 4 处每帧 `shadowBlur`——关卡标题、Boss 名、技能冷却倒计时、横幅副标题；只保留文字本身（不新增替代绘制）。
- `js/enemyart.js`：删除精英名阴影、赤尾妖卒挥刀时刀的 `shadowBlur` 发光。
- `js/bossart.js`：删除 Boss 双眼每帧 `shadowBlur` 发光与巨刃的 `shadowBlur`（glowPower 的视觉光晕移除）。
- `js/backdrop.js`：两个火盆的径向渐变光晕改成复用 `Z.FxSprites.get('glow','#ffc473')` 小贴图 + globalAlpha .32，不再每帧/每火盆建渐变。
- 未改玩法逻辑/数值/判定/输入/依赖；全部是渲染表现。`fx.js` 里生成 sprite 时一次性 `shadowBlur` 保留（不在热路径）。

## 2. 实测（同机：Win10 / i7-7700HQ / Chrome 157 headless / 1280×720 / DPR2 / 默认 balanced；`npm run test:perf` 3×10s A，3×5s C-battle）

**A 场景（10s × 3，两次独立 3 次测量）**

| 组 | run p50 | run p95 | 中位 p50 | 中位 p95 | longtask 中位 | >50ms 中位 | hits 中位 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERF-07 首轮 `...-A.json` | 33.3 / 17.0 / 16.8 | 50.1 / 49.9 / 33.56 | 17.0 | 49.9 | 0 | 6 | 48 |
| PERF-07 复测 `...-A-rerun.json` | 16.7 / 16.7 / 16.7 | 33.3 / 33.3 / 33.3 | **16.7** | **33.3** | **0** | **0** | **48** |

- 两轮之间/之内有明显测量波动；复测的 3 次非常一致（p95=33.3、p99=33.4、max≈33.5、无 >50ms 帧），平均约 55.7fps（`fpsMean` 54.0–55.9）。**p50 达到 16.7ms（60fps 中位），但 p95 33.3ms 仍高于 20ms 目标**。
- 对比 PERF-04：p50 33.4→16.7–17.0；p95 50.1→33.3（复测）/49.9（首轮）——整体改善但测量不稳定，不能宣称达标。

**C-battle（5s × 3，默认 balanced）**：`...-C-battle.json` 中位 p50 **16.9ms**、p95 **33.5ms**、p99 47.87ms、>50ms 中位 2、longtask 0；对比 PERF-04 的 p50 33.4 / p95 50.1 / >50ms 19 有改善，**p95 仍 >20ms**。

**低画质对照**（`--quality=low` 3 次，`...-A-low.json` / `...-C-battle-low.json`）：A p50 16.7ms、p95 33.4ms；C-battle p50 33.3ms、p95 50.0ms——**没有进一步改善**，说明当前残余不是像素填充/DPR 主因（或受调度噪声支配）。

**Profile（单次 A 5s，`...-A.cpuprofile`）**：总 5057ms；76.7% `(idle)`；9.9% `(program)`；`drawImage` 85.9ms、`stroke` 81.2ms、`fill` 78.1ms、GC 33.7ms、`fillText` 31.3ms、`strokeText` 29.4ms、`save` 18.7、`restore` 17.4、`Backdrop.drawAmbient` 14.0、`Renderer._drawFloaters` 14.4、`drawSlot` 11.9、`drawPlayerLocal` 11.3、`Renderer._drawParticles` 10.4。主线程多数空闲，剩余很可能是少量 GPU/合成/调度成本叠加，而不是单个热点函数。

## 3. 验证

- `npm run test:all`（最终代码）：**桌面 19/19、移动 6/6、输入闭环 1/1**（50.8s、甲、最高连击 34、承伤 10、命中 64、技能 8；Windows + Chrome headless）。
- 已有 PERF-02/04/05 组通过；无 console/page error。视觉抽查：HUD 文字与角色仍可读/可辨，火盆光晕略柔（文字/刀刃去模糊为有意取舍）。
- 备注：测试过程中一次“实时战斗：按 P 恢复”的时序断言在机器负载下失败（期望 360ms 内推进 0.25s），原样重跑通过；属已知时序波动，需在 PERF-06 决定是否加余量。

## 4. 结论与下一步

- **仍未达到 performance.md 3.3 的 p95≤20ms 验收线**：A 复测 p95 33.3ms、C-battle 33.5ms。PERF-07 在后台板留 `review`，M1 仍未完成；PERF-02~04 的 review 不变。
- 下一步：继续降低每帧 Canvas 绘制/合成成本（HUD/角色/背景 draw call；HUD 静态段缓存、批处理，或 GPU trace 定位）；完成后再进入 **PERF-06** 统一复测/归档。不要用 `quality=low` 替代默认档达标。
