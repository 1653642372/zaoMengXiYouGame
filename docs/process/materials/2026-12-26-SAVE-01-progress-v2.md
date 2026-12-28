# 2026-12-26 · SAVE-01 · 进度 v2 存储 API + 设置新字段回归

> 任务：SAVE-01 · 状态：done（依赖 DATA-03/04）
> 关联：[progression-save.md](../../design/progression-save.md) 4/5/6、[data-schema.md](../../tech/data-schema.md) 7、[architecture.md](../../tech/architecture.md) 6、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- `js/core.js` 的 `Z.Storage` 扩展为进度 v2：
  - 键：`zmxy.progress.v2`（写）、`zmxy.progress.v2.backup`（清档时删除）、`zmxy.records.v1`（旧战绩，只读迁移，不删除）、`zmxy.settings.v1`（保留）。
  - 新 API：`getProgress()`（深拷贝）、`getStageRecord(stageId)`、`isStageUnlocked(stageId)`（`Z.STAGES` 全局顺序 + 前一关 `clears>0` 推导；`0-1` 恒解锁）、`getNextStage(stageId)`、`submitStageResult(stageId, result)`、`setLastHero(heroId)`、`setLastStage(stageId)`、`resetProgress()`。
  - `submitStageResult`：每次写入前重新读 v2 并与内存进度按关卡合并（clears 取大、bestCombo 取大、bestTime 取小、bestGrade 按甲>乙>丙>'' 取高，避免旧页面覆盖）；返回 `firstClear/newBestTime/newBestCombo/newBestGrade/progress/unlockedStageId/unlockedChapterId/nextStageId/saved`。写入失败时内存仍更新并返回 `saved:false`。
  - 清洗：`stages` 仅合法 stage id；记录字段类型/范围清洗；`lastHeroId` 合法 hero id（目标三英雄）否则 `xuanyuan`；`lastStageId` 合法 stage id 否则首关。未知 `version` 设置 `_progressLocked`，不读字段、不覆盖原值、不写进度；损坏 JSON/非对象回落新进度；存储不可用时使用内存会话。
  - 基础旧档读取：无 v2 且存在 `zmxy.records.v1` 时，把 `clears>0` 的旧战绩迁入 `0-1` 并写 v2；旧键保留；v2 已存在时不再读旧键。SAVE-02 将补齐损坏/未知版本/存储不可用的完整用例与加固。
  - 兼容适配层：`getRecords()` 指向 v2 的 `0-1` 记录；`submitWin()` 转发 `submitStageResult('0-1',...)`；`clearRecords()` 转发 `resetProgress()`；现有 worldmap/UI 旧读取路径继续工作。
- `js/game.js`：`finish(win)` 改用 `submitStageResult(this.stageId, base)`，把 `firstClear/newBestCombo/newBestTime/newBestGrade/unlockedStageId/unlockedChapterId/nextStageId/progress/saved` 写入 `game.result`；`records` 仍由兼容层提供，当前 UI 不用改；失败仍不写进度。
- 设置：`quality`/`hitstopScale` 已在 PERF-04/05 接入 `zmxy.settings.v1`；本次回归确认旧设置缺少新字段时回默认 `balanced`/`1`，`sound/shake` 保留。
- 新增 `tests/progression.mjs`（4 组）：新档/解锁链（合成 1-1/1-2 验证顺序解锁）、连续胜利合并/深拷贝/兼容记录、`lastHeroId/lastStageId` 校验与刷新持久化、旧 `records.v1` 只读迁移与旧设置补默认。`package.json` 新增 `test:progression`（当前独立，不加入 `test:all`，QLT-01 再统一）。

## 2. 验证

- `npm run test:progression`：**4/4 通过**。
- `npm run test:content`：**7/7 通过**。
- `npm run test:all`：**桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（47.9s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）。
- 旧战绩兼容：worldmap 的 `zmxy.records.v1` 旧键测试仍通过（基础迁移后 `getRecords` 读取 v2 的 0-1 记录）；smoke 的 `submitWin/clearRecords` 旧适配仍通过。
- `node --check` 全通过；`git diff --check` 通过。

## 3. 结论与下一步

- SAVE-01 验收“新档/写入/读取/合并符合 progression-save；设置旧数据补默认”满足；`Game.finish` 已接入新 API，旧 UI 通过适配层保持可玩。
- 尚未覆盖/留 SAVE-02：完整损坏/未知版本/存储不可用/清档/并发合并用例、fuzz、`lastStageId` 指向未解锁关的 UI 回退、旧键清理边界；UI-01 后续改用 `getProgress/isStageUnlocked`。
- 下一步：**SAVE-02 迁移/损坏/清档/存储不可用 + 测试**。
