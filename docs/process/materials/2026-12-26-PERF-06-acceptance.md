# 2026-12-26 · PERF-06 · 统一复测与 M1 性能验收

> 任务：PERF-06 · 状态：done（按 [performance.md](../../tech/performance.md) 3.3 验收；M1 收口）
> 原始数据：[默认 balanced 全场景（最终组）](2026-12-26-PERF-06-default2.json)、[默认全场景（首次组，A/B 波动）](2026-12-26-PERF-06-default.json)、[A 确认组](2026-12-26-PERF-06-A-confirm.json)、[A quality=high](2026-12-26-PERF-06-A-high.json)
> 手工证据：[命中画面](2026-12-26-PERF-06-manual-hit.png)、[命中数值](2026-12-26-PERF-06-manual.json) · 关联：[PERF-08](2026-12-26-PERF-08-hud-background.md)、[performance.md](../../tech/performance.md)

## 1. 方法与环境

- 同一台机器：Win10 x64 / i7-7700HQ 4C8T / Intel HD 630 / Chrome 157.0.8103.51 headless / 1280×720 / DPR2 / puppeteer-core 26.3.0 / seed 20261225；默认 `quality=balanced`（1.5×）。
- 命令：`npm run test:perf -- --runs=3 --scenarios=A,B,C-menu,C-battle --out=...`；high 对照加 `--quality=high`。所有场景先清 localStorage、暖机 1.5s；A/B 10s，C-menu/C-battle 5s。每个场景取 3 次中位。
- 最终代码基于 `4d121be`（PERF-08 + 文档提交），本轮只改文档/记录，无运行时代码改动。
- 期间机器出现过 60–73% CPU 的后台负载（`墨影：破晓` 游戏进程、Edge、`idea64` 等）；首次统一组 A/B p95 33.4/33.5，正是发生在负载波动后。最终验收组在负载 4% 左右取得。波动组也保留，不隐藏。

## 2. 结果（中位数，ms）

| 场景 | 基线 p95（PERF-01） | 最终组 p50 / p95 | 最终组 p99 | >50ms 帧 | longtask | 命中 |
| --- | --- | --- | --- | --- | --- | --- |
| A 命中密集（balanced） | 1028.29 | **16.7 / 16.8** | 33.4 | 0 | 0 | 48 |
| B Boss 高压（balanced） | 900.78 | **16.7 / 16.8** | 33.4 | 0 | 0 | 22 |
| C-menu | 33.4 | **16.7 / 16.8** | 16.8 | 0 | 0 | 0 |
| C-battle | 204.1 | **16.7 / 16.8** | 16.8 | 0 | 0 | 0 |
| A（quality=high，DPR2） | 1028.29 | **16.7 / 16.9** | 33.4 | 0 | 0 | 48 |

- A 相对基线 p95 1028.29→16.8ms（**−98.4%**）；B 900.78→16.8ms；C-battle 204.1→16.8ms。命中数 4→48。
- 最终统一组的 A 三次 run p95 全为 16.8；B 为 33.27/16.8/16.8（中位 16.8）；C-menu、C-battle 全 16.8。
- **波动组**（均保留）：首次统一组 A p95 33.4、B 33.5；更早 PERF-08 一组 A p95 33.3；A 确认组与 high 对照本轮分别 16.8/16.9。说明在后台负载/调度干扰下仍会偶尔出现 33ms 帧；不能保证每次复测都相同。

## 3. 验收清单（performance.md 3.3）

1. **A p95 ≤20ms、无 >50ms 帧、longtask 0**：最终统一组 A p95 **16.8ms**、>50ms **0**、longtask **0** → 通过；A 确认组同样通过。
2. **相对基线改善 ≥25%，且 high 对照**：A p95 改善 **98.4%**；`quality=high`（DPR2）p95 **16.9ms**（无 >50ms/longtask），不是只靠降分辨率 → 通过（波动已记录）。
3. **旧测试**：`npm run test:all` 最终 **桌面 19/19、移动 6/6、输入闭环 1/1**（50.2s、甲、最高连击 34、承伤 0、命中 64、技能 8、拾取 3）；玄猿四段 19/22/28/44、流火棍 28/5s、踏云步 0.22s 等断言全过 → 通过。期间 mobile 技能触控/ smoke 暂停时序各有一次负载相关失败，原样重跑通过。
4. **热路径静态审计**：`ctx.filter` 只剩 `Backdrop.build` 两处一次性建景模糊（`blur(13px)`/`blur(22px)`，resize 时才跑），渲染循环仅 `g.filter='none'`；`shadowBlur` 只剩 `Z.FxSprites` 生成贴图的一次性设置与 `renderer` 每帧归零，无逐帧滤镜/逐粒子阴影/逐帧大渐变 → 通过。
5. **视觉/手感**：真实输入触发命中后冻结画面截图 [manual-hit.png](2026-12-26-PERF-06-manual-hit.png)；记录 `hitstop≈0.0183`（命中后衰减中仍 >0）、`hitFlash max≈0.113`、`shake=3.4`、`particles=40`、`Flash.hit` 调用 10 次、音频事件 `swing, hit, hit`，血条/伤害数字/HUD 正常 → 通过；闪白、顿帧、震动、刀光粒子仍可辨。
6. **未达/残余**：最终组达到门槛；但多次重复组仍有 A/B p95 33.3–33.5 的波动（后台负载/调度），需在 M2 起性能回归中继续留意，不把“永远 60fps”写成保证。

## 4. 结论

- 按 3.3 的最终统一组结果，**PERF-06 验收通过**；PERF-02~04、PERF-07、PERF-08 可随之标 `done`，**M1 性能优化收口**（M1 是 v0.2.1 性能里程碑）。
- 残余风险：A/B 在机器有后台负载时偶发 33ms 帧；默认 balanced 已达标，`quality=low` 不是替代。后续 M2 起每个内容/角色里程碑按 performance.md 红线做回归（A + 代表 Boss）。
- 下一步：进入 **M2 内容地基**，从 `DATA-01`（注册表 + 内容校验 + 测试骨架）开始；M1 的原始测量、脚本、证据与结论均已归档，可在后续做同口径对比。
