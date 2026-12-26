# 2026-12-26 · PERF-05 · 顿帧强度设置 hitstopScale

> 任务：PERF-05 · 状态：实现完成、测试通过（可标 `done`）
> 关联：[performance.md](../../tech/performance.md) · [development-log.md](../development-log.md) · [status.md](../../plans/status.md)

## 1. 做了什么

- 设置新增 `hitstopScale`：`1` 标准（默认）、`0.5` 减弱、`0` 关闭；写入 `zmxy.settings.v1`，旧设置缺省为 1。
- `Game.setSetting('hitstopScale', v)` 校验合法值、保存、立即生效；若当前 `hitstop > 0` 按新/旧倍数即时调整（暂停设置里也能生效）。非法值（如 0.7）拒绝。
- `Game._addHitstop(seconds)` 统一乘 `hitstopScale`；替换 5 处原先直接 `this.hitstop = Math.max(...)` 的赋值：命中/击杀（`registerHit`）、Boss 击杀、玩家受击、Boss 破绽、精英破势。**只影响 hitstop 时长**，不改伤害、冷却、无敌帧、预警、击退或输入。
- 设置页新增“顿帧强度”下拉（标准/减弱/关闭），`UI.refreshSettingsUI` 回显；复用 `.setting-select` 样式。
- `tests/smoke.mjs`：设置组增加默认值/选择关闭/刷新保留的断言；新增 **PERF-05** 组：对同一 hitstop=.1 的命中用 scale 1/.5/0 得 .1/.05/0；scale=0 时 `step` 继续推进 `animTime`；scale=1 时 `step` 冻结动作且 hitstop 递减；修改 scale 不改技能冷却；非法值被拒；暂停中改值即时缩放已有 hitstop。smoke 18→19 项。

改动文件：`js/core.js`、`js/game.js`、`js/ui.js`、`index.html`、`tests/smoke.mjs`；`docs/tech/performance.md`、`docs/tech/testing.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`docs/process/development-log.md`。未改其他规则/数值/场景/依赖。

## 2. 验证

- `node --check` 通过；`npm run test:all` 全部通过；其中 2026-12-26 最新复跑：
  - 桌面 smoke **19/19**；
  - 移动 **6/6**；
  - 输入闭环自动通关 **1/1**（49.3s、甲、最高连击 34、承伤 0、命中 64、技能 8）。
- 关键断言：`hitstopScale` 1→.1、.5→.05、0→0；关闭后 `step` 不再冻结；标准时 `step` 冻结动作并递减；`skillCooldown` 不因设置改变；非法值返回 false；存储/刷新保持。
- 默认值为 1，因此默认手感/既有 PERF-01~04 测量基线不受本次影响；PERF-05 不需要重新跑性能测量。`performance.md` 的“整体 p95 50.1ms 未达目标”不变。

## 3. 未完成 / 下一步

- 残余基础战斗 ~30fps、p95 50.1ms >20ms 仍在；PERF-02~04 仍为 `review`，M1 未完成。
- 下一步 **PERF-06**：统一复测/回归、评估残余、归档；继续查 HUD/角色/背景每帧 draw call（可能需 GPU trace）。
- 用户提示：顿帧是打击感的组成部分；若不喜欢可将“顿帧强度”改为减弱或关闭，它不代表掉帧。
