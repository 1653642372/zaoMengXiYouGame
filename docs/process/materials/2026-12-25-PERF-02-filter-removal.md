# 2026-12-25 · PERF-02 · 命中闪白去滤镜 + hitFlash 顿帧内衰减

> 任务：PERF-02 · 状态：实现完成并验证；**性能目标未达**（见结论，残余转 PERF-03/04）
> 原始数据：[2026-12-25-PERF-02-A.json](2026-12-25-PERF-02-A.json)、[2026-12-25-PERF-02-A.cpuprofile](2026-12-25-PERF-02-A.cpuprofile)
> 视觉证据：[2026-12-25-PERF-02-hitflash.png](2026-12-25-PERF-02-hitflash.png)（头部截图时命中闪白测试状态；PERF-03 前）
> 关联：[performance.md](../../tech/performance.md) 3.4、[development-log.md](../development-log.md)

## 1. 改动（只影响命中/受击视觉反馈）

- `js/fx.js`：新增 `Z.Flash` —— 加载时生成并缓存两张 128×128 高光贴图（hit 暖白/金、hurt 暖白/红），之后命中/受击只做一次 `drawImage` + `globalCompositeOperation='lighter'` 叠加，不再逐帧给角色设置 `ctx.filter`。
- `js/enemyart.js`：删除命中时的 `g.filter='brightness(...)'`；普通敌人绘制结束后 `Z.Flash.hit(g,e)`。
- `js/bossart.js`：删除 Boss 命中时的 `g.filter='brightness(...)'`；Boss 绘制结束后 `Z.Flash.hit(g,e)`。
- `js/actors.js`：删除玩家受击时的 `g.filter='brightness(...)'`；绘制结束后 `Z.Flash.hurt(g,p)`。
- `js/game.js`：新增 `_decayFlashTimers(dt)`，在 `step()` 的 `hitstop>0` 提前 return **之前**统一递减 `player.hurtFlash` 与所有 `enemies[i].hitFlash`；`Enemy._tick` / `Player.update` 不再递减，避免重复扣减。
- `tests/smoke.mjs`：新增 `PERF-02：命中闪白去滤镜，hitFlash 在顿帧内按视觉时间衰减` 测试组（拦截 `CanvasRenderingContext2D.prototype.filter` 的非 none 赋值；验证 hitstop 内递减、总的衰减量、hitstop 步数；`Z.Flash` 已加载）。
- 未改伤害/冷却/无敌帧/顿帧时长/判定/击退等玩家可感知规则。

**验证命令**：`npm test`（含新组；随后新增 PERF-04 组后为 18 项）、`npm run test:mobile`、`npm run test:playthrough`。

## 2. 结果（同机 3 次，A 命中，10s/次；当时 quality 设置尚未引入，V0.2 默认 DPR2）

环境同 PERF-01（Win10 / i7-7700HQ / Chrome 157 headless / Intel HD 630 ANGLE / 1280×720 / DPR2 / seed 20261225；基线 commit `7d22680`+工作区 → 本次 commit 前工作区）。命令：

```powershell
npm run test:perf -- --runs=3 --scenarios=A --out=docs/process/materials/2026-12-25-PERF-02-A.json --profile --profile-out=docs/process/materials/2026-12-25-PERF-02-A.cpuprofile
```

| run | p50 ms | p95 ms | p99 ms | max ms | >50ms 帧 | longtask | hits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 583.3 | 833.32 | 833.39 | 833.4 | 16 | 2 | 4 |
| 2 | 575 | 1070.75 | 1080.95 | 1083.5 | 16 | 1 | 4 |
| 3 | 650.05 | 1135 | 1186.84 | 1199.8 | 14 | 11 | 4 |
| **中位** | **583.3** | **1070.75** | **1080.95** | — | **16** | **2** | **4** |

对比 PERF-01 基线（A：p50 858.45 / p95 1028.29 / >50ms 12 / longtask 3 / hits 4）：

- p50 **−32%**（858.45→583.3），但 **p95 +4%**（1028→1071，没有达到“显著改善”）；>50ms 帧中位 12→16；longtask 中位 3→2；hits 仍为 4（低帧率下只有很少模拟步）。
- **结论：去掉逐帧 filter 是正确清理，但它不是本机卡顿的主要矛盾。** 按 task 的验收标准（同场景 A 明显改善）不成立，不能据此宣称性能修好；继续查。

### CPU profile 摘要（额外一次 A，约 10.4s）

- 83.65% `(idle)`；7.89% `(program)`；1.32% `fill`；1.27% `strokeText`；0.92% `stroke`；0.47% `Renderer._drawFloaters`；0.39% `fillText`；0.38% `diamond`；0.28% GC；0.27% `Renderer.draw`；0.23% `Renderer._drawParticles`；0.19% `save`；0.15% `Effects.update`。
- 主线程仍未饱和；过滤闪白的移除没有解决数百毫秒的帧间隔，说明需要继续看**视觉效果绘制（尤其是 hitSpark 粒子/阴影）及 GPU/raster 侧**。

## 3. 消融实验（同一轮，A 场景，3s/次，DPR2；临时脚本在 `.tmp`，已清理）

固定命中输入与夹具，逐项在页面内把某绘制路径临时置空（不改游戏文件，仅用于诊断）：

| 模式 | p50 ms | p95 ms | hits | >50ms 帧 |
| --- | --- | --- | --- | --- |
| control（PERF-02 后） | 533.5 | 566.6 | 6 | 5 |
| noHitSpark（`fx.hitSpark` 空实现，去掉命中粒子/环/斩光） | **133.2** | 183.6 | 14 | 20 |
| noFloater（去掉伤害飘字） | 433.1 | 566.7 | 6 | 6 |
| noAudio | 449.9 | 550.1 | 6 | 7 |
| noFlash（禁用 `Z.Flash` 叠加） | 516.8 | 600.3 | 6 | 5 |
| noShake | 466.6 | 532.9 | 6 | 6 |
| noHud | 350.2 | 550 | 6 | 8 |
| noFxDraw（粒子/环/斩光/飘字/残影/裂缝全不画） | **50.1** | 66.7 | 22 | 29 |

- **最有效的是去掉 `hitSpark` 生成的粒子/冲击环/斩光**：p50 533→133ms；全部特效不画后回到 50ms（基础战斗）。飘字、音频、新 `Z.Flash`、震动、HUD 各自只是次要因素。
- 直接指向 **PERF-03 的粒子/环/裂缝 shadowBlur + 逐帧径向渐变**；小样本诊断仅用于排序，不用作验收数值。

## 4. 结论与下一步

- PERF-02 的代码/回归测试已完成（闪白保留、顿帧内会衰减、旧 17 项 smoke 当时全过）。**M1 的总性能目标未达，PERF-02 单独未达标**；不要把“已去 filter”当成“已修复卡顿”。
- 下一步：PERF-03（粒子/环/裂缝缓存贴图化、去逐粒子 shadowBlur/渐变、池化/画质）→ 复测；再 PERF-04（画质/DPR/帧预算/缓存）。按计划 PERF-06 统一验收线。
